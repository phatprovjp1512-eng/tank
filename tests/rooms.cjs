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
    g.join(code,'Player '+i,['red','green','hunter'][i%3]);
    await wait();
  }
  assert.match(guests.pop().events.error,/đủ/);
  assert.equal(host.count,12);
  assert.equal(host.tanks[0],'red');
  assert.equal(host.tanks[1],'red');
  assert.equal(host.tanks[3],'hunter','Lao Thủ is a playable hero online');
  host.setMode('explore');
  await wait();
  assert.equal(guests[0].events.roster.gameMode,'explore');
  host.setMode('brawl');
  await wait();
  assert.equal(guests[0].events.roster.gameMode,'brawl','Hỗn Chiến syncs to guests');
  host.setMode('nope');
  await wait();
  assert.equal(host.gameMode,'brawl','an unknown mode is ignored');
  assert.equal(host.setMode('team'),false,'Đấu Đội takes 8 players: refused with 12 in the room');
  assert.equal(host.gameMode,'brawl');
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
  guests[2].sendInput({up:true,fire:true,skill:true,reload:true,a:1.25,moveA:-0.4,reach:180,seq:42});
  await wait();
  assert.equal(host.events.input.index,3);
  assert.equal(host.events.input.input.skill,true);
  assert.equal(host.events.input.input.reload,true);
  assert.equal(host.events.input.input.a,1.25);
  assert.equal(host.events.input.input.moveA,-0.4);
  assert.equal(host.events.input.input.seq,42);
  assert.equal(host.events.input.input.reach,180,'Lao Thủ jump distance passes through');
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
    assert(s.players.every(p=>p.mag===Engine.WEAPONS[p.tankId].mag&&Number.isInteger(p.ammo)&&p.ammo<=p.mag&&Number.isFinite(p.reload)),'guests receive magazine state');
    assert(s.players.every(p=>p.maxHp===Engine.CHARACTERS[p.tankId].hp&&p.hp<=p.maxHp&&p.maxArmor===50&&p.armor<=50&&typeof p.regen==='boolean'),'guests receive health, armor and regen state');
    assert(s.players.some(p=>p.tankId==='hunter'),'Lao Thủ players reach the guests');
    assert.deepEqual(s.walls,game.state.walls);
  }
  // A frame mid-flight with a javelin dropped or stuck still passes the guests' checks.
  {
    const q=new Engine(host.names.map((name,i)=>({name,bot:false,tankId:host.tanks[i]})),5,0,{mode:'quick',cols:21,rows:13,hearts:3});
    for(let f=0;f<180;f++)q.step(1/60);
    const h=q.state.players.findIndex(p=>p.tankId==='hunter');
    const held=Array(12).fill({}); held[h]={fire:true,a:-Math.PI/2};
    for(let f=0;f<40;f++)q.step(1/60,held);
    q.step(1/60,[]);  // release: throw
    for(let f=0;f<90&&!q.state.spears.length;f++)q.step(1/60,[]);
    const jump=Array(12).fill({}); jump[h]={skill:true,a:0,reach:150};
    q.step(1/60,jump);
    assert(q.state.spears.length&&Number.isFinite(q.state.players[h].leapX));
    host.sendState(q.state);
    await wait();
    const s=guests[0].events.state;
    assert.equal(s.mode,'quick'); assert.equal(s.hearts,3);
    assert(s.spears.length>=1,'guests see stuck javelins');
    assert(Number.isFinite(s.players[h].leapX),'guests see the landing mark');
    assert.equal(s.players[h].air,'up','guests see Lao Thủ flying up');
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
  console.log('12-player 65x45 mega royale maze + 5-mode sync passed');
})().catch(e=>{console.error(e);process.exit(1)});

