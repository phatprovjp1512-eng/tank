// Light, paint, shadow, deep shadow. The HUD uses the light swatch.
const paints = [
  ['#cdff52', '#85d92c', '#48941f', '#205023'],
  ['#ff996f', '#ff4a3a', '#c5233a', '#732344'],
  ['#7afaff', '#27bffa', '#2874d2', '#243c8d'],
  ['#fff285', '#ffbd1f', '#ed7713', '#9e401a']
];
const bonuses = {
  shield: ['Khiên','#4ee6ff',10],
  speed: ['Tăng tốc','#ffdc44',8],
  triple: ['Đạn ba hướng','#cf96ff',8],
  laser: ['Laser','#ff528e',0],
  seeker: ['Tên lửa tự dò','#ff8c46',0],
  rapid: ['Liên thanh','#92f353',6],
  ghost: ['Bóng ma','#80ffe2',4]
};

class Arena {
  constructor(canvas,sound){
    this.ctx=canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled=false;
    this.sound=sound;
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.particles=[];
    this.lastId=0;
    this.shake=0;
    this.camX=0;
    this.camY=0;
    this.worldW=960;
    this.worldH=576;
    this.showMap=false;
    this.minimapRect=null;
    this.sprites=Arena.sprites??=Arena.buildSprites();
  }

  // Chunky Soul Knight pixel-art heart (9x8 grid)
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
      ghost:['...###...','..#@@@#..','.#@@@@@#.','.@@.@@.@.','.@@.@@.@.','.@@@@@@@.','.#######.','.##.#.##.','.#.....#.']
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

