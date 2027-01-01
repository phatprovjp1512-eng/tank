// The rules of Hầm Ngục (dist/dungeon.js), one by one, without a picture.
//   node tests/dungeon.cjs
// Whole runs played by bots are in tests/dungeon-run.cjs, the network frames in tests/rooms.cjs.
'use strict';
const assert=require('node:assert/strict');
require('../dist/engine.js');require('../dist/dungeon.js');
const D=globalThis.Dungeon,T=64,{COLS,ROWS}=D;
const hero=(tankId='red',bot=false)=>({name:tankId,bot,tankId,team:'hero'});
const game=(...ids)=>{const e=new Engine((ids.length?ids:['red']).map(id=>hero(id)),3,0,{mode:'explore',learn:false});for(let k=0;k<400&&e.state.phase!=='play';k++)e.step(1/60);e.step(1/60);return e;};
const run=(e,sec,input=[])=>{for(let k=0;k<Math.round(sec*60);k++)e.step(1/60,typeof input==='function'?input(k):input);};
const room=(e,k)=>e.dungeon.rooms.find(r=>r.k===k);
const mid=r=>({x:(r.x0+r.x1+1)/2*T,y:(r.y0+r.y1+1)/2*T});
const enter=(e,r,dx=0,dy=0)=>{e.dungeon.heroes.forEach((p,i)=>{const m=mid(r);p.x=m.x+dx+i*50;p.y=m.y+dy;p.vx=p.vy=0;e.dungeon.hero[i].prev=null;});run(e,1/30);};
const safe=e=>{for(const p of e.dungeon.heroes)p.invuln=9;};
const kill=(e,sec=40)=>{for(let k=0;k<sec*60&&e.dungeon.fight;k++){safe(e);for(const m of [...e.dungeon.mobs])if(!m.up)e.damage(m.slot,0,1e5,{base:true,pierceArmor:true});e.step(1/60,[]);}};

// ---- The map: big rooms, all joined, everything inside them
for(let n=0;n<45;n++){
  const floor=1+n%3,m=D.map(floor),plan=m.plan,rooms=plan.rooms,at=(x,y)=>m.terrain[x+y*COLS];
  assert.equal(m.terrain.length,COLS*ROWS);assert(/^[.gdrsftcxbwv]*$/.test(m.terrain));
  assert.equal(rooms[0].k,'start');
  for(const k of ['boss','elite','shop','chest','trial','event'])assert.equal(rooms.filter(r=>r.k===k).length,1,'one '+k+' room a floor');
  assert(rooms.filter(r=>r.k==='fight').length>=3);
  const boss=rooms.find(r=>r.k==='boss');
  assert(rooms.every(r=>r===boss||r.depth<=boss.depth),'the boss is the furthest room');
  for(const [k,r] of rooms.entries()){
    const w=r.x1-r.x0+1,h=r.y1-r.y0+1;
    if(['fight','elite','boss','trial'].includes(r.k))assert(w>=15&&h>=9,r.k+' room is large: '+w+'x'+h);
    assert(r.x0>0&&r.y0>0&&r.x1<COLS-1&&r.y1<ROWS-1);
    assert(k===0?r.from===-1:r.from>=0&&r.from<k&&r.doors.length>0);
    for(const [j,q] of rooms.entries())if(j>k)assert(r.x1+1<q.x0||q.x1+1<r.x0||r.y1+1<q.y0||q.y1+1<r.y0,'rooms do not touch');
  }
  // Walk from the start over the links with every gate open and every crate broken.
  const e=game('red');if(floor>1)for(let k=1;k<floor;k++)e.newRound();
  const p=e.state.plan;
  e.state.dg.gone='1'.repeat(p.props.length);D.sync(e.state);e.dungeon.solidKey=null;
  const solid=(x,y,r)=>e.state.walls.some(q=>x>q.x-r&&x<q.x+q.w+r&&y>q.y-r&&y<q.y+q.h+r);
  const seen=new Set(),queue=[Math.floor(mid(p.rooms[0]).x/T)+Math.floor(mid(p.rooms[0]).y/T)*COLS];seen.add(queue[0]);
  while(queue.length){const c=queue.pop(),x=c%COLS,y=c/COLS|0;for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const q=a+b*COLS;
    if(seen.has(q)||e.state.terrain[q]==='v'||solid((x+a+1)/2*T,(y+b+1)/2*T,10)||solid((a+.5)*T,(b+.5)*T,10))continue;seen.add(q);queue.push(q);}}
  for(const r of p.rooms){const c=mid(r),at=Math.floor(c.x/T)+Math.floor(c.y/T)*COLS;assert([at,at+COLS,at+1,at-1].some(k=>seen.has(k)),'the middle of the '+r.k+' room on floor '+floor+' can be reached');}
  for(const c of p.props)assert(p.rooms[c.room]&&c.x>=p.rooms[c.room].x0*T&&c.x+c.w<=(p.rooms[c.room].x1+1)*T,'crates stand in their room');
  for(const [x,y] of p.spikes)assert(p.rooms.some(r=>x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1));
}

