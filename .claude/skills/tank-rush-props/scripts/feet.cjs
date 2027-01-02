// What each loose thing of a trip really covers, measured on its picture, round the point (0,0) where it stands:
//   x left right · y top bottom · foot left right (its lowest 22 pixels) · z the order it is drawn in
//   NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-props/scripts/feet.cjs <quest:part:seconds…>
// From `foot` and `y` comes its box in Dungeon.STANDS (dist/dungeon.js, dist/trek.js): [x, y, w, h].
const path=require('path'),fs=require('fs'),{chromium}=require('playwright'),root=process.env.ROOT||path.join(__dirname,'../../../..'),specs=process.argv.slice(2);
const html=fs.readFileSync(root+'/dist/index.html','utf8'),files=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(f=>!/app|peerjs|network/.test(f));
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:700}}),bad=[];p.on('pageerror',e=>bad.push((e.stack||e.message).slice(0,400)));
 await p.addInitScript(()=>{let t=4242;Math.random=()=>{t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296}});
 await p.setContent('<canvas width="960" height="576"></canvas>');for(const f of files)await p.addScriptTag({path:path.join(root,'dist',f)});
 await p.waitForFunction(()=>{const c=SpriteSheets.manifest.characters;return Object.values(c).every(v=>Object.values(v).every(q=>!q?.file||SpriteSheets.ready(q.file)))});
 for(const spec of specs){const r=await p.evaluate(async spec=>{const [a,bb,cc]=spec.split(':'),T=64,out=[];
   const e=new Engine(['red','hunter','engineer','knight'].map((tankId,k)=>({name:'P'+k,bot:true,tankId,team:'hero',color:k%4})),1,0,{mode:'explore',trip:{quest:a,part:+bb||0,bag:{}},learn:false,target:1}),s=e.state;const t=Tale.attach(e,a,+bb||0,{});if(t)t.auto=true;
   const seen=new Set(),el=document.createElement('canvas');el.width=900;el.height=900;const A=new Arena(el,()=>{});A.reduced=true;
   for(let k=0;k<60*(+cc||2);k++){for(const h of s.players)h.invuln=Math.max(h.invuln||0,.05);e.step(1/60,[]);if(k%30)continue;for(const q of s.dg?.trek?.things||[]){const id=q.k+(q.look??'')+(q.cut?'c':'')+(q.shut??'')+(q.open??'');if(seen.has(id))continue;seen.add(id);
      const c=A.ctx,list=[];A.s=s;A.me=0;A.tracks=s.players.map(q=>({x:q.x,y:q.y,dist:0,kick:0}));const o=A.outlined;A.outlined=()=>{};
      try{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,900,900);c.translate(450-q.x,600-q.y);A.trekThing(q,s,1,(x,y,pad,draw)=>list.push([y,draw]),true);for(const [,d] of list)d();}catch(err){out.push([id,'ERR '+err.message]);A.outlined=o;continue}A.outlined=o;
      const d=c.getImageData(0,0,900,900).data;let x0=900,x1=-1,y0=900,y1=-1;const solid=(x,y)=>d[(x+y*900)*4+3]>200;for(let y=0;y<900;y++)for(let x=0;x<900;x++)if(solid(x,y)){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
      if(x1<0){out.push([id,'nothing',list.map(l=>Math.round(l[0]-q.y))]);continue}let f0=900,f1=-1;for(let y=Math.max(0,y1-22);y<=y1;y++)for(let x=x0;x<=x1;x++)if(solid(x,y)){if(x<f0)f0=x;if(x>f1)f1=x}
      out.push([id,'x',x0-450,x1-450,'y',y0-600,y1-600,'foot',f0-450,f1-450,'z',...list.map(l=>Math.round(l[0]-q.y))])}}
   return out},spec);console.log('== '+spec);for(const q of r)console.log('  '+q.join(' '))}
 if(bad.length)console.log('ERR',[...new Set(bad)].slice(0,6).join('\n'));await b.close()})();
