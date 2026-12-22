// Scenery: the ground, walls and bushes of every map, painted pixel by pixel.
//
// Everything is a function of the world pixel (x, y) and the round's seed, so a square of ground
// looks the same whichever chunk paints it and squares meet without a seam. One light from the
// upper left: tops are lit, south faces are dark, walls and bushes cast a shadow to the lower
// right. Colours come from ramps (dark to light) that turn cooler in the dark and warmer in the
// light. Marks are at least two pixels wide. See .claude/skills/tank-rush-graphics/SKILL.md.
const makeScenery=()=>{
'use strict';
const T=64, CHUNK=128, PAD=24, SIDE=CHUNK+PAD*2;
const FACE=9, RISE=5;           // wall front height, and how far a wall's top rises above its footprint
const SHADOW=13;                // length of a wall's shadow
const FRAMES=4;                 // water animation

// ---- Colour -------------------------------------------------------------------------------------
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const pack=(r,g,b,a=255)=>((a<<24)|(b<<16)|(g<<8)|r)>>>0;
const ink=h=>pack(...rgb(h));
const ramp=list=>Uint32Array.from(list.split(' ').map(h=>ink('#'+h)));
const RAMP={
  grass: ramp('1f4138 2a5640 336645 3f7848 4d8a4a 659f4c 8dbb58 c0d77a'),
  dirt:  ramp('3e2d28 53402f 675038 7a6042 8c704c a0845a b99d6e'),
  sand:  ramp('6d5240 87684a a17f53 b5945f c5a66c d6ba7d e8d39b'),
  water: ramp('1a4470 1f5380 28698f 34829c 4c9fa9 7cc3b9 b9e6d6'),
  stone: ramp('333449 484a61 5a5d75 676b83 757992 878ba3 a5a9bd'),
  slab:  ramp('2a273d 3d3a55 4a4765 555273 615e80 726f92 9592b2'),
  crypt: ramp('151827 202539 2a314a 333c58 3d4766 4d597c 6e7ca0'),
  cobble:ramp('343241 4c4958 5f5b69 6d6976 7c7783 8f8a94 aca7ad'),
  wood:  ramp('342118 543524 6b462d 7a5334 895f3c 9b7049 bb9060'),
  plank: ramp('3a2417 5d3c22 7a5230 8c613a 9d7145 b38653 cfa673'),
  steel: ramp('111725 1b2334 263045 2f3b53 394763 4a5a7a 6b7ea1'),
  soil:  ramp('30221c 443127 573f2f 694c37 7a5b41 8f6d4e a9875f'),
  cave:  ramp('1b1622 28202e 352b3b 413647 4e4253 635465 7c6d7d'),
  rug:   ramp('3b1428 571d36 6d2742 80314d 963e58 b5872f e0bd5c')
};
// Calm steps for open grass; the full ramp is for turf edges and tufts.
const GRASS=ramp('35684a 3d7548 47824a 55924b');
const MOSS=ramp('2f5246 41705a 2b4a44');
const LAMP=ramp('8df2ff 2796b4 c98f2e 141824 a4f6ff 36c9ee 2fb6da 17617d');
// Leaves: gap, dark, shade, body, light, tip.
const LEAF={
  leaf: ramp('17332f 1f4b35 2b6338 3f7f3d 60a045 98c65a'),
  hedge: ramp('16302c 1d4632 285a35 39733a 548f41 86b553'),
  shrub: ramp('2f3228 454a2c 5f6533 7d823c a0a04a cfc871'),
  mushroom: ramp('132430 1a3a3f 225149 2e6a55 458765 74b382'),
  holo: ramp('0f2a3a 143f50 1a5a66 24797d 3a9f98 79d8c0')
};
// Wall materials: deep, foot, front, joint, top, light, edge.
const WALL={
  stone: ramp('1f1c30 312d49 474367 5b577c 77739b 938fb7 b9b5d8'),
  dungeon: ramp('15131f 252233 383449 494562 5f5a7c 787398 9b96bb'),
  brick: ramp('2b1615 4c2822 6f3e30 8c503d ab654c c98263 e8a985'),
  castle: ramp('252532 3d3e51 585a71 72758d 8f92aa abaec4 d4d6e5'),
  fence: ramp('26190f 422b1a 624227 7e5835 9d7248 bd905e dfb984'),
  sandstone: ramp('40301f 684e2f 8f6c42 ab8555 c8a26b debd84 f6dfae'),
  metal: ramp('0d131f 1b2435 2c374e 3d4a67 536486 7185a9 a9bbd9'),
  cave: ramp('18131c 281f2b 3d313f 534551 6c5d69 897984 ad9da6'),
  mossy: ramp('1b2028 2d343f 434b59 596374 727d8f 8e99aa b5bfcc')
};
const MATS=Object.keys(WALL).concat('hedge');
const LEAFY=new Set(['hedge']), ROCKY=new Set(['cave']);

const mixed=(c,r,g,b,k)=>{  // colour c moved k of the way to (r, g, b)
  const cr=c&255,cg=c>>>8&255,cb=c>>>16&255;
  return pack(cr+(r-cr)*k|0,cg+(g-cg)*k|0,cb+(b-cb)*k|0);
};
const shaded=(c,k)=>{       // shadow of strength k (0..1), cooler as it gets darker
  const r=c&255,g=c>>>8&255,b=c>>>16&255;
  return pack(r*(1-k)|0,g*(1-k*.92)|0,Math.min(255,b*(1-k*.72))|0);
};

// ---- Noise and textures (made once, tiling) --------------------------------------------------------
const hash=(x,y,s=0)=>{
  let h=(Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1274126177))|0;
  h=Math.imul(h^h>>>15,2246822519);h=Math.imul(h^h>>>13,3266489917);
  return ((h^h>>>16)>>>0)/4294967296;
};
const N=512, M=N-1;
let tex=null;
const smooth=t=>t*t*(3-2*t);
function valueNoise(cell,seed){
  const n=N/cell, out=new Uint8Array(N*N), g=new Float32Array(n*n);
  for(let i=0;i<g.length;i++)g[i]=hash(i%n,i/n|0,seed);
  for(let y=0;y<N;y++){
    const gy=y/cell|0, fy=smooth(y/cell-gy), y1=(gy+1)%n;
    for(let x=0;x<N;x++){
      const gx=x/cell|0, fx=smooth(x/cell-gx), x1=(gx+1)%n;
      const a=g[gx+gy*n],b=g[x1+gy*n],c=g[gx+y1*n],d=g[x1+y1*n];
      out[x+y*N]=255*(a+(b-a)*fx+(c-a+(a-b-c+d)*fx)*fy);
    }
  }
  return out;
}
// Stones of uneven width in rows, 256 px tile. level: 0 joint, 1 dark edge, 2 body, 3 light edge.
function slabTile(rows,min,max,seed){
  const S=256, level=new Uint8Array(S*S), id=new Uint8Array(S*S);
  let y=0,r=0,n=1;
  while(y<S){
    const h=rows[r%rows.length], cuts=[];
    let x=hash(r,1,seed)*max|0;
    const first=x;
    while(x<first+S){cuts.push(x);x+=min+(hash(cuts.length,r,seed+3)*(max-min)|0);if(first+S-x<min)break;}
    cuts.forEach((a,k)=>{
      const b=k+1<cuts.length?cuts[k+1]:first+S, who=1+(n++%250);
      const chip=hash(k,r,seed+5);
      for(let yy=0;yy<h&&y+yy<S;yy++)for(let xx=a;xx<b;xx++){
        const w=b-a, u=xx-a, i=(xx&255)+(y+yy)*S;
        let l=2;
        if(yy===h-1||u===w-1)l=0;
        else if(yy===h-2||u===w-2)l=1;
        else if(yy===0||u===0)l=3;
        // Knocked-off corners.
        const cx=Math.min(u,w-2-u), cy=Math.min(yy,h-2-yy);
        if(cx+cy<2||(chip<.3&&u<5&&yy<5&&u+yy<5))l=0;
        level[i]=l;id[i]=who;
      }
    });
    y+=h;r++;
  }
  return {level,id};
}
// Round stones: a Voronoi tile lit from the upper left.
function cobbleTile(cells,seed){
  const S=256, level=new Uint8Array(S*S), id=new Uint8Array(S*S), k=S/cells, pts=[];
  for(let j=0;j<cells;j++)for(let i=0;i<cells;i++)pts.push([(i+.5+(j%2?.45:-.05)+(hash(i,j,seed)-.5)*.5)*k,(j+.5+(hash(i,j,seed+1)-.5)*.45)*k]);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const gx=x/k|0,gy=y/k|0;
    let d1=1e9,d2=1e9,who=0,ox=0,oy=0;
    for(let j=gy-2;j<=gy+2;j++)for(let i=gx-2;i<=gx+2;i++){
      const n=((i%cells)+cells)%cells+(((j%cells)+cells)%cells)*cells, p=pts[n];
      const dx=x+.5-p[0]-Math.floor(i/cells)*S, dy=y+.5-p[1]-Math.floor(j/cells)*S;
      const d=Math.hypot(dx*.92,dy);
      if(d<d1){d2=d1;d1=d;who=n;ox=dx;oy=dy;}else if(d<d2)d2=d;
    }
    const gap=d2-d1, i=x+y*S;
    level[i]=gap<2.2?0:gap<4.4&&ox+oy>0?1:gap<5&&ox+oy<-2?3:2;
    id[i]=who&255;
  }
  return {level,id};
}
// Leaves lying over each other, 128 px tile of -1, 0, +1.
function leafTile(){
  const S=128, out=new Int8Array(S*S);
  for(let k=0;k<1500;k++){
    const x=hash(k,1,71)*S|0, y=hash(k,2,71)*S|0, side=hash(k,3,71)<.5?1:-1;
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      if(i+j<1||i+j>5)continue;
      const px=(x+side*i+S)&127, py=(y+j)&127;
      out[px+py*S]=j===0||(j===1&&i<2)?1:j===3?-1:0;
    }
  }
  return out;
}
// Floor boards, 256 px tile: levels into the wood ramp.
function boardTile(){
  const S=256, out=new Uint8Array(S*S);
  for(let r=0;r<S/8;r++){
    const cut=[hash(r,1,81)*256|0]; cut.push((cut[0]+90+hash(r,2,81)*70|0)&255);
    for(let x=0;x<S;x++){
      const part=((x-cut[0]+S)&255)<((cut[1]-cut[0]+S)&255)?0:1;
      const tone=2+(hash(r,part,83)*3|0);
      for(let j=0;j<8;j++){
        let l=j===7?0:j===0?Math.min(5,tone+1):tone;
        if(j>0&&j<7){const g=hash((x+part*31)>>3,r*8+j,85);if(g<.13)l=tone-1;else if(g>.93)l=Math.min(5,tone+1);}
        if((x===cut[0]||x===cut[1])&&j<7)l=0;
        const near=Math.min((x-cut[0]+S)&255,(x-cut[1]+S)&255);
        if(near===3&&(j===2||j===5))l=0;
        out[x+(r*8+j)*S]=l;
      }
    }
  }
  return out;
}
// Steel deck, eight 64 px plates. 0-6 steel ramp, 7 cyan lamp, 8 dim cyan, 9 amber, 10 black.
function deckTiles(){
  const out=[];
  for(let v=0;v<8;v++){
    const a=new Uint8Array(T*T), box=(l,x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)a[i+j*T]=l;};
    const plate=(x,y,w,h,l)=>{box(0,x,y,w,h);box(l,x+1,y+1,w-2,h-2);box(l+1,x+1,y+1,w-2,1);box(l+1,x+1,y+1,1,h-2);box(l-1,x+1,y+h-2,w-2,1);box(l-1,x+w-2,y+1,1,h-2);
      if(w>20&&h>20)for(const [i,j] of [[4,4],[w-6,4],[4,h-6],[w-6,h-6]]){box(l+2,x+i,y+j,2,1);box(l-2,x+i,y+j+1,2,1);}};
    if(v<3){plate(0,0,64,64,v===1?4:3);if(v===2){box(2,12,12,40,40);box(3,13,13,38,38);box(4,13,13,38,1);}}
    else if(v===3){plate(0,0,32,64,3);plate(32,0,32,32,4);plate(32,32,32,32,3);}
    else if(v===4){plate(0,0,64,32,3);plate(0,32,64,32,4);}
    else if(v===5){  // a vent
      plate(0,0,64,64,3);box(1,14,18,36,28);for(let j=20;j<44;j+=5){box(0,16,j,32,3);box(5,16,j+3,32,1);}
    }else if(v===6){ // a light strip
      plate(0,0,64,64,3);box(0,8,30,48,5);box(8,9,31,46,3);box(7,11,32,42,1);
    }else{           // hazard marks
      plate(0,0,64,64,3);for(let i=0;i<40;i++)for(let j=0;j<6;j++)a[12+i+(48+j)*T]=((i+j)>>2)%2?9:10;
    }
    out.push(a);
  }
  return out;
}
function textures(){
  return tex??={
    n8:valueNoise(8,11), n16:valueNoise(16,12), n16b:valueNoise(16,13), n32:valueNoise(32,14), n32b:valueNoise(32,15), n64:valueNoise(64,16),
    slab:slabTile([22,21,21],22,44,31), bigSlab:slabTile([32],30,54,32), crypt:slabTile([16,16,20,12],18,40,33),
    cobble:cobbleTile(20,41), leaf:leafTile(), board:boardTile(), deck:deckTiles()
  };
}

