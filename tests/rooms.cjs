const assert = require('node:assert/strict');
global.window = { addEventListener(){}, removeEventListener(){} };
require('../dist/network.js');
require('../dist/engine.js');

function session() {
  const events = {};
  const n = new window.Net((type, data) => {events[type]=data});
  n.events = events;
  return n;
}
const wait = () => new Promise(resolve=>setTimeout(resolve, 40));

(async()=>{
  const host = session();
  const code = host.host('Host', 'red');
  const guests = Array.from({length: 12}, () => session());
  assert.equal(host.start(),false);
  for(const [i,g] of guests.entries()){
    g.join(code,'Player '+i,['red','green'][i%2]);
    await wait();
  }
  assert.match(guests.pop().events.error,/đủ/);
  assert.equal(host.count,12);
  assert.equal(host.tanks[0],'red');
  assert.equal(host.tanks[1],'red');
  host.setMode('explore');
  await wait();
  assert.equal(guests[0].events.roster.gameMode,'explore');
  host.setMode('royale');
  await wait();
  assert.equal(guests[0].events.roster.gameMode,'royale');
  host.start(1);
  await wait();
  assert.equal(guests[0].events.start.gameMode,'royale');
  const late = session();
  late.join(code,'Late');
  await wait();
  assert.match(late.events.error,/bắt đầu/);
  guests[2].sendInput({up:true,fire:true,skill:true,reload:true,a:1.25,moveA:-0.4,seq:42});
  await wait();
  assert.equal(host.events.input.index,3);
  assert.equal(host.events.input.input.skill,true);
  assert.equal(host.events.input.input.reload,true);
  assert.equal(host.events.input.input.a,1.25);
  assert.equal(host.events.input.input.moveA,-0.4);
  assert.equal(host.events.input.input.seq,42);
  const game=new Engine(host.names.map((name,i)=>({name,bot:true,tankId:host.tanks[i]})),1,3,{mode:'royale',cols:65,rows:45,zone:true,roundTime:600});
  for(let f=0;f<120;f++){
    game.step(1/60);
    if(f%20===0) host.sendState(game.state);
  }
  await wait();
  for(const g of guests){
    const s=g.events.state;
    assert(s,'guest received mega 65x45 maze state');
    assert.equal(s.mode,'royale');
    assert.equal(s.worldW,65*64);
    assert.equal(s.worldH,45*64);
    assert(s.zone && s.zone.r>2000);
    assert.equal(s.players.length,12);
    assert(s.players.every(p=>p.mag===5&&Number.isInteger(p.ammo)&&p.ammo<=5&&Number.isFinite(p.reload)),'guests receive magazine state');
    assert(s.players.every(p=>p.maxHp===100&&p.hp<=100&&p.maxArmor===50&&p.armor<=50&&typeof p.regen==='boolean'),'guests receive health, armor and regen state');
    assert.deepEqual(s.walls,game.state.walls);
  }
  guests[0].close();
  await wait();
  assert.equal(host.events.disconnect,1);
  host.start();
  await wait();
  assert.equal(guests[2].events.start.me,2);
  host.close();
  await wait();
  assert.match(guests[2].events.error,/phòng/);
  console.log('12-player 65x45 mega royale maze + 3-mode sync passed');
})().catch(e=>{console.error(e);process.exit(1)});

