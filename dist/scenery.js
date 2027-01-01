// Scenery: the ground, walls and bushes of every map, painted pixel by pixel.
//
// Everything is a function of the world pixel (x, y) and the round's seed, so a square of ground
// looks the same whichever chunk paints it and squares meet without a seam. One light from the
// upper left: tops are lit, south faces are dark, walls and bushes cast a shadow to the lower
// right. Colours come from ramps (dark to light) that turn cooler in the dark and warmer in the
// light. Marks are at least two pixels wide. See .claude/skills/tank-rush-graphics/SKILL.md.
const makeScenery=()=>{
'use strict';
const TAU=Math.PI*2, T=64, CHUNK=128, PAD=24, SIDE=CHUNK+PAD*2;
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
  crypt: ramp('191c2f 272c44 343b56 404965 4c5674 5e698a 818db0'),
  tomb:  ramp('241d2b 3a2f38 524340 665447 78644f 8f785c b39a74'),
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
  tomb: ramp('1d1624 372a33 5d4a40 7a624c 9a7f5e b99d73 e2cb98'),
  // Hội Thợ Săn: cliffs of an open land.
  da: ramp('1a1a1f 2b2c30 414347 585b5c 73776f 929682 b9bd9c'),
  damda: ramp('141b22 212c33 334046 48585a 5f7270 7f948c acbfae'),
  vachcat: ramp('3a2219 5e3522 854d2c a8683a c5864c dba768 f1cd92'),
  mossy: ramp('1b2028 2d343f 434b59 596374 727d8f 8e99aa b5bfcc'),
  // The story trips: caramel cliffs, and the glass of the other side.
  keo: ramp('2a1420 4a2230 7a3c3a a85c44 cf8a58 ecb878 ffe6b4'),
  muida: ramp('141a2e 222c48 384668 566688 7c8ca6 a8b4c4 dce2e6'),
  guongda: ramp('120f26 1f1a40 332c60 4c4486 6c64ac 978fd2 d2ccf4')
};
// rock and block: the walls of the dungeon, painted by `rock` and `block`.
// Closed rooms under the ground are lit by lamps (lampLight). amb: what is left where no lamp reaches,
// torch: the colour of a flame, wet: in how many rooms of ten water stands on the floor.
const GLOW={
  dungeon:{amb:[.80,.82,.94],torch:[1,.57,.18],wet:6,sky:[.92,1,.97]},
  cave:{amb:[1.0,.96,1.14],torch:[1,.58,.24],wet:5,sky:[.74,1,.92]},
  tomb:{amb:[.84,.79,.92],torch:[1,.68,.28],wet:0,sky:[1,.84,.50]}
};
const CYAN=[.22,.86,1], VIOLET=[.78,.50,1];
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const MATS=Object.keys(WALL).concat('hedge','rock','block');
const HIGH=38, WALL_R=8, LIFT=12;   // height of the dungeon's walls, half their thickness, height of a block
const LEAFY=new Set(['hedge']), ROCKY=new Set(['cave']);
// What grows on the hills nobody can climb: colours of the tops, how big, whether it is rock.
const ROOF={
  rung:{base:ink('#0d2019'),r:[20,34],step:30,colours:ramp('0f261d 143023 1b3f2a 265233 356a3c 4f8547')},
  dam:{base:ink('#0c1c22'),r:[16,30],step:27,colours:ramp('0e2128 132c31 1a3b3c 25504a 35685a 548871')},
  nhot:{base:ink('#3a1638'),r:[18,34],step:29,colours:ramp('4a1c46 6c2a58 95406e bf5c84 e08aa0 ffc4c4')},
  bien:{base:ink('#0d2019'),r:[20,34],step:30,colours:ramp('0f261d 143023 1b3f2a 265233 356a3c 4f8547')},
  ho:{base:ink('#12302a'),r:[18,32],step:29,colours:ramp('143229 1b4534 256048 37805a 5aa06c 92c486')},
  mui:{base:ink('#1a2440'),r:[20,36],step:32,rock:true,colours:ramp('1c2640 2c3a5a 445578 64789a 90a4bc c8d4de')},
  dong:{base:ink('#2a3a1a'),r:[16,28],step:26,colours:ramp('2c3e1c 3e5826 567634 789440 a4b650 d4d274')},
  guong:{base:ink('#15112c'),r:[18,34],step:30,rock:true,colours:ramp('171332 241e4a 362e6a 51488e 7a70b8 aaa2de e2dcff')},
  samac:{base:ink('#5a3423'),r:[22,40],step:36,rock:true,colours:ramp('4d2c1f 6d4029 8c5633 a66c40 bb8350 cd9c66 e0ba84')}
};

