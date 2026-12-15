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
    this.ctx.imageSmoothingEnabled=true;
    this.sound=sound;
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.particles=[];
    this.lastId=0;
    this.shake=0;
    this.sprites=Arena.sprites??=Arena.buildSprites();
  }

  static drawHeart(c,x,y,r,filled){
    c.save();
    c.translate(x,y);
    c.beginPath();
    c.moveTo(0,r*0.95);
    c.bezierCurveTo(-r*1.35,r*0.15,-r*1.25,-r*0.95,-r*0.45,-r*0.95);
    c.bezierCurveTo(-r*0.1,-r*0.95,0,-r*0.55,0,-r*0.42);
    c.bezierCurveTo(0,-r*0.55,r*0.1,-r*0.95,r*0.45,-r*0.95);
    c.bezierCurveTo(r*1.25,-r*0.95,r*1.35,r*0.15,0,r*0.95);
    c.closePath();
    c.fillStyle=filled?'#f43f5e':'#1e293b';
    c.fill();
    c.strokeStyle='#0f172a';
    c.lineWidth=1.6;
    c.stroke();
    if(filled){
      c.fillStyle='#fda4af';
      c.beginPath();
      c.arc(-r*0.35,-r*0.35,r*0.2,0,Math.PI*2);
      c.fill();
    }
    c.restore();
  }

  // Closely spaced details are drawn once at native size.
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
    const tanks=paints.map(([hi,paint])=>{
      const shot=sprite(22,22,(_b,_v,c)=>{
        c.fillStyle=hi+'33';
        c.beginPath();c.arc(0,0,9,0,Math.PI*2);c.fill();
        c.fillStyle=paint;c.strokeStyle='#0f172a';c.lineWidth=2.2;
        c.beginPath();c.arc(0,0,5.2,0,Math.PI*2);c.fill();c.stroke();
        c.fillStyle='#ffffff';
        c.beginPath();c.arc(-1.4,-1.4,2,0,Math.PI*2);c.fill();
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
      pickups[type]=sprite(46,46,(box,_bevel,c)=>{
        c.fillStyle=color+'24';
        c.beginPath();c.arc(0,0,19,0,Math.PI*2);c.fill();
        c.fillStyle='#0f172a';c.strokeStyle=color;c.lineWidth=2.6;
        c.beginPath();c.roundRect(-14,-14,28,28,7);c.fill();c.stroke();
        rows.forEach((row,y)=>{
          for(let x=0;x<9;x++){
            if(row[x]!=='.')box(row[x]==='@'?'#fff':color,2*x-9,2*y-9,2,2);
          }
        });
      });
    }
    return {tanks,pickups};
  }

  // Clean minimalist 2D arena floor and rounded walls baked once per round.
  bake(state){
    this.ground=document.createElement('canvas');
    this.ground.width=960; this.ground.height=576;
    const c=this.ground.getContext('2d');
    c.fillStyle='#192638';
    c.fillRect(0,0,960,576);
    for(let gx=0;gx<15;gx++)for(let gy=0;gy<9;gy++){
      c.fillStyle=(gx+gy)%2===0?'#1e2d42':'#1b293c';
      c.fillRect(gx*64,gy*64,64,64);
    }
    c.strokeStyle='rgba(148,163,184,0.09)';
    c.lineWidth=1;
    c.beginPath();
    for(let x=64;x<960;x+=64){c.moveTo(x,0);c.lineTo(x,576)}
    for(let y=64;y<576;y+=64){c.moveTo(0,y);c.lineTo(960,y)}
    c.stroke();

    // Soft wall drop shadows
    for(const {x,y,w,h} of state.walls){
      c.fillStyle='rgba(7,13,26,0.45)';
      c.beginPath();c.roundRect(x+2,y+4,w,h,4);c.fill();
    }
    // Crisp flat-shaded 2D wall blocks
    for(const {x,y,w,h} of state.walls){
      c.fillStyle='#334866';
      c.strokeStyle='#0f172a';
      c.lineWidth=2.5;
      c.beginPath();c.roundRect(x,y,w,h,4);c.fill();c.stroke();
      c.fillStyle='#4a648a';
      if(w>=h)c.fillRect(x+3,y+2,Math.max(0,w-6),Math.min(4,h-4));
      else c.fillRect(x+2,y+3,Math.min(4,w-4),Math.max(0,h-6));
    }
  }

  burst({id,x,y,type,player}){
    if(id<=this.lastId)return;
    this.lastId=id;
    this.sound(type);
    const boom=type==='explode', hit=type==='hit', skill=type==='skill', flash=['shoot','laser','seeker'].includes(type);
    if(boom&&!this.reduced)this.shake=.18;
    else if(hit&&!this.reduced)this.shake=.09;
    if(flash&&this.tracks[player])this.tracks[player].kick=.11;
    const colors=boom||flash?['#fff','#ffe562','#ff9229','#ff532e']:
      hit?['#fff','#fb7185','#f43f5e','#fde047']:
      skill?['#fff','#7dd3fc','#38bdf8','#bae6fd']:
      ['#fff',paints[player]?.[0]||'#58def0'];
    const count=boom?32:skill?18:hit?14:flash?6:4;
    for(let i=0;i<count;i++){
      const a=Math.random()*6.28, speed=(.25+Math.random())*(boom?165:skill?120:hit?115:78);
      this.particles.push({x,y,vx:speed*Math.cos(a),vy:speed*Math.sin(a),ttl:Math.random()*(boom ? .55 : .25)+.06,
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
      c.lineWidth=2.2;c.strokeStyle='#ff77b0';
      c.setLineDash([6,4]);c.stroke();
      for(let i=1;i<points.length-1;i++){
        const q=points[i];
        c.fillStyle='#fff';c.beginPath();c.arc(q.x,q.y,2.5,0,Math.PI*2);c.fill();
      }
    }else{
      const dx=Math.cos(p.a),dy=Math.sin(p.a);
      c.fillStyle='#ffffff99';
      for(let d=26;d<68;d+=10){
        const x=p.x+dx*d,y=p.y+dy*d;
        if(walls.some(w=>x>=w.x&&x<=w.x+w.w&&y>=w.y&&y<=w.y+w.h))break;
        c.beginPath();c.arc(x,y,1.8,0,Math.PI*2);c.fill();
      }
    }
    c.restore();
  }

  tank(p,i,focus,countdown,t,dt){
    const ci=Number.isInteger(p.color)&&paints[p.color]?p.color:i;
    const c=this.ctx, [light]=paints[ci], ink='#0f172a';
    c.save(); c.translate(p.x,p.y);
    if(!p.alive){
      c.fillStyle='#0f172a';
      c.beginPath();c.roundRect(-15,-11,30,22,6);c.fill();
      c.fillStyle='#475569';
      c.beginPath();c.arc(-4,-2,4,0,Math.PI*2);c.arc(5,3,3,0,Math.PI*2);c.fill();
      c.restore();return;
    }
    const tr=this.tracks[i];
    tr.dist+=Math.hypot(p.x-tr.x,p.y-tr.y);tr.x=p.x;tr.y=p.y;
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
        c.fillStyle='#fde047aa';
        c.fillRect(-30,-12,10,2.5);c.fillRect(-30,9.5,10,2.5);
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
    else if(p.invuln>0&&Math.floor(t*20)%2===0)c.globalAlpha=.48;
    window.TankArt.drawTank2D(c, p.tankId||ci, {
      scale:0.94, bodyAngle:body, turretAngle:p.a,
      tread:tr.dist*0.45, recoil:tr.kick/0.11, time:t,
      shield:p.skillTime>0?p.skillTime/5:0, shadow:true
    });
    c.restore();

    // Floating 3-heart bar above each tank
    const maxHp=p.maxHp||1;
    const hp=p.hp??(p.alive?maxHp:0);
    const heartsY=p.y<46?33:-30;
    if(maxHp>1){
      const spacing=12;
      const startX=-((maxHp-1)*spacing)/2;
      for(let h=0;h<maxHp;h++){
        Arena.drawHeart(c,startX+h*spacing,heartsY,4.8,h<hp);
      }
    }

    const labelY=p.y<46?50:(maxHp>1?-44:-34);
    if(countdown){
      c.font='900 13px VN, sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle=ink;
      const label=focus?'BẠN':p.name;
      c.strokeText(label,0,labelY,118);c.fillStyle=light;c.fillText(label,0,labelY,118);
    }
    if(focus&&!countdown){
      const ay=(maxHp>1?-41:-31)+Math.sin(t*5)*1.5;
      c.fillStyle='#ffffff';c.strokeStyle=ink;c.lineWidth=2;
      c.beginPath();c.moveTo(0,ay+6);c.lineTo(-5,ay);c.lineTo(5,ay);c.closePath();
      c.fill();c.stroke();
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