// ---- Small things lying around ----------------------------------------------------------------------
// Rows of letters; each letter is a colour in the kind's key. Nothing here blocks the way.
const PROPS={
  tuft: {key:{d:'#1f4138',m:'#3f7848',h:'#659f4c',t:'#8dbb58'}, art:[
    ['..t...','t.h.t.','h.hth.','.hhhm.','..dd..'],['t..t','hth.','mhm.','.dd.'],['...t..t.','t..h.th.','ht.hhh.t','.hhmhhh.','..dddd..']]},
  blade: {key:{m:'#4d8a4a',h:'#659f4c'}, art:[['h..','m.h','.m.'],['.h','h.','m.'],['h.h','.m.']]},
  daisy: {key:{w:'#f3eee2',y:'#f0c24a',g:'#2a5640'}, art:[['.w.','wyw','.w.','.g.'],['ww','ww','.g']]},
  poppy: {key:{w:'#e0564f',y:'#f7a08a',g:'#2a5640'}, art:[['yw.','www','.g.'],['yw','ww','g.']]},
  bell: {key:{w:'#8c86e0',y:'#c3c0ff',g:'#2a5640'}, art:[['y..','ww.','.gy','.gw'],['yw','ww','.g']]},
  butter: {key:{w:'#f0c24a',y:'#fff0a8',g:'#2a5640'}, art:[['yw','ww','.g'],['.y.','www','.g.']]},
  stone: {key:{k:'#262436',l:'#b0b3c2',m:'#858999',d:'#5a5d70'}, art:[
    ['..kkkk..','.kllmmk.','kllmmmdk','kmmmmddk','.kddddk.'],['.kkk.','kllmk','kmmdk','.kkk.'],['.kkkk.','klmmdk','kmmddk','.kkkk.']]},
  pebble: {key:{l:'#a79c8c',m:'#7e7467',d:'#4c4038'}, art:[['lm.','mmd','.dd'],['lm','dd'],['ll..','mmlm','.ddd']]},
  shroom: {key:{k:'#33202a',r:'#d6504a',l:'#f3a083',w:'#f4e6d4',s:'#cdb9a4'}, art:[['.krrk.','krlrrk','krrwrk','.kssk.','..ss..'],['.rr.','rlrr','.ss.']]},
  reed: {key:{d:'#2c5a3e',g:'#548a48',h:'#86b055',b:'#6d4a2f'}, art:[
    ['..b....','..b..h.','..bh.h.','h.gh.g.','h.g.gg.','.hg.g..','.ggg...','..dd...'],['.h...','.h.h.','hg.h.','.ggg.','..d..']]},
  lily: {key:{d:'#20584a',g:'#3f8a50',h:'#79b55c',p:'#f2a6c0',w:'#fff0f0'}, art:[['.ghhg..','ghhgg.d','gggggdd','.dddd..'],['.gpg.','gpwpg','dgpgd','.ddd.']]},
  shell: {key:{w:'#f7e8d2',m:'#d9a98c',d:'#87684a'}, art:[['.ww.','wmwm','.dd.'],['w..','mw.','.md']]},
  bone: {key:{w:'#cfc7c4',m:'#978f98',k:'#17141f'}, art:[['w.....w','wwwwwww','m.....m'],['.wwwww.','wwwwwww','wkwwkww','.wwkwm.','.wmwm..'],['ww...','.wmw.','...mw']]},
  crystal: {key:{d:'#1b1622',a:'#3a86a8',b:'#6fd6ee',w:'#e4fdff'}, art:[['...b...','..bw...','..bba..','b.bba.b','ba.ba.b','baabaaa','.ddddd.']]},
  wheat: {key:{d:'#6a5a2a',m:'#b38f3c',h:'#e0bf58',t:'#f6e08c'}, art:[['.t..t.','.h.th.','thhhht','.hmhm.','.m.mm.','.d.dd.'],['t..t..','h.th.t','hmhhhh','.mm.m.','.dd.d.']]},
  cabbage: {key:{d:'#2b5a38',m:'#4c8a46',h:'#7fb457',t:'#b5d879'}, art:[['.mhhm.','mhttmm','hhthhm','mmhmmd','.dddd.']]},
  carrot: {key:{d:'#2b5a38',m:'#4c8a46',h:'#7fb457',o:'#d8783a'}, art:[['h.m.h','.hmh.','.mhm.','..o..']]},
  leafdrop: {key:{a:'#b9853f',b:'#8c5a35'}, art:[['aa.','.ab'],['ab'],['.a','ab']]}
};
const stamps={};
for(const [name,{key,art}] of Object.entries(PROPS)){
  const colour={};for(const k in key)colour[k]=ink(key[k]);
  stamps[name]=art.map(rows=>({w:rows[0].length,h:rows.length,px:rows.flatMap((row,y)=>[...row].map((ch,x)=>colour[ch]===undefined?null:[x,y,colour[ch]])).filter(Boolean)}));
}

// ---- One map ------------------------------------------------------------------------------------------
const NATURAL='gswdr', CODE=s=>s.charCodeAt(0);
const G=CODE('g'),S_=CODE('s'),W_=CODE('w'),D=CODE('d'),R=CODE('r'),O=CODE('o'),K=CODE('k'),TILE=CODE('t'),F=CODE('f'),C=CODE('c'),X=CODE('x'),ME=CODE('m');

const FLAT={};
for(const [ch,name,l] of [['g','grass',3],['s','sand',3],['w','water',1],['d','soil',2],['r','dirt',3],['t','stone',3],['o','slab',3],['k','crypt',3],['f','wood',3],['c','rug',2],['x','plank',3],['m','steel',3]]){
  const c=RAMP[name][l];FLAT[CODE(ch)]='rgb('+(c&255)+','+(c>>>8&255)+','+(c>>>16&255)+')';
}

const toCanvas=(px,w,h)=>{
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d'), img=c.createImageData(w,h);
  new Uint32Array(img.data.buffer).set(px);c.putImageData(img,0,0);
  return canvas;
};

