// Every kind of room on one floor of the dungeon, lit, a picture each, run from dist/.
//   NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-props/scripts/dungeon-rooms.cjs <out dir> <floor 1..3> 3,5,8,13,21,34 [n0,n2,shop,mau…]
// The six seeds together hold every room there is. ROOT=<folder> takes another copy of the game: the same rooms before and after.
const path=require('path'),fs=require('fs'),{chromium}=require('playwright'),root=process.env.ROOT||path.join(__dirname,'../../../..'),[out,floor,seeds='3',want='']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const html=fs.readFileSync(root+'/dist/index.html','utf8'),files=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(f=>!/app|peerjs|network/.test(f));
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:700}}),bad=[];p.on('pageerror',e=>bad.push((e.stack||e.message).slice(0,400)));
 await p.goto("about:blank");await p.evaluate(()=>{window.__seed=q=>{let t=q;Math.random=()=>{t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296}};__seed(4242)});
 await p.setContent('<canvas width="960" height="576"></canvas>');for(const f of files)await p.addScriptTag({path:path.join(root,'dist',f)});
 await p.waitForFunction(()=>{const c=SpriteSheets.manifest.characters;return Object.values(c).every(v=>Object.values(v).every(q=>!q?.file||SpriteSheets.ready(q.file)))});
 const done=new Set();
 for(const seed of seeds.split(',')){const r=await p.evaluate(([seed,floor,want,done])=>{__seed(+seed*977);const T=64,e=new Engine(['red','hunter','engineer','knight'].map((tankId,k)=>({name:'P'+k,bot:true,tankId,team:'hero',color:k%4})),1,0,{mode:'explore',learn:false}),s=e.state;for(let k=1;k<floor;k++)e.newRound();for(let k=0;k<200;k++){for(const h of s.players)h.invuln=1;e.step(1/60,[])}
   const el=document.createElement('canvas');el.width=s.worldW;el.height=s.worldH;const A=new Arena(el,()=>{});A.s=s;A.me=0;A.tracks=s.players.map(q=>({x:q.x,y:q.y,dist:0,kick:0}));A.reduced=true;try{A.draw(s,0,1/60,1)}catch(err){}
   A.ctx.setTransform(1,0,0,1,0,0);A.ctx.clearRect(0,0,el.width,el.height);el.width=s.worldW;el.height=s.worldH;A.camX=A.camY=0;A.zoom=1;A.W=el.width;A.H=el.height;A.bake(s);A.blitGround(A.ctx,0,0,s.worldW,s.worldH,0);
   const notes=[];const t=(n,f)=>{try{f()}catch(err){notes.push(n+': '+err.message)}};t('ground',()=>A.dungeonGround(s,0,0,()=>true));t('torch',()=>A.drawTorches(0,()=>true));t('actors',()=>A.dungeonActors(s,0,0,0,()=>true));
   const out=[];for(const r of s.plan.rooms){const kind=r.k==='event'?s.plan.ev:r.k,name=r.d>=0?'n'+r.d:kind;if(done.includes(name)||want&&!want.split(',').includes(name))continue;done.push(name);const x0=r.x0*T-20,y0=r.y0*T-70,w=Math.min(s.worldW-x0,(r.x1-r.x0+1)*T+40),h=Math.min(s.worldH-y0,(r.y1-r.y0+1)*T+90),k=1.25,sm=document.createElement('canvas');sm.width=w*k;sm.height=h*k;const c=sm.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(el,x0,y0,w,h,0,0,sm.width,sm.height);out.push([name,sm.toDataURL('image/png')])}
   return[out,notes,s.plan.rooms.map(r=>r.k+(r.d>=0?r.d:'')).join(' ')]},[seed,+floor,want,[...done]]);
  for(const[n,u]of r[0]){done.add(n);fs.writeFileSync(path.join(out,'t'+floor+'_'+n+'.png'),Buffer.from(u.split(',')[1],'base64'))}console.log(seed,r[1].join('; '),r[2]);}
 if(bad.length)console.log('ERR',[...new Set(bad)].slice(0,6).join('\n'));await b.close()})();
