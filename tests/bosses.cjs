// Hầm Ngục, the deep part (dist/bosses.js, dist/prep.js): the stance of a boss and what breaks
// it, its three stages, medals, near dodges, pack leaders, event rooms, levels and meals.
//   node tests/bosses.cjs
'use strict';
const assert=require('node:assert/strict');
require('../dist/engine.js');require('../dist/dungeon.js');
const D=globalThis.Dungeon,B=globalThis.DungeonBosses,P=globalThis.DungeonPrep,T=64;
const game=(ids=['red'],trip={},meals=[])=>{const e=new Engine(ids.map((tankId,k)=>({name:tankId,bot:false,tankId,team:'hero',meal:meals[k]})),3,0,{mode:'explore',learn:false,trip});for(let k=0;k<400&&e.state.phase!=='play';k++)e.step(1/60);e.step(1/60);return e;};
const calm=e=>{for(const [i,p] of e.dungeon.heroes.entries()){e.dungeon.refit(p,i);p.hp=p.maxHp;}};
const safe=e=>{for(const p of e.dungeon.heroes)p.invuln=9;};
const run=(e,sec,input=[],each)=>{for(let k=0;k<Math.round(sec*60);k++){each?.(k);e.step(1/60,typeof input==='function'?input(k):input);}};
const room=(e,k)=>e.dungeon.rooms.find(r=>r.k===k),mid=r=>({x:(r.x0+r.x1+1)/2*T,y:(r.y0+r.y1+1)/2*T});
const enter=(e,r,dx=0,dy=0)=>{e.dungeon.heroes.forEach((p,i)=>{const m=mid(r);Object.assign(p,{x:m.x+dx+i*50,y:m.y+dy,vx:0,vy:0});e.dungeon.hero[i].prev=null;});run(e,1/30);};
const at=(p,x,y)=>Object.assign(p,{x,y,vx:0,vy:0});
// A fight with one boss, past its entrance.
const duel=(kind,ids,trip={})=>{
  const floor=B.FLOORS.findIndex(l=>l.includes(kind)),e=game(ids,{bosses:[,,].fill(''),...trip,bosses:Object.assign(['','',''],{[floor]:kind})});
  for(let k=0;k<floor;k++){e.newRound();}
  run(e,6);assert.equal(e.state.phase,'play');calm(e);
  assert.equal(e.state.plan.boss,kind);
  enter(e,room(e,'boss'),0,240);
  for(let k=0;k<60*6&&!e.dungeon.mobs.some(m=>m.kind===kind&&!m.guarded&&m.met);k++){safe(e);e.step(1/60,[]);}
  const m=e.dungeon.mobs.find(q=>q.kind===kind);assert(m,kind+' is there');
  return {e,s:e.state,d:e.dungeon,m,p:e.state.players[0]};
};
const until=(g,cond,sec=30,each)=>{for(let k=0;k<sec*60;k++){safe(g.e);each?.(k);if(cond())return true;g.e.step(1/60,[]);}return false;};
// Make it do one move now.
const force=(m,move)=>{m.choose=function(){this.last=move;return move;};m.turnTo(m.kind);};

