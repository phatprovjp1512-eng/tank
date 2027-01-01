// A story in several chapters, played through by bots without a screen: what is said, how long, what goes along.
//   node .claude/skills/tank-rush-guild/scripts/story-bots.cjs <quest> <chapter 1-4 or all> [seed] [v]
// v: every goal and every line. SIZE=6: a party of six (four without it). ANSWER=k: take answer k everywhere. BAG='{"tinh":1}': start with that in the bag. PAST=pho:an: jobs done before.
const R=require('path').join(__dirname,'../../../../dist')+'/';
for(const f of ['engine','bosses','prep','journey','dungeon','land','quests','hunt','places','squads','trek','tale','saga','tales','tales-light','hunts','flight','explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates'])require(R+f+'.js');
const [id='dao',what='all',seed='1',v]=process.argv.slice(2),H=['red','hunter','engineer','blade','puppeteer','knight','chakram','green'];
let z=+seed*7919;Math.random=()=>{z+=0x6D2B79F5;let r=Math.imul(z^z>>>15,1|z);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296};
const past={ways:Object.fromEntries((process.env.PAST||'').split(',').filter(Boolean).map(o=>o.split(':'))),shards:[]};
let part=what==='all'?0:+what-1,bag=JSON.parse(process.env.BAG||'{}'),bad=0;
for(let page=0;page<12;page++){
  const q=Quests.at(id,part),drop=q.kind==='drop',N=+process.env.SIZE||4,ro=Array.from({length:N},(_,k)=>({name:'P'+k,bot:true,tankId:H[(k*3+ +seed)%8],team:drop?'hoi':'hero',color:k%4}));
  if(drop)for(let k=0;k<20-N;k++)ro.push({name:'B'+k,bot:true,tankId:H[k%8],team:'d'+(1+k%4),color:k%4});
  const e=new Engine(ro,1,0,drop?{mode:'royale',cols:129,rows:89,zone:true,roundTime:600,target:1,lobby:0,drop:true,story:id,learn:false}:{mode:'explore',trip:{quest:id,part,bag},learn:false,target:1});
  const t=Tale.attach(e,id,part,bag,past),s=e.state;t.early=drop;t.auto=true;if(process.env.ANSWER)t.lean=+process.env.ANSWER;
  let time=0,last='',seen=0,words=0;
  while(s.phase!=='end'&&!t.v.onto&&time<900){
    e.step(1/30,[]);time+=1/30;
    if(t.v.goal!==last){last=t.v.goal;if(v)console.log((time|0)+'s ▸ '+last)}
    const l=[t.v.line,t.v.ask,t.v.bark].filter(Boolean).sort((a,b)=>b.n-a.n)[0];if(l&&l.n>seen){seen=l.n;words+=l.text.split(/\s+/).length;if(v)console.log('     '+l.who+(l.pic?' ['+l.pic+']':'')+': '+l.text)}
  }
  // Bots read nothing: about a fifth of a second a word has to be added for somebody who does.
  console.log('phần '+(part+1)+' '+(q.part||'')+' | '+Math.round(time)+'s chơi, '+words+' chữ (khoảng '+Math.round(time+words/4)+'s với người đọc) | '+s.phase+' '+(s.dg?.result||'')+(t.v.onto?' → phần '+t.v.onto:' way '+(t.v.way||'-'))+' | manh mối '+(t.v.clues||0)+' | '+JSON.stringify(t.bag).replace(/"/g,''));
  if(!t.v.onto){if(time>=900){bad=1;console.log('KẸT ở: '+t.v.goal)}break}
  part=t.v.onto-1;bag=Saga.clean(t.bag);console.log('   túi: '+JSON.stringify(bag));if(what!=='all')break;
}
process.exit(bad);
