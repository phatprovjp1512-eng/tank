// The two lobby sprites share a 104-by-80 pixel grid. Rasterize each
// contour at pixel centers so no anti-aliased edges creep into the art.
(() => {
  const lobby = document.getElementById('home');
  const ink = '#090e2a', coal = '#191c43', steel = '#39416b';
  const rim = '#666f95', chrome = '#9eacd2', white = '#fff9de';
  const palettes = {
    green:['#122f2c','#245829','#518620','#83b91c','#a3df23','#d2fa4b','#faff97'],
    red:['#421633','#782037','#ad2033','#e43331','#fa5034','#ff8550','#ffd576']
  };
  function draw(id, frame) {
    const c = document.getElementById(id).getContext('2d');
    const [deep,shade,low,mid,paint,sun,edge] = palettes[id];
    const box=(color,x,y,w,h)=>{ c.fillStyle=color; c.fillRect(x,y,w,h) };
    const poly=(color,...p)=>{
      const cross=[];
      let first=80,last=0;
      for(let i=1;i<p.length;i+=2){
        first=Math.min(first,p[i]);last=Math.max(last,p[i]);
      }
      for(let y=first; y<last; ++y){
        cross.length=0;
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
          const a=p[i+1], b=p[j+1];
          if((a>y)!==(b>y))cross.push(Math.round(p[i]+(p[j]-p[i])*(y+.5-a)/(b-a)));
        }
        if(!cross.length)continue;
        cross.sort((a,b)=>a-b);
        for(let x=0;x<cross.length;x+=2)box(color,cross[x],y,cross[x+1]-cross[x],1);
      }
    };
    const plate=(color,x,y,w,h,r=1)=>poly(color,x+r,y,x+w-r,y,x+w,y+r,x+w,y+h-r,x+w-r,y+h,x+r,y+h,x,y+h-r,x,y+r);
    const bolt=(x,y)=>{box(deep,x,y,2,2);box(edge,x,y,1,1)};
    c.clearRect(0,0,104,80);
    c.save();
    if(id==='red'){c.translate(104,0);c.scale(-1,1)}
    // Footprint and the far tread
    plate('#090f3890',2,76,93,4,2);
    plate(ink,43,54,49,23,6);
    box(coal,62,61,27,11);
    for(let i=0;i<4;i++)box(steel,73,60+i*4,16-i,2);
    poly(ink,6,51,93,48,98,59,95,67,81,75,28,76);
    poly(deep,34,54,93,54,93,65,81,72,34,72);
    poly(shade,67,61,94,61,91,66,68,67);
    box(ink,72,66,16,2);
    // Rubber tread, alternating steel cleats, recessed wheel wells
    poly(ink,3,55,71,55,74,61,74,68,63,78,13,78,2,67,2,60);
    poly(steel,5,57,70,57,72,61,72,67,62,76,14,76,4,66,4,60);
    poly(coal,14,58,46,58,49,74,14,74,6,66,6,61);
    for(let i=0;i<8;i++){
      box(coal,15+6*i,73,2,3);box(rim,17+6*i,74,3,1);
    }
    for(let i=0;i<3;i++){
      box(rim,4+3*i,66+3*i,3,2);
      box(rim,69-3*i,66+3*i,3,2);
      box(chrome,69-3*i,66+3*i,2,1);
    }
    for(const x of [14,30,46,62]){
      plate(ink,x-8,58,16,16,4);
      plate(rim,x-6,60,12,12,3);
      box(chrome,x-3,60,6,1);box(chrome,x+4,62,1,3);
      box(steel,x-3,71,6,1);
      plate(steel,x-4,62,8,8,2);
      plate(ink,x-3,63,6,6,1);
      box(rim,x-1,65,2,2);box(chrome,x,65,1,1);
    }
    // Armored hull, outer fender, grille, front lights
    poly(ink,2,48,9,42,78,42,87,45,99,57,99,64,70,64,65,59,6,59,4,62,0,62,0,54);
    poly(mid,3,51,10,44,78,44,86,47,97,58,97,62,72,62,67,56,4,56);
    poly(sun,10,44,78,44,86,47,14,47,5,52,4,50);
    poly(shade,10,47,65,47,73,56,9,56);
    poly(mid,11,47,62,47,65,52,8,52);
    poly(paint,10,47,31,47,27,50,6,50);
    poly(paint,45,47,61,47,63,50,45,50);
    poly(sun,65,47,86,47,96,57,76,57);
    poly(low,69,48,85,48,94,57,78,57);
    poly(paint,69,48,85,48,91,54,75,54);
    poly(deep,71,48,82,48,87,54,77,54);
    for(let i=0;i<3;i++)box(ink,73+2*i,49+i*2,8,1);
    poly(shade,72,57,97,57,97,62,75,62);
    box(deep,76,59,19,2);box(low,81,59,12,1);
    poly(deep,22,47,39,47,35,54,18,54);
    for(let i=0;i<3;i++){
      box(ink,23-i,48+i*2,13,1);box(low,23-i,49+i*2,12,1);
    }
    plate(ink,4,46,12,11,3);plate(low,6,47,8,8,2);
    box(mid,7,47,6,3);box(edge,8,47,5,1);
    box('#fd5444',5,50,3,4);box('#ffca53',5,50,3,1);
    box(ink,14,55,50,2);
    box(sun,17,54,29,1);box(paint,47,54,15,1);
    bolt(16,49); bolt(42,49); bolt(56,49);
    for(const [x,y] of [[66,50],[89,50]]){
      plate(ink,x-1,y-1,9,9,2);
      plate('#d37c2d',x,y,7,7,2);plate('#ffe24c',x+1,y+1,5,5,1);
      box(white,x+2,y+1,3,3);
      if((frame+(x===66?0:1))%26===7){
        box(white,x-1,y+2,9,1);box(white,x+3,y-2,1,9);
      }
    }
    // Radio mast and tapered rippling pennant
    poly(ink,17,4,20,4,24,34,21,34);
    poly(rim,18,4,19,4,23,32,22,32);
    for(let x=0;x<24;x++){
      const y=6+Math.round(1.4*Math.sin(x*.32-frame*.48)+x*.08);
      const h=11-Math.floor(x*.42);
      box(ink,20+x,y-1,2,h+3);
      box(x>8&&x<15?mid:paint,20+x,y,1,h);
      box(sun,20+x,y,1,1);
      if(h>5)box(low,20+x,y+h-2,1,2);
    }
    plate(ink,16,1,5,6,1);box('#ffdb3c',17,2,3,3);box(white,18,2,2,1);
    // Angled barrel and wide muzzle brake
    poly(ink,55,33,91,20,91,18,99,15,102,18,104,26,101,31,95,33,93,32,62,44);
    poly(low,64,32,92,22,95,30,65,40);
    poly(paint,64,32,92,22,94,27,65,37);
    poly(edge,64,32,92,22,92,24,65,34);
    poly(shade,65,39,94,28,95,30,65,41);
    poly(deep,78,27,81,26,84,34,81,35);
    poly(sun,78,27,80,26,81,29,79,30);
    poly(mid,92,20,98,17,101,28,96,31);
    poly(sun,92,20,98,17,99,20,93,23);
    poly(edge,92,20,98,17,99,18,93,21);
    poly(ink,96,20,99,18,102,26,100,29,98,27);
    // Turret ring, hatch and main armor
    plate(ink,26,39,40,7,2);box(deep,29,42,31,2);
    plate(ink,26,18,23,9,3);box(low,28,21,18,4);
    box(sun,29,20,16,2);box(edge,34,20,10,1);box(ink,39,22,6,2);
    poly(ink,16,43,17,31,22,25,29,23,56,23,66,26,73,39,70,43);
    poly(mid,18,41,19,32,24,27,30,25,54,25,62,27,69,41);
    poly(paint,22,32,26,27,54,26,60,37,22,37);
    poly(low,18,41,19,32,25,27,22,35,22,39,59,39,60,41);
    poly(sun,23,28,29,25,55,25,60,28);
    poly(edge,29,25,54,25,57,26,28,26);
    poly(shade,57,27,64,28,70,40,63,41);
    poly(low,57,27,64,28,67,34,61,35);
    poly(edge,57,27,60,28,65,40,63,40);
    poly(ink,63,30,67,29,72,38,70,41,67,40);
    poly(mid,65,31,67,31,70,38,68,38);
    plate(ink,12,31,11,12,2);
    box(low,14,33,7,8);box(mid,15,33,5,6);box(sun,15,33,5,1);box(ink,17,33,1,8);
    bolt(26,37);bolt(54,37);
    poly(white,40,27,42,31,48,31,44,34,45,39,40,36,35,39,36,34,32,31,38,31);
    c.restore();
  }
  let phase=0;
  function animate(){
    if(lobby.hidden||document.hidden)return;
    draw('green',phase);draw('red',phase+5);phase++;
  }
  animate();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(animate,140);
})();