class Map2D{
  // land(x, y): the terrain letter of a cell ('' off the map; bushes as 'b').
  constructor({cols,rows,land,theme,mode,walls,pieces,seed,stairs,helper}){
    Object.assign(this,{cols,rows,theme,mode,seed,stairs});
    this.w=cols*T;this.h=rows*T;
    this.under=new Uint8Array(cols*rows);  // ground letter, a bush as the ground below it
    this.bushy=new Uint8Array(cols*rows);
    const soft=new Set(NATURAL);if(theme.road!=='dirt')soft.delete('r');
    this.soft=new Uint8Array(128);for(const ch of soft)this.soft[CODE(ch)]=1;
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const ch=land(x,y);
      if(ch==='b')this.bushy[x+y*cols]=1;
      this.under[x+y*cols]=CODE(ch==='b'?theme.ground:ch||'o');
    }
    this.pieces=pieces||this.cutWalls(walls,land);
    this.torches=mode==='explore'?this.placeTorches(land):[];
    this.store=new Map();this.bushArt=new Map();
    textures();
    if(helper)this.hire(land);
  }

  // Walls cut into 64 px pieces, each in the material of the ground around it.
  cutWalls(walls,land){
    const out=[];
    for(const wall of walls){
      const {x,y,w,h}=wall, horiz=w>=h, border=horiz?(y<=0||y+h>=this.h):(x<=0||x+w>=this.w);
      const from=horiz?x:y, to=from+(horiz?w:h), line=Math.round(((horiz?y:x)+8)/T);
      for(let a=from;a<to;){
        let b=(Math.floor(a/T)+1)*T;
        if(b-a<=16&&b<to)b+=T;      // a wall starts 8 px before its first cell
        if(to-b<=16)b=to;           // and ends 8 px after its last
        const cell=Math.floor((a+b)/2/T);
        let name=this.theme.border,near='';
        if(!border){
          const p=horiz?land(cell,line-1):land(line-1,cell), q=horiz?land(cell,line):land(line,cell);
          name=this.theme.walls(p,q);
          near=p==='c'||p==='t'?(horiz?'up':'left'):q==='c'||q==='t'?(horiz?'down':'right'):'';
        }
        out.push({x:horiz?a:x,y:horiz?y:a,w:horiz?b-a:w,h:horiz?h:b-a,horiz,name:WALL[name]||name==='hedge'?name:'stone',near,border});
        a=b;
      }
    }
    return out;
  }
  placeTorches(land){
    const out=[];
    for(const p of this.pieces){
      if(!p.near||hash(p.x,p.y,this.seed+9)>.4||out.length>=48)continue;
      const mx=Math.round(p.x+p.w/2),my=Math.round(p.y+p.h/2);
      if(out.some(o=>Math.hypot(o.x-mx,o.y-my)<130))continue;
      if(p.horiz)out.push({x:mx,y:p.near==='down'?p.y+p.h+2:p.y-4});
      else out.push({x:p.near==='right'?p.x+p.w+3:p.x-3,y:my});
    }
    return out;
  }

  // A worker paints squares and bushes ahead of the camera, off the main thread. Without one (the
  // page may forbid it) `ahead` does the same work here in small steps.
  hire(land){
    const {cols,rows,mode,seed,stairs,pieces}=this, {ground,bush,border,road}=this.theme;
    let cells='';for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)cells+=land(x,y)||'o';
    try{
      if(!Map2D.worker&&Map2D.worker!==null){
        const code='const Scenery=('+makeScenery+')();let map=null,id=0;onmessage=({data:q})=>{if(q.map){id=q.id;map=new Scenery.Map({...q.map,land:(x,y)=>q.map.cells[x+y*q.map.cols]||""});return}if(q.id!==id)return;const r=q.bush?map.leaves(q.x,q.y):map.pixels(q.x,q.y);postMessage({id,bush:q.bush,x:q.x,y:q.y,r},[r.px.buffer,...(r.water||[]).map(w=>w.buffer)])};';
        Map2D.worker=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})));
        Map2D.worker.onerror=()=>{Map2D.worker=null};
        Map2D.worker.onmessage=({data})=>{if(Map2D.live?.id===data.id)Map2D.live.receive(data)};
      }
      if(!Map2D.worker)return;
      this.id=Map2D.count=(Map2D.count||0)+1;this.asked=new Set();
      Map2D.live=this;
      Map2D.worker.postMessage({id:this.id,map:{cols,rows,cells,mode,seed,stairs,pieces,theme:{ground,bush,border,road}}});
    }catch{Map2D.worker=null}
  }
  receive({bush,x,y,r}){
    const key=(bush?'b':'s')+x+','+y;
    this.asked.delete(key);this.heard=true;
    if(bush){if(!this.hasBush(x,y))this.keepBush(x,y,r);}
    else if(!this.has(x,y))this.keep(x+y*4096,this.canvases(r));
  }
  ask(bush,x,y){
    const key=(bush?'b':'s')+x+','+y;
    if(this.asked.has(key))return;
    this.asked.add(key);Map2D.worker.postMessage({id:this.id,bush,x,y});
  }
  get helped(){return !!Map2D.worker&&Map2D.live===this&&this.heard}

  // One CHUNK px square: {canvas, water: [canvas...] or null}, painted now if it has to be.
  chunk(kx,ky){
    const key=kx+ky*4096;
    let made=this.store.get(key);
    if(made){this.store.delete(key);this.store.set(key,made);return made}
    // The buffers are shared: carry on with this very square, or drop the one half done.
    const work=this.job?.key===key?this.job.work:this.paint(kx,ky);
    this.job=null;
    for(let r=work.next();;r=work.next())if(r.done)return this.keep(key,this.canvases(r.value));
  }
  pixels(kx,ky){const work=this.paint(kx,ky);for(let r=work.next();;r=work.next())if(r.done)return r.value}
  canvases({w,h,px,water}){return {canvas:toCanvas(px,w,h),water:water&&water.map(f=>toCanvas(f,w,h))}}
  keep(key,made){
    this.store.set(key,made);
    while(this.store.size>260)this.store.delete(this.store.keys().next().value);
    return made;
  }
  has(kx,ky){return this.store.has(kx+ky*4096)}

  // Paint ahead of the camera for about `ms` milliseconds: squares and bushes just outside the
  // view (x, y, w, h), a step at a time, so walking on never waits for a whole square.
  ahead(x,y,w,h,ms=3){
    const end=performance.now()+ms, maxX=Math.ceil(this.w/CHUNK)-1,maxY=Math.ceil(this.h/CHUNK)-1;
    const kx0=Math.max(0,Math.floor((x-200)/CHUNK)),kx1=Math.min(maxX,Math.floor((x+w+200)/CHUNK)),ky0=Math.max(0,Math.floor((y-200)/CHUNK)),ky1=Math.min(maxY,Math.floor((y+h+200)/CHUNK));
    const byHelper=!!Map2D.worker&&Map2D.live===this;
    do{
      if(byHelper&&this.asked.size>=6)return;
      if(this.job){
        const r=this.job.work.next();
        if(r.done){this.keep(this.job.key,this.canvases(r.value));this.job=null}
        continue;
      }
      let best=null,far=1e9;
      for(let ky=ky0;ky<=ky1;ky++)for(let kx=kx0;kx<=kx1;kx++){
        if(this.has(kx,ky)||byHelper&&this.asked.has('s'+kx+','+ky))continue;
        const d=Math.abs((kx+.5)*CHUNK-x-w/2)+Math.abs((ky+.5)*CHUNK-y-h/2);
        if(d<far){far=d;best=[kx,ky]}
      }
      // What is on the screen goes first, a bush too: its shadow is in the ground already, and a
      // shadow without its bush looks like a hole.
      const urgent=best&&(best[0]+1)*CHUNK>x&&best[0]*CHUNK<x+w&&(best[1]+1)*CHUNK>y&&best[1]*CHUNK<y+h;
      const cell=urgent?null:this.bareBush(x-90,y-90,w+180,h+180,byHelper)||(best?null:this.bareBush(x-200,y-200,w+400,h+400,byHelper));
      if(!cell&&!best)return;
      if(byHelper)this.ask(!!cell,...cell||best);
      else if(cell)this.bush(...cell);
      else this.job={key:best[0]+best[1]*4096,work:this.paint(...best)};
    }while(performance.now()<end);
  }
  // The first bush in a rectangle that is neither drawn nor asked for.
  bareBush(x,y,w,h,byHelper){
    const cx1=Math.min(this.cols-1,Math.floor((x+w)/T)),cy1=Math.min(this.rows-1,Math.floor((y+h)/T));
    for(let cy=Math.max(0,Math.floor(y/T));cy<=cy1;cy++)for(let cx=Math.max(0,Math.floor(x/T));cx<=cx1;cx++)
      if(this.bushy[cx+cy*this.cols]&&!this.hasBush(cx,cy)&&!(byHelper&&this.asked.has('b'+cx+','+cy)))return [cx,cy];
    return null;
  }
  hasBush(cx,cy){return this.bushArt.has(cx+cy*this.cols)}
  // A quick stand-in for a square that is not painted yet: the map's open ground, and a flat
  // colour on the cells that are something else.
  sketch(c,kx,ky){
    if(!this.spare){
      const {ground}=this.theme, blank=new Map2D({cols:6,rows:6,land:()=>ground,theme:this.theme,mode:this.mode,walls:[],seed:this.seed});
      this.spare=blank.chunk(1,1).canvas;
    }
    const x0=kx*CHUNK,y0=ky*CHUNK,x1=Math.min(this.w,x0+CHUNK),y1=Math.min(this.h,y0+CHUNK), own=CODE(this.theme.ground);
    c.drawImage(this.spare,0,0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);
    for(let y=y0;y<y1;y+=T)for(let x=x0;x<x1;x+=T){
      const code=this.under[(x>>6)+(y>>6)*this.cols];
      if(code!==own&&FLAT[code]){c.fillStyle=FLAT[code];c.fillRect(x,y,T,T);}
    }
  }

  // What the ground is at every pixel of the square: natural kinds meet along soft, wavy lines
  // (cell corners rounded, stairs of cells turned into slopes), floors keep straight edges with
  // grass or sand creeping over them. `deep` is about how many px it is to the next kind (0..32).
  classify(x0,y0,kind,deep){
    const {n8,n16,n16b,n32,n32b}=tex, {cols,rows,under,soft}=this;
    kind.fill(0);deep.fill(0);
    const code=(ax,ay)=>ax<0||ay<0||ax>=cols||ay>=rows?0:under[ax+ay*cols];
    for(let cy=Math.max(0,y0>>6);cy<rows&&cy*T<y0+SIDE;cy++)for(let cx=Math.max(0,x0>>6);cx<cols&&cx*T<x0+SIDE;cx++){
      const own=under[cx+cy*cols], ja=Math.max(0,cy*T-y0),jb=Math.min(SIDE,cy*T+T-y0),ka=Math.max(0,cx*T-x0),kb=Math.min(SIDE,cx*T+T-x0);
      let same=true,creep=false;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const o=code(cx+dx,cy+dy);
        if(o&&o!==own&&soft[o])same=false;
        if((!dx||!dy)&&(o===G||o===S_))creep=true;
      }
      if(soft[own]?same:!creep||own===F||own===C||own===ME||own===X){
        for(let j=ja;j<jb;j++){kind.fill(own,ka+j*SIDE,kb+j*SIDE);deep.fill(32,ka+j*SIDE,kb+j*SIDE)}
        continue;
      }
      if(!soft[own]){
        for(let j=ja;j<jb;j++)for(let k=ka;k<kb;k++){
          const x=x0+k,y=y0+j,t=(x&M)+(y&M)*N,u=x&63,v=y&63, reach=(n8[t]-96)*.055+(n16[t]-128)*.03;
          let c=own,gap=32;
          if(u<reach||63-u<reach||v<reach||63-v<reach)for(const [d,ox,oy] of [[u,-1,0],[63-u,1,0],[v,0,-1],[63-v,0,1]]){
            if(d>=reach)continue;
            const o=code(cx+ox,cy+oy);
            if(o===G||o===S_){c=o;gap=1;break}
          }
          kind[k+j*SIDE]=c;deep[k+j*SIDE]=gap;
        }
        continue;
      }
      const at=(ax,ay)=>{const c=code(ax<0?0:ax>=cols?cols-1:ax,ay<0?0:ay>=rows?rows-1:ay);return soft[c]?c:own};
      const REACH=20;  // the waviness below moves a point by less than this
      for(let jj=ja;jj<jb;jj+=16)for(let kk=ka;kk<kb;kk+=16){
       const j1=Math.min(jb,jj+16),k1=Math.min(kb,kk+16);
       const ca=Math.floor((x0+kk-REACH)/T-.5),cb=Math.floor((x0+k1+REACH)/T-.5)+1,ra=Math.floor((y0+jj-REACH)/T-.5),rb=Math.floor((y0+j1+REACH)/T-.5)+1;
       let calm=true;
       for(let b=ra;b<=rb&&calm;b++)for(let a=ca;a<=cb;a++)if(at(a,b)!==own){calm=false;break}
       if(calm){for(let j=jj;j<j1;j++){kind.fill(own,kk+j*SIDE,k1+j*SIDE);deep.fill(32,kk+j*SIDE,k1+j*SIDE)}continue}
       for(let j=jj;j<j1;j++)for(let k=kk;k<k1;k++){
        const x=x0+k,y=y0+j,t=(x&M)+(y&M)*N,i=k+j*SIDE;
        const wx=x+(n32[t]-128)*.07+(n16[t]-128)*.05+(n8[t]-128)*.022, wy=y+(n32b[t]-128)*.07+(n16b[t]-128)*.05+(n8[((x+77)&M)+(y&M)*N]-128)*.022;
        const u=wx/T-.5,v=wy/T-.5, ix=Math.floor(u),iy=Math.floor(v), fx=u-ix,fy=v-iy;
        const c0=at(ix,iy),c1=at(ix+1,iy),c2=at(ix,iy+1),c3=at(ix+1,iy+1);
        if(c0===c1&&c1===c2&&c2===c3){kind[i]=c0;deep[i]=32;continue}
        const w0=(1-fx)*(1-fy),w1=fx*(1-fy),w2=(1-fx)*fy,w3=fx*fy;
        // Add up the weight of each kind; the heaviest wins.
        let a0=w0,a1=w1,a2=w2,a3=w3;
        if(c1===c0){a0+=a1;a1=0}
        if(c2===c0){a0+=a2;a2=0}else if(c2===c1){a1+=a2;a2=0}
        if(c3===c0){a0+=a3;a3=0}else if(c3===c1){a1+=a3;a3=0}else if(c3===c2){a2+=a3;a3=0}
        let best=c0,top=a0,next=0;
        if(a1>top){next=top;top=a1;best=c1}else if(a1>next)next=a1;
        if(a2>top){next=top;top=a2;best=c2}else if(a2>next)next=a2;
        if(a3>top){next=top;top=a3;best=c3}else if(a3>next)next=a3;
        kind[i]=best;deep[i]=(top-next)*32;
       }
      }
    }
  }

  // Ground colour before shadows and walls.
  shade(x0,y0,kind,deep,pix){
    const {n8,n16,n16b,n32,n32b,n64,slab,bigSlab,crypt,cobble,board,deck}=tex, {cols}=this;
    const seed=this.seed;
    for(let j=PAD;j<PAD+CHUNK;j++)for(let k=PAD,i=PAD+j*SIDE;k<PAD+CHUNK;k++,i++){
      const code=kind[i];
      if(!code){pix[i]=pack(12,10,20);continue}
      const x=x0+k,y=y0+j, t=(x&M)+(y&M)*N, far=((x>>2)&M)+((y>>2)&M)*N;
      // Large calm patches first, then smaller ones, and a ragged edge between the steps.
      const v=n64[t]*.34+n32[t]*.3+n16[far]*.2+n8[t]*.16;
      let c;
      switch(code){
        case G:{
          // Patches bent by a second noise, so no straight sides show.
          const q=(x+(n16[t]>>3)&M)+((y+(n16b[t]>>3))&M)*N, p=n64[q]*.42+n32[q]*.38+n8[t]*.2;
          c=GRASS[p<100?0:p<131?1:p<161?2:3];
          break;
        }
        case R:case D: if(code===R&&this.soft[R]||code===D){
          if(code===D&&this.mode==='explore'){
            let l=v<106?1:v<134?2:v<160?3:4;
            if(n16b[t]>188)l++;
            c=RAMP.cave[l];break;
          }
          if(code===D){
            // Furrows along x.
            const f=(y+((n16[t]-128)*.02|0)+48)%12;
            let l=f<2?0:f<4?1:f<8?2:f<11?4:3;
            if(n8[t]>172&&l<4)l++;
            c=RAMP.soil[deep[i]<4?Math.min(2,l):l];break;
          }
          let l=v<106?2:v<134?3:v<162?4:5;
          if(deep[i]<5)l=Math.max(1,l-1);
          if(n16b[t]>186&&deep[i]>8)l=Math.min(5,l+1);
          c=RAMP.dirt[l];break;
        }{
          const q=(x&255)+(y&255)*256, e=cobble.level[q], tone=hash(cobble.id[q],(x>>8)+(y>>8)*31,3);
          let l=e===0?0:e===1?2:(tone<.3?2:tone<.72?3:4)+(e===3?1:0);
          if(v<100&&l>1)l--;
          c=e===0&&n16[t]>150&&this.mode!=='explore'?RAMP.grass[1]:RAMP.cobble[l];
          break;
        }
        case S_:{
          let l=v<98?2:v<134?3:v<168?4:5;
          // Wind ripples in drifts.
          const drift=n32b[t];
          if(drift>140&&n16[t]>104){
            const f=(y+n64[t]*.16+n32[t]*.1+x*.1)%11;
            if(f<1.4)l=Math.min(5,l+1);else if(f<2.8)l=Math.max(2,l-1);
          }
          c=RAMP.sand[l];break;
        }
        case W_:{
          const d=deep[i]+(n16[t]-128)*.045;
          let l=d<3.5?5:d<8?4:d<15?3:d<24?2:n32[t]>146?1:0;
          if(l>1&&l<5&&Math.abs(n16b[t]-128)<5&&n32b[t]>104)l++;
          else if(l<2){const f=(y+(n32b[t]>>3))%9;if(f<1&&hash(x>>4,y+(n32b[t]>>3),63)<.3)l++;}
          c=RAMP.water[l];
          break;
        }
        case TILE:case O:case K:{
          const tile=code===TILE?bigSlab:code===O?slab:crypt, r=code===TILE?RAMP.stone:code===O?RAMP.slab:RAMP.crypt;
          const q=(x&255)+(y&255)*256, e=tile.level[q], tone=hash(tile.id[q],(x>>8)+(y>>8)*31,seed&7);
          let l=e===0?0:e===1?1:(tone<.24?2:tone<.74?3:4)+(e===3?1:0);
          if(v<98&&l>1)l--;
          c=r[l];
          if(e<2&&n16[t]>(code===K?176:168))c=code===K?MOSS[2]:RAMP.grass[e+1];
          break;
        }
        case F:c=RAMP.wood[Math.max(0,board[(x&255)+(y&255)*256]-(v<96?1:0))];break;
        case C:{
          const a=(x&15)-8,b=(y&15)-8, m=Math.abs(a)+Math.abs(b);
          let l=m<3?3:m===6||m===7?1:2;
          if(n16[t]<86)l=Math.max(0,l-1);
          c=RAMP.rug[l];break;
        }
        case X:{
          const cx=x>>6,cy=y>>6,cell=(ax,ay)=>ax>=0&&ay>=0&&ax<cols&&ay<this.rows&&this.under[ax+ay*cols]===W_;
          const across=cell(cx-1,cy)||cell(cx+1,cy), s=across?x:y, r=across?y:x, p=s>>3, q=s&7, u=r&63;
          const tone=2+(hash(p,across?cy:cx,57)*3|0);
          let l=q===7?0:q===0?tone+1:tone;
          if(q>0&&q<7&&hash(r>>3,s,59)<.12)l--;
          if((u===6||u===57)&&(q===3||q===4))l=0;
          c=RAMP.plank[l];
          break;
        }
        case ME:{
          const cx=x>>6,cy=y>>6, pick=hash(cx,cy,seed+61), id=pick<.3?0:pick<.5?1:pick<.62?2:pick<.76?3:pick<.88?4:pick<.93?5:pick<.975?6:7;
          const e=deck[id][(x&63)+(y&63)*T];
          c=e<7?RAMP.steel[Math.max(0,e-(v<96&&e>1?1:0))]:LAMP[e-7];
          break;
        }
        default:c=RAMP.slab[2];
      }
      pix[i]=c;
    }
  }

  // Where kinds meet: a bank above water, a lip of turf over dirt and stone, foam, trim, rails.
  borders(x0,y0,kind,deep,pix){
    const {n8,n16b}=tex, up=SIDE;
    const only=kind[0];
    if(kind.every(c=>c===only))return;
    for(let j=PAD;j<PAD+CHUNK;j++)for(let k=PAD;k<PAD+CHUNK;k++){
      const i=k+j*SIDE, code=kind[i];
      if(!code)continue;
      const x=x0+k,y=y0+j,t=(x&M)+(y&M)*N;
      if(code===W_){
        if(deep[i]>30&&kind[i-up*8]===W_)continue;
        let d=0;
        for(let q=1;q<=8;q++){const o=kind[i-up*q];if(o&&o!==W_){d=q;break}}
        if(d){
          const o=kind[i-up*d], wood=o===X, rock=o===TILE||o===O||o===K||o===ME;
          const r=wood?RAMP.plank:rock?RAMP.stone:o===S_?RAMP.sand:RAMP.dirt;
          if(d<=5)pix[i]=wood?r[d<2?2:d===5?0:1]:r[d<2?(rock?3:2):d<4?1:0];
          else pix[i]=RAMP.water[d===6?1:2];
        }else if(deep[i]<2.4&&n8[t]>84)pix[i]=RAMP.water[6];
        continue;
      }
      if(code===G){
        const a=kind[i+up],b=kind[i+up*2],c2=kind[i+up*3];
        if(a&&a!==G)pix[i]=RAMP.grass[1];
        else if(b&&b!==G)pix[i]=RAMP.grass[(n8[t]>128)?1:2];
        else if(c2&&c2!==G)pix[i]=RAMP.grass[5];
        else if(kind[i-up]&&kind[i-up]!==G||kind[i-1]&&kind[i-1]!==G)pix[i]=RAMP.grass[6];
        continue;
      }
      // Turf stands a little higher than the ground beside it.
      const a=kind[i-up],b=kind[i-up*2];
      if((a===G||b===G)&&code!==C)pix[i]=shaded(pix[i],a===G?.46:.28);
      else if(kind[i-1]===G&&code!==C)pix[i]=shaded(pix[i],.24);
      if(code===S_&&deep[i]<9){
        // Wet sand by the water.
        let wet=false;for(const o of [i+up*6,i-up*6,i+6,i-6,i+up*3,i-up*3,i+3,i-3])if(kind[o]===W_){wet=true;break}
        if(wet)pix[i]=mixed(pix[i],70,62,66,.34);
      }else if(code===C||code===X){
        const near=(dx,dy)=>{const o=kind[i+dx+dy*up];return o&&o!==code};
        if(code===C){
          if(near(1,0)||near(-1,0)||near(0,1)||near(0,-1))pix[i]=RAMP.rug[0];
          else if(near(2,0)||near(-2,0)||near(0,2)||near(0,-2)||near(3,0)||near(-3,0)||near(0,3)||near(0,-3))pix[i]=RAMP.rug[(x+y)%9<2?6:5];
        }else for(const q of [1,2,3]){
          if([[q,0],[-q,0],[0,q],[0,-q]].some(([dx,dy])=>kind[i+dx+dy*up]===W_)){pix[i]=RAMP.plank[q===1?1:q===2?5:6];break}
        }
      }
    }
  }

  // Small things: one try per 16 px of ground, the same for every chunk that sees the spot.
  scatter(x0,y0,kind,deep,pix,wall){
    const {n32,n32b,n16}=tex, seed=this.seed, step=16;
    const put=(name,x,y,h)=>{
      const art=stamps[name][(h*997|0)%stamps[name].length], px=x-x0-(art.w>>1), py=y-y0-art.h+1;
      for(const [dx,dy,c] of art.px){const a=px+dx,b=py+dy;if(a>=0&&b>=0&&a<SIDE&&b<SIDE)pix[a+b*SIDE]=c}
    };
    for(let gy=Math.floor(y0/step);gy<=(y0+SIDE)/step;gy++)for(let gx=Math.floor(x0/step);gx<=(x0+SIDE)/step;gx++){
      const h=hash(gx,gy,seed+101),h2=hash(gx,gy,seed+102),h3=hash(gx,gy,seed+103);
      const x=gx*step+(h2*step|0),y=gy*step+(h3*step|0),k=x-x0,j=y-y0;
      if(k<4||j<4||k>=SIDE-4||j>=SIDE-4)continue;
      const i=k+j*SIDE,code=kind[i],d=deep[i],t=(x&M)+(y&M)*N;
      if(!code||wall[i]||wall[i-6*SIDE])continue;
      const cell=(x>>6)+(y>>6)*this.cols, wild=n32[t];
      if(code===G){
        if(this.bushy[cell])continue;
        const wet=[24,-24,24*SIDE,-24*SIDE].some(o=>kind[i+o]===W_);
        if(wet&&h<.34){put('reed',x,y,h2);continue}
        if(n32b[t]>158&&h<.55){  // a patch of flowers, one colour a patch
          const kindOf=['daisy','poppy','bell','butter'][hash(x>>7,y>>7,seed+5)*4|0];
          put(kindOf,x,y,h2);if(h<.3)put(kindOf,x+6,y+5,h3);if(h<.16)put(kindOf,x-5,y+6,h2+h3);
        }else if(h<(wild>132?.52:.2))put('tuft',x,y,h2);
        else if(h<.7)put('blade',x,y,h2);
        else if(h>.982)put('stone',x,y,h2);
        else if(h>.972&&wild>128)put('shroom',x,y,h3);
      }else if(code===R&&this.soft[R]){
        if(d>4&&h<.16)put('pebble',x,y,h2);else if(h>.985&&d>8)put('stone',x,y,h2);
      }else if(code===D&&this.mode==='explore'){
        if(h<.1)put('pebble',x,y,h2);else if(h>.978)put('crystal',x,y,h2);else if(h>.955)put('stone',x,y,h2);
      }else if(code===S_){
        const byWater=[20,-20,20*SIDE,-20*SIDE].some(o=>kind[i+o]===W_);
        if(byWater){if(h<.07)put('shell',x,y,h2);}
        else if(h<.055)put('pebble',x,y,h2);else if(h>.985)put('stone',x,y,h2);else if(h>.965&&this.theme.ground!=='s')put('tuft',x,y,h2);
      }else if(code===W_){
        if(d>5&&d<24&&h<.13&&n32b[t]>120&&this.theme.ground==='g')put('lily',x,y,h2);
      }else if(code===K||code===O){
        if(h>.985)put(code===K?'bone':'pebble',x,y,h2);
        else if(h>.955)put('pebble',x,y,h2);
      }else if(code===TILE&&this.mode!=='explore'){
        if(h>.985&&n16[t]>130)put('leafdrop',x,y,h2);
      }
    }
    // Crops in rows on the furrows; one crop a field.
    if(this.mode!=='explore')for(let gy=Math.floor(y0/12);gy<=(y0+SIDE)/12;gy++)for(let gx=Math.floor(x0/8);gx<=(x0+SIDE)/8;gx++){
      const x=gx*8+4,y=gy*12-37,k=x-x0,j=y-y0;
      if(k<4||j<8||k>=SIDE-4||j>=SIDE-2)continue;
      const i=k+j*SIDE;
      if(kind[i]!==D||deep[i]<6||wall[i]||wall[i-6*SIDE])continue;
      const crop=hash(Math.floor(x/384),Math.floor(y/320),seed+7), h=hash(gx,gy,seed+104);
      if(crop<.42){if(h<.93)put('wheat',x+(h*3|0)-1,y,hash(gx,gy,8));}
      else if(crop<.72){if(gx%2===0&&h<.9)put('cabbage',x,y,h);}
      else if(crop<.9&&gx%2===0&&h<.85)put('carrot',x,y,h);
    }
  }

  // How deep (x, y) lies in a bush, 0 outside: cells with round corners, diagonal gaps filled in.
  leafy(x,y){
    const {cols,rows,bushy}=this, u=x/T-.5,v=y/T-.5,ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy;
    const at=(a,b)=>a<0||b<0||a>=cols||b>=rows?0:bushy[a+b*cols];
    const k=at(ix,iy)*(1-fx)*(1-fy)+at(ix+1,iy)*fx*(1-fy)+at(ix,iy+1)*(1-fx)*fy+at(ix+1,iy+1)*fx*fy;
    return k>.5||k>.34&&at(Math.floor(x/T),Math.floor(y/T))?k:0;
  }

  // A round tuft of leaves (or a rock) into a w x h buffer, lit from the upper left.
  clump(buf,w,h,cx,cy,r,colours,rock=false){
    const {leaf,n8}=tex, ox=this.ox,oy=this.oy, last=colours.length-1, sy=rock?1.32:1.12, dark=1/r;
    const xa=Math.max(0,Math.ceil(cx-r-2)),xb=Math.min(w-1,Math.floor(cx+r+2)),ya=Math.max(0,Math.ceil(cy-r-2)),yb=Math.min(h-1,Math.floor(cy+r+2));
    for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){
      const dx=x-cx,dy=y-cy,wx=x+ox,wy=y+oy, d=dx*dx+dy*dy*sy;
      const edge=r+(n8[((wx*3)&M)+((wy*3)&M)*N]-128)*(rock?.012:.02);
      if(d>edge*edge)continue;
      const light=-(dx*.55+dy*.83)*dark, rim=d>(edge-1.25)*(edge-1.25);
      let l;
      if(rock)l=rim?(light>.2?5:1):2.9+(Math.round(light*2.2)/2.2+(n8[(wx&M)+(wy&M)*N]-128)*.005)*2.3;
      else{
        l=2.15+light*1.9+leaf[(wx&127)+(wy&127)*128]*.85;
        if(rim)l=light>.35?l+.4:light<-.1?0:l-1;
      }
      buf[x+y*w]=colours[l<0?0:l>last?last:Math.round(l)];
    }
  }

  // Which walls stand over the square: material + 1, + 64 when it runs along x.
  wallMask(x0,y0,wall){
    wall.fill(0);
    const near=this.pieces.filter(p=>p.x<x0+SIDE&&p.x+p.w>x0&&p.y-RISE<y0+SIDE&&p.y+p.h>y0);
    for(const p of near){
      const id=MATS.indexOf(p.name)+1+(p.horiz?64:0);
      const xa=Math.max(0,p.x-x0),xb=Math.min(SIDE,p.x+p.w-x0),ya=Math.max(0,p.y-RISE-y0),yb=Math.min(SIDE,p.y+p.h-y0);
      for(let y=ya;y<yb;y++)wall.fill(id,xa+y*SIDE,xb+y*SIDE);
    }
    return near;
  }

  // Shadows of walls and bushes on the ground, contact dark along walls, neon light by steel walls.
  shadows(x0,y0,kind,pix,wall,bush,any){
    if(!any)return;
    const run=this.run??=new Uint8Array(SIDE*SIDE), near=this.near??=new Uint8Array(SIDE*SIDE);
    const neon=this.theme.border==='metal';
    for(let j=0,i=0;j<SIDE;j++)for(let k=0;k<SIDE;k++,i++){
      let s=0;
      if(j&&k){
        const o=i-SIDE-1;
        s=wall[o]?SHADOW:bush[o]?8:0;
        if(run[o]>s+1)s=run[o]-1;
      }
      run[i]=s;
      near[i]=wall[i]?0:Math.min(16,j?near[i-SIDE]+1:16,k?near[i-1]+1:16);
    }
    for(let i=SIDE*SIDE-1;i>=0;i--){
      const k=i%SIDE;
      if(!wall[i]){
        if(i+SIDE<SIDE*SIDE&&near[i+SIDE]+1<near[i])near[i]=near[i+SIDE]+1;
        if(k<SIDE-1&&near[i+1]+1<near[i])near[i]=near[i+1]+1;
      }
      if(wall[i]||!kind[i]||k<PAD||k>=PAD+CHUNK||i<PAD*SIDE||i>=(PAD+CHUNK)*SIDE)continue;
      let dark=run[i]?(run[i]>2?.38:.2):0;
      if(near[i]===1)dark=Math.max(dark+.18,.42);else if(near[i]<4)dark+=.1;
      if(dark)pix[i]=shaded(pix[i],Math.min(.62,dark));
      if(neon&&near[i]<13&&kind[i]!==W_)pix[i]=mixed(pix[i],64,214,255,[.2,.2,.17,.14,.115,.095,.075,.06,.045,.034,.024,.016,.01][near[i]]);
    }
  }

  // Tops and fronts of the walls.
  walls(x0,y0,pix,wall,near){
    const {n8,n16,n32}=tex, up=SIDE;
    for(const p of near)for(let j=Math.max(PAD,p.y-RISE-y0);j<Math.min(PAD+CHUNK,p.y+p.h-y0);j++)for(let k=Math.max(PAD,p.x-x0);k<Math.min(PAD+CHUNK,p.x+p.w-x0);k++){
      const i=k+j*SIDE, id=wall[i];
      if(!id)continue;
      const name=MATS[(id&63)-1], horiz=id>63;
      if(name==='hedge'||name==='cave')continue;
      const r=WALL[name], x=x0+k,y=y0+j,t=(x&M)+(y&M)*N, top=wall[i+up*FACE]>0;
      const left=!wall[i-1],right=!wall[i+1],above=!wall[i-up];
      let c;
      if(top){
        // Seen from above: a lit edge, blocks along the wall.
        const s=horiz?x:y, off=horiz?0:9;
        if(name==='fence'){
          // Sharpened logs side by side.
          const a=(s+off&7)-3.5, row=horiz?this.fromTop(wall,i)-5:((x&7)-3.5), d=horiz?Math.hypot(a,row*.8):Math.hypot(a,row);
          c=horiz?(row<-4?r[1]:d<1.6?r[6]:d<3.2?r[5]:d<4.1?r[3]:r[row>2?2:1]):(d<1.4?r[6]:d<3?r[5]:d<3.9?r[4]:r[1]);
          if(horiz&&row>3)c=r[Math.abs(a)<1?4:Math.abs(a)<2.6?3:1];
          pix[i]=c;continue;
        }
        const size=name==='castle'?16:name==='brick'?12:name==='metal'?64:22, q=(s+off)%size, block=Math.floor((s+off)/size), tone=hash(block,horiz?1:2,73);
        let l=4;
        if(name!=='metal'){if(tone<.28)l=3.6;else if(tone>.8)l=4.6;if(n8[t]>176)l+=.7;else if(n8[t]<72)l-=.8;}
        l=Math.round(l);
        if(q===0&&name!=='brick')l=2;else if(q===1&&name!=='brick'&&name!=='metal')l=5;
        if(name==='brick'){
          const m=horiz?this.fromTop(wall,i):this.fromLeft(wall,i), row=Math.floor(m/6), z=(s+(row%2?6:0))%12;
          l=m%6===5||z===0?2:z===1||m%6===0?5:hash(Math.floor((s+(row%2?6:0))/12),row,79)>.6?3:4;
        }
        if(above)l=6;else if(!wall[i-up*2])l=5;else if(left)l=6;else if(right)l=3;
        if(!wall[i+up*(FACE+1)])l=above?5:Math.max(5,l);   // the front lip catches light
        c=r[l];
        if(name==='castle'&&horiz){
          // Battlements: every other block stands higher.
          if(block%2===0){if(q>1&&q<14&&!above&&wall[i+up*(FACE+2)])c=r[q<3?6:5]}
          else if(wall[i+up*(FACE+1)]&&!above)c=r[3];
        }else if(name==='castle'){if(block%2===0?q>1&&q<14&&!left&&!right:false)c=r[5];else if(!left&&!right)c=r[3];}
        if(name==='metal'){
          const mid=horiz?this.fromTop(wall,i):this.fromLeft(wall,i);
          if(mid===5||mid===6)c=q<4||q>60?r[2]:LAMP[mid===5?4:5];
          else if(mid===4||mid===7)c=r[2];
          else if((q===8||q===9||q===54||q===55)&&(mid===2))c=r[6];
        }
        if((name==='mossy'||name==='stone'&&this.theme.ground==='g')&&n16[t]>(name==='mossy'?142:172))c=RAMP.grass[n8[t]>150?5:n8[t]>110?4:3];
        else if(name==='dungeon'&&n16[t]+(n8[t]>>2)>226)c=n8[t]>140?MOSS[1]:MOSS[0];
      }else{
        // The front: two courses of stone, darker towards the foot.
        let b=1;while(b<=FACE&&wall[i+up*b])b++;
        const f=FACE-b+1;   // 1 under the lip .. FACE at the foot
        if(name==='fence'){const a=(x&7)-3.5;c=r[Math.abs(a)>3?0:a<-1?4:a<1?3:2];if(f>=FACE-1)c=r[1];}
        else if(name==='metal'){
          c=r[f===1?1:f<=6?2:1];if(f===4&&(x&31)>=8&&(x&31)<24)c=LAMP[6];else if(f===5&&(x&31)>=8&&(x&31)<24)c=LAMP[7];if((x&63)===0)c=r[0];
        }else{
          const w=name==='brick'?10:18, h=name==='brick'?3:5, row=Math.floor((f-1)/h), q=(x+(row%2?w>>1:0))%w;
          let l=f<=h?2.6:2;if(hash(Math.floor((x+(row%2?w>>1:0))/w),row,77)>.6)l+=.6;
          if((f-1)%h===h-1||q===0)l=1;else if((f-1)%h===0)l+=.7;
          if(f===1)l=1;if(f>=FACE)l=0;
          c=r[Math.round(l)];
          if(name==='mossy'&&n16[t]>158&&f<6)c=RAMP.grass[f<3?3:2];
          else if((name==='stone'||name==='castle')&&this.theme.ground==='g'&&n32[t]>168&&n8[t]>120)c=RAMP.grass[f<4?3:1];
        }
        if(left)c=r[3];
      }
      pix[i]=c;
    }
    // Hedges and rock walls: rows of clumps, back to front.
    const soft=near.filter(p=>LEAFY.has(p.name)||ROCKY.has(p.name));
    if(!soft.length)return;
    this.ox=x0;this.oy=y0;
    const list=[];
    for(const p of soft){
      const rock=ROCKY.has(p.name), g=rock?11:9, colours=rock?WALL.cave:LEAF.hedge;
      const gx0=Math.floor(p.x/g),gx1=Math.floor((p.x+p.w-1)/g),gy0=Math.floor(p.y/g),gy1=Math.floor((p.y+p.h-1)/g);
      for(let gy=gy0;gy<=gy1;gy++)for(let gx=gx0;gx<=gx1;gx++){
        const a=hash(gx,gy,201),b=hash(gx,gy,202);
        const cx=Math.max(p.x+3,Math.min(p.x+p.w-4,gx*g+2+a*(g-4))),cy=Math.max(p.y+4,Math.min(p.y+p.h-5,gy*g+2+b*(g-4)));
        list.push([cx,cy,(rock?8:7)+a*2,colours,rock]);
      }
    }
    list.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
    for(const [cx,cy,r,colours] of list)this.clump(pix,SIDE,SIDE,cx-x0,cy-y0+3,r*.98,colours.subarray(0,3),false);
    for(const [cx,cy,r,colours,rock] of list)this.clump(pix,SIDE,SIDE,cx-x0,cy-y0-4,r,colours,rock);
  }
  fromTop(wall,i){let n=0;while(n<24&&wall[i-SIDE*(n+1)])n++;return n}
  fromLeft(wall,i){let n=0;while(n<24&&wall[i-(n+1)])n++;return n}

  // A generator: it stops after every step so `ahead` can spread one square over several frames.
  *paint(kx,ky){
    const x0=kx*CHUNK-PAD,y0=ky*CHUNK-PAD, size=SIDE*SIDE;
    const kind=this.kind??=new Uint8Array(size), deep=this.deep??=new Float32Array(size), pix=this.pix??=new Uint32Array(size);
    const wall=this.wall??=new Uint8Array(size), bush=this.bushMask??=new Uint8Array(size);
    this.classify(x0,y0,kind,deep);yield;
    this.shade(x0,y0,kind,deep,pix);yield;
    this.borders(x0,y0,kind,deep,pix);yield;
    const near=this.wallMask(x0,y0,wall);
    this.scatter(x0,y0,kind,deep,pix,wall);
    const shady=this.litter(x0,y0,pix,bush);
    if(this.stairs)this.paintStairs(x0,y0,pix);
    yield;
    this.shadows(x0,y0,kind,pix,wall,bush,near.length||shady);yield;
    this.walls(x0,y0,pix,wall,near);yield;
    // Cut the middle out.
    const w=Math.min(CHUNK,this.w-kx*CHUNK),h=Math.min(CHUNK,this.h-ky*CHUNK);
    const px=new Uint32Array(w*h);
    for(let y=0;y<h;y++)px.set(pix.subarray(PAD+(y+PAD)*SIDE,PAD+(y+PAD)*SIDE+w),y*w);
    return {w,h,px,water:this.waves(x0,y0,w,h,kind,deep,wall)};
  }

  // Dark litter under the bushes; on a steel deck, a planter with soil.
  litter(x0,y0,pix,bush){
    const {n8}=tex, {cols,rows,bushy}=this, deck=this.theme.ground==='m', has=(a,b)=>a>=0&&b>=0&&a<cols&&b<rows&&bushy[a+b*cols];
    let some=false;
    bush.fill(0);
    for(let cy=Math.floor(y0/T)-1;cy<=(y0+SIDE)/T;cy++)for(let cx=Math.floor(x0/T)-1;cx<=(x0+SIDE)/T;cx++){
      let any=false;
      for(let dy=-1;dy<=1&&!any;dy++)for(let dx=-1;dx<=1;dx++)if(has(cx+dx,cy+dy)){any=true;break}
      if(!any)continue;
      some=true;
      const own=has(cx,cy);
      for(let y=Math.max(y0,cy*T);y<Math.min(y0+SIDE,cy*T+T);y++)for(let x=Math.max(x0,cx*T);x<Math.min(x0+SIDE,cx*T+T);x++){
        const i=x-x0+(y-y0)*SIDE;
        if(deck&&own){
          const u=x&63,v=y&63, d=Math.min(has(cx-1,cy)?64:u,has(cx+1,cy)?64:63-u,has(cx,cy-1)?64:v,has(cx,cy+1)?64:63-v);
          pix[i]=d<1?RAMP.steel[0]:d<4?RAMP.steel[d===1&&(u<=v||v<4)?6:4]:d<5?RAMP.steel[0]:RAMP.soil[n8[(x&M)+(y&M)*N]>130?1:0];
          if(d>8)bush[i]=1;
        }else if(this.leafy(x,y)>.36+(n8[(x&M)+(y&M)*N]-128)*.0012){bush[i]=1;pix[i]=shaded(pix[i],.36);}
      }
    }
    return some;
  }

  // Four frames of foam rolling in and glints on open water, or null when the square is dry.
  waves(x0,y0,w,h,kind,deep,wall){
    let wet=false;
    for(let y=0;y<h&&!wet;y+=4)for(let x=0;x<w;x+=4)if(kind[PAD+x+(PAD+y)*SIDE]===W_){wet=true;break}
    if(!wet)return null;
    const {n16b,n8,n32}=tex, frames=[], foam=pack(214,240,232,190), soft=pack(150,210,214,120), glint=pack(190,232,238,200);
    for(let f=0;f<FRAMES;f++){
      const out=new Uint32Array(w*h), at=9-f*2.1;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=PAD+x+(PAD+y)*SIDE;
        if(kind[i]!==W_||wall[i]||deep[i]>=30)continue;
        if(kind[i-SIDE*6]!==W_||kind[i-SIDE*3]!==W_)continue;  // the bank's shade
        const t=(x+x0+PAD&M)+(y+y0+PAD&M)*N, d=deep[i]+(n8[t]-128)*.02;
        if(Math.abs(d-at)<.75&&n16b[t]>(f===0?150:104))out[x+y*w]=f===3?foam:soft;
      }
      for(let gy=Math.floor((y0+PAD)/12)-1;gy<=(y0+PAD+h)/12;gy++)for(let gx=Math.floor((x0+PAD)/22)-1;gx<=(x0+PAD+w)/22;gx++){
        const a=hash(gx,gy,301), phase=(a*7|0);
        if(phase!==f&&phase!==(f+1)%FRAMES)continue;
        const px=gx*22+(hash(gx,gy,302)*14|0)-x0-PAD,py=gy*12+(hash(gx,gy,303)*8|0)-y0-PAD, len=phase===f?4+(a*29%4|0):2;
        for(let q=0;q<len;q++){
          const x=px+q,y=py;if(x<0||y<0||x>=w||y>=h)continue;
          const i=PAD+x+(PAD+y)*SIDE;
          if(kind[i]!==W_||wall[i]||deep[i]<9)continue;
          out[x+y*w]=phase===f?glint:soft;
        }
      }
      frames.push(out);
    }
    return frames;
  }

  // Thám Hiểm: the stairs the heroes came down.
  paintStairs(x0,y0,pix){
    const sx=this.stairs[0]*T+8-x0,sy=this.stairs[1]*T+6-y0, r=RAMP.stone;
    const set=(x,y,c)=>{if(x>=0&&y>=0&&x<SIDE&&y<SIDE)pix[x+y*SIDE]=c};
    for(let y=-3;y<53;y++)for(let x=-4;x<52;x++){
      const rim=x<0||x>=48||y<0;
      if(rim){set(sx+x,sy+y,x===-4||x===51||y===-3?r[0]:x<-1||x>49?r[4]:r[2]);continue}
      const step=Math.floor(y/8),q=y%8, l=Math.max(0,Math.min(6,step-1+(q===0?1:q===7?-2:0)));
      set(sx+x,sy+y,shaded(r[l],Math.max(0,.55-step*.1)));
    }
  }

  // The leaves over one bush cell: {canvas, x, y}. Bush cells that touch share one canopy: every
  // pixel belongs to the nearest cell, so a see-through cell never overlaps its neighbour.
  bush(cx,cy){return this.bushArt.get(cx+cy*this.cols)||this.keepBush(cx,cy,this.leaves(cx,cy))}
  keepBush(cx,cy,{px,w,h,x,y}){
    const made={canvas:toCanvas(px,w,h),x,y};
    this.bushArt.set(cx+cy*this.cols,made);
    if(this.bushArt.size>400)this.bushArt.delete(this.bushArt.keys().next().value);
    return made;
  }
  leaves(cx,cy){
    const B=18, w=T+B*2, h=T+B*2, x0=cx*T-B,y0=cy*T-B-4, buf=new Uint32Array(w*h), kindOf=this.theme.bush, colours=LEAF[kindOf]||LEAF.leaf;
    this.ox=x0;this.oy=y0;
    const list=[],g=13;
    for(let gy=Math.floor((y0-20)/g);gy<=(y0+h+20)/g;gy++)for(let gx=Math.floor((x0-20)/g);gx<=(x0+w+20)/g;gx++){
      const a=hash(gx,gy,this.seed+401),b=hash(gx,gy,this.seed+402),x=gx*g+a*g,y=gy*g+b*g, k=this.leafy(x,y);
      if(k)list.push([x,y,7+Math.min(1,(k-.34)*2.2)*3.4+hash(gx,gy,403)*2.6,hash(gx,gy,this.seed+404)]);
    }
    list.sort((p,q)=>p[1]-q[1]||p[0]-q[0]);
    for(const [x,y,r] of list)if(!this.leafy(x,y+16))this.clump(buf,w,h,x-x0,y-y0+4,r,colours.subarray(0,3));  // the dark underside, where the bush ends
    for(const [x,y,r] of list)this.clump(buf,w,h,x-x0,y-y0-3,r,colours);
    // Dark leaves in the gaps, so nobody in a bush shows through it.
    // Only between the highest and lowest leaf of a column: the outline stays the clumps' own.
    for(let x=0;x<w;x++){
      let top=0,low=h-1;
      while(top<h&&!buf[x+top*w])top++;
      while(low>top&&!buf[x+low*w])low--;
      for(let y=top;y<low;y++)if(!buf[x+y*w]&&this.leafy(x+x0,y+y0+6))buf[x+y*w]=colours[tex.leaf[(x+x0&127)+(y+y0&127)*128]>0?2:1];
    }
    // Berries, blossom, glowing caps or lights on some clumps.
    const deco={leaf:[['#f4e9ef','#e58fb0'],['#ffe08a','#d99a35'],['#ff8f7a','#c03f45']],shrub:[['#f7e3a0','#c9833a']],mushroom:[['#d6a4ff','#8a4fd0'],['#9df3ff','#3a9fc4']],holo:[['#d8ffff','#4ee6ff']]}[kindOf]||[];
    if(deco.length){
      const flowering=hash(cx>>1,cy>>1,this.seed+405);
      if(kindOf!=='leaf'||flowering<.4){
        const [lit,dim]=deco[Math.floor(hash(cx>>1,cy>>1,406)*deco.length)].map(ink);
        for(const [x,y,r,q] of list){
          if(q>.62)continue;
          const px=Math.round(x-x0-r*.3+q*4),py=Math.round(y-y0-5-r*.2);
          for(const [dx,dy,c] of kindOf==='mushroom'?[[0,0,lit],[1,0,lit],[2,0,dim],[-1,1,dim],[0,1,lit],[1,1,dim],[2,1,dim],[3,1,dim],[1,2,ink('#e8e1ff')],[1,3,ink('#a89fc4')]]:[[0,0,lit],[1,0,lit],[0,1,lit],[1,1,dim]]){
            const a=px+dx,b=py+dy;if(a>=0&&b>=0&&a<w&&b<h&&buf[a+b*w])buf[a+b*w]=c;
          }
        }
      }
    }
    // Keep only the pixels nearer to this cell than to another bush cell.
    const gap=(ax,ay,x,y)=>{const dx=Math.max(ax*T-x,0,x-ax*T-T+1),dy=Math.max(ay*T-4-y,0,y-ay*T+4-T+1);return dx*dx+dy*dy};
    const rivals=[];
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      const ax=cx+dx,ay=cy+dy;
      if((dx||dy)&&ax>=0&&ay>=0&&ax<this.cols&&ay<this.rows&&this.bushy[ax+ay*this.cols])rivals.push([ax,ay,dy<0||dy===0&&dx<0]);
    }
    if(rivals.length)for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(!buf[x+y*w])continue;
      const mine=gap(cx,cy,x0+x,y0+y);
      for(const [ax,ay,first] of rivals){const d=gap(ax,ay,x0+x,y0+y);if(d<mine||d===mine&&first){buf[x+y*w]=0;break}}
    }
    return {px:buf,w,h,x:x0,y:y0};
  }
}

