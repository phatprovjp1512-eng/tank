// Bots play whole hunts: does each finish, how long, how much happens, does anything break.
// HUNT=<folder made by build.sh> node run-bots.cjs vua 3 5   (quest, party size, how many hunts)
const R=(process.env.HUNT||'/tmp/hoi-tho-san')+'/dist/';
for(const f of ['engine','bosses','talents','journey','dungeon','land','hunt'])try{require(R+f+'.js')}catch(e){if(!/Cannot find/.test(e.message))throw e}
const [quest='vua',size='2',runs='4',verbose='']=process.argv.slice(2);
const H=['red','hunter','engineer','blade','puppeteer','knight','chakram'];
for(let n=0;n<+runs;n++){
  let t0=(n+1)*7919+quest.length*31+quest.charCodeAt(0);Math.random=()=>{t0+=0x6D2B79F5;let r=Math.imul(t0^t0>>>15,1|t0);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296};
  const party=Array.from({length:+size},(_,k)=>H[(n*3+k*2)%7]);
  const e=new Engine(party.map((tankId,k)=>({name:'Bot '+k,bot:true,tankId,color:k,team:'hero'})),1,0,{mode:'explore',learn:false,trip:{tier:0,quest}});
  const s=e.state,ev={},log=[],emit=e.emit;let time=0,bad='',quiet=0,maxQuiet=0,fight=0;
  e.emit=function(type,...a){ev[type]=(ev[type]||0)+1;if(['boss','bochay','sapbay','vetrai','haboss','dem','mathoi','lenlut'].includes(type))log.push((time|0)+type);return emit.call(this,type,...a)};
  const w0=Date.now();
  while(s.phase!=='end'&&time<1500&&!bad){
    try{e.step(1/30,[])}catch(x){bad=x.stack.split('\n').slice(0,4).join(' | ');break}
    time+=1/30;
    const d=e.dungeon,busy=d.mobs.some(m=>!m.calm);if(busy){fight+=1/30;quiet=0}else quiet+=1/30;maxQuiet=Math.max(maxQuiet,quiet);
    for(const m of d.mobs){if(!Number.isFinite(m.p.x+m.p.y+m.p.a))bad='NaN '+m.kind;const c=s.terrain[Math.floor(m.p.x/64)+Math.floor(m.p.y/64)*96];if(c==='v'&&!m.up)ev['trongda_'+m.kind]=(ev['trongda_'+m.kind]||0)+1}
  }
  const h=s.dg.hunt;
  console.log(quest,party.join('+'),s.dg.result||'CHƯA XONG',time.toFixed(0)+'s','đánh '+fight.toFixed(0)+'s','yên lâu nhất '+maxQuiet.toFixed(0)+'s','lẻ '+s.players.slice(0,+size).map(p=>(p.perks||[]).length),'cờ '+s.dg.flags,'nơi '+s.dg.cleared+'/'+s.plan.rooms.length,(Date.now()-w0)+'ms',bad);
  if(verbose){console.log('  ',log.join(' '));console.log('  ',JSON.stringify(ev))}
}
