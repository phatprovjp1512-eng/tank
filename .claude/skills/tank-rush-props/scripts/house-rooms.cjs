// Rooms of the houses: walls, floor, rugs, decay, and what stands in them, run from dist/ (no release, a few seconds for everything).
//   NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-props/scripts/house-rooms.cjs <out.png> <scale> <wide> <house:room:now[:x,y,w,h]>…
// house: khachsan tuoitho nhatro nhapmon yvien xesuong ben dao6 quandem · room: a name or * · now: 0 then, 1 seven years on
// THINGS=0: the shell alone. Under each room: its look and how many ms its floor and walls took to paint (they are kept afterwards).
const path=require('path'),fs=require('fs'),{chromium}=require('playwright'),root=process.env.ROOT||path.join(__dirname,'../../../..'),[out,K,wide,...specs]=process.argv.slice(2);
const html=fs.readFileSync(root+'/dist/index.html','utf8'),files=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(f=>!/app|peerjs|network/.test(f));
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:700}}),bad=[];p.on('pageerror',e=>bad.push((e.stack||e.message).slice(0,400)));
 await p.setContent('<canvas width="960" height="576"></canvas>');for(const f of files)await p.addScriptTag({path:path.join(root,'dist',f)});
 await p.waitForFunction(()=>{const c=SpriteSheets.manifest.characters;return Object.values(c).every(v=>Object.values(v).every(q=>!q?.file||SpriteSheets.ready(q.file)))});
 const r=await p.evaluate(([K,wide,specs,th])=>{const X=ExploreArt.kit,{ODD,boxAt}=X,H=Explore.HOUSES,L=[],notes=[];const A=new Arena(document.querySelector('canvas'),()=>{});A.reduced=true;
  let list=specs.flatMap(s=>{const [h,k,n,box]=s.split(':');return k==='*'?Object.keys(H[h].rooms).map(q=>[h,q,+n||0,box]):[[h,k,+n||0,box]]});
  for(const [h,k,n,box] of list){const r=H[h].rooms[k];r.id??=k;let t0=performance.now(),el;try{el=ExploreArt.shell(r,new Set(),n)}catch(e){notes.push(h+':'+k+' '+e.message);continue}const ms=performance.now()-t0;const c=el.getContext('2d');
   if(th){c.save();c.translate(X.PAD-r.X0,(X.upOf?.(r)||X.UP)-r.Y0);for(const q of r.things.filter(q=>!q.wall).sort((a,b)=>a.y-b.y)){try{const v={...q,...(Explore.view(q,new Set(),n)||{gone:1})};if(v.gone||v.hide)continue;A.ctx=c;if(ODD[q.k]){ODD[q.k](boxAt(c,q.x,q.y,n),v,1,c,A);continue}const l=ExploreArt.lookOf(q,v,new Set(),n);if(l)X.show(c,l.name,l.x,l.y,l.ax,l.ay)}catch(e){notes.push(k+'.'+q.k+': '+e.message.slice(0,60))}}c.restore()}
   const [x,y,w,hh]=(box||`0,0,${el.width},${el.height}`).split(',').map(Number);L.push({el,x,y,w,h:hh,n:`${h}:${k}:${n} ${r.look} ${ms|0}ms`})}
  let x=0,y=0,t=0;for(const q of L){if(x&&x+q.w>wide){x=0;y+=t+10;t=0}q.X=x;q.Y=y;x+=q.w+6;t=Math.max(t,q.h)}const o=document.createElement('canvas');o.width=wide*K;o.height=(y+t+10)*K;const c=o.getContext('2d');c.fillStyle='#08060c';c.fillRect(0,0,o.width,o.height);c.imageSmoothingEnabled=false;c.font='11px sans-serif';for(const q of L){c.drawImage(q.el,q.x,q.y,q.w,q.h,q.X*K,q.Y*K,q.w*K,q.h*K);c.fillStyle='#ff0';c.fillText(q.n,q.X*K+2,(q.Y+q.h)*K+10)}
  return[o.toDataURL('image/png'),[...new Set(notes)].join(' | ')]},[+K,+wide,specs,process.env.THINGS!=='0']);
 fs.writeFileSync(out,Buffer.from(r[0].split(',')[1],'base64'));if(r[1])console.log(r[1].slice(0,900));if(bad.length)console.log('ERR',bad.slice(0,4).join('\n'));await b.close()})();
