// Camera zoom while playing (not on a shared screen): >1 shows less of the map, bigger heroes.
const CAMERA_ZOOM = 1.5;
// How high (px) Lao Thủ flies up for Thiên Thương Giáng.
const SKY = 120;
const RADIUS_PX = 17;  // hero body radius (Engine RADIUS), for drawing melee reach
// Light, paint, shadow, deep shadow. The HUD uses the light swatch.
const paints = [
  ['#cdff52', '#85d92c', '#48941f', '#205023'],
  ['#ff996f', '#ff4a3a', '#c5233a', '#732344'],
  ['#7afaff', '#27bffa', '#2874d2', '#243c8d'],
  ['#fff285', '#ffbd1f', '#ed7713', '#9e401a']
];
// Đấu Đội: team A is blue (Đội Xanh), team B red (Đội Đỏ), the same on every screen.
const TEAM_COLORS = {A: '#4fb4ff', B: '#ff5a6a'};
const TEAM_NAMES = {A: 'XANH', B: 'ĐỎ'};
// Map themes: what each mode's ground and walls look like. ground: the letter the plain '.'
// cells of state.terrain are drawn as. Render-only letters: m metal plates, k dungeon cobble,
// o the old flagstone. walls(a, b): the wall material between terrain letters a and b.
const MAP_THEMES = {
  royale: {ground: 'g', border: 'hedge', bush: 'leaf', road: 'dirt',
    walls: (a, b) => a === 'f' || b === 'f' ? 'brick' : a === 't' || b === 't' ? 'castle' :
      a === 'd' || b === 'd' || a === 'x' || b === 'x' ? 'fence' : a === 'r' || b === 'r' ? 'stone' : 'hedge'},
  team: {ground: 'g', border: 'hedge', bush: 'leaf', road: 'cobble',
    walls: (a, b) => a === 'w' || b === 'w' || a === 'x' || b === 'x' ? 'fence' :
      a === 'r' || b === 'r' || a === 't' || b === 't' ? 'mossy' : 'hedge'},
  brawl: {ground: 's', border: 'sandstone', bush: 'shrub', road: 'cobble', walls: () => 'sandstone'},
  explore: {ground: 'k', border: 'dungeon', bush: 'mushroom', road: 'cobble',
    walls: (a, b) => a === 'd' || b === 'd' ? 'cave' : 'dungeon'},
  quick: {ground: 'm', border: 'metal', bush: 'holo', road: 'cobble', walls: () => 'metal'},
  test: {ground: 'o', border: 'stone', bush: 'leaf', road: 'cobble', walls: () => 'stone'},
  // Themes a map may ask for (state.mapTheme) whatever the mode.
  space: {ground: 'm', border: 'metal', bush: 'holo', road: 'cobble', walls: () => 'metal'},
  ruins: {ground: 'o', border: 'stone', bush: 'leaf', road: 'cobble',
    walls: (a, b) => a === 'b' || b === 'b' || a === 'g' || b === 'g' ? 'mossy' : 'stone'},
  desert: {ground: 's', border: 'sandstone', bush: 'shrub', road: 'cobble', walls: () => 'sandstone'}
};
// Teleport gate colours, one per pair: light, mid, dark.
const GATE_COLORS = [['#b8f6ff', '#4ee6ff', '#1b6f99'], ['#ffe0b0', '#ff9c3a', '#9a4a17'],
  ['#dcffc0', '#8ef05a', '#3b7f25'], ['#ffd0ea', '#ff6fb6', '#982a66'], ['#fff6b0', '#ffd84a', '#8f7414'],
  ['#e0e6ff', '#8fa2ff', '#36438f'], ['#ffd6d0', '#ff7a6a', '#93362b'], ['#d0fff0', '#4ef0c0', '#1b7a60']];
// Corner map colours per terrain letter.
const MINI_COLORS = {
  g: '#26402c', d: '#3a3040', r: '#5c4f40', s: '#7a6446', f: '#5a3f2c', t: '#3f3d55', c: '#552338',
  x: '#7a5a38', b: '#1d5a2a', w: '#1f4f86', m: '#262c3b', k: '#232638', o: '#221e33'
};
const bonuses = {
  shield: ['Khiên','#4ee6ff',10],
  speed: ['Tăng tốc','#ffdc44',8],
  triple: ['Đạn ba hướng','#cf96ff',8],
  laser: ['Laser','#ff528e',0],
  seeker: ['Tên lửa tự dò','#ff8c46',0],
  rapid: ['Liên thanh','#92f353',6],
  ghost: ['Bóng ma','#80ffe2',4],
  // Instant pickups (never held as a power).
  medkit: ['+40 Máu','#ff5d73',0],
  armor: ['Đầy Giáp','#8fd3ff',0],
  heart: ['+1 Tim','#ff4d6a',0]
};
// 7x6 pixel heart for heart mode, drawn over the hero's head.
const HEART_PX=['.##.##.','#######','#######','.#####.','..###..','...#...'];

// Rim colour of your own shots per hero: the hero's rim colour mixed halfway to white.
const MY_SHOT_RIM={red:'#ffe1c1',green:'#cac5e7',hunter:'#c5f0de',engineer:'#ffd4af',blade:'#cde9ff',puppeteer:'#ffe6b8',knight:'#fff0c4',chakram:'#c8f5e6'};

class Arena {
  constructor(canvas,sound){
    this.ctx=canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled=false;
    this.sound=sound;
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.particles=[];
    this.blasts=[];  // Kỹ Sư Drone orb explosions: {x, y, ttl}
    this.slams=[];   // Lao Thủ Thiên Thương Giáng ground craters & shockwaves: {x, y, ttl}
    this.ghosts=[];  // Song Kiếm Ảnh Bộ world-space fading ninja shadow afterimages
    this.waves=[];   // Hiệp Sĩ Khiên shield-slam shockwave cones: {x, y, a, n, ttl}
    this.excaliburs=[]; // Hiệp Sĩ Khiên Hit-3 straight golden Excalibur beams: {x, y, a, len, ttl, life}
    this.dashFx=[];  // Song Kiếm Ảnh Bộ launch sonic-boom rings & blink-back shadow lightning
    this.blinkFrom={};
    this.puppetPos={};
    this.jumpers={};  // who is in the air (or has just landed): smoothed pose and canopy, see trackSky
    this.cloths=[];   // canopies lying on the ground after a landing: {x, y, color, dir, t}
    this.ghostBuf=null;
    this.ghostSeq=0;
    this.labels=[];
    this.lastId=0;
    this.shake=0;
    this.camX=0;
    this.camY=0;
    // Camera zoom: the view shows 960/zoom x 576/zoom world pixels around your hero.
    this.zoom=1;
    this.worldW=960;
    this.worldH=576;
    this.showMap=false;
    this.minimapRect=null;
    this.sprites=Arena.sprites??=Arena.buildSprites();
  }

  // Chunky pixel-art heart (9x8 grid)
  static drawHeart(c,cx,cy,filled){
    const rows=[
      '.##...##.',
      '####.####',
      '#@#######',
      '#########',
      '.#######.',
      '..#####..',
      '...###...',
      '....#....'
    ];
    const x0=Math.round(cx-4.5), y0=Math.round(cy-4);
    c.fillStyle='#14101d';
    for(let y=0;y<rows.length;y++)for(let x=0;x<9;x++){
      if(rows[y][x]!=='.')c.fillRect(x0+x-1,y0+y-1,3,3);
    }
    for(let y=0;y<rows.length;y++)for(let x=0;x<9;x++){
      const ch=rows[y][x];
      if(ch==='.')continue;
      c.fillStyle=filled?(ch==='@'?'#ffb8c4':y>4?'#bd1c3a':'#ff3859'):'#3c3657';
      c.fillRect(x0+x,y0+y,1,1);
    }
  }

  static buildSprites(){
    function sprite(width,height,paint){
      const el=document.createElement('canvas');
      el.width=width; el.height=height;
      const c=el.getContext('2d');
      c.imageSmoothingEnabled=false;
      c.translate(width/2,height/2);
      const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
      const bevel=(color,x,y,w,h,k)=>{
        box(color,x+k,y,w-2*k,h);
        box(color,x,y+k,w,h-2*k);
      };
      paint(box,bevel,c);
      return el;
    }
    const tanks=paints.map(([hi,paint])=>{
      const shot=sprite(20,20,(box,bevel)=>{
        bevel(hi+'38',-9,-9,18,18,5);
        bevel('#14101d',-6,-6,12,12,3);
        bevel(paint,-5,-5,10,10,2);
        bevel(hi,-4,-4,8,8,2);
        box('#ffffff',-2,-2,4,4);
      });
      return {shot};
    });
    const glyphs={
      shield:['....#....','..##@##..','##@@@@@##','#@@#@##@#','#@@#@##@#','.@@#@##@.','.@@#@##@.','..#@@@#..','....#....'],
      speed:['....#@@@.','...#@@@..','..#@@@...','.##@@....','########.','....###..','...###...','..###....','..#......'],
      triple:['....@....','...@@@...','....#....','###.#.###','##..#..##','#.#.#.#.#','...###...','....#....','....#....'],
      laser:['#.....#..','.#....#..','..#...#..','...#.@@@.','..@@@@@@@','...#.@@@.','..#...#..','.#....#..','#.....#..'],
      seeker:['.....####','....#@@@@','...#@##@#','..#@@##@#','.##@@@@#.','##.#@@#..','...###...','.#..#....','#..##....'],
      rapid:['.....@...','....@@#..','..@.@##..','.@@#@##..','.@##@##..','.@##@##..','.@##.....','.###.##..','.........'],
      ghost:['...###...','..#@@@#..','.#@@@@@#.','.@@.@@.@.','.@@.@@.@.','.@@@@@@@.','.#######.','.##.#.##.','.#.....#.'],
      medkit:['.........','...###...','...#@#...','.###@###.','.#@@@@@#.','.###@###.','...#@#...','...###...','.........'],
      armor:['.##...##.','.#@#.#@#.','.#@@#@@#.','.#@@@@@#.','.#@@#@@#.','.#@@#@@#.','.#@@@@@#.','..#@@@#..','...###...'],
      heart:['.........','.##...##.','#@@#.#@@#','#@@@#@@@#','#@@@@@@@#','.#@@@@@#.','..#@@@#..','...#@#...','....#....']
    };
    const pickups={};
    for(const [type,rows] of Object.entries(glyphs)){
      const color=bonuses[type][1];
      pickups[type]=sprite(46,46,(box,bevel)=>{
        bevel(color+'2b',-18,-18,36,36,6);
        bevel('#14101d',-15,-15,30,30,4);
        bevel(color,-14,-14,28,28,4);
        bevel('#1c182e',-12,-12,24,24,3);
        box('#ffffff',-9,-14,6,2);
        rows.forEach((row,y)=>{
          for(let x=0;x<9;x++){
            if(row[x]!=='.')box(row[x]==='@'?'#fff':color,2*x-9,2*y-9,2,2);
          }
        });
      });
    }
    return {tanks,pickups};
  }

  // A new round: the scenery (scenery.js paints the ground in squares as they come into view),
  // the minimap and the fog cache.
  bake(state){
    const W=this.worldW=state.worldW||960;
    const H=this.worldH=state.worldH||576;
    this.mode=state.mode||'quick';
    this.gridCols=W>=6400?10:W>=3200?8:6;
    this.gridRows=H>=4800?8:H>=2000?6:4;
    this.bakeSeed=state.round*97+13;
    // Ground by terrain letter and the mode's theme (see MAP_THEMES).
    this.cols=state.cols||Math.round(W/64);
    this.rows=state.rows||Math.round(H/64);
    this.theme=MAP_THEMES[state.mapTheme]||MAP_THEMES[this.mode]||MAP_THEMES.quick;
    this.land=typeof state.terrain==='string'&&state.terrain.length===this.cols*this.rows?state.terrain:'';
    const explore=this.mode==='explore';
    this.waterCells=[];this.bushCells=[];
    for(let cy=0;cy<this.rows;cy++)for(let cx=0;cx<this.cols;cx++){
      const ch=this.landAt(cx,cy);
      if(ch==='w')this.waterCells.push(cx+cy*this.cols);
      if(ch==='b')this.bushCells.push(cx+cy*this.cols);
    }
    // Thám Hiểm: the stairs the heroes came down, in a corner of the entrance hall.
    const hall=explore&&(state.landmarks||[]).find(m=>m.name==='Sảnh Vào');
    this.stairs=null;
    if(hall){
      const hx=Math.floor(hall.x/64),hy=Math.floor(hall.y/64);
      this.stairs=[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,0]].map(([dx,dy])=>[hx+dx,hy+dy]).find(([x,y])=>this.landAt(x,y)==='t')||[hx,hy];
    }
    this.scenery=new Scenery.Map({cols:this.cols,rows:this.rows,land:(x,y)=>this.landAt(x,y),theme:this.theme,mode:this.mode,walls:state.walls,seed:this.bakeSeed,stairs:this.stairs,helper:true});
    this.torches=this.scenery.torches;
    this.areaName='';this.banner=null;

    // Pre-render crisp minimap maze cache (higher resolution for the big islands)
    const mw=W>=6400?720:W>=3200?480:360, mh=Math.round(mw*H/W);
    this.miniWalls=document.createElement('canvas');
    this.miniWalls.width=mw; this.miniWalls.height=mh;
    const mc=this.miniWalls.getContext('2d');
    mc.fillStyle='#191629';
    mc.fillRect(0,0,mw,mh);
    const sx=mw/W, sy=mh/H;
    if(this.land){
      for(let cy=0;cy<this.rows;cy++)for(let cx=0;cx<this.cols;cx++){
        mc.fillStyle=MINI_COLORS[this.landAt(cx,cy)]||'#191629';
        mc.fillRect(Math.floor(cx*64*sx),Math.floor(cy*64*sy),Math.ceil(64*sx)+1,Math.ceil(64*sy)+1);
      }
    }
    mc.strokeStyle='rgba(178, 170, 207, 0.14)';
    mc.lineWidth=1;
    for(let gx=1;gx<this.gridCols;gx++){
      const x=Math.round(gx*mw/this.gridCols)+0.5;
      mc.beginPath();mc.moveTo(x,0);mc.lineTo(x,mh);mc.stroke();
    }
    for(let gy=1;gy<this.gridRows;gy++){
      const y=Math.round(gy*mh/this.gridRows)+0.5;
      mc.beginPath();mc.moveTo(0,y);mc.lineTo(mw,y);mc.stroke();
    }
    mc.fillStyle=this.land&&!explore?'#cfc6e8':'#6c6591';
    for(const w of state.walls){
      mc.fillRect(Math.floor(w.x*sx),Math.floor(w.y*sy),Math.max(1.5,Math.ceil(w.w*sx)),Math.max(1.5,Math.ceil(w.h*sy)));
    }

