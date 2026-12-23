// The island in five parties of four, played by bots: node .claude/skills/tank-rush-guild/scripts/island-bots.cjs <first answer 0, second 1, any r> <runs> [seed] [v]
const R=require('path').join(__dirname,'../../../../dist')+'/';
for(const f of ['engine','bosses','talents','journey','dungeon','land','quests','hunt','places','squads','trek','tale','tales','tales-light','hunts'])require(R+f+'.js');
const [lean='r',runs='4',seed='0',v]=process.argv.slice(2),H=['red','hunter','engineer','blade','puppeteer','knight','chakram'];
for(let n=0;n<+runs;n++){let t0=(n+1+ +seed)*7919+(lean==='1'?999:0);Math.random=()=>{t0+=0x6D2B79F5;let r=Math.imul(t0^t0>>>15,1|t0);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296};
const e=new Engine(Array.from({length:20},(_,k)=>({name:'Bot '+k,bot:true,tankId:H[(n*3+k*2)%7],color:k%8,team:k<4?'hoi':'d'+Math.floor(k/4)})),1,0,{mode:'royale',cols:129,rows:89,zone:true,roundTime:600,target:1,lobby:6,drop:true,learn:false});
const t=Tale.attach(e,'dao'),s=e.state,log=[];t.auto=true;t.early=true;if(lean!=='r')t.lean=+lean;let time=0,last='',seen=0,bad='',spread=[],falls=0,backs=0,prev=s.players.map(()=>true),teamsLog='',first=0,meDown=0,lonely=0,ticks=0;
const w0=Date.now();
while(s.phase!=='end'&&time<900&&!bad){try{e.step(1/30,[])}catch(x){bad=x.stack.split('\n').slice(0,4).join(' | ')}
if(!t.held)time+=1/30;const g=t.v.goal;if(g!==last){last=g;if(v)log.push((time|0)+'s '+g)}
const l=t.v.bark&&t.v.bark.n>seen?t.v.bark:t.v.ask&&t.v.ask.n>seen?t.v.ask:null;if(l){seen=l.n;if(v)log.push('     '+l.who+': '+l.text)}
if(s.phase!=='lobby')s.players.forEach((p,i)=>{if(prev[i]&&!p.alive){falls++;first||=time}if(!prev[i]&&p.alive)backs++;prev[i]=p.alive;if(!Number.isFinite(p.x+p.y))bad='NaN '+i});
const P=e.party;if(P&&s.phase==='play'){const c=P.names.map(x=>P.of(x).filter(p=>p.alive).length).join('');if(c!==teamsLog){teamsLog=c;if(v)log.push('     '+(time|0)+'s đội '+c+' pháo '+P.names.map(x=>P.flares[x]).join(''))}
if(((time*30)|0)%30===0){for(const x of P.names){const a=P.of(x).filter(p=>p.alive&&!p.air),L=P.lead(x);if(!L||L.air)continue;for(const p of a)if(p!==L){ticks++;const d=Math.hypot(p.x-L.x,p.y-L.y);spread.push(d);if(d>1000)lonely++}}}
if(!s.players[0].alive)meDown+=1/30}}
spread.sort((a,b)=>a-b);const pl=e.party.place('hoi'),r=Tale.dao(s,pl);
console.log('lean',lean,'ván',n+ +seed,s.phase,(time|0)+'s','hạng đội mình',pl,'đậu',r.pass,'thắng',r.won,'kết',t.v.way||'-','| gục',falls,'về lại',backs,'gục đầu',first|0,'| xa trưởng nhóm giữa/90%',spread[spread.length>>1]|0,spread[spread.length*.9|0]|0,'lạc',(100*lonely/ticks).toFixed(0)+'%',(Date.now()-w0)+'ms',bad,s.zone?'vòng '+s.zone.stage:'');
if(v)console.log('   '+log.join('\n   '));}