// Soft cloud shadows for open-air maps: a 512 px tile, drawn drifting over the ground.
let cloudTile=null;
function clouds(){
  if(cloudTile)return cloudTile;
  const {n64,n32}=textures(), canvas=document.createElement('canvas');canvas.width=canvas.height=N;
  const c=canvas.getContext('2d'), img=c.createImageData(N,N), out=new Uint32Array(img.data.buffer);
  const big=valueNoise(128,21);
  for(let i=0;i<N*N;i++){
    const v=big[i]*.78+n64[i]*.17+n32[i]*.05;
    out[i]=v>150?pack(18,26,58,38):v>143?pack(18,26,58,19):0;
  }
  c.putImageData(img,0,0);
  return cloudTile=canvas;
}

// The drop plane, nose to the right, and its shadow. Lit across the wings and round the hull.
let planeArt=null;
function plane(){
  if(planeArt)return planeArt;
  const S=260, h=S/2, hull=ramp('2b3046 4e5672 7a839e a3abc0 c6ccd9 e2e6ee f8f9fb'), mark=ramp('7a3218 b4511d e27a28 f6a53c ffd07a');
  const glass=ramp('17203c 24407a 4f86c6 a9dcf5'), steel=ramp('20242f 3b4152 5c6478 8a93a8');
  const pix=new Uint32Array(S*S), solid=new Uint8Array(S*S);
  const span=(x,a,b,c,d)=>a+(b-a)*Math.max(0,Math.min(1,(x-c)/(d-c)));
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const u=x-h+.5,v=y-h+.5,a=Math.abs(v);
    let c=0;
    // Wing: straight, tapering to rounded tips.
    if(a<116){
      const lead=span(a,26,14,14,116)-(a>108?(a-108)**2*.14:0), tail=span(a,-14,-6,14,116)+(a>108?(a-108)**2*.09:0);
      if(u<=lead&&u>=tail){
        const k=(u-tail)/(lead-tail);
        let l=k>.93?6:k>.72?5:k>.3?4:k>.22?2:3;
        if(a%22<1&&k<.9)l--;
        c=hull[l];
        if(a>96)c=mark[k>.85?4:k>.3?3:2];else if(a>92)c=hull[2];
        if(a>54&&a<72){const r=Math.hypot(a-63,u-3);if(r<8.5)c=r>6?hull[6]:r>3.4?mark[2]:hull[6];}
      }
    }
    // Tail plane.
    if(a<44){
      const lead=span(a,-76,-84,6,44)-(a>39?(a-39)**2*.3:0),tail=span(a,-98,-96,6,44);
      if(u<=lead&&u>=tail){const k=(u-tail)/(lead-tail);c=k>.8?hull[6]:k>.35?hull[4]:k>.25?hull[2]:hull[3];if(a>34)c=mark[k>.6?3:2];}
    }
    // Engines.
    for(const e of [36,82]){
      const d=Math.abs(a-e), r=u<8?6:u<34?7.5:7.5-(u-34)*.6;
      if(u>-14&&u<40&&d<r){const k=(v<0?-(a-e):(a-e))/r;c=u>35?steel[1]:u>30?mark[k<-.3?3:2]:hull[k<-.45?6:k<.05?5:k<.5?3:2];if(u<-6)c=steel[k<0?1:0];}
    }
    // Hull: a tube, thin at the tail, rounded at the nose.
    const r=u<-36?span(u,4,16,-102,-36):u>70?16*Math.sqrt(Math.max(0,1-((u-70)/34)**2)):16;
    if(u>-102&&u<104&&a<r){
      const k=v/r;
      let l=k<-.86?3:k<-.55?5:k<-.1?6:k<.3?5:k<.62?4:k<.85?3:2;
      if((u+110)%19<1)l=Math.max(1,l-1);
      c=hull[l];
      if(u>-60&&u<-46)c=mark[k<-.5?3:k<.2?4:k<.7?2:1];
      if(u>74&&u<88&&a<11.5){const p=(v+20)%6<1.2||u<75;c=p?hull[2]:glass[k<-.35?3:k<.15?2:1];}
      if(u>-34&&u<62&&a>9.5&&a<12.5&&((u+34)%11)<5)c=glass[v<0?2:1];
    }
    // Fin, seen from above.
    if(u>-100&&u<-62&&a<span(u,2.6,.8,-100,-62))c=v<0?hull[6]:mark[2];
    if(c){pix[x+y*S]=c;solid[x+y*S]=1;}
  }
  const rim=ink('#1a1c2c');
  for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++){const i=x+y*S;if(!solid[i]&&(solid[i-1]||solid[i+1]||solid[i-S]||solid[i+S]))pix[i]=rim;}
  const make=px=>{const cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d'),img=c.createImageData(S,S);new Uint32Array(img.data.buffer).set(px);c.putImageData(img,0,0);return cv};
  return planeArt={plane:make(pix),shadow:make(pix.map(c=>c?pack(10,16,30):0)),half:h};
}