    // Fog of War mask for Explore mode (uncovered permanently as heroes explore the dungeon)
    if(explore){
      this.fog=document.createElement('canvas');
      this.fog.width=mw; this.fog.height=mh;
      const fc=this.fog.getContext('2d');
      fc.fillStyle='#0c0a16';
      fc.fillRect(0,0,mw,mh);
      this.exploredCells=new Uint8Array((state.cols||27)*(state.rows||19));
    }else{
      this.fog=null;
      this.exploredCells=null;
    }
  }

  // Draw the ground under the view (x, y, w, h in world px) and the moving water on it. Squares
  // come painted in advance (Scenery.Map.ahead); after a jump across the map the ones that do not
  // fit in this frame's time show a quick sketch for a moment. A new round paints all it needs.
  blitGround(c,x,y,w,h,t){
    const Q=Scenery.CHUNK, map=this.scenery, maxX=Math.ceil(this.worldW/Q)-1, maxY=Math.ceil(this.worldH/Q)-1;
    const kx0=Math.max(0,Math.floor(x/Q)),ky0=Math.max(0,Math.floor(y/Q)),kx1=Math.min(maxX,Math.floor((x+w-1)/Q)),ky1=Math.min(maxY,Math.floor((y+h-1)/Q));
    const f=this.reduced?0:Math.floor(t*3.2)%Scenery.FRAMES, until=performance.now()+(map.shown?map.helped?0:10:1e4);
    let waiting=false;
    for(let ky=ky0;ky<=ky1;ky++)for(let kx=kx0;kx<=kx1;kx++){
      if(!map.has(kx,ky)&&performance.now()>until){
        waiting=true;map.sketch(c,kx,ky);continue;
      }
      const square=map.chunk(kx,ky);
      c.drawImage(square.canvas,kx*Q,ky*Q);
      if(square.water)c.drawImage(square.water[f],kx*Q,ky*Q);
    }
    map.shown=true;
    if(!waiting||map.helped)map.ahead(x,y,w,h);
  }

  // Light over the finished picture. Thám Hiểm: the dungeon is dark but for the torches, the chests
  // and a lamp around each hero. Everywhere else the corners fall off a little.
  drawLight(s,target,Z,camX,camY,t){
    const c=this.ctx, w=240,h=144,k=w/960;
    if(s.mode!=='explore'||!target){
      // Made once at the size of the screen and laid over the two sides only: stretching a small
      // picture over everything each frame cost a slow machine a third of its frames.
      const scale=c.getTransform().a, W=Math.round(960*scale), H=Math.round(576*scale), side=Math.round(W*.27);
      if(this.falloff?.width!==side*2||this.falloff.height!==H){
        const el=this.falloff=document.createElement('canvas');el.width=side*2;el.height=H;
        const f=el.getContext('2d'), img=f.createImageData(side*2,H), px=new Uint32Array(img.data.buffer);
        for(let y=0;y<H;y++)for(let x=0;x<side*2;x++){
          const u=(x<side?side-x:x-side+1)/side, v=Math.abs(y+.5-H/2)/(H/2), d=Math.max(0,u*.72+v*v*u*.5-.28);
          px[x+y*side*2]=(Math.min(110,d*d*150+d*22|0)<<24|0x220a0c)>>>0;
        }
        f.putImageData(img,0,0);
      }
      c.save();c.setTransform(1,0,0,1,0,0);
      c.drawImage(this.falloff,0,0,side,H,0,0,side,H);c.drawImage(this.falloff,side,0,side,H,W-side,0,side,H);
      c.restore();
      return;
    }
    const el=this.dark??=Object.assign(document.createElement('canvas'),{width:w,height:h}), d=el.getContext('2d');
    d.globalCompositeOperation='copy';d.fillStyle='rgba(9, 7, 26, 0.66)';d.fillRect(0,0,w,h);
    d.globalCompositeOperation='destination-out';
    const lamp=(x,y,r,a)=>{
      const px=(x-camX)*Z*k,py=(y-camY)*Z*k,pr=r*Z*k;
      if(px<-pr||py<-pr||px>w+pr||py>h+pr)return;
      const g=d.createRadialGradient(px,py,pr*.12,px,py,pr);
      g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(.5,'rgba(0,0,0,'+a*.62+')');g.addColorStop(1,'rgba(0,0,0,0)');
      d.fillStyle=g;d.fillRect(px-pr,py-pr,pr*2,pr*2);
    };
    lamp(target.x,target.y,330,1);
    s.players.forEach((p,i)=>{if(p.alive&&p!==target&&this.seen(p,i))lamp(p.x,p.y,130,.7);});
    for(const [i,tc] of this.torches.entries())lamp(tc.x,tc.y,150+(this.reduced?0:6*Math.sin(t*11+i*1.7)),.85);
    for(const ch of s.chests||[])if(!ch.opened)lamp(ch.x,ch.y,90,.6);
    for(const b of s.bullets)lamp(b.x,b.y,46,.5);
    c.imageSmoothingEnabled=true;c.drawImage(el,0,0,960,576);c.imageSmoothingEnabled=false;
  }

  // Cloud shadows drifting over open-air maps.
  drawClouds(c,x,y,w,h,t){
    if(this.theme.ground!=='g')return;
    const tile=Scenery.clouds(), Q=tile.width, dx=this.reduced?0:Math.floor(t*9), dy=this.reduced?0:Math.floor(t*4);
    for(let ky=Math.floor((y-dy)/Q);ky*Q+dy<y+h;ky++)for(let kx=Math.floor((x-dx)/Q);kx*Q+dx<x+w;kx++)c.drawImage(tile,kx*Q+dx,ky*Q+dy);
  }

  // ---- Map themes -------------------------------------------------------------------------------
  // Terrain letter at cell (x, y) with '.' drawn as the theme's ground ('' off the map).
  landAt(x,y){
    if(x<0||y<0||x>=this.cols||y>=this.rows)return '';
    const ch=this.land[x+y*this.cols]||'.';
    return ch==='.'?this.theme.ground:ch;
  }

  // Whether the viewer sees player i: a hero hidden in a bush shows only to its own side and to
  // foes close by (Engine.BUSH.sight).
  seen(p,i){
    if(!p.hidden||this.me===-1||i===this.me)return true;
    const meP=this.s?.players[this.me];
    if(!meP)return false;
    if(p.team&&p.team===meP.team)return true;
    return meP.alive&&Math.hypot(p.x-meP.x,p.y-meP.y)<(window.Engine?.BUSH?.sight||120);
  }

  // Bushes go over the heroes standing in them; the viewer's own bush (and a bush with anyone
  // the viewer can see) is see-through.
  drawBushes(s,inView){
    if(!this.bushCells?.length)return;
    const c=this.ctx, cols=this.cols;
    const near=s.players.filter((p,i)=>p.alive&&!p.air&&this.seen(p,i));
    const until=performance.now()+(this.bushRound===this.round?this.scenery.helped?0:8:1e4);
    this.bushRound=this.round;
    for(const cell of this.bushCells){
      const x=(cell%cols)*64, y=Math.floor(cell/cols)*64;
      if(!inView(x+32,y+32,80))continue;
      if(!this.scenery.hasBush(cell%cols,Math.floor(cell/cols))&&performance.now()>until)continue;
      const see=near.some(p=>p.x>x-14&&p.x<x+78&&p.y>y-14&&p.y<y+78);
      c.globalAlpha=see?.45:1;
      const art=this.scenery.bush(cell%cols,Math.floor(cell/cols));
      c.drawImage(art.canvas,art.x,art.y);
    }
    c.globalAlpha=1;
  }

  // A hero wading: water over the feet and rings spreading out.
  wade(p,t){
    const c=this.ctx,x=Math.round(p.x),y=Math.round(p.y)+14;
    c.fillStyle='rgba(27, 58, 94, 0.78)';c.fillRect(x-15,y-3,30,9);
    c.fillStyle='rgba(127, 180, 221, 0.9)';c.fillRect(x-15,y-4,30,1);
    const k=(t*1.6)%1,r=14+k*14;
    c.strokeStyle='rgba(191, 224, 246, '+(0.6*(1-k)).toFixed(2)+')';c.lineWidth=1;
    c.beginPath();c.ellipse(x,y,r,r*0.38,0,0,Math.PI*2);c.stroke();
  }

  // Cổng dịch chuyển: a metal pad with a glowing ring and two spinning arcs, one colour per pair.
  drawPortals(s,t,inView){
    if(!s.portals?.length)return;
    const c=this.ctx;
    s.portals.forEach((g,k)=>{
      const [light,mid,dark]=GATE_COLORS[k%GATE_COLORS.length];
      for(const [side,x,y] of [[0,g.x,g.y],[1,g.tx,g.ty]]){
        if(!inView(x,y,60))continue;
        const px=Math.round(x),py=Math.round(y),pulse=this.reduced?1:.8+.2*Math.sin(t*4+k+side*2);
        const glow=c.createRadialGradient(px,py,4,px,py,34*pulse);
        glow.addColorStop(0,mid+'88');glow.addColorStop(1,mid+'00');
        c.fillStyle=glow;c.beginPath();c.arc(px,py,34*pulse,0,Math.PI*2);c.fill();
        // Pad: dark plate, bevelled corners, rivets.
        c.fillStyle='#14101d';c.fillRect(px-20,py-18,40,36);c.fillRect(px-18,py-20,36,40);
        c.fillStyle='#4a566e';c.fillRect(px-18,py-16,36,32);c.fillRect(px-16,py-18,32,36);
        c.fillStyle='#283043';c.fillRect(px-15,py-15,30,30);
        c.fillStyle='#7a88a4';for(const [dx,dy] of [[-15,-15],[13,-15],[-15,13],[13,13]])c.fillRect(px+dx,py+dy,2,2);
        // Ring and core.
        c.strokeStyle=dark;c.lineWidth=5;c.beginPath();c.arc(px,py,11,0,Math.PI*2);c.stroke();
        c.strokeStyle=mid;c.lineWidth=3;c.beginPath();c.arc(px,py,11,0,Math.PI*2);c.stroke();
        c.fillStyle=dark;c.beginPath();c.arc(px,py,8,0,Math.PI*2);c.fill();
        c.fillStyle=light+'cc';c.beginPath();c.arc(px,py,3+2*pulse,0,Math.PI*2);c.fill();
        // Two arcs spinning the other way at the partner gate.
        const spin=(this.reduced?0:t*3.2)*(side?-1:1)+k;
        c.strokeStyle=light;c.lineWidth=2;
        for(const a of [spin,spin+Math.PI]){c.beginPath();c.arc(px,py,15,a,a+1.3);c.stroke();}
        // Chevrons on the four sides.
        c.fillStyle=mid;
        c.fillRect(px-2,py-18,4,2);c.fillRect(px-2,py+16,4,2);c.fillRect(px-18,py-2,2,4);c.fillRect(px+16,py-2,2,4);
      }
    });
  }

  // Dungeon torches: a bracket and a flickering flame with a warm glow.
  drawTorches(t,inView){
    if(!this.torches?.length)return;
    const c=this.ctx;
    for(const [k,tc] of this.torches.entries()){
      if(!inView(tc.x,tc.y,80))continue;
      const flick=.75+.25*Math.sin(t*13+k*1.7)*Math.sin(t*7.3+k);
      const g=c.createRadialGradient(tc.x,tc.y,2,tc.x,tc.y,70*flick);
      g.addColorStop(0,'rgba(255, 170, 70, 0.30)');g.addColorStop(1,'rgba(255, 140, 40, 0)');
      c.fillStyle=g;c.beginPath();c.arc(tc.x,tc.y,70*flick,0,Math.PI*2);c.fill();
      const fx=Math.round(tc.x),fy=Math.round(tc.y);
      c.fillStyle='#14101d';c.fillRect(fx-2,fy-1,5,6);
      c.fillStyle='#6b5232';c.fillRect(fx-1,fy,3,4);
      c.fillStyle='#ff8a2a';c.fillRect(fx-2,fy-5,5,4);
      c.fillStyle='#ffd15a';c.fillRect(fx-1,fy-6-Math.round(flick*2),3,4);
      c.fillStyle='#fff6c8';c.fillRect(fx,fy-4,1,2);
    }
  }

  // Landmark names on the big map.
  drawLandmarks(s,rx,ry,sx,sy){
    const marks=s.landmarks||[];
    if(!marks.length)return;
    const c=this.ctx, done=new Set(), boxes=[];
    c.font='900 11px VN, sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#14101d';
    for(const m of marks){
      const px=Math.round(rx+m.x*sx);
      let py=Math.round(ry+m.y*sy);
      const key=m.name+Math.round(px/40)+','+Math.round(py/30);
      if(done.has(key))continue;
      done.add(key);
      const label=m.name.toUpperCase(), w=c.measureText(label).width+6;
      // Nudge a name off one already written (up to three lines down), else leave it out.
      const hits=y=>boxes.some(b=>Math.abs(b.x-px)<(b.w+w)/2&&Math.abs(b.y-y)<13);
      let k=0;
      while(hits(py)&&k<3){py+=13;k++;}
      if(hits(py))continue;
      boxes.push({x:px,y:py,w});
      c.strokeText(label,px,py+4);c.fillStyle='#f6eccb';c.fillText(label,px,py+4);
    }
  }

  // "You are entering ..." banner (Chạy Bo and Thám Hiểm), from the landmark you stand closest to.
  areaBanner(s,meP,dt){
    if(!meP?.alive||!(s.mode==='royale'||s.mode==='explore')||!s.landmarks?.length)return;
    // In the plane or under the canopy the top of the screen says what to do; the place's name
    // comes once you touch down.
    if(meP.air==='plane'||meP.air==='chute'||s.phase==='lobby'){this.banner=null;return;}
    let best=null,bestD=Infinity;
    for(const m of s.landmarks){
      const d=Math.hypot(m.x-meP.x,m.y-meP.y);
      if(d<m.r&&d<bestD){best=m;bestD=d;}
    }
    const name=best?.name||'';
    if(name!==this.areaName){
      this.areaName=name;
      if(name&&s.phase==='play')this.banner={text:name.toUpperCase(),ttl:2.6};
    }
    if(!this.banner||(this.banner.ttl-=dt)<=0)return;
    const c=this.ctx, a=Math.min(1,this.banner.ttl*2,(2.6-this.banner.ttl)*4);
    c.save();c.globalAlpha=a;
    c.font='900 22px VN, sans-serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#14101d';
    const w=c.measureText(this.banner.text).width;
    c.fillStyle='rgba(20, 16, 29, 0.55)';c.fillRect(480-w/2-46,78,w+92,38);
    c.fillStyle='#ffcf40';c.fillRect(480-w/2-38,96,24,2);c.fillRect(480+w/2+14,96,24,2);
    c.strokeText(this.banner.text,480,105);c.fillStyle='#f6eccb';c.fillText(this.banner.text,480,105);
    c.restore();
  }

  // 5-second alert banner shown to the local player whenever another player/bot attacks them.
  attackAlertBanner(s,meP,dt,t){
    const al=this.attackAlert;
    if(!al)return;
    al.ttl-=dt;
    if(al.pulse>0)al.pulse=Math.max(0,al.pulse-dt);
    if(al.ttl<=0||s.phase==='end'||s.phase==='lobby'){this.attackAlert=null;return;}
    const c=this.ctx;
    const fade=Math.min(1,al.ttl*2.5,(al.life-al.ttl)*12+0.25);
    const frac=Math.max(0,Math.min(1,al.ttl/al.life));
    c.save();
    // Brief crimson edge-flash vignette on impact so being hit is felt immediately
    if(al.pulse>0&&!this.reduced){
      const pa=(al.pulse/0.45)*0.24;
      const g=c.createRadialGradient(480,288,210,480,288,540);
      g.addColorStop(0,'rgba(255, 36, 58, 0)');
      g.addColorStop(1,`rgba(255, 36, 58, ${pa.toFixed(3)})`);
      c.fillStyle=g;
      c.fillRect(0,0,960,576);
    }
    // Crisp dark-crimson RPG warning plaque centered at top (y=14, clear of minimap & areaBanner)
    c.globalAlpha=fade;
    const label=al.kind==='poison'
      ?`BẠN ĐANG BỊ TẤN CÔNG (ĐỘC)! · ${al.name}`
      :`BẠN ĐANG BỊ TẤN CÔNG! · ${al.name}`;
    c.font='900 13px VN, sans-serif';
    const tw=c.measureText(label).width;
    const pw=Math.min(520,Math.max(240,Math.ceil(tw)+56));
    const px=Math.round(480-pw/2), py=14, ph=34;
    const blink=0.65+0.35*Math.sin(t*11);
    // Outer ink shadow + panel
    c.fillStyle='#14101d';c.fillRect(px-3,py-3,pw+6,ph+8);
    c.fillStyle='rgba(58, 14, 28, 0.94)';c.fillRect(px,py,pw,ph);
    c.strokeStyle=`rgba(255, 72, 92, ${blink.toFixed(2)})`;c.lineWidth=2;
    c.strokeRect(px+1,py+1,pw-2,ph-2);
    // Pulsing warning icon badge on the left
    const ix=px+16, iy=py+15;
    c.fillStyle='#ff4757';
    c.beginPath();c.moveTo(ix,iy-8);c.lineTo(ix+8,iy+6);c.lineTo(ix-8,iy+6);c.closePath();c.fill();
    c.fillStyle='#fff6d6';c.fillRect(ix-1,iy-4,2,5);c.fillRect(ix-1,iy+3,2,2);
    // Warning text
    c.textAlign='left';c.lineWidth=3;c.strokeStyle='#14101d';
    c.strokeText(label,px+32,py+20);
    c.fillStyle='#ffe8ec';c.fillText(label,px+32,py+20);
    // 5-second draining countdown bar along bottom of plaque
    const bx=px+4, by=py+ph-5, bw=pw-8;
    c.fillStyle='#240b15';c.fillRect(bx,by,bw,3);
    c.fillStyle=frac<0.25?'#ffcf40':'#ff4757';
    c.fillRect(bx,by,Math.max(1,Math.round(bw*frac)),3);
    c.restore();
  }

  // ---- Chạy Bo opening: waiting yard, plane, parachutes ------------------------------------------
  // The waiting yard's edge: a dashed yellow line on the ground and its name.
  drawYard(y,t){
    const c=this.ctx;
    c.save();
    c.strokeStyle='rgba(255, 207, 64, 0.85)';c.lineWidth=3;c.setLineDash([12,8]);c.lineDashOffset=-t*24;
    c.strokeRect(y.x+6,y.y+6,y.w-12,y.h-12);
    c.setLineDash([]);
    c.font='900 22px VN, sans-serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='rgba(20, 16, 29, 0.7)';
    c.strokeText('SẢNH CHỜ',y.x+y.w/2,y.y+y.h/2+8);c.fillStyle='rgba(255, 207, 64, 0.55)';c.fillText('SẢNH CHỜ',y.x+y.w/2,y.y+y.h/2+8);
    c.restore();
  }

  // Every jumper's motion in the air, smoothed for the picture: which way the head points in free
  // fall, how far the canopy leans, how the body swings under it. Runs before anything is drawn,
  // and lays the canopy on the ground where someone has just landed.
  trackSky(s,me,dt,t){
    this.jumpers||={};
    s.players.forEach((p,i)=>{
      let j=this.jumpers[i];
      if(p.air!=='chute'||!p.alive){
        if(p.air==='plane'&&this.tracks[i])Object.assign(this.tracks[i],{x:p.x,y:p.y});
        if(j&&p.alive&&!p.air&&!j.down){
          j.down=.34;
          this.cloths.push({x:p.x,y:p.y,color:j.color,dir:j.lean>0?-1:1,t:0});
        }
        if(j?.down&&(j.down-=dt)<=0)delete this.jumpers[i];
        return;
      }
      const vx=p.vx||0, vy=p.vy||0, since=Skydive.opening(p.alt??0);
      if(this.tracks[i])Object.assign(this.tracks[i],{x:p.x,y:p.y});
      if(!j||j.down){
        const ci=Number.isInteger(p.color)&&paints[p.color%4]?p.color%4:i%4;
        j=this.jumpers[i]={face:p.body||0,lean:0,swing:0,push:0,view:0,color:paints[ci][1],open:since>=0};
      }
      // Turn towards where it flies, the short way round.
      if(Math.hypot(vx,vy)>40){const d=Math.atan2(vy,vx)-j.face;j.face+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*7));}
      if(since>=0&&!j.open){
        // The canopy catches: a jolt, a puff of air, the crack of the cloth.
        j.open=true;j.push=(vx>=0?1:-1)*9;j.jolt=1;
        if(i===me)this.sound('canopy');
      }
      j.jolt=Math.max(0,(j.jolt||0)-dt*2.2);
      // A pendulum: the canopy pulls ahead, the body follows, overshoots and settles.
      const goal=Math.max(-3.4,Math.min(3.4,vx/290*3.4));
      j.lean+=(goal-j.lean)*(1-Math.exp(-dt*4));
      j.push+=(-(j.swing+j.lean*.55)*13-j.push*1.7)*dt;j.swing+=j.push*dt;
      // Which side of the hero shows, with some hold so it does not flicker between two.
      const ax=Math.abs(vx), ay=Math.abs(vy);
      if(Math.hypot(vx,vy)<60)j.view=0;
      else if(ax>ay*(j.view===1||j.view===2?.7:1.3))j.view=vx>0?1:2;
      else j.view=vy<0?3:0;
    });
  }
  // Canopies on the ground after a landing: they tip over behind the hero, go flat and fade away.
  drawCloths(dt,inView){
    const c=this.ctx;
    let n=0;
    for(const q of this.cloths){
      q.t+=dt;
      if(q.t>2.4)continue;
      this.cloths[n++]=q;
      if(!inView(q.x,q.y,120))continue;
      const fall=Math.min(1,q.t/.38), step=q.t<.38?0:q.t<.8?1:2, art=Scenery.cloth(q.color,step);
      c.save();c.globalAlpha=Math.min(1,(2.4-q.t)/.8);
      c.translate(Math.round(q.x+q.dir*(14+34*fall)),Math.round(q.y+8-26*(1-fall)));
      if(q.dir<0)c.scale(-1,1);
      if(step===0)c.scale(1,1+(1-fall)*.9);
      c.fillStyle='rgba(8, 6, 16, .22)';c.fillRect(-36,-3,74,7);
      c.drawImage(art.img,-art.x,-art.y);
      c.restore();
    }
    this.cloths.length=n;
  }

  // In the sky, over everything on the ground: shadows, clouds, jumpers and the plane, the lowest
  // first. All of it follows one rule (Skydive): a thing at height h over the ground point (x, y) is
  // drawn above it, larger, and slides faster past the camera, which sinks together with your hero.
  drawSky(s,me,t,dt,inView,target){
    const c=this.ctx, pl=s.plane, jumpers=[];
    s.players.forEach((p,i)=>{if(p.alive&&p.air==='chute'&&this.jumpers[i]&&inView(p.x,p.y,420))jumpers.push({p,i,j:this.jumpers[i],h:Skydive.height(p.alt??0)})});
    if(!pl&&!jumpers.length&&!(this.viewH>.02))return;
    const mine=this.viewH||0, eye=target||{x:0,y:0};
    const at=(x,y,h)=>{const k=Skydive.near(mine,h);return{k,x:eye.x+(x-eye.x)*k,y:eye.y+(y-eye.y)*k-Skydive.lift(h,y)}};
    c.save();
    // Shadows, away from the sun: far off while high, sliding in under the feet at touchdown.
    for(const {p,h} of jumpers){
      const since=Skydive.opening(p.alt), x=p.x+h*70, y=p.y+15+h*46, dark=.16+.26*(1-h);
      c.fillStyle='rgba(8, 6, 16, '+dark.toFixed(2)+')';
      if(since>.2){
        const w=Math.min(1,(since-.2)/.4);
        c.beginPath();c.ellipse(Math.round(x+20*Math.min(1,h*8)),Math.round(y+10*Math.min(1,h*8)),12+22*w,5+8*w,0,0,Math.PI*2);c.fill();
      }
      c.beginPath();c.ellipse(Math.round(x),Math.round(y),10,4.5,0,0,Math.PI*2);c.fill();
    }
    if(pl&&inView(pl.x+70,pl.y+90,260)){
      const {shadow,size}=this.turnedPlane(pl.a);
      c.globalAlpha=.28;c.drawImage(shadow,Math.round(pl.x+70-size/2),Math.round(pl.y+90-size/2),size,size);c.globalAlpha=1;
    }
    // Haze between you and the island: thick by the plane, gone near the ground.
    if(mine>.02){
      c.fillStyle='rgba(176, 208, 236, '+(.3*Math.min(1,mine)).toFixed(3)+')';
      c.fillRect(this.camX-20,this.camY-20,960/this.zoom+40,576/this.zoom+40);
    }
    // Your landing spot: straight below you.
    const own=jumpers.find(q=>q.i===me);
    if(own&&own.h>.03){
      const x=Math.round(own.p.x), y=Math.round(own.p.y+14), r=Math.round(13+own.h*16);
      c.strokeStyle='rgba(255, 207, 64, .85)';c.lineWidth=2;
      for(let k=0;k<4;k++){const a=k*Math.PI/2+t*.8;c.beginPath();c.ellipse(x,y,r,r*.56,0,a,a+.9);c.stroke();}
      c.fillStyle='#ffcf40';c.fillRect(x-1,y-1,3,3);
    }
    const layers=jumpers.map(q=>({h:q.h,draw:()=>this.jumper(q,at(q.p.x,q.p.y,q.h),q.i===me,t)}));
    // Clouds hang between the plane and the island; you drop through them.
    if(me>=0&&mine>.05){
      const span=430, cx=Math.floor(eye.x/span), cy=Math.floor(eye.y/span), rnd=(a,b,k)=>{const v=Math.sin(a*127.1+b*311.7+k*74.7)*43758.5453;return v-Math.floor(v)};
      for(let gy=cy-1;gy<=cy+1;gy++)for(let gx=cx-2;gx<=cx+2;gx++){
        if(rnd(gx,gy,1)<.3)continue;
        const h=.34+rnd(gx,gy,2)*.42, a=Math.min(.86,Math.min(1,(mine-h+.1)/.14)*.86);
        if(a<=.02)continue;
        const drift=this.reduced?0:t*7, q=at((gx+.2+rnd(gx,gy,3)*.6)*span+drift,(gy+.2+rnd(gx,gy,4)*.6)*span,h), k=q.k*(.62+rnd(gx,gy,5)*.5);
        if(!inView(q.x,q.y,110*k))continue;
        const art=Scenery.puff(Math.floor(rnd(gx,gy,6)*3));
        layers.push({h,draw:()=>{c.globalAlpha=a;c.drawImage(art,Math.round(q.x-art.width*k/2),Math.round(q.y-art.height*k/2),Math.round(art.width*k),Math.round(art.height*k));c.globalAlpha=1;}});
      }
    }
    if(pl)layers.push({h:1.01,draw:()=>this.plane(pl,at(pl.x,pl.y,1),t,dt,inView)});
    layers.sort((a,b)=>a.h-b.h);
    for(const q of layers)q.draw();
    c.restore();
    // The engines' drone while you are aboard, the rush of air on the way down.
    const air=s.players[me]?.alive?s.players[me].air:'';
    if(pl&&air==='plane'&&t-(this.humAt||0)>.5){this.humAt=t;this.sound('hum');}
    if(own&&t-(this.windAt||0)>.3){this.windAt=t;this.sound(Skydive.opening(own.p.alt)<0?'wind':'glide');}
  }
  // One hero in the air, at screen position q: tumbling out of the door, falling face down with arms
  // and legs spread, jerked upright as the canopy opens, then hanging from the risers. Never walking.
  jumper({p,j,i},q,own,t){
    const c=this.ctx, since=Skydive.opening(p.alt), out=Skydive.elapsed(p.alt), hero=p.tankId, calm=this.reduced;
    c.save();c.translate(q.x,q.y);c.scale(q.k,q.k);
    if(since<.14){
      const spin=calm?0:Math.max(0,1-out/.62), turn=spin*spin*Math.PI*2*(i%2?1:-1), beat=calm?0:Math.floor(t*11+i)%2;
      const body=Skydive.fall(hero,j.face+turn,beat,own);
      // Air streaming past, outwards from the body.
      if(!calm&&out>.35&&own){
        c.fillStyle='#f4f9ff';
        for(let k=0;k<12;k++){
          const f=(t*2.8+k*.618+i*.13)%1, a=k*2.4+Math.floor(t*2.8+k*.618)*1.7, r=34+f*f*90, w=Math.round(8+22*f);
          c.save();c.rotate(a);c.globalAlpha=Math.min(1,(out-.35)*2)*Math.sin(f*Math.PI)*.8;c.fillRect(Math.round(r),-1,w,2);c.restore();
        }
      }
      const shiver=calm?0:Math.round(Math.sin(t*23+i)*.7);
      if(body)c.drawImage(body.img,-body.x+shiver,-body.y-6);
      else this.plainHero(p,t);
      if(since>=0){const a=Scenery.canopy(j.color,0,0);c.drawImage(a.img,-a.x,-a.y+25);}
    }else{
      const low=(p.alt??0)*(window.Engine?.CHUTE?.time||6.5), lean=Math.max(-4,Math.min(4,Math.round(j.lean+j.swing*-.25)));
      const swing=Math.max(-3,Math.min(3,Math.round(j.swing*1.5)));
      // The jolt of the opening lifts the body; then it sinks back into the harness.
      const bob=Math.round(-7*(j.jolt||0)*Math.sin((1-(j.jolt||0))*Math.PI));
      let stage=Skydive.stage(since);
      if(stage===4&&!calm&&Math.sin(t*2.4+i)>.3)stage=5;
      const canopy=Scenery.canopy(j.color,stage,stage<2?0:lean), body=Skydive.hang(hero,j.view,swing,low<.5,own);
      c.drawImage(canopy.img,-canopy.x,-canopy.y+16+bob);
      if(body)c.drawImage(body.img,-body.x,-body.y+16+bob);
      else this.plainHero(p,t);
    }
    c.restore();
  }
  plainHero(p,t){
    window.HeroArt.drawHeroSprite(this.ctx,p.tankId||0,{aimAngle:Math.PI/2,moving:false,frame:Math.floor(t*7),time:t,shield:0,showShadow:false});
  }
  // The plane keeps its course, so it is turned once, at the size it has on this screen, and then
  // only copied: turning a picture this large on every frame is slow on a phone. size: px on the map.
  turnedPlane(a){
    const res=Math.max(.5,Math.min(3,1.17*this.ctx.canvas.width/960)), key=a.toFixed(4)+'|'+res.toFixed(3);
    if(this.turned?.key===key)return this.turned;
    const art=Scenery.plane(), size=art.half*2*1.42*.78, px=Math.ceil(size/.78*res);
    const make=img=>{
      const cv=document.createElement('canvas');cv.width=cv.height=px;
      const x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.translate(px/2,px/2);x.rotate(a);x.scale(res,res);x.drawImage(img,-art.half,-art.half);
      return cv;
    };
    return this.turned={key,size,plane:make(art.plane),shadow:make(art.shadow)};
  }
  plane(pl,q,t,dt,inView){
    if(!inView(q.x,q.y,220*q.k))return;
    const c=this.ctx, k=q.k*.78, {plane,size}=this.turnedPlane(pl.a), full=size*q.k;
    c.drawImage(plane,Math.round(q.x)-full/2,Math.round(q.y)-full/2,full,full);
    c.save();c.translate(Math.round(q.x),Math.round(q.y));c.rotate(pl.a);c.scale(k,k);
    // Propellers: a flickering blur in front of each engine; lights on the wing tips.
    for(const y of [-82,-36,36,82]){
      c.fillStyle='rgba(225, 234, 250, '+(0.3+0.2*Math.sin(t*70+y)).toFixed(2)+')';
      c.fillRect(38,y-17,3,34);
      const turn=Math.sin(t*41+y)*16;c.fillStyle='#2b3046';c.fillRect(39,y-Math.abs(turn),1,Math.abs(turn)*2);
    }
    if(Math.floor(t*2)%2===0){c.fillStyle='#ff4d6d';c.fillRect(0,-116,4,4);c.fillStyle='#7be053';c.fillRect(0,112,4,4);}
    // Exhaust: short grey streaks behind the engines.
    if(!this.reduced)for(const y of [-82,-36,36,82]){
      const f=(t*3+y*.13)%1;c.fillStyle='rgba(220, 226, 240, '+(.4*(1-(f+1)%1)).toFixed(2)+')';
      c.fillRect(Math.round(-26-34*((f+1)%1)),y-2,8,4);
    }
    c.restore();
  }

  // Waiting yard, plane and glide: what to do now, at the top of the screen.
  dropBanner(s,meP,t){
    let title='',line='';
    if(s.phase==='lobby'){
      const here=s.players.filter(p=>!p.away).length;
      title='SẢNH CHỜ · MÁY BAY CẤT CÁNH SAU '+Math.ceil(s.time)+'s';
      line='Đã vào '+here+'/'+s.players.length+' · chạy thử, bắn thử thoải mái, ở đây không ai mất máu';
    }else if(meP?.alive&&meP.air==='plane'&&s.plane){
      const open=s.plane.t>=s.plane.open;
      title=open?'TRÊN MÁY BAY · BẤM BẮN HOẶC Q ĐỂ NHẢY DÙ':'TRÊN MÁY BAY · CỬA MỞ KHI BAY VÀO ĐẢO';
      line='Còn '+(s.plane.aboard??0)+' người trên máy bay · [M] xem bản đồ chọn chỗ đáp · cuối đường bay tự nhảy';
    }else if(meP?.alive&&meP.air==='chute'){
      const alt=meP.alt??0, high=Math.round(Skydive.height(alt)*60)*10, since=Skydive.opening(alt);
      title=(since<0?'RƠI TỰ DO · ĐỘ CAO ':'ĐANG LƯỢN DÙ · ĐỘ CAO ')+high+' m';
      line=since<0?'Bẻ lái bằng phím di chuyển, bay xa nhất lúc này · dù tự bung sau '+Math.ceil(-since)+' giây':
        'Vòng vàng là chỗ sẽ chạm đất · thả phím sớm để dừng, dù còn trôi một đoạn';
    }
    if(!title)return;
    const c=this.ctx;
    c.save();
    c.fillStyle='rgba(10, 8, 18, 0.62)';c.fillRect(200,58,548,48);
    c.font='900 17px VN, sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#14101d';
    c.strokeText(title,474,80,532);c.fillStyle='#ffcf40';c.fillText(title,474,80,532);
    c.font='700 12px VN, sans-serif';c.lineWidth=3;
    c.strokeText(line,474,98,532);c.fillStyle='#d8d2f0';c.fillText(line,474,98,532);
    c.restore();
  }

  // Map name (and what is special on it) during the countdown.
  mapTitle(s){
    if(s.phase!=='countdown'||!s.mapName)return;
    const c=this.ctx;
    const tips=[];
    if(this.bushCells?.length)tips.push('Bụi cỏ: nấp, địch ở xa không thấy');
    if(this.waterCells?.length)tips.push('Nước nông: đi chậm, đạn bay qua');
    if(s.portals?.length)tips.push('Cổng dịch chuyển: bước vào ra cổng cùng màu, đạn cũng đi qua');
    c.save();
    c.font='900 15px VN, sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#14101d';
    const title='BẢN ĐỒ · '+s.mapName.toUpperCase();
    c.strokeText(title,480,404);c.fillStyle='#ffcf40';c.fillText(title,480,404);
    if(tips.length){
      c.font='700 12px VN, sans-serif';c.lineWidth=3;
      const tip=tips.join(' · ');
      c.strokeText(tip,480,424);c.fillStyle='#d8d2f0';c.fillText(tip,480,424);
    }
    c.restore();
  }

  revealFog(s){
    if(!this.fog)return;
    const mw=this.fog.width, mh=this.fog.height;
    const sx=mw/this.worldW, sy=mh/this.worldH;
    const fc=this.fog.getContext('2d');
    const cols=s.cols||27, rows=s.rows||19;
    fc.save();
    fc.globalCompositeOperation='destination-out';
    for(const p of s.players){
      if(!p.alive||p.team==='mob')continue;
      const px=p.x*sx, py=p.y*sy, r=285*sx;
      const g=fc.createRadialGradient(px,py,r*0.55,px,py,r);
      g.addColorStop(0,'rgba(0,0,0,1)');
      g.addColorStop(1,'rgba(0,0,0,0)');
      fc.fillStyle=g;
      fc.beginPath();fc.arc(px,py,r,0,Math.PI*2);fc.fill();
      if(this.exploredCells){
        const cx=Math.floor(p.x/64), cy=Math.floor(p.y/64);
        for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
          if(dx*dx+dy*dy>20)continue;
          const nx=cx+dx, ny=cy+dy;
          if(nx>=0&&nx<cols&&ny>=0&&ny<rows)this.exploredCells[nx+ny*cols]=1;
        }
      }
    }
    fc.restore();
  }

  // Handcrafted pixel-art Golden Treasure Chest for Explore mode
  drawChest(ch,t){
    const c=this.ctx;
    const x=Math.round(ch.x), y=Math.round(ch.y);
    c.save();
    c.translate(x,y);
    if(!ch.opened){
      const pulse=0.18+0.1*Math.sin(t*5+ch.id);
      c.fillStyle='rgba(255, 207, 64, '+pulse.toFixed(2)+')';
      c.beginPath();c.arc(0,0,24,0,Math.PI*2);c.fill();
    }
    const box=(col,bx,by,bw,bh)=>{c.fillStyle=col;c.fillRect(bx,by,bw,bh)};
    box('rgba(10,8,18,0.5)',-14,9,28,6);
    box('#14101d',-15,-12,30,24);
    if(ch.opened){
      box('#5a351c',-13,-10,26,8);
      box('#3a2010',-11,-8,22,5);
      box('#7d4924',-13,-2,26,12);
      box('#ffcf40',-13,-2,26,2);
      box('#d6961e',-3,0,6,5);
    }else{
      const bob=Math.round(Math.sin(t*4+ch.id)*1.5);
      c.translate(0,bob);
      box('#9a5b2c',-13,-10,26,20);
      box('#b87039',-13,-10,26,8);
      box('#733f1b',-13,4,26,6);
      // Gold straps & glowing clasp
      box('#ffcf40',-13,-10,26,3);
      box('#ffcf40',-13,7,26,3);
      box('#ffcf40',-10,-10,4,20);
      box('#ffcf40',6,-10,4,20);
      box('#14101d',-4,-3,8,8);
      box('#fff2a6',-3,-2,6,6);
      box('#ff9633',-1,0,2,2);
      // Sparkle star above chest
      const sp=Math.sin(t*6+ch.id);
      if(sp>0){
        box('#fff6b8',10,-16,2,6);
        box('#fff6b8',8,-14,6,2);
      }
    }
    c.restore();
  }

  burst({id,x,y,type,player,item,by}){
    if(id<=this.lastId)return;
    this.lastId=id;
    // Combat hit feedback:
    // 1) Strictly on the attacker's own screen, the struck target flashes vivid crimson red.
    // 2) When the local player is attacked by another player/bot, show a 5-second warning banner.
    if((type==='hit'||type==='poison'||type==='explode')&&Number.isInteger(by)&&by>=0&&by!==player){
      const isMyHit=by===this.me||(this.me===-1&&this.s?.players?.[by]&&!this.s.players[by].bot);
      if(isMyHit&&this.tracks[player]){
        this.tracks[player].redHit=type==='poison'?0.28:0.40;
      }
      const isMeHurt=player===this.me&&this.me>=0;
      if(isMeHurt){
        const atk=this.s?.players?.[by];
        this.attackAlert={ttl:5,life:5,by,name:atk?.name||'Địch',kind:type==='poison'?'poison':'hit',pulse:0.45};
      }
    }
    // Name of the picked item rises over the hero (only known types, so a bad packet shows nothing).
    if(type==='pickup'&&Object.hasOwn(bonuses,item)){
      const stacked=this.labels.filter(l=>l.ttl>.8&&Math.abs(l.x-x)<40).length;  // two pickups at once: one line each
      this.labels.push({x,y:y-30-14*stacked,text:bonuses[item][0],color:bonuses[item][1],ttl:1.1});
    }
    // Reload sounds only play for the local player, and draw no burst.
    const thrower=window.Engine?.WEAPONS?.[this.s?.players?.[player]?.tankId]?.charge;
    const orbGun=window.Engine?.WEAPONS?.[this.s?.players?.[player]?.tankId]?.blast;
    if(type==='reload'||type==='reloaded'){
      if(player===this.me)this.sound(thrower?(type==='reload'?'craft':'crafted'):orbGun?(type==='reload'?'elecReload':'elecReloaded'):type);
      return;
    }
    // Lao Thủ throws a javelin, Rối Sư throws a dagger: a whoosh, no gunsmoke.
    const knives=window.Engine?.WEAPONS?.[this.s?.players?.[player]?.tankId]?.fan||window.Engine?.WEAPONS?.[this.s?.players?.[player]?.tankId]?.knife;
    if(type==='shoot'&&(thrower||knives)){this.sound(knives?'puppetThrow':'throw');if(this.tracks[player])this.tracks[player].kick=.26;return;}
    // Kỹ Sư Drone launches an orb: a zap and a few cyan sparks off the gauntlet.
    if(type==='shoot'&&orbGun){
      this.sound('orb');if(this.tracks[player])this.tracks[player].kick=.26;
      for(let i=0;i<4;i++){const a=Math.random()*6.28,sp=30+Math.random()*40;
        this.particles.push({x,y,vx:sp*Math.cos(a),vy:sp*Math.sin(a),ttl:.08+Math.random()*.08,color:i%2?'#5fd2ff':'#c9f7ff',size:2});}
      return;
    }
    if(type==='droneShoot'){
      this.sound('droneShoot');
      for(let i=0;i<4;i++){const a=Math.random()*6.28,sp=35+Math.random()*45;
        this.particles.push({x,y:y-12,vx:sp*Math.cos(a),vy:sp*Math.sin(a),ttl:.07+Math.random()*.06,color:i%2?'#ffffff':'#5fd2ff',size:2});}
      return;
    }
    if(type==='drone'){
      // RC Combat Drone deploys: crisp cyan pixel rotor-launch shock-ring + rising sparks!
      this.sound('drone');
      if(!this.reduced){
        this.dashFx.push({kind:'boom',x,y:y-16,a:0,radial:true,ttl:.22,life:.22,cyan:true});
        for(let i=0;i<12;i++){const a=i/12*6.28,sp=48+Math.random()*38;
          this.particles.push({x,y:y-20,vx:sp*Math.cos(a),vy:sp*Math.sin(a)*.6-8,ttl:.18+Math.random()*.12,color:i%3===0?'#ffffff':i%2?'#a7b1c6':'#5fd2ff',size:i%3===0?3:2});}
      }
      return;
    }
    if(type==='droneHit'){
      // Enemy hit chipped 1 HP off the drone (3 hits -> auto-explode): bright metallic sparks!
      this.sound('droneHit');
      for(let i=0;i<9;i++){const a=Math.random()*6.28,sp=45+Math.random()*70;
        this.particles.push({x,y:y-15,vx:sp*Math.cos(a),vy:sp*Math.sin(a)-10,ttl:.14+Math.random()*.12,
          color:['#ffffff','#ffcf40','#ff7847','#5fd2ff'][i%4],size:i%3?2:3});}
      return;
    }
    if(type==='droneDown'){
      // Shot down (or its engineer fell): sparks, grey smoke, a few falling bits, no blast.
      this.sound('droneDown');
      for(let i=0;i<10;i++){const a=Math.random()*6.28,sp=30+Math.random()*60;
        this.particles.push({x,y:y-14,vx:sp*Math.cos(a),vy:sp*Math.sin(a)-20,ttl:.25+Math.random()*.3,
          color:['#474b66','#6d7590','#e97b2e','#5fd2ff'][i%4],size:i%3?2:3});}
      return;
    }
    if(type==='blast'||type==='droneBlast'){
      // The orb (or the Q drone, bigger) goes off: white flash, a cyan shock ring, sparks, grey smoke.
      const big=type==='droneBlast';
      this.sound(big?'droneBlast':'blast');
      if(!this.reduced)this.shake=Math.max(this.shake||0,big?.16:.08);
      this.blasts.push({x,y,ttl:big?.55:.42,life:big?.55:.42,r:big?(window.Engine?.DRONE?.radius||52):undefined});
      for(let i=0;i<(big?24:16);i++){
        const a=i/16*6.28+Math.random()*.3, sp=(70+Math.random()*90);
        this.particles.push({x,y,vx:sp*Math.cos(a),vy:sp*Math.sin(a),ttl:.12+Math.random()*.16,
          color:['#ffffff','#c9f7ff','#5fd2ff','#2a7fe0'][i%4],size:i%5===0?3:2});
      }
      for(let i=0;i<6;i++){
        const a=Math.random()*6.28, sp=10+Math.random()*18;
        this.particles.push({x:x+Math.cos(a)*10,y:y+Math.sin(a)*8,vx:sp*Math.cos(a),vy:sp*Math.sin(a)-14,ttl:.35+Math.random()*.25,
          color:i%2?'#6d7590':'#474b66',size:4});
      }
      return;
    }
    if(type==='cut'||type==='spin'){
      // Song Kiếm: bold directional steel sparks on Liên Trảm cuts; swirling cyclone sparks on 3rd-hit spin.
      this.sound(type);
      const p=this.s?.players?.[player], tr=this.tracks[player];
      const aim=p?p.a:0;
      if(tr){
        if(type==='spin'){tr.spin=.38;tr.cut=0;}
        else{tr.cut=.25;tr.cutDir=p?.cutHand==='back'?-1:1;}
        tr.cutA=aim;
      }
      if(!this.reduced){
        if(type==='spin'){
          for(let i=0;i<12;i++){
            const a=aim+i/12*Math.PI*2, sp=65+Math.random()*70;
            this.particles.push({x:x+Math.cos(a)*16,y:y+Math.sin(a)*13,vx:Math.cos(a+0.45)*sp,vy:Math.sin(a+0.45)*sp,
              ttl:.14+Math.random()*.1,color:i%3===0?'#ffffff':i%2?'#5cb6ff':'#bfe6ff',size:i%3===0?3:2});
          }
        }else{
          for(let i=0;i<7;i++){
            const a=aim+(Math.random()-.5)*1.5, sp=70+Math.random()*95;
            this.particles.push({x:x+Math.cos(a)*20,y:y+Math.sin(a)*16,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,
              ttl:.11+Math.random()*.08,color:i%3===0?'#ffffff':i%2?'#5cb6ff':'#bfe6ff',size:i%4===0?3:2});
          }
        }
      }
      return;
    }
    if(type==='cleaveWind'){
      // Kiếm Khí 3 Nhịp: sword pulls back (Hit 3 Excalibur raises overhead with golden sky light!).
      const p=this.s?.players?.[player], isEx=p?.cutHand==='excalibur';
      this.sound(isEx?'excaliburWind':'cleaveWind');
      if(p&&!this.reduced){
        if(isEx){
          for(let i=0;i<8;i++){
            const a=i/8*6.28, r=18+Math.random()*10;
            this.particles.push({x:x+Math.cos(a)*r,y:y-24+Math.sin(a)*r*.6,vx:-Math.cos(a)*45,vy:-Math.sin(a)*28-14,
              ttl:.20+Math.random()*.06,color:i%2?'#fff3b8':'#ffffff',size:i%3===0?3:2});
          }
        }else{
          const a=p.a+Math.PI*.8;
          this.particles.push({x:x+Math.cos(a)*14,y:y-6+Math.sin(a)*10,vx:0,vy:-8,ttl:.14,color:'#fff3b8',size:3});
        }
      }
      return;
    }
    if(type==='cleave'){
      // Hits 1 & 2: crisp golden-steel slash launching a crescent sword-energy wave forward.
      this.sound('cleave');
      const p=this.s?.players?.[player], tr=this.tracks[player], a=p?p.a:0;
      if(tr){tr.kcut=.24;tr.kcutA=a;tr.kcutDir=p?.cutHand==='back'?-1:1;tr.kcutEx=false;}
      if(!this.reduced){
        this.shake=Math.max(this.shake||0,.05);
        for(let i=0;i<9;i++){const sa=a+(Math.random()-.5)*1.8,sp=70+Math.random()*90;
          this.particles.push({x:x+Math.cos(sa)*24,y:y+2+Math.sin(sa)*18,vx:Math.cos(sa)*sp,vy:Math.sin(sa)*sp,
            ttl:.11+Math.random()*.08,color:i%3===0?'#ffffff':i%2?'#f7e39e':'#e0bb5c',size:i%4===0?3:2});}
      }
      return;
    }
    if(type==='excalibur'){
      // Hit 3 — EXCALIBUR: overhead sky-to-ground cleave unleashing a giant straight golden beam!
      this.sound('excalibur');
      const p=this.s?.players?.[player], tr=this.tracks[player];
      const a=Number.isFinite(p?.exA)?p.exA:(p?p.a:0);
      const len=p?.exLen||window.Engine?.CLEAVE?.exRange||260;
      if(tr){tr.kcut=.34;tr.kcutA=a;tr.kcutDir=1;tr.kcutEx=true;}
      this.excaliburs.push({x,y,a,len,ttl:.48,life:.48});
      if(!this.reduced){
        this.shake=Math.max(this.shake||0,.18);
        const c_=Math.cos(a), s_=Math.sin(a);
        for(let i=0;i<22;i++){
          const dist=14+Math.random()*len, side=(Math.random()-.5)*22;
          const px=x+c_*dist-s_*side, py=y+s_*dist+c_*side;
          this.particles.push({x:px,y:py,vx:c_*(40+Math.random()*80)-s_*side*2,vy:s_*(40+Math.random()*80)-28-Math.random()*36,
            ttl:.18+Math.random()*.18,color:i%3===0?'#ffffff':i%2?'#fff3b8':'#e0bb5c',size:i%4===0?3:2});
        }
      }
      return;
    }
    if(type==='knightReady'){
      // Sword-recovery cooldown complete: bright white-gold glint on the broadsword!
      this.sound('knightReady');
      if(!this.reduced){
        for(let i=0;i<6;i++){
          const a=i/6*6.28, sp=28+Math.random()*28;
          this.particles.push({x:x+Math.cos(a)*6,y:y-4+Math.sin(a)*6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-10,
            ttl:.16+Math.random()*.06,color:i%2?'#ffffff':'#fff3b8',size:i%3===0?3:2});
        }
      }
      return;
    }
    if(type==='guard'){
      // Khiên Thánh Phản Đạn: enlarged shield expands in front with golden clang and ring flash.
      this.sound('guard');
      const p=this.s?.players?.[player], tr=this.tracks[player], a=p?p.a:0;
      if(tr)tr.shieldFlash=.16;
      for(let i=0;i<10;i++){const sa=a+(i/9-.5)*2.0,sp=40+Math.random()*35;
        this.particles.push({x:x+Math.cos(sa)*24,y:y+Math.sin(sa)*20,vx:Math.cos(sa)*sp,vy:Math.sin(sa)*sp,ttl:.18,color:i%3===0?'#ffffff':i%2?'#fff3b8':'#e0bb5c',size:i%3===0?3:2});}
      return;
    }
    if(type==='ringThrow'){this.sound('ringThrow');return;}
    if(type==='ringCatch'){this.sound('ringCatch');return;}
    if(type==='ringWall'||type==='ringHit'||type==='orbitBlock'){
      if(type==='ringHit')this.sound('ringHit');else if(type==='orbitBlock')this.sound('block');else this.sound('ringWall');
      if(!this.reduced)for(let i=0;i<6;i++){const a=Math.random()*6.28,sp=50+Math.random()*70;
        this.particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,ttl:.1+Math.random()*.08,color:i%2?'#ffe2b8':'#f0b46e',size:2});}
      return;
    }
    if(type==='orbit'){
      // Vòng Đao Hộ Thân summon: jade-gold swirling pixel vortex ring + rising sparks!
      this.sound('orbit');
      if(!this.reduced){
        this.dashFx.push({kind:'boom',x,y:y-4,a:0,radial:true,ttl:.24,life:.24,cyan:true});
        for(let i=0;i<14;i++){
          const a=i/14*6.28, r=14+Math.random()*8, sp=55+Math.random()*55;
          this.particles.push({x:x+Math.cos(a)*r,y:y-4+Math.sin(a)*r*.75,vx:Math.cos(a+0.9)*sp,vy:Math.sin(a+0.9)*sp*.75-8,
            ttl:.18+Math.random()*.1,color:i%3===0?'#ffffff':i%2?'#4fd1a8':'#ffe2b8',size:i%3===0?3:2});
        }
      }
      return;
    }
    if(type==='orbitFan'){
      // Vòng Đao Toả Quạt: crisp 3-ray jade-gold fan-slash spark burst!
      this.sound('orbitFan');
      const p=this.s?.players?.[player], a=Number.isFinite(p?.castA)?p.castA:(p?.a||0);
      if(!this.reduced){
        this.shake=Math.max(this.shake||0,.06);
        this.dashFx.push({kind:'boom',x:x+Math.cos(a)*14,y:y-4+Math.sin(a)*12,a,radial:false,ttl:.22,life:.22,cyan:true});
        for(let i=0;i<14;i++){
          const sa=a+(Math.random()-.5)*1.2, sp=95+Math.random()*115;
          this.particles.push({x:x+Math.cos(sa)*16,y:y-4+Math.sin(sa)*12,vx:Math.cos(sa)*sp,vy:Math.sin(sa)*sp,
            ttl:.16+Math.random()*.1,color:i%3===0?'#ffffff':i%2?'#7cf7c9':'#f0b46e',size:i%3===0?3:2});
        }
      }
      return;
    }
    if(type==='block'){
      // Incoming projectile or melee ABSORBED into the shield -> swells bigger!
      this.sound('block');
      const p=this.s?.players?.[player], tr=this.tracks[player], a=Number.isFinite(p?.guardA)?p.guardA:0;
      const n=p?.guardCharge||1, max=window.Engine?.GUARD?.max||6;
      if(tr){ tr.shieldFlash=.22; tr.shieldSwell=.28; }
      if(!this.reduced){
        this.shake=Math.max(this.shake||0,.04+n*.008);
        const sx=p?p.x+Math.cos(a)*20:x, sy=p?p.y+2+Math.sin(a)*14:y;
        this.dashFx.push({kind:'reflect',x,y,a,n,ttl:.22,life:.22});
        // Imploding pixel energy motes pulled INTO the shield face as it absorbs the bullet!
        for(let i=0;i<10+n;i++){
          const ang=Math.random()*Math.PI*2, rad=12+Math.random()*14;
          const px=x+Math.cos(ang)*rad, py=y+Math.sin(ang)*rad;
          this.particles.push({x:px,y:py,vx:(sx-px)*5.5,vy:(sy-py)*5.5,
            ttl:.14+Math.random()*.07,color:i%3===0?'#ffffff':i%2?'#fff4be':'#8ce6ff',size:i%3===0?3:2});
        }
      }
      if(p)this.labels.push({x:p.x,y:p.y-36,text:n>=max?'MAX!':'+'+n,color:n>=max?'#ffffff':'#fff4be',ttl:.55});
      return;
    }
    if(type==='wave'){
      // Shield detonation: golden forward shockwave cone that grows MUCH bigger with absorbed shots!
      const p=this.s?.players?.[player], n=p?.waveCharge||0, a=Number.isFinite(p?.waveA)?p.waveA:(p?.a||0);
      const G=window.Engine?.GUARD, life=.44+n*.045;
      const cone=(G?.cone||.82)+n*(G?.perCone||.06);
      this.sound(n>=(G?.heartCharge||2)?'waveBig':'wave');
      this.waves.push({x,y,a,n,ttl:life,life});
      if(!this.reduced){
        this.shake=Math.max(this.shake||0,.09+.038*n);
        const count=12+n*6;
        for(let i=0;i<count;i++){
          const sa=a+(Math.random()-.5)*cone*2, sp=115+Math.random()*(135+n*36);
          this.particles.push({x:x+Math.cos(sa)*22,y:y+Math.sin(sa)*18,vx:Math.cos(sa)*sp,vy:Math.sin(sa)*sp,
            ttl:.18+n*.025+Math.random()*.12,color:i%3===0?'#ffffff':i%2?'#fff4be':'#e0bb5c',size:i%3===0?(n>=3?4:3):2});
        }
      }
      if(n>=1)this.labels.push({x,y:y-40,text:n>=(G?.max||6)?'ĐẠI NỔ x'+n+'!':'Nổ Khiên x'+n+'!',color:n>=4?'#ffffff':'#fff4be',ttl:.85});
      return;
    }
    if(type==='parry'){
      // A bullet cut out of the air by the spin: a white-blue spark star.
      this.sound('parry');
      for(let i=0;i<6;i++){const a=i/6*6.28,sp=60+Math.random()*50;
        this.particles.push({x,y,vx:sp*Math.cos(a),vy:sp*Math.sin(a),ttl:.1+Math.random()*.08,color:i%2?'#5cb6ff':'#ffffff',size:2});}
      return;
    }
    if(type==='blinkOut'||type==='blinkIn'){
      // Ảnh Bộ back to the shadow: instant shadow-lightning flash beam + converging shadow petals!
      if(type==='blinkIn')this.sound('blink');
      const inn=type==='blinkIn';
      if(!inn){
        this.blinkFrom[player]={x,y};
        if(!this.reduced)this.dashFx.push({kind:'boom',x,y:y-4,a:0,radial:true,ttl:.22,life:.22,cyan:false});
      }else if(!this.reduced){
        const from=this.blinkFrom[player];
        if(from&&Math.hypot(x-from.x,y-from.y)>12){
          this.dashFx.push({kind:'blink',x0:from.x,y0:from.y-6,x1:x,y1:y-6,ttl:.28,life:.28});
        }
        delete this.blinkFrom[player];
        this.dashFx.push({kind:'boom',x,y:y-4,a:0,radial:true,ttl:.26,life:.26,cyan:true});
      }
      for(let i=0;i<16;i++){const a=i/16*6.28,r=inn?20:3,sp=inn?-72:82;
        this.particles.push({x:x+Math.cos(a)*r,y:y-8+Math.sin(a)*r,vx:sp*Math.cos(a),vy:sp*Math.sin(a)*.8,ttl:.22+Math.random()*.08,
          color:i%3===0?'#ffffff':i%2?'#80ffe2':'#2864b8',size:i%4?2:3});}
      return;
    }
    if(type==='puppet'||type==='puppetEnd'){
      // Lên Dây: golden-plum arcane mist & glowing thread motes as the marionette rises or fades.
      if(type==='puppet')this.sound('puppet');
      for(let i=0;i<14;i++){const a=i/14*6.28,sp=22+Math.random()*28;
        this.particles.push({x:x+Math.cos(a)*12,y:y+12+Math.sin(a)*4,vx:sp*Math.cos(a),vy:-14-Math.random()*26,ttl:.32+Math.random()*.22,
          color:i%3===0?'#fff0ac':i%2?'#e2c27a':'#6e4d82',size:i%4?2:3});}
      return;
    }
    if(type==='puppetThrow'){
      this.sound('puppetThrow');
      for(let i=0;i<6;i++){const a=Math.random()*6.28,sp=30+Math.random()*45;
        this.particles.push({x:x+(Math.random()-.5)*10,y:y-24+(Math.random()-.5)*8,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-12,ttl:.14+Math.random()*.06,
          color:i%2?'#fff0ac':'#e2c27a',size:2});}
      return;
    }
    if(type==='daggerSlash'){
      // Rối Sư close-range curved dagger slash: distinct gothic royal-violet & neon-amethyst sparks!
      this.sound('daggerSlash');
      const p=this.s?.players?.[player], tr=this.tracks[player];
      const aim=p?p.a:0;
      if(tr){tr.dSlash=.21;tr.dSlashA=aim;tr.dSlashDir=p?.cutHand==='back'?-1:1;}
      if(!this.reduced){
        for(let i=0;i<8;i++){
          const a=aim+(Math.random()-.5)*1.4, sp=62+Math.random()*78;
          this.particles.push({x:x+Math.cos(a)*14,y:y-4+Math.sin(a)*11,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,
            ttl:.11+Math.random()*.07,color:i%3===0?'#f5e8ff':i%2?'#c084fc':'#7e22ce',size:2});
        }
      }
      return;
    }
    if(type==='puppetSlash'){
      // Marionette steps right beside Rối Sư and launches a long-range gothic violet-gold silk-blade wave!
      this.sound('puppetSlash');
      const p=this.s?.players?.[player], tr=this.tracks[player];
      const aim=p?.puppet?.a ?? p?.a ?? 0;
      if(tr){tr.pSlash=.28;tr.pSlashA=aim;tr.pSlashDir=p?.puppet?.hand||1;tr.pSlashX=x;tr.pSlashY=y;}
      if(!this.reduced){
        for(let i=0;i<12;i++){
          const a=aim+(Math.random()-.5)*1.1, sp=105+Math.random()*140;
          this.particles.push({x:x+Math.cos(a)*28,y:y-6+Math.sin(a)*22,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,
            ttl:.14+Math.random()*.09,color:i%3===0?'#fff0ac':i%2?'#c084fc':'#7e22ce',size:i%4===0?3:2});
        }
      }
      return;
    }
    if(type==='puppetSpit'){
      // Marionette spits 1 HUGE, powerful venomous needle from its porcelain mouth!
      this.sound('puppetSpit');
      const p=this.s?.players?.[player];
      const aim=p?.puppet?.a ?? p?.a ?? 0;
      if(!this.reduced){
        for(let i=0;i<16;i++){
          const a=aim+(Math.random()-.5)*0.85, sp=65+Math.random()*115;
          this.particles.push({x,y:y-14,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,
            ttl:.16+Math.random()*.12,color:i%3===0?'#ffffff':i%2?'#4ef27a':'#a855f7',size:i%3===0?3:2});
        }
      }
      return;
    }
    if(type==='puppetDash1'||type==='puppetDash2'||type==='possessDash'||type==='possessCut'){
      // Q1 & Q2 Joint Forward Slash-Dash: Rối Sư & Marionette fly forward together slashing side-by-side!
      const cross=type==='possessCut';
      this.sound(cross?'possessCut':'possessDash');
      if(!cross){
        const p=this.s?.players?.[player], tr=this.tracks[player];
        const da=p&&Number.isFinite(p.rollA)?p.rollA:(p?p.a:0);
        const dir=type==='puppetDash2'?-1:1;
        if(tr){
          tr.dashSeq=++this.ghostSeq;tr.ghostTick=0.015;
          tr.dSlash=.22;tr.dSlashA=da;tr.dSlashDir=dir;
          tr.pSlash=.22;tr.pSlashA=da;tr.pSlashDir=-dir;
        }
        if(p&&!this.reduced){
          this.ghosts.push({x,y,a:da,skin:p.tankId,ttl:.38,life:.38,seq:this.ghostSeq,gold:true,dp:0.05,cutHand:type==='puppetDash2'?'back':'front'});
          this.dashFx.push({kind:'boom',x,y:y-4,a:da,radial:false,ttl:.28,life:.28,gold:true});
          for(let i=0;i<12;i++){
            const backA=da+Math.PI+(Math.random()-.5)*1.2, sp=70+Math.random()*95;
            this.particles.push({x,y:y-6,vx:Math.cos(backA)*sp,vy:Math.sin(backA)*sp,
              ttl:.16+Math.random()*.1,color:i%3===0?'#fff0ac':i%2?'#a855f7':'#c83254',size:i%4===0?3:2});
          }
        }
      }
      for(let i=0;i<(cross?14:8);i++){
        const a=cross?(i%2?.785:-.785)+(i<7?0:Math.PI):Math.random()*6.28, sp=cross?100+Math.random()*65:35+Math.random()*45;
        this.particles.push({x,y:y-6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,ttl:cross?.14+Math.random()*.07:.22+Math.random()*.1,
          color:cross?(i%3===0?'#ffffff':i%2?'#ffe39e':'#d946ef'):(i%2?'#a855f7':'#e2c27a'),size:cross?3:2});
      }
      return;
    }
    if(type==='drillLeap'||type==='drillDive'||type==='drillSlam'){
      // Q3 Joint Sky-Leap & Spinning Marionette Drill Slam!
      if(type==='drillLeap'){
        this.sound('leap');
        if(!this.reduced){
          this.dashFx.push({kind:'boom',x,y:y+6,a:0,radial:true,ttl:.28,life:.28,gold:true});
          for(let i=0;i<16;i++){
            const a=i/16*6.28, sp=45+Math.random()*55;
            this.particles.push({x,y:y+8,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.6-32,ttl:.22+Math.random()*.12,
              color:i%3===0?'#fff0ac':i%2?'#a855f7':'#e2c27a',size:3});
          }
        }
        return;
      }
      if(type==='drillDive'){
        this.sound('drillDive');
        return;
      }
      // drillSlam: giant spinning drill crater + poison-violet-gold stone blast!
      this.sound('drillSlam');
      if(!this.reduced)this.shake=Math.max(this.shake||0,.24);
      this.slams.push({x,y:y+10,ttl:.72,life:.72,r:window.Engine?.PUPPET?.drillRadius||68,drill:true});
      const cols=['#fff0ac','#a855f7','#4ef27a','#e2c27a','#cfd8e3','#ffffff'];
      for(let k=0;k<34;k++){
        const a=k/34*6.28+Math.random()*.22, sp=160*(.4+Math.random()*.8);
        this.particles.push({x,y:y+8,vx:sp*Math.cos(a),vy:sp*Math.sin(a)*.65-28,ttl:.24+Math.random()*.32,
          color:cols[k%cols.length],size:k%3===0?4:3});
      }
      return;
    }
    if(type==='poison'){
      // Venom DoT tick on poisoned target: subtle green-purple bubble burst
      this.sound('poison');
      if(!this.reduced){
        for(let i=0;i<5;i++){
          const a=Math.random()*6.28, sp=18+Math.random()*25;
          this.particles.push({x:x+(Math.random()-.5)*12,y:y-6+(Math.random()-.5)*8,vx:Math.cos(a)*sp,vy:-18-Math.random()*20,
            ttl:.22+Math.random()*.1,color:i%2?'#4ef27a':'#a855f7',size:2});
        }
      }
      return;
    }
    if(type==='puppetHit'||type==='puppetBreak'){
      // Shots on the puppet knock porcelain/mahogany chips off it; broken, it bursts into splinters & violet rags.
      const big=type==='puppetBreak';
      this.sound(type);
      for(let i=0;i<(big?24:7);i++){const a=Math.random()*6.28,sp=(big?65:40)+Math.random()*(big?95:42);
        this.particles.push({x,y:y-18,vx:sp*Math.cos(a),vy:sp*Math.sin(a)-20,ttl:.18+Math.random()*(big?.32:.12),
          color:['#8a5838','#e2c27a','#f0ece6','#5a4470','#fff0ac'][i%5],size:i%3?2:3});}
      if(big)this.labels.push({x,y:y-64,text:'Rối gãy!',color:'#ffe39e',ttl:.85});
      return;
    }
    if(type==='knock'){
      // Heart mode: the puppet's knife only pushes; a small white puff on the foe.
      this.sound('knock');
      for(let i=0;i<5;i++){const a=Math.random()*6.28,sp=30+Math.random()*30;
        this.particles.push({x,y:y-6,vx:sp*Math.cos(a),vy:sp*Math.sin(a),ttl:.12,color:i%2?'#ffffff':'#e2c27a',size:2});}
      return;
    }
    if(type==='backstab'){
      // Đâm Lén: a red X flash on the foe hit from behind.
      this.sound('backstab');
      for(let i=0;i<12;i++){const a=(i%2?.785:-.785)+(i%4<2?0:Math.PI),sp=70+Math.random()*80;
        this.particles.push({x,y:y-6,vx:sp*Math.cos(a),vy:sp*Math.sin(a),ttl:.13+Math.random()*.06,color:i%3?'#ff4d6a':'#ffffff',size:i%3?2:3});}
      this.labels.push({x,y:y-34,text:'Đâm Lén!',color:'#ff8095',ttl:.7});
      return;
    }
    if(type==='dash'||type==='dashCut'){
      // Ảnh Bộ: angled sonic-boom takeoff ring + shadow phantom + wind burst; crisp X flash on cut!
      this.sound(type);
      const cross=type==='dashCut';
      if(!cross){
        const p=this.s?.players?.[player], tr=this.tracks[player];
        const da=p&&Number.isFinite(p.rollA)?p.rollA:(p?p.a:0);
        if(tr){tr.dashSeq=++this.ghostSeq;tr.ghostTick=0.015;}
        if(p&&!this.reduced){
          this.ghosts.push({x,y,a:da,skin:p.tankId,ttl:.38,life:.38,seq:this.ghostSeq});
          this.dashFx.push({kind:'boom',x,y:y-4,a:da,radial:false,ttl:.28,life:.28,cyan:false});
          // Directional backward sonic-wind spark burst right at takeoff
          for(let i=0;i<10;i++){
            const backA=da+Math.PI+(Math.random()-.5)*1.15, sp=75+Math.random()*95;
            this.particles.push({x:x+Math.cos(da)*4,y:y-6+Math.sin(da)*4,vx:Math.cos(backA)*sp,vy:Math.sin(backA)*sp,
              ttl:.14+Math.random()*.1,color:i%3===0?'#ffffff':i%2?'#5cb6ff':'#80ffe2',size:i%4===0?3:2});
          }
        }
      }
      for(let i=0;i<(cross?12:10);i++){
        const a=cross?(i%2?.785:-.785)+(i<6?0:Math.PI):Math.random()*6.28, sp=cross?95+Math.random()*65:28+Math.random()*42;
        this.particles.push({x,y:y-6,vx:sp*Math.cos(a),vy:sp*Math.sin(a),ttl:cross?.13+Math.random()*.06:.24+Math.random()*.12,
          color:cross?(i%3?'#bfe6ff':'#ffffff'):(i%3===0?'#5cb6ff':i%2?'#1d3d78':'#141e42'),size:cross?2:3});
      }
      return;
    }
    if((type==='jump'||type==='land')&&player!==this.me){/* only your own jump and landing are heard */}
    else this.sound(type);
    // Lao Thủ's slash: bold tapered steel-and-crimson spear cleave + directional steel sparks!
    if(type==='slash'){
      const p=this.s?.players?.[player];
      const ang=p?p.a:0;
      if(this.tracks[player]){
        this.tracks[player].slash=.25;
        this.tracks[player].slashA=ang;
        this.tracks[player].slashDir=-(this.tracks[player].slashDir||1);
        this.tracks[player].kick=.26;
      }
      if(!this.reduced){
        for(let i=0;i<9;i++){
          const da=(i/8-0.5)*2.0, sa=ang+da, r=28+Math.random()*18, sp=65+Math.random()*75;
          this.particles.push({
            x:x+Math.cos(sa)*r, y:y+4+Math.sin(sa)*r,
            vx:Math.cos(sa)*sp, vy:Math.sin(sa)*sp,
            ttl:.10+Math.random()*.09,
            color:i%4===0?'#d2463c':i%2===0?'#ffffff':'#cfd8e3',
            size:i%3===0?3:2
          });
        }
      }
      return;
    }
    if(type==='drop')return;
    if(type==='dive'){
      // Thiên Thương Giáng dive commit: crisp sky-burst ring + crimson-gold meteor launch flash high in the air!
      const p=this.s?.players?.[player];
      const skyY=y-Math.max(0,Math.min(SKY,Math.round(y-36)));
      if(!this.reduced){
        this.dashFx.push({kind:'boom',x,y:skyY-6,a:0,radial:true,ttl:.22,life:.22,gold:true});
        for(let k=0;k<14;k++){
          const a=k/14*6.28, sp=65+Math.random()*75;
          this.particles.push({x,y:skyY-6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.65,
            ttl:.16+Math.random()*.1,color:k%3===0?'#ffffff':k%2?'#e4c99b':'#d2463c',size:k%3===0?3:2});
        }
      }
      return;
    }
    if(type==='leap'||type==='slam'){
      // Thiên Thương Giáng: dramatic takeoff launch shockwave + dust burst, or full crater slam!
      const slam=type==='slam', count=slam?34:22;
      if(slam){
        if(!this.reduced)this.shake=Math.max(this.shake||0,.20);
        this.slams.push({x,y:y+12,ttl:.62});
      }else if(!this.reduced){
        this.shake=Math.max(this.shake||0,.075);
        this.dashFx.push({kind:'leapLaunch',x,y:y+12,ttl:.32,life:.32});
      }
      const cols=slam?['#e6c48f','#c9a26b','#8a6a3f','#ffffff','#cfd8e3','#d2463c']:['#ffffff','#e6c48f','#d2463c','#c9a26b'];
      for(let k=0;k<count;k++){
        const a=k/count*6.28+Math.random()*.24, sp=(slam?145:88)*(.45+Math.random()*.75);
        this.particles.push({x,y:y+12,vx:sp*Math.cos(a),vy:sp*Math.sin(a)*.55-(slam?24:42+Math.random()*36),
          ttl:.20+Math.random()*(slam?.34:.18),color:cols[k%cols.length],size:k%3===0?(slam?4:3):2});
      }
      return;
    }
    if(type==='jump'||type==='land'){
      // Out of the plane's door, up where the plane is drawn: a gust of air. Landing: a ring of dust.
      const land=type==='land', oy=land?12:-Skydive.lift(1,y);
      for(let k=0;k<(land?18:8);k++){
        const a=k/(land?18:8)*6.28, sp=(land?80:46)*(.5+Math.random()*.6);
        this.particles.push({x,y:y+oy,vx:sp*Math.cos(a),vy:sp*Math.sin(a)*(land?.5:1)-(land?6:0),ttl:(land?.3:.2)+Math.random()*.2,
          color:land?['#a89a7a','#cdbf9b','#e6dcc0'][k%3]:'#e8f1ff',size:land?(k%3?3:4):2});
      }
      return;
    }
    if(type==='join'){
      for(let k=0;k<10;k++){
        const a=k/10*6.28, sp=40+Math.random()*30;
        this.particles.push({x,y,vx:sp*Math.cos(a),vy:sp*Math.sin(a)-20,ttl:.3+Math.random()*.15,color:k%2?'#ffe875':'#ffffff',size:2});
      }
      return;
    }
    if(type==='takeoff'){this.sound('takeoff');return;}
    if(type==='warp'){
      // Teleport gate: a ring of bright sparks where the hero goes in and where they come out.
      for(let k=0;k<14;k++){
        const a=k/14*6.28, sp=55+Math.random()*45;
        this.particles.push({x,y,vx:sp*Math.cos(a),vy:sp*Math.sin(a),ttl:.16+Math.random()*.1,color:k%2?'#ffffff':'#7cecff',size:2});
      }
      return;
    }
    const boom=type==='explode', hit=type==='hit', skill=type==='skill', chest=type==='chest', shoot=type==='shoot', bounce=type==='bounce', flash=['shoot','laser','seeker'].includes(type);
    if(boom&&!this.reduced)this.shake=.18;
    else if(hit&&!this.reduced)this.shake=.09;
    if(flash&&this.tracks[player])this.tracks[player].kick=.26;
    if(shoot){
      // Clean subtle grey gunsmoke wisps (zero stray yellow squares around the hero!)
      for(let i=0;i<2;i++){
        const a=Math.random()*6.28, sp=14+Math.random()*22;
        this.particles.push({x,y,vx:sp*Math.cos(a),vy:sp*Math.sin(a),ttl:.11+Math.random()*.06,color:i?'#d4d0e6':'#928ca8',size:2});
      }
      return;
    }
    if(bounce){
      // Crisp tiny white-silver steel ricochet sparks
      for(let i=0;i<3;i++){
        const a=Math.random()*6.28, sp=45+Math.random()*60;
        this.particles.push({x,y,vx:sp*Math.cos(a),vy:sp*Math.sin(a),ttl:.08+Math.random()*.05,color:i?'#cbd5e1':'#ffffff',size:2});
      }
      return;
    }
    if(skill&&!this.reduced){
      // Lăn Né tactical roll takeoff: crisp directional cyan wind-ring + ground dust kick!
      const p=this.s?.players?.[player], ra=Number.isFinite(p?.rollA)?p.rollA:(p?.a||0);
      this.dashFx.push({kind:'boom',x,y:y+4,a:ra,radial:false,ttl:.20,life:.20,cyan:true});
      for(let i=0;i<10;i++){
        const ba=ra+Math.PI+(Math.random()-.5)*1.3, sp=55+Math.random()*65;
        this.particles.push({x,y:y+8,vx:Math.cos(ba)*sp,vy:Math.sin(ba)*sp*.7-6,
          ttl:.14+Math.random()*.1,color:i%3===0?'#ffffff':i%2?'#8ce6ff':'#b8b0c8',size:i%3===0?3:2});
      }
      return;
    }
    const colors=boom?['#fff','#ff8052','#ff4747','#7a7394']:
      chest?['#fff','#fff2a6','#ffcf40','#7be053']:
      hit?['#fff','#ff8095','#ff3859']:
      skill?['#fff','#c2f3ff','#64f4ff','#2b82d9']:
      ['#fff',paints[player%4]?.[0]||'#64f4ff'];
    const count=boom?30:chest?24:skill?18:hit?12:4;
    for(let i=0;i<count;i++){
      const a=Math.random()*6.28, speed=(.25+Math.random())*(boom?165:chest?140:skill?125:hit?110:70);
      this.particles.push({x,y,vx:speed*Math.cos(a),vy:speed*Math.sin(a),ttl:Math.random()*(boom||chest ? .5 : .22)+.06,
        color:colors[i%colors.length],size:boom?7:chest||hit||skill?4:3});
    }
  }

  // Hold-to-aim Q (set by app.js while Q / the skill button is held): the shape the skill will
  // take when it is let go. Grey while the skill can't fire yet, red over the cancel spot.
  drawSkillAim(p,aim,t){
    const E=window.Engine;if(!E||!p||!p.alive||!aim)return;
    const c=this.ctx,skill=E.SKILLS?.[p.tankId];
    const move=Number.isFinite(aim.move)?aim.move:undefined;
    const busy=p.skillCd>0||p.skillTime>0||p.recover>0;
    let a=Number.isFinite(aim.a)?aim.a:p.a,ready=true,label='';
    const col=()=>aim.cancel?'255,96,96':ready?'150,225,255':'170,170,180';
    const fillA=()=>aim.cancel?.16:ready?.2+Math.sin(t*8)*.04:.12;
    const stroke=(dash)=>{c.strokeStyle='rgba('+col()+',.9)';c.lineWidth=2;c.setLineDash(dash||[]);c.stroke();};
    const arrow=(x,y,ang,len,w)=>{
      c.save();c.translate(x,y);c.rotate(ang);
      const head=Math.min(16,len*.3);
      c.beginPath();c.moveTo(0,-w/2);c.lineTo(len-head,-w/2);c.lineTo(len-head,-w/2-5);c.lineTo(len,0);
      c.lineTo(len-head,w/2+5);c.lineTo(len-head,w/2);c.lineTo(0,w/2);c.closePath();
      c.fillStyle='rgba('+col()+','+fillA()+')';c.fill();stroke();
      c.restore();
    };
    const ring=(x,y,r,fill,dash)=>{
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);
      if(fill){c.fillStyle='rgba('+col()+','+fillA()+')';c.fill();}
      stroke(dash);
    };
    const cone=(x,y,ang,r,half,r0=0)=>{
      c.beginPath();c.arc(x,y,r,ang-half,ang+half);c.arc(x,y,r0,ang+half,ang-half,true);c.closePath();
      c.fillStyle='rgba('+col()+','+fillA()+')';c.fill();stroke();
    };
    c.save();
    if(p.air){c.restore();return;}  // Lao Thủ / Rối Sư in the air: their landing mark already shows
    if(p.piloting){
      const d=this.s?.missiles?.find(m=>m.drone&&m.owner===this.me);
      if(d){ready=d.age>=E.DRONE.arm;ring(d.x,d.y,E.DRONE.radius,true,[5,4]);label='Nổ';}
    }else if(p.shadowTime>0&&p.dashLeft>0){
      arrow(p.x,p.y,a,E.DASH.speed*E.DASH.time,E.DASH.width);
    }else if(p.shadowTime>0&&Number.isFinite(p.shadowX)){
      c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.shadowX,p.shadowY);stroke([4,5]);
      ring(p.shadowX,p.shadowY,RADIUS_PX+3,true);label='Về bóng';
    }else if(p.puppet){
      const m=p.puppet,P=E.PUPPET;
      if(!Number.isFinite(aim.a)&&move!==undefined)a=move;
      ready=!(m.rise>0)&&(m.age||0)>=P.arm&&!(m.comboCd>0)&&!p.dash;
      if((m.combo||0)<2)arrow(p.x,p.y,a,P.dashSpeed*P.dashTime,P.dashWidth);
      else{
        const x=p.x+Math.cos(a)*P.drillRange,y=p.y+Math.sin(a)*P.drillRange;
        c.beginPath();c.moveTo(p.x,p.y);c.lineTo(x,y);stroke([4,5]);
        ring(x,y,P.drillRadius,true);
      }
    }else if(p.orbit>0&&E.ORBIT){
      const O=E.ORBIT;
      ready=(p.orbitAge||0)>=O.arm;
      for(let k=0;k<O.count;k++)arrow(p.x,p.y,a+(k-(O.count-1)/2)*O.spread,O.range,10);
      label='Toả';
    }else if(p.guard>0){
      const G=E.GUARD, n=p.guardCharge||0, big=n>=G.heartCharge;
      ready=(p.guardAge||0)>=G.arm;
      cone(p.x,p.y,p.guardA,RADIUS_PX+G.range+n*(G.perRange||0),G.cone+n*(G.perCone||0),RADIUS_PX);
      label=big?'Nổ Lớn!':'Nổ';
    }else{
      ready=!busy;
      if(skill==='roll'||skill==='dash'){
        if(!Number.isFinite(aim.a)&&move!==undefined)a=move;
        if(skill==='roll')arrow(p.x,p.y,a,E.ROLL.speed*E.ROLL.time,RADIUS_PX*2);
        else arrow(p.x,p.y,a,E.DASH.speed*E.DASH.time,E.DASH.width);
      }else if(skill==='leap'){
        ring(p.x,p.y,E.LEAP.range,false,[6,6]);ring(p.x,p.y,RADIUS_PX+6,true);
      }else if(skill==='drone'){
        ready=ready&&!this.s?.missiles?.some(m=>m.drone&&m.owner===this.me);
        arrow(p.x,p.y,a,56,14);
      }else if(skill==='puppet'){
        const P=E.PUPPET,h=Math.atan2(Math.sin(p.a),Math.cos(p.a));
        ring(p.x-Math.cos(h)*P.follow,p.y-Math.sin(h)*P.follow,P.hitbox+5,true,[3,3]);
        ring(p.x,p.y,P.slashReach,false,[4,6]);
      }else if(skill==='orbit'&&E.ORBIT){
        ring(p.x,p.y,E.ORBIT.radius,false,[4,4]);
        for(let k=0;k<E.ORBIT.count;k++){
          const q=t*E.ORBIT.spin+k*Math.PI*2/E.ORBIT.count;
          ring(p.x+Math.cos(q)*E.ORBIT.radius,p.y+Math.sin(q)*E.ORBIT.radius,E.ORBIT.hitbox,true);
        }
      }else if(skill==='guard'){
        const G=E.GUARD;ready=ready&&!(p.cleave>0);
        cone(p.x,p.y,a,RADIUS_PX+G.far+4,G.arc,RADIUS_PX+G.near-4);
      }
    }
    if(aim.cancel)label='Huỷ';
    else if(!ready&&p.skillCd>0)label=Math.ceil(p.skillCd)+'s';
    if(label){
      c.setLineDash([]);c.font='900 11px VN, sans-serif';c.textAlign='center';
      c.lineWidth=3;c.strokeStyle='rgba(10,12,20,.85)';c.strokeText(label,p.x,p.y-RADIUS_PX-30);
      c.fillStyle='rgba('+col()+',1)';c.fillText(label,p.x,p.y-RADIUS_PX-30);
    }
    c.restore();
  }
  guide(p,walls){
    const c=this.ctx;
    c.save();
    if(p.power==='laser'){
      const points=Engine.preview(p,walls);
      c.beginPath();
      for(const q of points)c.lineTo(q.x,q.y);
      c.lineWidth=2;c.strokeStyle='#ff77b0';
      c.setLineDash([6,4]);c.stroke();
      for(let i=1;i<points.length-1;i++){
        const q=points[i];
        c.fillStyle='#fff';c.fillRect(Math.round(q.x)-2,Math.round(q.y)-2,4,4);
      }
    }else if(Engine.WEAPONS[p.tankId]?.blast&&!(p.reload>0)){
      // Kỹ Sư Drone: dots out to where the orb pops on its own, with the blast circle there
      // (or on the first wall in the way).
      const g=Engine.WEAPONS[p.tankId], dx=Math.cos(p.a),dy=Math.sin(p.a), end=g.speed*g.life;
      let d=24, stop=end;
      c.fillStyle='rgba(201, 247, 255, .55)';
      for(;d<end;d+=12){
        const x=Math.round(p.x+dx*d),y=Math.round(p.y+dy*d);
        if(walls.some(w=>x>=w.x&&x<=w.x+w.w&&y>=w.y&&y<=w.y+w.h)){stop=d-6;break;}
        if((d/12|0)%2===0)c.fillRect(x-1,y-1,2,2);
      }
      const ex=p.x+dx*stop, ey=p.y+dy*stop;
      c.strokeStyle='rgba(95, 210, 255, .55)';c.lineWidth=1;c.setLineDash([4,4]);
      c.beginPath();c.arc(ex,ey,g.blast.radius,0,Math.PI*2);c.stroke();
    }else if(Engine.WEAPONS[p.tankId]?.charge&&p.charge>=Engine.WEAPONS[p.tankId].charge.tap){
      // Lao Thủ charging a throw: dots out to where the javelin will drop (a full charge: to the wall).
      const ch=Engine.WEAPONS[p.tankId].charge, full=p.charge>=ch.time-1e-6;
      const k=Math.max(0,Math.min(1,(p.charge-ch.tap)/(ch.time-ch.tap)));
      const end=full?640:ch.near+(ch.far-ch.near)*k, dx=Math.cos(p.a),dy=Math.sin(p.a);
      c.fillStyle=full?'#fff2a6':'#ffffffa8';
      let d=26, open=true;
      for(;d<end;d+=14){
        const x=Math.round(p.x+dx*d),y=Math.round(p.y+dy*d);
        if(walls.some(w=>x>=w.x&&x<=w.x+w.w&&y>=w.y&&y<=w.y+w.h)){open=false;break;}
        c.fillRect(x-1,y-1,3,3);
      }
      if(open&&!full){
        const x=Math.round(p.x+dx*end),y=Math.round(p.y+dy*end);
        c.fillStyle='#ffcf40';c.fillRect(x-4,y-1,9,3);c.fillRect(x-1,y-4,3,9);
      }
    }else{
      const dx=Math.cos(p.a),dy=Math.sin(p.a);
      c.fillStyle='#ffffffa8';
      for(let d=26;d<76;d+=10){
        const x=Math.round(p.x+dx*d),y=Math.round(p.y+dy*d);
        if(walls.some(w=>x>=w.x&&x<=w.x+w.w&&y>=w.y&&y<=w.y+w.h))break;
        c.fillRect(x-1,y-1,3,3);
      }
    }
    c.restore();
  }

  tank(p,i,focus,countdown,t,dt){
    const ci=Number.isInteger(p.color)&&paints[p.color%4]?p.color%4:i%4;
    const c=this.ctx, [light]=paints[ci], ink='#14101d';
    c.save(); c.translate(Math.round(p.x),Math.round(p.y));
    if(!p.alive){
      c.fillStyle=ink;c.fillRect(-9,-6,18,12);c.fillRect(-6,-9,12,18);
      c.fillStyle='#5c557a';c.fillRect(-7,-4,14,8);c.fillRect(-4,-7,8,14);
      c.fillStyle=ink;c.fillRect(-4,-2,3,3);c.fillRect(1,-2,3,3);c.fillRect(-2,3,4,2);
      c.restore();return;
    }
    const tr=this.tracks[i];
    const moved=Math.hypot(p.x-tr.x,p.y-tr.y);
    tr.dist+=moved;tr.x=p.x;tr.y=p.y;
    tr.kick=Math.max(0,tr.kick-dt);
    const body=p.body??p.a;
    if(p.shadowTime>0&&Number.isFinite(p.shadowX)&&window.HeroArt?.drawHeroSprite){
      // Ảnh Bộ: persistent origin shadow where Dash #1 started (Press 3 blinks back here!).
      const D=window.Engine?.DASH, k=Math.max(0,Math.min(1,p.shadowTime/(D?.shadow||2.6)));
      const dx=Math.round(p.shadowX-p.x), dy=Math.round(p.shadowY-p.y);
      const blinkReady=!(p.dashLeft>0);
      c.save();
      // Subtle animated dashed tether connecting Song Kiếm back to her origin shadow
      if(Math.hypot(dx,dy)>22){
        c.save();
        c.strokeStyle=blinkReady?'rgba(128,255,226,0.42)':'rgba(92,182,255,0.28)';
        c.lineWidth=1.5;
        c.setLineDash([5,5]);
        c.lineDashOffset=t*38;
        c.beginPath();c.moveTo(0,6);c.lineTo(dx,dy+6);c.stroke();
        c.restore();
      }
      c.translate(dx,dy);
      // Ground shadow pool + pulsing rune halo + countdown ring
      c.fillStyle='rgba(12,20,46,0.62)';
      c.beginPath();c.ellipse(0,15,15,6,0,0,Math.PI*2);c.fill();
      c.strokeStyle=blinkReady?'rgba(128,255,226,0.32)':'rgba(92,182,255,0.24)';
      c.lineWidth=1.5;
      c.beginPath();c.ellipse(0,15,18+Math.sin(t*10)*1.5,7.5,0,0,Math.PI*2);c.stroke();
      c.strokeStyle=blinkReady?'#80ffe2':'#5cb6ff';
      c.lineWidth=2;
      c.beginPath();c.ellipse(0,15,15,6,0,-Math.PI/2,-Math.PI/2+Math.PI*2*k);c.stroke();
      // Tinted indigo-azure shadow phantom of Song Kiếm
      this.drawShadowSprite(c,p.tankId,p.shadowA??p.a,0,16,.58+.14*Math.sin(t*12),false,blinkReady);
      // Rising shadow embers around origin clone
      if(!this.reduced){
        c.fillStyle=blinkReady?'#c8fff4':'#bfe6ff';
        for(let e=0;e<3;e++){
          const ph=(t*2.4+e*.33)%1;
          c.globalAlpha=(1-ph)*.75;
          c.fillRect(Math.round(Math.sin(t*5+e*2.1)*9),Math.round(12-ph*28),2,2);
        }
      }
      c.restore();
    }
    // Đấu Đội: a ring in the team's color under every hero (a brighter double ring under yours).
    const teamColor=this.s?.mode==='team'&&TEAM_COLORS[p.team];
    if(teamColor){
      c.save();
      c.strokeStyle=teamColor;c.lineWidth=2;c.globalAlpha=.9;
      c.beginPath();c.ellipse(0,15,17,6.5,0,0,Math.PI*2);c.stroke();
      if(focus){c.globalAlpha=.45;c.beginPath();c.ellipse(0,15,21,8.5,0,0,Math.PI*2);c.stroke();}
      c.restore();
    }
    const bonus=bonuses[p.power];
    if(bonus){
      const [,color,duration]=bonus;
      c.strokeStyle=color;c.lineWidth=2.5;
      const fraction=duration?Math.min(1,p.powerTime/duration):1;
      c.beginPath();c.arc(0,0,26,-Math.PI/2,Math.PI*(2*fraction-.5));
      c.stroke();
      if(p.power==='speed'&&!this.reduced){
        c.save();c.rotate(body);
        c.fillStyle='rgba(200, 240, 255, 0.55)';
        c.fillRect(-26,-9,9,2);c.fillRect(-26,7,9,2);
        c.restore();
      }
      if(p.power==='shield'){
        c.beginPath();c.arc(0,0,24,0,Math.PI*2);
        c.fillStyle='#55e3ff30';c.fill();
        c.strokeStyle='#e0f2fe';c.lineWidth=2;c.stroke();
      }
    }
    c.save();
    c.imageSmoothingEnabled=false;
    // Just landed: knees bend, then straighten.
    const land=this.jumpers?.[i]?.down;
    if(land>0){const k=Math.sin(Math.min(1,land/.34)*Math.PI*.5)*(land>.24?1:land/.24);c.translate(0,16);c.scale(1+.14*k,1-.24*k);c.translate(0,-16);}
    if(p.power==='ghost')c.globalAlpha=.54+.12*Math.sin(t*5);
    else if(p.invuln>0&&Math.floor(t*20)%2===0)c.globalAlpha=.45;
    const skinKey=p.tankId||ci;
    const isSheet=window.HeroArt.isSheetHero?.(skinKey);
    // Only the hero you control wears the light rim (both local players on a shared keyboard).
    const rim=focus||(this.me===-1&&!p.bot);
    const rolling=p.skillTime>0&&Number.isFinite(p.rollA);
    // Lao Thủ: charge fraction, and Thiên Thương Giáng (flies up high, hangs there, dives down).
    const gunSpec=window.Engine?.WEAPONS?.[p.tankId];
    const javelinGun=gunSpec?.charge;
    const chargeMax=(p.tankId==='puppeteer'&&p.puppet)?(window.Engine?.PUPPET?.needleTime||.45):(javelinGun?.time||0);
    const chargeFrac=chargeMax&&p.charge>0?Math.min(1,p.charge/chargeMax):0;
    const reloadProg=(gunSpec?.reload&&p.reload>0)?Math.max(0,Math.min(0.999,1-p.reload/gunSpec.reload)):0;
    const L=window.Engine?.LEAP, P=window.Engine?.PUPPET;
    const air=(L||P)&&p.air&&p.air!=='chute'&&p.air!=='plane'?p.air:'';
    const isDrillAir=air==='drillUp'||air==='drillDown';
    const leaping=!!air;
    const phase=air==='up'?Math.max(0,Math.min(1,1-p.skillTime/L.rise)):
      air==='down'?Math.max(0,Math.min(1,1-p.skillTime/L.dive)):
      air==='drillUp'?Math.max(0,Math.min(1,1-p.skillTime/(P?.drillRise||.26))):
      air==='drillDown'?Math.max(0,Math.min(1,1-p.skillTime/(P?.drillDive||.34))):0;
    // Sprite frames: take-off and climb (cols 0-2), hanging at the top (2), meteor spear-dive / drill-dive on the way down.
    const leapProg=air==='up'||air==='drillUp'?phase*0.74:air==='hover'?0.6:(air==='down'||air==='drillDown')?0.85:0;
    // Near the top of the map the hero flies less high, so it stays on screen.
    const sky=Math.max(0,Math.min(SKY,Math.round(p.y-36)));
    const lift=(air==='up'||air==='drillUp')?Math.round(sky*(1-(1-phase)**2)):air==='hover'?Math.round(sky+Math.sin(t*4)*3):
      (air==='down'||air==='drillDown')?Math.min(Math.round(SKY*(1-phase)**1.35),Math.max(0,Math.round(p.y-36))):0;
    if(leaping){tr.leapA=Math.hypot(p.leapX-p.x,p.leapY-p.y)>4?Math.atan2(p.leapY-p.y,p.leapX-p.x):p.a;}
    if(focus&&javelinGun){
      // A short ping the moment a charge is full (only you hear it).
      if(chargeFrac>=1&&!tr.fullPing){tr.fullPing=true;this.sound('charged');}
      if(chargeFrac<1)tr.fullPing=false;
    }
    const knight=p.tankId==='knight', KG=window.Engine?.GUARD, KC=window.Engine?.CLEAVE;
    const rollDur=window.Engine?.ROLL?.time||0.55;
    const rollProg=rolling?Math.max(0,Math.min(0.999,1-p.skillTime/rollDur)):0;
    const dashDur=(p.dash==='puppet1'||p.dash==='puppet2')?(P?.dashTime||0.19):(window.Engine?.DASH?.time||0.14);
    const dashProg=p.dash&&p.skillTime>0?Math.max(0,Math.min(0.999,1-p.skillTime/dashDur)):0;
    const summoning=p.tankId==='puppeteer'&&!!(p.puppet&&p.puppet.rise>0);
    if(tr.redHit>0)tr.redHit=Math.max(0,tr.redHit-dt);
    const drawHero=(progOverride,showShadow=true,ox=0,oy=0)=>{
      if(isSheet){
        // Exact 1x integer scale on 960x576 canvas with foot anchor pinned to (0, 16) + run-and-gun + curled-up roll + craft!
        const heroOpts={
          aimAngle:p.tankId==='chakram'&&p.fan>0&&Number.isFinite(p.castA)?p.castA:knight&&p.bash>0&&Number.isFinite(p.waveA)?p.waveA:knight&&p.guard>0&&Number.isFinite(p.guardA)?p.guardA:p.a,
          moveAngle:body, walk:tr.dist*0.095, moving:moved>0.08,
          frame:Math.floor(t*7), recoil:tr.kick/0.26, time:t,
          shield:0, showShadow, rim,
          rolling, rollAngle:p.rollA, rollProgress:progOverride??rollProg,
          charge:chargeFrac, leaping, leapAngle:tr.leapA, leapProgress:leapProg, recover:p.recover||0,
          reloading:p.reload>0, reloadProgress:reloadProg, piloting:!!p.piloting,
          cutHand:p.cutHand||'', swing:p.swing>0?1-p.swing/(knight?(p.cutHand==='excalibur'?.32:.30):p.cutHand==='spin'?.4:.24):0,
          dashing:!!p.dash, dashAngle:p.rollA, dashProgress:dashProg, controlling:!!p.puppet, summoning,
          guarding:knight&&p.guard>0, guardFull:knight&&(p.guardCharge||0)>=(KG?.heartCharge||2),
          bashing:knight&&p.bash>0, bashProgress:knight&&p.bash>0?Math.max(0,Math.min(0.999,1-p.bash/.35)):0,
          windup:knight&&p.cleave>0,
          resting:knight&&p.rest>0&&!(p.swing>0),
          restProgress:knight&&p.rest>0?1-p.rest/(KC?.rest||1.15):0,
          ringsHeld:p.tankId==='chakram'?(p.ammo??2):2, ringThrow:p.tankId==='chakram'&&p.swing>0?1-p.swing/.24:0,
          lastRing:p.lastRings===1, casting:p.tankId==='chakram'&&p.fan>0,
          castProgress:p.tankId==='chakram'&&p.fan>0?Math.max(0,Math.min(0.999,1-p.fan/.28)):0,
          scale:1, footX:ox, footY:16-lift+oy
        };
        window.HeroArt.drawHeroSprite(c, skinKey, heroOpts);
        // Kỹ Sư Drone active RC piloting: crisp pulsing cyan pixel radio-signal arcs above controller!
        if(p.piloting&&showShadow&&!this.reduced){
          c.save();
          const sy=Math.round(-29+oy);
          for(let w=0;w<2;w++){
            const ph=(t*2.4+w*0.5)%1;
            const r=4+Math.round(ph*9);
            c.globalAlpha=(1-ph)*0.88;
            c.fillStyle=ph<0.35?'#ffffff':'#5fd2ff';
            for(let k=-3;k<=3;k++){
              const ang=-Math.PI/2+k*0.24;
              c.fillRect(Math.round(ox+Math.cos(ang)*r)-1, sy+Math.round(Math.sin(ang)*r), 2, 2);
            }
          }
          c.restore();
        }
        // Attacker-only hit confirmation: tint the struck character's exact sprite silhouette vivid crimson red!
        if(tr.redHit>0&&showShadow){
          if(!this.tintBuf){
            this.tintBuf=document.createElement('canvas');
            this.tintBuf.width=72;this.tintBuf.height=72;
          }
          const tb=this.tintBuf, tc=tb.getContext('2d');
          tc.save();
          tc.clearRect(0,0,72,72);
          tc.imageSmoothingEnabled=false;
          window.HeroArt.drawHeroSprite(tc, skinKey, {...heroOpts, showShadow:false, rim:false, footX:36, footY:60});
          tc.globalCompositeOperation='source-atop';
          const redA=Math.min(0.78,(tr.redHit/0.40)*0.88);
          tc.fillStyle=`rgba(255, 34, 52, ${redA.toFixed(3)})`;
          tc.fillRect(0,0,72,72);
          tc.restore();
          c.drawImage(tb, Math.round(ox-36), Math.round(16-lift+oy-60));
        }
      }else{
        const heroScale=1.3;
        c.scale(heroScale,heroScale);
        window.HeroArt.drawHeroSprite(c, skinKey, {
          aimAngle:p.a, walk:tr.dist*0.22, moving:moved>0.08,
          frame:Math.floor(t*7), recoil:tr.kick/0.26, time:t,
          shield:0, showShadow
        });
      }
    };
    // Lăn Né: crisp curled-up somersault roll with two progressive trailing afterimages;
    // Ảnh Bộ & Rối Sư Q1/Q2 Joint Dash: spawns world-space fading phantoms + razor wind slipstream!
    if(rolling&&!this.reduced){
      const alpha=c.globalAlpha;
      if(p.dash){
        const gold=p.dash==='puppet1'||p.dash==='puppet2'||p.dash==='possess';
        tr.ghostTick=(tr.ghostTick||0)-dt;
        if(tr.ghostTick<=0){
          tr.ghostTick=0.017;
          this.ghosts.push({x:p.x,y:p.y,a:p.rollA,skin:p.tankId,ttl:.38,life:.38,seq:tr.dashSeq||0,gold,dp:dashProg,cutHand:p.cutHand||''});
          this.particles.push({x:p.x+(Math.random()-.5)*10,y:p.y-5+(Math.random()-.5)*8,
            vx:-Math.cos(p.rollA)*40+(Math.random()-.5)*22,vy:-Math.sin(p.rollA)*40-10,
            ttl:.18+Math.random()*.09,color:gold?(Math.random()<.35?'#fff0ac':Math.random()<.7?'#a855f7':'#e2c27a'):(Math.random()<.35?'#ffffff':Math.random()<.7?'#5cb6ff':'#1b356b'),size:2});
        }
        // Anime aerodynamic wind-sheath cone + razor speed lines slicing through the air!
        c.save();
        c.translate(0,-4);
        c.rotate(p.rollA);
        c.beginPath();
        c.moveTo(22,0);
        c.quadraticCurveTo(6,-18,-26,-16);
        c.lineTo(-16,-8);
        c.quadraticCurveTo(4,-10,14,0);
        c.quadraticCurveTo(4,10,-16,8);
        c.lineTo(-26,16);
        c.quadraticCurveTo(6,18,22,0);
        c.closePath();
        c.fillStyle=gold?'rgba(168,85,247,0.34)':'rgba(92,182,255,0.34)';c.fill();
        c.strokeStyle=gold?'rgba(255,240,172,0.88)':'rgba(191,230,255,0.85)';c.lineWidth=1.5;c.stroke();
        c.beginPath();
        c.moveTo(23,0);
        c.quadraticCurveTo(10,-13,-14,-13);
        c.moveTo(23,0);
        c.quadraticCurveTo(10,13,-14,13);
        c.strokeStyle=gold?'#fff6cc':'#ffffff';c.lineWidth=2;c.lineCap='round';c.stroke();
        const streaks=gold?[
          [-13,0,-46,'rgba(168,85,247,0.72)',1.5],
          [-6,6,-54,'rgba(255,240,172,0.85)',2],
          [0,-4,-62,'rgba(226,194,122,0.78)',2],
          [6,6,-54,'rgba(255,240,172,0.85)',2],
          [13,0,-46,'rgba(168,85,247,0.72)',1.5]
        ]:[
          [-13,0,-46,'rgba(92,182,255,0.65)',1.5],
          [-6,6,-54,'rgba(255,255,255,0.82)',2],
          [0,-4,-62,'rgba(128,255,226,0.72)',2],
          [6,6,-54,'rgba(255,255,255,0.82)',2],
          [13,0,-46,'rgba(92,182,255,0.65)',1.5]
        ];
        for(const [yOff,x0,x1,col,w] of streaks){
          c.strokeStyle=col;c.lineWidth=w;
          c.beginPath();c.moveTo(x0,yOff);c.lineTo(x1,yOff);c.stroke();
        }
        c.restore();
      }else{
        for(const [k,a,dp] of [[20,.22,-0.18],[10,.40,-0.09]]){
          c.save();
          c.translate(Math.round(-Math.cos(p.rollA)*k),Math.round(-Math.sin(p.rollA)*k));
          c.globalAlpha=alpha*a;
          drawHero(Math.max(0,rollProg+dp),false);
          c.restore();
        }
      }
    }
    if(rolling)c.globalAlpha*=.92;
    if(leaping){
      // Ground shadow stays on the ground and shrinks while the hero is high up.
      const k=Math.max(.35,1-lift/(SKY*1.5));
      c.fillStyle='rgba(11, 8, 20, 0.45)';
      c.fillRect(Math.round(-10*k),14,Math.round(20*k),4);
      if(isDrillAir){
        // Rối Sư Q3 Joint Sky-Leap & Spinning Marionette Drill Dive!
        if(air==='drillDown'){
          // Rối Sư plunges tightly right above/behind the Spinning Marionette Drill!
          drawHero(undefined,false,0,-22);
          if(window.HeroArt?.drawPuppetDrill){
            window.HeroArt.drawPuppetDrill(c,'roi-su',{time:t,footX:0,footY:18,lift});
          }
          if(!this.reduced){
            // Spinning golden-violet tornado vortex rings & high-speed vertical drill wind streaks!
            c.save();
            const tipY=18-lift;
            for(let r=0;r<3;r++){
              const ry=tipY-6-r*11, rw=8+r*7+Math.sin(t*28+r*2)*2.5;
              c.strokeStyle=r===0?'#fff0ac':r===1?'#a855f7':'rgba(226,194,122,0.75)';
              c.lineWidth=r===0?2.2:1.6;
              c.beginPath();c.ellipse(0,ry,rw,rw*.28,0,t*16+r*2,t*16+r*2+Math.PI*1.35);c.stroke();
            }
            for(const [sx,len,col] of [[-14,44,'rgba(168,85,247,0.72)'],[14,44,'rgba(168,85,247,0.72)'],[-7,54,'rgba(255,240,172,0.85)'],[7,54,'rgba(255,240,172,0.85)'],[0,58,'rgba(255,255,255,0.9)']]){
              c.strokeStyle=col;c.lineWidth=2;
              c.beginPath();c.moveTo(sx,tipY-2);c.lineTo(sx*1.15,tipY-len);c.stroke();
            }
            c.fillStyle='#ffffff';c.fillRect(-2,tipY-3,4,4);
            c.restore();
          }
        }else{
          // drillUp: Rối Sư & Marionette soaring skyward together wrapped in spiraling golden silk!
          drawHero(undefined,false,-6,-2);
          if(window.HeroArt?.drawPuppet){
            window.HeroArt.drawPuppet(c,'roi-su',{aimAngle:p.a,strike:true,footX:10,footY:16,lift:lift+4});
          }
          if(!this.reduced){
            c.save();
            c.strokeStyle='rgba(255,240,172,0.8)';c.lineWidth=1.5;
            c.beginPath();c.ellipse(2,10-lift,18,6,0,t*12,t*12+Math.PI*1.5);c.stroke();
            c.restore();
          }
        }
      }else{
        if(air==='up'&&!this.reduced){
          // Thiên Thương Giáng Takeoff Ascent: progressive vertical afterimages + upward wind-rush slipstream!
          const alpha=c.globalAlpha;
          for(const [dyOff,a] of [[30,.18],[19,.32],[9,.48]]){
            c.save();
            c.globalAlpha=alpha*a;
            drawHero(undefined,false,0,dyOff);
            c.restore();
          }
          c.save();
          const baseY=Math.round(18-lift);
          // Crisp vertical pixel wind-rush columns flanking Lao Thủ as he rockets skyward!
          const wFade=Math.max(0.25,1-phase*0.55);
          c.globalAlpha=wFade;
          for(const [sx,len,col,w] of [[-13,34,'#e4c99b',2],[13,34,'#e4c99b',2],[-6,46,'#ffffff',2],[6,46,'#d2463c',2],[0,52,'#ffffff',2]]){
            c.fillStyle=col;
            c.fillRect(sx-Math.floor(w/2),baseY-4,w,Math.round(len*(0.65+0.35*phase)));
          }
          // Expanding pixel air-ring trailing beneath his boots mid-climb
          const rr=Math.round(11+phase*11), ry=Math.round(4+phase*3);
          c.fillStyle='#ffffff';
          for(let k=0;k<10;k++){
            const th=(k/10)*Math.PI*2+t*8;
            c.fillRect(Math.round(Math.cos(th)*rr)-1,baseY+4+Math.round(Math.sin(th)*ry)-1,2,2);
          }
          c.restore();
        }else if(air==='hover'&&!this.reduced){
          // Sky Hover Poise: rotating pixel wind-eddy ring under his boots + pulsing crimson-gold spear charge glint!
          c.save();
          const hy=Math.round(16-lift);
          const pulse=0.72+0.28*Math.sin(t*12);
          c.globalAlpha=0.78*pulse;
          for(let k=0;k<12;k++){
            const th=(k/12)*Math.PI*2+t*7;
            const px=Math.round(Math.cos(th)*16), py=hy+Math.round(Math.sin(th)*5);
            c.fillStyle=k%3===0?'#ffffff':k%2?'#e4c99b':'#8ee2be';
            c.fillRect(px-1,py-1,2,2);
          }
          // Gleaming 4-point spearhead readiness glint floating near his poised javelin
          const gx=Math.round(Math.cos(tr.leapA||p.a)*10), gy=hy-18+Math.round(Math.sin(t*8)*2);
          const sp=3+Math.round(pulse*3);
          c.globalAlpha=0.92;
          c.fillStyle='#d2463c'; c.fillRect(gx-sp,gy,sp*2+1,1); c.fillRect(gx,gy-sp,1,sp*2+1);
          c.fillStyle='#ffffff'; c.fillRect(gx-1,gy-1,3,3);
          c.restore();
        }else if(air==='down'&&!this.reduced){
          // Meteor Spear Dive: diagonal forward-plunging afterimages + kinetic slipstream wind-cone!
          const vx=(p.leapX-p.x), vy=(p.leapY-p.y), dHor=Math.hypot(vx,vy);
          const dirX=dHor>2?(vx/dHor)*0.65:0, dirY=(dHor>2?(vy/dHor)*0.45:0)+0.85;
          const dLen=Math.hypot(dirX,dirY)||1, ux=dirX/dLen, uy=dirY/dLen, px_=-uy, py_=ux;
          const alpha=c.globalAlpha;
          for(const [dist,a] of [[34,.18],[22,.32],[11,.48]]){
            c.save();
            c.globalAlpha=alpha*a;
            drawHero(undefined,false,Math.round(-ux*dist),Math.round(-uy*dist));
            c.restore();
          }
          c.save();
          const tipX=Math.round(ux*10), tipY=Math.round(16-lift+uy*4);
          for(const [side,len,col,w] of [[-12,38,'rgba(255,255,255,0.68)',2],[12,38,'rgba(255,255,255,0.68)',2],[-5,46,'rgba(228,201,155,0.62)',2],[5,46,'rgba(210,70,60,0.65)',2],[0,52,'rgba(255,255,255,0.82)',2]]){
            c.strokeStyle=col; c.lineWidth=w; c.lineCap='square';
            c.beginPath();
            c.moveTo(tipX+px_*side*0.55-ux*6, tipY+py_*side*0.55-uy*6);
            c.lineTo(tipX+px_*side*1.25-ux*len, tipY+py_*side*1.25-uy*len);
            c.stroke();
          }
          c.fillStyle='#ffffff';
          c.fillRect(tipX-2,tipY-2,4,4);
          c.restore();
        }
        drawHero(undefined,false);
      }
    }else{
      const gA=knight&&p.guard>0?(Number.isFinite(p.guardA)?p.guardA:p.a):0;
      if(knight&&p.guard>0&&Math.sin(gA)<-0.10)this.drawKnightShield(p,tr,t);
      drawHero();
    }
    if(p.poisonTime>0&&!this.reduced){
      // Venomous emerald-violet rising bubbles on poisoned enemies!
      tr.poisonBubble=(tr.poisonBubble||0)-dt;
      if(tr.poisonBubble<=0){
        tr.poisonBubble=0.14;
        this.particles.push({x:p.x+(Math.random()-.5)*14,y:p.y-2+(Math.random()-.5)*10,
          vx:(Math.random()-.5)*14,vy:-22-Math.random()*18,ttl:.24+Math.random()*.1,
          color:Math.random()<.6?'#4ef27a':'#a855f7',size:2});
      }
    }
    if(p.tankId==='puppeteer'&&p.reload>0&&!p.puppet&&!leaping&&!this.reduced){
      // Subtle golden silk sparks while Rối Sư draws & threads 3 fresh knives!
      tr.craftTick=(tr.craftTick||0)-dt;
      if(tr.craftTick<=0){
        tr.craftTick=0.16;
        this.particles.push({x:p.x+(Math.random()-.5)*12,y:p.y-4+(Math.random()-.5)*6,
          vx:(Math.random()-.5)*18,vy:-16-Math.random()*14,ttl:.18+Math.random()*.08,
          color:reloadProg>0.45?'#fff0ac':'#e2c27a',size:2});
      }
    }
    if(p.tankId==='hunter'&&p.reload>0&&!leaping&&!this.reduced){
      // Grounded javelin-crafting particles while whittling wood -> fitting iron head -> tying crimson ribbon!
      tr.craftTick=(tr.craftTick||0)-dt;
      if(tr.craftTick<=0){
        tr.craftTick=reloadProg<0.40?0.13:reloadProg<0.75?0.16:0.19;
        const faceSign=Math.cos(p.a)<-0.15?-1:1;
        const hx=p.x+faceSign*8, hy=p.y-2;
        if(reloadProg<0.40){
          // Stage 1: Whittling wood shavings fluttering off the carved shaft
          for(let k=0;k<2;k++){
            this.particles.push({x:hx+(Math.random()-.5)*6,y:hy+(Math.random()-.5)*4,
              vx:faceSign*(18+Math.random()*28)+(Math.random()-.5)*18,vy:-22-Math.random()*22,
              ttl:.24+Math.random()*.12,color:k?'#e6c48f':'#c9a26b',size:2});
          }
        }else if(reloadProg<0.75){
          // Stage 2: Fitting & tightening the leaf iron spearhead (crisp tiny steel sparks!)
          for(let k=0;k<2;k++){
            const a=Math.random()*6.28, sp=32+Math.random()*42;
            this.particles.push({x:hx+faceSign*4,y:hy-2,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-10,
              ttl:.12+Math.random()*.08,color:k?'#ffffff':'#f0c070',size:2});
          }
        }else{
          // Stage 3: Tying the crimson cloth ribbon tight around the spear neck!
          this.particles.push({x:hx+faceSign*3,y:hy-1,vx:faceSign*(14+Math.random()*18),vy:-16-Math.random()*14,
            ttl:.18+Math.random()*.08,color:'#d2463c',size:2});
        }
      }
    }
    if(p.tankId==='engineer'&&p.piloting&&!this.reduced){
      // Pulsing cyan telemetry signal arcs above Kỹ Sư Drone while piloting her RC drone!
      c.save();
      for(let k=0;k<2;k++){
        const ph=(t*2.6+k*0.5)%1;
        c.strokeStyle=k?'#c9f7ff':'#5fd2ff';
        c.globalAlpha=(1-ph)*0.85;
        c.lineWidth=1.5;
        c.beginPath();
        c.arc(0,-27-ph*7,4+ph*7,-Math.PI*0.78,-Math.PI*0.22);
        c.stroke();
      }
      c.restore();
    }else if(p.tankId==='engineer'&&p.reload>0&&!this.reduced){
      // Crisp cyan electric plasma-core reload sparks around her gauntlet!
      tr.elecTick=(tr.elecTick||0)-dt;
      if(tr.elecTick<=0){
        tr.elecTick=0.14;
        const faceSign=Math.cos(p.a)<-0.15?-1:1;
        for(let k=0;k<2;k++){
          const a=Math.random()*6.28, sp=24+Math.random()*36;
          this.particles.push({x:p.x+faceSign*5+(Math.random()-.5)*4,y:p.y-2+(Math.random()-.5)*4,
            vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-8,ttl:.13+Math.random()*.08,
            color:k?'#ffffff':'#5fd2ff',size:2});
        }
      }
    }
    if(chargeFrac>0.05&&!leaping&&!p.puppet&&!this.reduced){
      // Kinetic wind-draw tension while holding attack (gold-white for Rối Sư's 3-knife charge, steppe wind for Lao Thủ).
      const full=chargeFrac>=1;
      const ux=Math.cos(p.a), uy=Math.sin(p.a), px_=-uy, py_=ux;
      const cycle=(t*5.5)%1;
      c.fillStyle=full?'rgba(255,255,255,0.9)':p.tankId==='puppeteer'?'rgba(226,194,122,0.82)':'rgba(228,201,155,0.68)';
      for(const side of [-1,1]){
        const dist=22-cycle*11;
        const sx=Math.round(-ux*dist+px_*side*(6+4*(1-chargeFrac)));
        const sy=Math.round(-4-uy*dist+py_*side*(5+3*(1-chargeFrac)));
        c.fillRect(sx,sy,full?3:2,2);
      }
    }
    // While her Q drone is out, the shoulder drone is the one flying, so it is not drawn here.
    if(p.tankId==='engineer'&&window.HeroArt.drawCompanion&&!this.s?.missiles?.some(m=>m.drone&&m.owner===i)){
      // Her drone drifts to the side away from the aim instead of jumping across.
      const want=Math.cos(p.a)>=0?-1:1;
      tr.droneSide=tr.droneSide===undefined?want:tr.droneSide+(want-tr.droneSide)*Math.min(1,dt*7);
      window.HeroArt.drawCompanion(c,0,16-lift,{aimAngle:p.a,time:t,side:tr.droneSide});
    }
    if(knight)this.knightFx(p,tr,t,dt);
    if(tr.slash>0){
      // Bold tapered pixel-art melee cleave (crimson-gold dagger cleave for Rối Sư, steel-crimson spear cleave for Lao Thủ)!
      const dur=.25, k=tr.slash/dur, prog=1-k;
      const cut=window.Engine?.WEAPONS?.[p.tankId]?.slash;
      const baseR=15+(cut?.reach||44)*.84;
      const dir=tr.slashDir||1, centerA=Number.isFinite(tr.slashA)?tr.slashA:p.a;
      const halfArc=(cut?.arc||1.1)*1.08;
      const headT=Math.min(1,prog*2.15), tailT=Math.max(0,(prog-0.22)/0.78);
      const a0=centerA+dir*(-halfArc+tailT*halfArc*2);
      const a1=centerA+dir*(-halfArc+headT*halfArc*2);
      const segs=12;
      const drawCrescent=(rOut,maxThick,fillCol,strokeCol)=>{
        c.beginPath();
        for(let s=0;s<=segs;s++){
          const f=s/segs, a=a0+(a1-a0)*f;
          const r=rOut+Math.sin(f*Math.PI)*2;
          const px=Math.cos(a)*r, py=4+Math.sin(a)*r;
          if(s===0)c.moveTo(px,py); else c.lineTo(px,py);
        }
        for(let s=segs;s>=0;s--){
          const f=s/segs, a=a0+(a1-a0)*f;
          const thick=maxThick*Math.sin(f*Math.PI)*(0.45+0.55*f);
          const r=Math.max(8,rOut-thick);
          c.lineTo(Math.cos(a)*r, 4+Math.sin(a)*r);
        }
        c.closePath();
        c.fillStyle=fillCol; c.fill();
        if(strokeCol){c.strokeStyle=strokeCol;c.lineWidth=1.5;c.stroke();}
      };
      const isPup=p.tankId==='puppeteer';
      c.save();
      c.globalAlpha*=Math.min(1,k*2.1);
      drawCrescent(baseR, 14*Math.min(1,k*1.5), isPup?'#e2c27a':'#cfd8e3', '#14101d');
      drawCrescent(baseR+1, 7*Math.min(1,k*1.5), '#ffffff', null);
      drawCrescent(baseR-10, 5*Math.min(1,k*1.4), isPup?'#b82848':'#d2463c', null);
      if(k>0.35){
        const tx=Math.round(Math.cos(a1)*baseR), ty=Math.round(4+Math.sin(a1)*baseR);
        c.fillStyle='#ffffff';
        c.fillRect(tx-4,ty-1,9,2);
        c.fillRect(tx-1,ty-4,2,9);
      }
      c.restore();
      tr.slash=Math.max(0,tr.slash-dt);
    }
    if(tr.dSlash>0){
      // Rối Sư: unmistakable gothic royal-violet / neon-amethyst dagger slash + razor puppet-wire arc (distinct from Lao Thủ!)
      const dur=.21, k=tr.dSlash/dur, prog=1-k;
      const cutSpec=window.Engine?.WEAPONS?.puppeteer?.slash;
      const reach=RADIUS_PX+(cutSpec?.reach||26);
      const half=(cutSpec?.arc||1.05)*0.94, dir=tr.dSlashDir||1, mid=tr.dSlashA??p.a;
      const headT=Math.min(1,prog*2.6), tailT=Math.max(0,(prog-.16)/.84);
      const a0=mid+dir*(-half+tailT*half*2), a1=mid+dir*(-half+headT*half*2);
      const drawDaggerArc=(rOut,maxW,fillCol,strokeCol)=>{
        c.beginPath();
        for(let s=0;s<=12;s++){
          const f=s/12, a=a0+(a1-a0)*f, r=rOut+Math.sin(f*Math.PI)*2;
          const px=Math.cos(a)*r, py=1+Math.sin(a)*r*.82;
          if(s===0)c.moveTo(px,py); else c.lineTo(px,py);
        }
        for(let s=12;s>=0;s--){
          const f=s/12, a=a0+(a1-a0)*f;
          const r=Math.max(10,rOut-maxW*Math.sin(f*Math.PI)*(.35+.65*f));
          c.lineTo(Math.cos(a)*r, 1+Math.sin(a)*r*.82);
        }
        c.closePath();
        c.fillStyle=fillCol; c.fill();
        if(strokeCol){c.strokeStyle=strokeCol;c.lineWidth=1.5;c.stroke();}
      };
      c.save();
      c.globalAlpha*=Math.min(1,k*2.3);
      const fw=Math.min(1,k*1.6);
      // 3-tone gothic violet-amethyst-lavender crescent (0% warm red/tan!)
      drawDaggerArc(reach-3,12*fw,'#4c1d95','#14101d');
      drawDaggerArc(reach-1,7*fw,'#c084fc',null);
      drawDaggerArc(reach,2.8*fw,'#f5e8ff',null);
      // Signature inner razor puppet-wire thread slicing cleanly inside the curve
      c.strokeStyle='rgba(255,240,172,0.88)';c.lineWidth=1.2;
      c.beginPath();
      for(let s=0;s<=10;s++){
        const f=s/10, a=a0+(a1-a0)*f, r=reach-9-Math.sin(f*Math.PI)*3;
        const px=Math.cos(a)*r, py=1+Math.sin(a)*r*.82;
        if(s===0)c.moveTo(px,py); else c.lineTo(px,py);
      }
      c.stroke();
      if(k>0.26){
        const tx=Math.round(Math.cos(a1)*reach), ty=Math.round(1+Math.sin(a1)*reach*.82);
        c.fillStyle='#ffffff';
        c.fillRect(tx-4,ty-1,9,2);c.fillRect(tx-1,ty-4,2,9);
        c.fillStyle='#e879f9';
        c.fillRect(tx-2,ty-2,1,1);c.fillRect(tx+2,ty+2,1,1);
        c.fillRect(tx+2,ty-2,1,1);c.fillRect(tx-2,ty+2,1,1);
      }
      c.restore();
      tr.dSlash=Math.max(0,tr.dSlash-dt);
    }
    if(tr.cut>0||tr.spin>0){
      // Song Kiếm: bold ink-rimmed azure/white sword cleave for Liên Trảm hits 1-2;
      // cinematic double-helix twin-blade cyclone (2 opposing crescent ribbons synced with outstretched blades) for hit 3!
      const M=window.Engine?.MELEE?.[p.tankId];
      const spin=tr.spin>0, dur=spin?.38:.25, k=(spin?tr.spin:tr.cut)/dur, prog=1-k;
      const reach=RADIUS_PX+(spin?(M?.spin?.reach||54):(M?.reach||46));
      const dir=tr.cutDir||1, mid=Number.isFinite(tr.cutA)?tr.cutA:p.a;
      const drawBladeRibbon=(aStart,aEnd,rOut,maxThick,fillCol,strokeCol,segs=14)=>{
        c.beginPath();
        for(let s=0;s<=segs;s++){
          const f=s/segs, a=aStart+(aEnd-aStart)*f;
          const r=rOut+Math.sin(f*Math.PI)*2;
          const px=Math.cos(a)*r, py=2+Math.sin(a)*r*.84;
          if(s===0)c.moveTo(px,py); else c.lineTo(px,py);
        }
        for(let s=segs;s>=0;s--){
          const f=s/segs, a=aStart+(aEnd-aStart)*f;
          const taper=Math.sin(f*Math.PI)*(0.35+0.65*f);
          const r=Math.max(10,rOut-maxThick*taper);
          c.lineTo(Math.cos(a)*r,2+Math.sin(a)*r*.84);
        }
        c.closePath();
        c.fillStyle=fillCol;c.fill();
        if(strokeCol){c.strokeStyle=strokeCol;c.lineWidth=1.5;c.stroke();}
      };
      c.save();
      c.globalAlpha*=Math.min(1,k*2.15);
      if(spin){
        // Subtle inner wind-vortex ring showing 360° parry radius cleanly
        c.save();
        c.strokeStyle='rgba(92,182,255,0.28)';
        c.lineWidth=2;
        c.beginPath();c.ellipse(0,2,reach-18,(reach-18)*.84,0,0,Math.PI*2);c.stroke();
        c.restore();
        // TWO opposing tapered crescent blade ribbons 180° apart sweeping clockwise with her two outstretched blades!
        const sweepA=mid+prog*Math.PI*2.1;
        const arcLen=Math.PI*(0.74+0.26*Math.sin(prog*Math.PI))*Math.min(1,k*1.85);
        const fadeW=Math.min(1,k*1.55);
        for(const off of [0,Math.PI]){
          const headA=sweepA+off, tailA=headA-arcLen;
          drawBladeRibbon(tailA,headA,reach-1,14*fadeW,'#164785','#14101d',16);
          drawBladeRibbon(tailA,headA,reach,8.5*fadeW,'#5cb6ff',null,16);
          drawBladeRibbon(tailA,headA,reach+1,3.5*fadeW,'#ffffff',null,16);
          if(k>0.2){
            const tx=Math.round(Math.cos(headA)*reach), ty=Math.round(2+Math.sin(headA)*reach*.84);
            c.fillStyle='#ffffff';
            c.fillRect(tx-4,ty-1,9,2);
            c.fillRect(tx-1,ty-4,2,9);
          }
        }
      }else{
        const half=(M?.arc||1.05)*1.12;
        const headT=Math.min(1,prog*2.35), tailT=Math.max(0,(prog-.18)/.82);
        const a0=mid+dir*(-half+tailT*half*2), a1=mid+dir*(-half+headT*half*2);
        const fadeW=Math.min(1,k*1.55);
        // 1) Bold ink-outlined deep cobalt cleave
        drawBladeRibbon(a0,a1,reach-1,17*fadeW,'#164785','#14101d',14);
        // 2) Vibrant azure blade core
        drawBladeRibbon(a0,a1,reach,11*fadeW,'#5cb6ff',null,14);
        // 3) Razor-sharp white leading edge
        drawBladeRibbon(a0,a1,reach+1,5*fadeW,'#ffffff',null,14);
        // 4) Companion inner twin-blade streak
        drawBladeRibbon(a0,a1,reach-13,3.5*fadeW,'#bfe6ff',null,12);
        // 5) Crisp 4-point star glint at the leading blade tip!
        if(k>0.28){
          const tx=Math.round(Math.cos(a1)*reach), ty=Math.round(2+Math.sin(a1)*reach*.84);
          c.fillStyle='#ffffff';
          c.fillRect(tx-5,ty-1,11,2);
          c.fillRect(tx-1,ty-5,2,11);
        }
      }
      c.restore();
      if(spin)tr.spin=Math.max(0,tr.spin-dt);else tr.cut=Math.max(0,tr.cut-dt);
    }
    c.restore();

    const maxHp=p.maxHp||1;
    const hp=p.hp??(p.alive?maxHp:0);
    const heartsY=(p.y<54?32:-35)-lift;  // health rides up with a jumping Lao Thủ
    // Armor bar (steel blue) stacked on the health bar (green, then yellow, then red).
    if(p.alive&&this.hearts){
      // Heart mode: one pixel heart per life, empty ones dark.
      const n=Math.max(1,Math.min(9,maxHp)),gap=9,x0=-Math.round((n*gap-2)/2);
      for(let k=0;k<n;k++)this.drawHeart(x0+k*gap,heartsY-2,k<hp);
      const gun=window.Engine?.WEAPONS?.[p.tankId];
      const strip=(frac,color)=>{
        const w=n*gap-2,fill=Math.round(w*Math.max(0,Math.min(1,frac)));
        c.fillStyle=ink;c.fillRect(x0-1,heartsY+6,w+2,4);
        c.fillStyle='#3a3457';c.fillRect(x0,heartsY+7,w,2);
        c.fillStyle=color;c.fillRect(x0,heartsY+7,fill,2);
      };
      if(p.reload>0&&gun)strip(1-p.reload/gun.reload,javelinGun?'#f0c070':p.tankId==='engineer'?'#5fd2ff':'#f4f1ff');
      else if(chargeFrac>0)strip(chargeFrac,chargeFrac>=1&&Math.floor(t*12)%2?'#ffffff':'#ffcf40');
    }else if(p.alive){
      const bw=34,bx=-bw/2,maxArmor=p.maxArmor||0;
      const bar=(y,h,frac,color)=>{
        c.fillStyle=ink;c.fillRect(bx-1,y-1,bw+2,h+2);
        c.fillStyle='#3a3457';c.fillRect(bx,y,bw,h);
        const w=Math.round(bw*Math.max(0,Math.min(1,frac)));
        if(w>0){c.fillStyle=color;c.fillRect(bx,y,w,h)}
      };
      // Out of combat the armor bar blinks brighter while it refills.
      const regenBlink=p.regen&&Math.floor(performance.now()/400)%2===0;
      if(maxArmor>0)bar(heartsY-5,3,(p.armor||0)/maxArmor,regenBlink?'#e4f6ff':'#8fd3ff');
      const f=hp/maxHp;
      bar(heartsY,4,f,f>.5?'#5fd35a':f>.25?'#ffcf40':'#ff5a4f');
      // Magazine swap / javelin crafting / plasma core reload in progress under the health bar.
      const gun=window.Engine?.WEAPONS?.[p.tankId];
      if(p.reload>0&&gun)bar(heartsY+7,2,1-p.reload/gun.reload,javelinGun?'#f0c070':p.tankId==='engineer'?'#5fd2ff':'#f4f1ff');
      // Lao Thủ charging: a gold bar fills, blinking white once the charge is full.
      else if(chargeFrac>0)bar(heartsY+7,2,chargeFrac,chargeFrac>=1&&Math.floor(t*12)%2?'#ffffff':'#ffcf40');
    }

    const labelY=p.y<54?48:(maxHp>1?-48:-38);
    if(teamColor&&!focus&&!countdown){
      c.font='900 10px VN, sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle=ink;
      c.strokeText(p.name,0,labelY+2,96);c.fillStyle=teamColor;c.fillText(p.name,0,labelY+2,96);
    }
    if(countdown){
      c.font='900 12px VN, sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle=ink;
      const label=focus?'BẠN':p.name;
      c.strokeText(label,0,labelY,118);c.fillStyle=teamColor||light;c.fillText(label,0,labelY,118);
    }
    if(p.hidden&&!countdown){
      c.font='900 9px VN, sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle=ink;
      c.strokeText('ĐANG NẤP',0,30);c.fillStyle='#8fe28a';c.fillText('ĐANG NẤP',0,30);
    }
    if(focus&&!countdown){
      const ay=Math.round((maxHp>1?-47:-36)+Math.sin(t*5)*1.5)-lift;
      c.fillStyle=ink;c.fillRect(-5,ay-1,10,4);c.fillRect(-3,ay+3,6,3);
      c.fillStyle='#e8f4ff';c.fillRect(-4,ay,8,2);c.fillRect(-2,ay+2,4,2);
    }
    c.restore();
  }

  // Realistic pixel-art metallic gun bullet (pointed brass/copper slug rotated along velocity + subtle speed streak)
  drawHeart(x,y,full){
    const c=this.ctx;
    c.fillStyle='#14101d';
    HEART_PX.forEach((row,j)=>{for(let i=0;i<7;i++)if(row[i]==='#')c.fillRect(x+i-1,y+j-1,3,3);});
    HEART_PX.forEach((row,j)=>{for(let i=0;i<7;i++)if(row[i]==='#'){
      c.fillStyle=full?(j===1&&(i===1||i===2)?'#ffc2cc':'#ff4d6a'):'#3a3457';c.fillRect(x+i,y+j,1,1);
    }});
  }

  // Lao Thủ's javelin sprite (pointing east in the sheet): col 0 plain, 1 full charge, 2 stuck in a wall.
  // Chiến Binh Vòng Đao: thrown chakrams (spinning sprite, a faint arc trail, a ground shadow)
  // and the three circling her during Vòng Đao Hộ Thân.
  drawRingSprite(x,y,spin,alpha=1,rim=''){
    const ss=window.SpriteSheets, spec=ss?.manifest?.characters?.['vong-dao']?.ring;
    const c=this.ctx;
    c.save();c.globalAlpha*=alpha;c.imageSmoothingEnabled=false;
    const X=Math.round(x),Y=Math.round(y);
    c.fillStyle='rgba(11,8,20,.35)';c.fillRect(X-5,Y+6,10,2);
    if(rim){c.fillStyle=rim;c.globalAlpha*=.55;c.beginPath();c.arc(X,Y,7.5,0,Math.PI*2);c.fill();c.globalAlpha/= .55;}
    if(spec&&ss.ready(spec.file)){
      const col=Math.floor(((spin%(Math.PI/2))+Math.PI/2)%(Math.PI/2)/(Math.PI/8))&3;
      c.drawImage(ss.images[spec.file],col*spec.cellW,0,spec.cellW,spec.cellH,X-spec.anchor[0],Y-spec.anchor[1],spec.cellW,spec.cellH);
    }else{
      c.strokeStyle='#c77d3a';c.lineWidth=2;c.beginPath();c.arc(X,Y,4,0,Math.PI*2);c.stroke();
    }
    c.restore();
  }
  drawRings(s,t,inView){
    const c=this.ctx, O=window.Engine?.ORBIT;
    for(const r of s.rings||[]){
      if(!inView(r.x,r.y,30))continue;
      const rim=r.owner===this.me?(MY_SHOT_RIM.chakram):'';
      if(!this.reduced&&Number.isFinite(r.vx)){
        // a short bronze swoosh behind it
        const sp=Math.hypot(r.vx,r.vy)||1, ux=r.vx/sp, uy=r.vy/sp;
        c.save();c.strokeStyle=r.extra?'rgba(255,226,184,.45)':'rgba(240,180,110,.4)';c.lineWidth=3;
        c.beginPath();c.moveTo(r.x-ux*4,r.y-uy*4);c.lineTo(r.x-ux*16,r.y-uy*16);c.stroke();c.restore();
      }
      this.drawRingSprite(r.x,r.y,r.spin||0,1,rim);
    }
    if(!O)return;
    s.players.forEach((p,i)=>{
      if(!p.alive||!(p.orbit>0)||!inView(p.x,p.y,60))return;
      const a0=p.orbitA||0;
      if(!this.reduced){
        c.save();c.strokeStyle='rgba(240,180,110,.22)';c.lineWidth=2;c.setLineDash([4,6]);
        c.beginPath();c.arc(p.x,p.y,O.radius,0,Math.PI*2);c.stroke();c.restore();
      }
      for(let k=0;k<O.count;k++){
        const a=a0+k*Math.PI*2/O.count;
        this.drawRingSprite(p.x+Math.cos(a)*O.radius,p.y+Math.sin(a)*O.radius,a*3,1,i===this.me?MY_SHOT_RIM.chakram:'');
      }
    });
  }

  drawJavelin(x,y,a,col,alpha=1,rim=''){
    const ss=window.SpriteSheets, spec=ss?.manifest?.characters?.['lao-thu']?.javelin;
    const c=this.ctx;
    c.save();c.translate(Math.round(x),Math.round(y));c.rotate(a);c.globalAlpha*=alpha;c.imageSmoothingEnabled=false;
    if(rim){  // your own javelin in flight: a light band behind the shaft reads as a rim
      const w=spec?.cellW||24;
      c.fillStyle=rim;c.fillRect(-w/2,-2,w,4);c.fillRect(-w/2+1,-3,w-2,6);
    }
    if(spec&&ss.ready(spec.file)){
      // A stuck javelin has its tip in the wall: the sprite's front end sits on the hit point.
      const dx=col===2?-spec.cellW+2:-spec.cellW/2;
      c.drawImage(ss.images[spec.file],col*spec.cellW,0,spec.cellW,spec.cellH,dx,-spec.cellH/2,spec.cellW,spec.cellH);
    }else{
      c.fillStyle='#14101d';c.fillRect(-13,-2,24,4);
      c.fillStyle='#8a5a34';c.fillRect(-12,-1,16,2);c.fillStyle='#cfd8e3';c.fillRect(4,-1,6,2);
    }
    c.restore();
  }

  // Rối Sư's knife: a slim blade with a short glint behind it; the puppet's copies trail brass.
  drawKnife(b){
    const ss=window.SpriteSheets, spec=ss?.manifest?.characters?.['roi-su']?.knife;
    const c=this.ctx, a=Math.atan2(b.vy,b.vx), rim=this.myShotRim(b);
    c.save();
    if(b.life&&b.life-b.age<.2)c.globalAlpha=Math.max(.2,(b.life-b.age)/.2);
    c.translate(Math.round(b.x),Math.round(b.y));c.rotate(a);c.imageSmoothingEnabled=false;
    if(!this.reduced){
      c.fillStyle=b.puppet?'rgba(226,194,122,0.45)':'rgba(255,255,255,0.25)';
      c.fillRect(-15,-1,9,b.puppet?1:2);
    }
    if(rim){c.fillStyle=rim;c.fillRect(-6,-2,12,3);}
    if(b.puppet)c.globalAlpha*=.82;
    if(spec&&ss.ready(spec.file)){
      c.drawImage(ss.images[spec.file],0,0,spec.cellW,spec.cellH,-spec.anchor[0],-spec.anchor[1],spec.cellW,spec.cellH);
    }else{
      c.fillStyle='#14101d';c.fillRect(-6,-1,12,3);c.fillStyle='#d3d9e7';c.fillRect(-2,0,7,1);
    }
    c.restore();
  }

  // Lên Dây: Rối Sư's gothic marionette controlled via curved golden mystic threads from his
  // raised controller hands -> floating wooden-gold cross-bar -> crown ring & articulated wrists!
  drawPuppet(p,i,t){
    const m=p.puppet, P=window.Engine?.PUPPET;
    if(!m||!P||!window.HeroArt?.drawPuppet)return;
    if(p.air==='drillUp'||p.air==='drillDown')return;
    this.puppetPos[i]={x:m.x,y:m.y};
    const c=this.ctx;
    const rise=m.rise>0?Math.max(0,1-m.rise/P.cast):1;
    const fade=Math.max(0,Math.min(1,m.time/.4));
    const lift=Math.round((7+Math.sin(t*3.6+i)*2)*rise);
    const fy=m.y+16;
    const poisonCharging=p.charge>=(P.needleTap||.16)*.85&&!(m.rise>0);
    const activePull=m.strike>0||m.lunge>0||m.spit>0||poisonCharging;
    c.save();
    // 1) Floor shadow & golden summoning rune ring
    c.fillStyle='rgba(11,8,20,0.42)';
    c.beginPath();c.ellipse(m.x,fy-1,13,4.5,0,0,Math.PI*2);c.fill();
    c.globalAlpha=(.25+.75*rise)*fade;
    if(!this.reduced){
      if(m.rise>0){
        // Expanding arcane golden rune ring as the marionette rises
        const rr=12+10*rise;
        c.strokeStyle='rgba(255,240,172,0.85)';c.lineWidth=1.5;
        c.beginPath();c.ellipse(m.x,fy-1,rr,rr*.38,0,0,Math.PI*2);c.stroke();
        c.strokeStyle='rgba(226,194,122,0.5)';c.setLineDash([4,4]);c.lineDashOffset=-t*26;
        c.beginPath();c.ellipse(m.x,fy-1,rr+4,(rr+4)*.38,0,0,Math.PI*2);c.stroke();
        c.setLineDash([]);
      }else{
        c.strokeStyle=activePull?'rgba(255,240,172,0.42)':'rgba(226,194,122,0.22)';c.lineWidth=1.2;
        c.beginPath();c.ellipse(m.x,fy-1,15,5.2,0,0,Math.PI*2);c.stroke();
      }
    }
    // 2) Compute direction-accurate raised controller hands on Rối Sư + floating cross-bar above puppet
    const a=m.a, fX=Math.cos(p.a), fY=Math.sin(p.a), rX=-fY, rY=fX;
    const ctrlX=p.x+fX*10, ctrlY=p.y-6+fY*3;
    const hands=[{x:ctrlX-rX*5,y:ctrlY-rY*2.5},{x:ctrlX+rX*5,y:ctrlY+rY*2.5}];
    const tilt=Math.sin(t*4.2+i)*0.12+(m.strike>0?0.24:0);
    const barX=Math.round(m.x), barY=Math.round(fy-lift-53+(1-rise)*10);
    const barCos=Math.cos(tilt), barSin=Math.sin(tilt);
    const barL={x:barX-barCos*11,y:barY-barSin*11}, barR={x:barX+barCos*11,y:barY+barSin*11};
    const barF={x:barX-barSin*4,y:barY+barCos*4}, barB={x:barX+barSin*4,y:barY-barCos*4};
    const side=Math.abs(Math.sin(a)), fwd=Math.cos(a)*5;
    const crown={x:m.x,y:fy-lift-41+(1-rise)*10};
    const wrists=[
      {x:m.x+fwd-10*side-(1-side)*2,y:fy-lift-17+(1-rise)*10},
      {x:m.x+fwd+10*side+(1-side)*3,y:fy-lift-17+(1-rise)*10}
    ];
    // 3) Graceful curved golden mystic threads from Rối Sư's raised hands -> floating marionette cross-bar!
    const sag=activePull?2.5:9+Math.sin(t*5+i)*2;
    const drawCurve=(p0,p1,col,w)=>{
      const mx=(p0.x+p1.x)*.5, my=(p0.y+p1.y)*.5+sag;
      c.strokeStyle=col;c.lineWidth=w;
      c.beginPath();c.moveTo(p0.x,p0.y);c.quadraticCurveTo(mx,my,p1.x,p1.y);c.stroke();
      return {mx,my};
    };
    const threadCol=poisonCharging?'rgba(78,242,122,0.82)':activePull?'rgba(255,240,172,0.88)':'rgba(226,194,122,0.58)';
    drawCurve(hands[0],barL,threadCol,activePull?1.4:1);
    drawCurve(hands[1],barR,threadCol,activePull?1.4:1);
    // 4) Taut vertical golden suspension threads from cross-bar -> crown ring & wrists
    c.strokeStyle=poisonCharging?'rgba(168,255,190,0.9)':activePull?'rgba(255,244,196,0.92)':'rgba(226,194,122,0.72)';c.lineWidth=1;
    c.beginPath();
    c.moveTo(barX,barY);c.lineTo(crown.x,crown.y);
    c.moveTo(barL.x,barL.y);c.lineTo(wrists[0].x,wrists[0].y);
    c.moveTo(barR.x,barR.y);c.lineTo(wrists[1].x,wrists[1].y);
    c.stroke();
    // 5) Draw the redesigned gothic porcelain-and-mahogany marionette sprite
    window.HeroArt.drawPuppet(c,'roi-su',{aimAngle:a,strike:m.strike>0,footX:m.x,footY:fy,lift:lift+Math.round((1-rise)*-10)});
    // 5b) Giant Poison Needle Charge Swirl at Marionette's mouth while holding fire!
    if(poisonCharging&&!this.reduced){
      const pk=Math.min(1,p.charge/(P.needleTime||.50));
      const mx=Math.round(m.x+Math.cos(a)*9), my=Math.round(fy-lift-24+Math.sin(a)*4);
      c.save();
      c.fillStyle='rgba(168,85,247,0.52)';
      c.beginPath();c.arc(mx,my,5+pk*7,0,Math.PI*2);c.fill();
      c.fillStyle=pk>=1?'#ffffff':'#4ef27a';
      c.beginPath();c.arc(mx,my,2.5+pk*3.5,0,Math.PI*2);c.fill();
      c.strokeStyle='#4ef27a';c.lineWidth=1.5;
      c.beginPath();c.arc(mx,my,6+pk*8,t*10,t*10+Math.PI*1.35);c.stroke();
      c.strokeStyle='#c084fc';c.lineWidth=1.2;
      c.beginPath();c.arc(mx,my,4+pk*5,-t*12,-t*12+Math.PI);c.stroke();
      c.restore();
    }
    // 5c) Marionette Long-Range Gothic Silk-Blade Wave (nhích sát chủ vung sóng chém chỉ rối thật xa, không còn tay gỗ kéo dài kì cục!)
    const tr=this.tracks[i];
    if(tr&&tr.pSlash>0){
      const dur=.28, k=tr.pSlash/dur, prog=1-k;
      const reach=RADIUS_PX+(P.slashReach||92);
      const half=(P.slashArc||0.92)*1.02, dir=tr.pSlashDir||1, mid=tr.pSlashA??a;
      const headT=Math.min(1,prog*2.4), tailT=Math.max(0,(prog-.16)/.84);
      const a0=mid+dir*(-half+tailT*half*2), a1=mid+dir*(-half+headT*half*2);
      // Sweeping outward wave radius so the slash surges dramatically from the Marionette's hands out to 92px!
      const waveR=Math.round(reach*(0.52+0.48*Math.min(1,prog*2.2)));
      const drawArc=(rOut,maxW,fillCol,strokeCol)=>{
        c.beginPath();
        for(let s=0;s<=16;s++){const f=s/16,ang=a0+(a1-a0)*f,r=rOut+Math.sin(f*Math.PI)*4;const px=m.x+Math.cos(ang)*r,py=m.y-4+Math.sin(ang)*r*.84;if(s===0)c.moveTo(px,py);else c.lineTo(px,py);}
        for(let s=16;s>=0;s--){const f=s/16,ang=a0+(a1-a0)*f,r=Math.max(16,rOut-maxW*Math.sin(f*Math.PI)*(.35+.65*f));c.lineTo(m.x+Math.cos(ang)*r,m.y-4+Math.sin(ang)*r*.84);}
        c.closePath();c.fillStyle=fillCol;c.fill();
        if(strokeCol){c.strokeStyle=strokeCol;c.lineWidth=1.6;c.stroke();}
      };
      c.save();
      c.globalAlpha=Math.min(1,k*2.2);
      // 3 crisp glowing golden-amethyst razor-silk slash streaks snapping outward from the Marionette's hands!
      const handX=m.x+Math.cos(mid)*10, handY=fy-lift-19+Math.sin(mid)*5;
      for(const [off,col,w] of [[-0.22,'rgba(192,132,252,0.72)',1.4],[0,'rgba(255,240,172,0.88)',1.8],[0.22,'rgba(192,132,252,0.72)',1.4]]){
        const sa=mid+off+dir*(prog-0.45)*0.55;
        const ex=m.x+Math.cos(sa)*(waveR-4), ey=m.y-4+Math.sin(sa)*(waveR-4)*.84;
        c.strokeStyle=col;c.lineWidth=w;
        c.beginPath();c.moveTo(handX,handY);c.lineTo(ex,ey);c.stroke();
      }
      const fw=Math.min(1,k*1.55);
      // Triple-layer gothic royal-violet -> neon-amethyst -> pale-gold razor wave!
      drawArc(waveR-3,20*fw,'#581c87','#14101d');
      drawArc(waveR-1,12*fw,'#c084fc',null);
      drawArc(waveR+1,4.8*fw,'#fff6cc',null);
      if(k>0.26){
        const tx=Math.round(m.x+Math.cos(a1)*waveR), ty=Math.round(m.y-4+Math.sin(a1)*waveR*.84);
        c.fillStyle='#ffffff';c.fillRect(tx-6,ty-1,13,2);c.fillRect(tx-1,ty-6,2,13);
        c.fillStyle='#c084fc';c.fillRect(tx-3,ty-3,2,2);c.fillRect(tx+2,ty+2,2,2);
      }
      c.restore();
      tr.pSlash=Math.max(0,tr.pSlash-(this.lastDt||1/60));
    }
    // 6) Crisp pixel-art floating mahogany-and-gold marionette cross-bar hovering above its crown!
    c.save();
    c.lineCap='square';
    // Dark 1px ink outline behind both beams
    c.strokeStyle='#14101d';c.lineWidth=4;
    c.beginPath();c.moveTo(barL.x,barL.y);c.lineTo(barR.x,barR.y);c.moveTo(barB.x,barB.y);c.lineTo(barF.x,barF.y);c.stroke();
    // Warm mahogany wooden cross-bar
    c.strokeStyle='#8a5838';c.lineWidth=2;
    c.beginPath();c.moveTo(barL.x,barL.y);c.lineTo(barR.x,barR.y);c.moveTo(barB.x,barB.y);c.lineTo(barF.x,barF.y);c.stroke();
    // Antique gold brass caps at all 4 cross-bar tips + bright center stud
    c.fillStyle=activePull?'#fff6c8':'#e2c27a';
    for(const pt of [barL,barR,barF,barB,{x:barX,y:barY}]){
      c.fillRect(Math.round(pt.x)-1,Math.round(pt.y)-1,2,2);
    }
    c.restore();
    c.globalAlpha=1;
    if(m.hp<P.hp){
      const w=24,x0=Math.round(m.x-w/2),y0=Math.round(barY-10);
      c.fillStyle='#14101d';c.fillRect(x0-1,y0-1,w+2,4);
      c.fillStyle='#e2c27a';c.fillRect(x0,y0,Math.max(0,Math.round(w*m.hp/P.hp)),2);
    }
    c.restore();
  }

  // Kỹ Sư Drone's orb: a pulsing energy ball with a short cyan trail.
  // Your own shots wear a light rim in your hero's rim colour (the same colour as the rim around
  // your hero), so they never get mixed up with enemy shots. Both local players on a shared
  // keyboard get it, like the hero rim. Returns '' for everyone else's shots.
  myShotRim(b){
    const owner=this.s?.players?.[b.owner];
    if(!owner||!(b.owner===this.me||(this.me===-1&&!owner.bot)))return '';
    return MY_SHOT_RIM[owner.tankId]||'#f4f1ff';
  }

  drawOrb(b){
    const c=this.ctx, ss=window.SpriteSheets, spec=ss?.manifest?.characters?.['ky-su-drone']?.orb;
    const x=Math.round(b.x), y=Math.round(b.y), a=Math.atan2(b.vy,b.vx);
    c.save();c.imageSmoothingEnabled=false;
    const rim=this.myShotRim(b);
    if(rim){c.fillStyle=rim;c.beginPath();c.arc(x+.5,y+.5,6.5,0,Math.PI*2);c.fill();}
    if(!this.reduced){
      c.fillStyle='rgba(95, 210, 255, .25)';
      for(let k=1;k<=3;k++)c.fillRect(Math.round(x-Math.cos(a)*k*5)-2+ (k>2?1:0),Math.round(y-Math.sin(a)*k*5)-2+(k>2?1:0),k>2?2:4,k>2?2:4);
    }
    if(spec&&ss.ready(spec.file)){
      const col=Math.floor(b.age*14)%spec.cols;
      c.drawImage(ss.images[spec.file],col*spec.cellW,0,spec.cellW,spec.cellH,x-spec.anchor[0],y-spec.anchor[1],spec.cellW,spec.cellH);
    }else{
      c.fillStyle='#173a74';c.fillRect(x-4,y-4,8,8);c.fillStyle='#5fd2ff';c.fillRect(x-3,y-3,6,6);c.fillStyle='#fff';c.fillRect(x-1,y-1,2,2);
    }
    c.restore();
  }

  drawBlasts(dt){
    const c=this.ctx, R0=window.Engine?.WEAPONS?.engineer?.blast?.radius||40;
    let n=0;
    for(const b of this.blasts){
      b.ttl-=dt;
      if(b.ttl<=0)continue;
      const k=1-b.ttl/(b.life||.42), ease=1-(1-k)**3, R=b.r||R0;
      c.save();
      if(k<.17){
        // 1-2 frame white flash at the core.
        c.fillStyle='#ffffff';c.beginPath();c.arc(b.x,b.y,12+k*50,0,Math.PI*2);c.fill();
      }
      c.globalAlpha=Math.max(0,1-k);
      c.fillStyle='rgba(95, 210, 255, .18)';
      c.beginPath();c.arc(b.x,b.y,R*(.5+.5*ease),0,Math.PI*2);c.fill();
      c.strokeStyle=k<.35?'#c9f7ff':k<.7?'#5fd2ff':'#2a7fe0';
      c.lineWidth=Math.max(1,Math.round(4*(1-k)));
      c.beginPath();c.arc(b.x,b.y,R*(.4+.6*ease),0,Math.PI*2);c.stroke();
      c.restore();
      this.blasts[n++]=b;
    }
    this.blasts.length=n;
  }

  // Radiant Pixel-Art Absorb Barrier ("Kết Giới Khiên Thánh"): projects a crisp 1x pixel-snapped
  // golden-sky energy wall cleanly in front of Hiệp Sĩ Khiên's hand-held Greatshield sprite
  // (hiep-si-aegis-8dir.png). Every absorbed bullet swells the barrier wider, taller, and brighter!
  drawKnightShield(p,tr,t){
    const c=this.ctx, G=window.Engine?.GUARD;
    if(!(p.guard>0)||!G)return;
    const n=p.guardCharge||0, a=Number.isFinite(p.guardA)?p.guardA:p.a;
    const u=Math.min(1,(p.guardAge||0)/0.16);
    const baseGrow=0.35+0.65*(1-(1-u)**3);
    const swell=tr.shieldSwell>0?Math.sin((tr.shieldSwell/0.28)*Math.PI)*0.16:0;
    const chargeScale=(tr.shieldScale||(1+n*0.14))+swell;
    const grow=baseGrow*chargeScale;
    const full=n>=G.heartCharge, over=n>=4, flash=(tr.shieldFlash||0)>0;
    const kick=flash?Math.round((tr.shieldFlash/.22)*2):0;
    const ca=Math.cos(a), sa=Math.sin(a);
    const behind=sa<-0.10;

    c.save();

    // 1. Crisp pixel-stepped ground shock-ring during initial 0.16s Greatshield slam-down
    if(u<1&&!this.reduced){
      const rx=Math.round(12+u*18), ry=Math.round(4+u*6);
      c.globalAlpha=(1-u)*0.85;
      c.fillStyle=full?'#ffffff':'#fff4be';
      for(let i=0;i<16;i++){
        const th=(i/16)*Math.PI*2;
        c.fillRect(Math.round(Math.cos(th)*rx)-1, 14+Math.round(Math.sin(th)*ry)-1, 2, 2);
      }
      c.globalAlpha=1;
    }

    // 2. Curved Radiant Absorb Barrier Wall cleanly ahead of the Greatshield face —
    //    swells outward, wider, and taller with every absorbed bullet (n = 0..6)!
    const cx0=Math.round(ca*(5-kick));
    const cy0=behind ? Math.round(-4+sa*4) : Math.round(5+sa*2);
    const rxW=(21+Math.abs(ca)*2)*grow;
    const ryW=(15+Math.abs(sa)*3)*grow;
    const halfArc=Math.min(1.16,(0.74+n*0.06)*baseGrow);
    const wallH=Math.round((15-Math.abs(sa)*4)*grow);
    const steps=16+Math.min(10,n*2);

    const pulse=0.84+0.16*Math.sin(t*(9+n));
    const fillCol=flash?'rgba(255,255,255,0.48)'
      :over?`rgba(255,244,176,${(0.32*pulse).toFixed(2)})`
      :full?`rgba(255,232,132,${(0.26*pulse).toFixed(2)})`
      :`rgba(148,226,255,${((0.16+n*0.03)*pulse).toFixed(2)})`;
    const rimOuter=flash?'#ffffff':over?'#f7e092':full?'#d8ae52':'#6ec8f5';
    const rimMid=flash?'#ffffff':full?'#fff4be':n>0?'#d2f5ff':'#f7e092';
    const rimHot='#ffffff';

    // 2a. Translucent pixel-stepped energy curtain + crisp top/bottom pixel crests
    for(let i=0;i<=steps;i++){
      const f=i/steps;
      const bell=Math.sin(f*Math.PI);
      const ang=a-halfArc+f*halfArc*2;
      const px=Math.round(cx0+Math.cos(ang)*rxW);
      const py=Math.round(cy0+Math.sin(ang)*ryW);
      const h=Math.max(4,Math.round(wallH*(0.38+0.62*bell)));
      const topY=py-Math.round(h*0.62);
      const botY=topY+h;
      const colW=n>=3?3:2;

      c.fillStyle=fillCol;
      c.fillRect(px-1,topY+1,colW,Math.max(1,h-2));

      c.fillStyle=bell>0.60?rimHot:bell>0.22?rimMid:rimOuter;
      c.fillRect(px-1,topY,colW,n>=3?3:2);
      c.fillStyle=bell>0.38?rimMid:rimOuter;
      c.fillRect(px-1,botY-1,colW,n>=4?2:1);

      // Subtle diagonal pixel energy shimmer gliding across the barrier face
      if(!this.reduced&&bell>0.2){
        const wave=((f*3.2-t*(1.9+n*0.25))%1+1)%1;
        if(wave<0.26){
          const sy=topY+2+Math.round((h-4)*((i*7)%5)/5);
          c.fillStyle=flash||full?'#ffffff':'#fff8d6';
          c.fillRect(px,sy,2,2);
        }
      }
    }

    // 2b. Secondary inner overcharge energy arc once shield has absorbed >= 2 shots!
    if(n>=2){
      const irx=rxW*0.82, iry=ryW*0.82;
      for(let i=1;i<steps;i+=2){
        const f=i/steps, bell=Math.sin(f*Math.PI);
        const ang=a-halfArc*0.88+f*halfArc*1.76;
        const px=Math.round(cx0+Math.cos(ang)*irx);
        const py=Math.round(cy0+Math.sin(ang)*iry-Math.round(wallH*0.18*bell));
        c.fillStyle=over||flash?'#ffffff':'#fff4be';
        c.fillRect(px-1,py-1,2,2);
      }
    }

    // 2c. Crisp golden pixel chevron finials at both outer wing-tips (grow with absorbed charges!)
    const finH=6+Math.min(6,n);
    for(const side of [-1,1]){
      const ang=a+side*halfArc;
      const ex=Math.round(cx0+Math.cos(ang)*rxW);
      const ey=Math.round(cy0+Math.sin(ang)*ryW);
      const halfF=Math.round(finH/2);
      c.fillStyle='#14101d';
      c.fillRect(ex-2,ey-halfF-1,4,finH+2);
      c.fillStyle=flash?'#ffffff':full?'#fff4be':'#f7e092';
      c.fillRect(ex-1,ey-halfF,2,finH);
      c.fillStyle='#ffffff';
      c.fillRect(ex-1,ey-1,2,2);
    }

    // 2d. Leading apex 4-point pixel star glint (grows larger & brighter with every absorbed shot!)
    const ax=Math.round(cx0+ca*rxW);
    const ay=Math.round(cy0+sa*ryW-Math.round(wallH*0.12));
    const sp=(flash?6:3)+n;
    c.fillStyle=flash?'#ffffff':full?'#fff4be':'#d4f6ff';
    c.fillRect(ax-sp,ay,sp*2+1,n>=4?2:1);
    c.fillRect(ax,ay-sp,n>=4?2:1,sp*2+1);
    c.fillStyle='#ffffff';
    c.fillRect(ax-1,ay-1,n>=4?4:3,n>=4?4:3);

    // 2e. Absorb implosion pixel diamond ring pulling energy INTO the shield apex!
    if(flash){
      const fk=1-(tr.shieldFlash/0.22);
      const rr=Math.round(Math.max(2,(1-fk)*(12+n*2)+2));
      c.globalAlpha=Math.max(0,1-fk*0.85);
      c.fillStyle=n>=2?'#fff4be':'#ffffff';
      for(let i=0;i<8;i++){
        const th=(i/8)*Math.PI*2+fk*0.8;
        c.fillRect(ax+Math.round(Math.cos(th)*rr)-1, ay+Math.round(Math.sin(th)*rr)-1, 2, 2);
      }
      c.globalAlpha=1;
    }

    c.restore();
  }

  // Hiệp Sĩ Khiên overlays: pixel-art Radiant Absorb Barrier (front directions) + 4s bar,
  // sleek sword-cooldown recharge bar, overhead Excalibur glint, and front slash arcs.
  knightFx(p,tr,t,dt){
    const c=this.ctx, G=window.Engine?.GUARD, K=window.Engine?.CLEAVE;
    if(tr.shieldFlash>0)tr.shieldFlash=Math.max(0,tr.shieldFlash-dt);
    if(tr.shieldSwell>0)tr.shieldSwell=Math.max(0,tr.shieldSwell-dt);
    if(p.guard>0){
      const goalScale=1+(p.guardCharge||0)*0.14;
      tr.shieldScale=tr.shieldScale?tr.shieldScale+(goalScale-tr.shieldScale)*(1-Math.exp(-dt*14)):goalScale;
    }else{
      tr.shieldScale=1;
    }
    // 1) Hit 3 EXCALIBUR overhead windup tell: crisp rising golden star glint on the raised blade
    if(p.cleave>0&&p.cutHand==='excalibur'&&K){
      const prog=Math.max(0,Math.min(1,1-p.cleave/(K.exWindup||.16)));
      const ox=Math.round(Math.cos(p.a)*12), oy=-34-Math.round(prog*8);
      const sp=4+Math.round(prog*7);
      c.save();
      c.globalAlpha=.45+.55*prog;
      c.fillStyle='#e0bb5c'; c.fillRect(ox-2,oy-sp,4,sp*2+12);
      c.fillStyle='#fff3b8'; c.fillRect(ox-1,oy-sp-2,2,sp*2+14);
      c.fillStyle='#ffffff';
      c.fillRect(ox-sp,oy-1,sp*2+1,2);
      c.fillRect(ox-1,oy-sp,2,sp*2+1);
      c.restore();
    }
    // 2) Post-3rd-hit Sword Cooldown bar & gentle golden blade-recharge sparks
    if(p.rest>0&&!(p.guard>0)&&K){
      const frac=Math.max(0,Math.min(1,1-p.rest/(K.rest||1.15)));
      c.save();
      const bw=24, bx=-12, by=21;
      c.fillStyle='#14101d'; c.fillRect(bx-1,by-1,bw+2,5);
      c.fillStyle='#2a243d'; c.fillRect(bx,by,bw,3);
      c.fillStyle=frac>0.8?'#ffffff':frac>0.45?'#fff3b8':'#e0bb5c';
      c.fillRect(bx,by,Math.max(1,Math.round(bw*frac)),3);
      c.restore();
      if(!this.reduced){
        tr.restTick=(tr.restTick||0)-dt;
        if(tr.restTick<=0){
          tr.restTick=0.16;
          const sx=Math.cos(p.a)<-0.15?-10:10;
          this.particles.push({x:p.x+sx+(Math.random()-.5)*6,y:p.y-2+(Math.random()-.5)*6,
            vx:(Math.random()-.5)*14,vy:-18-Math.random()*14,ttl:.18+Math.random()*.08,
            color:frac>0.65?'#ffffff':'#fff3b8',size:2});
        }
      }
    }
    // 3) Radiant 4s Absorb Barrier (front for E/W/SE/S/SW; N/NE/NW drawn behind hero earlier) + 4s bar
    if(p.guard>0&&G){
      const n=p.guardCharge||0, a=Number.isFinite(p.guardA)?p.guardA:p.a;
      const remFrac=Math.max(0,Math.min(1,p.guard/(G.time||4)));
      const full=n>=G.heartCharge;
      if(Math.sin(a)>=-0.10)this.drawKnightShield(p,tr,t);
      if(!this.reduced){
        tr.guardSpark=(tr.guardSpark||0)-dt;
        if(tr.guardSpark<=0){
          tr.guardSpark=Math.max(0.05,0.16-n*0.02);
          const sc=tr.shieldScale||1, ang=a+(Math.random()-.5)*(1.2+n*0.1);
          this.particles.push({
            x:p.x+Math.cos(ang)*22*sc, y:p.y+2+Math.sin(ang)*14*sc,
            vx:Math.cos(a)*8+(Math.random()-.5)*10, vy:-16-Math.random()*16,
            ttl:.22+Math.random()*.1,
            color:full?(Math.random()<.5?'#ffffff':'#fff4be'):(Math.random()<.5?'#fff4be':'#a6ecff'),
            size:n>=4&&Math.random()<.35?3:2
          });
        }
      }
      // Clean straight horizontal 4s timer bar + charge pips neatly below shield/feet
      c.save();
      const bw=26, bx=-13, by=Math.sin(a)>0.55?Math.round(29+n*2.6):22;
      c.fillStyle='#14101d'; c.fillRect(bx-1,by-1,bw+2,5);
      c.fillStyle='#2a243d'; c.fillRect(bx,by,bw,3);
      c.fillStyle=remFrac<0.25?'#ff6b81':full?'#ffffff':'#e0bb5c';
      c.fillRect(bx,by,Math.max(1,Math.round(bw*remFrac)),3);
      for(let k=0;k<G.max;k++){
        const px=-((G.max-1)*4.5)/2+k*4.5;
        c.fillStyle='#14101d'; c.fillRect(Math.round(px-1.5),by+6,4,4);
        c.fillStyle=k<n?(full?'#ffffff':'#f7e39e'):'#3d3854'; c.fillRect(Math.round(px-0.5),by+7,2,2);
      }
      c.restore();
    }
    // 4) Sword slash arcs (Hits 1-2 crescent + Hit 3 overhead descending cleave cleanly IN FRONT of the knight!)
    if(tr.kcut>0&&K){
      const isEx=!!tr.kcutEx;
      const dur=isEx?.28:.22, k=tr.kcut/dur, prog=1-k, dir=tr.kcutDir||1, mid=Number.isFinite(tr.kcutA)?tr.kcutA:p.a;
      c.save();
      c.globalAlpha*=Math.min(1,k*2.1);
      if(isEx){
        // Sleek sky-to-ground descending crescent cleanly IN FRONT of the knight's sword (never overlaps his head/torso!)
        const fx=Math.cos(mid)*26, fy=Math.sin(mid)*20;
        const topX=fx*0.85, topY=fy-46+prog*14, botX=fx*1.15, botY=fy+8;
        const ctrlX=fx*1.45, ctrlY=fy-16;
        c.lineCap='round';
        c.strokeStyle='#14101d'; c.lineWidth=Math.max(2,7*(1-prog*.6));
        c.beginPath(); c.moveTo(topX,topY); c.quadraticCurveTo(ctrlX,ctrlY,botX,botY); c.stroke();
        c.strokeStyle='#e0bb5c'; c.lineWidth=Math.max(1.5,4.5*(1-prog*.6));
        c.beginPath(); c.moveTo(topX,topY); c.quadraticCurveTo(ctrlX,ctrlY,botX,botY); c.stroke();
        c.strokeStyle='#ffffff'; c.lineWidth=Math.max(1,2*(1-prog*.6));
        c.beginPath(); c.moveTo(topX,topY); c.quadraticCurveTo(ctrlX,ctrlY,botX,botY); c.stroke();
      }else{
        const half=K.arc*1.02, R=RADIUS_PX+K.reach*.82;
        const head=Math.min(1,prog*2.4), tail=Math.max(0,(prog-.25)/.75);
        const a0=mid+dir*(-half+tail*half*2), a1=mid+dir*(-half+head*half*2);
        const band=(rOut,thick,col)=>{
          c.beginPath();
          for(let s=0;s<=12;s++){const f=s/12,a=a0+(a1-a0)*f;c.lineTo(Math.cos(a)*rOut,4+Math.sin(a)*rOut*.85);}
          for(let s=12;s>=0;s--){const f=s/12,a=a0+(a1-a0)*f,r=Math.max(6,rOut-thick*Math.sin(f*Math.PI)*(.4+.6*f));c.lineTo(Math.cos(a)*r,4+Math.sin(a)*r*.85);}
          c.closePath(); c.fillStyle=col; c.fill();
        };
        band(R+1,13,'#14101d'); band(R,11,'#e0bb5c'); band(R,6,'#fff3b8'); band(R+1,2.5,'#ffffff');
      }
      c.restore();
      tr.kcut=Math.max(0,tr.kcut-dt);
    }
  }

  // Hit 3 EXCALIBUR: sleek tapered anime golden sword-slash shockwave starting cleanly IN FRONT
  // of the knight (x0 = 30px) — organic curved lance aura + ground fissure + moving crescent tip,
  // ZERO rectangular plank and ZERO overlap on the hero!
  drawExcaliburs(dt){
    if(!this.excaliburs.length)return;
    const c=this.ctx;
    let n=0;
    for(const ex of this.excaliburs){
      ex.ttl-=dt;
      if(ex.ttl<=0)continue;
      const life=ex.life||.46, k=1-ex.ttl/life;
      const extend=Math.min(1,k*4.2);
      const tailGrow=Math.max(0,(k-0.24)/0.76);
      const fade=Math.max(0,1-Math.max(0,(k-0.28)/0.72));
      const xStart=30+tailGrow*(ex.len*0.32);
      const xTip=Math.max(xStart+22,30+(ex.len-26)*extend);
      const span=Math.max(16,xTip-xStart);
      const maxHW=13*fade*(0.75+0.25*Math.sin(Math.min(1,k*3.5)*Math.PI*0.5));

      c.save();
      c.translate(Math.round(ex.x),Math.round(ex.y+3));
      c.rotate(ex.a);

      // 1) Crisp scorched golden ground light-fissure racing straight from sword-impact point (x=30) to tip!
      c.globalAlpha=fade*0.72;
      c.strokeStyle='#14101d'; c.lineWidth=Math.max(2,5*fade); c.lineCap='round';
      c.beginPath(); c.moveTo(28,0); c.lineTo(xTip,0); c.stroke();
      c.strokeStyle='#c7883a'; c.lineWidth=Math.max(1.5,3.2*fade);
      c.beginPath(); c.moveTo(28,0); c.lineTo(xTip,0); c.stroke();

      // 2) Organic tapered sword-qi lance ribbon (needle-thin tail -> curved golden blade -> razor tip, NEVER a rectangle!)
      const segs=16;
      const traceFlameRibbon=(scaleW,rippleAmp)=>{
        c.beginPath();
        c.moveTo(xStart,0);
        for(let s=1;s<=segs;s++){
          const f=s/segs;
          const px=xStart+span*f;
          // Smooth teardrop/spearhead envelope peaking around f=0.72, tapering to 0 at both ends!
          const env=Math.sin(Math.pow(f,0.72)*Math.PI);
          const wave=rippleAmp?Math.sin(f*14-k*28)*rippleAmp*env:0;
          c.lineTo(px,-(maxHW*scaleW*env+wave));
        }
        c.lineTo(xTip+10*fade,0);
        for(let s=segs;s>=1;s--){
          const f=s/segs;
          const px=xStart+span*f;
          const env=Math.sin(Math.pow(f,0.72)*Math.PI);
          const wave=rippleAmp?Math.sin(f*14-k*28+1.6)*rippleAmp*env:0;
          c.lineTo(px,(maxHW*scaleW*env+wave));
        }
        c.closePath();
      };

      // Soft billowing outer golden aura
      c.globalAlpha=fade*0.36;
      traceFlameRibbon(1.38,2.6);
      c.fillStyle='#e0bb5c'; c.fill();

      // Main tapered golden sword-qi body (organic rippled edge)
      c.globalAlpha=Math.min(1,fade*0.95);
      traceFlameRibbon(0.96,1.6);
      c.fillStyle='#e8c468'; c.fill();
      c.strokeStyle='#14101d'; c.lineWidth=1.4; c.stroke();

      // Inner radiant pale-gold blade core
      traceFlameRibbon(0.58,0.8);
      c.fillStyle='#fff3b8'; c.fill();

      // Razor-sharp pure-white central Excalibur slash line
      c.globalAlpha=Math.min(1,fade*1.15);
      traceFlameRibbon(0.24,0);
      c.fillStyle='#ffffff'; c.fill();

      // 3) Leading curved Excalibur crescent shock-arc slicing forward at xTip!
      if(fade>0.12){
        const arcR=Math.max(8,16*fade);
        c.globalAlpha=fade*0.95;
        c.strokeStyle='#e0bb5c'; c.lineWidth=Math.max(1.5,4*fade); c.lineCap='round';
        c.beginPath(); c.arc(xTip-arcR*0.65,0,arcR,-1.05,1.05); c.stroke();
        c.strokeStyle='#ffffff'; c.lineWidth=Math.max(1,2*fade);
        c.beginPath(); c.arc(xTip-arcR*0.65+1.5,0,arcR,-0.92,0.92); c.stroke();
      }

      // 4) Crisp initial sword-impact cross-star right at x=28 (in front of knight's sword!)
      if(k<0.38){
        const ik=1-k/0.38, r=Math.round(11*ik);
        c.globalAlpha=ik*0.95;
        c.fillStyle='#ffffff';
        c.fillRect(28-r,-1,r*2+1,2);
        c.fillRect(27,-r,2,r*2+1);
      }
      c.restore();
      this.excaliburs[n++]=ex;
    }
    this.excaliburs.length=n;
  }

  drawWaves(dt){
    const c=this.ctx, G=window.Engine?.GUARD;
    if(!G){this.waves.length=0;return;}
    let n=0;
    for(const w of this.waves){
      w.ttl-=dt;
      if(w.ttl<=0)continue;
      const life=w.life||.46, k=1-w.ttl/life, ease=1-(1-k)**3;
      const reach=RADIUS_PX+G.range+w.n*(G.perRange||18);
      const cone=G.cone+w.n*(G.perCone||.06);
      const full=w.n>=G.heartCharge, over=w.n>=4;
      c.save();
      c.translate(Math.round(w.x),Math.round(w.y+4));
      // 1) Blazing golden cone flash proportional to absorbed charge & expanded reach
      if(k<.34){
        const flashR=reach*(0.24+ease*0.72);
        c.globalAlpha=(1-k/.34)*(over?.68:full?.58:.45);
        c.fillStyle=over?'#ffffff':full?'#fff3b8':'#f7e39e';
        c.beginPath(); c.moveTo(0,0);
        c.ellipse(0,0,flashR,flashR*.82,0,w.a-cone,w.a+cone);
        c.closePath(); c.fill();
      }
      // 2) Crisp pixel-art radial golden shock-beams shooting across the huge cone when charged (n >= 2)!
      if(w.n>=2&&k<.55){
        const rays=3+w.n;
        const rk=Math.min(1,ease*1.12), fade=1-k/.55;
        c.globalAlpha=fade*(over?.92:.78);
        for(let r=0;r<rays;r++){
          const rf=rays===1?0.5:r/(rays-1);
          const ra=w.a-cone*0.86+rf*cone*1.72;
          const r0=Math.round(14+ease*26), r1=Math.round(reach*rk*(0.76+0.24*Math.sin(rf*Math.PI)));
          c.strokeStyle=r%2===0?'#ffffff':'#fff4be';
          c.lineWidth=Math.max(1.5,(2+w.n*.35)*fade);
          c.beginPath();
          c.moveTo(Math.cos(ra)*r0,Math.sin(ra)*r0*.82);
          c.lineTo(Math.cos(ra)*r1,Math.sin(ra)*r1*.82);
          c.stroke();
        }
      }
      // 3) Expanding concentric shockwave arcs matching the exact enlarged reach & cone!
      const rings=3+Math.min(3,Math.floor((w.n+1)/2));
      for(let ring=0;ring<rings;ring++){
        const rk=Math.max(0,ease-ring*.11);
        if(rk<=0)continue;
        c.globalAlpha=Math.max(0,(1-k)*(ring===0?0.98:ring===1?0.76:0.48));
        if(ring===0){
          c.strokeStyle='#14101d';
          c.lineWidth=Math.max(2,(7.5+w.n*1.1)*(1-k));
          c.beginPath(); c.ellipse(0,0,reach*rk,reach*rk*.82,0,w.a-cone,w.a+cone); c.stroke();
        }
        c.strokeStyle=ring===0?'#ffffff':ring===1?'#fff4be':ring===2?'#e0bb5c':'#9be8ff';
        c.lineWidth=Math.max(1.5,(4.5+w.n*.9)*(1-k));
        c.beginPath(); c.ellipse(0,0,reach*rk,reach*rk*.82,0,w.a-cone,w.a+cone); c.stroke();
      }
      c.restore();
      this.waves[n++]=w;
    }
    this.waves.length=n;
  }

  drawSlams(dt){
    const c=this.ctx, defR=window.Engine?.LEAP?.radius||48;
    let n=0;
    for(const sl of this.slams){
      sl.ttl-=dt;
      if(sl.ttl<=0)continue;
      const life=sl.life||.62, R=sl.r||defR;
      const k=1-sl.ttl/life, ease=1-(1-k)**3;
      c.save();
      c.translate(Math.round(sl.x),Math.round(sl.y));
      // 1) Jagged radial pixel ground-crack fissures (with bored center drill hole when sl.drill!)
      const crackA=Math.min(1,(1-k)*1.7);
      c.globalAlpha=crackA*.92;
      if(sl.drill){
        c.fillStyle='#14101d';
        c.beginPath();c.ellipse(0,0,16*(1-k*.25),10*(1-k*.25),0,0,Math.PI*2);c.fill();
        c.strokeStyle='#a855f7';c.lineWidth=2;
        c.beginPath();c.ellipse(0,0,18*(1-k*.2),11*(1-k*.2),0,0,Math.PI*2);c.stroke();
      }
      const rays=sl.drill?8:6;
      for(let i=0;i<rays;i++){
        const a=i*(Math.PI*2/rays)+(sl.drill?k*1.1:0.28);
        const len=R*(0.38+0.46*Math.min(1,k*3.2));
        const mx=Math.cos(a+0.15)*len*0.52, my=Math.sin(a+0.15)*len*0.38;
        const ex=Math.cos(a)*len, ey=Math.sin(a)*len*0.72;
        c.strokeStyle=sl.drill?'#8c52b8':'#6b6285'; c.lineWidth=3;
        c.beginPath(); c.moveTo(0,0); c.lineTo(mx,my); c.lineTo(ex,ey); c.stroke();
        c.strokeStyle='#14101d'; c.lineWidth=1.5;
        c.beginPath(); c.moveTo(0,0); c.lineTo(mx,my); c.lineTo(ex,ey); c.stroke();
      }
      // 2) Crisp initial impact flash + double expanding shockwave ring
      if(k<0.2){
        c.globalAlpha=(1-k/0.2)*0.88;
        c.fillStyle=sl.drill?'#fff0ac':'#fff6dc';
        c.beginPath(); c.ellipse(0,0,16+k*85,10+k*55,0,0,Math.PI*2); c.fill();
      }
      if(k<0.7){
        const rk=k/0.7;
        c.globalAlpha=Math.max(0,(1-rk)*0.92);
        c.strokeStyle=sl.drill?(rk<0.25?'#ffffff':'#e2c27a'):(rk<0.3?'#ffffff':'#f0c070');
        c.lineWidth=Math.max(1.5,(sl.drill?5:4)*(1-rk));
        c.beginPath(); c.ellipse(0,0,R*(0.28+0.82*ease),R*(0.18+0.58*ease),0,0,Math.PI*2); c.stroke();
        c.strokeStyle=sl.drill?'#a855f7':'#c9a26b';
        c.lineWidth=sl.drill?2.2:1.5;
        c.beginPath(); c.ellipse(0,0,R*(0.16+0.60*ease),R*(0.10+0.42*ease),0,0,Math.PI*2); c.stroke();
      }
      c.restore();
      this.slams[n++]=sl;
    }
    this.slams.length=n;
  }

  // Renders a crisp silhouette-tinted phantom onto c at (footX, footY) (indigo-azure for Song Kiếm, gold-plum for Rối Sư!)
  drawShadowSprite(c,skin,angle,footX,footY,alpha,dashing=true,cyanEdge=false,gold=false,dashProgress=0.4,cutHand=''){
    if(!window.HeroArt?.drawHeroSprite)return;
    if(!this.ghostBuf){
      this.ghostBuf=document.createElement('canvas');
      this.ghostBuf.width=64;this.ghostBuf.height=64;
    }
    const gb=this.ghostBuf, gc=gb.getContext('2d');
    gc.save();
    gc.clearRect(0,0,64,64);
    gc.imageSmoothingEnabled=false;
    window.HeroArt.drawHeroSprite(gc,skin,{
      aimAngle:angle,moving:false,dashing,dashAngle:angle,dashProgress,cutHand,
      showShadow:false,rim:false,scale:1,footX:32,footY:54
    });
    gc.globalCompositeOperation='source-atop';
    const grad=gc.createLinearGradient(0,12,0,54);
    if(gold){
      grad.addColorStop(0,'rgba(255,240,172,0.78)');
      grad.addColorStop(0.5,'rgba(168,85,247,0.82)');
      grad.addColorStop(1,'rgba(44,18,64,0.92)');
    }else if(cyanEdge){
      grad.addColorStop(0,'rgba(128,255,226,0.72)');
      grad.addColorStop(0.45,'rgba(44,126,214,0.82)');
      grad.addColorStop(1,'rgba(12,24,58,0.92)');
    }else{
      grad.addColorStop(0,'rgba(92,182,255,0.72)');
      grad.addColorStop(0.5,'rgba(26,76,162,0.82)');
      grad.addColorStop(1,'rgba(12,20,52,0.92)');
    }
    gc.fillStyle=grad;
    gc.fillRect(0,0,64,64);
    gc.restore();
    c.save();
    c.globalAlpha*=alpha;
    c.imageSmoothingEnabled=false;
    c.drawImage(gb,Math.round(footX-32),Math.round(footY-54));
    c.restore();
  }

  // Draws persistent world-space fading shadow ghosts, 3-layer anime dash wake, sonic booms & fusion/blink beams
  drawGhosts(dt){
    const c=this.ctx;
    if(this.dashFx.length){
      let m=0;
      for(const fx of this.dashFx){
        fx.ttl-=dt;
        if(fx.ttl<=0)continue;
        const k=1-fx.ttl/(fx.life||.28), ease=1-(1-k)**3, alpha=Math.max(0,1-k);
        c.save();
        if(fx.kind==='boom'){
          c.translate(Math.round(fx.x),Math.round(fx.y));
          if(fx.radial){
            const r=8+ease*26;
            c.globalAlpha=alpha*.85;
            c.strokeStyle=fx.cyan?'#80ffe2':'#5cb6ff';c.lineWidth=Math.max(1,3.5*(1-k));
            c.beginPath();c.ellipse(0,6,r,r*.55,0,0,Math.PI*2);c.stroke();
            if(k<.35){
              c.globalAlpha=(1-k/.35)*.7;
              c.fillStyle='#ffffff';c.beginPath();c.ellipse(0,6,r*.5,r*.28,0,0,Math.PI*2);c.fill();
            }
          }else{
            c.rotate(fx.a);
            const rx=4+ease*10, ry=10+ease*22;
            c.globalAlpha=alpha*.9;
            c.strokeStyle='#14101d';c.lineWidth=Math.max(2,5*(1-k));
            c.beginPath();c.ellipse(-4,0,rx,ry,0,0,Math.PI*2);c.stroke();
            c.strokeStyle=fx.gold?'#a855f7':'#5cb6ff';c.lineWidth=Math.max(1.5,3.5*(1-k));
            c.beginPath();c.ellipse(-4,0,rx,ry,0,0,Math.PI*2);c.stroke();
            c.strokeStyle=fx.gold?'#fff0ac':'#ffffff';c.lineWidth=Math.max(1,1.6*(1-k));
            c.beginPath();c.ellipse(-2,0,rx*.75,ry*.82,0,0,Math.PI*2);c.stroke();
            if(k<.32){
              c.globalAlpha=(1-k/.32)*.95;
              c.fillStyle=fx.gold?'#fff0ac':'#ffffff';
              c.fillRect(-2,-12,3,24);c.fillRect(-10,-1,20,3);
            }
          }
        }else if(fx.kind==='leapLaunch'){
          // Thiên Thương Giáng ground takeoff burst: pixel-stepped dust/wind shock-ring + rising wind pillar!
          c.translate(Math.round(fx.x),Math.round(fx.y));
          const rx=Math.round(8+ease*26), ry=Math.round(3+ease*10);
          c.globalAlpha=alpha*0.92;
          for(let i=0;i<16;i++){
            const th=(i/16)*Math.PI*2;
            const px=Math.round(Math.cos(th)*rx), py=Math.round(Math.sin(th)*ry);
            c.fillStyle='#14101d'; c.fillRect(px-2,py-2,4,4);
            c.fillStyle=i%4===0?'#ffffff':i%2?'#e6c48f':'#d2463c'; c.fillRect(px-1,py-1,2,2);
          }
          if(k<0.45){
            const uk=1-k/0.45;
            c.globalAlpha=uk*0.88;
            c.fillStyle='#e6c48f'; c.fillRect(-5,-Math.round(48*ease+10),10,Math.round(42*uk));
            c.fillStyle='#ffffff'; c.fillRect(-2,-Math.round(56*ease+12),4,Math.round(48*uk));
          }
        }else if(fx.kind==='reflect'){
          // Crisp pixel-art Energy Absorb implosion: shrinking 8-point pixel ring + bright 4-pt flash star!
          c.translate(Math.round(fx.x),Math.round(fx.y));
          const n=fx.n||1, rr=Math.round((1-k)*(11+n*2)+2), sp=Math.round((1-k)*(8+n)+2);
          c.globalAlpha=alpha;
          c.fillStyle=n>=2?'#fff4be':'#8ce6ff';
          for(let i=0;i<8;i++){
            const th=(i/8)*Math.PI*2+k*1.2;
            c.fillRect(Math.round(Math.cos(th)*rr)-1,Math.round(Math.sin(th)*rr)-1,2,2);
          }
          c.fillStyle='#ffffff';
          c.fillRect(-sp,-1,sp*2+1,2); c.fillRect(-1,-sp,2,sp*2+1);
        }else if(fx.kind==='blink'||fx.kind==='possessBeam'){
          const gold=fx.kind==='possessBeam';
          c.lineCap='round';
          c.globalAlpha=alpha*.6;
          c.strokeStyle=gold?'#6b21a8':'#1c4fa8';c.lineWidth=11*alpha;
          c.beginPath();c.moveTo(fx.x0,fx.y0);c.lineTo(fx.x1,fx.y1);c.stroke();
          c.globalAlpha=alpha*.92;
          c.strokeStyle=gold?'#e2c27a':'#80ffe2';c.lineWidth=4*alpha;
          c.beginPath();c.moveTo(fx.x0,fx.y0);c.lineTo(fx.x1,fx.y1);c.stroke();
          c.strokeStyle='#ffffff';c.lineWidth=1.5*alpha;
          c.beginPath();c.moveTo(fx.x0,fx.y0);c.lineTo(fx.x1,fx.y1);c.stroke();
        }
        c.restore();
        this.dashFx[m++]=fx;
      }
      this.dashFx.length=m;
    }
    if(!this.ghosts.length)return;
    let n=0;
    for(const g of this.ghosts){
      g.ttl-=dt;
      if(g.ttl<=0)continue;
      this.ghosts[n++]=g;
    }
    this.ghosts.length=n;
    if(!n)return;
    c.save();
    c.lineCap='round';
    for(let i=1;i<n;i++){
      const prev=this.ghosts[i-1], cur=this.ghosts[i];
      if(cur.seq!==prev.seq)continue;
      const f=Math.max(0,Math.min(1,cur.ttl/(cur.life||.38)));
      c.strokeStyle=cur.gold?`rgba(56,20,84,${(f*.55).toFixed(3)})`:`rgba(14,28,72,${(f*.52).toFixed(3)})`;
      c.lineWidth=16*f;
      c.beginPath();c.moveTo(prev.x,prev.y-4);c.lineTo(cur.x,cur.y-4);c.stroke();
      c.strokeStyle=cur.gold?`rgba(192,132,252,${(f*.65).toFixed(3)})`:`rgba(72,168,255,${(f*.62).toFixed(3)})`;
      c.lineWidth=7.5*f;
      c.beginPath();c.moveTo(prev.x,prev.y-4);c.lineTo(cur.x,cur.y-4);c.stroke();
      c.strokeStyle=cur.gold?`rgba(255,244,196,${(f*.88).toFixed(3)})`:`rgba(255,255,255,${(f*.85).toFixed(3)})`;
      c.lineWidth=2.2*f;
      c.beginPath();c.moveTo(prev.x,prev.y-4);c.lineTo(cur.x,cur.y-4);c.stroke();
    }
    c.restore();
    for(const g of this.ghosts){
      const f=Math.max(0,Math.min(1,g.ttl/(g.life||.38)));
      this.drawShadowSprite(c,g.skin,g.a,g.x,g.y+16,f*f*0.78,true,f>0.65,!!g.gold,g.dp??0.4,g.cutHand||'');
    }
  }

  drawBullet(b){
    if(b.blast){this.drawOrb(b);return;}
    if(b.needle){
      // Giant, powerful venomous poison needle spit from the Marionette's mouth!
      const c=this.ctx, ang=Math.atan2(b.vy,b.vx), big=!!b.bigNeedle;
      c.save();
      if(b.life&&b.life-b.age<.16)c.globalAlpha=Math.max(.2,(b.life-b.age)/.16);
      c.translate(Math.round(b.x),Math.round(b.y));c.rotate(ang);c.imageSmoothingEnabled=false;
      if(big){
        if(!this.reduced){
          // Glowing emerald-violet toxic slipstream + dual spiral energy aura behind the giant needle!
          c.fillStyle='rgba(168,85,247,0.34)';c.fillRect(-34,-4,22,8);
          c.fillStyle='rgba(78,242,122,0.48)';c.fillRect(-28,-2,18,4);
          c.fillStyle='rgba(255,255,255,0.55)';c.fillRect(-20,-1,10,2);
        }
        // Crisp dark-ink rimmed giant needle spearhead (32px long, 7px thick at eye, razor-tapered tip!)
        c.fillStyle='#14101d';
        c.beginPath();
        c.moveTo(18,0);c.lineTo(6,-4.5);c.lineTo(-14,-3.5);c.lineTo(-18,0);c.lineTo(-14,3.5);c.lineTo(6,4.5);
        c.closePath();c.fill();
        // Royal violet venomous body + bright emerald-green core + needle eye ring
        c.fillStyle='#9333ea';
        c.beginPath();
        c.moveTo(15,0);c.lineTo(5,-3);c.lineTo(-13,-2.2);c.lineTo(-15,0);c.lineTo(-13,2.2);c.lineTo(5,3);
        c.closePath();c.fill();
        c.fillStyle='#4ef27a';c.fillRect(-10,-1.5,21,3);
        // Razor white-hot tip & bright needle eye glint
        c.fillStyle='#ffffff';
        c.fillRect(6,-1,9,2);
        c.fillStyle='#fff0ac';c.fillRect(-13,-1,3,2);
        c.fillStyle='#14101d';c.fillRect(-12,0,2,1);
      }else{
        if(!this.reduced){
          c.fillStyle='rgba(78,242,122,0.38)';c.fillRect(-13,-1,7,2);
          c.fillStyle='rgba(168,85,247,0.32)';c.fillRect(-17,0,5,1);
        }
        c.fillStyle='#14101d';c.fillRect(-6,-2,13,4);
        c.fillStyle='#a855f7';c.fillRect(-5,-1,4,2);
        c.fillStyle='#4ef27a';c.fillRect(-1,-1,5,2);
        c.fillStyle='#ffffff';c.fillRect(4,-1,2,2);
      }
      c.restore();
      return;
    }
    if(b.swordWave){
      // Hiệp Sĩ Khiên Hits 1 & 2: flying golden-steel crescent sword-energy wave!
      const c=this.ctx, ang=Math.atan2(b.vy,b.vx), rim=this.myShotRim(b);
      const fade=b.life&&b.life-b.age<.14?Math.max(.18,(b.life-b.age)/.14):1;
      c.save();
      c.globalAlpha=fade;
      c.translate(Math.round(b.x),Math.round(b.y));
      c.rotate(ang);
      // Trailing golden energy wake
      if(!this.reduced){
        c.fillStyle='rgba(224, 187, 92, 0.36)';
        c.fillRect(-18,-6,12,2); c.fillRect(-22,-1,16,2); c.fillRect(-18,4,12,2);
      }
      const arcBand=(dx,rx,ry,thick,col)=>{
        c.beginPath();
        for(let s=0;s<=10;s++){
          const f=s/10, a=-1.28+f*2.56;
          c.lineTo(dx+Math.cos(a)*rx,Math.sin(a)*ry);
        }
        for(let s=10;s>=0;s--){
          const f=s/10, a=-1.28+f*2.56, t=thick*Math.sin(f*Math.PI);
          c.lineTo(dx+Math.cos(a)*rx-t,Math.sin(a)*ry*(1-0.06));
        }
        c.closePath(); c.fillStyle=col; c.fill();
      };
      if(rim)arcBand(1,10,16.5,8,rim);
      arcBand(0,9.5,15.5,7.5,'#14101d');
      arcBand(0,8.5,14.5,6,'#e0bb5c');
      arcBand(0.5,8.5,13.5,3.5,'#fff3b8');
      arcBand(1,8.5,12,1.8,'#ffffff');
      // Crisp tip star glint
      c.fillStyle='#ffffff';
      c.fillRect(6,-1,5,2); c.fillRect(8,-3,2,6);
      c.restore();
      return;
    }
    if(b.reflected&&!this.reduced){
      // Blazing golden reflection wake on ANY projectile bounced back by Hiệp Sĩ Khiên's shield!
      const c=this.ctx, ang=Math.atan2(b.vy,b.vx);
      c.save();
      c.translate(Math.round(b.x),Math.round(b.y)); c.rotate(ang);
      c.fillStyle='rgba(255, 243, 184, 0.55)';
      c.fillRect(-18,-2,14,4);
      c.fillStyle='rgba(255, 255, 255, 0.85)';
      c.fillRect(-10,-1,8,2);
      c.strokeStyle='#fff3b8'; c.lineWidth=1.5;
      c.beginPath(); c.arc(0,0,7,0,Math.PI*2); c.stroke();
      c.restore();
    }
    if(b.knife){this.drawKnife(b);return;}
    if(b.droneShot){
      const c=this.ctx, ang=Math.atan2(b.vy,b.vx), rim=this.myShotRim(b);
      c.save();
      if(b.life&&b.life-b.age<.14)c.globalAlpha=Math.max(.2,(b.life-b.age)/.14);
      c.translate(Math.round(b.x),Math.round(b.y));c.rotate(ang);c.imageSmoothingEnabled=false;
      if(!this.reduced){c.fillStyle='rgba(95,210,255,0.35)';c.fillRect(-7,-1,4,2);}
      if(rim){c.fillStyle=rim;c.fillRect(-4,-2.5,8,5);}
      c.fillStyle='#14101d';c.fillRect(-3.5,-2,7,4);
      c.fillStyle='#5fd2ff';c.fillRect(-2.5,-1,5,2);
      c.fillStyle='#ffffff';c.fillRect(-1,-1,3,2);
      c.restore();
      return;
    }
    if(b.stick){
      // Javelin: a full-charge one leaves a short white wind streak behind it.
      const a=Math.atan2(b.vy,b.vx);
      if(b.charged&&!this.reduced){
        const c=this.ctx;c.save();c.translate(Math.round(b.x),Math.round(b.y));c.rotate(a);
        c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-30,-1,14,2);c.fillRect(-24,-3,8,1);c.fillRect(-24,2,8,1);c.restore();
      }
      this.drawJavelin(b.x,b.y,a,b.charged?1:0,b.life&&b.life-b.age<.5?Math.max(.15,(b.life-b.age)/.5):1,this.myShotRim(b));
      return;
    }
    const c=this.ctx;
    const ang=Math.atan2(b.vy,b.vx);
    const rapid=Boolean(b.rapid);
    c.save();
    // Bullets with a set life fade out over their last half second.
    if(b.life&&b.life-b.age<.5)c.globalAlpha=Math.max(.15,(b.life-b.age)/.5);
    c.translate(Math.round(b.x),Math.round(b.y));
    c.rotate(ang);
    c.imageSmoothingEnabled=false;
    const rim=this.myShotRim(b);

    // Bank shot: every bounce makes the bullet hit harder, so its trail grows longer and hotter
    // (orange, then red) with a spark ring, and players can read the danger at a glance.
    const heat=b.bonus?Math.min(4,b.bounces||0):0;
    if(heat>0&&!this.reduced){
      const hot=['#ffb347','#ff8a3d','#ff5a3c','#ff3b5c'][heat-1];
      const th=heat>=3?3:2;
      c.fillStyle=hot;c.globalAlpha*=.85;
      c.fillRect(-16-heat*5,-th>>1,12+heat*4,th);
      c.fillStyle='#fff3c4';c.fillRect(-10,-1,4,1);
      c.fillStyle=hot;c.fillRect(-7,-3-Math.min(2,heat>>1),3,1);c.fillRect(-7,2+Math.min(2,heat>>1),3,1);
      c.globalAlpha/=.85;
    }
    // Subtle tapered high-velocity air/tracer streak behind the slug (NOT a glowing plasma orb!)
    const trailLen=rapid?12:16;
    c.fillStyle='rgba(255, 232, 178, 0.22)';
    c.fillRect(-trailLen-4,-1,trailLen,2);
    c.fillStyle='rgba(255, 246, 214, 0.42)';
    c.fillRect(-9,-1,5,2);

    // Your own bullet: a 1px light rim just outside the ink outline.
    if(rim){
      c.fillStyle=rim;
      c.fillRect(-6,-3,1,6);c.fillRect(-5,-4,9,8);c.fillRect(4,-3,3,6);c.fillRect(7,-2,1,4);c.fillRect(8,-1,1,2);
    }
    // Dark 1px pixel ink outline around elongated bullet slug
    c.fillStyle='#14101d';
    c.fillRect(-5,-3,9,6);
    c.fillRect(4,-2,3,4);
    c.fillRect(7,-1,1,2);

    // Metallic brass casing (rear) + copper-jacketed conical nose (front)
    c.fillStyle='#8c5d23'; // dark brass underside
    c.fillRect(-4,0,7,2);
    c.fillStyle='#d9a441'; // warm brass body
    c.fillRect(-4,-2,7,2);
    c.fillStyle='#e88235'; // copper-jacketed ogive nose
    c.fillRect(3,-1,3,2);
    c.fillStyle='#ffe89c'; // crisp metallic specular highlight along top edge
    c.fillRect(-3,-2,5,1);
    c.fillStyle='#fffaf0'; // bright pointed tip glint
    c.fillRect(5,-1,2,1);

    // Subtle steel rim groove at bullet rear
    c.fillStyle='#594c66';
    c.fillRect(-4,-2,1,4);
    c.restore();
  }

  beam(b){
    const c=this.ctx;
    c.save();c.lineJoin='round';c.lineCap='round';c.beginPath();
    for(const q of b.points)c.lineTo(q.x,q.y);
    c.globalAlpha=Math.min(1,b.ttl*8);
    c.strokeStyle='#ff318a50';c.lineWidth=11;c.stroke();
    c.strokeStyle='#ff3195';c.lineWidth=5;c.stroke();
    c.strokeStyle='#fff7e1';c.lineWidth=2;c.stroke();
    c.restore();
  }

  // RC Combat Drone (Drone Chiến Đấu): hovering combat drone piloted by Kỹ Sư Drone,
  // with blast-radius preview ring, dotted aim guide for the pilot, signal tether, and 10s timer bar!
  drone(m,players,t){
    const c=this.ctx, ss=window.SpriteSheets, spec=ss?.manifest?.characters?.['ky-su-drone']?.bigdrone;
    const D=window.Engine?.DRONE||{life:10,hp:3,radius:60};
    const rem=Math.max(0,(D.life||10)-(m.age||0)), frac=Math.max(0,Math.min(1,rem/(D.life||10)));
    const maxHp=Math.max(1,m.maxHp||D.hp||3), hp=Math.max(0,Math.min(maxHp,Number.isFinite(m.hp)?m.hp:maxHp));
    const urgent=rem<=2.2||hp<=1;
    const x=Math.round(m.x), y=Math.round(m.y), lift=16+Math.round(Math.sin(t*7+m.id)*2);
    const owner=players[m.owner];
    const isMine=m.owner===this.me||(this.me===-1&&owner&&!owner.bot);
    c.save();c.imageSmoothingEnabled=false;
    // Subtle cyan telemetry tether linking the stationary pilot to her drone
    if(isMine&&owner?.alive&&!this.reduced){
      c.save();
      c.strokeStyle='rgba(95, 210, 255, 0.22)';
      c.lineWidth=1.5;c.setLineDash([4,6]);c.lineDashOffset=-t*28;
      c.beginPath();c.moveTo(Math.round(owner.x),Math.round(owner.y-10));c.lineTo(x,y-lift);c.stroke();
      c.restore();
    }
    // Blast-radius preview circle (cyan dashed for pilot; warning red pulse for everyone in final 2.2s or at 1 HP!)
    if(isMine||urgent){
      c.save();
      const pulse=urgent?(0.55+0.45*Math.sin(t*18)):0.5;
      c.strokeStyle=urgent?'rgba(255, 92, 108, '+pulse.toFixed(2)+')':'rgba(95, 210, 255, 0.36)';
      c.fillStyle=urgent?'rgba(255, 70, 90, 0.11)':'rgba(95, 210, 255, 0.05)';
      c.lineWidth=urgent?2:1.5;c.setLineDash([6,5]);c.lineDashOffset=-t*18;
      c.beginPath();c.arc(x,y,D.radius||60,0,Math.PI*2);c.fill();c.stroke();
      c.restore();
    }
    // Short-range forward aim guide matching the twin plasma pellets' ~150px reach
    if(isMine){
      c.save();
      const maxR=(D.shotSpeed||360)*(D.shotLife||0.42);
      for(let k=1;k<=5;k++){
        const dist=14+(maxR-14)*(k/5);
        const gx=Math.round(x+Math.cos(m.a)*dist), gy=Math.round(y-lift+Math.sin(m.a)*dist);
        c.fillStyle=k===1?'#ffffff':'rgba(95, 210, 255, '+(0.82-k*0.12).toFixed(2)+')';
        c.fillRect(gx-1,gy-1,2,2);
      }
      c.restore();
    }
    // Ground shadow
    c.fillStyle='rgba(11, 8, 20, 0.38)';c.fillRect(x-10,y-1,20,3);c.fillRect(x-7,y-2,14,5);
    // Crisp cyan hover exhaust trail behind movement/heading
    if(!this.reduced&&m.age>.05){
      c.fillStyle='rgba(95, 210, 255, .32)';
      for(let k=1;k<=3;k++)c.fillRect(Math.round(x-Math.cos(m.a)*k*6)-1,Math.round(y-lift+4-Math.sin(m.a)*k*6)-1,k>2?2:3,k>2?2:3);
    }
    // Redesigned combat drone sprite
    c.save();
    if(spec&&ss.ready(spec.file)){
      const col=Math.floor(t*18)%spec.cols, flip=Math.cos(m.a)<0;
      c.translate(x,y-lift+spec.anchor[1]);
      if(flip)c.scale(-1,1);
      c.drawImage(ss.images[spec.file],col*spec.cellW,0,spec.cellW,spec.cellH,-spec.anchor[0],-spec.anchor[1],spec.cellW,spec.cellH);
    }else{
      c.fillStyle='#2d2c42';c.fillRect(x-8,y-lift-5,16,10);c.fillStyle='#e97b2e';c.fillRect(x-7,y-lift+1,14,2);
      c.fillStyle='#5fd2ff';c.fillRect(x-2,y-lift-3,4,3);
    }
    c.restore();
    // 3-pip HP bar above countdown bar (green 3/3 -> amber 2/3 -> flashing red 1/3 -> explodes on 3rd hit!)
    const bw=26, bx=x-bw/2, by=y-lift-14;
    const pipW=8, pipGap=1, hpY=by-6;
    c.fillStyle='#14101d';c.fillRect(bx-1,hpY-1,bw+2,6);
    const pipCol=hp<=1?(Math.floor(t*12)%2?'#ffffff':'#ff4d63'):hp===2?'#ffcf40':'#4ef2a1';
    for(let p=0;p<maxHp;p++){
      const px=bx+p*(pipW+pipGap);
      c.fillStyle=p<hp?pipCol:'#231f36';
      c.fillRect(px,hpY,pipW,4);
      if(p<hp){c.fillStyle='rgba(255,255,255,0.35)';c.fillRect(px,hpY,pipW,1);}
    }
    // Crisp 10-second detonation countdown bar right below the 3-pip HP bar
    c.fillStyle='#14101d';c.fillRect(bx-1,by-1,bw+2,5);
    c.fillStyle='#2b2640';c.fillRect(bx,by,bw,3);
    const barCol=rem<=1.5?(Math.floor(t*12)%2?'#ffffff':'#ff5268'):rem<=3?'#ffcf40':'#5fd2ff';
    c.fillStyle=barCol;c.fillRect(bx,by,Math.max(1,Math.round(bw*frac)),3);
    c.restore();
  }

  missile(m,players,t){
    if(m.drone){this.drone(m,players,t);return;}
    const c=this.ctx;
    const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    c.save();
    if(m.target>=0&&players[m.target]?.alive){
      const target=players[m.target];
      c.save(); c.translate(target.x,target.y);
      const r=24+Math.round(2*Math.sin(t*10));
      for(let j=0;j<4;j++){
        box('#530e25',r-1,r-10,4,13);box('#530e25',r-10,r-1,13,4);
        box('#ff5539',r,r-9,2,11);box('#ff5539',r-9,r,11,2);
        c.rotate(Math.PI/2);
      }
      c.restore();
    }else if(m.age<5){
      c.font='900 12px VN, sans-serif';c.textAlign='center';c.lineWidth=3;
      c.strokeStyle='#0c1236';c.fillStyle='#ffd370';
      const count=Math.ceil(5-m.age);
      c.strokeText(count,m.x,m.y-12);c.fillText(count,m.x,m.y-12);
    }
    c.translate(m.x,m.y);c.rotate(m.a);
    const flame=9+Math.round(3*Math.sin(t*52));
    box('#ff6019',-11-flame,-2,flame,4);
    box('#ff9e1e',-15,-3,6,6);box('#fff67f',-16,-1,7,2);
    box('#090e29',-11,-5,20,10);box('#090e29',9,-3,3,6);
    box('#f04b39',-10,-7,4,14);box('#f04b39',-6,-5,4,10);
    box('#b3cce2',-9,-3,16,6);box('#fffaf4',-9,-3,16,3);
    box('#ff4420',5,-3,4,6);box('#fa593a',9,-1,2,2);
    box('#ffac32',-7,-3,3,6);
    c.restore();
  }

  // Draw battle-royale shrinking electric Blue Zone & dashed White Next Safe Zone in world space
  drawZoneWorld(z,t){
    if(!z)return;
    const c=this.ctx;
    c.save();
    // Tint outside blue storm zone using evenodd rule
    c.fillStyle='rgba(35, 128, 255, 0.24)';
    c.beginPath();
    c.rect(0,0,this.worldW,this.worldH);
    c.arc(z.x,z.y,Math.max(1,z.r),0,Math.PI*2,true);
    c.fill('evenodd');

    // Electric blue zone wall
    c.strokeStyle='rgba(56, 189, 248, 0.92)';
    c.lineWidth=4;
    c.beginPath();c.arc(z.x,z.y,Math.max(1,z.r),0,Math.PI*2);c.stroke();
    c.strokeStyle='rgba(224, 242, 254, 0.65)';
    c.lineWidth=1.5;
    c.setLineDash([12,8]);
    c.lineDashOffset=-t*40;
    c.beginPath();c.arc(z.x,z.y,Math.max(1,z.r),0,Math.PI*2);c.stroke();

    // Dashed white Next Safe Zone circle
    if(z.nextR&&z.nextR<z.r-4){
      c.setLineDash([8,6]);
      c.lineDashOffset=0;
      c.strokeStyle='rgba(255, 255, 255, 0.72)';
      c.lineWidth=2;
      c.beginPath();c.arc(z.nextX,z.nextY,z.nextR,0,Math.PI*2);c.stroke();
    }
    c.restore();
  }

  // Đấu Đội bases: a tinted pad in the team's color with a moving dashed edge and a heal cross.
  drawBases(s,t){
    const c=this.ctx;
    for(const b of s.bases){
      const color=TEAM_COLORS[b.team]||'#ffffff';
      c.save();
      c.globalAlpha=.1;c.fillStyle=color;c.fillRect(b.x+12,b.y,b.w-12,b.h);
      c.globalAlpha=.85;c.strokeStyle=color;c.lineWidth=2;c.setLineDash([8,6]);c.lineDashOffset=-t*18;
      c.strokeRect(b.x+13,b.y+2,b.w-15,b.h-4);
      c.setLineDash([]);
      const cx=Math.round(b.x+b.w/2+(b.team==='A'?4:-4)), cy=Math.round(b.y+b.h/2);
      const pulse=.35+.25*Math.sin(t*3);
      // The healing pad: a ring in the floor around a cross.
      c.globalAlpha=.5;c.strokeStyle='#14101d';c.lineWidth=7;c.beginPath();c.arc(cx,cy+1,30,0,Math.PI*2);c.stroke();
      c.globalAlpha=.75;c.strokeStyle=color;c.lineWidth=3;c.beginPath();c.arc(cx,cy,30,0,Math.PI*2);c.stroke();
      c.lineWidth=2;for(const a of [0,1,2,3]){const q=a*Math.PI/2+t*.5;c.beginPath();c.arc(cx,cy,24,q,q+.9);c.stroke();}
      c.globalAlpha=pulse+.2;c.fillStyle=color;
      c.fillRect(cx-4,cy-13,8,26);c.fillRect(cx-13,cy-4,26,8);
      c.globalAlpha=pulse+.3;c.fillStyle='#ffffff';c.fillRect(cx-4,cy-13,8,2);c.fillRect(cx-13,cy-4,9,2);c.fillRect(cx+4,cy-4,9,2);
      c.globalAlpha=.9;c.font='900 11px VN, sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#14101d';
      const label='CĂN CỨ '+(TEAM_NAMES[b.team]||'');
      c.strokeText(label,cx,b.y+18);c.fillText(label,cx,b.y+18);
      c.restore();
    }
  }

  // Reusable Royale/Dungeon map renderer for both top-right corner radar & M full tactical map!
  drawTacticalMap(s,me,t,rx,ry,rw,rh,full=false){
    const c=this.ctx;
    const sx=rw/this.worldW, sy=rh/this.worldH;
    const explore=s.mode==='explore';
    const cols=s.cols||27;
    const isExplored=(x,y)=>{
      if(!this.exploredCells)return true;
      const gx=Math.max(0,Math.min(cols-1,Math.floor(x/64)));
      const gy=Math.max(0,Math.min((s.rows||19)-1,Math.floor(y/64)));
      return this.exploredCells[gx+gy*cols]===1;
    };
    c.save();
    // Outer frame
    c.fillStyle='#14101de6';
    c.fillRect(rx-4,ry-4,rw+8,rh+8);
    c.strokeStyle=explore?'#d6961e':'#6b6394';
    c.lineWidth=2;
    c.strokeRect(rx-2,ry-2,rw+4,rh+4);

    // Baked maze wall map
    c.drawImage(this.miniWalls,rx,ry,rw,rh);

    // Clip dynamic map overlays inside map box
    c.save();
    c.beginPath();c.rect(rx,ry,rw,rh);c.clip();

    // Teleport gates: a dot of the pair's colour at each end, joined by a dashed line on the big map.
    (s.portals||[]).forEach((g,k)=>{
      const col=GATE_COLORS[k%GATE_COLORS.length][1], ends=[[g.x,g.y],[g.tx,g.ty]].filter(([x,y])=>isExplored(x,y));
      if(full&&ends.length===2){
        c.strokeStyle=col+'99';c.lineWidth=1.5;c.setLineDash([3,4]);
        c.beginPath();c.moveTo(rx+g.x*sx,ry+g.y*sy);c.lineTo(rx+g.tx*sx,ry+g.ty*sy);c.stroke();c.setLineDash([]);
      }
      const r=full?4:2.5;
      for(const [x,y] of ends){c.fillStyle='#14101d';c.fillRect(rx+x*sx-r-1,ry+y*sy-r-1,2*r+2,2*r+2);c.fillStyle=col;c.fillRect(rx+x*sx-r,ry+y*sy-r,2*r,2*r);}
    });

    // Blue & White Safe Zones on map
    if(s.zone){
      const z=s.zone;
      c.fillStyle='rgba(35, 128, 255, 0.25)';
      c.beginPath();
      c.rect(rx,ry,rw,rh);
      c.arc(rx+z.x*sx,ry+z.y*sy,Math.max(1,z.r*sx),0,Math.PI*2,true);
      c.fill('evenodd');

      c.strokeStyle='#38bdf8';
      c.lineWidth=full?2.5:1.8;
      c.beginPath();c.arc(rx+z.x*sx,ry+z.y*sy,Math.max(1,z.r*sx),0,Math.PI*2);c.stroke();

      if(z.nextR&&z.nextR<z.r-4){
        c.strokeStyle='#ffffffcc';
        c.lineWidth=full?2:1.2;
        c.setLineDash([4,4]);
        c.beginPath();c.arc(rx+z.nextX*sx,ry+z.nextY*sy,z.nextR*sx,0,Math.PI*2);c.stroke();
        c.setLineDash([]);
      }
    }

    // Đấu Đội bases on the map.
    for(const b of s.bases||[]){
      c.fillStyle=TEAM_COLORS[b.team]+'55';
      c.fillRect(rx+b.x*sx,ry+b.y*sy,b.w*sx,b.h*sy);
    }

    // Fog of War overlay in Explore mode (before player/chest beacons!)
    if(this.fog){
      c.drawImage(this.fog,rx,ry,rw,rh);
    }

    // Current camera viewport box on map
    c.strokeStyle='rgba(255, 248, 235, 0.35)';
    c.lineWidth=1;
    c.strokeRect(rx+this.camX*sx,ry+this.camY*sy,960/(this.zoom||1)*sx,576/(this.zoom||1)*sy);

    // Loot pickups (only visible if explored in Explore mode)
    for(const item of s.items){
      if(explore&&!isExplored(item.x,item.y))continue;
      const col=bonuses[item.type]?.[1]||'#ffcf40';
      c.fillStyle=col;
      const sz=full?5:3;
      c.fillRect(Math.round(rx+item.x*sx-sz/2),Math.round(ry+item.y*sy-sz/2),sz,sz);
    }

    // Explore mode Golden Treasure Chests (pulsing gold beacons so players can hunt relics!)
    for(const ch of s.chests||[]){
      if(ch.opened)continue;
      const cx=rx+ch.x*sx, cy=ry+ch.y*sy;
      const sz=full?8:5;
      const pulse=0.55+0.45*Math.sin(t*5+ch.id);
      c.fillStyle='rgba(255, 207, 64, '+(0.25*pulse).toFixed(2)+')';
      c.beginPath();c.arc(cx,cy,sz+3,0,Math.PI*2);c.fill();
      c.fillStyle='#14101d';
      c.fillRect(Math.round(cx-sz/2-1),Math.round(cy-sz/2-1),sz+2,sz+2);
      c.fillStyle='#ffcf40';
      c.fillRect(Math.round(cx-sz/2),Math.round(cy-sz/2),sz,sz);
      c.fillStyle='#fff6b8';
      c.fillRect(Math.round(cx-1),Math.round(cy-1),2,2);
    }

    // The plane's flight path and the plane.
    if(s.plane){
      const pl=s.plane;
      c.strokeStyle='#14101d';c.lineWidth=full?4.5:3;
      c.beginPath();c.moveTo(rx+pl.x0*sx,ry+pl.y0*sy);c.lineTo(rx+pl.x1*sx,ry+pl.y1*sy);c.stroke();
      c.strokeStyle='#ffe875';c.lineWidth=full?2.5:1.5;c.setLineDash(full?[9,6]:[4,3]);c.lineDashOffset=-t*(full?18:8);
      c.beginPath();c.moveTo(rx+pl.x0*sx,ry+pl.y0*sy);c.lineTo(rx+pl.x1*sx,ry+pl.y1*sy);c.stroke();c.setLineDash([]);c.lineDashOffset=0;
      const px=rx+pl.x*sx, py=ry+pl.y*sy, k=full?9:6;
      c.save();c.translate(px,py);c.rotate(pl.a);
      c.fillStyle='#14101d';c.fillRect(-k-1,-2.5,2*k+2,5);c.fillRect(-2.5,-k-1,5,2*k+2);
      c.fillStyle='#fff3c4';c.fillRect(-k,-1.5,2*k,3);c.fillRect(-1.5,-k,3,2*k);c.fillRect(-k,-k*.45,2.5,k*.9);
      c.restore();
      if(full&&s.players[me]?.air==='plane'){c.font='900 11px VN, sans-serif';c.textAlign='center';c.fillStyle='#ffe875';c.fillText('BẠN',px,py-13);}
    }
    // Big island: foes show only when near you (as the bots know only near foes).
    const meNow=s.players[me], near=this.worldW*this.worldH>30e6&&meNow?.alive&&s.mode==='royale'?1500:0;
    // All living fighters on radar (hidden in fog if unexplored mob in Explore mode!)
    s.players.forEach((p,i)=>{
      if(!p.alive||!this.seen(p,i)||p.away)return;
      if(p.air==='plane')return;  // aboard: the plane shows them
      if(near&&i!==me&&Math.hypot(p.x-meNow.x,p.y-meNow.y)>near)return;
      const isAlly=p.team==='hero'&&s.players[me]?.team==='hero';
      const teamColor=s.mode==='team'&&TEAM_COLORS[p.team];
      if(explore&&i!==me&&!isAlly&&!isExplored(p.x,p.y))return;
      const px=rx+p.x*sx, py=ry+p.y*sy;
      if(i===me){
        c.fillStyle='rgba(255, 232, 117, 0.28)';
        c.beginPath();
        c.moveTo(px,py);
        c.arc(px,py,full?24:15,p.a-0.42,p.a+0.42);
        c.closePath();
        c.fill();
        c.fillStyle='#14101d';
        c.beginPath();c.arc(px,py,full?6.5:4.8,0,Math.PI*2);c.fill();
        c.fillStyle='#ffffff';
        c.beginPath();c.arc(px,py,full?4.5:3.2,0,Math.PI*2);c.fill();
        if(full){
          c.font='900 11px VN, sans-serif';c.textAlign='center';c.fillStyle='#ffe875';
          c.fillText('BẠN',px,py-9);
        }
      }else{
        const r=full?4.5:3;
        c.fillStyle='#14101d';
        c.beginPath();c.arc(px,py,r+1.5,0,Math.PI*2);c.fill();
        c.fillStyle=teamColor||(isAlly?'#64f4ff':'#ff4d6d');
        c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.fill();
        if(full&&(isAlly||teamColor)){
          c.font='900 11px VN, sans-serif';c.textAlign='center';c.fillStyle=teamColor||'#64f4ff';
          c.fillText(p.name,px,py-9);
        }
      }
    });
    c.restore();

    // Map grid labels (A-H / 1-6 on mega-map, A-F / 1-4 on medium map)
    if(full){
      c.font='900 12px VN, sans-serif';
      c.fillStyle='#b2aacf';
      c.textAlign='center';
      const letters='ABCDEFGHIJ'.slice(0,this.gridCols).split('');
      letters.forEach((ch,i)=>c.fillText(ch,rx+(i+0.5)*rw/this.gridCols,ry-9));
      c.textAlign='right';
      for(let i=0;i<this.gridRows;i++)c.fillText(String(i+1),rx-9,ry+(i+0.5)*rh/this.gridRows+4);
    }else{
      // Compact footer strip on corner minimap
      c.fillStyle='rgba(20, 16, 29, 0.88)';
      c.fillRect(rx-2,ry+rh+4,rw+4,20);
      c.strokeStyle=explore?'#d6961e':'#554e78';c.lineWidth=1.5;
      c.strokeRect(rx-2,ry+rh+4,rw+4,20);
      c.font='900 11px VN, sans-serif';
      c.textAlign='left';c.fillStyle='#ffcf40';
      if(explore){
        c.fillText('Rương: '+(s.chestsOpened||0)+'/'+(s.chestGoal||5),rx+5,ry+rh+18);
      }else if(s.teamScore){
        const left='Xanh '+s.teamScore.A+' ', dash='– ';
        c.fillStyle=TEAM_COLORS.A;c.fillText(left,rx+5,ry+rh+18);
        const w=c.measureText(left).width;
        c.fillStyle='#b2aacf';c.fillText(dash,rx+5+w,ry+rh+18);
        c.fillStyle=TEAM_COLORS.B;c.fillText(s.teamScore.B+' Đỏ',rx+5+w+c.measureText(dash).width,ry+rh+18);
      }else if(s.zone){
        const zTxt=s.phase==='lobby'?'Sảnh chờ · '+Math.ceil(s.time)+'s':s.zone.shrinking?'Bo '+s.zone.stage+' ĐANG THU!':'Bo '+s.zone.stage+' · '+Math.ceil(s.zone.wait)+'s';
        c.fillStyle=s.zone.shrinking?'#64f4ff':'#ffcf40';
        c.fillText(zTxt,rx+5,ry+rh+18);
      }else{
        const alive=s.players.filter(p=>p.alive).length;
        c.fillText('Còn sống: '+alive+'/'+s.players.length,rx+5,ry+rh+18);
      }
      c.textAlign='right';c.fillStyle='#7dd3fc';
      c.fillText('[M] Map',rx+rw-5,ry+rh+18);
    }
    c.restore();
  }

  draw(s,me,dt,t){
    this.me=me;
    this.s=s;
    this.lastDt=dt;
    this.hearts=s.hearts||0;
    // Zoomed in on your own hero; a shared screen (me === -1) keeps the whole arena in view.
    // Further out on the plane and under the canopy, so you can pick a landing spot.
    const sky=s.players[me]?.alive&&(s.players[me].air==='plane'||s.players[me].air==='chute')?s.players[me]:null;
    // It sinks with your hero: the island grows under you, fast in free fall, slowly under the canopy.
    const goalZ=me===-1?1:Skydive.zoom(CAMERA_ZOOM,sky?.air==='plane'?1:sky?Skydive.height(sky.alt??1):0);
    this.zoomNow=this.round===s.round&&this.zoomNow?this.zoomNow+(goalZ-this.zoomNow)*(1-Math.exp(-dt*(sky?.air==='chute'?14:2.5))):goalZ;
    const Z=this.zoom=Math.abs(this.zoomNow-goalZ)<0.003?goalZ:this.zoomNow;
    // The height this zoom stands for: what is in the sky is drawn as seen from there.
    this.viewH=me===-1?0:Math.max(0,(CAMERA_ZOOM/Z-1)/Skydive.DEPTH);
    const VW=960/Z, VH=576/Z;
    const camGoal=p=>({x:Math.max(0,Math.min(this.worldW-VW,p.x-VW/2)),y:Math.max(0,Math.min(this.worldH-VH,p.y-VH/2))});
    if(this.round!==s.round){
      this.bake(s);this.round=s.round;this.particles.length=0;this.labels.length=0;this.slams.length=0;this.waves.length=0;this.excaliburs.length=0;this.ghosts.length=0;this.dashFx.length=0;this.blinkFrom={};this.puppetPos={};this.jumpers={};this.cloths=[];this.attackAlert=null;
      this.tracks=s.players.map(p=>({x:p.x,y:p.y,dist:0,kick:0}));
      const focus=s.players[me]?.alive?s.players[me]:s.players.find(p=>p.alive)||s.players[0];
      if(focus){const g=camGoal(focus);this.camX=g.x;this.camY=g.y;}
    }
    const c=this.ctx;
    this.trackSky(s,me,dt,t);
    for(const e of s.events)this.burst(e);
    if(this.fog)this.revealFog(s);

    // Smooth camera following local player's piloted RC drone (or local hero / survivor while spectating)
    const meP=s.players[me];
    const myDrone=meP?.alive&&meP.piloting?(s.missiles||[]).find(m=>m.drone&&m.owner===me):null;
    const target=myDrone||(meP?.alive?meP:(meP?.team&&s.players.find(p=>p.alive&&p.team===meP.team))||s.players.find(p=>p.alive));
    if(target&&(this.worldW>VW||this.worldH>VH)){
      // In the sky, look at where the hero is drawn, not at the ground below; under the canopy a bit higher.
      const up=target.air==='chute'?Skydive.height(target.alt??0):0, open=target.air==='chute'?Math.max(0,Math.min(1,Skydive.opening(target.alt)*2)):0;
      const g=camGoal(target.air==='chute'?{x:target.x,y:target.y-Skydive.lift(up,target.y)-26*open*Math.min(1,up*12)}:
        target.air==='plane'&&s.plane?{x:s.plane.x,y:s.plane.y-Skydive.lift(1,s.plane.y)}:target);
      const smooth=1-Math.exp(-dt*10);
      this.camX+=(g.x-this.camX)*smooth;
      this.camY+=(g.y-this.camY)*smooth;
    }else if(!target||Z===1){
      this.camX=0; this.camY=0;
    }
    this.camX=Math.max(0,Math.min(Math.max(0,this.worldW-VW),this.camX));
    this.camY=Math.max(0,Math.min(Math.max(0,this.worldH-VH),this.camY));

    // Snap the camera to whole screen pixels so the pixel art stays crisp while scrolling.
    const camX=Math.round(this.camX*Z)/Z, camY=Math.round(this.camY*Z)/Z;
    const inView=(x,y,pad=90)=>x>=camX-pad&&x<=camX+VW+pad&&y>=camY-pad&&y<=camY+VH+pad;

    c.save();
    if(this.shake>0){
      const jitter=()=>Math.round((Math.random()-.5)*24*this.shake);
      c.translate(jitter(),jitter());this.shake-=dt;
    }
    // Apply camera zoom + offset & draw ONLY the visible ground slice (super fast on 65x45!)
    c.imageSmoothingEnabled=false;
    c.scale(Z,Z);
    c.translate(-camX,-camY);
    const sliceW=Math.min(Math.ceil(VW)+2,this.worldW), sliceH=Math.min(Math.ceil(VH)+2,this.worldH);
    const sx0=Math.max(0,Math.min(this.worldW-sliceW,camX));
    const sy0=Math.max(0,Math.min(this.worldH-sliceH,camY));
    this.blitGround(c,sx0,sy0,sliceW,sliceH,t);
    // Cloud shadows on the grass fade out with height, where the haze and the clouds themselves take over.
    if(this.viewH<.6){c.globalAlpha=1-this.viewH/.6;this.drawClouds(c,sx0,sy0,sliceW,sliceH,t);c.globalAlpha=1;}
    this.drawPortals(s,t,inView);
    if(s.bases)this.drawBases(s,t);

    // Golden Treasure Chests (Explore mode)
    for(const ch of s.chests||[]){
      if(inView(ch.x,ch.y,60))this.drawChest(ch,t);
    }
    // Power-up pickups
    for(const item of s.items){
      if(!inView(item.x,item.y,50))continue;
      const icon=this.sprites.pickups[item.type];
      if(icon)c.drawImage(icon,item.x-23,item.y-23+Math.round(Math.sin(t*3+item.x)*2));
    }
    // Javelins stuck in walls or dropped on the ground (Lao Thủ), fading out over their last half second.
    for(const sp of s.spears||[]){
      if(!inView(sp.x,sp.y,30))continue;
      if(sp.ground){
        // Lying flat: a thin shadow under it.
        c.save();c.globalAlpha=Math.min(1,sp.ttl/.5)*.45;c.translate(Math.round(sp.x),Math.round(sp.y+3));c.rotate(sp.a);
        c.fillStyle='#0b0814';c.fillRect(-11,-1,22,2);c.restore();
        this.drawJavelin(sp.x,sp.y,sp.a,0,Math.min(1,sp.ttl/.5)*.85);
      }else this.drawJavelin(sp.x,sp.y,sp.a,2,Math.min(1,sp.ttl/.5));
    }
    // Thiên Thương Giáng & Rối Sư Q3 Hợp Kích Mũi Khoan: landing target reticles on the ground!
    const leap=window.Engine?.LEAP, pup=window.Engine?.PUPPET;
    for(let i=0;i<s.players.length;i++){
      const p=s.players[i];
      if(!p.alive||!p.air||!Number.isFinite(p.leapX))continue;
      c.save();
      if(p.air==='drillUp'||p.air==='drillDown'){
        const r=pup?.drillRadius||68;
        const prog=p.air==='drillDown'?Math.max(0,Math.min(1,1-p.skillTime/(pup?.drillDive||.34))):0.25*(1-p.skillTime/(pup?.drillRise||.26));
        c.fillStyle='rgba(168, 85, 247, '+(.12+.22*prog).toFixed(3)+')';
        c.beginPath();c.arc(p.leapX,p.leapY,r,0,Math.PI*2);c.fill();
        c.strokeStyle='#e2c27a';c.lineWidth=2;c.setLineDash([7,4]);c.lineDashOffset=-t*42;c.stroke();
        c.setLineDash([]);c.strokeStyle='#fff0ac';c.lineWidth=1.8;
        c.beginPath();c.arc(p.leapX,p.leapY,r*Math.max(.12,prog),0,Math.PI*2);c.stroke();
      }else if(leap&&p.air==='down'){
        const prog=1-p.skillTime/leap.dive;
        c.fillStyle='rgba(255, 70, 90, '+(.14+.2*prog).toFixed(3)+')';
        c.beginPath();c.arc(p.leapX,p.leapY,leap.radius,0,Math.PI*2);c.fill();
        c.strokeStyle='#ff5a6e';c.lineWidth=2;c.setLineDash([6,4]);c.stroke();
        c.setLineDash([]);c.beginPath();c.arc(p.leapX,p.leapY,leap.radius*Math.max(.1,prog),0,Math.PI*2);c.stroke();
      }else if(leap){
        const grow=p.air==='up'?Math.min(1,.4+.6*(1-p.skillTime/leap.rise)):1;
        c.fillStyle='rgba(142, 226, 190, .07)';
        c.beginPath();c.arc(p.x,p.y,leap.range*grow,0,Math.PI*2);c.fill();
        c.strokeStyle='rgba(142, 226, 190, .65)';c.lineWidth=2;c.setLineDash([8,6]);c.lineDashOffset=-t*20;c.stroke();
        // The landing mark only for the one aiming it.
        if(i===me||(me===-1&&!p.bot)){
          c.setLineDash([]);c.strokeStyle='#ffcf40';c.lineWidth=2;
          c.beginPath();c.arc(p.leapX,p.leapY,leap.radius,0,Math.PI*2);c.stroke();
          c.beginPath();c.moveTo(p.leapX-8,p.leapY);c.lineTo(p.leapX+8,p.leapY);c.moveTo(p.leapX,p.leapY-8);c.lineTo(p.leapX,p.leapY+8);c.stroke();
          c.globalAlpha=.5;c.setLineDash([3,5]);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.leapX,p.leapY);c.stroke();
        }
      }
      c.restore();
    }
    for(let i=0;i<s.players.length;i++){
      const p=s.players[i];
      if(p.alive&&!p.air&&!p.piloting&&(i===me||me===-1)&&s.phase==='play')this.guide(p,s.walls);
    }
    if(this.skillAim&&me>=0&&s.phase==='play')this.drawSkillAim(s.players[me],this.skillAim,t);
    this.drawSlams(dt);
    this.drawWaves(dt);
    this.drawExcaliburs(dt);
    this.drawGhosts(dt);
    // Lên Dây: a puppet higher on screen than its master is drawn behind him, a lower one in front.
    s.players.forEach((p,i)=>{if(p.puppet&&p.puppet.y<=p.y&&inView(p.puppet.x,p.puppet.y,90))this.drawPuppet(p,i,t);});
    this.drawTorches(t,inView);
    if(s.yard&&s.phase==='lobby')this.drawYard(s.yard,t);
    if(this.cloths.length)this.drawCloths(dt,inView);
    s.players.forEach((p,i)=>{
      if(p.away||p.air==='plane'||p.air==='chute')return;  // not here yet / aboard / in the sky (drawSky)
      if(!inView(p.x,p.y,110)||!this.seen(p,i))return;
      this.tank(p,i,i===me,s.phase==='countdown',t,dt);
      if(p.alive&&!p.air&&this.waterCells?.length&&this.landAt(Math.floor(p.x/64),Math.floor(p.y/64))==='w')this.wade(p,t);
    });
    this.drawBushes(s,inView);
    s.players.forEach((p,i)=>{if(p.puppet&&p.puppet.y>p.y&&inView(p.puppet.x,p.puppet.y,90))this.drawPuppet(p,i,t);});
    for(const b of s.bullets){
      if(!inView(b.x,b.y,30))continue;
      this.drawBullet(b);
    }
    this.drawRings(s,t,inView);
    for(const m of s.missiles||[]){
      if(inView(m.x,m.y,80))this.missile(m,s.players,t);
    }
    for(const b of s.beams||[])this.beam(b);
    this.drawBlasts(dt);
    let n=0;
    for(const p of this.particles){
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.ttl-=dt;
      if(p.ttl<=0)continue;
      if(inView(p.x,p.y,20)){
        const size=Math.ceil(p.size*Math.min(1,p.ttl*6));
        c.fillStyle=p.color;c.fillRect(Math.round(p.x),Math.round(p.y),size,size);
      }
      this.particles[n++]=p;
    }
    this.particles.length=n;
    n=0;
    c.font='900 12px VN, sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#14101d';
    for(const l of this.labels){
      l.ttl-=dt;l.y-=24*dt;
      if(l.ttl<=0)continue;
      c.globalAlpha=Math.min(1,l.ttl*3);
      c.strokeText(l.text,l.x,l.y);c.fillStyle=l.color;c.fillText(l.text,l.x,l.y);
      this.labels[n++]=l;
    }
    c.globalAlpha=1;
    this.labels.length=n;
    if(s.phase!=='lobby')this.drawZoneWorld(s.zone,t);
    this.drawSky(s,me,t,dt,inView,target);
    c.restore();

    this.drawLight(s,target,Z,camX,camY,t);

    this.areaBanner(s,meP,dt);
    this.mapTitle(s);
    this.dropBanner(s,meP,t);
    this.attackAlertBanner(s,meP,dt,t);

    // Đấu Đội: fallen, counting down to the respawn.
    if(s.mode==='team'&&meP&&!meP.alive&&s.phase==='play'&&meP.wait>0){
      c.save();
      c.fillStyle='rgba(10, 8, 18, 0.55)';c.fillRect(0,232,960,86);
      c.font='900 30px VN, sans-serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#14101d';
      const txt='HỒI SINH SAU '+Math.ceil(meP.wait);
      c.strokeText(txt,480,276);c.fillStyle=TEAM_COLORS[meP.team]||'#ffcf40';c.fillText(txt,480,276);
      c.font='700 13px VN, sans-serif';c.fillStyle='#d8d2f0';
      c.fillText('Bạn sẽ quay lại ở căn cứ đội mình, bất tử 2,5 giây',480,302);
      c.restore();
    }

    // Screen-space Corner Minimap & Full M Tactical Map (when the map is bigger than the view)
    if(this.worldW>VW+1||this.worldH>VH+1){
      const mw=184, mh=Math.round(mw*this.worldH/this.worldW);
      const mx=960-mw-14, my=14;
      this.minimapRect={x:mx,y:my,w:mw,h:mh+24};
      if(this.showMap){
        c.save();
        c.fillStyle='rgba(10, 8, 18, 0.8)';
        c.fillRect(0,0,960,576);
        const fw=Math.min(640,Math.round(410*this.worldW/this.worldH));
        const fh=Math.round(fw*this.worldH/this.worldW);
        const fx=Math.round((960-fw)/2), fy=Math.round((576-fh)/2)+12;
        c.font='900 16px VN, sans-serif';c.textAlign='center';c.fillStyle='#ffcf40';
        if(s.mode==='explore'){
          c.fillText('BẢN ĐỒ THÁM HIỂM · TẦNG '+s.round+' · RƯƠNG '+(s.chestsOpened||0)+'/'+(s.chestGoal||5),480,fy-24);
        }else if(s.teamScore){
          c.fillText('BẢN ĐỒ ĐẤU ĐỘI · XANH '+s.teamScore.A+' – '+s.teamScore.B+' ĐỎ · CHẠM '+(s.goal||15)+' MẠNG THẮNG',480,fy-24);
        }else{
          const alive=s.players.filter(p=>p.alive).length;
          const bo=s.zone?' · VÒNG BO '+s.zone.stage:'';
          c.fillText('BẢN ĐỒ CHIẾN THUẬT · CÒN SỐNG '+alive+'/'+s.players.length+bo,480,fy-24);
        }
        this.drawTacticalMap(s,me,t,fx,fy,fw,fh,true);
        this.drawLandmarks(s,fx,fy,fw/this.worldW,fh/this.worldH);
        c.font='700 12px VN, sans-serif';c.fillStyle='#b2aacf';
        const legend=s.mode==='explore'
          ?'Nhấn [M] hoặc nhấp bản đồ để đóng · Ô vuông vàng = Rương Kho Báu · Chấm đỏ = Lính Gác'
          :s.teamScore?'Nhấn [M] hoặc nhấp bản đồ để đóng · Ô màu ở hai mép = căn cứ (hồi máu đội nhà, đốt máu địch)'
          :'Nhấn [M] hoặc nhấp bản đồ để đóng · Vòng xanh = Vòng Bo · Vòng trắng = Khu an toàn tiếp theo';
        c.fillText(legend,480,fy+fh+22);
        // Terrain that changes play, with its map colour.
        const keys=[['b','Bụi cỏ: nấp',this.bushCells?.length],['w','Nước: đi chậm',this.waterCells?.length]].filter(k=>k[2]);
        if(keys.length){
          c.font='700 11px VN, sans-serif';
          const widths=keys.map(k=>c.measureText(k[1]).width+22);
          let x=480-widths.reduce((a,b)=>a+b+14,-14)/2;
          keys.forEach(([ch,label],k)=>{
            c.fillStyle='#14101d';c.fillRect(x-1,fy+fh+31,14,12);
            c.fillStyle=MINI_COLORS[ch];c.fillRect(x,fy+fh+32,12,10);
            c.fillStyle='#b2aacf';c.textAlign='left';c.fillText(label,x+18,fy+fh+41);
            x+=widths[k]+14;
          });
          c.textAlign='center';
        }
        c.restore();
      }else{
        this.drawTacticalMap(s,me,t,mx,my,mw,mh,false);
      }
    }else{
      this.minimapRect=null;
    }
  }
}
