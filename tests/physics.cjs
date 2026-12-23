require('../dist/engine.js');
const assert=require('node:assert/strict');
// Full health + armor of a player, whatever the hero's stats are.
const fullLife=q=>q.maxHp+q.maxArmor;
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
 step(e,22);assert.equal(s.phase,'play'); assert(s.players[0].alive,'a bullet coming back flies through its own shooter');
}
{
 const e=sim(); const s=e.state;
 Object.assign(s.players[0],{a:Math.PI});
 s.items.push({...s.players[0],type:'shield'});
 step(e,1,[{fire:true}]); assert.equal(s.players[0].power,'shield');
 step(e,36);assert.equal(s.phase,'play');assert.equal(s.players[0].power,'shield','own bullet flies through, the shield is not used up');
 s.bullets.length=0;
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
// Health and armor: Nam/Nữ start at 110 health and 50 armor, bullets deal 25,
// armor soaks damage first, the 7th hit kills, and a new round refills both bars.
{
 const C=Engine.CHARACTERS;
 assert.deepEqual(Object.keys(C).sort(),['blade','chakram','engineer','green','hunter','knight','puppeteer','red']); // Kỵ Sĩ and Boss are gone; Lao Thủ, Kỹ Sư Drone, Song Kiếm, Rối Sư, Hiệp Sĩ and Vòng Đao (previews) added
 for(const id of ['red','green']) assert.deepEqual(C[id],{hp:110,armor:50,damage:25,move:1.08,armorRegen:{delay:4,rate:10}});
 assert.deepEqual(Engine.statsOf('someone-new'),{hp:100,armor:50,damage:25});
 const e=new Engine([{name:'P1',bot:false,color:1,tankId:'red'},{name:'P2',bot:false,color:0,tankId:'green'}],2);
 const s=e.state;
 e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 assert.equal(s.phase,'play');
 const [a,b]=s.players;
 assert.equal(a.hp,110); assert.equal(a.maxHp,110); assert.equal(a.armor,50); assert.equal(a.maxArmor,50);
 Object.assign(b,{x:220,y:96,a:Math.PI});
 const expected=[[110,25],[110,0],[85,0],[60,0],[35,0],[10,0]];
 for(const [hp,armor] of expected){
  if(!a.ammo) Object.assign(a,{ammo:5,reload:0}); // 5-round magazine: skip the swap for this health check
  step(e,1,[{fire:true,a:0}]); step(e,35);
  assert.equal(b.hp,hp); assert.equal(b.armor,armor); assert.equal(b.alive,true);
  step(e,25); // clear hit invuln
 }
 step(e,1,[{fire:true,a:0}]); step(e,35);
 assert.equal(b.hp,0); assert.equal(b.alive,false);
 step(e,10); assert.equal(s.phase,'round'); assert.equal(a.score,1);
 step(e,150); assert.equal(s.phase,'countdown'); assert.equal(b.hp,110); assert.equal(b.armor,50);
}
// damage(): custom amounts, armor-piercing hits, one-hit-kill rule and optional armor regen.
{
 const e=new Engine([{name:'A',bot:false,tankId:'red'},{name:'B',bot:false,tankId:'green'}],5);
 const s=e.state; e.itemDelay=Infinity; step(e,180);
 const p=s.players[0];
 e.damage(0,-1,60); assert.equal(p.armor,0); assert.equal(p.hp,100); // 50 soaked, 10 through
 p.invuln=0; e.damage(0,-1,15,{pierceArmor:true}); assert.equal(p.hp,85);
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
// Lăn Né (design doc): Q rolls 0.4s in the move direction (aim when standing still),
// bullets fly through the roller, the gun comes back full, no turning mid-roll,
// the first wall bounces the roll back off it, a second wall stops it, 0.2s before the
// next shot, 10s cooldown.
{
 assert.deepEqual(Engine.SKILLS,{red:'roll',green:'roll',hunter:'leap',engineer:'drone',blade:'dash',puppeteer:'puppet',knight:'guard',chakram:'orbit'});
 assert.deepEqual(Engine.ROLL,{time:0.4,speed:320,cooldown:6,fireDelay:0.2,rebound:0.14});
 const e=new Engine([{name:'Nam',bot:false,tankId:'red'},{name:'Nu',bot:false,tankId:'green'}],5);
 const s=e.state; e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 const [p,q]=s.players;
 // Standing still: rolls toward the aim, about 128px in 0.4s, then the 6s cooldown runs.
 Object.assign(p,{x:300,y:300,a:0}); Object.assign(q,{x:700,y:500});
 step(e,1,[{skill:true,a:0}]);
 assert(p.skillTime>0.37&&p.skillTime<=0.4); assert.equal(p.rollA,0); assert(p.skillCd>Engine.ROLL.cooldown-0.1);
 assert(s.events.some(ev=>ev.type==='skill'));
 step(e,23,[{up:true,a:Math.PI/2}]); step(e,8);      // move input cannot steer the roll
 assert.equal(p.skillTime,0);
 assert(Math.abs(p.x-428)<2,'rolled ~128px: '+p.x); assert(Math.abs(p.y-300)<1e-6);
 step(e,1,[{skill:true,a:0}]); assert.equal(p.skillTime,0); // still on cooldown
 // Moving: rolls the way you walk, not the way you aim.
 p.skillCd=0; Object.assign(p,{x:300,y:300});
 step(e,1,[{skill:true,down:true,a:0}]);
 assert(Math.abs(p.rollA-Math.PI/2)<1e-9);
 step(e,40);
 assert(Math.abs(p.y-428)<2); assert(Math.abs(p.x-300)<1e-6);
 // Hold-to-aim Q: the direction the player pointed before letting go (skillA) beats the move keys.
 p.skillCd=0; Object.assign(p,{x:300,y:300}); step(e,1);
 step(e,1,[{skill:true,down:true,a:0,skillA:-Math.PI/2}]);
 assert(Math.abs(p.rollA+Math.PI/2)<1e-9,'rolls where Q was aimed: '+p.rollA);
 step(e,40); assert(Math.abs(p.y-172)<2,'rolled up: '+p.y);
 {
  // ...and also points the drone launch and the raised shield.
  const k=new Engine([{name:'Ky',bot:false,tankId:'engineer'},{name:'Hiep',bot:false,tankId:'knight'}],5);
  k.itemDelay=Infinity; k.state.walls=k.state.walls.slice(0,4); k.state.items=[]; step(k,180);
  const [d,h]=k.state.players; Object.assign(d,{x:300,y:300,a:0}); Object.assign(h,{x:600,y:400,a:0});
  step(k,1,[{skill:true,a:0,skillA:Math.PI/2},{skill:true,a:0,skillA:Math.PI}]);
  const drone=k.state.missiles.find(m=>m.drone&&m.owner===0);
  assert(drone&&drone.y>d.y+10&&Math.abs(drone.x-d.x)<3,'drone launched where Q was aimed: '+JSON.stringify(drone&&[drone.x,drone.y]));
  assert(h.guard>0&&Math.abs(Math.abs(h.guardA)-Math.PI)<0.2,'shield raised where Q was aimed: '+h.guardA);
 }
 // No shooting during the roll and for 0.2s after it.
 p.skillCd=0; s.bullets=[];
 step(e,1,[{skill:true,a:Math.PI}]);
 const fired=()=>s.bullets.filter(b=>b.owner===0).length;
 for(let f=0;f<34;f++) step(e,1,[{fire:true,a:-Math.PI/2}]); // 0.4s roll + 0.17s
 assert.equal(fired(),0,'gun blocked during the roll and the 0.2s after');
 step(e,3,[{fire:true,a:-Math.PI/2}]); assert.equal(fired(),1);
 // Bullets fly through a rolling hero, and storm damage still lands.
 s.bullets=[]; p.skillCd=0; p.invuln=0; Object.assign(p,{x:300,y:300}); Object.assign(q,{x:300,y:200});
 step(e,1,[{skill:true,a:0}]);
 assert.equal(e.damage(0,1),false); assert.equal(p.hp,110); assert.equal(p.armor,50);
 e.damage(0,-1,15,{pierceArmor:true}); assert.equal(p.hp,95);
 step(e,45);
 // Gun comes back full: a roll refills the magazine and cancels a reload in progress.
 s.bullets=[]; p.skillCd=0; p.cooldown=0; p.ammo=0; p.reload=3;
 step(e,1,[{skill:true,a:0}]);
 assert.equal(p.ammo,5); assert.equal(p.reload,0);
 p.ammo=2; p.skillCd=0; step(e,45); step(e,1,[{skill:true,a:0}]); assert.equal(p.ammo,5); step(e,40);
 // Walls: the first wall bounces the roll back off it (mirrored), and it goes on rolling
 // for what was left, at least ROLL.rebound seconds; the gun delay follows the new end.
 s.bullets=[]; p.skillCd=0; p.cooldown=0;
 const wall=s.walls[0]; // top border
 Object.assign(p,{x:480,y:wall.y+wall.h+40});
 const before=e.serial;
 step(e,1,[{skill:true,moveA:-Math.PI/4}]);
 let f=0; while(!p.rollBounced&&f<30){step(e,1);f++;}
 assert(p.rollBounced&&f<12,'reached the wall ('+f+' frames)');
 assert(Math.abs(p.rollA-Math.PI/4)<1e-9,'bounced off the wall: now rolling away from it');
 assert(p.skillTime>=Engine.ROLL.rebound-1e-9,'keeps rolling after the bounce');
 assert(s.events.some(ev=>ev.type==='bounce'&&ev.player===0&&ev.id>before),'thud at the wall');
 const yHit=p.y; while(p.skillTime>0&&f<60){step(e,1);f++;}
 assert(p.y>yHit+40,'rebounded ~45px or more off the wall: '+(p.y-yHit));
 assert(p.cooldown<=0.2+1e-9&&p.cooldown>0.15,'gun delay counts from the end of the rebound');
 // A second wall in the same roll stops it dead, pressed against it.
 p.skillCd=0; p.cooldown=0; Object.assign(p,{x:480,y:wall.y+wall.h+30});
 step(e,1,[{skill:true,moveA:-Math.PI/2}]);
 f=0; while(!p.rollBounced&&f<30){step(e,1);f++;}
 p.rollA=-Math.PI/2;  // turned back toward a wall again
 f=0; while(p.skillTime>0&&f<30){step(e,1);f++;}
 assert(Math.abs(p.y-(wall.y+wall.h+17))<1e-6,'second wall: pressed against it');
 const yStop=p.y; step(e,10,[{}]); assert.equal(p.y,yStop,'stays put after stopping');
 // Rolling parallel along a wall does not count as hitting it.
 p.skillCd=0; p.cooldown=0; Object.assign(p,{x:300,y:wall.y+wall.h+17});
 step(e,1,[{skill:true,moveA:0}]); step(e,40);
 assert(Math.abs(p.x-428)<2,'full roll along the wall: '+p.x);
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
// Hero guns (Nam and Nữ): a 5-round magazine, 0.7 seconds between shots, bullets live 3s,
// bounce 4 times and gain 4 damage per bounce.
// The magazine is swapped whole in a fixed 4 seconds, however many rounds were used:
// it starts by itself when the magazine runs dry, or early with the reload input (R).
// No shooting while reloading.
{
 const W=Engine.WEAPONS;
 assert.deepEqual(W.red,{mag:5,delay:0.7,reload:4,life:3,bounces:4,bounceDamage:4,speed:295});
 assert.deepEqual(W.green,W.red,'Nam and Nữ stay identical');
 const e=new Engine([{name:'Nam',bot:false,tankId:'red'},{name:'Nu',bot:false,tankId:'green'}],5);
 const s=e.state;
 e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 const [nam,nu]=s.players;
 assert.equal(nam.ammo,5); assert.equal(nam.mag,5); assert.equal(nam.reload,0);
 Object.assign(nam,{x:480,y:96}); Object.assign(nu,{x:480,y:440});
 const shots=[], seen=[]; let last=e.serial;
 const hold=(n,input={fire:true,a:Math.PI/2})=>{for(let f=0;f<n;f++){nam.invuln=nu.invuln=99;e.step(1/60,[input]);
  for(const ev of s.events) if(ev.id>last&&ev.player===0){ if(ev.type==='shoot') shots.push(e.clock); else seen.push(ev.type); }
  last=e.serial;}};
 // Holding fire: one shot every 0.7s, the 5th empties the magazine and starts the 4s reload.
 hold(5*60);
 assert.equal(shots.length,5,'5 rounds in the magazine');
 for(let k=1;k<5;k++) assert(Math.abs(shots[k]-shots[k-1]-0.7)<0.02,'0.7s between shots');
 assert(s.bullets.filter(b=>b.owner===0).every(b=>b.life===3));
 assert.equal(nam.ammo,0); assert(nam.reload>0);
 const emptyAt=shots[4];
 assert(seen.includes('reload'));
 // While reloading nothing fires; the 6th shot comes right after the 4s swap
 // (2.2s of it already passed during the first hold).
 hold(2*60-6);
 assert.equal(shots.length,6);
 assert(Math.abs(shots[5]-emptyAt-4)<0.05,'reload takes 4s: '+(shots[5]-emptyAt));
 assert(seen.includes('reloaded'));
 assert.equal(nam.ammo,4);
 // R with rounds left: same fixed 4s, no shot meanwhile, then a full magazine.
 hold(90,{}); // let the delay pass
 assert.equal(nam.ammo,4);
 const before=shots.length;
 hold(1,{reload:true});
 assert(nam.reload>3.9);
 hold(3*60+50,{fire:true,a:Math.PI/2});
 assert.equal(shots.length,before,'no shot while reloading');
 hold(15,{}); assert.equal(nam.reload,0); assert.equal(nam.ammo,5,'full again after 4s');
 // R on a full magazine does nothing; reload cannot restart mid-reload.
 hold(1,{reload:true}); assert.equal(nam.reload,0);
 nam.ammo=1; hold(1,{reload:true}); const r=nam.reload; hold(30,{reload:true}); assert(nam.reload<r);
 // A new round refills the magazine and cancels any reload.
 nam.ammo=2; nam.reload=2; s.phase='round'; s.time=0.01; step(e,200);
 assert.equal(s.players[0].ammo,5); assert.equal(s.players[0].reload,0);
 // Bots swap magazines when nobody is in sight.
 const b=new Engine([{name:'Bot',bot:true,tankId:'red'},{name:'P',bot:false,tankId:'green'}],5);
 b.itemDelay=Infinity; b.state.walls=b.state.walls.slice(0,4); step(b,180);
 Object.assign(b.state.players[0],{x:60,y:60,ammo:2}); Object.assign(b.state.players[1],{x:900,y:520});
 step(b,30); assert(b.state.players[0].reload>0,'bot reloads out of sight');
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
 assert.equal(s.players[0].hp,95); assert.equal(s.players[0].armor,50); // storm ignores armor
 assert.equal(s.players[1].hp,110);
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
 assert.equal(s.players[1].hp,110); assert.equal(s.players[1].armor,50);
 assert.equal(s.players[2].hp,110);
 // Chest opening heals hurt hero & increments chestsOpened; opening all 5 clears the floor!
 s.players[0].hp=50;
 for(const ch of s.chests){
  Object.assign(s.players[0],{x:ch.x,y:ch.y});
  step(e,1);
 }
 assert.equal(s.chestsOpened,5);
 assert.equal(s.players[0].hp,110); // +30 per chest, capped at max health
 assert.equal(s.players[0].power,''); // chests no longer hand out powers
 step(e,10);
 assert.equal(s.phase,'round');
 assert.equal(s.players[0].score,1);
 assert.equal(s.players[1].score,1);
}
// Quick mode: faster speedMul movement and infinite round time (never times out while >=2 alive).
{
 const e=new Engine([{name:'A',bot:false},{name:'B',bot:false}],5,3,{mode:'quick',cols:15,rows:9,zone:false,speedMul:1.16,roundTime:0});
 assert.equal(e.state.unlimited,true);
 e.itemDelay=Infinity; e.state.walls=e.state.walls.slice(0,4);
 step(e,180);
 assert.equal(e.state.phase,'play');
 const x0=e.state.players[0].x;
 step(e,60,[{right:true}]);
 assert(e.state.players[0].x-x0>145);
 step(e,200*60);
 assert.equal(e.state.phase,'play','Quick mode should never time out');
 assert(Number.isFinite(e.state.time)&&e.state.time>190,'elapsed time stays finite: '+e.state.time);
}
// Quick mode pickups: a curated pool drops every itemEvery seconds, at most maxItems on the map.
{
 const pool=['shield','speed','triple','rapid','laser','medkit','armor'];
 const e=new Engine([{name:'A',tankId:'red'},{name:'B',tankId:'green'}],5,0,{mode:'quick',maxItems:2,itemEvery:[6,10],items:[...pool,'nope']});
 assert.deepEqual(e.itemPool,pool,'unknown types are dropped');
 const s=e.state; s.players.forEach(p=>{p.bot=false;});
 step(e,180);
 assert(e.itemDelay>=6*0.7-1e-9&&e.itemDelay<=10*0.7+1e-9,'first drop comes a bit sooner');
 let spawned=new Set(), most=0;
 for(let f=0;f<44*60;f++){ s.players.forEach(p=>{p.invuln=99;}); e.step(1/60,[{},{}]); s.items.forEach(it=>spawned.add(it.type)); most=Math.max(most,s.items.length); }
 assert.equal(most,2,'never more than 2 on the map');
 assert([...spawned].every(t=>pool.includes(t)));
 assert(!spawned.has('ghost')&&!spawned.has('seeker'));
 const d=e.itemDelay; assert(d<=10+1e-9);
 // Other modes keep no pickups.
 const r=new Engine([{name:'A'},{name:'B'}],5,0,{mode:'quick'}); step(r,180+30*60); assert.equal(r.state.items.length,0);
}
// Instant pickups heal / refill armor, keep the held power, and stay on the map when useless.
{
 const e=new Engine([{name:'Nam',bot:false,tankId:'red'},{name:'Nu',bot:false,tankId:'green'}],5);
 const s=e.state; e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 const p=s.players[0]; Object.assign(p,{x:480,y:300}); Object.assign(s.players[1],{x:120,y:120});
 s.items.push({x:p.x,y:p.y,type:'medkit'});
 step(e,2); assert.equal(s.items.length,1,'full health: the medkit stays'); assert.equal(p.hp,110);
 p.hp=30; p.power='speed'; p.powerTime=5;
 step(e,1); assert.equal(s.items.length,0); assert.equal(p.hp,70); assert.equal(p.power,'speed');
 assert(s.events.some(ev=>ev.type==='pickup'&&ev.item==='medkit'));
 p.hp=100; s.items.push({x:p.x,y:p.y,type:'medkit'}); step(e,1); assert.equal(p.hp,110,'capped at max');
 s.items.push({x:p.x,y:p.y,type:'armor'});
 step(e,2); assert.equal(s.items.length,1,'full armor: it stays');
 p.armor=5; step(e,1); assert.equal(p.armor,p.maxArmor); assert.equal(s.items.length,0);
}
// Liên Thanh with a magazine gun: fresh magazine, fast fire, no ammo used, short-lived bullets.
{
 const e=new Engine([{name:'Nam',bot:false,tankId:'red'},{name:'Nu',bot:false,tankId:'green'}],5);
 const s=e.state; e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 const [nam,nu]=s.players; Object.assign(nam,{x:480,y:96}); Object.assign(nu,{x:120,y:440});
 nam.ammo=0; nam.reload=3;
 s.items.push({x:nam.x,y:nam.y,type:'rapid'});
 step(e,1); assert.equal(nam.power,'rapid'); assert.equal(nam.ammo,5); assert.equal(nam.reload,0);
 let shots=0, last=e.serial;
 for(let f=0;f<3*60;f++){ nam.invuln=nu.invuln=99; e.step(1/60,[{fire:true,a:Math.PI/2}]);
  for(const ev of s.events) if(ev.id>last&&ev.player===0&&ev.type==='shoot') shots++; last=e.serial; }
 assert(shots>=9&&shots<=11,'about 1 shot per 0.3s: '+shots);
 assert.equal(nam.ammo,5,'no ammo used'); assert.equal(nam.reload,0);
 assert(s.bullets.filter(b=>b.owner===0).every(b=>b.life===2));
 // After it runs out the normal magazine is back, still full.
 for(let f=0;f<4*60;f++){ nam.invuln=nu.invuln=99; e.step(1/60,[{}]); }
 assert.equal(nam.power,''); assert.equal(nam.ammo,5);
 step(e,1,[{fire:true,a:Math.PI/2}]); assert.equal(nam.ammo,4);
}
// Bots walk to a medkit when hurt, but ignore it at full health.
{
 const e=new Engine([{name:'Bot',bot:true,tankId:'red'},{name:'P',bot:false,tankId:'green'}],5);
 const s=e.state; e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 const [b,p]=s.players; Object.assign(b,{x:300,y:300}); Object.assign(p,{x:860,y:500});
 b.hp=40; s.items.push({x:180,y:300,type:'medkit'});
 for(let f=0;f<120&&s.items.length;f++){ b.invuln=p.invuln=99; e.step(1/60,[{},{}]); }
 assert.equal(s.items.length,0,'hurt bot grabbed the medkit'); assert.equal(b.hp,80);
}
// Nam and Nữ are one hero in two looks: same gun, same stats, same skill.
assert.deepEqual(Engine.WEAPONS.red,Engine.WEAPONS.green);
assert.deepEqual(Engine.CHARACTERS.red,Engine.CHARACTERS.green);
assert.equal(Engine.SKILLS.red,Engine.SKILLS.green);
// A weapon row sets bounce count and bullet speed (for later heroes): bounces 0 breaks on the wall.
{
 Engine.WEAPONS['test-straight']={mag:5,delay:1,reload:4,life:6,bounces:0,speed:400};
 const e=new Engine([{name:'A',bot:false,tankId:'test-straight'},{name:'B',bot:false,tankId:'red'}],5);
 const s=e.state; e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 const [a,b]=s.players; Object.assign(a,{x:480,y:300,a:Math.PI}); Object.assign(b,{x:860,y:520});
 step(e,1,[{fire:true,a:Math.PI}]);
 const shot=s.bullets.find(x=>x.owner===0); assert(shot); assert(Math.abs(Math.hypot(shot.vx,shot.vy)-400)<1e-6);
 for(let f=0;f<120&&s.bullets.some(x=>x.owner===0);f++){a.invuln=b.invuln=99;e.step(1/60,[{},{}]);}
 assert(!s.bullets.some(x=>x.owner===0),'the straight shot broke on the wall');
 delete Engine.WEAPONS['test-straight'];
}
// Heart mode (Quick): 3 hearts, any hit costs one, then 2.5 s of invulnerability with shots flying through.
{
 const e=new Engine([{name:'Nam',bot:false,tankId:'red'},{name:'Nu',bot:false,tankId:'green'}],5,0,{mode:'quick',hearts:3});
 const s=e.state; e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 assert.equal(s.hearts,3);
 step(e,180);
 const [a,b]=s.players;
 for(const p of s.players){assert.equal(p.hp,3);assert.equal(p.maxHp,3);assert.equal(p.armor,0);assert.equal(p.maxArmor,0);}
 Object.assign(a,{x:200,y:300}); Object.assign(b,{x:600,y:300});
 step(e,1,[{fire:true,a:0}]);
 for(let f=0;f<120&&b.hp===3;f++)e.step(1/60,[{},{}]);
 assert.equal(b.hp,2,'one hit = one heart'); assert(b.alive);
 assert(Math.abs(b.invuln-Engine.HEART_GRACE)<0.05); assert.equal(Engine.HEART_GRACE,2.5);
 // A shot during the grace flies straight through.
 a.cooldown=0; a.reload=0; a.ammo=5;
 step(e,1,[{fire:true,a:0}]);
 const shot=s.bullets.find(x=>x.owner===0&&x.vx>0);
 for(let f=0;f<120&&shot.x<b.x+40;f++)e.step(1/60,[{},{}]);
 assert(s.bullets.includes(shot),'bullet passed through'); assert.equal(b.hp,2);
 // Grace over (bouncing shots cleared first so none comes back): next hits cost the rest, the third kills.
 s.bullets=[];
 for(let f=0;f<200;f++)e.step(1/60,[{},{}]);
 assert.equal(b.invuln,0); assert.equal(b.hp,2);
 assert(e.damage(1,0)); assert.equal(b.hp,1);
 assert(!e.damage(1,0),'still blinking'); assert.equal(b.hp,1);
 b.invuln=0; assert(e.damage(1,0)); assert.equal(b.alive,false);
 // Self-hits and big damage also cost exactly one heart; the shield still blocks one.
 a.invuln=0; e.damage(0,0,999); assert.equal(a.hp,2);
 a.invuln=0; a.power='shield'; a.powerTime=5; e.damage(0,1); assert.equal(a.hp,2); assert.equal(a.power,'');
 // +1 Tim pickup: only when a heart is missing, capped at the max.
 s.items.push({x:a.x,y:a.y,type:'heart'}); step(e,1); assert.equal(a.hp,3); assert.equal(s.items.length,0);
 s.items.push({x:a.x,y:a.y,type:'heart'}); step(e,1); assert.equal(a.hp,3); assert.equal(s.items.length,1,'full: it stays');
 // A new round brings all hearts back.
}
// Other modes keep health and armor.
{
 const r=new Engine([{name:'A',tankId:'red'},{name:'B',tankId:'green'}],1,0,{mode:'royale',zone:true,cols:21,rows:15});
 assert.equal(r.state.hearts,0); assert.equal(r.state.players[0].hp,110); assert.equal(r.state.players[0].armor,50);
}
// Hero bullets bounce 4 times: the fifth wall breaks them (before their 3 s run out).
// Each bounce adds 4 damage (25, 29, 33, 37, 41), and a bullet never hurts its own shooter.
{
 const e=new Engine([{name:'Nam',bot:false,tankId:'red'},{name:'Nu',bot:false,tankId:'green'}],5);
 const s=e.state; e.itemDelay=Infinity; s.items=[];
 step(e,180);
 // A 104 px tall corridor so five wall hits come well within the bullet's life.
 s.walls=[{x:0,y:0,w:960,h:16},{x:0,y:120,w:960,h:16},{x:0,y:0,w:16,h:136},{x:944,y:0,w:16,h:136}];
 const [a,b]=s.players; Object.assign(a,{x:200,y:68}); Object.assign(b,{x:800,y:68});
 step(e,1,[{fire:true,a:-Math.PI/2}]);
 const shot=s.bullets.find(x=>x.owner===0); assert.equal(shot.maxBounces,4); assert.equal(shot.dmg,25);
 let most=0; const dmgs=[];
 for(let f=0;f<180&&s.bullets.includes(shot);f++){
  a.invuln=b.invuln=99;e.step(1/60,[{},{}]);
  if(shot.bounces>most){most=shot.bounces;dmgs.push(shot.dmg);}
 }
 assert(!s.bullets.includes(shot),'broke on the fifth wall'); assert.equal(most,5,'four bounces, then the fifth hit breaks it');
 assert.deepEqual(dmgs.slice(0,4),[29,33,37,41],'each bounce hits 4 harder');
 assert(shot.age<3);
 assert.equal(a.hp+a.armor,a.maxHp+a.maxArmor,'shooter stood in the path of her own bouncing bullet and took nothing');
}
// A bank shot lands its extra damage: one bounce off a wall into a foe does 29.
{
 const e=new Engine([{name:'Nam',bot:false,tankId:'red'},{name:'Nu',bot:false,tankId:'green'}],5);
 const s=e.state; e.itemDelay=Infinity; s.items=[];
 step(e,180);
 s.walls=[{x:0,y:0,w:960,h:16}];
 const [a,b]=s.players; Object.assign(a,{x:200,y:200,a:-Math.PI/4,invuln:0}); Object.assign(b,{x:556,y:200,invuln:0});
 const hp=b.hp+b.armor;
 step(e,1,[{fire:true,a:-Math.PI/4}]);
 for(let f=0;f<120&&s.bullets.some(x=>x.owner===0);f++)e.step(1/60,[{},{}]);
 assert.equal(hp-(b.hp+b.armor),29,'bank shot: 25 + 4');
}
// Lao Thủ (hunter): tap = slash, hold = charge a throw; javelins never bounce and stick in walls.
{
 const W=Engine.WEAPONS.hunter, C=W.charge, K=W.slash, L=Engine.LEAP;
 assert.equal(W.mag,3); assert.equal(W.reload,3); assert.equal(W.bounces,0); assert.equal(C.time,1.8);
 assert.equal(C.min,30); assert.equal(C.damage,80); assert(K.reach<=50,'the slash is short');
 assert.equal(Engine.CHARACTERS.hunter.hp,75); assert.equal(Engine.SKILLS.hunter,'leap');
 assert.equal(L.range,256); assert.equal(L.cooldown,11); assert.equal(L.radius,48); assert.equal(L.recover,0.4);
 const mk=(opts={})=>{
  const e=new Engine([{name:'Lao',bot:false,tankId:'hunter'},{name:'A',bot:false,tankId:'red'},{name:'B',bot:false,tankId:'green'}],5,0,opts);
  const s=e.state; e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
  step(e,180); return e;
 };
 const hold=(e,n,input)=>{for(let f=0;f<n;f++){e.step(1/60,[input,{},{}]);}};
 const fly=(e)=>{for(let f=0;f<240&&e.state.bullets.length;f++)e.step(1/60,[{},{},{}]);};
 // Tap: a slash in front, no javelin used; reaches only a short way, not behind.
 {
  const e=mk(), s=e.state, [h,a,b]=s.players;
  Object.assign(h,{x:300,y:300}); Object.assign(a,{x:350,y:300}); Object.assign(b,{x:255,y:300});
  hold(e,6,{fire:true,a:0});
  assert.equal(s.bullets.length,0,'nothing flies while the button is held');
  hold(e,1,{a:0});
  assert.equal(s.bullets.length,0,'a tap throws nothing'); assert.equal(h.ammo,3,'and uses no javelin');
  assert(s.events.some(ev=>ev.type==='slash'));
  assert.equal(a.armor,25,'the slash cut the one in front for 25'); assert.equal(b.armor,50,'not the one behind');
  a.invuln=0; Object.assign(a,{x:300+17+K.reach+20});
  hold(e,30,{}); hold(e,6,{fire:true,a:0}); hold(e,1,{a:0});
  assert.equal(a.armor,25,'out of reach');
  // Works while the javelins are coming back.
  Object.assign(a,{x:350,invuln:0}); h.ammo=0; h.reload=2;
  hold(e,30,{}); hold(e,6,{fire:true,a:0}); hold(e,1,{a:0});
  assert.equal(a.armor,0,'slash while reloading');
  // A wall between stops it.
  const e2=mk(), s2=e2.state, [h2,a2]=s2.players;
  Object.assign(h2,{x:300,y:300}); Object.assign(a2,{x:352,y:300}); s2.walls.push({x:322,y:250,w:8,h:100});
  hold(e2,6,{fire:true,a:0}); hold(e2,1,{a:0}); assert.equal(a2.armor,50,'no slash through walls');
 }
 // A weak throw flies a short way and drops to the ground; more charge, farther.
 {
  const e=mk(), s=e.state, [h,a,b]=s.players;
  Object.assign(h,{x:150,y:300}); Object.assign(a,{x:800,y:300}); Object.assign(b,{x:800,y:500});
  hold(e,18,{fire:true,a:0}); hold(e,1,{a:0});
  const j=s.bullets[0]; assert(j); assert.equal(h.ammo,2); assert(!j.charged); assert.equal(j.left,1);
  assert(j.dmg>=30&&j.dmg<40,'weak throw damage '+j.dmg); assert(j.fall>=150&&j.fall<200,'drops early: '+j.fall);
  fly(e);
  const g=s.spears.find(sp=>sp.ground); assert(g,'lies on the ground');
  assert(Math.abs(g.x-150-j.fall)<12,'dropped after its distance'); assert.equal(a.armor,50);
  const e2=mk(), s2=e2.state, h2=s2.players[0]; Object.assign(h2,{x:150,y:300}); s2.players[1].x=800; s2.players[2].y=520;
  hold(e2,70,{fire:true,a:0}); hold(e2,1,{a:0});
  const j2=s2.bullets[0]; assert(j2.fall>j.fall+80&&j2.dmg>j.dmg); assert(Math.hypot(j2.vx,j2.vy)>Math.hypot(j.vx,j.vy));
 }
 // Full charge (1.8 s): 1.8x speed, 80 damage, no drop, pierces 2 players, slows while charging.
 {
  const e=mk(), s=e.state, [h,a,b]=s.players;
  Object.assign(h,{x:150,y:300}); Object.assign(a,{x:450,y:300}); Object.assign(b,{x:650,y:300});
  const x0=h.x; hold(e,30,{fire:true,a:0,right:true});
  const slowed=h.x-x0; assert(slowed>0);
  hold(e,90,{fire:true,a:0}); assert(Math.abs(h.charge-C.time)<1e-9,'charge caps at full');
  hold(e,1,{a:0});
  const j=s.bullets.find(x=>x.owner===0);
  assert(j.charged); assert.equal(j.dmg,80); assert.equal(j.left,2); assert(!j.fall,'a full charge never drops');
  assert(Math.abs(Math.hypot(j.vx,j.vy)-W.speed*C.speed)<1e-6);
  fly(e);
  assert.equal(a.armor,0); assert.equal(a.hp,a.maxHp-30,'80 = 50 armor + 30 hp');
  assert.equal(b.armor,0); assert.equal(b.hp,b.maxHp-30,'went through the first and hit the second');
  const e2=mk(), h2=e2.state.players[0]; Object.assign(h2,{x:150,y:300});
  hold(e2,30,{a:0,right:true});
  assert(Math.abs(slowed/(h2.x-150)-C.slow)<0.02,'charging walks at 70%');
 }
 // A javelin that reaches a wall sticks in it, for 4 s.
 {
  const e=mk(), s=e.state, [h,a,b]=s.players;
  Object.assign(h,{x:200,y:300}); Object.assign(a,{x:600,y:520}); Object.assign(b,{x:800,y:520});
  hold(e,110,{fire:true,a:-Math.PI/2}); hold(e,1,{a:-Math.PI/2});
  fly(e);
  assert.equal(s.spears.length,1); assert(!s.spears[0].ground); assert(s.spears[0].y<40);
  hold(e,4*60+5,{}); assert.equal(s.spears.length,0);
 }
 // 3 javelins, 0.8 s apart; empty means a 3 s reload; holding with none left starts it.
 {
  const e=mk(), s=e.state, h=s.players[0]; Object.assign(h,{x:480,y:300});
  for(let k=0;k<3;k++){hold(e,16,{fire:true,a:Math.PI/2});hold(e,49,{a:Math.PI/2});}
  assert.equal(h.ammo,0); assert(h.reload>1.5);
  hold(e,30,{fire:true,a:Math.PI/2}); assert.equal(h.charge,0,'no charging while reloading');
  hold(e,3*60,{a:Math.PI/2}); assert.equal(h.ammo,3);
 }
 // Heart mode: a slash or weak javelin costs 1 heart, a full charge 2.
 {
  const e=mk({mode:'quick',hearts:3}), s=e.state, [h,a,b]=s.players;
  Object.assign(h,{x:150,y:300}); Object.assign(a,{x:300,y:300}); Object.assign(b,{x:800,y:520});
  hold(e,30,{fire:true,a:0}); hold(e,1,{a:0});
  fly(e); assert.equal(a.hp,2);
  a.invuln=0; s.bullets=[]; h.cooldown=0; Object.assign(a,{x:190});
  hold(e,6,{fire:true,a:0}); hold(e,1,{a:0}); assert.equal(a.hp,1,'slash: 1 heart');
  Object.assign(a,{hp:2,invuln:0,x:450}); h.cooldown=0;
  hold(e,110,{fire:true,a:0}); hold(e,1,{a:0});
  fly(e); assert.equal(a.hp,0); assert(!a.alive,'full charge took the last 2 hearts');
 }
 // Thiên Thương Giáng: Q flies up over the spot, the landing mark follows the mouse inside the
 // circle; Q again dives onto it (over walls), the stab hits everyone in the circle, then 0.4 s stuck.
 {
  const e=mk(), s=e.state, [h,a,b]=s.players;
  Object.assign(h,{x:200,y:300}); Object.assign(a,{x:400,y:300}); Object.assign(b,{x:415,y:330});
  s.walls.push({x:300,y:200,w:16,h:200});  // a wall right in the way
  s.items=[{x:200,y:300,type:'speed'}];
  hold(e,1,{skill:true,a:0,reach:200});
  assert.equal(h.air,'up'); assert(Math.abs(h.skillCd-L.cooldown)<0.02); assert(s.events.some(ev=>ev.type==='leap'));
  assert.equal(e.damage(0,1),false,'shots fly through in the sky');
  hold(e,Math.ceil(L.rise*60)+2,{skill:true,a:0,reach:200,right:true});
  assert.equal(h.air,'hover','holding Q does not dive'); assert.equal(h.x,200,'stays over the take-off spot');
  assert.equal(s.items.length,1,'no pickups in the sky');
  assert(Math.abs(h.leapX-400)<1e-6&&Math.abs(h.leapY-300)<1e-6,'mark on the mouse');
  hold(e,5,{a:Math.PI/2,reach:9999});
  assert(Math.abs(h.leapY-300-L.range)<1e-6&&Math.abs(h.leapX-200)<1e-6,'mouse outside: mark on the circle edge');
  assert.equal(h.air,'hover','hover waits for the second press');
  hold(e,1,{a:0,reach:200}); hold(e,1,{skill:true,a:0,reach:200});
  assert.equal(h.air,'down'); assert(s.events.some(ev=>ev.type==='dive'));
  assert.equal(e.damage(0,1),false,'still untouchable while diving');
  hold(e,Math.ceil(L.dive*60)+1,{});
  assert.equal(h.air,''); assert(Math.abs(h.x-400)<20,'landed over the wall'); assert(h.recover>0); assert(h.leapX===undefined);
  assert(s.events.some(ev=>ev.type==='slam'));
  assert.equal(a.armor,50-L.damage); assert.equal(b.armor,50-L.damage,'both in the circle took the stab');
  assert(Math.hypot(a.x-h.x,a.y-h.y)>30,'pushed out');
  const x=h.x; hold(e,6,{right:true}); assert.equal(h.x,x,'stuck just after landing');
  hold(e,20,{right:true}); assert(h.x>x);
  hold(e,1,{skill:true,a:0}); assert.equal(h.air,'','on cooldown');
 }
 // Q pressed twice fast dives as soon as it is up; no second press dives by itself after the hover.
 {
  const e=mk(), s=e.state, h=s.players[0]; Object.assign(h,{x:200,y:300});
  hold(e,1,{skill:true,a:0,reach:120}); hold(e,2,{a:0,reach:120}); hold(e,1,{skill:true,a:0,reach:120});
  assert.equal(h.air,'up'); hold(e,Math.ceil(L.rise*60)+1,{a:0,reach:120});
  assert.equal(h.air,'down','queued dive');
  const e2=mk(), s2=e2.state, h2=s2.players[0]; Object.assign(h2,{x:200,y:300});
  hold(e2,1,{skill:true,a:0,reach:150});
  hold(e2,Math.round((L.rise+L.hover)*60)-6,{a:0,reach:150}); assert.equal(h2.air,'hover');
  hold(e2,10,{a:0,reach:150}); assert.equal(h2.air,'down','auto dive when the hover runs out');
  hold(e2,30,{}); assert(Math.abs(h2.x-350)<3,'onto the mark');
 }
 // Phones (no mouse reach): the move stick pushes the mark, capped at the circle; dives out of walls.
 {
  const e=mk(), s=e.state, h=s.players[0]; Object.assign(h,{x:160,y:288});
  hold(e,1,{skill:true}); assert.equal(h.leapX,160);
  hold(e,30,{moveA:0}); assert(Math.abs(h.leapX-160-Math.min(L.range,L.aimSpeed*30/60))<2,'stick moves the mark');
  hold(e,60,{moveA:0}); assert(Math.abs(h.leapX-160-L.range)<1e-6,'capped at the edge');
  const e2=mk(), s2=e2.state, h2=s2.players[0]; Object.assign(h2,{x:96,y:96});
  s2.walls.push({x:200,y:60,w:80,h:80});
  hold(e2,1,{skill:true,a:0,reach:144}); hold(e2,30,{a:0,reach:144}); hold(e2,1,{skill:true,a:0,reach:144});
  assert(!s2.walls.some(w=>h2.leapX>w.x&&h2.leapX<w.x+w.w&&h2.leapY>w.y&&h2.leapY<w.y+w.h));
 }
}
// Bot Lao Thủ: charges from afar, throws, slashes up close, flies up and dives onto foes.
{
 let charged=false, thrown=0, leaps=0, dives=0, slashes=0;
 for(let r=0;r<8&&!(charged&&thrown&&leaps&&dives&&slashes);r++){
  const e=new Engine([{name:'Bot',bot:true,tankId:'hunter'},{name:'P',bot:false,tankId:'red'}],5);
  const s=e.state; e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
  step(e,180);
  const [b,p]=s.players; Object.assign(b,{x:150,y:300}); Object.assign(p,{x:600,y:300});
  let last=e.serial;
  for(let f=0;f<14*60;f++){b.invuln=99; Object.assign(p,{hp:100,armor:50,alive:true,invuln:0});
   if(f>10*60&&!b.air&&f%30===0)Object.assign(p,{x:b.x+40,y:b.y});
   e.step(1/60,[{},{}]);
   if(b.charge>=Engine.WEAPONS.hunter.charge.time*0.5)charged=true;
   for(const ev of s.events)if(ev.id>last&&ev.player===0){if(ev.type==='shoot')thrown++;if(ev.type==='leap')leaps++;if(ev.type==='dive')dives++;if(ev.type==='slash')slashes++;}
   last=e.serial;}
 }
 assert(charged,'bot charges'); assert(thrown>0,'bot throws'); assert(leaps>0,'bot flies up'); assert(dives>0,'bot dives');
 assert(slashes>0,'bot slashes');
}
// Bots run out of a diving Lao Thủ's red landing circle.
{
 let escaped=0;
 for(let r=0;r<5;r++){
  const e=new Engine([{name:'Lao',bot:false,tankId:'hunter'},{name:'Bot',bot:true,tankId:'red'}],5);
  const s=e.state; e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
  step(e,180);
  const [h,b]=s.players; Object.assign(h,{x:200,y:300}); Object.assign(b,{x:420,y:300});
  e.step(1/60,[{skill:true,a:0,reach:220},{}]);
  for(let f=0;f<Math.ceil(Engine.LEAP.rise*60)+1;f++)e.step(1/60,[{a:0,reach:220},{}]);
  e.step(1/60,[{skill:true,a:0,reach:220},{}]);
  const lx=h.leapX, ly=h.leapY;
  for(let f=0;f<40;f++)e.step(1/60,[{},{}]);
  if(Math.hypot(b.x-lx,b.y-ly)>Engine.LEAP.radius+17*0.5||b.armor===50)escaped++;
 }
 assert(escaped>=2,'bots often get out of the circle: '+escaped+'/5');
}
// Test Nhân Vật sandbox: starts at once, open yard, no rounds, dummies come back, live hero swap.
{
 const e=new Engine([
  {name:'Lao Thủ',bot:false,color:3,tankId:'hunter',team:'hero'},
  {name:'Bia Tập Đứng',bot:true,color:1,tankId:'red',team:'dummy'},
  {name:'Bia Tập Di Chuyển',bot:true,color:0,tankId:'green',team:'dummy'}
 ],99,0,{mode:'test',cols:15,rows:9,zone:false,roundTime:0,target:99});
 const s=e.state, [p,d1]=s.players;
 assert.equal(s.phase,'play','test mode starts immediately'); assert.equal(s.walls.length>4,true);
 // Hold-to-charge javelin, full charge.
 for(let k=0;k<110;k++) e.step(1/60,[{fire:true,a:0}]);
 assert(Math.abs(p.charge-Engine.WEAPONS.hunter.charge.time)<1e-9,'holding fire builds full charge');
 e.step(1/60,[{fire:false,a:0}]);
 assert.equal(s.bullets.length,1); assert.equal(s.bullets[0].charged,true);
 // Dummies never shoot; a dummy that falls comes back where it stood.
 Object.assign(d1,{hp:1,armor:0,invuln:0}); e.damage(1,0,10);
 assert(!d1.alive); const sx=d1.spawnX;
 for(let k=0;k<150;k++) e.step(1/60,[{}]);
 assert(d1.alive,'dummy respawns'); assert.equal(d1.x,sx); assert.equal(s.phase,'play','no round end');
 // Q: real-match cooldown by default in the yard; setNoSkillCd(true) makes cooldown instant (0s).
 e.step(1/60,[{skill:true}]); assert.equal(p.air,'up'); assert(Math.abs(p.skillCd-Engine.LEAP.cooldown)<0.05,'test yard uses real-match cooldown by default');
 assert.equal(e.setNoSkillCd(true),true);
 assert.equal(p.skillCd,0,'enabling infinite cooldown clears active skillCd immediately');
 assert(e.switchHero(0,'red')&&p.tankId==='red'&&p.mag===5&&p.air==='');
 e.step(1/60,[{skill:true,a:0}]);
 assert.equal(p.skillCd,0,'infinite cooldown keeps skillCd at 0 after casting');
 assert.equal(e.setNoSkillCd(false),false);
 assert(e.switchHero(0,'hunter')&&p.tankId==='hunter'&&p.mag===3);
 assert.equal(e.switchHero(0,'boss'),false);
}
// Kỹ Sư Drone (preview): the orb always blows up, on a player, on a wall or when its life runs out,
// and hurts every enemy in the blast once, never its owner.
{
 const W=Engine.WEAPONS.engineer, B=W.blast;
 assert(W&&B&&W.mag===4&&W.bounces===0,'engineer weapon row');
 const mk=()=>{
  const e=new Engine([
   {name:'Kỹ Sư',bot:false,color:2,tankId:'engineer',team:''},
   {name:'A',bot:false,color:1,tankId:'red',team:''},
   {name:'B',bot:false,color:0,tankId:'green',team:''}
  ],99,0,{cols:15,rows:9,zone:false,target:99});
  const s=e.state; s.phase='play'; s.walls=[];
  for(const q of s.players)Object.assign(q,{invuln:0,cooldown:0,reload:0});
  return e;
 };
 // Direct hit: the touched player and a neighbour inside the radius both take blast damage.
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:380,y:300}); Object.assign(b,{x:380,y:300+B.radius-6});
  const hp0=[a.hp+a.armor,b.hp+b.armor];
  e.shoot(p,0); assert.equal(s.bullets.length,1); assert.equal(s.bullets[0].blast,true);
  assert.equal(p.ammo,3,'an orb costs one round');
  const evs=[];
  for(let k=0;k<60&&s.bullets.length;k++){e.step(1/60,[{},{},{}]);evs.push(...s.events.map(v=>v.type));}
  assert.equal(s.bullets.length,0,'orb popped on contact');
  assert(evs.includes('blast'),'blast event for every client');
  assert.equal(hp0[0]-(a.hp+a.armor),B.damage,'touched player takes blast damage once');
  assert.equal(hp0[1]-(b.hp+b.armor),B.damage,'neighbour in the radius takes it too');
  assert.equal(p.hp,p.maxHp,'owner is never hurt by her own blast');
 }
 // Nobody in the way: it pops by itself after its life, around speed*life px out.
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:100,y:100,a:0}); Object.assign(a,{x:100,y:600}); Object.assign(b,{x:100+W.speed*W.life,y:100+B.radius-8});
  const hp=b.hp+b.armor;
  e.shoot(p,0);
  let pop=null;
  for(let k=0;k<120&&s.bullets.length;k++){const x=s.bullets[0].x;e.step(1/60,[{},{},{}]);if(!s.bullets.length)pop=x;}
  assert(pop!==null&&Math.abs(pop-100-W.speed*W.life)<12,'pops at the end of its life: '+pop);
  assert.equal(hp-(b.hp+b.armor),B.damage,'blast at the end of its life still hurts nearby enemies');
 }
 // A wall in the way: it blows up there instead of bouncing.
 {
  const e=mk(), s=e.state, [p]=s.players;
  Object.assign(p,{x:100,y:100,a:0}); s.walls=[{x:180,y:0,w:20,h:400}];
  e.shoot(p,0);
  for(let k=0;k<60&&s.bullets.length;k++)e.step(1/60,[{},{},{}]);
  assert.equal(s.bullets.length,0,'orb pops on the wall');
  assert(s.spears.length===0,'no javelin left behind');
 }
 // Heart mode: one heart per blast.
 {
  const e=new Engine([
   {name:'Kỹ Sư',bot:false,color:2,tankId:'engineer',team:''},
   {name:'A',bot:false,color:1,tankId:'red',team:''}
  ],99,0,{mode:'quick',cols:15,rows:9,zone:false,target:99,hearts:3});
  const s=e.state, [p,a]=s.players; s.phase='play'; s.walls=[];
  if(e.hearts){
   Object.assign(p,{x:300,y:300,a:0,cooldown:0,reload:0}); Object.assign(a,{x:360,y:300,invuln:0});
   const h=a.hp; e.shoot(p,0);
   for(let k=0;k<60&&s.bullets.length;k++)e.step(1/60,[{},{}]);
   assert.equal(h-a.hp,1,'a blast costs one heart');
  }
 }
 // Test yard swap to her.
 {
  const e=new Engine([
   {name:'Lao Thủ',bot:false,color:3,tankId:'hunter',team:'hero'},
   {name:'Bia',bot:true,color:1,tankId:'red',team:'dummy'}
  ],99,0,{mode:'test',cols:15,rows:9,zone:false,roundTime:0,target:99});
  assert(e.switchHero(0,'engineer')&&e.state.players[0].mag===4&&e.state.players[0].maxHp===Engine.CHARACTERS.engineer.hp);
 }
 // Q, Drone Chiến Đấu (RC Combat Drone): engineer stands still holding controller, WASD flies drone,
 // fire shoots plasma bolts forward, Q again detonates early at drone position, auto-explodes after 10s.
 const D=Engine.DRONE;
 assert(D&&D.life===10&&D.speed===157&&D.shotSpeed*D.shotLife<=165&&Engine.SKILLS.engineer==='drone','engineer Q is the 10s +20%-speed short-range RC drone');
 const run=(e,n,ctl)=>{const evs=[];for(let k=0;k<n;k++){e.step(1/60,ctl?ctl(k):[{},{},{}]);evs.push(...e.state.events.map(v=>v.type));}return evs;};
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:100,y:300,a:0}); Object.assign(a,{x:300,y:300}); Object.assign(b,{x:880,y:520});
  const hp0=[a.hp+a.armor,b.hp+b.armor], ammo0=p.ammo;
  let evs=run(e,1,()=>[{skill:true,a:0},{},{}]);
  assert.equal(s.missiles.length,1,'Q sends one RC drone');
  assert(s.missiles[0].drone&&evs.includes('drone'),'drone launch event');
  assert.equal(p.piloting,true,'engineer enters piloting stance');
  assert(Math.abs(p.skillCd-D.cooldown)<0.05,'drone cooldown');
  // Fly drone East with WASD while engineer stays completely stationary!
  evs=run(e,30,()=>[{right:true,a:0},{},{}]);
  assert.equal(p.x,100,'engineer stands completely still while piloting');
  assert.equal(p.y,300,'engineer y stays fixed while piloting');
  assert(s.missiles[0].x>180,'WASD steers the drone East');
  // One click fires 2 small parallel straight plasma bolts without consuming orb ammo
  evs=run(e,1,()=>[{fire:true,a:0},{},{}]);
  assert(evs.includes('droneShoot'),'clicking fires drone plasma bolts');
  assert.equal(s.bullets.filter(bl=>bl.droneShot).length,2,'drone fires 2 small parallel bolts per shot');
  assert.equal(p.ammo,ammo0,'drone shots do not use engineer orb ammo');
  run(e,30,()=>[{a:0},{},{}]);
  assert(a.hp+a.armor<hp0[0],'drone plasma bolts damaged the foe within short range');
  // Fly drone right onto foe and press Q early to detonate at that exact spot!
  a.invuln=0;
  const hpBeforeBlast=a.hp+a.armor;
  Object.assign(s.missiles[0],{x:a.x-10,y:a.y});
  evs=run(e,1,()=>[{skill:true,a:0},{},{}]);
  assert(evs.includes('droneBlast'),'early Q press detonates drone immediately');
  assert.equal(s.missiles.length,0,'drone removed on early detonation');
  assert.equal(p.piloting,false,'control returns to engineer after detonation');
  assert.equal(hpBeforeBlast-(a.hp+a.armor),D.damage,'foe in radius takes full drone blast');
  assert.equal(hp0[1],b.hp+b.armor,'far player untouched');
  assert.equal(p.hp,p.maxHp,'engineer never hurt by her drone');
 }
 // Drone has 3 HP: hits 1-2 chip HP with droneHit sparks while piloting continues; hit 3 auto-explodes!
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:100,y:300,a:0}); Object.assign(a,{x:164,y:300,a:Math.PI}); Object.assign(b,{x:900,y:540});
  const hp=[a.hp+a.armor,p.hp+p.armor];
  run(e,1,()=>[{skill:true,a:0},{},{}]);
  assert.equal(s.missiles[0].hp,3,'drone launches with 3 HP');
  assert.equal(s.missiles[0].maxHp,3,'drone maxHp is 3');
  // Hit 1: survives at 2 HP, piloting continues, no blast yet
  a.cooldown=0; e.shoot(a,1);
  let evs=run(e,20);
  assert(evs.includes('droneHit')&&!evs.includes('droneBlast'),'hit 1 chips drone HP without exploding');
  assert.equal(s.missiles.length,1,'drone stays alive after hit 1');
  assert.equal(s.missiles[0].hp,2,'drone hp drops to 2');
  assert.equal(p.piloting,true,'piloting continues after hit 1');
  // Hit 2: survives at 1 HP, piloting continues
  a.cooldown=0; e.shoot(a,1);
  evs=run(e,20);
  assert(evs.includes('droneHit')&&!evs.includes('droneBlast'),'hit 2 chips drone HP to 1');
  assert.equal(s.missiles.length,1,'drone stays alive after hit 2');
  assert.equal(s.missiles[0].hp,1,'drone hp drops to 1');
  assert.equal(p.piloting,true,'piloting continues after hit 2');
  // Hit 3: auto-explodes (droneBlast), damages close shooter inside radius, returns control!
  a.cooldown=0; e.shoot(a,1);
  evs=run(e,20);
  assert(evs.includes('droneBlast')&&!evs.includes('droneDown'),'hit 3 triggers automatic droneBlast');
  assert.equal(s.missiles.length,0,'drone removed after 3rd hit explosion');
  assert.equal(p.piloting,false,'piloting ends when drone explodes on 3rd hit');
  assert.equal(hp[0]-(a.hp+a.armor),D.damage,'foe inside blast radius takes full drone blast on 3rd hit');
  assert.equal(hp[1],p.hp+p.armor,'engineer unhurt by her own drone explosion');
 }
 // Auto-explodes after 10 seconds if Q is not pressed early.
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:100,y:100,a:Math.PI/2}); Object.assign(a,{x:880,y:520}); Object.assign(b,{x:900,y:540});
  s.time=999;  // keep the round going past the 10s drone life
  s.walls=[{x:0,y:-20,w:2000,h:20},{x:0,y:1000,w:2000,h:20},{x:-20,y:0,w:20,h:2000},{x:960,y:0,w:20,h:2000}];
  run(e,1,()=>[{skill:true},{},{}]);
  assert.equal(s.missiles.length,1);
  run(e,Math.floor((D.life-0.5)*60));
  assert.equal(s.missiles.length,1,'still flying before 10s');
  const evs=run(e,40);
  assert(evs.includes('droneBlast')&&s.missiles.length===0&&!p.piloting,'drone auto-explodes at 10s');
 }
 // Its engineer falls while piloting: the drone falls too.
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:100,y:100,a:0}); Object.assign(a,{x:880,y:520}); Object.assign(b,{x:900,y:540});
  run(e,1,()=>[{skill:true},{},{}]);
  p.alive=false;
  const evs=run(e,2);
  assert(evs.includes('droneDown')&&s.missiles.length===0,'drone falls with its engineer');
 }
}
// Song Kiếm (preview): no gun; holding fire chains cuts (front, back, then a spin that also cuts
// bullets out of the air). Q Ảnh Bộ dashes through foes, cutting each once.
{
 const M=Engine.MELEE.blade, S=M.spin, D=Engine.DASH;
 assert(M&&D&&!Engine.WEAPONS.blade,'Song Kiếm has a melee row and no gun');
 assert(M.delay>0.35,'cuts are slower than the hit blink, so every cut can land');
 const mk=(opts={})=>{
  const e=new Engine([
   {name:'Song Kiếm',bot:false,color:2,tankId:'blade',team:''},
   {name:'A',bot:false,color:1,tankId:'red',team:''},
   {name:'B',bot:false,color:0,tankId:'green',team:''}
  ],99,0,{cols:15,rows:9,zone:false,target:99,...opts});
  const s=e.state; s.phase='play'; s.time=999; s.walls=[];
  for(const q of s.players)Object.assign(q,{invuln:0,cooldown:0,reload:0});
  return e;
 };
 const run=(e,n,ctl)=>{const evs=[];for(let k=0;k<n;k++){e.step(1/60,ctl?ctl(k):[{},{},{}]);evs.push(...e.state.events.map(v=>v.type));}return evs;};
 const life=q=>q.hp+q.armor;
 // Hold fire: cut, cut, spin = 16 + 16 + 26, each cut steps her forward; no ammo, no reload.
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  assert.equal(p.mag,0); assert.equal(p.maxHp,Engine.CHARACTERS.blade.hp);
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:350,y:300,a:Math.PI}); Object.assign(b,{x:880,y:540});
  const h0=life(a);
  let evs=run(e,1,()=>[{fire:true,a:0},{},{}]);
  assert(evs.includes('cut')&&p.cutHand==='front','first cut, front blade');
  assert.equal(h0-life(a),M.damage,'a cut does 16');
  assert(p.x>300+M.step-2,'the cut steps her forward: '+p.x);
  evs=run(e,Math.ceil(M.delay*60)+1,()=>[{fire:true,a:0},{},{}]);
  assert(evs.includes('cut')&&p.cutHand==='back','second cut, other blade');
  assert.equal(h0-life(a),2*M.damage);
  evs=run(e,Math.ceil(M.delay*60)+1,()=>[{fire:true,a:0},{},{}]);
  assert(evs.includes('spin')&&p.cutHand==='spin'&&p.combo===0,'every third cut is the spin');
  assert.equal(h0-life(a),2*M.damage+S.damage);
  assert.equal(life(b),b.maxHp+b.maxArmor,'far player untouched');
  assert(!evs.includes('reload')&&p.ammo===0,'nothing to reload');
 }
 // The combo resets after a pause; a cut misses behind her, the spin does not.
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:255,y:300}); Object.assign(b,{x:880,y:540});
  const h0=life(a);
  run(e,1,()=>[{fire:true,a:0},{},{}]);
  assert.equal(life(a),h0,'a cut only hits in front');
  run(e,Math.ceil(M.chain*60)+2);
  assert.equal(p.combo,0,'combo resets after a pause');
  run(e,1,()=>[{fire:true,a:0},{},{}]);
  assert.equal(p.cutHand,'front');
  Object.assign(p,{x:300,y:300,combo:2,comboTime:0.5,cooldown:0}); Object.assign(a,{x:255,y:300,invuln:0,a:0});  // facing her: no backstab
  run(e,1,()=>[{fire:true,a:0},{},{}]);
  assert.equal(h0-life(a),S.damage,'the spin hits all round her');
 }
 // A wall between them stops a cut.
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:356,y:300}); Object.assign(b,{x:880,y:540});
  s.walls=[{x:330,y:200,w:6,h:200}];
  const h0=life(a);
  run(e,1,()=>[{fire:true,a:0},{},{}]);
  assert.equal(life(a),h0,'no cutting through walls');
 }
 // The spin cuts enemy bullets out of the air.
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:300,y:300,a:0,combo:2,comboTime:0.5}); Object.assign(a,{x:420,y:300,a:Math.PI});
  Object.assign(b,{x:880,y:540});
  e.shoot(a,1); s.bullets[0].x=350;  // the bullet is already on its way, 50 px out
  assert.equal(s.bullets.length,1);
  const h0=life(p);
  const evs=run(e,1,()=>[{fire:true,a:0},{},{}]);
  assert(evs.includes('spin')&&evs.includes('parry'),'spin parries');
  assert.equal(s.bullets.length,0,'the bullet is gone');
  run(e,30);
  assert.equal(life(p),h0,'she is not hit');
 }
 // Q Ảnh Bộ: 2 shorter (~95 px) dashes, leaving origin shadow at start; 3rd press blinks back to origin!
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:100,y:300,a:0}); Object.assign(a,{x:150,y:300}); Object.assign(b,{x:880,y:540});
  const h0=life(a);
  assert.equal(D.dashes,2,'2 dashes before blink back');
  // Press 1: short dash East through foe
  let evs=run(e,1,()=>[{skill:true,a:0},{},{}]);
  assert(evs.includes('dash')&&p.dash,'dash 1 starts');
  evs=run(e,Math.ceil(D.time*60)+2);
  assert(!p.dash&&evs.includes('dashCut'),'dash 1 ends, cut the foe on the way');
  assert(Math.abs(p.x-100-D.speed*D.time)<12,'shorter dash length ~95: '+(p.x-100));
  assert(p.x>a.x,'she went through the foe');
  assert.equal(h0-life(a),D.damage,'foe takes dash damage once');
  assert(Math.abs(p.skillCd-(D.cooldown-D.time))<0.1,'full cooldown, hit or miss: '+p.skillCd);
  assert(p.shadowTime>0&&p.shadowX===100&&p.shadowY===300&&p.dashLeft===1,'origin shadow kept, 1 dash left');
  // Press 2: chains Dash #2 South (orthogonal zig-zag), origin shadow stays at (100, 300)
  const xAfter1=p.x;
  evs=run(e,1,()=>[{skill:true,moveA:Math.PI/2,a:Math.PI/2},{},{}]);
  assert(evs.includes('dash')&&p.dash&&p.dashLeft===0,'dash 2 starts, 0 dashes left');
  run(e,Math.ceil(D.time*60)+2);
  assert(!p.dash&&p.y>370&&Math.abs(p.x-xAfter1)<4,'dash 2 went South ~95px: y='+p.y);
  assert(p.shadowTime>0&&p.shadowX===100&&p.shadowY===300,'origin shadow unchanged at start');
  // Press 3: blink back onto the original starting shadow (100, 300)
  evs=run(e,1,()=>[{skill:true},{},{}]);
  assert(evs.includes('blinkIn')&&p.x===100&&p.y===300&&!(p.shadowTime>0)&&!p.dashLeft,'Q 3rd press blinks back to origin');
  run(e,2);
  assert.equal(p.x,100,'no extra dash right after');
 }
 // A miss keeps the full cooldown; a wall stops the dash; shots fly through her.
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:100,y:300,a:0}); Object.assign(a,{x:500,y:120,a:Math.PI/2}); Object.assign(b,{x:880,y:540});
  s.walls=[{x:165,y:200,w:20,h:200}];
  run(e,1,()=>[{skill:true,a:0},{},{}]);
  assert(e.damage(0,1)===false,'shots fly through her mid-dash');
  run(e,Math.ceil(D.time*60)+2);
  assert(p.x<165-16&&p.x>130,'stopped at the wall: '+p.x);
  assert(Math.abs(p.skillCd-(D.cooldown-D.time))<0.1,'full cooldown on a miss: '+p.skillCd);
 }
 // Holding Q does not trigger dash 2 or blink back; shadow fades; queued mid-dash presses chain cleanly.
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:100,y:300,a:0}); Object.assign(a,{x:880,y:120}); Object.assign(b,{x:880,y:540});
  run(e,Math.ceil(D.time*60)+4,()=>[{skill:true,a:0},{},{}]);
  assert(p.shadowTime>0&&p.dashLeft===1&&p.x>175,'held Q: dashed once, still away from origin');
  run(e,Math.ceil(D.shadow*60)+2);
  assert(!(p.shadowTime>0)&&p.dashLeft===0&&p.x>175,'shadow and dashLeft gone after shadow time');
  run(e,1,()=>[{skill:true},{},{}]);
  assert(p.x>175&&!p.dash,'no blink and no dash while the cooldown runs');
  // Queued press mid-Dash 1 chains Dash 2; queued press mid-Dash 2 blinks back to (100, 300).
  const e2=mk(), s2=e2.state, [q]=s2.players;
  Object.assign(q,{x:100,y:300,a:0}); Object.assign(s2.players[1],{x:880,y:120}); Object.assign(s2.players[2],{x:880,y:540});
  run(e2,1,()=>[{skill:true,a:0},{},{}]); run(e2,1); run(e2,1,()=>[{skill:true,a:0},{},{}]);
  assert(q.dash&&q.dashLeft===1,'still in dash 1 after early press 2');
  run(e2,Math.ceil(D.time*60)+1);
  assert(q.dash&&q.dashLeft===0,'queued press 2 started dash 2 right after dash 1');
  run(e2,1,()=>[{skill:true,a:0},{},{}]);
  run(e2,Math.ceil(D.time*60)+2);
  assert.equal(q.x,100,'queued press 3 mid-dash 2 blinks back to origin once dash 2 ends');
 }
 // Đâm Lén: a cut from behind the foe (judged by its aim) does 1.5x; from the front it does not.
 {
  const B=Engine.BACKSTAB;
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(b,{x:880,y:540});
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:350,y:300,a:0});   // a looks away from her
  let h0=life(a), evs=run(e,1,()=>[{fire:true,a:0},{},{a:0}]);
  assert(evs.includes('backstab'),'backstab event');
  assert.equal(h0-life(a),Math.round(M.damage*B.bonus),'cut from behind does 1.5x');
  Object.assign(p,{x:300,y:300,a:0,cooldown:0,combo:0}); Object.assign(a,{x:350,y:300,a:Math.PI,invuln:0});   // a faces her
  h0=life(a); evs=run(e,1,()=>[{fire:true,a:0},{a:Math.PI},{}]);
  assert.equal(h0-life(a),M.damage,'cut from the front does normal damage');  // (events from the first cut may still be listed)
 }
 // Heart mode: a backstab still costs one heart, and slows the foe for a moment.
 {
  const e=mk({mode:'quick',hearts:3}), s=e.state, [p,a,b]=s.players;
  if(e.hearts){
   Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:350,y:300,a:0,invuln:0}); Object.assign(b,{x:880,y:540});
   const h=a.hp; run(e,1,()=>[{fire:true,a:0},{a:0},{}]);
   assert.equal(h-a.hp,1,'one heart'); assert(a.slowTime>0,'slowed');
   const x0=a.x; run(e,20,()=>[{},{right:true,a:0},{}]);
   const slowGo=a.x-x0; a.slowTime=0; const x1=a.x; run(e,20,()=>[{},{right:true,a:0},{}]);
   assert(slowGo<(a.x-x1)*0.8,'moves slower while slowed: '+slowGo.toFixed(1)+' vs '+(a.x-x1).toFixed(1));
  }
 }
 // Heart mode: a cut costs one heart.
 {
  const e=mk({mode:'quick',hearts:3}), s=e.state, [p,a,b]=s.players;
  if(e.hearts){
   Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:350,y:300,invuln:0}); Object.assign(b,{x:880,y:540});
   const h=a.hp; run(e,1,()=>[{fire:true,a:0},{},{}]);
   assert.equal(h-a.hp,1,'a cut costs one heart');
  }
 }
 // Bots play her: they close in and cut, and nothing breaks over a long match.
 {
  const e=new Engine([
   {name:'SK',bot:true,color:2,tankId:'blade'},{name:'N',bot:true,color:1,tankId:'red'}
  ],3,0,{cols:15,rows:9,zone:false,target:3});
  const evs=[];
  for(let k=0;k<60*90&&e.state.phase!=='end';k++){e.step(1/60);evs.push(...e.state.events.map(v=>v.type));}
  assert(evs.includes('cut'),'bot Song Kiếm cuts');
 }
}
// Rối Sư: base tap = short curved daggerSlash (reach 26, alternates front/back); hold & release = 1-shot 3-knife fan -> auto-reload;
// Q = 20s Marionette (30s CD): tap = steps right beside Rối Sư (+18px) & extends arm to slash VERY FAR (92px);
// hold = spits 1 HUGE venomous needle (pierces at full charge + strong poison DoT);
// Q 3-hit Joint Combo while transformed: Q1 & Q2 = Rối Sư + Marionette fly forward slashing together; Q3 = joint sky-leap & Spinning Drill slam!
{
 const W=Engine.WEAPONS.puppeteer, P=Engine.PUPPET;
 assert(W&&W.knife&&W.charge&&W.slash&&P,'Rối Sư has dagger slash, charged 1-knife throw, and puppet');
 assert.equal(Engine.SKILLS.puppeteer,'puppet');
 assert.equal(W.mag,1,'throwing knife auto-reloads after 1 throw');
 assert.equal(W.slash.reach,26,'short close-range dagger slash');
 assert.equal(P.time,20,'puppet lasts 20s');
 assert.equal(P.cooldown,35,'puppet cooldown is 35s');
 const mk=(opts={})=>{
  const e=new Engine([
   {name:'Rối Sư',bot:false,color:3,tankId:'puppeteer',team:''},
   {name:'A',bot:false,color:1,tankId:'red',team:''},
   {name:'B',bot:false,color:0,tankId:'green',team:''}
  ],99,0,{cols:15,rows:9,zone:false,target:99,...opts});
  const s=e.state; s.phase='play'; s.time=999; s.walls=[];
  for(const q of s.players)Object.assign(q,{invuln:0,cooldown:0,reload:0});
  return e;
 };
 const run=(e,n,ctl)=>{const evs=[];for(let k=0;k<n;k++){e.step(1/60,ctl?ctl(k):[{},{},{}]);evs.push(...e.state.events.map(v=>v.type));}return evs;};
 const life=q=>q.hp+q.armor;
 // 1) Base form tap = short curved daggerSlash (reach 26, alternates front/back, 0 ammo, works while reloading).
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  assert.equal(p.mag,1); assert.equal(p.maxHp,Engine.CHARACTERS.puppeteer.hp);
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:336,y:300}); Object.assign(b,{x:368,y:300});
  run(e,2,()=>[{fire:true,a:0},{},{}]);
  const evs=run(e,1,()=>[{fire:false,a:0},{},{}]);
  assert(evs.includes('daggerSlash'),'quick tap performs distinct daggerSlash');
  assert.equal(p.cutHand,'front','first slash uses forehand');
  assert.equal(p.ammo,1,'dagger slash uses no ammo');
  assert.equal(fullLife(a)-life(a),W.slash.damage,'hits close foe within short dagger reach');
  assert.equal(life(b),fullLife(b),'does NOT hit distant foe (short reach 26)');
  a.invuln=0; a.x=336;
  run(e,Math.ceil(W.slash.cooldown*60)+1);
  run(e,2,()=>[{fire:true,a:0},{},{}]);
  run(e,1,()=>[{fire:false,a:0},{},{}]);
  assert.equal(p.cutHand,'back','second slash alternates to backhand');
 }
 // 2) Base form hold & release = 1 precision throwing knife -> immediately auto-reloads (mag=1), and tap slash still works mid-reload!
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:420,y:300}); Object.assign(b,{x:880,y:540});
  run(e,Math.ceil(W.charge.time*60)+2,()=>[{fire:true,a:0},{},{}]);
  assert(p.charge>=W.charge.time-1e-6,'fully charged throwing knife');
  const evs=run(e,1,()=>[{fire:false,a:0},{},{}]);
  const knives=s.bullets.filter(k=>k.owner===0);
  assert.equal(knives.length,1,'releases 1 precision throwing knife');
  assert(knives[0].knife&&knives[0].charged,'tagged as charged knife');
  assert.equal(p.ammo,0,'ammo empty after 1 throw');
  assert(p.reload>W.reload-0.05&&evs.includes('reload'),'auto-reloads immediately after 1 throw');
  run(e,40);
  assert.equal(fullLife(a)-life(a),W.charge.damage,'full-charge knife deals full charge damage');
  // Mid-reload tap daggerSlash still works!
  Object.assign(a,{x:334,invuln:0}); p.cooldown=0;
  run(e,2,()=>[{fire:true,a:0},{},{}]);
  const evs2=run(e,1,()=>[{fire:false,a:0},{},{}]);
  assert(evs2.includes('daggerSlash')&&p.reload>0,'dagger slash still works during knife reload');
  // Reload completes cleanly back to ammo=1
  run(e,Math.ceil(W.reload*60)+5);
  assert.equal(p.reload,0); assert.equal(p.ammo,1,'reloaded back to 1 throw');
 }
 // 3) Q Summon (20s/30s CD) + Tap: Marionette steps right beside Rối Sư (+18px) & extends arm to slash VERY FAR (92px)!
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:260,y:300,a:0}); Object.assign(a,{x:375,y:300}); Object.assign(b,{x:880,y:540});
  let evs=run(e,1,()=>[{skill:true,a:0,right:true},{},{}]);
  assert(evs.includes('puppet')&&p.puppet,'puppet summoned');
  assert(p.puppet.x<p.x-20,'starts behind him');
  assert(p.skillCd>P.cooldown-0.05,'30s cooldown from cast');
  assert(p.puppet.time>P.time-0.05,'20s duration');
  run(e,Math.ceil(P.cast*60)+2);
  assert.equal(p.puppet.rise,0);
  run(e,2,()=>[{fire:true,a:0},{},{}]);
  evs=run(e,1,()=>[{fire:false,a:0},{},{}]);
  assert(evs.includes('puppetSlash'),'tap triggers puppet extended-arm slash');
  assert(p.puppet.x>p.x&&p.puppet.x<=p.x+P.lungeRange+2,'Marionette stays right next to Rối Sư: '+(p.puppet.x-p.x));
  assert.equal(fullLife(a)-life(a),P.slashDmg,'extended arm slash hits distant foe 115px from Rối Sư');
 }
 // 4) Hold & release while puppet active: Marionette spits 1 HUGE, powerful venomous needle (pierces + strong DoT)!
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:260,y:300,a:0}); Object.assign(a,{x:380,y:300}); Object.assign(b,{x:440,y:300});
  run(e,1,()=>[{skill:true,a:0},{},{}]); run(e,Math.ceil(P.cast*60)+2);
  run(e,Math.ceil(P.needleTime*60)+2,()=>[{fire:true,a:0},{},{}]);
  let evs=run(e,1,()=>[{fire:false,a:0},{},{}]);
  assert(evs.includes('puppetSpit'),'hold & release spits giant poison needle');
  const needles=s.bullets.filter(k=>k.bigNeedle&&k.needle&&k.poison&&k.owner===0);
  assert.equal(needles.length,1,'fires exactly 1 HUGE venomous needle');
  assert.equal(needles[0].dmg,P.needleDmg,'full charge giant needle deals max damage');
  assert.equal(needles[0].left,2,'full charge giant needle pierces 1 foe');
  run(e,30);
  assert(a.poisonTime>0&&b.poisonTime>0,'giant needle pierced and poisoned both targets');
  const hpAfterDirect=life(a);
  assert.equal(fullLife(a)-hpAfterDirect,P.needleDmg,'giant needle dealt full direct damage');
  evs=run(e,Math.ceil(P.poisonInterval*60)+4);
  assert(evs.includes('poison')&&life(a)<hpAfterDirect,'strong poison DoT ticks over time');
 }
 // 5) Q 3-Hit Joint Combo while puppet active:
 //    Q1 -> joint forward slash 1 (puppet stays!); Q2 -> joint forward slash 2 (puppet stays!);
 //    Q3 -> joint sky-leap (drillUp) -> spinning drill plunge (drillDown) -> drillSlam AoE + poison!
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:160,y:300,a:0}); Object.assign(a,{x:230,y:300}); Object.assign(b,{x:480,y:300});
  run(e,1,()=>[{skill:true,a:0},{},{}]);
  run(e,Math.ceil((P.cast+P.arm)*60)+4);
  // Q Combo 1: joint dash 1
  const ha0=life(a);
  let evs=run(e,1,()=>[{skill:true,a:0},{},{}]);
  assert(evs.includes('puppetDash1')&&p.dash==='puppet1'&&p.puppet&&p.puppet.combo===1,'Q1 launches joint forward slash 1 and keeps puppet');
  assert(e.damage(0,1)===false,'invuln during Q1 joint dash');
  evs=run(e,Math.ceil(P.dashTime*60)+4);
  assert(!p.dash&&evs.includes('possessCut')&&ha0-life(a)===P.dashDmg,'Q1 cuts foe in path');
  assert(p.puppet&&p.puppet.combo===1,'puppet remains alive for Q2');
  // Q Combo 2: joint dash 2
  run(e,Math.ceil(P.comboCd*60)+2);
  const xBeforeQ2=p.x;
  evs=run(e,1,()=>[{skill:true,a:0},{},{}]);
  assert(evs.includes('puppetDash2')&&p.dash==='puppet2'&&p.puppet&&p.puppet.combo===2,'Q2 chains joint forward slash 2');
  run(e,Math.ceil(P.dashTime*60)+4);
  assert(p.x>xBeforeQ2+80&&p.puppet&&p.puppet.combo===2,'Q2 flew forward and puppet stays ready for Q3 drill');
  // Q Combo 3: joint sky-leap & spinning Marionette Drill slam onto foe B!
  run(e,Math.ceil(P.comboCd*60)+2);
  Object.assign(b,{x:p.x+P.drillRange,y:300,invuln:0});
  const hb0=life(b);
  evs=run(e,1,()=>[{skill:true,a:0},{},{}]);
  assert(evs.includes('drillLeap')&&p.air==='drillUp'&&p.puppet,'Q3 launches joint sky-leap');
  assert(e.damage(0,1)===false,'airborne invuln during Q3 drillUp');
  evs=run(e,Math.ceil(P.drillRise*60)+2);
  assert(evs.includes('drillDive')&&p.air==='drillDown','transitions into spinning Marionette Drill dive');
  assert(e.damage(0,1)===false,'airborne invuln during Q3 drillDown');
  evs=run(e,Math.ceil(P.drillDive*60)+3);
  assert(evs.includes('drillSlam')&&p.air===''&&p.puppet&&p.puppet.combo===0&&p.puppet.comboCd>0,'Q3 drillSlam impacts, puppet stays with the Q combo on cooldown');
  assert.equal(hb0-life(b),P.drillDmg,'Q3 drill slam deals heavy AoE damage');
  assert(b.poisonTime>0,'Q3 drill slam poisons impacted foes');
  // Q during the combo rest does nothing; once it is over, Q starts again at Q1.
  evs=run(e,1,()=>[{skill:true,a:0},{},{}]);
  assert(!evs.includes('puppetDash1')&&!p.dash,'Q waits out the combo rest');
  run(e,Math.ceil(p.puppet.comboCd*60)+20);
  assert(p.puppet&&!(p.puppet.comboCd>0),'puppet still up after the combo rest');
  evs=run(e,1,()=>[{skill:true,a:0},{},{}]);
  assert(evs.includes('puppetDash1')&&p.puppet.combo===1,'Q1 again after the combo rest');
  // The puppet form only ends when its time runs out.
  evs=run(e,Math.ceil((p.puppet.time+0.3)*60));
  assert(evs.includes('puppetEnd')&&!p.puppet,'puppet form ends when its 20s run out');
 }
 // 6) Foes can shoot the puppet down: broken, it is gone and he is stunned.
 {
  const e=mk(), s=e.state, [p,a,b]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:150,y:200}); Object.assign(b,{x:880,y:540});
  run(e,1,()=>[{skill:true,a:0},{},{}]); run(e,Math.ceil(P.cast*60)+20);
  const m=p.puppet; assert(m&&!m.rise);
  let evs=[];
  for(let k=0;k<3;k++){
   a.cooldown=0; a.invuln=0;
   const aim=Math.atan2(m.y-a.y,m.x-a.x);
   evs.push(...run(e,1,()=>[{},{fire:true,a:aim},{}]),...run(e,45,()=>[{},{a:aim},{}]));
  }
  assert(evs.includes('puppetHit')&&evs.includes('puppetBreak')&&!p.puppet,'shots break the puppet');
  assert.equal(life(p),fullLife(p),'shots on the puppet do not hurt him');
  assert(p.recover>0,'stunned when puppet breaks');
 }
 // 7) Bots play the redesigned Rối Sư smoothly over a long match!
 {
  const e=new Engine([
   {name:'RS',bot:true,color:3,tankId:'puppeteer'},{name:'N',bot:true,color:1,tankId:'red'}
  ],3,0,{cols:15,rows:9,zone:false,target:3});
  const evs=[];
  for(let k=0;k<60*90&&e.state.phase!=='end';k++){e.step(1/60);evs.push(...e.state.events.map(v=>v.type));}
  assert(evs.includes('puppet')&&(evs.includes('puppetSlash')||evs.includes('puppetSpit')),'bot Rối Sư uses puppet attacks');
 }
}
// Hiệp Sĩ Khiên: 3-hit Sword-Wave + overhead Excalibur straight beam + rest pause;
// Q = 4s stationary enlarged reflect shield (bounces all enemy projectiles back!) -> forward shockwave cone.
{
 const K=Engine.CLEAVE, G=Engine.GUARD, RADIUS_=17;
 assert.equal(Engine.SKILLS.knight,'guard');
 assert.equal(K.slow,0,'knight stands completely still while basic attacking');
 assert.equal(K.step,0,'basic attack does not slide/step forward');
 assert.equal(G.time,4,'shield lasts 4 seconds');
 assert.equal(G.slow,0,'knight stands completely still while guarding');
 const mk=(players,hearts=0)=>{
  const e=new Engine(players,99,0,{cols:15,rows:9,zone:false,target:99,hearts});
  const s=e.state; s.phase='play'; s.time=999; s.walls=[]; s.items=[]; e.itemDelay=Infinity;
  for(const q of s.players)Object.assign(q,{invuln:0,cooldown:0,reload:0});
  return e;
 };
 const duo=(hearts=0,foe='red')=>mk([{name:'HS',bot:false,color:2,tankId:'knight',team:''},{name:'A',bot:false,color:1,tankId:foe,team:''}],hearts);
 const run=(e,n,ctl)=>{const evs=[];for(let k=0;k<n;k++){e.step(1/60,ctl?ctl(k):[]);evs.push(...e.state.events.map(v=>v.type));}return evs;};
 const life=q=>q.hp+q.armor;
 // 1) Stats: as sturdy as Nam/Nữ, no gun.
 {
  const e=duo(), [p]=e.state.players;
  assert.equal(p.maxHp,Engine.CHARACTERS.knight.hp); assert.equal(p.maxArmor,50); assert.equal(p.mag,0);
 }
 // 2) Hit 1 & Hit 2 launch flying crescent swordWave projectiles that hit mid-range foes cleanly,
 //    then Hit 3 fires an overhead Excalibur straight golden beam, followed by a rest pause!
 {
  const e=duo(), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:200,y:300,a:0}); Object.assign(a,{x:360,y:300,hp:a.maxHp,armor:a.maxArmor});
  // Hit 1: trying to walk during windup & swing keeps knight completely planted!
  let evs=run(e,1,()=>[{fire:true,a:0,right:true,down:true},{}]);
  assert(evs.includes('cleaveWind')&&p.cleave>0&&p.combo===1,'Hit 1 starts windup');
  assert.equal(p.x,200,'rooted during windup X'); assert.equal(p.y,300,'rooted during windup Y');
  evs=run(e,Math.ceil(K.windup*60)+1,()=>[{a:0,right:true,down:true},{}]);
  assert(evs.includes('cleave'),'Hit 1 lands');
  assert.equal(p.x,200,'rooted when slash lands X'); assert.equal(p.y,300,'rooted when slash lands Y');
  const wave1=s.bullets.find(b=>b.swordWave&&b.owner===0);
  assert(wave1,'Hit 1 spawns a flying swordWave projectile');
  // Still rooted during active swing follow-through
  run(e,10,()=>[{a:0,right:true,down:true},{}]);
  assert.equal(p.x,200,'rooted during active swing X'); assert.equal(p.y,300,'rooted during active swing Y');
  // Let swordWave fly 160px and hit target A; once swing ends, knight can move again
  run(e,20,()=>[{a:0,right:true},{}]);
  assert(p.x>200,'can walk again once swing finishes');
  assert.equal(fullLife(a)-life(a),K.damage,'Hit 1 swordWave damages mid-range foe');
  // Hit 2
  Object.assign(p,{x:200,y:300,a:0}); Object.assign(a,{x:360,y:300,hp:a.maxHp,armor:a.maxArmor});
  evs=run(e,1,()=>[{fire:true,a:0},{}]);
  assert.equal(p.combo,2,'Hit 2 chains from Hit 1');
  evs.push(...run(e,Math.ceil(K.windup*60)+1,()=>[{a:0},{}]));
  assert(s.bullets.some(b=>b.swordWave&&b.waveDir===-1),'Hit 2 launches opposite crescent swordWave');
  // Wait delay, then Hit 3 EXCALIBUR!
  run(e,Math.ceil(K.delay*60)+1,()=>[{a:0},{}]);
  Object.assign(p,{x:200,y:300,a:0}); Object.assign(a,{x:410,y:300,hp:a.maxHp,armor:a.maxArmor});
  evs=run(e,1,()=>[{fire:true,a:0},{}]);
  assert.equal(p.combo,3,'Hit 3 begins Excalibur overhead windup');
  assert.equal(p.cutHand,'excalibur');
  assert.equal(life(a),fullLife(a),'no damage during Excalibur windup');
  evs=run(e,Math.ceil(K.exWindup*60)+1,()=>[{a:0},{}]);
  assert(evs.includes('excalibur'),'Hit 3 fires straight Excalibur beam!');
  assert.equal(fullLife(a)-life(a),K.exDamage,'Excalibur beam deals heavy damage at 210px range');
  assert(a.x>410+K.exKnock*0.8,'Excalibur knocks foe back');
  assert.equal(p.combo,0,'combo resets after Hit 3');
  assert(p.rest>K.rest*0.75&&p.cooldown>K.rest*0.75,'mandatory sword cooldown p.rest starts after 3rd hit');
  // Trying to attack immediately during cooldown is ignored
  run(e,10,()=>[{fire:true,a:0},{}]);
  assert(p.cleave===0&&p.combo===0,'cannot swing during post-Excalibur sword cooldown');
  // After cooldown finishes, knightReady fires and a fresh 3-hit combo can start!
  evs=run(e,Math.ceil(K.rest*60)+4,()=>[{a:0},{}]);
  assert(evs.includes('knightReady')&&p.rest===0,'knightReady emitted once sword cooldown finishes');
  evs=run(e,1,()=>[{fire:true,a:0},{}]);
  assert(evs.includes('cleaveWind')&&p.combo===1,'new 3-hit cycle begins cleanly after cooldown');
 }
 // 3) Point-blank foe is NOT double-hit by both close slash and its launched swordWave.
 {
  const e=duo(), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:300+RADIUS_+25,y:300});
  run(e,1,()=>[{fire:true,a:0},{}]);
  run(e,Math.ceil(K.windup*60)+12,()=>[{a:0},{}]);
  assert.equal(fullLife(a)-life(a),K.damage,'point-blank target takes single CLEAVE.damage (no double hit)');
 }
 // 4) Close cut parries enemy shot in front; Excalibur also vaporizes enemy shots along its beam.
 {
  const e=duo(), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:700,y:300,a:Math.PI});
  run(e,1,()=>[{fire:true,a:0},{fire:true,a:Math.PI}]);
  const shot=s.bullets.find(b=>b.owner===1); assert(shot,'foe fired');
  Object.assign(shot,{x:375,y:300});
  const evs=run(e,Math.ceil(K.windup*60)+1,()=>[{a:0},{a:Math.PI}]);
  assert(evs.includes('parry')&&!s.bullets.includes(shot),'shot cut out of the air');
  assert.equal(life(p),fullLife(p),'knight untouched');
 }
 // 5) Khiên Hấp Thụ (Q): stands COMPLETELY STILL for 4s, ABSORBS enemy shots (consuming them),
 //    GROWS LARGER per absorbed charge, and detonates a MUCH LARGER shockwave when released!
 {
  const e=duo(), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:520,y:300,a:Math.PI});
  let evs=run(e,1,()=>[{skill:true,a:0},{}]);
  assert(evs.includes('guard')&&p.guard>3.9,'absorb shield raised for 4s');
  // Trying to move with WASD while guarding keeps knight completely stationary!
  run(e,30,()=>[{a:0,right:true,down:true},{}]);
  assert.equal(p.x,300,'stands completely still horizontally while guarding');
  assert.equal(p.y,300,'stands completely still vertically while guarding');
  // Foe fires bullet at knight's front shield -> bullet is ABSORBED & consumed!
  evs=run(e,1,()=>[{a:0},{fire:true,a:Math.PI}]);
  const shot=s.bullets.find(b=>b.owner===1); assert(shot,'foe fired');
  evs.push(...run(e,55,()=>[{a:0},{a:Math.PI}]));
  assert(evs.includes('block'),'shot absorbed into shield');
  assert(!s.bullets.includes(shot),'absorbed shot consumed (not reflected)');
  assert.equal(life(p),fullLife(p),'knight took zero damage');
  assert.equal(p.guardCharge,1,'one charge per absorbed shot');
  // Shield hitbox physically grows wider per absorbed charge!
  const wideShot={x:p.x+24,y:p.y+G.width+10,vx:-200,vy:0};
  p.guardCharge=0; assert(!e.onShield(p,wideShot),'uncharged shield misses wide offset shot');
  p.guardCharge=3; assert(e.onShield(p,wideShot),'grown charged shield catches wider offset shot!');
  // Attacking is disabled while shield is up
  evs=run(e,5,()=>[{fire:true,a:0},{}]);
  assert(!evs.includes('cleaveWind'),'no sword slashes behind the shield');
  // Detonating with absorbed charges reaches MUCH farther than base GUARD.range!
  const farDist=RADIUS_+G.range+45;
  Object.assign(a,{x:p.x+farDist,y:p.y}); a.invuln=0;
  const beforeFar=life(a);
  p.guardCharge=4;
  evs=run(e,1,()=>[{skill:true,a:0},{}]);
  assert(evs.includes('wave'),'detonated enlarged shockwave');
  assert(life(a)<beforeFar,'enlarged charged burst hits enemy beyond base GUARD.range!');
 }
 // 6) The back stays open: a shot from behind still hurts.
 {
  const e=duo(), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:60,y:300,a:0});
  run(e,1,()=>[{skill:true,a:0},{}]);
  run(e,1,()=>[{a:0},{fire:true,a:0}]); run(e,70,()=>[{a:0},{a:0}]);
  assert.equal(fullLife(p)-life(p),25,'hit from behind');
  assert.equal(p.guardCharge,0);
 }
 // 7) The enlarged shield covers an ally standing behind him (team mode).
 {
  const e=mk([{name:'HS',bot:false,color:2,tankId:'knight',team:'hero'},{name:'Ally',bot:false,color:0,tankId:'green',team:'hero'},
   {name:'Foe',bot:false,color:1,tankId:'red',team:'mob'}]);
  const s=e.state, [p,b,a]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(b,{x:262,y:300}); Object.assign(a,{x:620,y:300,a:Math.PI});
  run(e,1,()=>[{skill:true,a:0},{},{}]);
  const evs=run(e,1,()=>[{a:0},{},{fire:true,a:Math.PI}]); evs.push(...run(e,80,()=>[{a:0},{},{a:Math.PI}]));
  assert(evs.includes('block'),'shot reflected in front of the ally');
  assert.equal(life(b),fullLife(b),'ally behind the shield untouched');
 }
 // 8) The shield is strictly LOCKED to 1 direction while up — cannot rotate with mouse or turn keys!
 {
  const e=duo(), s=e.state, [p]=s.players;
  Object.assign(p,{x:300,y:300,a:0});
  run(e,1,()=>[{skill:true,a:0},{}]);
  run(e,30,()=>[{a:Math.PI,turn:1,right:true},{}]);
  assert.equal(G.turn,0,'shield turn speed is 0');
  assert.equal(p.guardA,0,'shield angle remains strictly locked to cast direction');
  assert.equal(p.a,0,'knight facing remains strictly locked while guarding');
  assert.equal(p.x,300,'knight remains completely planted while guarding');
 }
 // 9) Front melee is blocked & shoved back; pressing Q again slams the forward shockwave cone.
 {
  const e=duo(0,'blade'), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:300+RADIUS_+30,y:300,a:Math.PI});
  const ax0=a.x;
  run(e,1,()=>[{skill:true,a:0},{}]);
  let evs=run(e,1,()=>[{a:0},{fire:true,a:Math.PI}]);
  assert(evs.includes('block'),'melee cut from front blocked');
  assert.equal(life(p),fullLife(p)); assert.equal(p.guardCharge,1);
  assert(a.x>ax0+10,'front melee attacker shoved back off shield');
  p.guardCharge=3; a.invuln=0; Object.assign(a,{x:300+80,y:300});
  run(e,Math.ceil(G.arm*60),()=>[{a:0},{}]);
  const before=life(a), ax=a.x;
  evs=run(e,1,()=>[{skill:true,a:0},{}]);
  assert(evs.includes('wave'),'second Q slams forward shockwave');
  assert.equal(before-life(a),G.base+G.per*3,'shockwave scales with reflected charges');
  assert(a.x>ax+G.knock,'shockwave pushes foe away');
  assert.equal(p.guard,0); assert(p.skillCd>0&&p.recover>0,'cooldown and short plant after slam');
 }
 // 10) After full 4s timeout, shockwave slams automatically; foes outside the cone are spared.
 {
  const e=duo(), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:300,y:400});
  run(e,1,()=>[{skill:true,a:0},{}]);
  // Still guarding at 3.5s
  run(e,Math.floor(3.5*60),()=>[{a:0},{}]);
  assert(p.guard>0.3,'still guarding past 3.5s');
  // Auto slams at 4s!
  const evs=run(e,40,()=>[{a:0},{}]);
  assert(evs.includes('wave')&&p.guard===0,'auto shockwave when 4s expires');
  assert.equal(life(a),fullLife(a),'outside cone: untouched');
 }
 // 11) Heart mode: uncharged slam pushes only; charged slam (>= heartCharge) costs a heart.
 {
  const e=duo(3), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:370,y:300});
  run(e,1,()=>[{skill:true,a:0},{}]); run(e,Math.ceil(G.arm*60),()=>[{a:0},{}]);
  let evs=run(e,1,()=>[{skill:true,a:0},{}]);
  assert(evs.includes('knock')&&a.hp===3&&a.x>370,'uncharged slam pushes only');
  p.skillCd=0; p.recover=0; p.cooldown=0; Object.assign(a,{x:370,y:300});
  run(e,1,()=>[{skill:true,a:0},{}]); p.guardCharge=G.heartCharge; run(e,Math.ceil(G.arm*60),()=>[{a:0},{}]);
  run(e,1,()=>[{skill:true,a:0},{}]);
  assert.equal(a.hp,2,'charged slam costs a heart');
 }
 // 12) Bots play the knight over a match: raises shield, slams shockwave, launches sword waves & Excalibur!
 {
  const e=new Engine([{name:'HS',bot:true,color:2,tankId:'knight'},{name:'N',bot:true,color:1,tankId:'red'}],5,0,{cols:15,rows:9,zone:false,target:5});
  const evs=new Set();
  for(let k=0;k<60*300&&e.state.phase!=='end'&&!(evs.has('guard')&&evs.has('wave')&&evs.has('cleave')&&evs.has('excalibur'));k++){e.step(1/60);for(const v of e.state.events)evs.add(v.type);}
  assert(evs.has('guard')&&evs.has('wave')&&evs.has('cleave')&&evs.has('excalibur'),'bot knight guards, slams, sword-waves, and lands Excalibur');
 }
}
// Chiến Binh Vòng Đao: two chakrams thrown out to `range` and homing back (no reload: a caught ring
// is ready again); Q Hộ Thân = three rings circle her for 3 s (stop shots, cut foes), Q again fans them out.
{
 const R=Engine.RING, O=Engine.ORBIT;
 assert.equal(Engine.SKILLS.chakram,'orbit');
 assert.deepEqual(Engine.CHARACTERS.chakram,{hp:90,armor:50,damage:14,armorRegen:{delay:4,rate:10}});
 assert.equal(R.count,2); assert.equal(R.rehit,false);
 const mk=(players,hearts=0)=>{
  const e=new Engine(players,99,0,{cols:15,rows:9,zone:false,target:99,hearts});
  const s=e.state; s.phase='play'; s.time=999; s.walls=[]; s.items=[]; e.itemDelay=Infinity;
  for(const q of s.players)Object.assign(q,{invuln:0,cooldown:0,reload:0});
  return e;
 };
 const duo=(hearts=0,foe='red')=>mk([{name:'VD',bot:false,color:2,tankId:'chakram',team:''},{name:'A',bot:false,color:1,tankId:foe,team:''}],hearts);
 const run=(e,n,ctl)=>{const evs=[];for(let k=0;k<n;k++){e.step(1/60,ctl?ctl(k):[]);evs.push(...e.state.events.map(v=>v.type));}return evs;};
 const life=q=>q.hp+q.armor;
 // 1) Stats: 90 health, 50 armor, two rings in hand, nothing to reload.
 {
  const e=duo(), [p]=e.state.players;
  assert.equal(p.maxHp,90); assert.equal(p.maxArmor,50); assert.equal(e.ringsHeld(0),2);
  assert.equal(e.startReload(p,0),false,'rings never reload');
 }
 // 2) A throw flies out, cuts the foe once, turns at range, flies back and is caught: ring back in hand.
 {
  const e=duo(), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:200,y:300,a:0}); Object.assign(a,{x:330,y:300});
  let evs=run(e,1,()=>[{fire:true,a:0},{}]);
  assert(evs.includes('ringThrow')&&s.rings.length===1&&e.ringsHeld(0)===1&&p.ammo===1,'one ring leaves the hand');
  evs=run(e,40,()=>[{a:0},{}]);
  assert(evs.includes('ringHit'),'ring cuts the foe on the way out');
  assert.equal(life(a),fullLife(a)-R.damage,'cut once for RING.damage');
  assert(a.x>330,'cut pushes the foe back');
  evs=run(e,120,()=>[{a:0},{}]);
  assert(evs.includes('ringCatch')&&s.rings.length===0&&e.ringsHeld(0)===2,'ring comes back to her hand');
  assert.equal(life(a),fullLife(a)-R.damage,'same throw never cuts the same foe twice');
 }
 // 3) Two throws in a row (RING.delay apart), then the hand is empty until a ring returns.
 {
  const e=duo(), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:200,y:300,a:Math.PI/2}); Object.assign(a,{x:600,y:100});
  run(e,1,()=>[{fire:true,a:Math.PI/2},{}]);
  run(e,Math.ceil(R.delay*60)+1,()=>[{fire:true,a:Math.PI/2},{}]);
  assert.equal(s.rings.length,2); assert.equal(e.ringsHeld(0),0);
  run(e,5,()=>[{fire:true,a:Math.PI/2},{}]);
  assert.equal(s.rings.length,2,'no ring in hand: no throw');
 }
 // 4) A wall turns the ring early; on the way back it flies through walls to her.
 {
  const e=duo(), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:200,y:300,a:0}); Object.assign(a,{x:200,y:100});
  s.walls=[{x:260,y:250,w:20,h:100}];
  let evs=run(e,1,()=>[{fire:true,a:0},{}]);
  for(let k=0;k<20&&s.rings[0].out;k++)evs.push(...run(e,1,()=>[{a:0},{}]));
  assert(evs.includes('ringWall')&&!s.rings[0].out,'wall turns it back');
  assert(s.rings[0].x<262,'never passes the wall going out');
  Object.assign(p,{x:420,y:300});  // she walks round the wall: it homes to her through the wall
  evs=run(e,90,()=>[{a:0},{}]);
  assert(evs.includes('ringCatch')&&e.ringsHeld(0)===2,'returning ring crosses the wall to her');
 }
 // 5) A ring that missed going out can still cut on the way back.
 {
  const e=duo(), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:200,y:300,a:0}); Object.assign(a,{x:600,y:100});
  run(e,1,()=>[{fire:true,a:0},{}]);
  run(e,Math.ceil(R.range/R.speed*60)+2,()=>[{a:0},{}]);
  assert(!s.rings[0].out,'turned');
  Object.assign(a,{x:(s.rings[0].x+200)/2,y:300});
  const evs=run(e,40,()=>[{a:0},{}]);
  assert(evs.includes('ringHit')&&life(a)===fullLife(a)-R.damage,'cut on the way back');
 }
 // 6) Q: three rings circle her, stop enemy shots, cut a foe up close (every ORBIT.tick).
 {
  const e=duo(), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:500,y:300,a:Math.PI});
  let evs=run(e,1,()=>[{skill:true,skillA:0},{}]);
  assert(evs.includes('orbit')&&p.orbit>0&&p.skillCd>O.cooldown-0.1,'Q raises the orbit');
  run(e,1,()=>[{},{fire:true,a:Math.PI}]);
  evs=run(e,60,()=>[{},{}]);
  assert(evs.includes('orbitBlock'),'orbit stops a bullet');
  assert.equal(life(p),140,'bullet never reached her');
  Object.assign(a,{x:300+O.radius+17,y:300});
  const before=life(a);
  evs=run(e,Math.ceil(O.tick*60)+2,()=>[{},{}]);
  assert(life(a)<before,'circling rings cut a foe touching them');
 }
 // 7) Q again (after ORBIT.arm): the three fly out in a fan toward skillA, then vanish once back.
 {
  const e=duo(), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:300,y:300,a:0}); Object.assign(a,{x:300,y:480});
  run(e,1,()=>[{skill:true,skillA:0},{}]);
  run(e,Math.ceil(O.arm*60)+1,()=>[{},{}]);
  const evs=run(e,1,()=>[{skill:true,skillA:Math.PI/2},{}]);
  assert(evs.includes('orbitFan')&&p.orbit===0,'second Q fans the rings out');
  const fan=s.rings.filter(r=>r.extra);
  assert.equal(fan.length,O.count);
  assert(Math.abs(Math.atan2(fan[1].vy,fan[1].vx)-Math.PI/2)<1e-6,'middle ring flies along skillA');
  assert.equal(e.ringsHeld(0),2,'fan rings do not use her hand');
  run(e,30,()=>[{},{}]);
  assert.equal(life(a),fullLife(a)-O.fanDamage,'fan ring hits for ORBIT.fanDamage');
  run(e,180,()=>[{},{}]);
  assert.equal(s.rings.length,0,'fan rings are gone once they are back');
 }
 // 8) Orbit runs out on its own after ORBIT.time and fans along her aim.
 {
  const e=duo(), s=e.state, [p]=s.players;
  Object.assign(p,{x:300,y:300,a:0});
  run(e,1,()=>[{skill:true,skillA:0},{}]);
  const evs=run(e,Math.ceil(O.time*60)+2,()=>[{a:Math.PI},{}]);
  assert(evs.includes('orbitFan')&&p.orbit===0,'auto fan when time runs out');
 }
 // 9) Heart mode: a ring cut costs one heart.
 {
  const e=duo(3), s=e.state, [p,a]=s.players;
  Object.assign(p,{x:200,y:300,a:0}); Object.assign(a,{x:330,y:300});
  run(e,1,()=>[{fire:true,a:0},{}]); run(e,40,()=>[{a:0},{}]);
  assert.equal(a.hp,2,'one heart');
 }
 // 10) Dying or switching hero clears her rings and orbit.
 {
  const e=duo(), s=e.state, [p]=s.players;
  run(e,1,()=>[{fire:true,a:0},{}]); run(e,1,()=>[{skill:true,skillA:0},{}]);
  e.damage(0,1,999);
  run(e,2,()=>[{},{}]);
  assert.equal(p.orbit,0); assert.equal(s.rings.filter(r=>r.owner===0).length,0);
 }
 // 11) Bots play her over a match: throw, catch, raise the orbit and fan it out.
 {
  const e=new Engine([{name:'VD',bot:true,color:2,tankId:'chakram'},{name:'N',bot:true,color:1,tankId:'red'}],5,0,{cols:15,rows:9,zone:false,target:5});
  const evs=new Set();
  for(let k=0;k<60*300&&e.state.phase!=='end'&&!['ringThrow','ringCatch','ringHit','orbit','orbitFan'].every(t=>evs.has(t));k++){e.step(1/60);for(const v of e.state.events)evs.add(v.type);}
  assert(['ringThrow','ringCatch','ringHit','orbit','orbitFan'].every(t=>evs.has(t)),'bot Vòng Đao throws, catches, orbits and fans: '+[...evs].join(','));
 }
}
// Knockbacks and bumps respect walls: a shove away from a wall a player touches still moves them,
// a big shove never carries a centre across a thin wall or out of the map, and two players
// overlapping against a wall separate without one going through it.
{
 const e=new Engine([{name:'A',bot:false,tankId:'red'},{name:'B',bot:false,tankId:'green'}],5,0,{cols:15,rows:9,zone:false});
 const s=e.state; s.phase='play'; s.items=[]; e.itemDelay=Infinity;
 s.walls=[{x:0,y:0,w:960,h:12},{x:0,y:12,w:12,h:552},{x:300,y:100,w:12,h:300}];
 const q={x:312+17,y:200}; e.shove(q,0,20); assert.equal(q.x,349,'shove away from a touching wall moves the full distance');
 const r={x:300-17,y:200}; e.shove(r,0,40); assert(r.x<=300-17+1e-6,'shove into a wall stops at it');
 const t={x:312+17,y:200}; e.shove(t,Math.PI/2,20); assert(Math.abs(t.y-220)<1e-6&&t.x===329,'shove along a wall slides');
 const u={x:12+17,y:300}; e.shove(u,Math.PI,40); assert(u.x>=12+17-1e-6,'never pushed out through the border wall');
 // Drone blast right next to the border: the victim stays inside the map.
 const [a,b]=s.players; Object.assign(a,{x:600,y:300}); Object.assign(b,{x:12+18,y:300,invuln:0});
 e.explodeDrone({x:12+30,y:300,a:Math.PI,owner:0});
 assert(b.x>=12+17-1e-6,'drone blast never pushes through the border');
 // Two players overlapping against a wall separate on the open side.
 Object.assign(a,{x:312+17,y:300,alive:true}); Object.assign(b,{x:312+19,y:300,alive:true});
 for(let k=0;k<10;k++)e.step(1/60,[{},{}]);
 assert(a.x>=312+17-1e-6&&b.x>=312+17-1e-6,'nobody bumped into the wall');
 assert(Math.hypot(a.x-b.x,a.y-b.y)>=30,'they separated');
 // A centre that somehow ends up inside a wall leaves by the nearest face.
 const v={x:304,y:200}; e.shove(v,0,0); assert(v.x<=300-17+1e-6||v.x>=312+17-1e-6,'popped out of the wall');
 // Inside a border wall: always back into the map, never out through the edge.
 for(const [x,y] of [[5,300],[300,5]]){const w={x,y}; e.shove(w,0,0); assert(w.x>=12+17-1e-6&&w.y>=12+17-1e-6,'popped back into the map from '+x+','+y);}
}
// Bot learning: a round scored above the usual moves each learned tactic toward that round's
// try-out, a round scored below moves it away; opts.learn false and untrained bots learn nothing;
// a saved memory loads back only from the same training version.
{
 const saved=Engine.botMemory();
 const keep=JSON.parse(JSON.stringify(saved.memory));
 const mk=opts=>{
  const e=new Engine([{name:'A',bot:true,tankId:'red'},{name:'B',bot:true,tankId:'hunter'}],1,0,{mode:'quick',cols:15,rows:9,hearts:3,...opts});
  e.itemDelay=Infinity; return e;
 };
 const entry=()=>Engine.botMemory().memory.red?.['hunter/t'];
 Engine.loadBotMemory({version:saved.version,memory:{}});
 // A won round with every try-out pushed up: the tactics go up.
 let e=mk({}); const s=e.state;
 assert(e.brains[0].noise&&Engine.TACTIC_KEYS.red.filter(k=>k!=='crowd').every(k=>Number.isFinite(e.brains[0].noise[k])),'each learning bot tries out every tactic of its hero');
 assert(!('crowd' in e.brains[0].noise),'a duel teaches nothing about crowd fights');
 for(const k of Engine.TACTIC_KEYS.red) e.brains[0].noise[k]=1;
 e.brains[0].fought={hunter:10}; e.brains[1].fought={};
 s.winner=0; s.players[1].alive=false; e.learnRound();
 const won=entry();
 assert(won&&won.n===1&&won.base>0.5,'the round is counted and raises the usual score');
 const dodge0=(Engine.TACTICS.dodge[0]-Engine.TACTICS.dodge[1])/(Engine.TACTICS.dodge[2]-Engine.TACTICS.dodge[1]);
 assert(won.x.dodge>dodge0,'a win moves the tactic toward the try-out');
 // A lost round with the same try-out: the tactics come back down.
 e=mk({}); for(const k of Engine.TACTIC_KEYS.red) e.brains[0].noise[k]=1;
 e.brains[0].fought={hunter:10}; e.state.winner=1; e.state.players[0].alive=false;
 const before=entry().x.dodge; e.learnRound();
 assert(entry().x.dodge<before&&entry().n===2,'a loss moves the tactic away from the try-out');
 // Nothing is learned with learn: false, or by an untrained bot, or without a fight.
 const frozen=JSON.stringify(Engine.botMemory().memory);
 e=mk({learn:false}); assert(!e.brains[0].noise,'no try-outs with learn false');
 e.brains[0].fought={hunter:10}; e.state.winner=0; e.learnRound();
 const y=new Engine([{name:'A',bot:true,tankId:'red',untrained:true},{name:'B',bot:false,tankId:'green'}],1,0,{mode:'quick',hearts:3});
 assert(!y.brains[0].noise,'an untrained bot never tries anything out');
 y.brains[0].fought={green:10}; y.state.winner=0; y.learnRound();
 assert.equal(JSON.stringify(Engine.botMemory().memory),frozen,'memory unchanged');
 // Save and load: the same version round-trips, another version or junk is refused.
 const copy=JSON.parse(JSON.stringify(Engine.botMemory()));
 assert(Engine.loadBotMemory(copy)); assert.equal(JSON.stringify(Engine.botMemory().memory),frozen);
 assert.equal(Engine.loadBotMemory({version:copy.version+1,memory:{}}),false);
 assert.equal(Engine.loadBotMemory(null),false);
 Engine.loadBotMemory({version:copy.version,memory:{red:{'bad key':{n:1,base:0.5,x:{}}},nobody:{'red/t':{n:1,base:0.5,x:{}}}}});
 assert.deepEqual(Engine.botMemory().memory,{},'bad keys and unknown heroes are dropped');
 // Bots learn in a real match too (bot vs bot, a few rounds).
 Engine.loadBotMemory({version:saved.version,memory:{}});
 // (About one match in ten ends without a fight worth learning from: up to three matches.)
 for(let k=0;k<3&&!(Engine.botExperience()>0);k++){
  const m=new Engine([{name:'A',bot:true,tankId:'red'},{name:'B',bot:true,tankId:'blade'}],2,0,{mode:'quick',cols:15,rows:9,hearts:3});
  for(let f=0;f<60*240&&m.state.phase!=='end';f++) m.step(1/60);
 }
 assert(Engine.botExperience()>0,'bots learned from their rounds');
 // Crowd fight (3+ heroes each on their own, health mode): one 'all/f' memory per hero, the
 // duel memory is left alone, and a loser scores how many heroes it outlived.
 Engine.loadBotMemory({version:saved.version,memory:{}});
 const c=new Engine(['red','hunter','blade'].map((t,i)=>({name:'C'+i,bot:true,tankId:t})),1,0,{mode:'brawl',cols:25,rows:15});
 assert(c.crowd&&!e.crowd&&!new Engine(['red','hunter','blade'].map(t=>({name:t,bot:true,tankId:t})),1,0,{mode:'quick',hearts:3}).crowd,'crowd only with 3+ heroes in health mode');
 assert(Number.isFinite(c.brains[0].noise.crowd),'crowd fights try out the crowd tactic');
 c.brains.forEach(b=>{b.fought={red:5,hunter:5,blade:5}});
 c.brains[1].outlived=1; c.brains[2].outlived=0;
 c.state.winner=0; c.state.players[1].alive=c.state.players[2].alive=false; c.learnRound();
 const cm=Engine.botMemory().memory;
 assert.deepEqual(Object.keys(cm.red),['all/f'],'one crowd memory per hero, no duel keys');
 assert(cm.red['all/f'].n===1&&cm.red['all/f'].base>0.5,'the winner of a crowd round scores high');
 assert(cm.hunter['all/f'].base>cm.blade['all/f'].base,'outliving someone scores better than falling first');
 assert(Engine.loadBotMemory(JSON.parse(JSON.stringify(Engine.botMemory()))),'crowd memory saves and loads');
 // Hiding in a crowd: with crowd learned at 0, a bot that sees two foes walks behind a wall out of
 // both views; with the default (1) it keeps fighting, and one foe in sight is just fought.
 const hides=(crowd,foes)=>{
  Engine.loadBotMemory({version:saved.version,memory:{red:{'all/f':{n:1000,base:0.5,x:{crowd}}}}});
  const h=new Engine([{name:'H',bot:true,tankId:'red'},...foes.map((_,k)=>({name:'F'+k,bot:false,tankId:'green'}))],1,0,{mode:'brawl',cols:15,rows:9,learn:false});
  const st=h.state; step(h,200,[{},{},{}]);
  st.walls=[...st.walls.slice(0,4),{x:378,y:150,w:12,h:280}];  // on a cell edge, like maze walls
  st.terrain='.'.repeat(15*9);  // no bushes to hide in
  h.links=Array.from({length:15*9},(_,cell)=>{const x=cell%15,y=Math.floor(cell/15);return [[1,0],[-1,0],[0,1],[0,-1]].filter(([u,v])=>x+u>=0&&x+u<15&&y+v>=0&&y+v<9).map(([u,v])=>cell+u+v*15)});
  Object.assign(st.players[0],{x:480,y:288});
  foes.forEach(([x,y],k)=>Object.assign(st.players[k+1],{x,y}));
  for(let f=0;f<30;f++){st.players.forEach(q=>q.invuln=9); h.step(1/60,[{},{},{}]);}
  return h.brains[0].hideAt;
 };
 const spot=hides(0,[[800,200],[800,380]]);
 assert(spot&&spot.x<378,'two foes in sight: hides behind the wall '+JSON.stringify(spot));
 assert(!hides(1,[[800,200],[800,380]]),'default crowd tactic: keeps fighting');
 assert(!hides(0,[[800,200],[100,100]]),'one foe in sight (the other behind the wall): fights it');
 Engine.loadBotMemory({version:saved.version,memory:keep});
}
// Mode tuning (MODE_TUNE): a hero's Hỗn Chiến changes apply in that mode only. hp and armor are
// replaced, damage multiplies the hits it lands (not hearts), cooldown multiplies its Q cooldown.
{
 const keep=JSON.stringify(Engine.MODE_TUNE.brawl);
 for(const k of Object.keys(Engine.MODE_TUNE.brawl)) delete Engine.MODE_TUNE.brawl[k];
 Engine.MODE_TUNE.brawl.red={hp:200,armor:70,damage:2,cooldown:0.5};
 const roster=()=>['red','green','hunter'].map((t,i)=>({name:'T'+i,bot:false,tankId:t}));
 const b=new Engine(roster(),1,0,{mode:'brawl',cols:15,rows:9}), q=new Engine(roster(),1,0,{mode:'quick',cols:15,rows:9});
 assert.deepEqual([b.state.players[0].maxHp,b.state.players[0].maxArmor],[200,70],'tuned in Hỗn Chiến');
 assert.deepEqual([b.state.players[1].maxHp,q.state.players[0].maxHp],[Engine.CHARACTERS.green.hp,Engine.CHARACTERS.red.hp],'untouched elsewhere');
 step(b,200,[{},{},{}]);
 const [r,g]=b.state.players, life=q=>q.hp+q.armor;
 let was=life(g); b.damage(1,0,10); assert.equal(was-life(g),20,'tuned damage doubles');
 was=life(r); b.damage(0,1,10); assert.equal(was-life(r),10,'hits taken stay the same');
 r.invuln=0; step(b,1,[{skill:true},{},{}]);
 assert(Math.abs(r.skillCd-Engine.ROLL.cooldown*0.5)<0.05,'tuned Q cooldown '+r.skillCd);
 const h=new Engine(roster(),1,0,{mode:'brawl',cols:15,rows:9,hearts:3});
 assert.equal(h.state.players[0].maxHp,3,'hearts mode keeps hearts');
 const duo=[{name:'A',bot:false,tankId:'blade',team:'A'},{name:'B',bot:false,tankId:'blade',team:'B'}];
 const t=new Engine(duo,1,0,{mode:'team',cols:21,rows:11});
 assert.deepEqual([t.state.players[0].maxHp,new Engine(duo,1,0,{mode:'brawl',cols:15,rows:9}).state.players[0].maxHp],
  [Engine.MODE_TUNE.team.blade.hp,Engine.MODE_TUNE.brawl.blade?.hp||Engine.CHARACTERS.blade.hp],'Đấu Đội has its own tuning');
 for(const k of Object.keys(Engine.MODE_TUNE.brawl)) delete Engine.MODE_TUNE.brawl[k];
 Object.assign(Engine.MODE_TUNE.brawl,JSON.parse(keep));
}
// Đấu Đội (team fight): bases, respawns, team points, goal, overtime, draw, team learning.
{
 const OPTS={mode:'team',cols:21,rows:11,roundTime:240,goal:3,learn:false};
 const roster=(n=4,bot=false)=>Array.from({length:n*2},(_,i)=>({name:'P'+i,bot,tankId:['red','hunter','knight','blade'][i%4],team:i<n?'A':'B'}));
 const e=new Engine(roster(),1,0,OPTS), s=e.state;
 assert(e.squad&&!e.crowd,'teams: no crowd fight');
 assert.deepEqual(s.bases.map(b=>b.team),['A','B'],'one base a team');
 const [A,B]=s.bases;
 assert(A.x===0&&B.x+B.w===s.worldW&&A.y===B.y&&A.h===B.h,'bases at the left and right edges, level with each other');
 // No inner walls in a base, and the maze is the same turned half a turn (fair for both teams).
 const inner=w=>s.bases.some(b=>w.x>b.x+8&&w.x+w.w<b.x+b.w-8&&w.y>b.y+8&&w.y+w.h<b.y+b.h-8);
 assert(!s.walls.some(inner),'nothing to bump into inside a base');
 const key=w=>[w.x,w.y,w.w,w.h].join(',');
 const turned=new Set(s.walls.map(w=>[s.worldW-w.x-w.w,s.worldH-w.y-w.h,w.w,w.h].join(',')));
 assert(s.walls.every(w=>turned.has(key(w))),'point-symmetric maze');
 // Everyone starts in its own base.
 s.players.forEach(p=>assert.equal(e.baseAt(p),p.team,p.name+' starts in base '+p.team));
 step(e,200,[]);
 assert.equal(s.phase,'play');
 // No friendly fire.
 const [a0,a1]=s.players, b0=s.players[4];
 Object.assign(a0,{x:600,y:350,invuln:0}); Object.assign(a1,{x:650,y:350,invuln:0}); Object.assign(b0,{x:700,y:350,invuln:0});
 assert.equal(e.damage(1,0,30),false,'teammates cannot hurt each other');
 // A kill: a point for the other team, a respawn in the base after the wait, shielded.
 const wait=e.respawnWait();
 assert(wait>=3&&wait<=7,'respawn wait '+wait);
 e.damage(4,0,9999,{pierceArmor:true});
 assert(!b0.alive&&s.teamScore.A===1&&s.teamScore.B===0,'a kill is a point for the killer\'s team');
 assert(b0.deaths===1&&a0.kills===1,'kills and deaths are counted');
 step(e,Math.round(wait*60)-6,[]);
 assert(!b0.alive&&b0.wait>0,'still waiting');
 step(e,12,[]);
 assert(b0.alive&&e.baseAt(b0)==='B','back in its own base');
 assert(b0.invuln>2&&b0.hp===b0.maxHp,'full life and a spawn shield');
 // Bases heal their own team and burn intruders.
 Object.assign(a0,{x:A.x+A.w/2,y:A.y+A.h/2,hp:20,armor:0,invuln:0});
 Object.assign(a1,{x:B.x+B.w/2,y:B.y+B.h/2,invuln:0});
 const hp1=a1.hp, armor1=a1.armor;
 step(e,62,[]);
 assert(a0.hp>=60,'own base heals: '+a0.hp);
 assert(hp1-a1.hp>=55&&a1.armor===armor1,'the foes\' base burns an intruder\'s health, past armor: '+hp1+' -> '+a1.hp);
 // Reaching the goal ends the match for the team.
 for(const p of s.players)p.invuln=0;
 s.teamScore.A=2;
 const victim=s.players.findIndex(p=>p.team==='B'&&p.alive);
 e.damage(victim,0,9999,{pierceArmor:true});
 step(e,1,[]);
 assert.equal(s.phase,'end');
 assert.equal(s.players[s.winner].team,'A');
 assert(s.players.filter(p=>p.team==='A').every(p=>p.score===1)&&s.players.filter(p=>p.team==='B').every(p=>!p.score),'the whole team wins');
}
{
 // Tied when time runs out: overtime, the next point wins; nobody scores: a draw.
 const OPTS={mode:'team',cols:21,rows:11,roundTime:5,goal:15,learn:false};
 const roster=()=>['red','hunter','red','hunter'].map((t,i)=>({name:'Q'+i,bot:false,tankId:t,team:i<2?'A':'B'}));
 let e=new Engine(roster(),1,0,OPTS), s=e.state;
 step(e,60*9,[]);
 assert(s.overtime&&s.phase==='play','a tie at the end goes to overtime');
 s.players.forEach(p=>p.invuln=0);
 e.damage(0,2,9999,{pierceArmor:true});
 step(e,1,[]);
 assert(s.phase==='end'&&s.players[s.winner].team==='B','the next point wins in overtime');
 e=new Engine(roster(),1,0,OPTS); s=e.state;
 step(e,60*(3+5+61),[]);
 assert(s.phase==='end'&&s.winner===-1,'nobody scores in overtime: a draw');
 // A roster without teams is dealt out A, B, A, B.
 const loose=new Engine(['red','red','red','red'].map((t,i)=>({name:'L'+i,bot:true,tankId:t})),1,0,OPTS);
 assert.deepEqual(loose.state.players.map(p=>p.team),['A','B','A','B']);
}
{
 // Bots in Đấu Đội learn one 'all/g' memory, and stay out of the foes' base.
 const keep=JSON.parse(JSON.stringify(Engine.botMemory()));
 const e=new Engine(['red','hunter','knight','blade','red','hunter','knight','blade'].map((t,i)=>({name:'T'+i,bot:true,tankId:t,team:i<4?'A':'B'})),1,0,{mode:'team',cols:21,rows:11,roundTime:240,goal:4});
 assert(Number.isFinite(e.brains[0].noise.crowd),'team fights try out the outnumbered tactic');
 let inside=0, f=0;
 for(;f<60*240&&e.state.phase!=='end';f++){
  e.step(1/60);
  for(const p of e.state.players)if(p.alive&&e.baseAt(p)&&e.baseAt(p)!==p.team&&!(p.invuln>0))inside++;
 }
 assert.equal(e.state.phase,'end','bots finish a team match');
 assert(inside<60*8,'bots hardly ever walk into the foes\' base ('+(inside/60).toFixed(1)+' s)');
 const m=Engine.botMemory().memory;
 assert(m.red['all/g']?.n>0&&m.knight['all/g']?.n>0,'the match is learned as a team fight');
 assert(Engine.loadBotMemory(JSON.parse(JSON.stringify(Engine.botMemory()))),'team memory saves and loads');
 Engine.loadBotMemory(keep);
}
// Map layouts of every mode: whole map reachable, fair layouts mirror-symmetric, terrain legal.
{
 const {maps}=Engine;
 const reach=m=>{const seen=new Set([0]),q=[0];while(q.length){for(const b of m.links[q.pop()])if(!seen.has(b)){seen.add(b);q.push(b);}}return seen.size;};
 const legal=(m,c,r)=>{assert.equal(m.terrain.length,c*r);assert.match(m.terrain,/^[.gdrsftcxbw]*$/);assert(m.walls.length<3000);
  assert(m.name&&m.name.length<=40,'map has a name');assert(m.landmarks.length<=24);for(const l of m.landmarks)assert(l.name.length<=32&&Number.isFinite(l.x+l.y+l.r));};
 const mirrored=(m,c,r,label)=>{
  for(let i=0;i<c*r;i++){
   const x=i%c,y=Math.floor(i/c),j=(c-1-x)+(r-1-y)*c;
   assert.equal(m.terrain[i],m.terrain[j],label+': terrain mirrors through the centre');
   const flip=k=>(c-1-k%c)+(r-1-Math.floor(k/c))*c;
   assert.deepEqual([...m.links[i]].map(flip).sort((a,b)=>a-b),[...m.links[j]].sort((a,b)=>a-b),label+': walls mirror through the centre');
  }
 };
 for(let k=0;k<Engine.QUICK_LAYOUTS.length;k++)for(let n=0;n<(k===Engine.QUICK_LAYOUTS.length-1?20:1);n++){
  const m=maps.quickMap(15,9,k);legal(m,15,9);assert.equal(reach(m),135,m.name+' is connected');mirrored(m,15,9,m.name);
  for(const cell of [16,28,106,118,108,116,22])assert.notEqual(m.terrain[cell],'w',m.name+': no spawn in water');
  for(const cell of [16,28,106,118])assert(m.links[cell].length>=2,m.name+': spawn corner is not a dead end');
 }
 for(let k=0;k<maps.TEAM_LAYOUTS.length;k++){
  const m=maps.teamMap(21,11,k);legal(m,21,11);assert.equal(reach(m),231,m.name+' is connected');mirrored(m,21,11,m.name);
  // Bases (2x5 at the edges) are dry and without inner walls; they open toward the middle.
  for(const [x0,x1] of [[0,1],[19,20]])for(let y=3;y<=7;y++)for(let x=x0;x<=x1;x++){
   const i=x+y*21;assert.notEqual(m.terrain[i],'w',m.name+': base cell in water');
   if(x<x1)assert(m.links[i].includes(i+1),m.name+': wall inside a base');
   if(y<7)assert(m.links[i].includes(i+21),m.name+': wall inside a base');
  }
  assert(m.landmarks.length>=6&&m.landmarks.length<=24,m.name+': landmarks');
 }
 {const names=new Set();for(let n=0;n<30;n++)names.add(maps.teamMap(21,11).name);assert.equal(names.size,maps.TEAM_LAYOUTS.length,'every Đấu Đội map comes up');}
 // Teleport gates: pairs on dry cells, never on a spawn, the set of gate cells as symmetric as the map.
 const gatesOk=(m,c,r,how,avoid=[])=>{
  const cells=m.portals.flat();assert.equal(new Set(cells).size,cells.length,m.name+': one gate per cell');
  assert(m.portals.length<=Engine.PORTAL.max,m.name+': too many gates');
  for(const i of cells){assert(i>=0&&i<c*r&&m.terrain[i]!=='w'&&m.terrain[i]!=='b',m.name+': gate on water or in a bush');assert(!avoid.includes(i),m.name+': gate on a spawn');}
  const flip=(i,k)=>{const x=i%c,y=Math.floor(i/c);return k==='x'?(c-1-x)+y*c:k==='y'?x+(r-1-y)*c:(c-1-x)+(r-1-y)*c;};
  for(const k of how)for(const i of cells)assert(cells.includes(flip(i,k)),m.name+': gates not mirrored '+k);
 };
 for(let k=0;k<Engine.QUICK_LAYOUTS.length-1;k++){const m=maps.quickMap(15,9,k);gatesOk(m,15,9,['x','y'],[16,28,106,118,108,116,22]);}
 assert(Engine.QUICK_LAYOUTS.filter((_,k)=>k<Engine.QUICK_LAYOUTS.length-1&&maps.quickMap(15,9,k).portals.length).length>=2,'Bắn Nhanh has gate maps');
 for(let k=0;k<maps.TEAM_LAYOUTS.length;k++){const m=maps.teamMap(21,11,k);gatesOk(m,21,11,['x','y']);}
 for(const kind of maps.ARENA_KINDS)for(const [c,r] of [[25,15],[29,17]]){const m=maps.arenaMap(c,r,kind);gatesOk(m,c,r,['point']);if(kind.gates)assert.equal(m.portals.length,2,kind.name+' has two gate pairs');}
 for(let n=0;n<4;n++){const m=maps.royaleMap(65,45);gatesOk(m,65,45,[]);assert(m.portals.length>=1,'the island has gates');}
 {// A hero walks into a gate and steps out of its partner; standing there does not send them back.
  const e=new Engine([{name:'a',tankId:'red'},{name:'b',tankId:'green'}],99,0,{mode:'test',cols:15,rows:9}),s=e.state;
  s.phase='play';s.portals=[{x:96,y:288,tx:864,ty:288}];e.gateOf=new Map([[61,73],[73,61]]);
  const p=s.players[0];Object.assign(p,{x:70,y:288});Object.assign(s.players[1],{x:480,y:96});
  for(let k=0;k<12;k++)e.step(1/60,[{right:true},{}]);
  assert(Math.hypot(p.x-864,p.y-288)<24,'hero comes out of the far gate');
  for(let k=0;k<40;k++)e.step(1/60,[{},{}]);
  assert(Math.hypot(p.x-864,p.y-288)<24,'standing on the exit gate does not bounce back');
  for(let k=0;k<30;k++)e.step(1/60,[{right:true},{}]);
  for(let k=0;k<50&&p.x>500;k++)e.step(1/60,[{left:true},{}]);
  assert(p.x<200,'back through the gate the other way');
  // A bullet keeps its speed and direction through a gate.
  Object.assign(p,{x:480,y:480});s.bullets=[{id:999,x:70,y:288,vx:600,vy:0,owner:1,age:0,bounces:0,dmg:1}];
  for(let k=0;k<4;k++)e.step(1/60,[{},{}]);
  const b=s.bullets.find(b=>b.id===999);assert(b&&b.x>860&&b.vx>0,'bullet comes out of the far gate');
 }
 {// Bots find and use the gates on a gate map.
  const k=Engine.QUICK_LAYOUTS.indexOf('Trạm Dịch Chuyển');assert(k>=0);let warps=0,last=0;
  for(let n=0;n<4&&!warps;n++){
   const e=new Engine([{name:'a',tankId:'red',bot:true},{name:'b',tankId:'hunter',bot:true}],5,0,{mode:'quick',cols:15,rows:9,hearts:3,learn:false});
   e.makeMap=()=>maps.quickMap(15,9,k);e.newRound();
   for(let f=0;f<60*90&&e.state.phase!=='end';f++){e.step(1/60);for(const v of e.state.events)if(v.id>last){last=v.id;if(v.type==='warp')warps++;}}
  }
  assert(warps>0,'bots walked through a gate');
 }
 for(const kind of maps.ARENA_KINDS)for(const [c,r] of [[25,15],[29,17]])for(let n=0;n<6;n++){
  const m=maps.arenaMap(c,r,kind);legal(m,c,r);assert.equal(reach(m),c*r,kind.name+' is connected');mirrored(m,c,r,kind.name);
 }
 for(let n=0;n<20;n++){
  const m=maps.dungeonMap(27,19,1+n%3);legal(m,27,19);assert.equal(reach(m),513,'dungeon is connected');
  assert(m.spots.hero.length>=4&&m.spots.mob.length>=4,'dungeon has a hall and guard rooms');
  assert(m.spots.chest.length>=6,'chests go in the rooms');
  for(const c of [...m.spots.hero,...m.spots.mob,...m.spots.chest])assert.notEqual(m.terrain[c],'w','nothing starts in the underground pool');
  assert(m.landmarks.some(l=>l.name==='Sảnh Vào')&&m.landmarks.some(l=>l.name==='Kho Báu'));
 }
 for(let n=0;n<8;n++){
  const m=maps.royaleMap(65,45);legal(m,65,45);assert.equal(reach(m),2925,'island is connected');
  assert(m.landmarks.some(l=>l.name==='Thành Cổ')&&m.landmarks.length>=8,'named places on the island');
  const count=ch=>[...m.terrain].filter(t=>t===ch).length;
  assert(count('w')>100&&count('x')>=4&&count('f')>40&&count('b')>40,'sea, bridges, houses and woods');
 }
 // Spawns never in water, explore guards start away from the heroes, chests sit in rooms.
 for(let n=0;n<10;n++){
  const roster=Array.from({length:6},(_,i)=>({name:'p'+i,bot:true,tankId:'red',team:i<2?'hero':'mob'}));
  const e=new Engine(roster,1,0,{mode:'explore',cols:27,rows:19,chests:5});const s=e.state;
  const cell=p=>Math.floor(p.x/64)+Math.floor(p.y/64)*27;
  for(const p of s.players)assert.notEqual(s.terrain[cell(p)],'w');
  const [h0]=s.players;
  for(const p of s.players.slice(2))assert(Math.hypot(p.x-h0.x,p.y-h0.y)>64*4,'guards start in rooms away from the entrance');
  assert(s.chests.every(c=>'tcf'.includes(s.terrain[cell(c)])),'chests in rooms');
  const r=new Engine(Array.from({length:12},(_,i)=>({name:'p'+i,bot:true,tankId:'red'})),1,0,{mode:'royale',cols:65,rows:45,zone:true}).state;
  for(const p of r.players)assert.notEqual(r.terrain[Math.floor(p.x/64)+Math.floor(p.y/64)*65],'w','nobody lands in the sea');
 }
}
// Bushes hide, attacking reveals; water slows walking.
{
 const e=new Engine([{name:'a',bot:false,tankId:'red'},{name:'b',bot:false,tankId:'red'}]);
 const s=e.state;e.itemDelay=Infinity;
 for(let i=0;i<180;i++)e.step(1/60);
 assert.equal(s.phase,'play');
 const t=[...s.terrain];t.fill('.');t[1+1*15]='b';s.terrain=t.join('');
 Object.assign(s.players[0],{x:96,y:96,a:0});Object.assign(s.players[1],{x:96+64*6,y:96+64*4});
 e.step(1/60);
 assert.equal(s.players[0].hidden,true,'standing in a bush hides you');
 assert(!s.players[1].hidden,'out in the open you are seen');
 e.step(1/60,[{fire:true}]);e.step(1/60);
 assert(!s.players[0].hidden&&s.players[0].reveal>0,'shooting from a bush shows you for a moment');
 for(let i=0;i<120;i++)e.step(1/60);
 assert.equal(s.players[0].hidden,true,'hidden again after the reveal time');
 const walk=(land)=>{const p={x:200,y:200,a:0,body:0,alive:true,tankId:'red',cooldown:0};Engine.movePlayer(p,{up:false,down:false,left:false,right:true},0.5,[],1,land,15);return p.x-200;};
 const dry=walk('.'.repeat(135)),wet=walk('w'.repeat(135));
 assert(wet>0&&Math.abs(wet/dry-Engine.WATER.slow)<0.02,'shallow water slows walking to '+Engine.WATER.slow+' (got '+(wet/dry).toFixed(2)+')');
}
// Chạy Bo on the big island: map, waiting yard, a person seated during the wait, plane, parachutes.
{
 const maps=Engine.maps, C=129, R=89;
 const reach=m=>{const seen=new Set([0]),q=[0];while(q.length){for(const b of m.links[q.pop()])if(!seen.has(b)){seen.add(b);q.push(b);}}return seen.size;};
 for(let n=0;n<3;n++){
  const m=maps.royaleMap(C,R);
  assert.equal(m.terrain.length,C*R);assert.match(m.terrain,/^[.gdrsftcxbw]*$/);
  assert(m.walls.length<3000,'big island walls fit a frame ('+m.walls.length+')');
  assert.equal(reach(m),C*R,'big island is connected');
  assert(m.landmarks.length>=20&&m.landmarks.length<=48,'many named places ('+m.landmarks.length+')');
  for(const l of m.landmarks)assert(l.name.length<=32&&Number.isFinite(l.x+l.y+l.r));
  assert(m.landmarks.some(l=>l.name==='Sân Bay')&&m.landmarks.some(l=>l.name.startsWith('Thị Trấn'))&&m.landmarks.some(l=>l.name==='Thành Cổ'),'airfield, towns, castle');
  assert(m.spots.yard&&m.spots.yard.x1-m.spots.yard.x0>=10,'the airfield is the waiting yard');
  assert(m.portals.length>=2&&m.portals.length<=8,'gates join far places');
 }
 const heroes=['red','green','hunter','engineer','blade','puppeteer','knight'];
 const roster=[{name:'Bạn',bot:false,tankId:'red'},...Array.from({length:19},(_,i)=>({name:'b'+i,bot:true,tankId:heroes[i%7]}))];
 const e=new Engine(roster,1,0,{mode:'royale',cols:C,rows:R,zone:true,roundTime:600,lobby:12,drop:true});
 const s=e.state, me=s.players[0];
 assert.equal(s.phase,'lobby','a Chạy Bo match opens in the waiting yard');
 assert(s.yard&&s.yard.w>=640,'yard in the frame');
 assert(me.alive&&!me.away,'a person waits in the yard from the start');
 assert(s.players.slice(1).every(p=>p.away&&!p.alive),'bots come in later');
 assert.equal(e.seat(1,{name:'Khách',tankId:'knight',color:0}),true,'a newcomer takes a bot place');
 assert(!s.players[1].bot&&s.players[1].tankId==='knight'&&s.players[1].alive&&s.players[1].name==='Khách');
 assert.equal(e.seat(0,{name:'x'}),false,'a person is never replaced');
 // Nobody is hurt in the yard, nobody leaves it, the bots all come in.
 Object.assign(s.players[1],{x:me.x+90,y:me.y});
 for(let f=0;f<60*4;f++)e.step(1/60,[{fire:f%10<5,a:0,right:f%120<60,left:f%120>=60},{fire:f%10<5,a:Math.PI}]);
 assert(me.hp===me.maxHp&&s.players[1].hp===s.players[1].maxHp,'no damage in the waiting yard');
 const inYard=p=>p.x>=s.yard.x&&p.x<=s.yard.x+s.yard.w&&p.y>=s.yard.y&&p.y<=s.yard.y+s.yard.h;
 for(const p of s.players)if(p.alive)assert(inYard(p),'everyone stays in the yard');
 for(let f=0;f<60*12&&s.phase==='lobby';f++)e.step(1/60);
 assert.equal(s.phase,'play','the wait ends');
 assert(s.players.every(p=>!p.away&&p.alive),'every bot came in');
 assert(s.plane&&s.players.every(p=>p.air==='plane'),'everyone boards the plane');
 for(const p of s.players)assert(p.x>0&&p.y>0&&p.x<e.worldW&&p.y<e.worldH,'passengers stay on the map');
 {const q={...me};Engine.movePlayer(q,{right:true},0.5,s.walls,1,s.terrain,s.cols);assert.equal(q.x,me.x,'no walking aboard');}
 e.step(1/60,[{fire:true}]);
 assert.equal(me.air,'plane','the door stays shut until the plane is over the island');
 for(let f=0;f<60*20&&s.plane&&s.plane.t<s.plane.open;f++)e.step(1/60,[{}]);
 e.step(1/60,[{}]);e.step(1/60,[{fire:true}]);
 assert.equal(me.air,'chute','fire jumps out');
 assert(me.alt>0.9,'high up at first');
 // It leaves the door with the plane's speed, and flies: no sudden start, stop or turn.
 {const v=Math.hypot(me.vx,me.vy);assert(v>200&&v<=400,'carried on by the plane ('+Math.round(v)+' px/s)');}
 const x0=me.x, y0=me.y;
 const toward={right:me.x<e.worldW/2,left:me.x>=e.worldW/2,down:me.y<e.worldH/2,up:me.y>=e.worldH/2};  // inward from the edge
 let last={x:me.x,y:me.y,vx:me.vx,vy:me.vy,alt:me.alt};
 const fly=(input,frames)=>{for(let f=0;f<frames&&me.air;f++){
  e.step(1/60,[input]);
  if(!me.air)break;
  assert(Math.hypot(me.vx-last.vx,me.vy-last.vy)<45,'the velocity changes smoothly');
  assert(Math.hypot(me.x-last.x,me.y-last.y)<=8,'no jumps in the air');
  assert(me.alt<last.alt,'always coming down');
  last={x:me.x,y:me.y,vx:me.vx,vy:me.vy,alt:me.alt};
 }};
 fly(toward,120);
 assert(Math.hypot(me.x-x0,me.y-y0)>300,'steer in free fall');
 const going=Math.hypot(me.vx,me.vy), x1=me.x, y1=me.y;
 fly({},6);assert(Math.hypot(me.x-x1,me.y-y1)>going*.05,'it coasts when you let go');
 fly({},84);assert(Math.hypot(me.vx,me.vy)<20,'and has stopped a second and a half later');
 fly({},60*8);
 assert.equal(me.air,'','touch down');assert(me.alive&&me.hp===me.maxHp,'landing hurts nobody');
 assert(me.vx===undefined&&me.vy===undefined&&me.alt===undefined,'nothing of the flight is left on the ground');
 {const x=me.x,y=me.y;for(let f=0;f<30;f++)e.step(1/60,[{}]);assert(Math.hypot(me.x-x,me.y-y)<2,'no sliding after the landing');}
 // How far a jumper gets: what bots count on when they pick a place (80 % of speed x time).
 {const C=Engine.CHUTE, q={x:100,y:5000,air:'chute',alt:1,vx:0,vy:0};let n=0;
  for(;q.alt>0&&n<1000;n++)Engine.glide(q,{right:true},1/60,20000,20000);
  assert(Math.abs(n/60-C.time)<.05,'the fall lasts '+C.time+' s');
  assert(q.x-100>C.speed*C.time*.8+100&&q.x-100<C.speed*C.time*1.1,'reach '+Math.round(q.x-100)+' px');
  assert(q.vx<C.glide*.6,'the canopy is flared before touchdown');}
 // A guest flies its own hero ahead of the host by the same rule: replaying a third of a second of
 // steering on an older frame ends where the host does.
 {const h={x:3000,y:3000,air:'chute',alt:1,vx:200,vy:-90};let old='';
  for(let n=0;n<330;n++){
   const input=n%120<70?{right:true,up:n%50<25}:n%120<95?{left:true}:{};
   if(n%60===0)old=JSON.stringify(h);
   Engine.glide(h,input,1/90,9000,9000);Engine.glide(h,input,1/60-1/90,9000,9000);
   if(n%60===20){const g=JSON.parse(old);for(let k=n-20;k<=n;k++)Engine.glide(g,k%120<70?{right:true,up:k%50<25}:k%120<95?{left:true}:{},1/60,9000,9000);
    assert(Math.hypot(g.x-h.x,g.y-h.y)<3&&Math.abs(g.alt-h.alt)<1e-6,'a guest foresees its own flight ('+Math.hypot(g.x-h.x,g.y-h.y).toFixed(1)+' px off)');}
  }}
 const aims=e.brains.map(b=>b&&b.drop?{x:b.drop.x,y:b.drop.y}:null), touch={};
 for(let f=0;f<60*40&&s.players.some(p=>p.alive&&(p.air==='plane'||p.air==='chute'));f++){
  const up=s.players.map(p=>p.air==='chute');e.step(1/60);
  s.players.forEach((p,i)=>{if(up[i]&&!p.air&&i)touch[i]={x:p.x,y:p.y};});
 }
 {const off=Object.keys(touch).filter(i=>aims[i]).map(i=>Math.hypot(touch[i].x-aims[i].x,touch[i].y-aims[i].y)).sort((a,b)=>a-b);
  assert(off.length>=5&&off[Math.floor(off.length/2)]<90,'most bots land where they aim (median '+Math.round(off[Math.floor(off.length/2)])+' px off, '+off.length+' bots)');}
 for(let f=0;f<60*40&&s.players.some(p=>p.alive&&(p.air==='plane'||p.air==='chute'));f++)e.step(1/60);
 assert(s.players.every(p=>!p.alive||(p.air!=='plane'&&p.air!=='chute')),'every bot jumps and lands');
 assert(!s.plane,'the plane flies off');
 const spots=s.players.filter(p=>p.alive);
 let far=0;for(const a of spots)for(const b of spots)far=Math.max(far,Math.hypot(a.x-b.x,a.y-b.y));
 assert(far>2500,'bots land all over the island ('+Math.round(far)+' px apart)');
 assert(s.zone&&s.zone.r>4000,'the zone waits for the drop');
}
console.log('All checks passed: 1000 compact + 25 giant + 10 mega 65x45 Royale + Chạy Bo đảo lớn 129x89 (sảnh chờ, vào giữa sảnh, máy bay, nhảy dù) + Explore + Quick + Test Nhân Vật + Kỹ Sư Drone (RC Q drone) + Song Kiếm (Liên Trảm, Ảnh Bộ) + Rối Sư (Chém Dao, Nạp Dao, Rối Vươn Tay, Kim Độc Lớn, Q 3 Nhịp Khoan) + Hiệp Sĩ Khiên (Kiếm Khí 3 Nhịp Excalibur, Khiên 4s Phản Đạn & Xung Kích) + Chiến Binh Vòng Đao (Ném Vòng, Hộ Thân) + Đấu Đội 4v4 (căn cứ, hồi sinh, hiệp phụ) + bản đồ từng chế độ (bụi cỏ, nước, đối xứng, cổng dịch chuyển)');