// A round parachute in a player's colour with its lines: {img, x, y}, drawn with (x, y) at the
// jumper's feet. stage: 0 the bundle streams out, 1 a narrow bulb, 2 half open, 3 blown past its
// size, 4 and 5 open (it breathes between the two). lean -4..4: tilted towards where it flies, the
// jumper trailing behind. Seven bellied panels, a vent on top, lit from the upper left.
const canopies={}, SHAPES=[[4,30,.9],[13,34,.3],[27,37,.72],[47,30,1.08],[42,36,1],[43,35,1.02]];
const REACH=35;  // hands on the risers, above the feet
function canopy(colour,stage=4,lean=0){
  const key=colour+'|'+stage+'|'+lean;
  if(canopies[key])return canopies[key];
  const W=136,H=140, ox=W/2, oy=H-2, [hw,hh,mouth]=SHAPES[stage], out=new Uint32Array(W*H), solid=new Uint8Array(W*H);
  const [r,g,b]=rgb(colour), cloth=[[r,g,b],[248,241,226]], line=pack(38,33,56), knot=pack(214,204,188);
  const tone=(k,base)=>{const [p,q,s]=base;return k>1?pack(p+(255-p)*(k-1)|0,q+(255-q)*(k-1)|0,s+(240-s)*(k-1)|0):pack(p*k|0,q*(k*.96+.02)|0,Math.min(255,s*(k*.8+.2))|0)};
  // The hem hangs this high over the hands; the whole canopy turns about the hands.
  const up=stage===0?16:stage===1?24:27, tilt=lean*.05, cs=Math.cos(tilt), sn=Math.sin(tilt);
  const hands=oy-REACH, place=(u,v)=>[ox+u*cs-v*sn,hands+u*sn+v*cs];  // u right, v down, from the hands
  // Lines first: from the hem down to the two risers.
  const thread=(x0,y0,x1,y1,c)=>{
    const n=Math.max(1,Math.round(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));
    for(let k=0;k<=n;k++){const x=Math.round(x0+(x1-x0)*k/n),y=Math.round(y0+(y1-y0)*k/n);if(x>=0&&y>=0&&x<W&&y<H)out[x+y*W]=c;}
  };
  for(let n=0;n<=7;n++){
    const a=Math.sin((n/7-.5)*Math.PI)*.97, side=n<4?-1:1;
    const [hx,hy]=place(a*hw*mouth,-up+3-a*a*4);
    thread(hx,hy,ox+side*11,hands,line);
  }
  if(stage>0)for(const side of [-1,1])for(let k=0;k<2;k++)out[ox+side*11+(k?-side:0)+(hands-1)*W]=knot;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const dx=x+.5-ox, dy=y+.5-hands, u=dx*cs+dy*sn, v=-dx*sn+dy*cs+up;  // v = 0 at the hem, negative above
    if(stage===0){
      // The bundle: a fluttering strip.
      const w=hw-1+2*Math.sin(v*.35)-(v<-hh+8?(-hh+8-v)*.4:0), mid=Math.sin(v*.21+1)*3;
      if(v>2||v<-hh||Math.abs(u-mid)>w)continue;
      out[x+y*W]=tone(1.05-(u-mid)/w*.28-(Math.sin(v*.35)<-.4?.2:0),cloth[Math.floor((v+60)/9)%2]);solid[x+y*W]=1;continue;
    }
    const h=Math.min(1,-v/hh), full=Math.sqrt(Math.max(0,1-Math.max(0,h)**2.3)), wide=full*(1-(1-mouth)*Math.pow(1-Math.max(0,h),2.2));
    if(wide<=.02)continue;
    const a=u/(hw*wide);
    if(Math.abs(a)>=1)continue;
    const p=(Math.asin(a)/Math.PI+.5)*7, n=Math.min(6,Math.floor(p)), f=p-n;
    // Seen a little from above: the front of the hem bows down, and each panel bellies below it.
    const hem=(1-a*a)*5+2.8*Math.sin(f*Math.PI)*Math.min(1,hw/30)-1;
    if(v>hem||v<-hh)continue;
    let k=1.06-a*.24-(1-h)*.2+(.5-Math.abs(f-.5))*.26-(f>.87||f<.05?.2:0);
    if(a<-.12&&a>-.62&&h>.45&&h<.86)k+=.12;                     // sheen on the lit shoulder
    if(v>hem-2)k-=.24;                                          // the hem's tape
    if(h>.93&&Math.abs(a)<.62){out[x+y*W]=pack(44,36,60);solid[x+y*W]=1;continue;}  // vent
    k=Math.round(k*8)/8;
    out[x+y*W]=tone(Math.max(.45,Math.min(1.32,k)),cloth[n%2]);solid[x+y*W]=1;
  }
  const rim=pack(26,22,38), edge=[];
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=x+y*W;if(!solid[i]&&(solid[i-1]||solid[i+1]||solid[i-W]||solid[i+W]))edge.push(i);}
  for(const i of edge)out[i]=rim;
  return canopies[key]={img:toCanvas(out,W,H),x:ox,y:oy};
}

