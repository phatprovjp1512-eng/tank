// Pictures of the guild and its trips in the one-file game, through the real buttons.
//   node bundle.cjs releases/Tank-Rush.html && node .claude/skills/tank-rush-guild/scripts/trip-shots.cjs <out> [--phone] [--tall] [--bare] scene...
//   --bare: only the place itself, twice as large, without panels, words and names: a picture for a page to read
//   scenes: pick hall board board2 ties detail:id portal:id trip:id:open,ask,20,45,end (seconds of bot play)
//   @name: everybody to that named point of the map (places.js, flight.js: b.point), so that the bots go on from there
//   ^words: everybody to the place whose button says these words; the other places are closed until the script opens them
//   +cua: everybody just inside the gate of the boss's arena; +khoa: the same, and the gate shuts
//   %j: press that key (J: the notebook), take the picture, close it again
//   *6x1.5: six pictures, a second and a half apart, while the bots play on in real time (chases, alarms, things that move)
//   ~words: stop when somebody says these words or the line on top reads so; ~=namim2: when that picture fills the screen. SAGA='{"dao":{"part":1,"bag":{}}}':
//   a job in several parts begins at that part (counted from 0) with what is in the bag. ANSWER=k: bots answer k.
//   PARTY=6: so many go along. WAYS='{"phu":"dot"}': jobs done before and how they ended (the notebook of ties, the red threads)
//   SCALE=2: twice as many pixels, for a picture somebody else will look at
const path=require('path'),fs=require('fs'),{chromium}=require('playwright');
const S=path.join(__dirname,'../../../../releases/Tank-Rush.html'),args=process.argv.slice(2),phone=args.includes('--phone'),tall=args.includes('--tall'),bare=args.includes('--bare'),[out,...scenes]=args.filter(a=>!a.startsWith('--'));
fs.mkdirSync(out,{recursive:true});const tag=phone?'-phone':tall?'-tall':'';
(async()=>{const b=await chromium.launch(),bad=[];
 const one=async spec=>{const [kind,quest='',list='']=spec.split(':');
  const ctx=await b.newContext(phone?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}:tall?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:860},deviceScaleFactor:bare?2:+process.env.SCALE||1}),p=await ctx.newPage();
  p.on('pageerror',e=>bad.push(spec+': '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))bad.push(spec+': '+m.text())});
  const ways=process.env.WAYS?JSON.parse(process.env.WAYS):{},shards=(process.env.SHARDS||'').split(',').filter(Boolean);
  await p.addInitScript(([q,ways,shards,read,saga])=>{let t=4242;Math.random=()=>{t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296};
   if(localStorage.getItem('rush-san'))return;const d=new Date(),day=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();localStorage.setItem('rush-san',JSON.stringify({quest:q,hunts:{},guild:{mo:'bo',day:window.Quests?Quests.stamp():day,read,done:[],shards,ways,all:false,saga}}))},[/trip|portal/.test(kind)?quest:process.env.QUEST||'',ways,shards,/board2|detail|ties/.test(kind),JSON.parse(process.env.SAGA||'{}')]);
  await p.goto('file://'+S);await p.waitForFunction(()=>window.Engine&&window.Tale&&window.TaleUI,null,{timeout:8000});
  // (fast play leaves everybody unhurt, which blinks: not in a picture)
  const snap=async n=>{await p.evaluate(()=>window.__e?.state.players.forEach(q=>{q.invuln=0}));await p.waitForTimeout(40);return shoot(n)},shoot=async n=>{const file=path.join(out,[kind,quest,n].filter(Boolean).join('_')+tag+(bare?'-bare':'')+'.png');if(!bare)return p.screenshot({path:file});
   const r=await p.evaluate(()=>{const area=c=>{const r=c.getBoundingClientRect();return r.width*r.height},c=[...document.querySelectorAll('canvas')].sort((a,b)=>area(b)-area(a))[0];
    for(const e of document.body.querySelectorAll('*'))if(!e.contains(c)&&!c.contains(e))e.style.visibility='hidden';const r=c.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}});
   await p.waitForTimeout(80);await p.screenshot({path:file,clip:r});
   await p.evaluate(()=>{for(const e of document.body.querySelectorAll('*'))e.style.visibility=''})};
  await p.waitForTimeout(300);
  await p.evaluate(()=>{const step=Engine.prototype.step;window.__step=step;Engine.prototype.step=function(...a){window.__e=this;return step.apply(this,a)}});
  if(bare)await p.evaluate(()=>{const A=Arena.prototype,none=()=>{};for(const k of ['dungeonHud','areaBanner','outlined','edgeArrows','mapTitle','drawTacticalMap','dungeonMark'])if(A[k])A[k]=none;
   const tank=A.tank;A.tank=function(p,...a){const m=this.mode,y=this.inYard;this.mode='camp';this.inYard=()=>false;try{return tank.call(this,p,...a)}finally{this.mode=m;this.inYard=y}};   // at home nobody has a health bar
   const draw=A.draw;A.draw=function(s,...a){this.labels.length=0;if(s.tale){const q=s.tale.spots;s.tale.spots=[];try{return draw.call(this,s,...a)}finally{s.tale.spots=q}}return draw.call(this,s,...a)}});
  await p.click('#inn');await p.waitForTimeout(700);
  if(kind==='pick'){await snap();return ctx.close()}
  const goto=async id=>{await p.evaluate(()=>document.getElementById('menu').click());await p.click('[data-spot="'+id+'"]')};
  for(let k=0;k<9&&!(await p.evaluate(()=>/Nam Súng/.test(document.getElementById('pick').textContent)&&!!document.querySelector('#pick [data-go=chon]')));k++){await p.keyboard.press('ArrowRight');await p.waitForTimeout(60)}
  await p.click('#pick [data-go=chon]');await p.waitForTimeout(1300);
  if(kind==='hall'){await p.evaluate(([x,y])=>{if(!x)return;const q=__e.state.players[0];q.x=x;q.y=y},(quest||'0x0').split('x').map(Number));await p.waitForTimeout(500);await snap(process.env.QUEST);return ctx.close()}
  if(/^board|detail|ties/.test(kind)){await goto('bang');await p.waitForTimeout(kind==='board'?2600:700);if(kind==='board2'){const el=await p.$('.job-card');await el.hover();await p.waitForTimeout(200)}if(kind==='ties')await p.evaluate(()=>{const d=document.querySelector('.ties');d.open=true;d.scrollIntoView({block:'start'})});if(kind==='detail'){await p.evaluate(()=>{const c=document.getElementById('all-jobs');if(!c.checked)c.click()});await p.waitForTimeout(300);await p.click('[data-job="'+quest+'"]');await p.waitForTimeout(2200)}await snap();return ctx.close()}
  await goto('cua');await p.waitForTimeout(900);
  for(let k=1;k<+process.env.PARTY;k++){await p.click('[data-mate]:not(.on)');await p.waitForTimeout(40)}
  if(kind==='portal'){await snap();return ctx.close()}
  if(await p.$('#call-mates')){await p.click('#call-mates');await p.waitForSelector('#go-trip',{timeout:5000})}await p.click('#go-trip');
  if(list.includes('warp')){await p.waitForTimeout(420);await snap('warp')}
  await p.waitForFunction(()=>window.__e?.tale,null,{timeout:6000});
  let at=0,live;
  for(const n of list.split(',').filter(n=>n!=='warp')){
   if(n[0]==='%'){const key=n.slice(1);if(phone||tall)await p.evaluate(()=>document.getElementById('book').click());else await p.keyboard.press(key);await p.waitForTimeout(500);await shoot('phim-'+key);await p.keyboard.press('Escape');await p.waitForTimeout(300);continue}
   if(n[0]==='*'){const [many,gap]=n.slice(1).split('x').map(Number);await p.evaluate(()=>{__e.state.players[0].bot=true;__e.tale.auto=true});for(let k=0;k<many;k++){await p.waitForTimeout(gap*1000);await shoot('live'+String.fromCharCode(97+(live=(live??-1)+1)))}await p.evaluate(()=>{__e.state.players[0].bot=false;__e.tale.auto=false});continue}
   const stop=await p.evaluate(([n,at,lean])=>{
    const e=__e,s=e.state,t=e.tale,me=s.players[0];if(!t)return 'no tale';let time=at,guard=0;const asks=window.__asks??=0;
    me.bot=true;t.auto=true;if(lean!==null)t.lean=lean;const heard=()=>[t.v.line?.text,t.v.ask?.text,t.v.bark?.text,t.v.goal].some(q=>q&&q.includes(n.slice(1)))||n[1]==='='&&t.v.scare===n.slice(2);
    if(n==='card'){me.bot=false;t.auto=false;return 'card'}
    if(n[0]==='^'){for(const q of t.v.spots)q.off=!q.act.includes(n.slice(1));const q=t.v.spots.find(o=>!o.off);if(q)for(const p of s.players)if(p.team==='hero'){p.x=q.x-10;p.y=q.y;p.dash=null}return time}
    if(n[0]==='@'){const q=e.dungeon?.pt?.[n.slice(1)];if(q)for(const p of s.players)if(p.team==='hero'){p.x=q.x-20;p.y=q.y;p.dash=null}return time}   // everybody to a named point of the map
    if(n[0]==='+'){const d=e.dungeon,r=d?.ring;if(!r)return 'no arena';const a=Math.atan2(r.at.y-r.door.y,r.at.x-r.door.x),flat=Math.abs(Math.cos(a))>.7?0:1;s.players.filter(p=>p.team==='hero').forEach((p,k)=>{p.x=r.door.x+(flat?(k-1)*56:Math.sign(Math.cos(a))*(120+k*36));p.y=r.door.y+(flat?Math.sign(Math.sin(a))*(110+k*10):(k-1)*52);p.dash=null});me.bot=false;t.auto=false;if(n==='+khoa'&&!r.on)d.lock();return time}   // the arena (hunt.js)
    const until=n[0]==='~'?()=>heard():n==='open'?()=>t.v.line:n==='ask'?()=>t.v.ask&&t.v.ask.n>window.__asks:n==='bark'?()=>t.v.bark:n==='spot'?()=>t.v.spots.length&&s.phase==='play'&&!t.held:n==='end'?()=>s.phase==='end':n==='gate'?()=>s.dg?.stairs:()=>time>=+n;
    while(!until()&&guard++<60*600&&s.phase!=='end'&&!t.v.onto){__step.call(e,1/60,[]);if(!t.held)time+=1/60}
    if(t.v.ask)window.__asks=t.v.ask.n;
    if(n==='spot'){const q=t.v.spots[0];me.x=q.x;me.y=q.y+20;for(let k=0;k<3;k++)__step.call(e,1/60,[])}
    if(s.phase!=='end'){me.bot=false;t.auto=false;for(const q of s.players)if(q.team==='hero')q.invuln=Math.max(q.invuln||0,1.5)}
    return time;
   },[n,at,process.env.ANSWER?+process.env.ANSWER:null]).catch(e=>{bad.push(spec+' '+n+': '+e.message.split('\n').slice(0,4).join(' '));return at});
   if(typeof stop==='number')at=stop;
   await p.waitForTimeout(n==='card'?700:n[0]==='+'?1500:n==='open'||n==='ask'?1700:n==='end'?4600:500);if(!/^[@^]/.test(n))await snap(n.replace(/[~ …?!.“”]+/g,'-').slice(0,30)+(typeof stop==='number'&&!+n?'-'+Math.round(at)+'s':''));
  }
  await ctx.close()};
 const q=[...scenes];await Promise.all([0,1,2,3].map(async()=>{while(q.length){const n=q.shift();try{await one(n)}catch(e){bad.push(n+': '+e.message.split('\n').slice(0,3).join(' '))}}}));
 await b.close();console.log(bad.length?[...new Set(bad)].join('\n'):'no errors')})();
