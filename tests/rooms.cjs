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
  const code = host.host('Host');
  const guests = [session(),session(),session(),session()];
  assert.equal(host.start(),false);
  for(const [i,g] of guests.entries()){
    g.join(code,'Player '+i);
    await wait();
  }
  assert.match(guests.pop().events.error,/đủ/);
  assert.equal(host.count,4);
  host.start(2);
  await wait();
  const late = session();
  late.join(code,'Late');
  await wait();
  assert.match(late.events.error,/bắt đầu/);
  guests[2].sendInput({up:true,fire:true,skill:true,a:1.25,moveA:-0.4,seq:42});
  await wait();
  assert.equal(host.events.input.index,3);
  assert.equal(host.events.input.input.skill,true);
  assert.equal(host.events.input.input.a,1.25);
  assert.equal(host.events.input.input.moveA,-0.4);
  assert.equal(host.events.input.input.seq,42);
  const game=new Engine(host.names.map(name=>({name,bot:true})),2);
  let frames=0;
  while(game.state.phase!=='end' && frames++<10000){
    game.step(1/24);
    host.sendState(game.state);
    await new Promise(resolve=>setImmediate(resolve));
  }
  await wait();
  assert.equal(game.state.phase,'end');
  for(const g of guests){
    const s=g.events.state;
    assert.equal(s.phase,'end');
    assert.deepEqual(s.walls,game.state.walls);
    assert.deepEqual(s.players.map(p=>p.score),game.state.players.map(p=>p.score));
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
  console.log('4-player match and rematch passed');
})().catch(e=>{console.error(e);process.exit(1)});
