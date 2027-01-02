// Every thing the houses draw with canvas boxes (ODD, HANG: no picture of its own), alone and large, run from dist/.
//   NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-props/scripts/house-things.cjs <out.png> <scale 2|3> <wide 980> [names…]
// Cover everything but one square of 16 x 16 pixels: it must still say what it is made of. ROOT=<folder>: another copy of the game.
// It also prints what could not be drawn alone (things that need a running game) and the size of each.
const path=require('path'),fs=require('fs'),{chromium}=require('playwright'),root=process.env.ROOT||path.join(__dirname,'../../../..'),[out,K,wide,...names]=process.argv.slice(2);
const html=fs.readFileSync(root+'/dist/index.html','utf8'),files=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(f=>!/app|peerjs|network/.test(f));
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:700}}),bad=[];p.on('pageerror',e=>bad.push((e.stack||e.message).slice(0,400)));
 await p.setContent('<canvas width="960" height="576"></canvas>');for(const f of files)await p.addScriptTag({path:path.join(root,'dist',f)});
 await p.waitForFunction(()=>{const c=SpriteSheets.manifest.characters;return Object.values(c).every(v=>Object.values(v).every(q=>!q?.file||SpriteSheets.ready(q.file)))});
 const r=await p.evaluate(([K,wide,names])=>{const X=ExploreArt.kit,{ODD,HANG,boxAt,px}=X,H=Explore.HOUSES,got=new Map(),f=new Set(),notes=[];
  for(const id in H)for(const k in H[id].rooms)for(const q of H[id].rooms[k].things){const d=ODD[q.k]||HANG[q.k];if(!d)continue;if(names.length&&!names.includes(q.k))continue;const v0=(()=>{try{return Explore.view?Explore.view(q,f,0):q}catch{return q}})()||q;const key=q.k+(q.look??'')+(q.way??'');if(!got.has(key))got.set(key,{q,v:{...q,...v0},hang:!ODD[q.k],id});}
  for(const k of [...Object.keys(ODD),...Object.keys(HANG)])if(![...got.values()].some(g=>g.q.k===k)&&(!names.length||names.includes(k)))got.set(k,{q:{k,x:0,y:0},v:{k,x:0,y:0},hang:!ODD[k],id:'?'});
  const A=new Arena(document.querySelector('canvas'),()=>{});A.reduced=true;const L=[];
  for(const [key,g] of got){const el=document.createElement('canvas');el.width=900;el.height=700;const c=el.getContext('2d',{willReadFrequently:true});try{const v={...g.v,x:500,y:500};A.ctx=c;if(g.hang)HANG[g.q.k](px(c),500,500,v,f,c);else ODD[g.q.k](boxAt(c,500,500),v,1,c,A)}catch(e){notes.push(key+': '+e.message);continue}
   const d=c.getImageData(0,0,900,700).data;let x0=900,x1=-1,y0=700,y1=-1;for(let y=0;y<700;y+=1)for(let x=0;x<900;x+=1)if(d[(x+y*900)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0){notes.push(key+': nothing');continue}L.push({key,el,x0,y0,w:x1-x0+1,h:y1-y0+1,id:g.id})}
  L.sort((a,b)=>b.h-a.h);let x=0,y=0,t=0;const M=12;for(const q of L){if(x+q.w>wide){x=0;y+=t+M;t=0}q.X=x;q.Y=y;x+=Math.max(q.w,q.key.length*6/K*1.2)+4;t=Math.max(t,q.h)}const o=document.createElement('canvas');o.width=wide*K;o.height=(y+t+M)*K;const c=o.getContext('2d');c.fillStyle='#6d7390';c.fillRect(0,0,o.width,o.height);c.imageSmoothingEnabled=false;c.font='11px sans-serif';for(const q of L){c.drawImage(q.el,q.x0,q.y0,q.w,q.h,q.X*K,q.Y*K,q.w*K,q.h*K);c.fillStyle='#ff0';c.fillText(q.key,q.X*K,(q.Y+q.h)*K+10)}
  return[o.toDataURL('image/png'),notes.join(' | '),L.map(q=>q.key+' '+q.w+'x'+q.h).join(', ')]},[+K,+wide,names]);
 fs.writeFileSync(out,Buffer.from(r[0].split(',')[1],'base64'));console.log(r[1]);console.log(r[2]);if(bad.length)console.log('ERR',bad.slice(0,4).join('\n'));await b.close()})();