// ---- Definitions hang together
{
  for(const list of B.FLOORS){assert.equal(list.length,2);for(const k of list){const q=D.MOBS[k];assert(q.big===2&&q.title&&q.room&&q.tip&&B.LAYOUT[k]&&B.BRAINS[k],k+' is complete');}}
  assert.equal(B.DEEDS.length,5);
  for(const q of [...Object.values(P.MEALS),...P.TIERS])assert(q.name,'meals and levels have a name');
}
// ---- Every boss: blows wear its stance down, it falls, lies open, gets up; three stages; it ends
for(const kind of B.FLOORS.flat()){
  const g=duel(kind),{e,s,d,m,p}=g;
  assert.equal(s.dg.boss,m.slot);assert.equal(s.dg.poise,100);assert.equal(s.dg.stage,1);
  assert(until(g,()=>!m.up&&!m.guarded&&!m.parry&&!m.stone,20));
  p.skillCd=9;d.crack(m,60);assert(m.poise<=40);d.crack(m,60);
  assert(until(g,()=>m.broken,4),kind+' falls when its stance is gone');
  assert(p.skillCd<8.9,'and every Q is ready');
  const hp=m.p.hp;e.damage(m.slot,0,20,{});assert(hp-m.p.hp>=25,kind+' lies open: '+(hp-m.p.hp));
  assert.equal(s.dg.poise,0);
  assert(until(g,()=>!m.broken,8),'it gets up again');assert(m.poise>90);
  // The stages.
  for(const [stage,share] of [[2,.6],[3,.3]]){
    until(g,()=>!m.up&&!m.guarded&&!m.broken,20);
    m.stone=0;m.parry=false;
    e.damage(m.slot,-1,m.p.hp-m.p.maxHp*share,{base:true,pierceArmor:true});
    assert(until(g,()=>m.stage===stage&&!m.guarded,25),kind+' reaches stage '+stage);
    assert.equal(s.dg.stage,stage);assert(m.angry);assert.equal(!!m.wild,stage===3);
  }
  // It goes on fighting for a while in every stage without an error or leaving its room.
  let seen=0;until(g,()=>false,14,()=>{seen+=s.marks.length+s.bullets.filter(b=>b.foe).length>0;assert(Number.isFinite(m.p.x)&&m.p.hp>0);});
  assert(seen>150,kind+' attacks');assert.equal(d.roomAt(m.p),room(e,'boss'),'it stays in its room');
  until(g,()=>!m.up&&!m.guarded&&!m.stone&&!m.parry,20);
  e.damage(m.slot,0,1e6,{base:true,pierceArmor:true});
  assert.equal(s.dg.deeds.length,1);assert.equal(s.dg.deeds[0][0],kind);assert(s.dg.deeds[0][1]&1);
  assert(!d.mobs.length&&!s.players.some(q=>q.team==='mob'&&q.alive),'nothing is left of it');
  if(d.floor<3){run(e,.5);assert(s.dg.stairs,'the way down is open');}
}
// ---- What each one is beaten by
{ // Vua Nhớt swallows a barrel.
  const g=duel('vua'),{s,d,m,p}=g,plan=d.plan;force(m,'hut');
  const k=plan.props.findIndex(q=>q.k==='barrel'&&q.room===room(g.e,'boss').n),b=plan.props[k];assert(k>=0);
  until(g,()=>m.p.act===2,3);
  at(m.p,b.x+b.w/2+(b.x<mid(room(g.e,'boss')).x?170:-170),b.y+b.h/2);at(p,b.x+b.w/2,b.y+b.h/2+58);
  const before=m.poise;
  assert(until(g,()=>m.smart>0||m.broken,5,()=>at(p,b.x+b.w/2,b.y+b.h/2+50)),'the barrel goes down its throat');
  assert(m.poise<before-50||m.broken);assert.equal(s.dg.gone[k],'1');
}
{ // Lão Thợ Rèn, glowing, steps into the water.
  const g=duel('lo'),{s,d,m}=g;
  m.heat=9;m.p.mode=1;until(g,()=>!m.up&&!m.guarded&&!m.broken,5);
  const cell=[...s.terrain].findIndex((c,k)=>c==='w'&&d.roomAt({x:(k%D.COLS+.5)*T,y:((k/D.COLS|0)+.5)*T})===room(g.e,'boss'));assert(cell>=0,'there is a pool');
  at(m.p,(cell%D.COLS+.5)*T,((cell/D.COLS|0)+.5)*T);
  assert(until(g,()=>m.smart>0,1),'quenched');assert(m.heat===0&&m.p.mode===0);
  // Left alone, the furnace blows.
  const h=duel('lo');force(h.m,'bua');h.m.heat=.4;h.m.p.mode=1;let ring=false;until(h,()=>h.m.heat===0,12,()=>{ring||=h.s.marks.some(q=>q.k==='circle'&&q.r===215);});assert(ring,'the furnace warns, then blows');
}
{ // Cua Pha Lê runs into a wall, and loses its shell with its stance.
  const g=duel('cua'),{e,m}=g;
  until(g,()=>!m.dazed&&!m.guarded,5);let hp=m.p.hp;e.damage(m.slot,0,50,{});const shelled=hp-m.p.hp;
  force(m,'xong');assert(until(g,()=>m.smart>0,16),'it hits the wall');
  until(g,()=>!m.dazed,6);m.poise=0;assert(until(g,()=>m.broken,4));assert(until(g,()=>!m.dazed&&!m.guarded,8));
  hp=m.p.hp;e.damage(m.slot,0,50,{});assert(hp-m.p.hp>shelled*1.4,'no shell any more');
}
{ // Bà Chúa Tơ hangs by threads.
  const g=duel('nhenchua'),{e,d,m}=g;force(m,'treo');
  assert(until(g,()=>d.mobs.some(q=>q.kind==='moc'),8));assert(m.up,'she hangs out of reach');
  const n=m.poise;for(const q of d.mobs.filter(q=>q.kind==='moc'))e.damage(q.slot,0,999,{base:true});
  assert(until(g,()=>!m.up,2),'she falls');assert(m.poise<n-50||m.broken);
}
{ // Tướng Quân Mộ on guard: hit him and he answers, wait and he is off balance.
  const g=duel('tuongquan'),{e,m}=g;force(m,'thu');
  assert(until(g,()=>m.parry,4));const hp=m.p.hp;
  assert.equal(e.damage(m.slot,0,40,{}),false,'he parries');assert.equal(m.p.hp,hp);assert(m.provoked);
  assert(until(g,()=>g.s.marks.some(q=>q.k==='lane'),2),'and answers');
  const h=duel('tuongquan');force(h.m,'thu');assert(until(h,()=>h.m.parry,4));assert(until(h,()=>h.m.smart>0,4),'left alone he loses his footing');
}
{ // Nghê Đá as a stone counts blows, not damage.
  const g=duel('nghe'),{e,m}=g;force(m,'hoada');
  assert(until(g,()=>m.stone>0,4));const n=m.stone,hp=m.p.hp;
  e.damage(m.slot,0,500,{});assert(m.stone<n&&m.stone>n-2);assert.equal(m.p.hp,hp-1,'a hard blow is worth one');
  for(let k=0;k<n;k++)e.damage(m.slot,0,1,{});
  assert(until(g,()=>m.smart>0,1),'cracked');assert(m.poise<50||m.broken);
}
// ---- Near dodges: out of the red at the last moment
{
  const g=duel('tuongquan'),{e,s,d,m,p}=g;until(g,()=>!m.guarded,3);m.turnTo('moc');
  const r=mid(room(e,'boss'));at(p,r.x-150,r.y+80);at(m.p,r.x+200,r.y-60);run(e,.6);
  p.skillCd=5;d.hero[0].safe=9;const poise=m.poise;p.invuln=0;
  d.mark({k:'circle',x:p.x,y:p.y,r:90,d:.6,by:m});run(e,.45);assert(p.alive);p.invuln=0;d.hero[0].safe=9;
  p.x-=130;run(e,.4);
  assert(m.poise<=poise-12,'he loses his stance: '+poise+' to '+m.poise);assert(p.skillCd<4,'and Q comes back sooner: '+p.skillCd);
}
// ---- Pack leaders
{
  const e=game(['red']),s=e.state,d=e.dungeon;calm(e);enter(e,room(e,'fight'));safe(e);
  const r=mid(room(e,'fight'));
  for(const [k,kind] of D.LEADERS.slice(1).entries()){
    const m=d.spawn('nhot',r.x+100,r.y-80+k*30,kind);assert(m&&m.p.lead===k+1&&m.p.maxHp>D.MOBS.nhot.hp*1.8&&m.r>D.MOBS.nhot.r);
  }
  const frame=D.unpack(JSON.parse(JSON.stringify(D.pack(s))));assert(frame,'guests can read them');
  const big=d.mobs.find(m=>m.leader==='nobung');run(e,.6,[],()=>safe(e));at(s.players[0],r.x-250,r.y);
  e.damage(big.slot,0,1e4,{base:true});assert(s.marks.some(q=>q.k==='circle'&&q.r===104),'one of them blows up after a warning');
  const thick=d.mobs.find(m=>m.leader==='day'),hp=thick.p.hp;e.damage(thick.slot,0,20,{});assert(hp-thick.p.hp<=13,'one has a thick skin');
}
// ---- Event rooms
{
  const trip=ev=>({events:[ev]}),go=(ev,ids=['red'],more={})=>{const e=game(ids,{...trip(ev),...more});calm(e);return {e,s:e.state,d:e.dungeon,p:e.state.players[0]};};
  const stand=(g,id,p=g.p)=>{const o=g.s.shop.find(q=>q.id===id);assert(o,id+' has a stall');at(p,o.x,o.y+20);run(g.e,1.2,[],()=>{p.invuln=9;});return o;};
  {const g=go('suoi');g.p.hp=20;stand(g,'uong');assert.equal(g.p.hp,g.p.maxHp);assert(g.s.shop.find(q=>q.id==='mang').sold,'one choice');}
  {const g=go('suoi'),max=g.p.maxHp;stand(g,'mang');assert.equal(g.p.maxHp,max+20);}
  {const g=go('mau',['red','hunter']),max=g.p.maxHp,purse=()=>g.s.dg.coins+g.s.loot.reduce((n,o)=>n+(o.k?0:o.v),0),had=purse();const o=stand(g,'tay');assert(g.p.maxHp<max&&purse()===had+45&&!o.sold);at(g.p,o.x+200,o.y);run(g.e,.2);stand(g,'tay');assert.equal(purse(),had+45,'once each');stand(g,'tay',g.s.players[1]);assert(o.sold&&purse()===had+90);}
  {const g=go('the');const hp=g.p.maxHp;stand(g,'dong');assert.equal(g.s.dg.pact,'dong');assert.equal(g.p.maxHp,hp,'paid at the end of the floor, not before');}
  {const g=go('the');stand(g,'cuong');assert(g.s.dg.pact==='cuong'&&g.d.fierce===1.3);g.e.newRound();assert(g.d.fierce===1&&!g.s.dg.pact,'only for this floor');}
  {const g=go('ruong'),r=room(g.e,'event');const fake=g.s.chests.find(c=>c.k==='gia'),real=g.s.chests.find(c=>c.k==='xu'&&c.n);assert(fake&&real);
    at(g.p,fake.x,fake.y);run(g.e,1.5,[],()=>{g.p.invuln=9;});assert(g.d.mobs.some(m=>m.kind==='ruong')&&g.d.fight===r,'it bites');
    g.e.damage(g.d.mobs[0].slot,0,1e5,{base:true});const had=g.s.dg.coins,left=g.s.loot.length;run(g.e,2,[],()=>{g.p.invuln=9;});assert(!g.d.fight&&(g.s.dg.coins>had||g.s.loot.length>left),'and pays');}
  for(const id of ['bep','tho','thu']){
    const g=go('',['red'],{lost:[id]});assert.equal(g.s.plan.ev,'tu');assert.equal(g.s.dg.folk,id);
    const o=g.s.shop.find(q=>q.id==='cui');at(g.p,o.x,o.y+20);run(g.e,1.2,[],()=>{g.p.invuln=9;});assert(g.d.fight,'an ambush');
    for(let k=0;k<60*30&&g.d.fight;k++){g.p.invuln=9;for(const m of [...g.d.mobs])if(!m.up)g.e.damage(m.slot,0,1e5,{base:true});g.e.step(1/60,[]);}
    assert.equal(g.s.dg.saved,id,'then the cage is open');
  }
}
// ---- Levels and meals
{
  const hp=trip=>{const e=game(['red'],trip);calm(e);enter(e,room(e,'fight'));return e.dungeon.spawn('nhot',...Object.values(mid(room(e,'fight')))).p.maxHp;};
  assert(hp({tier:1})>hp({})*1.1,'level 1: tougher monsters');
  assert.equal(game(['red'],{tier:5}).state.dg.flags,0,'level 5: no flag');assert.equal(game().state.dg.flags,1);
  assert(duel('vua',['red'],{tier:3}).m.angry,'level 3: bosses know more from the start');
  let led=0;for(let k=0;k<6;k++){const e=game(['red'],{tier:2});calm(e);enter(e,room(e,'fight'));led+=e.dungeon.chief>=0;}assert.equal(led,6,'level 2: a leader in every room');
  const p=(meal,ids=['red'])=>game(ids,{},[meal]).state.players[0],plain=p('khong');
  assert.equal(p('xoi').maxHp,plain.maxHp+35);assert(p('ot').maxHp<plain.maxHp*.85);assert.equal(p('tra').maxArmor,0);
  assert.equal(game(['red'],{},['banh']).state.dg.coins,25);
  assert(p('lau').swift>plain.swift*1.1&&p('xoi').swift<plain.swift,'some make you faster, some slower');
  assert.equal(p('__proto__').maxHp,plain.maxHp,'an unknown meal is no meal');
}
console.log('Hầm Ngục: six bosses, stance, stages, leaders, events, levels and meals passed');
