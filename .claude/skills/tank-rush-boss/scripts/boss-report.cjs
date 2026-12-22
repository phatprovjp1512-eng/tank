// Bosses of Hầm Ngục against bots, one duel at a time.
//   node .claude/skills/tank-rush-boss/scripts/boss-report.cjs [duels per row] [--boss nghe] [--size 2] [--tier 3] [--heroes]
// Heroes get as many random talents as a run usually has at that floor. Prints for every boss: how
// often the party wins, seconds, seconds in each stage, how often its stance broke, how often the
// party answered its own question, blows each hero took. Bots do not plan for a boss's weakness,
// so a careful person breaks it more often than these numbers say.
require('../../../../dist/engine.js');require('../../../../dist/dungeon.js');
const args=process.argv.slice(2),value=n=>{const i=args.indexOf('--'+n);return i<0?'':args[i+1]},flag=n=>args.includes('--'+n);
const D=globalThis.Dungeon,B=globalThis.DungeonBosses,P=globalThis.DungeonTalents,T=64,HEROES=['red','hunter','engineer','blade','puppeteer','knight','chakram'];
const n=Number(args.find(a=>/^\d+$/.test(a)))||12,only=value('boss'),tier=Number(value('tier'))||0,sizes=value('size')?[Number(value('size'))]:[1,2,4];
const shuffle=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]];}return l;};
function duel(kind,floor,ids){
  const e=new Engine(ids.map((tankId,k)=>({name:'Bot '+k,bot:true,tankId,color:k,team:'hero'})),3,0,{mode:'explore',learn:false,trip:{tier,bosses:Object.assign(['','',''],{[floor]:kind})}}),s=e.state,d=e.dungeon;
  const go=()=>{while(s.phase!=='play')e.step(1/30);};go();for(let k=0;k<floor;k++){e.newRound();go();}
  s.dg.flags=0;
  d.heroes.forEach((p,i)=>{for(let k=0;k<4+floor*5;k++){d.offer(p,i);if(p.pick)d.take(p,i,p.pick.split(',')[Math.floor(Math.random()*3)]||p.pick.split(',')[0]);}p.pick='';d.hero[i].owed=0;d.refit(p,i);p.hp=p.maxHp;p.armor=p.maxArmor;});
  const r=d.rooms.find(q=>q.k==='boss');d.heroes.forEach((p,i)=>{p.x=(r.x0+r.x1+1)/2*T+(i-1)*50;p.y=(r.y0+r.y1+1)/2*T+210;d.hero[i].prev=null;});
  const stages=[0,0,0];let t=0,hits=0,m=null,breaks=0,smart=0;
  const damage=e.damage;e.damage=function(i,by,a,o){const q=damage.call(this,i,by,a,o);if(q&&i<ids.length&&!o?.dot)hits++;return q;};
  while(t<240&&s.phase==='play'){
    e.step(1/30,[]);m=d.mobs.find(q=>q.kind===kind)||m;
    if(m?.met&&!m.guarded||t){t+=1/30;if(m)stages[m.stage-1]+=1/30;}
    if(m){breaks=m.breaks;smart=m.smart;}
    if(m&&!m.p.alive||s.dg.boss<0&&t>3)break;
  }
  return {won:!!m&&!m.p.alive,t,stages,breaks,smart,hits:hits/ids.length,falls:d.stats.reduce((a,q)=>a+q.falls,0),left:m?m.p.hp/m.p.maxHp:1};
}
const mean=(l,f)=>l.length?l.reduce((a,b)=>a+f(b),0)/l.length:0;
function row(name,kind,floor,pick){
  const all=Array.from({length:n},(_,k)=>duel(kind,floor,pick(k))),won=all.filter(r=>r.won);
  console.log(name.padEnd(26),'thắng',String(Math.round(won.length/n*100)).padStart(3)+'%','| giây',mean(won,r=>r.t).toFixed(0).padStart(3),'('+[0,1,2].map(k=>mean(won,r=>r.stages[k]).toFixed(0)).join('/')+')','| vỡ Thế',mean(all,r=>r.breaks).toFixed(1),'đúng bài',mean(all,r=>r.smart).toFixed(1),'| trúng đòn/người',mean(all,r=>r.hits).toFixed(1),'gục',mean(all,r=>r.falls).toFixed(1));
}
for(const [floor,list] of B.FLOORS.entries())for(const kind of list)if(!only||only===kind){
  if(flag('heroes'))for(const h of HEROES)row(D.MOBS[kind].name+' · '+h,kind,floor,()=>[h]);
  else for(const size of sizes)row(D.MOBS[kind].name+' × '+size,kind,floor,()=>shuffle(HEROES).slice(0,size));
}
