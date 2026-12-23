// Hầm Ngục played by the computer, without a picture: does every floor finish, how long does it
// take, how often does a party get through, which monster kills, which hero is weak.
//
//   node tests/dungeon-run.cjs [runs per party] [--party red,blade] [--size 2] [--tier 0-8] [--heroes] [--floors n] [--verbose]
//
// Without --party it plays random parties of one to four, or of --size. --heroes plays every hero alone and in
// a pair. The players are the engine's own bots (Dungeon#ally): they aim like the other bots and
// dodge a little worse than a careful person, so read the numbers as a comparison, not as what a
// person will get. Exits with 1 when a run got stuck or an error was thrown.
require('../dist/engine.js');require('../dist/dungeon.js');
const args=process.argv.slice(2),flag=n=>args.includes('--'+n),value=n=>{const i=args.indexOf('--'+n);return i<0?'':args[i+1]};
const runs=Number(args.find(a=>/^\d+$/.test(a)))||12,floors=Number(value('floors'))||3,tier=Number(value('tier'))||0,verbose=flag('verbose');
const HEROES=['red','hunter','engineer','blade','puppeteer','knight','chakram'];
const LIMIT=60*30;   // seconds of game time before a run counts as stuck
const MAX_ROOM=240;  // and before one room does
function play(party){
  const e=new Engine(party.map((tankId,k)=>({name:'Bot '+k,bot:true,tankId,color:k,team:'hero'})),floors,0,{mode:'explore',learn:false,trip:{tier}});
  const s=e.state,out={party,rooms:0,floors:[],killer:{},flags:0,stuck:'',times:{},most:{mobs:0,foes:0,marks:0}};
  let time=0,kind='',room=-1,since=0,floor=1,start=0,flags=s.dg.flags;
  const damage=e.damage;
  e.damage=function(i,by,amount,opts){
    const p=s.players[i],before=p.hp+p.armor,was=p.alive,r=damage.call(this,i,by,amount,opts);
    if(i<party.length&&was){const from=by>=0?s.players[by].kind||'hero':'hầm';out.killer[from]=(out.killer[from]||0)+before-p.hp-p.armor;}
    return r;
  };
  while(s.phase!=='end'&&time<LIMIT){
    e.step(1/30,[]);time+=1/30;
    if(s.round!==floor){out.floors.push(time-start);start=time;floor=s.round;}
    const now=e.dungeon.fight?e.dungeon.fight.n:-1;
    if(now!==room){if(room>=0)(out.times[kind]=out.times[kind]||[]).push(time-since);room=now;since=time;if(now>=0){out.rooms++;kind=(e.dungeon.fight.k==='boss'||e.dungeon.fight.k==='elite'?s.round+':':'')+e.dungeon.fight.k;}}
    else if(time-since>MAX_ROOM){out.stuck='tầng '+s.round+' phòng '+(now<0?'(ngoài trận)':e.dungeon.fight.k)+' còn '+e.dungeon.mobs.map(m=>m.kind+'@'+(m.p.x|0)+','+(m.p.y|0)+' hp'+m.p.hp);break;}
    if(s.dg.flags<flags)out.flags++;flags=s.dg.flags;
    out.most.mobs=Math.max(out.most.mobs,e.dungeon.mobs.length);out.most.foes=Math.max(out.most.foes,s.bullets.length);out.most.marks=Math.max(out.most.marks,s.marks.length);
    for(const m of e.dungeon.mobs)if(!Number.isFinite(m.p.x)||!Number.isFinite(m.p.a)){out.stuck='quái '+m.kind+' ra ngoài số';break}
  }
  if(time>=LIMIT&&!out.stuck)out.stuck='quá '+LIMIT+' giây';
  Object.assign(out,{time,result:s.dg.result,floor:s.round,perks:s.players.slice(0,party.length).map(p=>p.perks),stats:s.dg.stats,coins:s.dg.coins});
  return out;
}
let bad=0;
const mean=list=>list.length?list.reduce((a,b)=>a+b,0)/list.length:0;
function batch(name,party,n){
  const all=[];
  for(let k=0;k<n;k++){
    const r=play(typeof party==='function'?party():party);all.push(r);
    if(r.stuck){bad++;console.log('KẸT',r.party.join('+'),r.stuck);}
    if(verbose)console.log(r.result||'?','tầng',r.floor,(r.time/60).toFixed(1)+' phút',r.party.join('+'),JSON.stringify(r.most));
  }
  const won=all.filter(r=>r.result==='thang'),at=f=>all.filter(r=>r.floor>f||r.result==='thang').length;
  const times={};for(const r of all)for(const k in r.times)(times[k]=times[k]||[]).push(...r.times[k]);
  const killer={};for(const r of all)for(const k in r.killer)killer[k]=(killer[k]||0)+r.killer[k]/n;
  const floorsTime=[0,1,2].map(f=>mean(all.map(r=>r.floors[f]??(r.result==='thang'&&f===floors-1?r.time-r.floors.reduce((a,b)=>a+b,0):undefined)).filter(Number.isFinite)));
  console.log(name.padEnd(22),'qua tầng 1/2/3:',[1,2,3].map(f=>Math.round(at(f)/n*100)+'%').join(' '),'| phút mỗi tầng',floorsTime.map(t=>(t/60).toFixed(1)).join(' '),
    '| đau vì',Object.entries(killer).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>k+' '+Math.round(v)).join(', '),'| gục mỗi lượt',mean(all.map(r=>(r.stats||[]).reduce((t,q)=>t+q[3],0))).toFixed(1),'cứu',mean(all.map(r=>(r.stats||[]).reduce((t,q)=>t+q[2],0))).toFixed(1),'dùng cờ',mean(all.map(r=>r.flags)).toFixed(1),'| đông nhất',Math.max(...all.map(r=>r.most.mobs))+' quái',Math.max(...all.map(r=>r.most.foes))+' đạn','\n   giây mỗi phòng:',Object.entries(times).sort().map(([k,v])=>k+' '+Math.round(mean(v))).join(', '));
  return {name,won:won.length/n};
}
const party=value('party');
if(party)batch(party,party.split(','),runs);
else if(flag('heroes'))for(const h of HEROES){batch(h+' một mình',[h],runs);batch(h+' + red',[h,'red'],runs);}
else{
  const any=n=>()=>Array.from({length:n},()=>HEROES[Math.floor(Math.random()*HEROES.length)]);
  for(const n of value('size')?[Number(value('size'))]:[1,2,3,4])batch(n+' người',any(n),runs);
}
if(bad){console.error(bad+' lượt bị kẹt');process.exit(1)}
console.log('PASS dungeon runs');