  // Bake entire Soul Knight pixel dungeon maze (compact or giant 31x21!) + fast minimap wall cache.
  bake(state){
    const W=this.worldW=state.worldW||960;
    const H=this.worldH=state.worldH||576;
    this.ground=document.createElement('canvas');
    this.ground.width=W; this.ground.height=H;
    const c=this.ground.getContext('2d');
    c.imageSmoothingEnabled=false;
    const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    let seed=state.round*97+13;
    const rand=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed>>>12)%n};

    // Flagstone dungeon floor
    box('#1c192c',0,0,W,H);
    for(let y=0;y<H;y+=32)for(let x=0;x<W;x+=32){
      const tone=['#2a2640','#2d2945','#27233b','#2b2742'][rand(4)];
      box(tone,x+1,y+1,30,30);
      box('#383354',x+2,y+1,28,2);
      box('#221e33',x+1,y+29,30,2);
      if(!rand(7)){
        const cx=x+6+rand(14), cy=y+8+rand(12);
        box('#1c192c',cx,cy,6,2); box('#1c192c',cx+4,cy+2,4,2);
      }else if(!rand(10)){
        box(rand(3)?'#3f3a5e':'#2f5946',x+6+rand(18),y+6+rand(18),3,3);
      }
    }

    // Cast shadows under walls
    for(const {x,y,w,h} of state.walls){
      box('rgba(11, 8, 20, 0.56)',x+2,y+4,w+2,h+5);
    }

    // 3D-depth pixel stone walls
    for(const {x,y,w,h} of state.walls){
      box('#14101d',x-1,y-1,w+2,h+2);
      const capH=Math.max(4,Math.min(h-5,Math.round(h*0.58)));
      box('#383354',x,y+capH,w,h-capH);
      box('#28243d',x,y+h-3,w,3);
      for(let bx=x+12;bx<x+w-4;bx+=16)box('#1c192c',bx,y+capH,2,h-capH);
      box('#625b85',x,y,w,capH);
      box('#857dad',x+1,y+1,Math.max(0,w-2),2);
      box('#4c466b',x,y+capH-2,w,2);
      if(w>h){
        for(let sx=x+24;sx<x+w-8;sx+=28)box('#494366',sx,y+1,2,capH-2);
      }else{
        for(let sy=y+24;sy<y+h-8;sy+=28)box('#494366',x+1,sy,w-2,2);
      }
    }

    // Warm perimeter torches spaced around the fortress
    for(let tx=96;tx<W-64;tx+=320){
      for(const ty of [4,H-8]){
        c.fillStyle='rgba(255, 174, 66, 0.14)';
        c.beginPath();c.arc(tx,ty,28,0,Math.PI*2);c.fill();
        box('#14101d',tx-5,ty-3,10,6);
        box('#ff9633',tx-3,ty-2,6,4);
        box('#ffe875',tx-2,ty-1,4,2);
      }
    }

    // Pre-render crisp minimap maze cache (for both corner PUBG minimap & M full tactical map!)
    const mw=360, mh=Math.round(360*H/W);
    this.miniWalls=document.createElement('canvas');
    this.miniWalls.width=mw; this.miniWalls.height=mh;
    const mc=this.miniWalls.getContext('2d');
    mc.fillStyle='#191629';
    mc.fillRect(0,0,mw,mh);
    const sx=mw/W, sy=mh/H;
    // Subtle sector grid lines
    mc.strokeStyle='rgba(178, 170, 207, 0.14)';
    mc.lineWidth=1;
    for(let gx=1;gx<6;gx++){
      const x=Math.round(gx*mw/6)+0.5;
      mc.beginPath();mc.moveTo(x,0);mc.lineTo(x,mh);mc.stroke();
    }
    for(let gy=1;gy<4;gy++){
      const y=Math.round(gy*mh/4)+0.5;
      mc.beginPath();mc.moveTo(0,y);mc.lineTo(mw,y);mc.stroke();
    }
    // Crisp maze walls
    mc.fillStyle='#6c6591';
    for(const w of state.walls){
      mc.fillRect(Math.floor(w.x*sx),Math.floor(w.y*sy),Math.max(2,Math.ceil(w.w*sx)),Math.max(2,Math.ceil(w.h*sy)));
    }
  }

  burst({id,x,y,type,player}){
    if(id<=this.lastId)return;
    this.lastId=id;
    this.sound(type);
    const boom=type==='explode', hit=type==='hit', skill=type==='skill', flash=['shoot','laser','seeker'].includes(type);
    if(boom&&!this.reduced)this.shake=.18;
    else if(hit&&!this.reduced)this.shake=.09;
    if(flash&&this.tracks[player])this.tracks[player].kick=.12;
    const colors=boom||flash?['#fff','#ffe562','#ff9229','#ff4747']:
      hit?['#fff','#ff8095','#ff3859','#ffe562']:
      skill?['#fff','#c2f3ff','#64f4ff','#2b82d9']:
      ['#fff',paints[player%4]?.[0]||'#64f4ff'];
    const count=boom?34:skill?20:hit?14:flash?6:4;
    for(let i=0;i<count;i++){
      const a=Math.random()*6.28, speed=(.25+Math.random())*(boom?170:skill?125:hit?115:78);
      this.particles.push({x,y,vx:speed*Math.cos(a),vy:speed*Math.sin(a),ttl:Math.random()*(boom ? .55 : .26)+.06,
        color:colors[i%colors.length],size:boom?8:hit||skill?5:4});
    }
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
    const bonus=bonuses[p.power];
    if(bonus){
      const [,color,duration]=bonus;
      c.strokeStyle=color;c.lineWidth=2.5;
      const fraction=duration?Math.min(1,p.powerTime/duration):1;
      c.beginPath();c.arc(0,0,26,-Math.PI/2,Math.PI*(2*fraction-.5));
      c.stroke();
      if(p.power==='speed'&&!this.reduced){
        c.save();c.rotate(body);
        c.fillStyle='#ffe159aa';
        c.fillRect(-26,-9,9,3);c.fillRect(-26,6,9,3);
        c.restore();
      }
      if(p.power==='shield'){
        c.beginPath();c.arc(0,0,24,0,Math.PI*2);
        c.fillStyle='#55e3ff30';c.fill();
        c.strokeStyle='#e0f2fe';c.lineWidth=2;c.stroke();
      }
    }
    c.save();
    if(p.power==='ghost')c.globalAlpha=.54+.12*Math.sin(t*5);
    else if(p.invuln>0&&Math.floor(t*20)%2===0)c.globalAlpha=.45;
    const heroScale=(p.tankId==='boss'||ci===3)?1.45:1.3;
    c.scale(heroScale,heroScale);
    window.HeroArt.drawHeroSprite(c, p.tankId||ci, {
      aimAngle:p.a, walk:tr.dist*0.22, moving:moved>0.08,
      frame:Math.floor(t*7), recoil:tr.kick/0.12, time:t,
      shield:p.skillTime>0?p.skillTime/5:0, showShadow:true
    });
    c.restore();

    const maxHp=p.maxHp||1;
    const hp=p.hp??(p.alive?maxHp:0);
    const heartsY=p.y<54?32:-35;
    if(maxHp>1){
      const spacing=12;
      const startX=-((maxHp-1)*spacing)/2;
      for(let h=0;h<maxHp;h++){
        Arena.drawHeart(c,startX+h*spacing,heartsY,h<hp);
      }
    }

    const labelY=p.y<54?48:(maxHp>1?-48:-38);
    if(countdown||p.tankId==='boss'){
      c.font='900 12px VN, sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle=ink;
      const label=focus?'BẠN':p.name;
      c.strokeText(label,0,labelY,118);c.fillStyle=light;c.fillText(label,0,labelY,118);
    }
    if(focus&&!countdown){
      const ay=Math.round((maxHp>1?-47:-36)+Math.sin(t*5)*1.5);
      c.fillStyle=ink;c.fillRect(-5,ay-1,10,4);c.fillRect(-3,ay+3,6,3);
      c.fillStyle='#ffe159';c.fillRect(-4,ay,8,2);c.fillRect(-2,ay+2,4,2);
    }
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

  missile(m,players,t){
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

  // Draw PUBG-style shrinking electric Blue Zone & dashed White Next Safe Zone in world space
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

  // Reusable PUBG map renderer for both top-right corner radar & M full tactical map!
  drawTacticalMap(s,me,t,rx,ry,rw,rh,full=false){
    const c=this.ctx;
    const sx=rw/this.worldW, sy=rh/this.worldH;
    c.save();
    // Outer frame
    c.fillStyle='#14101de6';
    c.fillRect(rx-4,ry-4,rw+8,rh+8);
    c.strokeStyle='#6b6394';
    c.lineWidth=2;
    c.strokeRect(rx-2,ry-2,rw+4,rh+4);

    // Baked maze wall map
    c.drawImage(this.miniWalls,rx,ry,rw,rh);

    // Clip dynamic map overlays inside map box
    c.save();
    c.beginPath();c.rect(rx,ry,rw,rh);c.clip();

    // Blue & White PUBG Safe Zones on map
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

    // Current camera viewport box on map
    c.strokeStyle='rgba(255, 248, 235, 0.35)';
    c.lineWidth=1;
    c.strokeRect(rx+this.camX*sx,ry+this.camY*sy,960*sx,576*sy);

    // Loot pickups
    for(const item of s.items){
      const col=bonuses[item.type]?.[1]||'#ffcf40';
      c.fillStyle=col;
      const sz=full?5:3;
      c.fillRect(Math.round(rx+item.x*sx-sz/2),Math.round(ry+item.y*sy-sz/2),sz,sz);
    }

    // All living fighters on radar (Boss = gold diamond, Enemies = crimson/color dots, Self = white aim cone)
    s.players.forEach((p,i)=>{
      if(!p.alive)return;
      const px=rx+p.x*sx, py=ry+p.y*sy;
      if(i===me){
        // Directional PUBG sight cone for local player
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
        const isBoss=p.tankId==='boss'||p.color===3;
        const r=full?(isBoss?6:4.5):(isBoss?4.2:3);
        c.fillStyle='#14101d';
        c.beginPath();c.arc(px,py,r+1.5,0,Math.PI*2);c.fill();
        c.fillStyle=isBoss?'#ffcf40':'#ff4d6d';
        c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.fill();
        if(full&&isBoss){
          c.font='900 11px VN, sans-serif';c.textAlign='center';c.fillStyle='#ffcf40';
          c.fillText(p.name,px,py-9);
        }
      }
    });
    c.restore();

    // PUBG Grid labels (A-F / 1-4) on full map
    if(full){
      c.font='900 12px VN, sans-serif';
      c.fillStyle='#b2aacf';
      c.textAlign='center';
      ['A','B','C','D','E','F'].forEach((ch,i)=>c.fillText(ch,rx+(i+0.5)*rw/6,ry-9));
      c.textAlign='right';
      ['1','2','3','4'].forEach((n,i)=>c.fillText(n,rx-9,ry+(i+0.5)*rh/4+4));
    }else{
      // Compact footer strip on corner minimap
      const alive=s.players.filter(p=>p.alive).length;
      c.fillStyle='rgba(20, 16, 29, 0.86)';
      c.fillRect(rx-2,ry+rh+4,rw+4,20);
      c.strokeStyle='#554e78';c.lineWidth=1.5;
      c.strokeRect(rx-2,ry+rh+4,rw+4,20);
      c.font='900 11px VN, sans-serif';
      c.textAlign='left';c.fillStyle='#ffcf40';
      c.fillText('Còn sống: '+alive+'/'+s.players.length,rx+5,ry+rh+18);
      c.textAlign='right';c.fillStyle='#7dd3fc';
      c.fillText('[M] Map',rx+rw-5,ry+rh+18);
    }
    c.restore();
  }

  draw(s,me,dt,t){
    if(this.round!==s.round){
      this.bake(s);this.round=s.round;this.particles.length=0;
      this.tracks=s.players.map(p=>({x:p.x,y:p.y,dist:0,kick:0}));
      const focus=s.players[me]?.alive?s.players[me]:s.players.find(p=>p.alive)||s.players[0];
      if(focus){
        this.camX=Math.max(0,Math.min(this.worldW-960,focus.x-480));
        this.camY=Math.max(0,Math.min(this.worldH-576,focus.y-288));
      }
    }
    const c=this.ctx;
    for(const e of s.events)this.burst(e);

    // Smooth camera following local hero (or surviving hero while spectating)
    const target=s.players[me]?.alive?s.players[me]:s.players.find(p=>p.alive);
    if(target&&(this.worldW>960||this.worldH>576)){
      const goalX=Math.max(0,Math.min(this.worldW-960,target.x-480));
      const goalY=Math.max(0,Math.min(this.worldH-576,target.y-288));
      const smooth=1-Math.exp(-dt*10);
      this.camX+=(goalX-this.camX)*smooth;
      this.camY+=(goalY-this.camY)*smooth;
    }else{
      this.camX=0; this.camY=0;
    }

    c.save();
    if(this.shake>0){
      const jitter=()=>Math.round((Math.random()-.5)*24*this.shake);
      c.translate(jitter(),jitter());this.shake-=dt;
    }
    // Apply world camera offset
    c.translate(-Math.round(this.camX),-Math.round(this.camY));
    c.drawImage(this.ground,0,0);
    for(const item of s.items){
      const icon=this.sprites.pickups[item.type];
      if(icon)c.drawImage(icon,item.x-23,item.y-23+Math.round(Math.sin(t*3+item.x)*2));
    }
    for(let i=0;i<s.players.length;i++){
      const p=s.players[i];
      if(p.alive&&(i===me||me===-1)&&s.phase==='play')this.guide(p,s.walls);
    }
    s.players.forEach((p,i)=>this.tank(p,i,i===me,s.phase==='countdown',t,dt));
    for(const b of s.bullets){
      const owner=s.players[b.owner];
      const ci=Number.isInteger(owner?.color)&&this.sprites.tanks[owner.color%4]?owner.color%4:(b.owner%4);
      const shot=this.sprites.tanks[ci]?.shot;
      if(shot)c.drawImage(shot,b.x-10,b.y-10);
    }
    for(const m of s.missiles||[])this.missile(m,s.players,t);
    for(const b of s.beams||[])this.beam(b);
    let n=0;
    for(const p of this.particles){
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.ttl-=dt;
      if(p.ttl<=0)continue;
      const size=Math.ceil(p.size*Math.min(1,p.ttl*6));
      c.fillStyle=p.color;c.fillRect(Math.round(p.x),Math.round(p.y),size,size);
      this.particles[n++]=p;
    }
    this.particles.length=n;
    this.drawZoneWorld(s.zone,t);
    c.restore();

    // Screen-space PUBG Corner Minimap & Full M Tactical Map (when on giant maze!)
    if(this.worldW>960||this.worldH>576){
      const mw=184, mh=Math.round(mw*this.worldH/this.worldW);
      const mx=960-mw-14, my=14;
      this.minimapRect={x:mx,y:my,w:mw,h:mh+24};
      if(this.showMap){
        c.save();
        c.fillStyle='rgba(10, 8, 18, 0.78)';
        c.fillRect(0,0,960,576);
        const fw=640, fh=Math.round(fw*this.worldH/this.worldW);
        const fx=Math.round((960-fw)/2), fy=Math.round((576-fh)/2)+14;
        c.font='900 16px VN, sans-serif';c.textAlign='center';c.fillStyle='#ffcf40';
        const alive=s.players.filter(p=>p.alive).length;
        c.fillText('BẢN ĐỒ CHIẾN THUẬT · CÒN SỐNG '+alive+'/'+s.players.length,480,fy-24);
        this.drawTacticalMap(s,me,t,fx,fy,fw,fh,true);
        c.font='700 12px VN, sans-serif';c.fillStyle='#b2aacf';
        c.fillText('Nhấn phím [M] hoặc nhấp vào bản đồ để đóng · Vòng xanh = Vòng Bo · Vòng trắng = Khu an toàn tiếp theo',480,fy+fh+22);
        c.restore();
      }else{
        this.drawTacticalMap(s,me,t,mx,my,mw,mh,false);
      }
    }else{
      this.minimapRect=null;
    }
  }
}