// The same cloth on the ground after a landing, 0 just tipping over .. 2 flat and crumpled.
const cloths={};
function cloth(colour,step){
  const key=colour+'|'+step;
  if(cloths[key])return cloths[key];
  const W=104,H=56, out=new Uint32Array(W*H), solid=new Uint8Array(W*H), [r,g,b]=rgb(colour), pair=[[r,g,b],[248,241,226]];
  const hw=[44,46,45][step], hh=[20,14,11][step], cy=H-6-hh, {n32,n64}=textures();
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=(x+.5-W/2)/hw, v=(y+.5-cy)/hh, bump=(n32[(x*2&M)+(y*3+step*70&M)*N]-128)/128;
    const d=Math.hypot(u,v)+bump*(.1+step*.07);
    if(d>1)continue;
    // Panels run from the vent, which has slid to one side.
    const a=Math.atan2(v+.5-step*.2,u-.25)+bump*.25*step, n=Math.floor((a/Math.PI+1)*7);
    let k=.98-u*.14-v*.2+bump*(.25+step*.12)+((n64[(x*3&M)+(y*5&M)*N]-128)/128)*.18;
    if(d>.88)k-=.16;
    k=Math.round(k*7)/7;k=Math.max(.5,Math.min(1.25,k));
    const [p,q,s]=pair[n&1];
    out[x+y*W]=k>1?pack(p+(255-p)*(k-1)|0,q+(255-q)*(k-1)|0,s+(240-s)*(k-1)|0):pack(p*k|0,q*k|0,Math.min(255,s*(k*.8+.2))|0);solid[x+y*W]=1;
  }
  const rim=pack(26,22,38), edge=[];
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=x+y*W;if(!solid[i]&&(solid[i-1]||solid[i+1]||solid[i-W]||solid[i+W]))edge.push(i);}
  for(const i of edge)out[i]=rim;
  return cloths[key]={img:toCanvas(out,W,H),x:W/2,y:H-8};
}

