// Picture every kind of scene in the built single file, the same random numbers each run, so a
// "before" and an "after" show the same places.
//
//   node scene-shots.cjs <out dir> [scene ...] [--phone] [--no-worker] [--sheet]
//
// Scenes: quick team swamp brawl explore yard lobby plane fall chute coast village river bush wade gate.
// --phone  a 844x390 touch screen.  --no-worker  as on a page that forbids workers.  --sheet  also one contact sheet, sheet.png.
// Build first: node bundle.cjs releases/Tank-Rush.html
const path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../../../..'), args=process.argv.slice(2);
const phone=args.includes('--phone'), noWorker=args.includes('--no-worker'), sheet=args.includes('--sheet'), [out,...only]=args.filter(a=>!a.startsWith('--'));
if(!out){console.error('usage: node scene-shots.cjs <out dir> [scene ...] [--phone] [--sheet]');process.exit(2)}
fs.mkdirSync(out,{recursive:true});
// mode, seconds played before the picture, then where to stand: a function of the engine.
const SCENES={
  quick:['quick',6], team:['team',14], brawl:['brawl',9], explore:['explore',7], yard:['test',2],
  swamp:['team',4,{layout:2}],
  lobby:['royale',9], plane:['royale',0,{air:'plane',more:4}], fall:['royale',0,{air:'chute',more:1.3}], chute:['royale',0,{air:'chute',more:3.6}],
  coast:['royale',0,{air:'down',by:'s',next:'w'}], village:['royale',0,{air:'down',by:'f',next:'r'}],
  river:['royale',0,{air:'down',by:'x',next:'w'}], field:['royale',0,{air:'down',by:'d',next:'d'}],
  bush:['team',3,{by:'b',next:'b'}], wade:['team',3,{by:'w',next:'w',layout:2}], gate:['quick',2,{gate:true}]
};
(async()=>{
  const browser=await chromium.launch(), names=Object.keys(SCENES).filter(k=>!only.length||only.includes(k)), failed=[];
  const one=async name=>{
    const [mode,seconds,where={}]=SCENES[name];
    const page=await browser.newPage(phone?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:800}});
    page.on('pageerror',e=>failed.push(name+': '+e.message));
    await page.addInitScript(()=>{let t=12345;Math.random=()=>{t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296}});
    if(noWorker)await page.addInitScript(()=>{window.Worker=class{constructor(){throw new Error('blocked')}}});
    await require(path.join(root,'tests/guild.cjs')).hold(page,'ham');
    await page.goto('file://'+path.join(root,'releases/Tank-Rush.html'));
    await page.waitForFunction(()=>window.Engine);
    await page.evaluate(({layout,gate})=>{
      const step=Engine.prototype.step;window.__step=step;
      Engine.prototype.step=function(...a){window.__e=this;return step.apply(this,a)};
      // Look for the map wanted: try other random numbers until a round has it.
      window.__want=e=>gate?!!e.state.portals?.length:layout===undefined||(e.state.terrain.match(/w/g)||[]).length>(e.state.cols>40?200:14);
    },where);
    if(mode==='test'){await page.click('#test-hero');await page.click('[data-test-hero]');}
    else if(mode==='explore')await require(path.join(root,'tests/guild.cjs')).go(page);
    else{await page.click('#offline');await page.click('.mode-card[data-mode="'+mode+'"]');}
    await page.waitForFunction(()=>window.__e,null,{timeout:8000});
    const ok=await page.evaluate(([seconds,where])=>{
      const e=__e,me=()=>e.state.players[0],run=n=>{for(let f=0;f<n;f++)__step.call(e,1/60,[{}])};
      if(e.tale)e.tale.auto=true;   // nobody has to read the story
      for(let k=0;k<80&&!__want(e);k++)e.newRound();
      if(where.air){
        for(let f=0;f<3600&&me().air!=='plane';f++)run(1);
        if(where.air==='plane')run(60*where.more);
        else{run(60*7);for(let f=0;f<1200&&me().air==='plane';f++)__step.call(e,1/60,[{fire:f%20<4}]);
          if(where.air==='chute')run(Math.round(60*where.more));else for(let f=0;f<1200&&me().air;f++)run(1);}
      }
      for(let f=0;f<seconds*60&&me().alive;f++){me().invuln=1;run(1);}
      const st=e.state,T=64,at=(x,y)=>st.terrain?.[x+y*st.cols];
      if(where.gate&&st.portals?.length){me().x=st.portals[0].x+52;me().y=st.portals[0].y+4;}
      if(where.by){
        const found=[];
        for(let y=3;y<st.rows-3;y++)for(let x=4;x<st.cols-4;x++)if(at(x,y)===where.by&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>at(x+a,y+b)===where.next))found.push([x,y]);
        if(!found.length)return false;
        const [x,y]=found[found.length*3>>3];me().x=x*T+32;me().y=y*T+32;
        for(const p of st.players.slice(1))if(Math.hypot(p.x-me().x,p.y-me().y)<700&&!p.air){p.alive=false}
      }
      return true;
    },[seconds,where]);
    if(!ok)failed.push(name+': no such place on this map');
    await page.waitForTimeout(1300);
    await (phone?page:page.locator('#stage')).screenshot({path:path.join(out,name+'.png')});
    await page.close();
  };
  // Four at a time: enough to finish in seconds, few enough that every page keeps its frame rate.
  const queue=[...names];
  await Promise.all(Array.from({length:4},async()=>{while(queue.length){const n=queue.shift();try{await one(n)}catch(e){failed.push(n+': '+e.message.split('\n')[0])}}}));
  if(sheet){
    const page=await browser.newPage({viewport:{width:1500,height:200}});
    const shots=names.filter(n=>fs.existsSync(path.join(out,n+'.png')));
    await page.setContent('<style>body{margin:0;background:#111;font:700 15px sans-serif;color:#fff;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:6px}img{width:100%;display:block}</style>'+shots.map(n=>'<div>'+n+'<img src="data:image/png;base64,'+fs.readFileSync(path.join(out,n+'.png')).toString('base64')+'"></div>').join(''));
    await page.screenshot({path:path.join(out,'sheet.png'),fullPage:true});
  }
  await browser.close();
  console.log(names.length-failed.length+' of '+names.length+' scenes in '+out);
  if(failed.length){console.log(failed.join('\n'));process.exit(1)}
})();