// ---- A fight: the gates shut behind you, the waves come, the gates open again
{
  const e=game('red'),s=e.state;
  const r=room(e,'fight');
  assert.equal(s.dg.shut.includes('1'),false);
  enter(e,r);
  assert.equal(e.dungeon.fight,r);
  assert(r.doors.every(k=>s.dg.shut[k]==='1'),'every gate of the room is shut');
  const gate=s.plan.doors[r.doors[0]];
  assert.equal(s.walls[s.plan.base+r.doors[0]].x,gate.x,'a shut gate is a wall');
  // Nobody appears on top of a hero, and a ring warns first.
  let near=1e9,warned=false;
  for(let k=0;k<60*4;k++){safe(e);const was=e.dungeon.mobs.length;e.step(1/60,[]);warned||=s.marks.some(m=>m.k==='spawn')&&!was;if(!was)for(const m of e.dungeon.mobs)near=Math.min(near,Math.hypot(m.p.x-s.players[0].x,m.p.y-s.players[0].y));}
  assert(warned,'a warning shows where a monster comes up');
  assert(e.dungeon.mobs.length>=2&&near>120,'monsters start away from the hero ('+Math.round(near)+' px)');
  assert(e.dungeon.mobs.every(m=>e.dungeon.roomAt(m.p)===r),'and inside the room');
  // Through the gate by force: pulled back.
  s.players[0].x=r.x1*T+300;run(e,1/30);
  assert.equal(e.dungeon.roomAt(s.players[0]),r,'no way out while the fight lasts');
  s.players[0].hp=50;
  kill(e);
  assert.equal(e.dungeon.fight,null,'the room is clean');
  assert.equal(s.dg.shut.includes('1'),false,'the gates open');
  assert(s.players[0].hp>50,'a clean room heals a little');
  assert.equal(s.walls[s.plan.base+r.doors[0]].x,-9000,'an open gate is out of the way');
  run(e,2);
  assert(s.dg.coins>0,'monsters pay in coins');
  enter(e,r);run(e,1);
  assert.equal(e.dungeon.fight,null,'a clean room stays clean');
  assert.equal(s.dg.seen[r.n],'3');
}
// ---- Whoever the room moves by itself (a friend when the gates fall, a blink through a gate) lands on
// free floor: from everywhere in the room and just outside it, also between a crate and the wall.
{
  let tried=0,tight=0;
  for(let n=0;n<12;n++){
    const e=game('red','blade');for(let k=0;k<n%3;k++)e.newRound();
    while(e.state.phase!=='play')e.step(1/60);
    const r=room(e,'fight');enter(e,r);assert.equal(e.dungeon.fight,r);
    const solids=e.dungeon.solids(),free=q=>solids.every(w=>Math.hypot(Math.max(w.x-q.x,0,q.x-w.x-w.w),Math.max(w.y-q.y,0,q.y-w.y-w.h))>=16.9);
    for(let y=r.y0*T-40;y<=(r.y1+1)*T+40;y+=8)for(let x=r.x0*T-40;x<=(r.x1+1)*T+40;x+=8){
      const q=e.dungeon.landing(x,y);tried++;
      if(!free(e.dungeon.inside(x,y,18)))tight++;
      assert(free(q)&&e.dungeon.roomAt(q,24)===r,'floor '+(n%3+1)+': '+x+','+y+' lands in something at '+Math.round(q.x)+','+Math.round(q.y));
    }
  }
  assert(tight>0,'no tight corner was tried ('+tried+')');
}
// ---- Chest, elite and trial pay the party's purse and a heart
{
  const e=game('red','hunter'),s=e.state;
  const chest=s.chests.find(c=>c.k==='kho');let had=s.dg.coins;
  Object.assign(s.players[0],{x:chest.x,y:chest.y});run(e,.1);
  assert(chest.opened);run(e,2);
  assert(s.dg.coins>=had+20,'the chest pays '+(s.dg.coins-had));
  for(const kind of ['trial','elite']){
    s.shop=[];
    enter(e,room(e,kind),0,200);
    if(kind==='elite')assert(run(e,2)===undefined&&e.dungeon.mobs.some(m=>D.MOBS[m.kind].big===1),'an elite is there');
    kill(e);const paid=s.chests.find(c=>!c.opened&&e.dungeon.roomAt(c)===room(e,kind));assert(paid,kind+' leaves a chest');had=s.dg.coins;
    Object.assign(s.players[0],{x:paid.x,y:paid.y});run(e,2);assert(s.dg.coins>=had+15,kind+' pays '+(s.dg.coins-had));
  }
}
// ---- What the whole party gets for the rest of the trip: health, armour, sharper weapons
{
  const e=game('red','hunter'),s=e.state,d=e.dungeon,base=s.players.slice(0,2).map(p=>[p.maxHp,p.maxArmor]);
  d.gift(30);d.gift(0,20);
  assert.deepEqual(s.players.slice(0,2).map(p=>[p.maxHp,p.maxArmor]),base.map(([h,a])=>[h+30,a+20]),'for everybody');
  e.newRound();assert.deepEqual(s.players.slice(0,2).map(p=>[p.maxHp,p.maxArmor]),base.map(([h,a])=>[h+30,a+20]),'and it lasts to the next floor');
}
// ---- The shop: stand at a stall, the party's purse pays
{
  const e=game('red'),s=e.state,p=s.players[0];
  const goods=s.shop.filter(q=>!D.GOODS[q.id].event);
  assert.equal(goods.length,4);assert.equal(new Set(goods.map(q=>q.id)).size,4,'four different goods');
  const g=s.shop.find(q=>q.id==='thuoc');
  p.hp=30;s.dg.coins=g.price-1;Object.assign(p,{x:g.x,y:g.y+20});run(e,2);
  const price=g.price;
  assert.equal(p.hp,30,'one coin short: not sold');
  s.dg.coins=price+5;run(e,.4);assert.equal(s.dg.coins,price+5,'passing by buys nothing');
  run(e,.6);
  assert.equal(s.dg.coins,5);assert(p.hp>30);assert(g.price>price&&!g.sold,'it comes back, dearer');
  p.hp=30;s.dg.coins=g.price;run(e,2);assert.equal(s.dg.coins,g.price,'standing there does not buy it twice');
  p.x-=69;run(e,.1);p.x+=69;run(e,1);assert.equal(s.dg.coins,0,'stepping away and back does');
  const book=s.shop.find(q=>q.id==='mai');s.dg.coins=book.price;Object.assign(p,{x:book.x,y:book.y+20});run(e,1);
  assert(book.wait&&s.dg.coins===0&&Math.abs(e.dungeon.hero[0].sharp-1.1)<1e-9,'the whetstone: a tenth more damage');
  const flag={...book,id:'co',price:3,sold:false,wait:false,p:0},box={...flag,id:'hop',x:book.x+500};s.shop=[flag];s.dg.coins=6;p.x+=100;run(e,.1);p.x=flag.x;run(e,1);
  assert(s.dg.flags===2&&flag.sold,'the flag is sold once');
  s.shop=[box];s.dg.coins=60;box.price=20;Object.assign(p,{x:book.x,y:book.y+20});box.x=book.x;p.hp=20;p.invuln=9;run(e,2);
  assert(s.dg.coins>40||s.loot.length||p.hp>20,'something is always in the box');
}
// ---- Falling: a friend at your side gets you up; all down costs a flag, then the run
{
  const e=game('red','hunter'),s=e.state,[a,b]=s.players;
  e.damage(0,-1,1e4,{base:true,pierceArmor:true});run(e,.1);
  assert(!a.alive&&a.down&&s.phase==='play','one hero down does not end the run');
  Object.assign(b,{x:a.x+300,y:a.y});run(e,3);assert(!a.alive,'too far to help');
  Object.assign(b,{x:a.x+30,y:a.y});run(e,3);
  assert(a.alive&&!a.down&&a.hp>0&&a.hp<a.maxHp,'helped up');
  run(e,2);a.invuln=b.invuln=0;
  const flags=s.dg.flags;assert.equal(flags,1);
  for(const i of [0,1])e.damage(i,-1,1e4,{base:true,pierceArmor:true});
  run(e,2.2);
  assert(a.alive&&b.alive&&s.dg.flags===0,'the flag brings the whole party back');
  run(e,2);a.invuln=b.invuln=0;
  for(const i of [0,1])e.damage(i,-1,1e4,{base:true,pierceArmor:true});
  run(e,2.2);
  assert.equal(s.phase,'end');assert.equal(s.dg.result,'thua');
  assert.deepEqual(s.dg.stats.map(q=>q[3]),[3,2],'falls are counted');assert.equal(s.dg.stats[1][2],1,'and rescues');
}
// ---- No hero is hurt by a hero; barrels hurt monsters more than heroes
{
  const e=game('red','hunter'),s=e.state,b=s.players[1];
  const before=b.hp+b.armor;e.damage(1,0,50);
  assert.equal(b.hp+b.armor,before,'no friendly fire');
  const r=room(e,'fight');for(let k=0;k<150;k++){safe(e);k?e.step(1/60,[]):enter(e,r);}
  const m=e.dungeon.mobs[0],hp=m.p.hp,sum=b.hp+b.armor;b.invuln=0;Object.assign(b,{x:m.p.x+20,y:m.p.y,air:'',power:'',powerTime:0});   // no wooden shield
  e.dungeon.boom(m.p.x,m.p.y,100,D.RULES.barrel.hero,D.RULES.barrel.mob);
  const lost=m.gone?hp:hp-m.p.hp;   // a dead monster's place may already hold another one
  assert(lost>=Math.min(hp,30)&&sum-(b.hp+b.armor)>0&&sum-(b.hp+b.armor)<40,'a barrel: monster '+lost+' of '+hp+', hero '+(sum-b.hp-b.armor));
}
// ---- Three floors, three bosses, the stairs, the end
{
  const e=game('knight','red'),s=e.state,bosses=[];
  for(let floor=1;floor<=3;floor++){
    assert.equal(s.dg.floor,floor);assert.equal(s.round,floor);
    const r=room(e,'boss');
    enter(e,r,0,220);
    assert(s.dg.intro&&D.MOBS[s.dg.intro.k].big===2,'the boss is introduced');
    for(let k=0;k<60*5&&!e.dungeon.mobs.some(m=>D.MOBS[m.kind].big===2);k++){safe(e);e.step(1/60,[]);}
    const m=e.dungeon.mobs.find(q=>D.MOBS[q.kind].big===2);
    bosses.push(m.kind);
    assert.equal(s.dg.boss,m.slot);assert(m.p.maxHp>1200,'a boss for two heroes has '+m.p.maxHp+' health');
    // It fights: within 12 seconds there are warnings or shots, and it moves on after half its health.
    let threat=0;for(let k=0;k<60*12;k++){safe(e);e.step(1/60,[]);threat+=s.marks.length+s.bullets.filter(b=>b.foe).length>0;}
    assert(threat>60,'the boss attacks');
    e.damage(m.slot,0,m.p.hp-m.p.maxHp*.4,{base:true,pierceArmor:true});
    // It may end by itself (its own barrels): stop there, before the two walk down the stairs they stand on.
    for(let k=0;k<60*8&&!s.dg.stairs;k++){safe(e);e.step(1/60,[]);}
    kill(e);
    assert(s.players.every(p=>p.team!=='mob'||!p.alive),'its helpers go with it');
    if(floor===3)break;
    run(e,.5);
    assert(s.dg.stairs,'the stairs open');
    for(const p of s.players.slice(0,2))Object.assign(p,{x:s.dg.stairs.x,y:s.dg.stairs.y});
    run(e,1.4);assert.equal(s.phase,'round');
    run(e,6);assert.equal(s.phase,'play');
    assert.equal(s.players[0].hp,s.players[0].maxHp,'a new floor starts fresh');
  }
  run(e,4);
  assert.equal(new Set(bosses).size,3,'a different boss on each floor');
  assert.equal(s.phase,'end');assert.equal(s.dg.result,'thang');assert.equal(s.winner,0);assert.equal(s.dg.stats.length,2);
}
// ---- Things left on the ground for minutes stay where they are
{
  const e=game('red'),s=e.state;s.players[0].hp=s.players[0].maxHp;
  const at=mid(room(e,'shop'));e.dungeon.loot(at,1);run(e,2);
  const o=s.loot[0],x=o.x;run(e,240);
  assert(s.loot[0]===o&&o.x===x,'a heart lies still');assert(Dungeon.unpack(JSON.parse(JSON.stringify(Dungeon.pack(s)))),'and guests can read the frame');
}
// ---- Spikes hurt monsters too, flying ones not; more heroes means more and tougher monsters
{
  const count=n=>{let c=0,hp=0;for(let k=0;k<6;k++){const e=game(...['red','hunter','blade','knight'].slice(0,n)),r=room(e,'fight');enter(e,r);for(let q=0;q<150;q++){safe(e);e.step(1/60,[]);}c+=e.dungeon.mobs.length;hp+=e.dungeon.mobs.reduce((t,m)=>t+m.p.maxHp,0);}return [c/6,hp/6];};
  const [one,four]=[count(1),count(4)];
  assert(four[0]>one[0]*1.4&&four[1]>one[1]*1.8,'a room for four has more in it: '+one+' and '+four);
  assert.deepEqual([D.spikePhase(0),D.spikePhase(D.SPIKE.warn+.01),D.spikePhase(D.SPIKE.up+.01)],[0,1,2]);
}
// ---- A charge goes as far on every screen: a frame is cut into steps of unequal length (engine.js: step), and a short step is no wall
{
  for(const frame of [1/30,1/50,1/60,.016,1/75,1/90,1/144,1/240]){
    const e=game('red'),d=e.dungeon,r=room(e,'start'),kind=Object.keys(D.MOBS).find(k=>!D.MOBS[k].big&&D.MOBS[k].speed),c=mid(r);
    const go=(a,len)=>{const m=d.spawn(kind,c.x,c.y);m.up=0;let wall,from;m.gen=(function*(){from={x:this.p.x,y:this.p.y};wall=yield* this.dash(a,480,len,0);for(;;){this.vx=this.vy=0;yield;}}).call(m);
      for(let k=0;wall===undefined&&k<3/frame;k++){safe(e);e.step(frame,[]);if(from&&wall===undefined&&!(k%50))safe(e);}const far=Math.hypot(m.p.x-from.x,m.p.y-from.y);d.remove(m);return [wall,far];};
    for(const p of d.heroes){p.x=c.x;p.y=c.y+150;}
    const [wall,far]=go(0,160);assert(!wall&&Math.abs(far-160)<16,'frames of '+(frame*1000).toFixed(1)+' ms: a charge of 160 went '+far.toFixed(0)+(wall?' and took the air for a wall':''));
    assert(go(-Math.PI/2,2000)[0]===true,'and stops at a real wall');
  }
}
console.log('Hầm Ngục: maps, gates, waves, chests, shop, rescue, bosses and stairs passed');
