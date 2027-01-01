// Bots play a whole story trip: does it end, how long is it, what was said, does anything break.
//   node .claude/skills/tank-rush-guild/scripts/trip-bots.cjs <quest> <party size> <runs> [first answer 0, second 1, any r] [v, vv for every line said]
// STUCK=1 tells where somebody has stood for 100 seconds. PAST=nhot:tra,xe:mo (or all): jobs done before this one, and how they ended.
// PIECES=nhot,xe: purple pieces held already. A story in chapters (dao): story-bots.cjs.
const R=require('path').join(__dirname,'../../../../dist')+'/';globalThis.window=globalThis;delete globalThis.window;
for(const f of ['engine','bosses','prep','journey','dungeon','land','quests','hunt','places','trek','tale','saga','tales','tales-light','hunts','flight','explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates'])require(R+f+'.js');
const past={ways:process.env.PAST==='all'?Object.fromEntries(Object.entries(Quests.BACK).map(([k,o])=>[k,Object.keys(o)[0]])):Object.fromEntries((process.env.PAST||'').split(',').filter(Boolean).map(o=>o.split(':'))),shards:(process.env.PIECES||'').split(',').filter(Boolean)};
const [quest,size='1',runs='2',lean='r',verbose='']=process.argv.slice(2),q=Quests.get(quest);
const H=['red','hunter','engineer','blade','puppeteer','knight','chakram','green'];
for(let n=0;n<+runs;n++){
  let t0=(n+1)*7919+quest.length*31+quest.charCodeAt(0)+(lean==='1'?999:0);Math.random=()=>{t0+=0x6D2B79F5;let r=Math.imul(t0^t0>>>15,1|t0);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296};
  const drop=q.kind==='drop',party=Array.from({length:drop?20:+size},(_,k)=>H[(n*3+k*2)%7]);if(party.length>7)party[7]='green';
  const roster=party.map((tankId,k)=>({name:'Bot '+k,bot:true,tankId,color:k%8,team:drop?'':'hero'}));
  const e=drop?new Engine(roster,1,0,{mode:'royale',cols:129,rows:89,zone:true,roundTime:600,target:1,lobby:15,drop:true,learn:false}):new Engine(roster,q.kind==="dungeon"?3:1,0,{mode:"explore",learn:false,trip:{tier:0,quest}});
  const t=Tale.attach(e,quest,0,{},past),s=e.state,log=[],emit=e.emit;t.auto=true;if(lean!=='r')t.lean=+lean;let time=0,bad='',ev={},last='',lines=0,steps=[];
  if(drop)t.early=true;
  e.emit=function(type,...a){ev[type]=(ev[type]||0)+1;if(['vetrai','hutmot','haboss','baodong','vamat','co'].includes(type))log.push((time|0)+'s '+type+(a[2]?' '+a[2]:''));return emit.call(this,type,...a)};
  const w0=Date.now();let same='',since=0;
  while(s.phase!=='end'&&time<1700&&!bad){
    try{e.step(1/30,[])}catch(x){bad=x.stack.split('\n').slice(0,5).join(' | ');break}
    if(!t.held)time+=1/30;
    const g=t.v.goal.replace(/\d+/g,'#');if(g!==last){last=g;steps.push((time|0)+'s '+t.v.goal)}
    if(t.v.line&&t.v.line.n>lines){lines=t.v.line.n;if(verbose==='vv')steps.push('      '+Tale.WHO[t.v.line.who].name+': '+t.v.line.text)}
    if(t.v.bark&&t.v.bark.n>lines){lines=t.v.bark.n;if(verbose==='vv')steps.push('      ('+Tale.WHO[t.v.bark.who].name+': '+t.v.bark.text+')')}
    const pos=t.v.goal;if(pos!==same){same=pos;since=time}else if(time-since>100&&process.env.STUCK){const d=e.dungeon;console.log('KẸT',time|0,t.v.goal,'marks',JSON.stringify(t.v.marks.map(m=>[(m.x/64).toFixed(1),(m.y/64).toFixed(1)])),s.players.slice(0,+size).map(p=>[p.tankId,(p.x/64).toFixed(2),(p.y/64).toFixed(2),p.alive,p.down,p.air||'',p.hop?'hop':'']+''),'quái',d?d.mobs.map(m=>[m.kind,(m.p.x/64).toFixed(1),(m.p.y/64).toFixed(1),m.calm,m.hot,m.up]+'').join(' ; '):'',JSON.stringify(s.dg&&s.dg.stairs));process.exit()}
    const d=e.dungeon;if(d)for(const m of d.mobs)if(!Number.isFinite(m.p.x+m.p.y+m.p.a)){bad='NaN '+m.kind}
  }
  const dg=s.dg;
  console.log(quest,'chọn',lean,party.slice(0,4).join('+'),dg?dg.result||'CHƯA XONG':'hạng '+(s.winner>=0?s.players[s.winner].name:'?'),time.toFixed(0)+'s','cờ '+(dg?dg.flags:'-'),'kết='+t.v.way+(t.v.shard?' +mảnh':'')+(t.v.extra.length?' +'+t.v.extra.map(x=>x.text):''),(Date.now()-w0)+'ms',bad||'',dg&&dg.result?'':'| kẹt ở: '+t.v.goal);
  if(verbose){console.log('   '+steps.join('\n   '));console.log('   '+log.join(' · '))}
}
