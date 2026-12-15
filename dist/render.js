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
    this.sprites=Arena.sprites??=Arena.buildSprites();
  }

  // Closely spaced details are drawn once at native pixel size.
  static buildSprites(){
    function sprite(width,height,paint){
      const el=document.createElement('canvas');
      el.width=width;
      el.height=height;
      const c=el.getContext('2d');
      c.translate(width/2,height/2);
      const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
      const bevel=(color,x,y,w,h,k)=>{
        box(color,x+k,y,w-2*k,h);
        box(color,x,y+k,w,h-2*k);
      };
      paint(box,bevel,c);
      return el;
    }
    const ink='#060c20';
    const tanks=paints.map(([hi,paint,shade,low])=>{
      const chassis=Array.from({length:4},(_,step)=>sprite(40,36,(box,bevel)=>{
        // Two bands of tread. The links advance with distance, never when idle.
        for(const y of [-17,9]){
          bevel(ink,-19,y,38,8,2);
          box('#36445c',-16,y+2,32,4);
          for(let x=-16+step;x<16;x+=4){
            box('#152035',x,y+2,1,4);
            box('#8b9cb5',x+1,y+2,2,1);
            box('#5e708e',x+1,y+3,2,2);
          }
        }
        bevel(ink,-18,-11,36,22,3);
        bevel(low,-16,-10,32,20,2);
        bevel(paint,-15,-9,31,16,2);
        box(hi,12,-7,4,14);
        box(shade,13,-4,3,8);
        for(const y of [-12,7]){
          bevel(ink,-15,y,30,5,1);
          box(y<0?hi:paint,-13,y+1,26,3);
          box(y<0?paint:shade,-13,y+2,26,2);
          box(shade,-10,y+1,2,3);
          box('#fff2bb',10,y+1,3,2);
          box('#ff6a29',-13,y+1,2,2);
        }
        // Rear grille and front glacis.
        box(low,-15,-6,6,12);
        for(let y=-5;y<6;y+=3)box(ink,-15,y,5,1);
        box(shade,-14,-7,4,1);
        box(low,11,-5,2,10);
      }));
      const turret=sprite(28,28,(box,bevel)=>{
        bevel(ink,-11,-9,22,21,5);
        bevel(ink,-9,-10,18,23,2);
        bevel(low,-9,-8,18,19,3);
        bevel(low,-8,-6,16,16,1);
        bevel(shade,-9,-8,18,17,3);
        bevel(hi,-8,-9,15,16,3);
        bevel(hi,-9,-8,18,14,3);
        bevel(paint,-7,-7,15,14,2);
        bevel(shade,-6,4,12,4,1);
        box(hi,-7,-5,2,4);
        box('#fff7cc',-5,-8,5,1);
        box(low,5,3,2,2);
        // White star on the hatch.
        const star=['....#....','...###...','...###...','#########','.#######.','..#####..','..##.##..','.##...##.'];
        star.forEach((row,y)=>{
          for(let x=0;x<row.length;x++)if(row[x]==='#')box('#fffef0',x-4,y-5,1,1);
        });
      });
      const barrel=sprite(56,16,(box,bevel)=>{
        bevel(ink,3,-5,24,10,2);
        box(low,6,-3,18,6);
        box(paint,8,-3,15,4);
        box(hi,8,-3,15,2);
        box('#fff6dd',14,-3,2,4);
        box(ink,20,-6,6,12);
        box(shade,21,-4,4,8);
        box(hi,21,-4,4,3);
        box(paint,22,-2,3,4);
        box('#162137',25,-3,2,6);
      });
      const shot=sprite(20,20,(box,bevel)=>{
        bevel(hi+'28',-9,-9,18,18,5);
        bevel(ink,-6,-6,12,12,3);
        bevel(paint,-5,-5,10,10,2);
        bevel(hi,-4,-4,8,8,2);
        bevel('#ffffff',-3,-3,6,6,1);
      });
      return {chassis,turret,barrel,shot};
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
      pickups[type]=sprite(46,46,(box,bevel,c)=>{
        c.shadowBlur=11;c.shadowColor=color;
        bevel('#0a1230',-15,-15,30,30,4);
        c.shadowBlur=0;
        bevel(color,-14,-14,28,28,4);
        bevel('#0a1533',-12,-12,24,24,3);
        bevel(color+'18',-12,-12,24,24,3);
        box('#fff',-9,-14,6,2);
        rows.forEach((row,y)=>{
          for(let x=0;x<9;x++){
            if(row[x]!=='.')box(row[x]==='@'?'#fff':color,2*x-9,2*y-9,2,2);
          }
        });
      });
    }
    return {tanks,pickups};
  }

  // The floor and wall panels never change during a round.
  bake(state){
    this.ground=document.createElement('canvas');
    this.ground.width=960; this.ground.height=576;
    const c=this.ground.getContext('2d');
    const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    let seed=state.round;
    const rand=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed>>>12)%n};
    box('#132638',0,0,960,576);
    for(let x=0;x<960;x+=64)for(let y=0;y<576;y+=64){
      const tile=['#1d3449','#203849','#1e364c','#20374b'][rand(4)];
      box(tile,x+1,y+1,63,63);
      box('#2d465b',x+2,y+1,61,1);
      box('#223f55',x+1,y+2,1,60);
      for(let n=0;n<6;n++){
        const u=x+rand(53)+3,v=y+rand(56)+4;
        box(n%2?'#1a3146':'#284358',u,v,rand(4)+2,2);
      }
      if(!rand(21)){
        box('#2b4455',x+22,y+26,20,15);
        box('#132537',x+22,y+25,20,15);
        for(let j=0;j<4;j++)box('#213949',x+24,y+27+j*3,16,2);
      }
    }
    for(const {x,y,w,h} of state.walls){
      box('#08142d7f',x+1,y+2,w+3,h+6);
      box('#0b182cb5',x-1,y,w+3,h+5);
      box('#081327',x-1,y-1,w+2,h+2);
    }
    for(const {x,y,w,h} of state.walls){
      const vert=w<h, count=Math.ceil(Math.max(w,h)/34);
      for(let i=0;i<count;i++){
        const u=x+(vert?0:Math.round(i*w/count)),v=y+(vert?Math.round(i*h/count):0);
        const a=vert?w:Math.round((i+1)*w/count)+x-u;
        const b=vert?Math.round((i+1)*h/count)+y-v:h;
        box('#293453',u,v,a,b);
        box('#425277',u,v,a-1,b-1);
        box('#627796',u,v,a-1,b-5);
        box('#829ab4',u,v,a-2,b-6);
        box('#b2c9df',u,v,a-2,2);
        box('#8ca4c0',u+1,v+2,1,b-8);
        box('#7189a6',u+2,v+2,a-5,b-9);
        if(i===0||i===count-1){
          box('#a3bad3',u+4,v+5,3,3);
          box('#384c6e',u+4,v+4,3,3);
        }
        if(!rand(16)){
          for(let k=0;k<3;k++){
            if(vert)box('#425b7c',u+3,v+10+k*4,a-7,2);
            else box('#516a8d',u+11+k*4,v+3,2,b-10);
          }
        }
      }
    }
    // Inset amber markings on the perimeter of the arena.
    for(const x of [57,445,837])for(const y of [1,565]) {
      box('#273955',x,y,66,10);
      for(let i=0;i<7;i++)for(let k=0;k<4;k++)box('#e9af47',x+6+i*9-k,y+1+k*2,4,2);
    }
  }
  burst({id,x,y,type,player}){
    if(id<=this.lastId)return;
    this.lastId=id;
    this.sound(type);
    const boom=type==='explode', flash=['shoot','laser','seeker'].includes(type);
    if(boom&&!this.reduced)this.shake=.18;
    if(flash&&this.tracks[player])this.tracks[player].kick=.11;
    const colors=boom||flash?['#fff','#ffe562','#ff9229','#ff532e']:['#fff',paints[player]?.[0]||'#58def0'];
    for(let i=0;i<(boom?32:flash?6:4);i++){
      const a=Math.random()*6.28, speed=(.2+Math.random())*(boom?165:78);
      this.particles.push({x,y,vx:speed*Math.cos(a),vy:speed*Math.sin(a),ttl:Math.random()*(boom ? .55 : .2)+.04,
        color:colors[i%colors.length],size:boom?9:4});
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
        c.fillStyle='#fff';c.fillRect(q.x-2,q.y-2,4,4);
      }
    }else{
      const dx=Math.cos(p.a),dy=Math.sin(p.a);
      c.fillStyle='#ffffffa8';
      for(let d=24;d<64;d+=10){
        const x=Math.round(p.x+dx*d),y=Math.round(p.y+dy*d);
        if(walls.some(w=>x>=w.x&&x<=w.x+w.w&&y>=w.y&&y<=w.y+w.h))break;
        if(d>24)c.fillRect(x-1,y-1,2,2);
      }
    }
    c.restore();
  }

  tank(p,i,focus,countdown,t,dt){
    const ci=Number.isInteger(p.color)&&paints[p.color]?p.color:i;
    const c=this.ctx, [light]=paints[ci], ink='#080d22';
    const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    c.save(); c.translate(p.x,p.y);
    if(!p.alive){
      box('#0d1b2e',-15,-7,30,14);box('#0d1b2e',-10,-12,20,24);
      box('#683742',-8,-4,4,4);box('#844238',5,3,4,3);
      c.restore();return;
    }
    const tr=this.tracks[i];
    tr.dist+=Math.hypot(p.x-tr.x,p.y-tr.y);tr.x=p.x;tr.y=p.y;
    const shape=this.sprites.tanks[ci];
    const body=p.body??p.a;
    const bonus=bonuses[p.power];
    if(bonus){
      const [,color,duration]=bonus;
      c.strokeStyle=color;c.lineWidth=2;
      const fraction=duration?Math.min(1,p.powerTime/duration):1;
      c.beginPath();c.arc(0,0,25,-Math.PI/2,Math.PI*(2*fraction-.5));
      c.stroke();
      if(p.power==='speed'&&!this.reduced){
        c.save();c.rotate(body);
        for(const y of [-13,12]){
          box('#ffd23ba0',-31,y,11,2);
          box('#fff575',-37,y,3,2);
        }
        c.restore();
      }
      if(p.power==='shield'){
        c.beginPath();c.arc(0,0,24,0,Math.PI*2);
        c.fillStyle='#55e3ff38';c.fill();
        c.beginPath();c.arc(0,0,21,3.6,4.3);
        c.strokeStyle='#f4ffff';c.stroke();
      }
    }
    c.save();
    if(p.power==='ghost')c.globalAlpha=.56+.1*Math.sin(t*5);
    c.save(); c.translate(1,4); c.rotate(body);
    box('#0610239c',-18,-16,36,32);c.restore();
    c.save(); c.rotate(body);
    c.drawImage(shape.chassis[Math.floor(tr.dist)&3],-20,-18);
    c.restore();
    c.save(); c.rotate(p.a);
    tr.kick=Math.max(0,tr.kick-dt);
    c.drawImage(shape.barrel,-28-Math.round(tr.kick*36),-8);
    c.restore();
    c.drawImage(shape.turret,-14,-14);
    c.restore();
    const top=Math.min(39,p.y-15);
    if(countdown){
      c.font='bold 14px VN, sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle=ink;
      const label=focus?'BẠN':p.name;
      c.strokeText(label,0,-top,114);c.fillStyle=light;c.fillText(label,0,-top,114);
    }
    if(focus){
      const y=Math.round(-34+Math.sin(t*5));
      box(ink,-7,y,14,4);box(ink,-4,y+4,8,3);
      box('#fff',-5,y+1,10,2);box('#fff',-2,y+3,4,2);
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
      // Pulsing brackets indicate the current target, including the shooter.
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

  draw(s,me,dt,t){
    if(this.round!==s.round){
      this.bake(s);this.round=s.round;this.particles.length=0;
      this.tracks=s.players.map(p=>({x:p.x,y:p.y,dist:0,kick:0}));
    }
    const c=this.ctx;
    for(const e of s.events)this.burst(e);
    c.save();
    if(this.shake>0){
      const jitter=()=>Math.round((Math.random()-.5)*28*this.shake);
      c.translate(jitter(),jitter());this.shake-=dt;
    }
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
      const ci=Number.isInteger(owner?.color)&&this.sprites.tanks[owner.color]?owner.color:b.owner;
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
    c.restore();
  }
}
