// Soak test: whole matches of every mode with every hero played by bots (rosters like the app's).
// Fails when a frame the host would send is refused by the guest's validFrame (the guest would
// freeze), when a value goes NaN, or when a player ends up inside a wall or outside the map.
//   node tests/audit.cjs [quick|explore|royale|brawl|team|test]   env N (matches per small mode), NR (royale)
'use strict';
const fs=require('fs'), vm=require('vm'), path=require('path');
const ROOT=path.join(__dirname,'..');
require(path.join(ROOT,'dist/engine.js'));require(path.join(ROOT,'dist/dungeon.js'));
const src=fs.readFileSync(path.join(ROOT,'dist/network.js'),'utf8').replace('window.Net = Net;','window.Net = Net; window.validFrame = validFrame; window.HEROES = HEROES;');
const win={}; vm.runInNewContext(src,{window:win,Dungeon:globalThis.Dungeon,crypto:require('crypto').webcrypto,queueMicrotask,setTimeout,clearTimeout,console,Date,Math,JSON,Array,Number,String,Uint8Array,Object});
const validFrame=win.validFrame;
if(typeof validFrame!=='function')throw new Error('could not reach validFrame in dist/network.js');
const roundNumbers=(_,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1000)/1000:v;
const HEROES=[...win.HEROES];  // every hero the network accepts
const MODES={
 royale:{mode:'royale',cols:129,rows:89,zone:true,roundTime:600,target:1,lobby:15,drop:true},
 explore:{mode:'explore',target:3},
 quick:{mode:'quick',cols:15,rows:9,zone:false,roundTime:0,speedMul:1.16,target:5,hearts:3,maxItems:2,itemEvery:[15,20],items:['shield','speed','triple','rapid','laser','heart']},
 brawl:{mode:'brawl',cols:25,rows:15,zone:true,roundTime:180,target:3},
 team:{mode:'team',cols:21,rows:11,zone:false,roundTime:240,goal:15,target:1},
 test:{mode:'test',cols:15,rows:9,zone:false,roundTime:0,target:99},
};
function blame(s,count){
 const out=[];
 for(const k of Object.keys(s)){const c={...s};delete c[k];if(k==='players'||k==='bullets'||k==='events'||k==='items'||k==='missiles'||k==='beams')c[k]=[];if(k==='players')continue;if(validFrame(c,count))out.push('top:'+k);}
 const fields=new Set();s.players.forEach(p=>Object.keys(p).forEach(f=>fields.add(f)));
 for(const f of fields){const c={...s,players:s.players.map(p=>{const q={...p};if(!['a','score','power','body','x','y'].includes(f))delete q[f];return q;})};if(validFrame(c,count))out.push('player:'+f+'='+JSON.stringify(s.players.map(p=>p[f])));}
 return out;
}
const inWall=(p,walls,r)=>walls.some(w=>p.x>w.x-r+3&&p.x<w.x+w.w+r-3&&p.y>w.y-r+3&&p.y<w.y+w.h+r-3&&
 Math.hypot(Math.max(w.x-p.x,0,p.x-w.x-w.w),Math.max(w.y-p.y,0,p.y-w.y-w.h))<r-3);