// A cloud seen from above, between the plane and the island: soft lumps run together, lit from the
// upper left, in five flat tones. n 0..2.
const puffs=[];
function puff(n){
  if(puffs[n])return puffs[n];
  const W=200,H=120, out=new Uint32Array(W*H), shade=ramp('9db0d2 bccbe4 d8e3f2 eef4fb ffffff'), {n32,n16}=textures(), lumps=[];
  for(let k=0;k<11;k++){const a=k/11*6.283+hash(k,n,71)*.5;lumps.push([W/2+Math.cos(a)*(30+hash(k,n,72)*30),H/2+Math.sin(a)*(12+hash(k,n,73)*12),18+hash(k,n,74)*15]);}
  lumps.push([W/2-8,H/2-5,36],[W/2+18,H/2+3,32]);
  const high=new Float32Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let f=0;
    for(const [cx,cy,R] of lumps){const u=(x-cx)/R,v=(y-cy)/(R*.84),d=u*u+v*v;if(d<1)f+=(1-d)*(1-d);}
    f+=((n32[(x+n*90&M)+(y&M)*N]-128)/330+(n16[(x&M)+(y+n*50&M)*N]-128)/600)*Math.min(1,f*2.2);
    high[x+y*W]=f>.17?Math.sqrt(f-.17)*30:0;
  }
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
    const i=x+y*W;
    if(!high[i])continue;
    const l=(high[i+2]-high[i-2])*.09+(high[i+2*W]-high[i-2*W])*.12+Math.min(1,high[i]/30)*.42;
    out[i]=shade[l>.6?4:l>.34?3:l>.1?2:l>-.16?1:0];
  }
  return puffs[n]=toCanvas(out,W,H);
}

return {Map:Map2D,CHUNK,FRAMES,clouds,plane,canopy,cloth,puff,textures};
};
const Scenery=makeScenery();
if(typeof window!=='undefined'){
  window.Scenery=Scenery;
  // The noise and stone tiles take a moment on a slow phone: make them while the menu is idle.
  (window.requestIdleCallback||setTimeout)(()=>{Scenery.textures();Scenery.plane()});
}
