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
  host.setMode('quick');
  assert.equal(host.start(),false,'Bắn Nhanh needs a second player (only Chạy Bo and Đấu Đội start alone)');
  for(const [i,g] of guests.entries()){
    g.join(code,'Player '+i,['red','green','hunter'][i%3]);
    await wait();
  }
  assert.match(guests.pop().events.error,/đủ/);
  assert.equal(host.count,12);
  assert.equal(host.tanks[0],'red');
  assert.equal(host.tanks[1],'red');
  assert.equal(host.tanks[3],'hunter','Lao Thủ is a playable hero online');
  // Changing hero in the room, before the match.
  assert.equal(guests[1].chooseHero('knight'),true);
  assert.equal(host.chooseHero('chakram'),true);
  await wait();
  assert.equal(host.tanks[2],'knight','a guest can change hero in the room');
  assert.deepEqual([guests[4].events.roster.tanks[0],guests[4].events.roster.tanks[2]],['chakram','knight'],'everyone sees the new heroes');
  assert.equal(guests[1].chooseHero('dragon'),false,'an unknown hero is refused');
  guests[1].send(guests[1].server,{type:'hero',tankId:'dragon'});
  await wait();
  assert.equal(host.tanks[2],'knight','the host refuses an unknown hero too');
  host.chooseHero('red');guests[1].chooseHero('green');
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
  assert.equal(guests[0].chooseHero('knight')||host.chooseHero('knight'),false,'no hero change once the match has started');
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
  // Chạy Bo: a match starts with the host alone (bots fill the 20 places), and people who come
  // while it is in its waiting yard take bot places; after the yard closes nobody gets in.
  {
    let game=null;
    const events={};
    const h=new window.Net((type,data)=>{events[type]=data;if(type==='seat')return game.seat(data.index,{name:data.name,tankId:data.tankId});});
    h.events=events;
    const code2=h.host('Chủ','red');
    await wait();
    h.setMode('royale');
    assert.equal(h.start(1),true,'Chạy Bo starts with the host alone');
    const heroes=['red','green','hunter','engineer','blade','puppeteer','knight'];
    game=new Engine([{name:'Chủ',bot:false,tankId:'red'},...Array.from({length:19},(_,i)=>({name:'Bot '+i,bot:true,tankId:heroes[i%7]}))],1,0,
      {mode:'royale',cols:129,rows:89,zone:true,roundTime:600,lobby:40,drop:true});
    assert.equal(game.state.phase,'lobby');
    const shut=session();
    shut.join(code2,'Sớm Quá');
    await wait();
    assert.match(shut.events.error,/bắt đầu/,'nobody gets in before the yard opens');
    h.setLobby(true);
    const late=[session(),session()];
    late[0].join(code2,'Khách Một','knight');
    await wait();
    late[1].join(code2,'Khách Hai','blade');
    await wait();
    assert.equal(late[0].events.start.me,1,'first newcomer takes place 1');
    assert.equal(late[1].events.start.me,2,'second newcomer takes place 2');
    assert.equal(late[0].events.start.gameMode,'royale');
    assert.deepEqual(late[0].names,['Chủ','Khách Một','Khách Hai'],'the others learn the newcomer name');
    assert.equal(game.state.players[1].name,'Khách Một');assert.equal(game.state.players[1].bot,false);assert.equal(game.state.players[1].tankId,'knight');
    assert.equal(game.state.players[2].tankId,'blade');
    for(let f=0;f<30;f++)game.step(1/60);
    h.sendState(game.state);
    await wait();
    for(const g of late){
      const st=g.events.state;
      assert(st,'newcomer gets the big island');
      assert.equal(st.phase,'lobby');assert.equal(st.players.length,20);
      assert.equal(st.terrain.length,129*89);assert(st.yard&&st.walls.length>100);
      assert.equal(st.players[2].name,'Khách Hai');
    }
    late[1].sendInput({right:true,seq:1});
    await wait();
    assert.equal(h.events.input.index,2,'a newcomer input reaches the host as their place');
    // The wait ends: boarding, the plane in the frame.
    for(let f=0;f<60*41&&game.state.phase==='lobby';f++)game.step(1/60);
    h.setLobby(false);
    game.step(1/60);
    h.sendState(game.state);
    await wait();
    const st=late[0].events.state;
    assert(st.plane&&st.players.every(p=>p.air==='plane'),'guests see everyone aboard the plane');
    const after=session();
    after.join(code2,'Muộn');
    await wait();
    assert.match(after.events.error,/bắt đầu/,'nobody gets in after the yard closes');
    h.close();
    await wait();
    // Ghép trận without a network (no match to find): the room starts its own match.
    const solo=session();
    solo.host('Một Mình','green');
    await wait();
    solo.setMode('royale');
    assert.equal(solo.findMatch(),true);
    await wait();
    assert(solo.events.start&&solo.match===1,'nothing found: this room opens its own waiting yard');
    solo.close();
  }
  console.log('12-player 65x45 mega royale maze + 5-mode sync + Chạy Bo waiting yard (late seats, plane frame, matchmaking fallback) passed');
})().catch(e=>{console.error(e);process.exit(1)});