const issues={};const note=(k,msg)=>{issues[k]=issues[k]||{n:0,first:msg};issues[k].n++;};
function runMatch(modeId,roster,seconds,label){
 const opts={...MODES[modeId]};
 if(modeId==='quick'&&roster.length>4){opts.cols=21;opts.rows=13;opts.maxItems=3;}
 let players=roster.map((t,i)=>({name:'B'+i,bot:modeId!=='test'||i>0,color:i%12,tankId:t,team:modeId==='explore'?'hero':modeId==='team'?(i<4?'A':'B'):''}));
 if(modeId==='test')players.push({name:'D1',bot:true,color:1,tankId:'red',team:'dummy'},{name:'D2',bot:true,color:0,tankId:'green',team:'dummy'});
 roster=players.map(p=>p.tankId);
 const e=new Engine(players,opts.target,0,opts);
 const count=roster.length; let frames=0, bad=0, maxBul=0, maxEv=0, maxFull=0, stuckFor={};
 const t0=Date.now();
 for(let f=0;f<seconds*60&&e.state.phase!=='end';f++){
  try{ e.step(1/60, modeId==='test'?[{fire:f%90<30,a:(f/60)%6.28,skill:f%240===0,right:f%400<200,left:f%400>=200}]:undefined);}catch(err){note(label+' throw '+err.message,err.stack.split('\n').slice(0,3).join(' | '));return;}
  frames++;
  const s=e.state;
  maxBul=Math.max(maxBul,s.bullets.length);maxEv=Math.max(maxEv,s.events.length);
  if(f%3===0&&modeId!=='test'){
   const out=s.plan?Dungeon.pack(s):s, wire=JSON.parse(JSON.stringify(f%60===0?out:{...out,walls:undefined,plan:undefined},roundNumbers));
   if(s.plan&&!Dungeon.unpack(wire)){bad++;note(modeId+' unpack',label+' f'+f);}
   if(!validFrame(wire,count)){bad++;note(modeId+' validFrame '+blame(wire,count).join(','),label+' f'+f+' phase '+s.phase);}
   // A full frame (map included) must fit what a guest takes in one message.
   if(f%60===0){const size=JSON.stringify({type:'state',match:1,state:s.plan?Dungeon.pack(s):s},roundNumbers).length;maxFull=Math.max(maxFull,size);if(size>1048576)note(modeId+' full frame too big','size '+size);}
  }
  for(const [i,p] of s.players.entries()){
   if(![p.x,p.y,p.a,p.hp,p.armor].every(Number.isFinite))note(modeId+' nonfinite '+p.tankId,label+' f'+f+' '+JSON.stringify({x:p.x,y:p.y,a:p.a,hp:p.hp}));
   if(p.alive&&!p.air&&(s.phase==='play'||s.phase==='lobby')&&inWall(p,s.walls,p.team==='mob'?Math.min(17,p.r||17):Engine.RADIUS||17)){stuckFor[i]=(stuckFor[i]||0)+1;if(stuckFor[i]===30)note(modeId+' inside wall '+p.tankId,label+' f'+f+' at '+p.x.toFixed(1)+','+p.y.toFixed(1));}else stuckFor[i]=0;
   if(p.alive&&(p.x<0||p.y<0||p.x>(s.worldW||9999)||p.y>(s.worldH||9999)))note(modeId+' out of world '+p.tankId,label+' f'+f);
  }
 }
 return {frames,bad,maxBul,maxEv,maxFull,phase:e.state.phase,round:e.state.round,ms:Date.now()-t0};
}
// Every boss against the biggest party on the hardest level, where its health is largest: the guests of
// that party must be able to read every frame of the fight.
function runBoss(kind,floor,seconds){
 const names=[0,1,2,3].map(k=>({name:'B'+k,bot:true,tankId:HEROES[(k*2+floor)%HEROES.length],color:k,team:'hero'}));
 const e=new Engine(names,3,0,{mode:'explore',learn:false,trip:{tier:8,bosses:Object.assign(['','',''],{[floor]:kind})}}),s=e.state,d=e.dungeon;
 const go=()=>{while(s.phase!=='play')e.step(1/30);};go();for(let k=0;k<floor;k++){e.newRound();go();}
 const r=d.rooms.find(q=>q.k==='boss');d.heroes.forEach((p,i)=>{p.maxHp=p.hp=900;p.x=(r.x0+r.x1+1)*32+(i-1)*50;p.y=(r.y0+r.y1+1)*32+210;d.hero[i].prev=null;});
 let met=false;
 for(let f=0;f<seconds*30&&s.phase==='play';f++){
  e.step(1/30,[]);
  if(d.mobs.some(m=>m.kind===kind))met=true;else if(met)break;
  if(f%3)continue;
  const wire=JSON.parse(JSON.stringify({...Dungeon.pack(s),walls:undefined,plan:undefined},roundNumbers));
  if(!Dungeon.unpack(wire))note('boss '+kind+' unpack','f'+f);
  else if(!validFrame(wire,4))note('boss '+kind+' validFrame '+blame(wire,4).map(q=>q.slice(0,60)).join(','),'f'+f+' phase '+s.phase);
 }
 if(!met)note('boss '+kind+' never came','floor '+(floor+1));
}
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const only=process.argv[2];
const plan=[];
if(!only||only==='quick')for(let k=0;k<+(process.env.N||3);k++)plan.push(['quick',shuffle(HEROES).slice(0,4),240]);
if(!only||only==='quick')for(let k=0;k<2;k++)plan.push(['quick',shuffle([...HEROES,...HEROES]).slice(0,6),240]);
if(!only||only==='explore')for(let k=0;k<+(process.env.N||3);k++)plan.push(['explore',shuffle(HEROES).slice(0,1+k%4),600]);
// Hỗn Chiến: one of each hero but Vòng Đao, as in the app.
if(!only||only==='brawl')for(let k=0;k<+(process.env.N||3);k++)plan.push(['brawl',shuffle(HEROES.filter(h=>h!=='chakram')).slice(0,7),400]);
// Đấu Đội: two teams of 4, any hero (Vòng Đao too: a player may pick it).
if(!only||only==='team')for(let k=0;k<+(process.env.N||3);k++)plan.push(['team',[...shuffle(HEROES).slice(0,4),...shuffle(HEROES).slice(0,4)],420]);
// Chạy Bo: 20 on the big island, waiting yard and plane first, as in the app.
if(!only||only==='royale')for(let k=0;k<+(process.env.NR||1);k++)plan.push(['royale',shuffle([...HEROES,...HEROES,...HEROES]).slice(0,20),640]);
if(!only||only==='test')for(const h of HEROES)plan.push(['test',[h],60]);
for(const [m,r,sec] of plan){const label=m+':'+r.join('/');const res=runMatch(m,r,sec,label);if(process.env.VERBOSE)console.log(label.padEnd(70),JSON.stringify(res));}
const bosses=globalThis.DungeonBosses.FLOORS.flatMap((list,floor)=>list.map(kind=>[kind,floor]));
if(!only||only==='explore')for(const [kind,floor] of bosses)runBoss(kind,floor,90);
const found=Object.entries(issues);
if(found.length){console.log('\nISSUES');for(const [k,v] of found)console.log(v.n.toString().padStart(6),k,'::',v.first);process.exit(1);}
console.log('\nSoak test passed: '+plan.length+' matches, every frame valid for guests, nobody in a wall or off the map');
