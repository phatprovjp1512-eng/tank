// One moment of the opening, filmed as the player sees it. The machine plays until the words are on the screen; then one answer is given and pictures are taken, about seven a second.
//   NODE_PATH=$(npm root -g) node film.cjs <folder> <part 1-3> <red|green> "<words of the question or the line>" <answer 0, 1, 2 or - for none> <seconds> [--phone]
const path=require('path'),fs=require('fs'),{chromium}=require('playwright');const A=process.argv.slice(2),phone=A.includes('--phone'),[out,part,hero,words,ans,secs]=A.filter(a=>!a.startsWith('--'));fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch(),bad=[],ctx=await b.newContext(phone?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:800}}),p=await ctx.newPage();
 p.on('pageerror',e=>bad.push(e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' ')));
 await p.addInitScript(([part,hero])=>{let t=4242;Math.random=()=>{t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296};if(!localStorage.getItem('rush-san'))localStorage.setItem('rush-san',JSON.stringify({quest:'',hunts:{},guild:{day:'2020-1-1',mo:'bo',vai:hero,saga:part>1?{mo:{part:part-1,bag:{}}}:{},ways:{}}}))},[+part,hero]);
 await p.goto('file://'+path.resolve(__dirname,'../../../../releases/Tank-Rush.html'));await p.waitForFunction(()=>window.Engine&&window.Tale&&window.TaleUI,null,{timeout:8000});
 await p.evaluate(()=>{const step=Engine.prototype.step;window.__step=step;Engine.prototype.step=function(...a){window.__e=this;return step.apply(this,a)}});
 await p.click('#story');await p.waitForTimeout(500);await p.click('#open-go');await p.waitForFunction(()=>window.__e?.tale,null,{timeout:6000});
 const r=await p.evaluate(w=>{const e=__e,s=e.state,t=e.tale;const was=s.players.map(q=>q.bot);s.players.forEach(q=>q.bot=true);t.auto=true;t.lean=0;const on=()=>(t.v.ask?.text||t.v.line?.text||'').includes(w);let n=0;while(!on()&&n++<60*900&&s.phase!=='end')__step.call(e,1/60,[]);t.auto=false;t.lean=undefined;s.players.forEach((q,i)=>q.bot=was[i]);return on()},words);
 if(!r)bad.push('not heard: '+words);await p.waitForTimeout(700);await p.screenshot({path:path.join(out,'00.png')});
 if(ans!=='-')await p.evaluate(k=>__e.tale.next(k),+ans);
 const t0=Date.now();let n=1,line='';const log=[];while(Date.now()-t0<secs*1000){const v=await p.evaluate(()=>{const t=__e.tale,m=t.me;return {l:t.v.line?.text||t.v.ask?.text||'',x:Math.round(m.x),y:Math.round(m.y),h:!!m.hop,a:t.v.acts.map(q=>q.k).join()}});log.push(n+' '+((Date.now()-t0)/1000).toFixed(1)+' '+JSON.stringify(v));await p.screenshot({path:path.join(out,String(n++).padStart(2,'0')+'.png')});
  if(v.l&&v.l===line.t&&Date.now()-line.at>1300){await p.evaluate(()=>__e.tale.next(0));line=''}else if(v.l&&v.l!==line.t)line={t:v.l,at:Date.now()};await p.waitForTimeout(90)}
 console.log(log.join('\n'));console.log(bad.length?bad.join('\n'):'ok');await b.close()})();
