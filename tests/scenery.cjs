// The scenery painter (dist/scenery.js), without a browser: exactly how the worker runs it, so any
// use of document or window on that path fails here. For maps of every mode and theme it checks that
//   - every pixel of a square is painted and opaque, and the water frames too;
//   - a square comes out the same whether it is painted first or after others;
//   - every bush covers its own cell, so what looks like cover hides a hero.
//   node tests/scenery.cjs
'use strict';
const fs=require('fs'), vm=require('vm'), path=require('path');
const ROOT=path.join(__dirname,'..'), read=f=>fs.readFileSync(path.join(ROOT,'dist',f),'utf8');
require(path.join(ROOT,'dist/engine.js'));require(path.join(ROOT,'dist/dungeon.js'));
const themes=read('render.js').match(/^const MAP_THEMES = (\{[\s\S]*?^\});/m);
if(!themes)throw new Error('MAP_THEMES not found in dist/render.js');
const THEMES=vm.runInNewContext('('+themes[1]+')');
const painter=()=>vm.runInNewContext(read('scenery.js')+';Scenery',{Math,Date,console});  // no document, no window
const Scenery=painter(), CHUNK=Scenery.CHUNK;
const MODES={
  royale:{mode:'royale',cols:129,rows:89,zone:true,lobby:15,drop:true}, explore:{mode:'explore',cols:Dungeon.COLS,rows:Dungeon.ROWS},
  quick:{mode:'quick',cols:15,rows:9,hearts:3}, brawl:{mode:'brawl',cols:25,rows:15,zone:true}, team:{mode:'team',cols:21,rows:11,goal:15},
  test:{mode:'test',cols:15,rows:9}
};
const errors=[], seen=new Set();let squares=0,bushes=0;
const fail=m=>{if(errors.length<20)errors.push(m)};
const hash=a=>{let h=2166136261;for(const v of a)h=Math.imul(h^v,16777619);return h>>>0};
function check(name,state,theme){
  const {cols,rows}=state, terrain=state.terrain;
  const make=(S=Scenery)=>new S.Map({cols,rows,theme,mode:state.mode,walls:state.walls,seed:97,stairs:null,rooms:state.plan?.rooms,
    land:(x,y)=>{if(x<0||y<0||x>=cols||y>=rows)return '';const ch=terrain?.[x+y*cols]||'.';return ch==='.'?theme.ground:ch}});
  const map=make(), kx=Math.ceil(map.w/CHUNK), ky=Math.ceil(map.h/CHUNK), step=Math.max(1,Math.ceil(kx*ky/40));
  for(let n=0;n<kx*ky;n+=step){
    const x=n%kx,y=n/kx|0,r=map.pixels(x,y);squares++;
    if(r.w!==Math.min(CHUNK,map.w-x*CHUNK)||r.h!==Math.min(CHUNK,map.h-y*CHUNK))fail(name+': square '+x+','+y+' has the wrong size');
    if(r.px.some(c=>c>>>24!==255))fail(name+': square '+x+','+y+' has unpainted pixels');
    if(r.water&&(r.water.length!==Scenery.FRAMES||r.water.some(f=>f.length!==r.px.length)))fail(name+': square '+x+','+y+' has broken water frames');
    if(n%(step*8)===0&&hash(make().pixels(x,y).px)!==hash(r.px))fail(name+': square '+x+','+y+' changes with the painting order');
  }
  const cells=[];
  for(let i=0;i<cols*rows;i++)if(terrain?.[i]==='b')cells.push(i);
  for(let n=0;n<cells.length;n+=Math.max(1,Math.ceil(cells.length/30))){
    const cx=cells[n]%cols,cy=cells[n]/cols|0,b=map.leaves(cx,cy);bushes++;
    // The middle of the cell, where a hero stands: at least 9 pixels in 10 are leaf.
    let leaf=0;
    for(let y=16;y<48;y++)for(let x=16;x<48;x++)if(b.px[(cx*64+x-b.x)+(cy*64+y-b.y)*b.w]>>>24)leaf++;
    if(leaf<32*32*.9)fail(name+': the bush at '+cx+','+cy+' covers only '+Math.round(leaf/10.24)+'% of its middle');
  }
}
for(const [mode,opts] of Object.entries(MODES))for(let k=0;k<(mode==='royale'?1:mode==='explore'?3:12);k++){
  const e=new Engine([{name:'A',team:mode==='explore'?'hero':''},{name:'B',bot:true,team:mode==='explore'?'hero':''}],3,0,opts), s=e.state;
  if(mode==='explore')for(let q=0;q<k;q++)e.newRound();   // the three floors
  if(s.mode!==mode||s.terrain?.length!==opts.cols*opts.rows)throw new Error('the engine did not make a '+mode+' map');
  s.cols??=opts.cols;s.rows??=opts.rows;
  const theme=THEMES[s.mapTheme]||THEMES[mode], key=mode+'/'+(s.mapTheme||'-')+'/'+(s.mapName||'');
  if(seen.has(key)&&k>5)continue;
  seen.add(key);check(key,s,theme);
}
// Themes no map happened to draw this time.
const plain=new Engine([{name:'A'},{name:'B',bot:true}],3,0,MODES.quick).state;plain.cols??=15;plain.rows??=9;
for(const id in THEMES)if(![...seen].some(k=>(k.split('/')[1]==='-'?k.split('/')[0]:k.split('/')[1])===id)){seen.add('theme '+id);check('theme '+id,plain,THEMES[id]);}
console.log(seen.size+' maps and themes, '+squares+' squares, '+bushes+' bushes painted without a browser');
if(errors.length){console.log(errors.join('\n'));process.exit(1)}
console.log('Scenery test passed.');
