const assert = require('node:assert/strict');
global.window = { addEventListener(){}, removeEventListener(){} };
require('../dist/wire.js');
require('../dist/network.js');
require('../dist/engine.js');
require('../dist/dungeon.js');
for(const f of ['journey','land','quests','hunt','places','squads','trek','tale','saga','tales','tales-light','hunts','flight'])require('../dist/'+f+'.js');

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
  assert.equal(host.setMode('explore'),false,'Hầm Ngục takes 4 heroes: refused with 12 in the room');
  assert.equal(host.gameMode,'quick');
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
  // Hầm Ngục: eight heroes at most, as on every trip; monsters travel as lists of numbers and come out the same.
  {
    const h=session(), code3=h.host('Đội Trưởng','red'), mates=[session(),session(),session()], more=[session(),session(),session(),session()], ninth=session();
    assert.equal(h.setMode('explore'),true);
    for(const [i,g] of mates.entries()){g.join(code3,'Bạn '+i,['hunter','blade','knight'][i]);await wait();}
    for(const [i,g] of more.entries()){g.join(code3,'Bạn '+(i+3),['green','engineer','puppeteer','chakram'][i]);await wait();}
    assert.equal(h.count,8,'a party of eight');
    ninth.join(code3,'Người Thứ Chín');
    await wait();
    assert.match(ninth.events.error,/đủ/,'and no more');
    for(const g of more)g.close();await wait();assert.equal(h.count,4,'some of them have to go again');
    assert.equal(h.start(3),true);
    await wait();
    assert.equal(mates[0].events.start.gameMode,'explore');
    mates[1].sendInput({right:true,pick:2,seq:7});
    await wait();
    assert.equal(h.events.input.input.pick,2,'the talent a guest takes reaches the host');
    mates[1].sendInput({pick:9,seq:8});
    await wait();
    assert.equal(h.events.input.input.pick,undefined,'only 1 to 3 is a choice');
    const e=new Engine(h.names.map((name,i)=>({name,bot:true,tankId:h.tanks[i],team:'hero'})),3,0,{mode:'explore',learn:false}), s=e.state;
    let most=0,frames=0,seen={mobs:0,foes:0,marks:0,loot:0},open=0,bytes=0,round=0;
    for(let f=0;f<30*60*14&&s.phase!=='end'&&s.round<3;f++){
      e.step(1/30);
      if(f%40)continue;
      // The first frame of a floor carries the rooms, the others only what changes.
      const first=s.round!==round;round=s.round;
      const send=h.send;let sent=0;h.send=(p,packet)=>{if(p===h.guests[1])sent=JSON.stringify(packet).length;return send.call(h,p,packet)};
      h.sendState(s);h.send=send;
      await new Promise(r=>setImmediate(r));
      if(first)await wait();else if(frames%25===0)await wait();else await new Promise(r=>setTimeout(r,2));
      const g=mates[1].events.state;
      frames++;
      if(!first){bytes+=sent;most=Math.max(most,sent);}
      if(!g||g.round!==s.round||Math.abs(g.dg.total-s.dg.total)>.01)continue;
      open++;
      assert.equal(g.players.length,s.players.length);
      for(const [i,p] of s.players.entries()){
        const q=g.players[i];
        assert.equal(q.alive,p.alive,'monster '+i+' alive');
        if(!p.alive||p.team!=='mob')continue;
        seen.mobs++;
        assert.equal(q.kind,p.kind);assert.equal(q.act,p.act);assert(Math.hypot(q.x-p.x,q.y-p.y)<1.5&&Math.abs(q.hp-p.hp)<1&&q.r===p.r);
      }
      assert.equal(g.bullets.length,s.bullets.length);seen.foes+=g.bullets.filter(b=>b.foe).length;
      assert.equal(g.marks.length,s.marks.length);seen.marks+=g.marks.length;
      assert.equal(g.loot.length,s.loot.length);seen.loot+=g.loot.length;
      assert.deepEqual(g.walls.map(w=>w.x),s.walls.map(w=>w.x),'gates and crates stand in the same places');
      assert.deepEqual(g.plan,s.plan);
      assert.deepEqual(g.players[2].perks,s.players[2].perks);
    }
    assert(open>60&&seen.mobs>200&&seen.foes>20&&seen.marks>5&&seen.loot>5,'guests followed the run: '+JSON.stringify({open,frames,...seen}));
    assert(most<16000&&bytes/frames<7000,'frames stay small: mean '+Math.round(bytes/frames)+', largest '+most);
    // What a broken or hostile host could send is dropped.
    const good=()=>JSON.parse(JSON.stringify(Dungeon.pack(s)));
    const g=mates[1], before=g.events.state;
    for(const [what,harm] of [['an unknown monster',q=>{q.mobs=[0,99,1,1,0,5,5,0,0,0]}],['a list of the wrong length',q=>{q.mobs=[1,2,3]}],['text in a list',q=>{q.foes=['x',1,1,1,1,1,1]}],
      ['no dungeon state',q=>{delete q.dg}],['a floor that is not there',q=>{q.dg.floor=7}],['a room that is not there',q=>{q.dg.room=15}],['an unknown talent',q=>{q.players[0].perks=['<b>']}],
      ['a boss that is not there',q=>{q.plan.boss='ma'}],['an unknown event',q=>{q.plan.ev='<i>'}],['a stance above full',q=>{q.dg.poise=900}],['an unknown hint',q=>{q.dg.hint={k:'<img>',t:1}}],['medals of a monster',q=>{q.dg.deeds=[['nhot',1,3]]}],
      ['a stranger in the cage',q=>{q.dg.saved='<b>'}],['an unknown pact',q=>{q.dg.pact='zz'}],['a level that is not there',q=>{q.dg.tier=40}],['an unknown pack leader',q=>{q.mobs=[0,0,1,1,0,5,5,0,0,56]}],['a mood nobody has',q=>{q.mobs=[0,0,1,1,0,5,5,0,0,512]}],['a face with markup',q=>{q.faces=[[0,'<i>','','']]}],
      ['an unknown room kind',q=>{q.plan.rooms[0].k='nope'}],['a gate to nowhere',q=>{q.plan.doors[0].room=12}],['walls without rooms',q=>{delete q.plan}],['an unknown thing for sale',q=>{q.shop=[{x:1,y:1,id:'zz',price:1,sold:false,p:0}]}]]){
      const q=good();harm(q);
      g.receive?.(g.server,{type:'state',match:g.match,state:q});
      h.send(h.guests[1],{type:'state',match:h.match,state:q});
      await wait();
      assert.equal(g.events.state,before,what+' is refused');
    }
    h.send(h.guests[1],{type:'state',match:h.match,state:good()});
    await wait();
    assert.notEqual(g.events.state,before,'the unharmed frame is taken');
    console.log('Hầm Ngục: '+frames+' frames over '+s.round+' floors, mean '+Math.round(bytes/frames)+' bytes, largest '+most);
    h.close();
  }
  // Hội Thợ Săn: the host picks the job for everybody, the machine plays whoever is missing, a trip
  // goes out as rows, the guests' keys come in, and the room opens again afterwards.
  {
    const h=session(),room=h.host('Chủ','red'),mates=[session(),session()];
    h.setMode('explore');
    assert.equal(h.setQuest('khong-co'),false);assert.equal(h.setQuest('tau'),true);
    assert.deepEqual([h.events.roster.quest,h.events.roster.crew.length,h.events.roster.open],['tau',1,true],'rank A: one hunter beside a lone host');
    for(const [i,g] of mates.entries()){g.join(room,'Bạn '+i,['green','hunter'][i]);await wait()}
    assert.deepEqual([mates[1].events.roster.quest,mates[1].events.roster.crew],['tau',[]],'three friends need nobody else');
    h.setQuest('ham');await wait();
    let r=mates[0].events.roster;assert.equal(r.quest,'ham');assert.equal(r.crew.length,1,'rank S makes it four');assert(!r.tanks.includes(r.crew[0]),'the hunter is nobody the friends play');
    h.setQuest('nhot');h.setCrew(5);await wait();assert.equal(mates[0].events.roster.crew.length,5,'three friends and five hunters');h.setCrew(7);await wait();assert.equal(mates[0].events.roster.crew.length,5,'never more than eight in all');
    h.setCrew(0);assert.equal(mates[0].setQuest?.('vua'),false,'only the host picks');
    assert.equal(h.start(1),true);await wait();
    assert.equal(h.setQuest('vua'),false,'not while the trip runs');
    const info=mates[0].events.start;assert.deepEqual([info.quest,info.crew.length,info.match],['nhot',0,1]);
    const e=new Engine(info.names.map((name,i)=>({name,bot:false,tankId:info.tanks[i],team:'hero'})),1,0,{mode:'explore',trip:{quest:'nhot'},learn:false}),t=Tale.attach(e,'nhot'),s=e.state;s.tale.quest='nhot';
    const show=async()=>{h.sendState(s);await wait();return mates.map(g=>g.events.state)};
    for(let k=0;k<400&&!s.tale.line;k++)e.step(1/60,[]);
    e.step(1/60,[]);
    let [g]=await show();
    assert.equal(g.tale.line.text,s.tale.line.text);assert.equal(g.tale.line.of,3);assert.equal(g.tale.folk.length,s.tale.folk.length);assert.equal(g.dg.trek.things.length,s.dg.trek.things.length);
    // Keys of a guest reach the host with the right number on them; nonsense does not.
    let acts=0;const was=h.emit.bind(h);h.emit=(type,d)=>{if(type==='act'){acts++;if(d.k==='use')t.use2(d.index);else t.next(d.k==='pick'?d.v:-1,d.index,d.n)}was(type,d)};
    mates[1].sendAct('go',g.tale.line.n);await wait();
    assert.equal(acts,1);assert.deepEqual([...t.heard.keys()],[2]);assert.deepEqual([h.events.act.index,h.events.act.k,h.events.act.n],[2,'go',g.tale.line.n]);
    for(const act of [{k:'boom',n:1,v:0},{k:'pick',n:'1',v:0},{k:'go',n:7,v:0},{k:'go',n:1.5,v:0},{k:'use',n:-1,v:-1,match:77}])mates[0].send(mates[0].server,{type:'act',match:1,...act});
    await wait();assert.equal(acts,4,'an unknown key and another match do not get in');assert.deepEqual([...t.heard.keys()],[2],'broken numbers press nothing');
    // One that is only read moves the host on; the next frame is small.
    for(const i of [0,1,2])t.next(-1,i,s.tale.line.n);
    for(let k=0;k<3;k++)e.step(1/60,[]);
    [g]=await show();assert.notEqual(g.tale.line?.n,1,'the line is over for the guest too');
    let size=0;const take=mates[0].receive.bind(mates[0]);mates[0].receive=(l,b)=>{size=b.length;take(l,b)};
    e.step(1/60,[]);await show();assert(size>300&&size<6000,'a quiet frame is '+size+' bytes');
    // What a broken or hostile host could send: refused as a whole, the guest keeps its picture.
    const slim=JSON.stringify({...Wire.slim(Dungeon.pack(s)),walls:undefined,terrain:undefined,landmarks:undefined,portals:undefined,plan:undefined});
    const row={line:s.tale.line},fine={who:'be',text:'Ơ?',n:9,got:0,of:3};
    for(const [what,scene] of [['a stranger who speaks',{line:{...fine,who:'constructor'}}],['a story of a megabyte',{line:{...fine,text:'a'.repeat(5000)}}],['a thing without a place',{t5:{k:'hu'}}],['a row nobody knows',{dong:5}],['code for a key',{t5:{k:'hu',x:1,y:1,['a b']:1}}],
      ['a face from nowhere',{f5:{sheet:'<img>',kind:'x'}}],['ground of other letters',{ground:'<b>'}],['a bar in the wrong colour',{bars:[['a',1,'red;x']]}],['a job that is not there',{tale:{...JSON.parse(Wire.table(s).tale),quest:'zz'}}],['six answers',{ask:{...fine,all:0,left:0,options:Array(6).fill({t:'a',s:''}),votes:[]}}],['no scene at all',undefined]]){
      const before=mates[0].events.state;
      h.send(h.guests[0],{type:'state',match:1,state:JSON.parse(slim),...(scene===undefined?{}:{scene})});await wait();
      if(what==='no scene at all')continue;
      assert.equal(mates[0].events.state,before,what+' is refused');
    }
    h.send(h.guests[0],{type:'state',match:1,state:JSON.parse(slim),scene:{line:{...fine,text:'<b>Ơ?</b>'}}});await wait();
    assert.equal(mates[0].events.state.tale.line?.text,'bƠ?/b','no markup in what they say');
    // Somebody leaves on the way; the trip ends; the same room, open again, another job.
    mates[1].close();await wait();assert.equal(h.count,2);
    assert.equal(h.reopen(),true);assert.equal(h.reopen(),false);await wait();
    assert.deepEqual([mates[0].events.roster.open,mates[0].match],[true,0]);
    const late=session();late.join(room,'Bạn 9','blade');await wait();assert.equal(h.count,3,'the room takes people again');
    h.setQuest('dao');h.start(1);await wait();assert.deepEqual([late.events.start.quest,late.events.start.match,late.events.start.crew.length],['dao',2,1],'a new number for the next trip');
    h.close();await wait();
  }
  console.log('12-player 65x45 mega royale maze + 5-mode sync + Chạy Bo waiting yard (late seats, plane frame, matchmaking fallback) passed');
})().catch(e=>{console.error(e);process.exit(1)});