// A land may colour its ground anew (theme.open): the same shapes in other ramps.
const SKIN={
  nhot:{GRASS:ramp('665f9e 6d66a5 746dac 807ab6'),MOSS:ramp('5a5290 7a72b0 524a88'),grass:ramp('3b3570 4a437f 5a528f 655e9c 746dab 8c86c0 b0abda dcd8f4'),dirt:ramp('4e2c24 6c4030 8a5538 a46a40 ba8048 d09a5c e8bd84'),
    sand:ramp('8f7a90 a990a2 c0a6b0 d2bcbe e2cec8 eeded4 fbf0e2'),water:ramp('4a0e2c 6a1636 8c2044 ab3052 c84c68 e4808c ffc2c0'),leaf:ramp('2c1440 43205a 5e3072 7e4690 a566ae d497cc')},
  bien:{water:ramp('0c1c40 102650 163260 1e4274 2c5c8c 4c86a8 9cd0d8')},
  ho:{GRASS:ramp('4f8f52 57985a 60a262 6cae6c'),MOSS:ramp('47824c 66a866 3f7646'),grass:ramp('1f4a34 2c6040 3c7a4a 4f9156 63a662 7cba70 a0d088 d2ecb0'),water:ramp('124a58 1a6070 2a7c86 429a9c 66b8ae 9cd6c0 dcf6e2'),leaf:ramp('173a2a 215238 2f7048 459058 6cb06a a4d488')},
  mui:{GRASS:ramp('6f8a78 789480 82a08a 90ac94'),MOSS:ramp('66806f 8aa68c 5e766a'),grass:ramp('28404a 385660 4c6e6c 648578 7c9c86 98b496 bccfae e6ecd0'),dirt:ramp('3c3446 544a5a 70626c 8c7c80 a89892 c2b4a6 e2d8c6'),sand:ramp('847a86 a0949a baaeae d0c6c0 e0d8ce ede6dc fbf7ee'),water:ramp('0e2448 163660 1f4c7c 306a9a 4c8cb6 82b8d2 d4f0f6'),leaf:ramp('243a40 345254 4a6e66 688c78 90ac8c c4d2a8')},
  dong:{GRASS:ramp('8fa04a 98aa50 a4b458 b2c062'),MOSS:ramp('82943f aab85a 76883a'),grass:ramp('36481c 4e6426 6a8234 869a42 a0b050 bac462 d8d880 f4eeb0'),dirt:ramp('4a2e1c 684226 885a34 a67446 c08e58 d6aa72 eccb98'),water:ramp('20484c 2c6262 40807a 5ea092 86bea6 b6dabc e8f8dc'),leaf:ramp('5a3a14 7c5218 a47422 cc9a30 ecc24c fce68c')},
  guong:{GRASS:ramp('2d2952 332f5a 383462 423e70'),MOSS:ramp('262248 3e3a6a 201c3e'),grass:ramp('19162f 221e40 2a264c 332f5a 3c3868 504b80 726ca6 a8a2d4'),dirt:ramp('2a2838 3a384c 4a485e 5a5870 6c6a84 82809a a6a4bc'),
    sand:ramp('343050 46426a 5a5682 6c6896 807cac 9a96c2 c4c0e0'),water:ramp('241c50 30286a 403884 544c9c 7a72bc a8a2dc e6e2ff')}
};
const PLAIN={GRASS:GRASS.slice(),MOSS:MOSS.slice(),leaf:LEAF.leaf.slice(),...Object.fromEntries(Object.entries(RAMP).map(([k,v])=>[k,v.slice()]))};
const dress=open=>{const s=SKIN[open]||{};for(const [k,v] of Object.entries(PLAIN))(k==='GRASS'?GRASS:k==='MOSS'?MOSS:k==='leaf'?LEAF.leaf:RAMP[k]).set(s[k]||v)};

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
// Blades of grass, 128 px tile: +1 the lit tip, -1 the foot in the shade, 0 nothing.
function bladeTile(){
  const S=128, out=new Int8Array(S*S);
  for(let k=0;k<760;k++){
    const x=hash(k,1,91)*S|0, y=hash(k,2,91)*S|0, tall=2+(hash(k,3,91)*3|0), lean=hash(k,4,91)<.5?1:-1, pair=hash(k,5,91)<.45;
    const blade=(a,h,d)=>{for(let j=0;j<h;j++)out[(a+(j===0?d:0)+S&127)+((y+j+4-h)&127)*S]=1;out[(a+S&127)+((y+4)&127)*S]=-1;};
    blade(x,tall,lean);if(pair)blade(x+2,tall-1,-lean);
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
    cobble:cobbleTile(20,41), leaf:leafTile(), blade:bladeTile(), board:boardTile(), deck:deckTiles()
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
// Blades and tufts are cut from the grass they stand in: their colours are steps of its ramp.
const GROWN={tuft:{d:0,m:3,h:5,t:6},blade:{m:4,h:5}};
const stamps={};
const sow=()=>{for(const [name,{key,art}] of Object.entries(PROPS)){
  if(stamps[name]&&!GROWN[name])continue;
  const colour={};for(const k in key)colour[k]=GROWN[name]?RAMP.grass[GROWN[name][k]]:ink(key[k]);
  stamps[name]=art.map(rows=>({w:rows[0].length,h:rows.length,px:rows.flatMap((row,y)=>[...row].map((ch,x)=>colour[ch]===undefined?null:[x,y,colour[ch]])).filter(Boolean)}));
}};
sow();

// ---- One map ------------------------------------------------------------------------------------------
const NATURAL='gswdr', CODE=s=>s.charCodeAt(0);
const G=CODE('g'),S_=CODE('s'),W_=CODE('w'),D=CODE('d'),R=CODE('r'),O=CODE('o'),K=CODE('k'),TILE=CODE('t'),F=CODE('f'),C=CODE('c'),X=CODE('x'),ME=CODE('m'),V=CODE('v'),Q=CODE('q');

// One flat colour a kind of ground, for squares that are not painted yet. A land that colours its
// ground anew gets its own colours here too, and the tops of its hills where nobody can walk.
const FLAT={};
const flats=open=>{
  for(const [ch,name,l] of [['g','grass',3],['s','sand',3],['w','water',1],['d','soil',2],['r','dirt',3],['t','stone',3],['o','slab',3],['k','crypt',3],['f','wood',3],['c','rug',2],['x','plank',3],['m','steel',3],['v','cave',0],['q','tomb',3]]){
    const c=ROOF[open]&&(ch==='v'||ch==='o')?ROOF[open].colours[1]:RAMP[name][l];
    FLAT[CODE(ch)]='rgb('+(c&255)+','+(c>>>8&255)+','+(c>>>16&255)+')';
  }
};
flats();

const toCanvas=(px,w,h)=>{
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d'), img=c.createImageData(w,h);
  new Uint32Array(img.data.buffer).set(px);c.putImageData(img,0,0);
  return canvas;
};

// What mirrors in a square: a canvas that knows, 8 px by 8 px, where it has something in it.
const pond=(px,w,h)=>{
  const canvas=toCanvas(px,w,h), some=new Uint8Array(256);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)if(px[i])some[(x>>3)+(y>>3)*16]=1;
  canvas.near=(x,y,bw,bh)=>{
    for(let b=Math.max(0,y>>3);b<=Math.min(15,y+bh>>3);b++)for(let a=Math.max(0,x>>3);a<=Math.min(15,x+bw>>3);a++)if(some[a+b*16])return true;
    return false;
  };
  return canvas;
};

class Map2D{
  // land(x, y): the terrain letter of a cell ('' off the map; bushes as 'b').
  constructor({cols,rows,land,theme,mode,walls,pieces,seed,stairs,rooms,dry,helper}){
    dress(theme.open);flats(theme.open);sow();
    Object.assign(this,{cols,rows,theme,mode,seed,stairs,rooms,dry:dry||[]});   // rooms: the dungeon's, see Dungeon.map; dry: its cells with spikes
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
    this.torches=rooms&&!theme.open&&!theme.bare?this.placeTorches():[];
    this.store=new Map();this.bushArt=new Map();
    textures();
    this.lamps=this.torches.length&&GLOW[theme.border]?this.placeLamps():null;
    if(helper)this.hire(land);
  }

  // Walls cut into 64 px pieces, each in the material of the ground around it.
  cutWalls(walls,land){
    const out=[];
    for(const wall of walls){
      if(wall.k==='t')continue;   // the foot of a thing that stands there (trek.js: STANDS)
      if(this.rooms){
        // Gates and crates come and go, so the arena draws them; the outer walls are `rock`.
        if(wall.k==='b')out.push({x:wall.x,y:wall.y,w:wall.w,h:wall.h,horiz:true,name:this.theme.border==='cave'||this.theme.open?'cave':'block',near:'',border:false});
        continue;
      }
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
  // Dungeon: torches on the high wall at the top of every room, clear of the gates.
  placeTorches(){
    const out=[];
    for(const r of this.rooms){
      const w=r.x1-r.x0+1, n=Math.max(2,Math.round(w/5));
      for(let k=0;k<n;k++){
        const x=Math.round((r.x0+(k+.5)*w/n)*T);
        if(this.open(x,r.y0*T-T/2,40))continue;
        out.push({x,y:r.y0*T+WALL_R-22});
      }
    }
    return out.slice(0,90);
  }
  // Everything that gives light: the torches, bowls of fire on the stone blocks (in the cave
  // mushrooms that glow), crystals at the foot of the cave's walls. The arena draws the bowls and
  // lights the figures by the same list (lamp-art.js).
  placeLamps(){
    const mat=this.theme.border, g=GLOW[mat], cave=mat==='cave', home=(x,y)=>this.rooms.findIndex(r=>x>=r.x0*T-8&&x<=(r.x1+1)*T+8&&y>=r.y0*T-40&&y<=(r.y1+1)*T+8);
    const out=this.torches.map(q=>({x:q.x,y:q.y,foot:q.y+22,r:cave?270:mat==='tomb'?300:330,p:cave?.9:mat==='tomb'?.95:1.15,c:g.torch,k:'duoc',room:home(q.x,q.y+24)}));
    const own=(x,y,seed)=>cave?(hash(x,y,seed)<.62?CYAN:VIOLET):g.torch;
    for(const p of this.pieces){
      const pick=hash(p.x,p.y,this.seed+61), long=p.w>70||p.h>70;
      if(p.name!=='block'&&p.name!=='cave'||pick>(cave?.85:long?.8:.7))continue;
      // On a long one the lamp stands near one end, on a small one in the middle.
      const end=hash(p.x,p.y,this.seed+64)<.5, x=p.w>70?(end?p.x+27:p.x+p.w-27):p.x+p.w/2, top=p.y-LIFT, deep=p.h-(cave?0:6), y=p.h>70?(end?top+24:top+deep-24):top+deep/2-(cave?4:2);
      out.push({x:Math.round(x),y:Math.round(y)-12,foot:Math.round(y)+LIFT,r:cave?270:mat==='tomb'?235:300,p:cave?1.1:mat==='tomb'?.9:1.2,c:own(p.x,p.y,this.seed+62),k:cave?'nam':'chao',room:home(x,p.y+p.h/2),own:p});
    }
    for(const [n,r] of this.rooms.entries()){
      const w=r.x1-r.x0+1,h=r.y1-r.y0+1, foot=r.y0*T+WALL_R;
      // Torches on the walls at the sides, two or three to a side, not by a doorway.
      if(r.k!=='shop')for(const left of [true,false])for(let k=1,m=Math.max(2,Math.round(h/4));k<m+1;k++){
        const y=Math.round((r.y0+h*(k-.35)/m)*T), x=left?r.x0*T+WALL_R:(r.x1+1)*T-WALL_R, o=left?-26:26;
        if([-44,-20,0,20,44].some(v=>!this.rockAt(x+o,y+v)))continue;
        out.push({x:x+(left?7:-7),y:y-16,foot:y+6,r:cave?240:mat==='tomb'?235:290,p:cave?1:mat==='tomb'?.85:1.1,c:cave?own(x,y,this.seed+65):g.torch,k:cave?'moc':'vach',flip:!left,room:n});
      }
      if(cave)for(let k=1,m=Math.max(2,Math.round(w/5));k<m;k++){
        const x=Math.round((r.x0+k*w/m)*T), blue=r.d>=0?r.d===2:hash(k,n,this.seed+31)<.5;
        if(!this.open(x,foot-T,36)&&(r.d<0||r.d===0||r.d===2))out.push({x,y:foot-10,foot,r:210,p:.95,c:blue?CYAN:VIOLET,k:'chan',room:n});
      }
      // A hole in the ceiling: day falls through it onto the middle of the room.
      if(r.k==='fight'||r.k==='elite'||r.k==='boss'||r.k==='start'||r.k==='trial')out.push({x:Math.round((r.x0+w/2)*T),y:(r.y0+h/2)*T|0,foot:(r.y0+h/2)*T|0,r:r.k==='boss'?430:330,p:.5,c:g.sky,k:'gieng',room:n,half:r.k==='boss'?150:112});
    }
    return out;
  }
  // Whether there is floor at the height y anywhere from x-pad to x+pad.
  open(x,y,pad=0){
    const row=Math.floor(y/T)*this.cols;
    for(let cx=Math.floor((x-pad)/T);cx<=Math.floor((x+pad)/T);cx++)if(y>0&&cx>=0&&cx<this.cols&&this.under[cx+row]!==V)return true;
    return false;
  }

  wet(x,y){return this.under[Math.floor(x/T)+Math.floor(y/T)*this.cols]===W_}

  // A worker paints squares and bushes ahead of the camera, off the main thread. Without one (the
  // page may forbid it) `ahead` does the same work here in small steps.
  hire(land){
    const {cols,rows,mode,seed,stairs,rooms,pieces,dry}=this, {ground,bush,border,road,open}=this.theme;
    let cells='';for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)cells+=land(x,y)||'o';
    try{
      if(!Map2D.worker&&Map2D.worker!==null){
        const code='const Scenery=('+makeScenery+')();let map=null,id=0;onmessage=({data:q})=>{if(q.map){id=q.id;map=new Scenery.Map({...q.map,land:(x,y)=>q.map.cells[x+y*q.map.cols]||""});return}if(q.id!==id)return;const r=q.bush?map.leaves(q.x,q.y):map.pixels(q.x,q.y);postMessage({id,bush:q.bush,x:q.x,y:q.y,r},[r.px.buffer,...(r.water||[]).map(w=>w.buffer),...(r.mirror?[r.mirror.buffer]:[])])};';
        Map2D.worker=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})));
        Map2D.worker.onerror=()=>{Map2D.worker=null};
        Map2D.worker.onmessage=({data})=>{if(Map2D.live?.id===data.id)Map2D.live.receive(data)};
      }
      if(!Map2D.worker)return;
      this.id=Map2D.count=(Map2D.count||0)+1;this.asked=new Set();
      Map2D.live=this;
      Map2D.worker.postMessage({id:this.id,map:{cols,rows,cells,mode,seed,stairs,rooms,pieces,dry,theme:{ground,bush,border,road,open,bare:this.theme.bare}}});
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

  // Every picture is gone (render.js: keepPictures): what is in view is painted at once, the rest as it comes.
  forget(){this.store.clear();this.bushArt.clear();this.spare=this.job=null;this.shown=false}
  // One CHUNK px square: {canvas, water: [canvas...] or null, mirror: a canvas that is solid where the
  // floor gives a picture back, or null}, painted now if it has to be.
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
  canvases({w,h,px,water,mirror}){return {canvas:toCanvas(px,w,h),water:water&&water.map(f=>toCanvas(f,w,h)),mirror:mirror&&pond(mirror,w,h)}}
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
    if(this.lamps){c.fillStyle='rgba(18, 12, 44, .3)';c.fillRect(x0,y0,x1-x0,y1-y0);}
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
    const {n8,n16,n16b,n32,n32b,n64,slab,bigSlab,crypt,cobble,board,deck,blade}=tex, {cols}=this;
    const seed=this.seed;
    for(let j=PAD;j<PAD+CHUNK;j++)for(let k=PAD,i=PAD+j*SIDE;k<PAD+CHUNK;k++,i++){
      const code=kind[i];
      if(!code||code===V){pix[i]=pack(12,10,20);continue}
      const x=x0+k,y=y0+j, t=(x&M)+(y&M)*N, far=((x>>2)&M)+((y>>2)&M)*N;
      // Large calm patches first, then smaller ones, and a ragged edge between the steps.
      const v=n64[t]*.34+n32[t]*.3+n16[far]*.2+n8[t]*.16;
      let c;
      switch(code){
        case G:{
          // Patches bent by a second noise, so no straight sides show.
          const q=(x+(n16[t]>>3)&M)+((y+(n16b[t]>>3))&M)*N, p=n64[q]*.42+n32[q]*.38+n8[t]*.2;
          let s=p<100?0:p<131?1:p<161?2:3;
          // Blades show where a patch ends and here and there on it; the rest stays calm.
          const b=blade[(x&127)+(y&127)*128];
          if(b&&(n32b[t]>136||Math.min(Math.abs(p-100),Math.abs(p-131),Math.abs(p-161))<7))s=Math.max(0,Math.min(3,s+b));
          c=GRASS[s];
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
          // Trodden earth: two near tones, the sides of the path darker and looser, grit on top.
          const loose=deep[i]+(n8[t]-128)*.05, grit=hash(x>>1,y,97);
          let l=v<128?3:4;
          if(loose<7)l=Math.max(2,l-1);else if(v>172&&deep[i]>14)l=5;
          if(grit<(loose<9?.06:.022))l--;else if(grit>(loose<9?.955:.985))l++;
          const crack=Math.abs(n16b[t]-128+(n8[t]-128)*.25);
          if(crack<1.6&&n32b[t]>150&&deep[i]>10)l=Math.max(1,l-1);
          c=RAMP.dirt[l];break;
        }{
          const q=(x&255)+(y&255)*256, e=cobble.level[q], tone=hash(cobble.id[q],(x>>8)+(y>>8)*31,3);
          let l=e===0?0:e===1?2:(tone<.3?2:tone<.72?3:4)+(e===3?1:0);
          if(v<100&&l>1)l--;
          c=e===0&&n16[t]>150&&this.mode!=='explore'?RAMP.grass[1]:RAMP.cobble[l];
          break;
        }
        case S_:{
          let l=v<104?3:v<164?4:5;
          const grit=hash(x>>1,y,98);if(grit<.016)l--;else if(grit>.988)l=Math.min(6,l+1);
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
          const flat=(x+(n16b[t]>>3)&M)+((y*3)&M)*N;            // the deep lies in long level bands
          let l=d<3.5?5:d<8?4:d<15?3:d<24?2:n32[flat]*.7+n16[flat]*.3>138?1:0;
          if(l>1&&l<5&&Math.abs(n16b[t]-128)<5&&n32b[t]>104)l++;
          else if(l<2){const f=(y+(n32b[t]>>3))%9;if(f<1&&hash(x>>4,y+(n32b[t]>>3),63)<.3)l++;}
          c=RAMP.water[l];
          break;
        }
        case TILE:case O:case K:case Q:{
          const tile=code===TILE||code===Q?bigSlab:code===O?slab:crypt, r=code===TILE?RAMP.stone:code===O?RAMP.slab:code===Q?RAMP.tomb:RAMP.crypt;
          const q=(x&255)+(y&255)*256, e=tile.level[q], tone=hash(tile.id[q],(x>>8)+(y>>8)*31,seed&7);
          // Calmer in Hầm Ngục, where shots and warnings must stand out.
          let l=e===0?0:e===1?1:(tone<(this.rooms?.14:.24)?2:tone<(this.rooms?.88:.74)?3:4)+(e===3?1:0);
          if(v<(this.rooms?84:98)&&l>1)l--;
          if(this.rooms&&l>1)l=this.inlay(x,y,l);
          c=r[l];
          if(e<2&&code!==Q&&n16[t]>(code===K||this.rooms?176:168))c=code===K||this.rooms?MOSS[2]:RAMP.grass[e+1];
          break;
        }
        case F:c=RAMP.wood[Math.max(0,board[(x&255)+(y&255)*256]-(v<96?1:0))];break;
        case C:{
          const a=(x&15)-8,b=(y&15)-8, m=Math.abs(a)+Math.abs(b);
          let l=m<3?3:m===6||m===7?1:2;
          if(n16[t]<(this.rooms?54:86))l=Math.max(0,l-1);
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
          const o=kind[i-up*d], wood=o===X, rock=o===TILE||o===O||o===K||o===Q||o===ME;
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
      }else if(code===K||code===O||code===Q){
        if(h>.985)put(code===O?'pebble':'bone',x,y,h2);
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

  // A boulder into a w x h buffer: a solid cut by flat planes, so every face has one tone, a worn
  // edge where two faces meet, a crack or two, moss on what looks at the sky. id: which boulder.
  // calm: darker and with less contrast, for hills nobody walks on.
  boulder(buf,w,h,cx,cy,r,colours,id,moss,calm=0){
    const {n8,n16}=tex, ox=this.ox,oy=this.oy, rnd=s=>hash(id,s,611), n=5+(rnd(0)*3|0), planes=[];
    const tall=.86+rnd(1)*.24, tip=(rnd(3)-.5)*.7, dip=-.16-rnd(4)*.34;
    // The top, a little higher up because one looks down on it and never quite flat; a broken
    // shoulder or two; then the steep sides, no two the same.
    planes.push([tip,dip,1,.52+rnd(2)*.16,4.3-tip*.7]);
    const side=(a,s,d)=>{const c=Math.cos(a), v=Math.sin(a), len=Math.hypot(s,.62);   // the lamp of the whole map: upper left
      planes.push([c*s/.62,v*s/.62,1,d*s/.62,2.35+(-c*s*.62-v*s*.7+.62*.42)/len*3]);};
    for(let k=0;k<2;k++)side(rnd(k+60)*TAU,.34+rnd(k+62)*.16,.74+rnd(k+64)*.2);
    for(let k=0;k<n;k++){const a=(k+rnd(k+10)*.95)/n*TAU+.3;side(a,.7+rnd(k+30)*.7,.64+rnd(k+50)*.26+Math.max(0,Math.sin(a))*.08);}
    const cut=(u,v)=>{let z=9,who=0,z2=9;for(let k=0;k<planes.length;k++){const p=planes[k],q=p[3]-p[0]*u-p[1]*v;if(q<z){z2=z;z=q;who=k}else if(q<z2)z2=q}return [z,who,z2]};
    // One or two cracks: short broken lines from a side of the top down a face.
    const cracks=[];
    for(let k=0;k<(r>15?2:r>10?1:0);k++){
      let u=(rnd(70+k)-.5)*.9,v=-.35+rnd(80+k)*.3;const line=[[u,v]];
      for(let s=0;s<3;s++){u+=(rnd(90+k*9+s)-.5)*.34;v+=.16+rnd(100+k*9+s)*.16;line.push([u,v])}
      cracks.push(line);
    }
    const near=(u,v)=>{for(const line of cracks)for(let s=0;s<line.length-1;s++){const [a,b]=line[s],[c,d]=line[s+1];if(v>=b&&v<d&&Math.abs(u-(a+(c-a)*(v-b)/(d-b)))*r<.75)return true}return false};
    const R=r*1.28, xa=Math.max(0,Math.floor(cx-R)),xb=Math.min(w-1,Math.ceil(cx+R)),ya=Math.max(0,Math.floor(cy-R)),yb=Math.min(h-1,Math.ceil(cy+R));
    for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){
      const u=(x+.5-cx)/r,v=(y+.5-cy)/r/tall, [z,who,z2]=cut(u,v);
      if(z<0)continue;
      const wx=x+ox,wy=y+oy,t=(wx&M)+(wy&M)*N, e=1/r;
      let l=planes[who][4];
      const out=(a,b)=>cut(u+a*e,v+b*e/tall)[0]<0;
      if(out(0,1)||out(1,0))l=0;                               // the outline, heavy on the dark side
      else if(out(0,-1)||out(-1,0))l=Math.min(6,l+.9);
      else if(out(0,2)||out(0,3))l=Math.min(l-1,1);            // dark where it meets the ground
      else{
        const g=n8[(wx*2&M)+(wy*2&M)*N];
        if(z2-z<1.5*e*2.2){const o=cut(u+1.6*e,v+1.6*e);if(who===0||o[1]===who)l+=planes[who][4]>=planes[o[1]][4]?.8:0;}   // a worn edge
        else if(g>190)l+=.55;else if(g<58)l-=.6;
        if(near(u,v))l=Math.max(0,l-2.2);else if(near(u-1.5*e,v))l+=.6;
        if(moss&&planes[who][4]>3.3&&n16[t]+v*-46+(g-128)*.16>152){buf[x+y*w]=moss[g>158?2:g>92?1:0];continue}
      }
      if(calm)l=Math.max(0,l*.72-.1);
      l=Math.round(l);buf[x+y*w]=colours[l<0?0:l>colours.length-1?colours.length-1:l];
    }
  }
  // The rocks that block the way on one spot: one or more big ones, smaller ones at their feet.
  // Painted once, a canvas of their own: {px,w,h,x,y}.
  pile(p){
    const key=p.x+','+p.y, all=this.piles??=new Map(), old=all.get(key);
    if(old)return old;
    const B=14, w=p.w+B*2,h=p.h+B*2+6, buf=new Uint32Array(w*h), list=[], seed=Math.round(p.x*7+p.y*131);
    const rnd=s=>hash(seed,s,621), colours=WALL[this.theme.open?this.theme.border:'cave'];
    const green=this.theme.open?this.theme.ground==='g':false, moss=green?[RAMP.grass[2],RAMP.grass[4],RAMP.grass[5]]:null;
    const long=p.w>=p.h, along=long?p.w:p.h, across=long?p.h:p.w, n=Math.max(1,Math.round(along/(across*.94)));
    const at=(a,c)=>long?[a,c]:[c,a];
    for(let k=0;k<n;k++){
      const step=along/n, [x,y]=at((k+.5)*step+(rnd(k)-.5)*5,across/2+(rnd(k+20)-.5)*5);
      list.push([x,y-2,Math.min(step,across)*(.52+rnd(k+40)*.07),k+1]);
    }
    // Corners the big ones leave open, and gaps between them.
    const fill=Math.round((p.w+p.h)/26);
    for(let k=0;k<fill;k++){
      const side=k%4, q=rnd(k+60), x=side===0?7:side===1?p.w-8:q*(p.w-16)+8, y=side===2?p.h-9:side===3?9:q*(p.h-16)+8;
      list.push([x,y,7+rnd(k+80)*5,k+40]);
    }
    for(let k=0;k<Math.max(2,Math.round(p.w/22));k++)list.push([rnd(k+100)*p.w,p.h-4+rnd(k+120)*4,3.6+rnd(k+140)*3,k+90]);
    list.sort((a,b)=>a[1]+a[2]-b[1]-b[2]);
    const keep=[this.ox,this.oy];this.ox=p.x-B;this.oy=p.y-B;
    for(const [x,y,r,id] of list)this.boulder(buf,w,h,x+B,y+B,r,colours,seed%9973+id*17,moss);
    [this.ox,this.oy]=keep;
    const made={px:buf,w,h,x:p.x-B,y:p.y-B};all.set(key,made);return made;
  }

  // A round tuft of leaves into a w x h buffer, lit from the upper left. tilt: how light the whole
  // tuft is, for the tufts of one big crown.
  clump(buf,w,h,cx,cy,r,colours,rock=false,tilt=0){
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
        l=2.15+tilt+light*1.9+leaf[(wx&127)+(wy&127)*128]*.85;
        if(rim)l=light>.35?l+.4:light<-.1?0:l-1;
      }
      buf[x+y*w]=colours[l<0?0:l>last?last:Math.round(l)];
    }
  }

  // Which walls stand over the square: material + 1, + 64 when it runs along x.
  wallMask(x0,y0,wall){
    wall.fill(0);
    const near=this.pieces.filter(p=>{const m=ROCKY.has(p.name)?20:0;return p.x-m<x0+SIDE&&p.x+p.w+m>x0&&p.y-LIFT-m<y0+SIDE&&p.y+p.h+m>y0});
    for(const p of near){
      const id=MATS.indexOf(p.name)+1+(p.horiz?64:0);
      if(ROCKY.has(p.name)){
        const q=this.pile(p);
        for(let y=Math.max(0,q.y-y0);y<Math.min(SIDE,q.y+q.h-y0);y++)for(let x=Math.max(0,q.x-x0);x<Math.min(SIDE,q.x+q.w-x0);x++)if(q.px[x+x0-q.x+(y+y0-q.y)*q.w])wall[x+y*SIDE]=id;
        continue;
      }
      const xa=Math.max(0,p.x-x0),xb=Math.min(SIDE,p.x+p.w-x0),ya=Math.max(0,p.y-(p.name==='block'?LIFT:RISE)-y0),yb=Math.min(SIDE,p.y+p.h-y0);
      for(let y=ya;y<yb;y++)wall.fill(id,xa+y*SIDE,xb+y*SIDE);
    }
    if(this.rooms&&this.rockMask(x0,y0,wall)&&!near.length)near.push({x:-99,y:-99,w:0,h:0,name:'rock'});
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
      if(name==='hedge'||name==='cave'||name==='rock'||name==='block')continue;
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
    if(this.rooms){
      this.rock(x0,y0,pix,wall);
      for(const p of near)if(p.name==='block')this.block(p,x0,y0,pix);
    }
    for(const p of near)if(ROCKY.has(p.name)){
      const q=this.pile(p);
      for(let y=Math.max(PAD,q.y-y0);y<Math.min(PAD+CHUNK,q.y+q.h-y0);y++)for(let x=Math.max(PAD,q.x-x0);x<Math.min(PAD+CHUNK,q.x+q.w-x0);x++){const c=q.px[x+x0-q.x+(y+y0-q.y)*q.w];if(c)pix[x+y*SIDE]=c}
    }
    // Hedges: rows of clumps, back to front.
    const soft=near.filter(p=>LEAFY.has(p.name));
    if(!soft.length)return;
    this.ox=x0;this.oy=y0;
    const list=[];
    for(const p of soft){
      const g=9, colours=LEAF.hedge;
      const gx0=Math.floor(p.x/g),gx1=Math.floor((p.x+p.w-1)/g),gy0=Math.floor(p.y/g),gy1=Math.floor((p.y+p.h-1)/g);
      for(let gy=gy0;gy<=gy1;gy++)for(let gx=gx0;gx<=gx1;gx++){
        const a=hash(gx,gy,201),b=hash(gx,gy,202);
        const cx=Math.max(p.x+3,Math.min(p.x+p.w-4,gx*g+2+a*(g-4))),cy=Math.max(p.y+4,Math.min(p.y+p.h-5,gy*g+2+b*(g-4)));
        list.push([cx,cy,7+a*2,colours]);
      }
    }
    list.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
    for(const [cx,cy,r,colours] of list)this.clump(pix,SIDE,SIDE,cx-x0,cy-y0+3,r*.98,colours.subarray(0,3),false);
    for(const [cx,cy,r,colours] of list)this.clump(pix,SIDE,SIDE,cx-x0,cy-y0-4,r,colours);
  }
  // ---- Dungeon walls ------------------------------------------------------------------------------
  // A cave's walls are ragged: every point is looked up a little to the side.
  bend(x,y){
    if(this.theme.border!=='cave'&&!this.theme.open)return 0;
    const t=(x&M)+(y&M)*N;
    return (tex.n16[t]-128)*.05+(tex.n8[t]-128)*.03;
  }
  // The rock between the rooms, WALL_R px into them. Returns how far above its foot (x, y) is
  // when it is part of the front of a wall, -1 on top of the rock, 0 on the floor.
  rockAt(x,y){
    const {cols,rows,under}=this, k=this.bend(x,y), u=x+k, v=y+k;
    const a=Math.floor((u-WALL_R)/T),b=Math.floor((u+WALL_R)/T);
    const full=(cx,cy)=>cx<0||cy<0||cx>=cols||cy>=rows||under[cx+cy*cols]===V;
    const c=Math.floor((v-WALL_R)/T),d=Math.floor((v+WALL_R)/T);
    if(!(full(a,c)||full(b,c)||full(a,d)||full(b,d)))return 0;
    // The floor below starts WALL_R px under the next line of cells.
    const foot=(c+1)*T+WALL_R-v;
    return foot<=HIGH&&!full(a,c+1)&&!full(b,c+1)?Math.max(1,Math.ceil(foot)):-1;
  }
  rockMask(x0,y0,wall){
    const id=MATS.indexOf('rock')+1, front=this.front??=new Int8Array(SIDE*SIDE);
    let some=false;
    front.fill(0);
    for(let j=0,i=0;j<SIDE;j++)for(let k=0;k<SIDE;k++,i++){
      const f=this.rockAt(x0+k,y0+j);
      if(f){wall[i]=id;front[i]=f;some=true}
    }
    return some;
  }
  // Fronts: courses of stone up to HIGH px, things hanging on them. Tops: a row of coping stones
  // along the edge, then the dark of the hill.
  rock(x0,y0,pix,wall){
    const {n8,n16,n32,cobble}=tex, green=!!this.theme.open&&this.theme.ground==='g'&&!ROOF[this.theme.open]?.rock, id=MATS.indexOf('rock')+1, front=this.front, mat=this.theme.border, r=WALL[mat], cave=mat==='cave'||!!this.theme.open, tomb=mat==='tomb', up=SIDE, roof=this.theme.open?this.roof():null;
    const far=this.far??=new Uint8Array(SIDE*SIDE), size=SIDE*SIDE;
    // How far each point on top is from the edge.
    for(let i=0;i<size;i++){
      const on=wall[i]===id&&front[i]<0;
      far[i]=!on?0:Math.min(40,i%SIDE?far[i-1]+1:40,i>=up?far[i-up]+1:40);
    }
    for(let i=size-1;i>=0;i--)if(far[i]){
      if(i+up<size&&far[i+up]+1<far[i])far[i]=far[i+up]+1;
      if(i%SIDE<SIDE-1&&far[i+1]+1<far[i])far[i]=far[i+1]+1;
    }
    for(let j=PAD;j<PAD+CHUNK;j++)for(let k=PAD;k<PAD+CHUNK;k++){
      const i=k+j*SIDE;
      if(wall[i]!==id)continue;
      const x=x0+k,y=y0+j,t=(x&M)+(y&M)*N,f=front[i];
      let l;
      if(f>0){
        const g=HIGH-f;                       // 0 under the coping
        if(cave){
          // Split rock: uneven columns, each with a lit and a dark side, broken off at a ledge.
          const wide=Math.floor(x/34), step=13+(hash(wide,y-j>>7,641)*13|0), up2=f>step, u=x+(up2?11:0)+((n16[(x&M)+(f*3+wide*40&M)*N]-128)*.028|0);
          const k0=Math.floor(u/15), cut=k0*15+(hash(k0,up2?1:0,643)*9|0), col=u<cut?k0-1:k0, from=u<cut?(k0-1)*15+(hash(k0-1,up2?1:0,643)*9|0):cut, to=u<cut?cut:(k0+1)*15+(hash(k0+1,up2?1:0,643)*9|0);
          const q=u-from, e=to-u, tone=hash(col,up2?1:0,645);
          l=2.3+(tone-.5)*1.5+(up2?.25:0);
          if(e<=1)l=.4;else if(e<=3)l-=.8;else if(q<2)l+=1.3;
          if(f===step)l=Math.max(l,3)+1;else if(f===step-1)l=Math.min(l,1);else if(f===step-2)l-=.5;
          const grain=n8[(x*2&M)+(f*5+col*37&M)*N];
          if(grain>196)l+=.5;else if(grain<54)l-=.6;
          if(f<4)l-=1.1;else if(g<5)l-=1;
          if(green&&g<3+(n8[(x*3&M)+(7*N)]>>5)){pix[i]=RAMP.grass[g===0?5:hash(x>>1,0,647)>.5?3:2];continue}
        }else{
          const h=tomb?13:9,w=tomb?30:20,row=Math.floor((f-1)/h),q=(x+(row%2?w>>1:0))%w,tone=hash(Math.floor((x+(row%2?w>>1:0))/w),row+(y-j>>6),77);
          l=2.1+(tone>.66?.6:tone<.2?-.5:0)+(n8[t]>182?.5:0);
          const m=(f-1)%h;                    // 0 at the foot of the stone
          if(m===0||q===0)l=1;else if(m===h-1||q===1)l+=.8;else if(m===1||q===w-1)l-=.6;
          if(g<5)l-=g<2?1.6:.9;               // the coping's shade
          if(f<4)l-=.9;
          if(tomb&&f>=HIGH-14&&f<HIGH-6){     // a painted band
            const z=Math.abs((x%16)-8), b=HIGH-7-f;
            pix[i]=b===0||b===7?r[1]:z===b||z===b+1?RAMP.rug[5]:z<b?RAMP.rug[3]:ink('#2c5a5c');
            continue;
          }
        }
        if(!cave&&n16[t]>176&&n8[t]>120&&!tomb){pix[i]=MOSS[n8[t]>160?1:0];continue}
      }else{
        const e=far[i];
        const brim=roof?3+(n16[(x*2&M)+(y*2&M)*N]>>4)*.9:0;      // how wide the bare edge is here
        if(roof&&e>brim){pix[i]=e<brim+6?shaded(roof[(x&511)+(y&511)*512],.42-(e-brim)*.06):roof[(x&511)+(y&511)*512];continue}
        if(e>30){pix[i]=pack(12,10,20);continue}
        const upper=front[i-up]>=0||wall[i-up]!==id,left=wall[i-1]!==id,right=wall[i+1]!==id||front[i+1]>0,lip=front[i+up]>0;
        if(green){
          // Turf right up to the edge: blades, lit where it turns over.
          const b=hash(x>>1,y>>2,649);
          pix[i]=RAMP.grass[e===1?(upper||left?6:lip?5:2):e===2&&(upper||left)?5:b>.84?5:b>.5?4:b>.16?3:2];continue;
        }
        if(roof){
          // Bare rock: broken slabs, no two the same height.
          const q=(x&255)+(y&255)*256, v=cobble.level[q], tone=hash(cobble.id[q],9,651);
          l=v===0?2.2:3.1+tone*1.7+(v===3?.7:v===1?-.8:0)-(right?.8:0);
        }else if(cave)l=e<4?4.6-(right?1.4:0):e<13?3.6+(n8[t]-128)*.012:3;
        else{
          const s=wall[i-up*12]!==id||front[i+up*12]>0||wall[i+up*12]!==id?x:y, q=(s+4)%24, tone=hash(Math.floor((s+4)/24),4,73);
          l=e<=13?(q===0?2:q===1?5:tone<.3?3.6:tone>.8?4.6:4)+(n8[t]>178?.6:n8[t]<74?-.7:0):e===14?1:3;
        }
        if(e===1)l=upper||left?6:lip?5.4:right?3:4;
        else if(e===2&&!cave)l=lip?5:Math.max(l,4);
        if(e>14){
          // Rough rock falling away into the dark.
          const dark=Math.min(1,(e-13)/17), v=1.4+(n16[t]-128)*.012+(n8[t]-128)*.006;
          pix[i]=mixed(r[Math.max(0,Math.min(3,Math.round(v)))],12,10,20,.25+dark*.75);
          continue;
        }
      }
      pix[i]=r[Math.max(0,Math.min(6,Math.round(l)))];
    }
    if(!this.theme.open&&!this.theme.bare)this.hangings(x0,y0,pix);
  }
  // The tops of the hills round an open land: treetops or bare rock, a square that repeats.
  roof(){
    if(this.roofed)return this.roofed;
    const look=ROOF[this.theme.open], Q=512, buf=new Uint32Array(Q*Q).fill(look.base), n=Math.floor(Q/look.step), list=[];
    for(let j=0;j<n;j++)for(let k=0;k<n;k++){
      const a=hash(k,j,301),b=hash(k,j,302),c=hash(k,j,303), r=look.r[0]+(look.r[1]-look.r[0])*c*c;
      const x=(k+.15+a*.7)*Q/n,y=(j+.15+b*.7)*Q/n;
      for(const ox of [0,Q,-Q])for(const oy of [0,Q,-Q])if(x+ox>-r-2&&x+ox<Q+r+2&&y+oy>-r-8&&y+oy<Q+r+2)list.push([x+ox,y+oy,r]);
    }
    list.sort((p,q)=>p[1]-q[1]||p[0]-q[0]);
    this.ox=0;this.oy=0;
    for(const [x,y,r] of list){
      const id=(Math.round(x+Q)%Q)*7+(Math.round(y+Q)%Q)*131, rnd=s=>hash(id,s,631);
      if(look.rock){this.boulder(buf,Q,Q,x,y,r*1.06,look.colours,id,null,1);continue}
      // A crown is a heap of smaller tufts, the low ones in the shade of the high ones.
      this.clump(buf,Q,Q,x+2,y+6,r,look.colours.subarray(0,2),false);
      const tufts=[];
      for(let k=0;k<9;k++){const a=k/9*TAU+rnd(k)*.5, d=r*(k%3===0?.34:.62)*(.85+rnd(k+20)*.3);tufts.push([x+Math.cos(a)*d,y-3+Math.sin(a)*d*.86,r*(.36+rnd(k+40)*.14)])}
      tufts.push([x-r*.16,y-3-r*.2,r*.46]);
      tufts.sort((a,b)=>a[1]-b[1]);
      for(const [a,b,q] of tufts)this.clump(buf,Q,Q,a,b,q,look.colours,false,-((a-x)*.5+(b-y+3)*.85)/r*1.15-.15);
    }
    return this.roofed=buf;
  }
  // What stands along the high wall of a room that has a name (room.d, the place of its name in
  // Dungeon.FLOORS[...].rooms): books in the library, a fire in the smithy, webs in the spiders' den.
  // box(colour, x, y, w, h): x from the middle of the piece, y up from the foot of the wall.
  furnish(d,k,x,foot,dot){
    const mat=this.theme.border, dark=ink('#14101d'), W=RAMP.wood, S=RAMP.steel, G=['#77451c','#af7625','#dda83b','#f7d76d','#fff4b8'].map(ink), roll=q=>hash(k*7+q,d,this.seed+61);
    const box=(c,u,v,w,h)=>dot(Math.round(x+u),Math.round(foot-v),c,w,h);
    const round=(c,u,v,rx,ry)=>{for(let q=-ry;q<=ry;q++){const z=Math.round(rx*Math.sqrt(1-(q/(ry+.5))**2));box(c,u-z,v-q,z*2+1,1)}};
    if(mat==='dungeon'){
      if(d===0||d===1){                       // guards' room, armoury: a rack of weapons and shields
        box(dark,-21,32,42,32);box(W[1],-20,31,40,30);box(W[3],-20,31,40,3);box(W[3],-20,13,40,3);box(W[5],-20,31,40,1);
        for(let q=0;q<5;q++){const u=-17+q*8;
          if(d===0&&q%4===2){round(dark,u+1,17,8,9);round(RAMP.rug[3],u+1,17,7,8);round(RAMP.rug[5],u+1,17,3,3);round(G[3],u+1,18,1,1)}
          else if(roll(q)<.5){box(W[4],u,26,2,24);box(dark,u-3,34,8,8);box(S[5],u-1,34,4,8);box(S[6],u-1,34,1,7)}
          else{box(S[6],u,30,2,18);box(S[3],u+2,30,1,18);box(G[2],u-2,12,7,2);box(W[2],u,10,2,6)}}
      }else if(d===2){                        // library: shelves of books
        box(dark,-22,37,44,37);box(W[2],-21,36,42,35);box(W[5],-21,36,42,2);
        const tones=['#93263a','#2a5f9e','#2a7658','#b87a2a','#6a4a8a','#c9bfae'].map(ink);
        for(let row=0;row<3;row++){const v=33-row*11;box(W[0],-19,v,38,9);box(W[4],-20,v-9,40,2);
          for(let u=-18,q=row*9;u<16;q++){const w=2+(roll(q)*3|0),h=6+(roll(q+40)*3|0);if(roll(q+80)>.14){box(tones[roll(q+20)*6|0],u,v-9+h,w,h);box(S[6],u,v-10+h-1,1,1)}u+=w+(roll(q+60)>.8?3:0)}}
      }else if(d===3){                        // chapel: coloured glass over an altar with candles
        for(let v=0;v<30;v++){const half=v<6?Math.round(4+v*1.2):11;box(dark,-half-1,38-v,half*2+3,1)}
        for(let v=1;v<28;v++){const half=v<6?Math.round(3+v*1.2):10;for(let u=-half;u<=half;u++){const z=Math.abs(u)+Math.abs(v-13),c=u%7===0||v%9===0?'#2b2d3d':z<6?'#ffe27a':z<11?'#df5e45':(u>0)===(v>13)?'#3f86c9':'#4fae7a';box(ink(c),u,38-v,1,1)}}
        for(const u of [-19,17]){box(W[2],u-1,3,5,3);box(ink('#f4ecdc'),u,14,3,11);box(G[4],u+1,19,1,2);box(ink('#f6a53c'),u,18,3,4);box(G[4],u+1,17,1,3)}
      }else if(d===4){                        // wine cellar: casks lying in their cradles
        for(const [u,v,q] of [[-12,9,1],[12,9,2],[0,27,3]]){round(dark,u,v,12,10);round(W[2],u,v,11,9);round(W[4],u-1,v+1,9,7);for(let z=-8;z<9;z+=4)box(W[2],u+z,v+7,1,14);round(S[2],u,v,2,2);box(G[2],u-1,v+1,3,3);if(q<3)box(W[1],u-11,1,22,2)}
      }else if(d===5){                        // smithy: a forge with a fire, an anvil
        box(dark,-22,38,30,38);for(let v=0;v<37;v++)for(let u=0;u<28;u++)if((v+(u>>3&1)*3)%6)box(WALL.dungeon[(u*7+v*3)%11<3?3:2],-21+u,37-v,1,1);
        box(ink('#0b0a14'),-17,20,20,17);for(let u=0;u<18;u++){const h=5+Math.round(5*Math.abs(Math.sin(u*1.9+k)));box(ink('#dc6d20'),-16+u,2+h,1,h);box(ink('#f6a53c'),-16+u,h,1,Math.max(1,h-3));box(G[4],-16+u,Math.max(3,h-3),1,Math.max(1,h-7))}
        box(dark,11,15,16,15);box(S[4],10,14,18,5);box(S[6],10,14,18,1);box(S[2],15,9,8,5);box(S[3],12,4,14,3);
      }else{                                  // cells: bars and what is left behind them
        box(dark,-22,34,44,34);box(ink('#0b0a14'),-20,32,40,31);round(ink('#c2b09c'),-6,5,4,3);box(dark,-8,6,2,2);box(dark,-5,6,2,2);box(ink('#c2b09c'),1,3,9,2);
        for(let q=0;q<7;q++){box(S[5],-20+q*6,33,2,32);box(S[2],-18+q*6,33,1,32)}box(S[4],-21,24,42,2);box(S[4],-21,10,42,2);box(G[2],10,20,5,6);box(dark,12,18,1,2);
      }
      return;
    }
    if(mat==='cave'){
      if(d===0){                              // garden: big mushrooms
        for(const [u,h,r,c] of [[-13,22,11,0],[10,30,13,1],[-1,12,7,1]]){const p=c?['#1a1440','#573697','#7f4eba','#ab77d8','#dcb4f2']:['#14304a','#1b6f86','#2f9fae','#6fd6d8','#c9fff4'];
          box(ink('#6d5553'),u-3,h,7,h);box(ink('#cfb99b'),u-2,h,3,h);round(ink(p[0]),u,h+1,r,6);round(ink(p[1]),u,h+2,r-1,5);round(ink(p[2]),u-1,h+3,r-3,3);box(ink(p[3]),u-r+4,h+5,r,1);for(const z of [-5,1,5])if(z<r-4)box(ink(p[4]),u+z,h+3+(z&1),2,2)}
      }else if(d===1){                        // spiders: webs and what they caught
        const web=ink('#8f8aa8'),pale=ink('#c9c4dc');
        for(let q=0;q<8;q++)for(let z=0;z<34;z++)box(web,-20+Math.cos(q/7*1.5)*z*1.2,37-Math.sin(q/7*1.5)*z,1,1);
        for(const z of [9,17,25,32])for(let q=0;q<40;q++){const a=q/39*1.5,sag=1-.12*Math.sin(a*14)**2;box(pale,-20+Math.cos(a)*z*1.2*sag,37-Math.sin(a)*z*sag,1,1)}
        for(const [u,v] of [[14,14],[4,8]]){box(pale,u,37,1,37-v-8);round(dark,u,v,5,8);round(ink('#a8a2bc'),u,v,4,7);round(ink('#dcd8ea'),u-1,v+2,2,4);for(let z=-5;z<6;z+=3)box(web,u-3,v+z,7,1)}
      }else if(d===2){                        // crystal mine
        for(const [u,h,w,t] of [[-14,20,5,-.2],[-5,34,7,0],[6,25,6,.18],[15,15,4,.3]])for(let v=0;v<h;v++){const half=v>h-6?(h-v)*w/6/1.2:w/1.2;for(let z=-half;z<=half;z++)box(ink(z<-half+1.2||z>half-1.2?'#0e2342':z<-half*.2?'#a1f0f7':z<half*.25?'#52c2e2':'#2784b7'),u+z+v*t,v+1,1,1)}
      }else if(d===3){                        // windy cave: roots hanging down, a dark hole
        round(dark,0,17,16,14);round(ink('#0b0a14'),1,16,14,12);
        for(let q=0;q<9;q++){const u=-20+q*5,h=10+(roll(q)*20|0);for(let v=0;v<h;v++)box(ink(v%5?'#6b4a34':'#8f6846'),u+Math.round(Math.sin(v*.35+q)*1.6),37-v,v<h/2?2:1,1)}
      }else if(d===4){                        // miners' camp: a cart of ore, a pick and a lamp
        box(dark,-20,20,28,16);box(S[2],-19,19,26,13);box(S[4],-19,19,26,2);box(S[1],-19,10,26,1);for(const [u,v,c] of [[-15,23,'#a7abb2'],[-9,25,'#52c2e2'],[-3,23,'#a7abb2'],[2,24,'#dda83b']]){round(dark,u,v,4,3);round(ink(c),u,v,3,2)}
        for(const u of [-14,2]){round(dark,u,3,4,3);round(S[3],u,3,2,1)}
        for(let v=0;v<26;v++)box(W[4],13+v*.25,v+1,2,1);for(let q=0;q<17;q++)box(S[5],10+q,29-Math.round(((q-9)/4)**2*.8),1,3);
      }else if(d===5){                        // a spring running down the rock
        // Long threads of water, lighter in the middle, foam where it lands.
        for(let z=-8;z<=8;z++){const top=Math.abs(z)>6?6:Math.abs(z)>4?2:0,tone=roll(z+20);for(let v=top;v<36;v++){const gap=(v*2+Math.floor(tone*40))%23;box(ink(Math.abs(z)===8?'#1a4470':gap<3?'#dcf6f4':tone>.6?'#6fc6e0':tone>.25?'#3f8fc4':'#2a6fa8'),z,37-v,1,1)}}
        round(ink('#2a6fa8'),0,2,16,3);round(ink('#6fc6e0'),0,2,13,1);for(const [u,v,w] of [[-13,3,5],[-6,5,4],[0,4,5],[7,5,4],[10,3,4]])box(ink('#dcf6f4'),u,v,w,2);
      }else for(const [u,v] of [[-13,0],[2,4],[17,1]]){  // bats asleep
        // Folded wings that meet in a point at the feet, the head hanging down with two big ears.
        for(let q=0;q<17;q++){const w=q<5?2+q*.7:q<13?5.5:5.5-(q-12);for(let z=-w;z<=w;z++)box(z<-w+1||z>w-1||q===0?dark:Math.abs(z)<1?ink('#2c2142'):z<0?ink('#8a68b0'):ink('#5b4180'),u+z,37-v-q,1,1)}
        round(dark,u,18-v,4,4);round(ink('#8a68b0'),u,18-v,3,3);box(dark,u-5,15-v,3,4);box(dark,u+3,15-v,3,4);box(ink('#c79be0'),u-4,15-v,1,3);box(ink('#c79be0'),u+4,15-v,1,3);box(dark,u-2,18-v,2,1);box(dark,u+1,18-v,2,1);
      }
      return;
    }
    const R=WALL.tomb;
    if(d===0){                                // shrine: a gold disc over an altar with bowls
      round(R[0],0,26,12,11);round(G[1],0,26,11,10);round(G[2],0,26,9,8);round(G[0],0,26,6,5);round(G[3],-1,27,4,3);for(let q=0;q<8;q++)box(G[4],Math.cos(q*.785)*8,26+Math.sin(q*.785)*7,2,2);
      box(R[0],-21,13,42,13);box(R[5],-20,12,40,3);box(R[3],-18,9,36,9);box(RAMP.rug[3],-6,12,12,11);box(RAMP.rug[6],-6,3,12,1);
      for(const u of [-16,13]){box(G[1],u-1,16,7,4);box(G[3],u-1,16,7,1);box(ink('#f6a53c'),u+1,20,3,4);box(G[4],u+2,19,1,3)}
    }else if(d===1){                          // coffins standing in the wall
      for(const u of [-12,12]){for(let v=0;v<36;v++){const w=v<9?5+v*.55:10-(v-9)*.16;for(let z=-w;z<=w;z++)box(z<-w+1||z>w-1||v===0?R[0]:v>28?R[3]:(v%9<2)?G[2]:z<0?R[5]:R[4],u+z,36-v,1,1)}round(ink('#d2905e'),u,29,4,4);box(dark,u-2,30,1,2);box(dark,u+2,30,1,2);box(ink('#3a4d78'),u-4,33,9,2);box(G[3],u-1,22,3,8)}
    }else if(d===2){                          // statues of guards
      for(const u of [-12,12]){box(R[0],u-8,5,17,5);box(R[4],u-7,4,15,3);box(R[0],u-7,23,14,18);box(R[4],u-6,22,12,17);box(R[5],u-6,22,4,16);box(R[2],u-1,17,1,12);box(R[2],u-6,14,12,2);round(R[0],u,28,6,6);round(R[4],u,28,5,5);box(R[6],u-3,32,5,2);box(R[0],u-3,28,2,2);box(R[0],u+2,28,2,2);box(R[5],u-4,36,9,2);box(W[2],u+8,34,2,30);box(S[5],u+7,37,4,6)}
    }else if(d===3){                          // a painted wall
      box(R[0],-22,35,44,32);box(ink('#e0c08a'),-21,34,42,30);box(ink('#93263a'),-21,34,42,2);box(ink('#93263a'),-21,7,42,3);
      const man=(u,c)=>{round(ink('#5a2f22'),u,26,2,2);box(ink(c),u-2,23,5,8);box(ink('#5a2f22'),u-2,15,2,6);box(ink('#5a2f22'),u+2,15,2,6);box(ink('#5a2f22'),u+3,22,4,1);box(ink('#5a2f22'),u+7,28,1,17)};
      man(-15,'#2a5f7a');man(-3,'#93263a');man(9,'#2a5f7a');round(ink('#dda83b'),16,28,3,3);
    }else if(d===4){                          // shelves of offerings
      box(R[0],-22,36,44,36);box(R[2],-20,34,40,32);for(const v of [19,2])box(R[6],-21,v,42,2);
      const pots=[['#d2905e','#86452f'],['#52a08a','#1f5a4a'],['#dda83b','#77451c'],['#c9bfae','#7a7068']];
      for(let row=0;row<2;row++)for(let q=0;q<4;q++){const [a,b]=pots[roll(q+row*9)*4|0],u=-15+q*10,v=row?3:20;round(ink(b),u,v+5,4,5);round(ink(a),u-1,v+5,2,4);box(ink(b),u-2,v+11,5,2)}
    }else if(d===5){                          // spears against the wall
      box(W[1],-21,24,42,3);box(W[1],-21,9,42,3);
      for(let q=0;q<7;q++){const u=-18+q*6;box(W[3],u,31,2,31);box(W[5],u,31,1,31);box(dark,u-2,38,6,8);box(S[5],u-1,37,4,6);box(S[6],u,38,2,2);box(RAMP.rug[4],u-1,30,4,3)}
    }else for(const u of [-12,11]){           // steles full of signs
      box(R[0],u-9,35,19,35);box(R[4],u-8,34,17,33);box(R[6],u-8,34,17,2);box(R[5],u-8,32,2,30);
      for(let q=0;q<18;q++)if(roll(q+(u>0?30:0))>.2)box(R[1],u-5+q%3*5,29-Math.floor(q/3)*4,2+(roll(q+50)*2|0),2);
      box(R[2],u-10,4,21,4);
    }
  }
  // Things on the high walls between the torches: one kind of set a floor, and the furniture of the
  // rooms that have a name.
  hangings(x0,y0,pix){
    const mat=this.theme.border;
    const dot=(x,y,c,w=1,h=1)=>{for(let j=0;j<h;j++)for(let k=0;k<w;k++){const a=x+k-x0,b=y+j-y0;if(a>=PAD&&b>=PAD&&a<PAD+CHUNK&&b<PAD+CHUNK)pix[a+b*SIDE]=c}};
    for(const [n,r] of this.rooms.entries()){
      const foot=r.y0*T+WALL_R;
      if(foot<y0||foot-HIGH>y0+SIDE||r.x1*T+T<x0||r.x0*T>x0+SIDE)continue;
      if(r.d>=0){
        // How far apart: racks close together, one or two forges to a wall. The same from both ends.
        const step=(mat==='cave'?[92,118,84,118,170,190,76]:mat==='tomb'?[170,76,92,76,60,56,84]:[92,72,54,170,92,210,54])[r.d];
        const mid=(r.x0+r.x1+1)*T/2, side=Math.floor((r.x1-r.x0+1)*T/2-34);
        for(let k=-Math.floor(side/step);k<=side/step;k++){
          const x=Math.round(mid+k*step);
          if(x>x0-30&&x<x0+SIDE+30&&!this.open(x,foot-T,30)&&!this.torches.some(q=>Math.abs(q.y-foot)<60&&Math.abs(q.x-x)<30))this.furnish(r.d,k+20,x,foot,dot);
        }
        continue;
      }
      const w=r.x1-r.x0+1,count=Math.max(2,Math.round(w/5));
      for(let k=0;k<=count;k++){
        const x=Math.round((r.x0+k*w/count)*T), pick=hash(k,n,this.seed+31);
        if(k===0||k===count||this.open(x,foot-T,36)||x<x0-40||x>x0+SIDE+40)continue;
        if(mat==='dungeon'){
          if(r.k==='boss'||pick<.5){          // a banner on a rod
            const red=RAMP.rug, a=x-9,b=foot-HIGH+4;
            dot(a-3,b,ink('#14101d'),24,3);dot(a-2,b+1,RAMP.wood[5],22,1);
            for(let q=0;q<24;q++){const cut=q>18?Math.abs(8.5-0)-(q-18)*1.6:9;for(let u=0;u<18;u++){if(q>18&&Math.abs(u-8.5)<(q-18)*1.7)continue;const fold=(u+(q>>3))%6;dot(a+u,b+3+q,u===0||u===17?red[0]:u===2||u===15?red[5]:red[fold<2?4:fold<4?3:2])}}
            dot(x-3,b+9,red[6],6,2);dot(x-1,b+7,red[6],2,8);
          }else if(pick<.78){                 // a barred window
            dot(x-12,foot-29,ink('#14101d'),24,18);dot(x-10,foot-27,ink('#0c1020'),20,14);
            for(let q=0;q<4;q++){dot(x-8+q*5,foot-27,RAMP.steel[5],2,14);dot(x-7+q*5,foot-27,RAMP.steel[2],1,14)}
            dot(x-13,foot-31,WALL.dungeon[5],26,2);dot(x-13,foot-11,WALL.dungeon[4],26,2);
          }else for(const [u,len] of [[-6,18],[5,12]])for(let q=0;q<len;q+=3){dot(x+u+(q%6?1:0),foot-HIGH+3+q,RAMP.steel[6],2,2);dot(x+u+(q%6?1:0),foot-HIGH+5+q,RAMP.steel[1],2,1)}
        }else if(mat==='cave'){
          const blue=pick<.5;
          for(let q=0;q<5;q++){               // crystals or glowing mushrooms at the foot of the wall
            const u=x-18+q*9+Math.floor(hash(q,k,n+5)*4), h=8+Math.floor(hash(q,k,n+6)*(blue?18:8));
            if(blue)for(let v=0;v<h;v++){const half=v<3?v:3;for(let z=-half;z<=half;z++)dot(u+z,foot-h+v-1,ink(z===-half||z===half?'#0e2342':z<0?'#a1f0f7':z===0?'#52c2e2':'#2784b7'))}
            else{dot(u,foot-h,ink('#cfb99b'),2,h);dot(u+2,foot-h,ink('#6d5553'),1,h);dot(u-4,foot-h-2,ink('#1a1440'),10,3);dot(u-3,foot-h-4,ink('#7f4eba'),8,3);dot(u-2,foot-h-5,ink('#ab77d8'),5,1);dot(u-1,foot-h-3,ink('#a1f0f7'),2,1)}
          }
        }else{
          const r2=WALL.tomb;                 // a niche with an urn, or a carved figure
          dot(x-11,foot-31,r2[0],22,31);dot(x-13,foot-33,r2[6],26,2);dot(x-13,foot-31,r2[2],2,31);dot(x+11,foot-31,r2[4],2,31);
          if(pick<.55){
            const c=ramp('2a1520 86452f d2905e efbf8d 3a4d78');
            for(let v=0;v<16;v++){const half=v<2?4:v<4?3:Math.round(7-Math.abs(v-9)*.55);for(let z=-half;z<=half;z++)dot(x+z,foot-18+v,z===-half||z===half?c[0]:v===9?c[4]:z<-1?c[3]:z<3?c[2]:c[1])}
          }else{
            dot(x-5,foot-26,r2[4],10,9);dot(x-3,foot-23,r2[0],2,2);dot(x+1,foot-23,r2[0],2,2);dot(x-7,foot-17,r2[3],14,13);dot(x-5,foot-16,r2[5],2,11);dot(x-1,foot-15,r2[1],2,11);dot(x-9,foot-4,r2[2],18,3);
          }
        }
      }
    }
  }
  // Something standing in a room: a pillar on one cell, a low wall or a stone coffin on more.
  block(p,x0,y0,pix){
    const r=WALL[this.theme.border]||WALL.stone, tomb=this.theme.border==='tomb', {n8,n16}=tex, up=LIFT, face=up+8;
    const w=p.w,h=p.h+up, single=p.w<70&&p.h<70, coffin=tomb&&!single, topH=h-face, seed=Math.round(p.x*3+p.y*71), rnd=s=>hash(seed,s,661);
    const moss=tomb||this.theme.border==='castle'||this.theme.border==='metal'||this.theme.border==='brick'?null:[MOSS[2],MOSS[2],MOSS[0],MOSS[1],MOSS[1]];
    // The cap is laid of dressed slabs in two courses; the face under it of stones in rows of ten.
    const slabs=[], rows=topH>46?2:1;
    for(let c=0;c<rows;c++){
      const ya=Math.round(topH*c/rows), yb=Math.round(topH*(c+1)/rows);let x=0,k=0;
      while(x<w){let n=26+(hash(seed+c*9,k,663)*18|0);if(w-x-n<16)n=w-x;slabs.push([x,ya,x+n,yb,hash(seed+c*9,k,665)]);x+=n;k++}
    }
    const slabAt=(u,v)=>{for(const s of slabs)if(u>=s[0]&&u<s[2]&&v>=s[1]&&v<s[3])return s;return slabs[0]};
    // Corners knocked off, and a crack that runs across a slab and down the face.
    const chip=(u,v)=>{const a=Math.min(u,w-1-u),b=v,c=(u<w/2?0:1);return a+b<2+rnd(c+1)*4||Math.min(u,w-1-u)+(h-1-v)<1.5};
    const crackX=Math.round(w*(.24+rnd(9)*.52)), crack=v=>crackX+Math.round(Math.sin(v*.21+rnd(8)*9)*3+((v*7+seed)%5>2?1:0)), longCrack=rnd(7)>.35;
    for(let v=Math.max(0,PAD+y0-p.y+up);v<h&&p.y-up+v<y0+PAD+CHUNK;v++)for(let u=Math.max(0,PAD+x0-p.x);u<w&&p.x+u<x0+PAD+CHUNK;u++){
      if(!coffin&&chip(u,v))continue;
      const i=p.x+u-x0+(p.y-up+v-y0)*SIDE, x=p.x+u,y=p.y+v, t=(x&M)+(y&M)*N, g=n8[(x*2&M)+(y*2&M)*N];
      const edge=Math.min(u,w-1-u,v,topH-1-v);
      let l,green=0;
      if(v>=topH){
        const f=h-1-v, c=Math.floor((v-topH)/10), q0=c%2?9:0;
        if(coffin){
          l=f<3?0:f>face-4?4:(u%22<2)?1:(u%22<4)?4:f===8||f===9?5:2.6;
        }else{
          // One stone: its own width, its own tone, a lit top edge and a dark foot.
          let a=-q0,k=0,b;for(;;){b=a+14+(hash(seed+c*31,k,667)*11|0);if(u<b||b>=w)break;a=b;k++}
          const inside=(v-topH)%10, tone=hash(seed+c*31,k,669);
          l=2.3+(tone-.5)*1.3;
          if(inside===0)l=v===topH?0:1;else if(u===a&&a>0)l=1;
          else if(inside===1)l+=1.1;else if(inside===9)l-=.7;else if(u===a+1)l+=.6;
          else if(g>192)l+=.6;else if(g<56)l-=.8;
          if(v<topH+4&&v>topH)l-=1;                               // in the shade of the cap
          if(f<2)l=f?1:0;
          if(moss&&f<8&&n16[(x*2&M)+(97*N)]*.9+(8-f)*9>172)green=f<3?1:f>5?3:2;
        }
        if(u===0||u===w-1)l=0;else if(u===1)l+=.7;else if(u===w-2)l-=.6;
        if(v===topH)l=0;
      }else if(coffin){
        if(edge===0)l=v===0||u===0?6:3;
        else if(edge<4)l=v<4||u<4?5:3;
        else if(edge===4)l=v===4||u===4?2:5;
        else{
          // The lid: a ridge along it and carved bands.
          const long=w>=p.h?v-topH/2:u-w/2, along=w>=p.h?u:v;
          l=Math.abs(long)<1.5?6:Math.abs(long)<4?(long<0?5:3):along%26<2?2:along%26<4?5:4;
          if(g<50)l-=.8;
        }
      }else{
        const s=slabAt(u,v), e=Math.min(u-s[0],v-s[1]), e2=Math.min(s[2]-1-u,s[3]-1-v);
        l=3.9+(s[4]-.5)*1.1;
        if(edge===0)l=v===0||u===0?6:2;                           // the worn rim of the whole cap
        else if(edge===1&&(v===1||u===1))l=5.2;
        else if(e===0)l=1.6;else if(e===1)l+=1;else if(e2===0)l-=1;   // joints
        else if(g>196)l+=.7;else if(g<48)l-=1;                       // pits and worn places
        else if(single){
          // A pillar: a round drum let into the cap.
          const d=Math.hypot(u-w/2+.5,(v-topH/2+.5)*w/topH), lit=-(u-w/2)*.6-(v-topH/2)*.8;
          if(d<w*.34)l=d>w*.31?1.4:d>w*.27?(lit>4?5.6:lit<-6?2.4:4):d>w*.24?2:tomb?4.6:3.6+(g>150?.5:0);
        }
        if(moss&&edge>1&&n16[t]*.8+n8[t]*.2>176-(v>topH-12?14:0)&&!(single&&Math.hypot(u-w/2,v-topH/2)<w*.3))green=g>150?3:g>84?2:1;
      }
      if(longCrack&&!coffin&&!single&&v>5&&v<h-6){const q=u-crack(v);if(q===0){l=Math.min(l,1);green=0}else if(q===1&&v<topH)l+=.8}
      pix[i]=green?moss[green+1]:r[Math.max(0,Math.min(6,Math.round(l)))];
    }
  }
  // A ring set into the floor of the boss's room and of the hall the heroes start in.
  inlay(x,y,l){
    for(const r of this.rooms){
      if(r.k!=='boss'&&r.k!=='start'&&r.k!=='elite')continue;
      const dx=x-(r.x0+r.x1+1)*T/2,dy=y-(r.y0+r.y1+1)*T/2,far=r.k==='boss'?232:r.k==='elite'?170:112;
      if(Math.abs(dx)>far||Math.abs(dy)>far)continue;
      const d=Math.hypot(dx,dy);
      if(d>far)return l;
      if(d>far-4||d>far-26&&d<far-22)return 5;
      if(d>far-22)return (Math.floor((Math.atan2(dy,dx)+Math.PI)/Math.PI*(far>200?22:14)))%2?2:4;
      return Math.max(1,l-1);
    }
    return l;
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
    const mirror=this.lamps?this.lampLight(x0,y0,kind,pix,wall):null;if(this.lamps)yield;
    // Cut the middle out.
    const w=Math.min(CHUNK,this.w-kx*CHUNK),h=Math.min(CHUNK,this.h-ky*CHUNK);
    const px=new Uint32Array(w*h);
    for(let y=0;y<h;y++)px.set(pix.subarray(PAD+(y+PAD)*SIDE,PAD+(y+PAD)*SIDE+w),y*w);
    return {w,h,px,water:this.waves(x0,y0,w,h,kind,deep,wall),mirror:mirror&&this.cut(mirror,w,h)};
  }

  cut(all,w,h){
    const px=new Uint32Array(w*h);let some=false;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(all[PAD+x+(y+PAD)*SIDE]){px[x+y*w]=0xff000000;some=true}
    return some?px:null;
  }

  // Water that stands on the floor of a room: 1 water, 2 wet stone round it. Round shapes that keep
  // clear of walls, blocks, spikes and other kinds of floor.
  puddles(x0,y0,kind,wall){
    const wet=this.wetMask??=new Uint8Array(SIDE*SIDE), g=GLOW[this.theme.border], {n16b,n32b}=tex;
    wet.fill(0);let some=false;
    for(const [n,r] of this.rooms.entries()){
      const ax=r.x0*T,bx=(r.x1+1)*T,ay=r.y0*T+WALL_R,by=(r.y1+1)*T;
      if(ax>=x0+SIDE||bx<=x0||ay>=y0+SIDE||by<=y0||r.k==='boss'||r.k==='shop'||hash(n,5,this.seed+63)*10>=g.wet)continue;
      const bar=158+hash(n,6,this.seed+63)*20;
      const lie=this.pieces.filter(p=>p.x<bx&&p.x+p.w>ax&&p.y<by&&p.y+p.h>ay).map(p=>[p.x,p.y-LIFT,p.x+p.w,p.y+p.h]).concat(this.dry.map(([x,y])=>[x*T,y*T,x*T+T,y*T+T]))
        .filter(q=>q[0]<x0+SIDE+40&&q[2]>x0-40&&q[1]<y0+SIDE+40&&q[3]>y0-40);
      for(let cy=Math.floor((y0-40)/T);cy*T<y0+SIDE+40;cy++)for(let cx=Math.floor((x0-40)/T);cx*T<x0+SIDE+40;cx++){
        const c=cx<0||cy<0||cx>=this.cols||cy>=this.rows?0:this.under[cx+cy*this.cols];
        if(c&&c!==K&&c!==O&&c!==D&&c!==TILE)lie.push([cx*T,cy*T,cx*T+T,cy*T+T]);
      }
      for(let y=Math.max(ay,y0)&~1;y<Math.min(by,y0+SIDE);y+=2)for(let x=Math.max(ax,x0)&~1;x<Math.min(bx,x0+SIDE);x+=2){
        const u=Math.round(x*.34)&M,v=Math.round(y*.68)&M;
        let f=n32b[u+v*N]*.8+n16b[(x>>1&M)+(y&M)*N]*.2;
        if(f<bar-12)continue;
        let d=Math.min(x-ax,bx-x,y-ay,by-y);
        for(const q of lie)d=Math.min(d,Math.max(q[0]-x,x-q[2],q[1]-y,y-q[3]));
        if(d<30)f-=(30-Math.max(0,d))*2.6;
        const what=f>bar?1:f>bar-9?2:0;
        if(!what)continue;
        for(let q=0;q<4;q++){const k=x+(q&1)-x0,j=y+(q>>1)-y0,i=k+j*SIDE;if(k<0||j<0||k>=SIDE||j>=SIDE||wall[i])continue;const c=kind[i];if(c===K||c===O||c===D||c===TILE){wet[i]=what;some=true}}
      }
    }
    return some?wet:null;
  }

  // The light of the lamps on everything painted so far. Each lamp counts in steps with a grain
  // between them, stones are brighter on the side that looks at it, blocks throw a shadow, and
  // water shows it again as a broken streak. Returns what mirrors, or null.
  lampLight(x0,y0,kind,pix,wall){
    const g=GLOW[this.theme.border], [ra,ga,ba]=g.amb, size=SIDE*SIDE, up=SIDE, rock=MATS.indexOf('rock')+1, front=this.front;
    const near=this.lamps.filter(l=>l.x+l.r>x0&&l.x-l.r<x0+SIDE&&l.foot+l.r>y0&&l.y-l.r<y0+SIDE);
    const blocks=this.pieces.filter(p=>p.x<x0+SIDE+110&&p.x+p.w>x0-110&&p.y<y0+SIDE+110&&p.y+p.h>y0-110);
    const lum=this.lum??=new Float32Array(size), lit=this.lit??=new Float32Array(size), mir=this.mir??=new Uint8Array(size), wet=g.wet?this.puddles(x0,y0,kind,wall):null;
    mir.fill(0);let shine=false;const cave=this.theme.border==='cave', tint=this.theme.border==='tomb'?0:cave?18:27;
    const pool=this.theme.border==='dungeon';
    if(pool)this.pools(x0,y0,kind,pix,wall);
    for(let i=0;i<size;i++){const c=pix[i];lum[i]=(c&255)*.3+(c>>>8&255)*.59+(c>>>16&255)*.11}
    const reach=near.map(l=>{const r=this.rooms[l.room];return r?[r.x0*T-20,(r.x1+1)*T+20,r.y0*T-46,(r.y1+1)*T+30]:[-1e9,1e9,-1e9,1e9]});
    const foot=cave?12:20;
    // What reaches the 2 x 2 px at (x, y): from the lamps, from the hole above, and where most comes from.
    // what: 0 floor, 1 front of the high wall, 2 its top, 3 top of a block, 4 front of a block.
    let ar=0,ag=0,ab=0,sum=0,ux=0,uy=0,day=0,sky=null;
    const gather=(x,y,what,block,grain)=>{
      ar=ag=ab=sum=ux=uy=day=0;
      for(let n=0;n<near.length;n++){
        const l=near[n], q=reach[n], out=Math.max(q[0]-x,x-q[1],q[2]-y,y-q[3]);
        if(out>70)continue;
        const dx=l.x-x;
        if(l.k==='gieng'){
          // Panes of day on the floor with the shadow of the bars between them, and a soft pool round it.
          const u=dx+(l.foot-y)*.32, h=l.half, z=Math.abs(u), e=Math.abs(l.foot-y)*1.3, d=Math.hypot(dx,(l.foot-y)*1.25);
          if(d<l.r)day=(1-d/l.r)*(1-d/l.r)*.55;
          if(what!==4){
            if(cave){const q=Math.hypot(u,e)+(tex.n32[(x&M)+(y&M)*N]-128)*.34+(tex.n16[(x&M)+(y&M)*N]-128)*.12;if(q<h)day+=.46*(q>h-14?.55:1)}
            else if(z<h&&e<h&&z>=5&&e>=6&&Math.abs(z-h/2)>=4)day+=.42*(z>h-7||e>h-8?.6:1);
          }
          day*=l.p;sky=l.c;
          continue;
        }
        const hung=l.k==='duoc'||l.k==='chan';
        if(hung&&!what&&y<l.foot-2)continue;
        const dy=(what===1||what===2?l.y:what===3?l.foot-LIFT-8:l.foot+4)-y, d=Math.hypot(dx,what===1?dy:dy*1.18);
        if(d>=l.r)continue;
        let v=1-d/l.r;v*=Math.sqrt(v)*l.p;
        if(out>0)v*=1-out/70;
        if(what===4&&l.foot<block.y+block.h+6)v*=l.own===block?.3:.2;
        else if(!what&&d>16){
          // Low stones: the shadow is as long as the lamp is far, within reason.
          const L=Math.min(d-8,22+d*.3),vx=dx/d*L,vy=(l.foot-y)/d*L;
          for(const p of blocks){
            if(p===l.own)continue;
            let t0=0,t1=1;
            if(vx){const a=(p.x-x)/vx,e=(p.x+p.w-x)/vx;if(a<e){if(a>t0)t0=a;if(e<t1)t1=e}else{if(e>t0)t0=e;if(a<t1)t1=a}}else if(x<p.x||x>p.x+p.w)continue;
            if(t0>t1)continue;
            if(vy){const a=(p.y+10-y)/vy,e=(p.y+p.h-y)/vy;if(a<e){if(a>t0)t0=a;if(e<t1)t1=e}else{if(e>t0)t0=e;if(a<t1)t1=a}}else if(y<p.y+10||y>p.y+p.h)continue;
            if(t0<=t1){v*=.22;break}
          }
        }
        v=Math.floor(v*7+grain*.8)/7;
        if(v<=0)continue;
        if(cave&&what>2)v*=.62;
        sum+=v;ar+=v*l.c[0];ag+=v*l.c[1];ab+=v*l.c[2];ux+=v*dx/(d+1);uy+=v*dy/(d+1);
      }
      if(sum){
        // Many lamps together do not burn the stones white.
        const q=1.25*(1-Math.exp(-sum*.95))/sum;ar*=q;ag*=q;ab*=q;ux/=sum;uy/=sum;
      }
    };
    const glass=near.filter(l=>l.k!=='gieng');
    for(let J=PAD;J<PAD+CHUNK;J+=2)for(let K=PAD;K<PAD+CHUNK;K+=2){
      const X=x0+K,Y=y0+J, grain=(BAYER[(Y>>1&3)*4+(X>>1&3)]+.5)/16;
      let done=-1;
      for(let z=0;z<4;z++){
        const k=K+(z&1),j=J+(z>>1),i=k+j*SIDE,x=x0+k,y=y0+j,id=wall[i];
        let c=pix[i],what=0,block=null;
        if(!kind[i]&&!id)continue;
        if(id===rock){if(front[i]<0){if((c&0xffffff)===0x140a0c)continue;what=2}else what=1}
        else if(id){what=3;for(const p of blocks)if(x>=p.x&&x<p.x+p.w&&y>=p.y-LIFT&&y<p.y+p.h){block=p;if(y>=p.y+p.h-foot)what=4;break}}
        const w=!id&&wet?wet[i]:0;
        const sx=lum[k<PAD+CHUNK-1?i+1:i]-lum[k>PAD?i-1:i], sy=lum[j<PAD+CHUNK-1?i+up:i]-lum[j>PAD?i-up:i];   // inside the square only
        if(w===1){                               // water: the stone below it, darker and bluer
          const top=wet[i-up*2]!==1,low=wet[i+up*2]!==1;
          c=top?shaded(c,.66):low&&hash(x>>4,y>>4,89)<.7?mixed(c,168,190,212,.3):mixed(shaded(c,.52),36,62,104,.4);
          mir[i]=top?0:1;shine=true;
        }else if(w===2)c=shaded(c,.2);
        else if(!id&&kind[i]===W_&&kind[i-up*14]===W_){mir[i]=1;shine=true}
        // Straight down from a lamp over water: its own picture, long and broken.
        if(mir[i])for(const l of glass){
          const s=y-l.foot;if(s<=0||s>=230||Math.abs(l.x-x)>18)continue;
          const wob=Math.round(Math.sin(y*.42+l.x)*2.4+Math.sin(y*.17)*2), half=5+s*.035, a=Math.abs(l.x-x+wob);
          if(a<half&&hash(y>>1,l.x|0,91)>.2){const v=Math.ceil((1-s/230)*(1-a/half*.7)*4)/4*l.p*.85;c=mixed(c,Math.min(255,l.c[0]*265),Math.min(255,l.c[1]*285),Math.min(255,l.c[2]*330),Math.min(.9,v))}
        }
        if(done!==what){gather(X,Y,what,block,grain);done=what}
        let r=ra,gr=ga,b=ba,tr=0,tg=0,tb=0;
        if(sum){
          // Brighter on the side that looks at the lamp. Some of the lamp's own colour stays on a stone
          // that is blue: a flame makes it warm, not grey.
          const v=Math.max(.55,Math.min(1.6,1-(sx*ux+sy*uy)*.016));
          tr=ar*v;tg=ag*v;tb=ab*v;r+=tr*1.12;gr+=tg*1.12;b+=tb*1.12;
        }
        if(day){
          let v=Math.floor(day*(w===1?3.4:2)*9+grain*.8)/9;
          if(v>0){if(!id)v*=Math.max(.7,Math.min(1.4,1+(sx+sy)*-.006));r+=v*sky[0];gr+=v*sky[1];b+=v*sky[2]}
        }
        lit[i]=(r+gr+b)/3;
        pix[i]=pack(Math.min(255,(c&255)*Math.min(r,1.9)+tr*tint)|0,Math.min(255,(c>>>8&255)*Math.min(gr,1.9)+tg*tint)|0,Math.min(255,(c>>>16&255)*Math.min(b,1.9)+tb*tint)|0);
      }
    }
    return shine?mir:null;
  }
  // A pool in a stone floor: a kerb round it, and its wall going down on the far side.
  pools(x0,y0,kind,pix,wall){
    const r=RAMP.stone, at=(k,j)=>k<0||j<0||k>=SIDE||j>=SIDE?W_:kind[k+j*SIDE];
    for(let j=PAD;j<PAD+CHUNK;j++)for(let k=PAD;k<PAD+CHUNK;k++){
      const i=k+j*SIDE;
      if(kind[i]!==W_||wall[i])continue;
      let n=0,w=0,e=0,s=0;
      while(n<17&&at(k,j-n-1)===W_)n++;
      while(w<7&&at(k-w-1,j)===W_)w++;
      while(e<7&&at(k+e+1,j)===W_)e++;
      while(s<7&&at(k,j+s+1)===W_)s++;
      const x=x0+k,y=y0+j,d=Math.min(n,w,e,s);
      if(d<5){const q=(n<5||s<5?x:y)%22;pix[i]=r[d===0?1:q===0?1:d===1||q===1?6:d===4?2:hash(Math.floor((n<5||s<5?x:y)/22),n<5?1:2,81)>.6?4:5];}
      else if(n<17&&w>=5&&e>=5){const v=n-5,q=(x+(v>5?11:0))%22;pix[i]=v>10?pack(16,34,66):r[v===5||q===0?0:v<2?1:2];}
      else if(w===5||e===5)pix[i]=shaded(pix[i],.4);
    }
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
      if(this.lamps)this.glints(out,w,h,x0,y0,f);
      frames.push(out);
    }
    return frames;
  }

  // Foam and glints of a pool in the rooms: as bright as the light there, and under a lamp they are its fire.
  glints(out,w,h,x0,y0,f){
    const lit=this.lit, mir=this.mir;
    for(let y=0,o=0;y<h;y++)for(let x=0;x<w;x++,o++){
      const i=PAD+x+(PAD+y)*SIDE, c=out[o];
      if(!mir[i]){out[o]=0;continue}
      if(c){const v=Math.min(1.1,lit[i]*.8);out[o]=pack((c&255)*v|0,(c>>>8&255)*v|0,(c>>>16&255)*v|0,c>>>24)}
    }
    for(const l of this.lamps){
      if(l.k==='gieng'||l.x<x0-30||l.x>x0+SIDE+30||l.foot>y0+SIDE||l.foot+230<y0)continue;
      for(let y=0;y<h;y++){
        const Y=y+y0+PAD,s=Y-l.foot;
        if(s<4||s>230||hash(Y>>1,f,l.x|0)>.34)continue;
        const long=3+(hash(Y>>1,f+7,l.x|0)*7|0),x=Math.round(l.x-x0-PAD+(hash(Y>>1,f+3,l.x|0)-.5)*(10+s*.08));
        for(let q=0;q<long;q++){const u=x+q;if(u>=0&&u<w&&mir[PAD+u+(PAD+y)*SIDE])out[u+y*w]=pack(Math.min(255,90+l.c[0]*165),Math.min(255,90+l.c[1]*165),Math.min(255,90+l.c[2]*165),200*(1-s/260)|0)}
      }
    }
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
    // Each clump is a heap of smaller tufts, the low ones in the shade of the high ones.
    for(const [x,y,r,q] of list){
      const a=x-x0,b=y-y0-3, tufts=[];
      this.clump(buf,w,h,a,b,r*.9,colours,false,-.9);
      for(let k=0;k<5;k++){const o=k/5*TAU+q*6,d=r*.56;tufts.push([a+Math.cos(o)*d,b+Math.sin(o)*d*.84,r*(.44+hash(k,Math.round(x),407)*.16)])}
      tufts.push([a-r*.2,b-r*.26,r*.5]);
      tufts.sort((m,n)=>m[1]-n[1]);
      for(const [m,n,s] of tufts)this.clump(buf,w,h,m,n,s,colours,false,-((m-a)*.45+(n-b)*.85)/r*1.2-.1);
    }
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
(globalThis.Repaint??=[]).push(()=>{cloudTile=planeArt=null});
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
