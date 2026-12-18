require('../dist/engine.js');
const assert=require('node:assert/strict');
// Classic-gun sims use Blue (no magazine) so power-up timings stay independent of the magazine rules.
function sim(n=2,lives=1){
 const e=new Engine(Array.from({length:n},(_,i)=>({name:'Tank'+i,bot:false,tankId:'blue'})),1,lives);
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
{
 const e=new Engine([{name:'P1',bot:false,color:1,tankId:'red'},{name:'P2',bot:false,color:0,tankId:'green'}],2);
 const s=e.state;
 e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 assert.equal(s.phase,'play');
 assert.equal(s.players[0].hp,3); assert.equal(s.players[0].maxHp,3);
 assert.equal(s.players[1].hp,3);
 Object.assign(s.players[1],{x:220,y:96,a:Math.PI});
 step(e,1,[{fire:true,a:0}]); step(e,35);
 assert.equal(s.players[1].hp,2); assert.equal(s.players[1].alive,true);
 step(e,25); // clear hit invuln & cooldown
 step(e,1,[{fire:true,a:0}]); step(e,35);
 assert.equal(s.players[1].hp,1); assert.equal(s.players[1].alive,true);
 step(e,25);
 step(e,1,[{fire:true,a:0}]); step(e,35);
 assert.equal(s.players[1].hp,0); assert.equal(s.players[1].alive,false);
 step(e,10); assert.equal(s.phase,'round'); assert.equal(s.players[0].score,1);
 step(e,150); assert.equal(s.phase,'countdown'); assert.equal(s.players[1].hp,3);
}
// Magazine guns (Nam Súng Lục = red, Nữ Tiểu Liên = green): 10 rounds, 1 shot per second,
// 10s reload, auto-reload when empty, R reloads early, no firing while reloading.
{
 const W=Engine.WEAPONS;
 assert.deepEqual(W.red,{mag:10,delay:1,reload:10});
 assert.deepEqual(W.green,{mag:10,delay:1,reload:10});
 assert.equal(W.blue,undefined);
 const e=new Engine([{name:'Nam',bot:false,tankId:'red'},{name:'Nu',bot:false,tankId:'green'},{name:'Kn',bot:false,tankId:'blue'}],5);
 const s=e.state;
 e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 const [nam,nu,kn]=s.players;
 assert.equal(nam.ammo,10); assert.equal(nam.mag,10); assert.equal(nam.reload,0);
 assert.equal(nu.ammo,10); assert.equal(kn.mag,0);
 const reloads=[];
 const hold=n=>{let fired=0;for(let f=0;f<n;f++){s.bullets=[];const before=e.serial;e.step(1/60,[{fire:true,a:0}]);
  nam.invuln=nu.invuln=kn.invuln=99;const fresh=s.events.filter(ev=>ev.player===0&&ev.id>before);
  fired+=fresh.filter(ev=>ev.type==='shoot').length;reloads.push(...fresh.filter(ev=>ev.type==='reload'))}return fired};
 // Park everyone far apart and invulnerable so stray rounds never end the round.
 Object.assign(nam,{x:96,y:96}); Object.assign(nu,{x:860,y:480}); Object.assign(kn,{x:860,y:96});
 // Holding fire for 1.5s gives exactly 2 shots (t=0 and t=1s).
 assert.equal(hold(90),2); assert.equal(nam.ammo,8);
 // Keep holding: the 10th shot empties the magazine and reloading starts by itself.
 assert.equal(hold(9*60),8); assert.equal(nam.ammo,0); assert(nam.reload>0);
 assert.equal(reloads.length,1);
 // No shots during the 10s reload, then the magazine is full again.
 // Reload began at t=9s and 1.5s already passed, so 8s of holding fires nothing.
 assert.equal(hold(8*60),0); assert.equal(nam.ammo,0); assert(nam.reload>0.4);
 step(e,40); assert.equal(nam.reload,0); assert.equal(nam.ammo,10);
 // R with rounds left starts an early reload; R on a full magazine does nothing.
 step(e,1,[{reload:true}]); assert.equal(nam.reload,0);
 assert.equal(hold(61),2); assert.equal(nam.ammo,8);
 step(e,1,[{reload:true}]); assert(nam.reload>9.9&&nam.reload<=10);
 assert.equal(hold(60),0); assert.equal(nam.ammo,8);
 step(e,9*60+5); assert.equal(nam.ammo,10); assert.equal(nam.reload,0);
 // Blue keeps the classic gun: no magazine, reload input ignored.
 step(e,1,[{},{},{reload:true}]); assert.equal(kn.reload,0); assert.equal(kn.ammo,0);
 // A new round refills the magazine.
 nam.ammo=3; e.newRound(); assert.equal(s.players[0].ammo,10); assert.equal(s.players[0].reload,0);
}
// Blue tank Q skill: activates 5s energy shield, blocks hits while active, disappears after 5s.
{
 const e=new Engine([{name:'Blue',bot:false,color:2,tankId:'blue'},{name:'Red',bot:false,color:1,tankId:'red'}],2);
 const s=e.state;
 e.itemDelay=Infinity; s.walls=s.walls.slice(0,4); s.items=[];
 step(e,180);
 Object.assign(s.players[0],{x:96,y:96,a:0});
 Object.assign(s.players[1],{x:220,y:96,a:Math.PI});
 // Red pressing Q does not get Blue's shield.
 step(e,1,[{},{skill:true}]);
 assert.equal(s.players[1].skillTime,0);
 // Blue presses Q -> 5s shield + 12s cooldown.
 step(e,1,[{skill:true},{fire:true,a:Math.PI}]);
 assert(s.players[0].skillTime>4.9&&s.players[0].skillTime<=5);
 assert(s.players[0].skillCd>11.9);
 assert(s.events.some(ev=>ev.type==='skill'));
 // Bullet hits Blue while Q shield is active -> blocked, 3 hearts intact!
 step(e,35);
 assert.equal(s.players[0].hp,3); assert.equal(s.players[0].alive,true);
 assert(s.players[0].skillTime>4);
 // Advance past 5 seconds -> shield disappears automatically!
 step(e,270);
 assert.equal(s.players[0].skillTime,0);
 assert(s.players[0].skillCd>6);
 // Trying Q again during cooldown does not re-activate.
 step(e,1,[{skill:true},{}]);
 assert.equal(s.players[0].skillTime,0);
 // Now a bullet reduces Blue's hearts 3 -> 2.
 step(e,1,[{},{fire:true,a:Math.PI}]); step(e,35);
 assert.equal(s.players[0].hp,2); assert.equal(s.players[0].alive,true);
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
 const roster12=Array.from({length:12},(_,i)=>({name:'Hero'+i,bot:false,color:i,tankId:['red','green','blue'][i%3]}));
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
  {name:'Blue',bot:false,color:2,tankId:'blue'}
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
 // Place both heroes outside the blue zone; Blue pops Q shield to block storm tick.
 s.items=[];
 Object.assign(s.players[0],{x:24,y:24});
 Object.assign(s.players[1],{x:24,y:80});
 s.zone.x=s.worldW/2; s.zone.y=s.worldH/2; s.zone.r=260;
 step(e,1,[{},{skill:true}]);
 step(e,165); // ~2.75s -> storm tick at 2.6s
 assert.equal(s.players[0].hp,2);
 assert.equal(s.players[1].hp,3);
}
// Mega 65x45 10-minute Royale maze (2,925 cells, 12 players, no random loot, 35s first zone wait).
{
 const roster12=Array.from({length:12},(_,i)=>({name:'Hero'+i,bot:false,color:i,tankId:['red','green','blue'][i%3]}));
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
  {name:'Hero1',bot:false,color:2,tankId:'blue',maxHp:3,team:'hero'},
  {name:'Hero2',bot:false,color:1,tankId:'red',maxHp:3,team:'hero'},
  {name:'Boss',bot:false,color:3,tankId:'boss',maxHp:5,team:'mob'}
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
 assert.equal(s.players[1].hp,3);
 // Chest opening heals hurt hero & increments chestsOpened; opening all 5 clears the floor!
 s.players[0].hp=2;
 for(const ch of s.chests){
  Object.assign(s.players[0],{x:ch.x,y:ch.y});
  step(e,1);
 }
 assert.equal(s.chestsOpened,5);
 assert.equal(s.players[0].hp,3);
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


