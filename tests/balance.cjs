// Bot-vs-bot balance: each hero against Nam (red) on the Bắn Nhanh map, in health/armor mode
// (48 s rounds) and heart mode. Prints rounds won by the hero / by Nam and their ratio.
// These are bots playing bots, not people: results swing about +-0.2 at N=16.
//   node tests/balance.cjs [hero,hero...] [4p]       env N = matches per mode (default 12)
//   node tests/balance.cjs knight '' "Engine.CLEAVE.damage=12"   try a change without editing
'use strict';
require(require('path').join(__dirname,'..','dist/engine.js'));
if(process.argv[4])eval(process.argv[4]);
function run(H,hearts,N,duel){
 const wins={};let dmgH=0,dmgG=0;
 for(let m=0;m<N;m++){
  const ids=duel?(m%2?[H,'red']:['red',H]):(m%2?[H,'red',H,'green']:['red',H,'green',H]);
  const opts={mode:'quick',cols:15,rows:9,zone:false,speedMul:1.16,roundTime:hearts?0:48};if(hearts)opts.hearts=3;
  const e=new Engine(ids.map((t,i)=>({name:'B'+i,bot:true,tankId:t})),5,0,opts);
  const orig=e.damage.bind(e);
  e.damage=(i,att,amt,o)=>{const q=e.state.players[i];const b=q.hp+q.armor;const r=orig(i,att,amt,o);if(r&&att>=0&&att!==i){const d=b-(q.hp+q.armor);if(e.state.players[att].tankId===H)dmgH+=d;else dmgG+=d;}return r;};
  for(let f=0;f<60*300&&e.state.phase!=='end';f++){const ph=e.state.phase;e.step(1/60);if(ph==='play'&&e.state.phase!=='play'&&e.state.winner>=0){const t=e.state.players[e.state.winner].tankId;wins[t===H?'h':'g']=(wins[t===H?'h':'g']||0)+1;}}
 }
 const n=duel?1:2;return {h:(wins.h||0)/n,g:(wins.g||0)/n,dmgH:dmgH/n|0,dmgG:dmgG/n|0};
}
const N=+process.env.N||12, duel=process.argv[3]!=='4p';
for(const H of (process.argv[2]||Object.keys(Engine.SKILLS).filter(h=>h!=='red').join(',')).split(',')){
 const a=run(H,false,N,duel), b=run(H,true,N,duel);
 console.log(H.padEnd(10),duel?'1v1':'4p ','máu',(a.h/a.g).toFixed(2),`(${a.h}:${a.g}, dmg ${a.dmgH}/${a.dmgG})`,' tim',(b.h/b.g).toFixed(2),`(${b.h}:${b.g})`);
}
