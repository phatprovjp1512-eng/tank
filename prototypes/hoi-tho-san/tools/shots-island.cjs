// The island in parties, in a real browser: aboard, landing, a mate down, you down, back again, Sáo, the end. HUNT=<folder made by build.sh> node shots-island.cjs <out> [--phone|--tall]
const {chromium,devices}=require('playwright');const S=process.env.HUNT||'/tmp/hoi-tho-san',out=process.argv[2],kind=process.argv.find(a=>/^--(phone|tall)$/.test(a))||'';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch(),opt=kind?{...devices['iPhone 13'],viewport:kind==='--tall'?{width:390,height:844}:{width:844,height:390}}:{viewport:{width:1280,height:800}};
const p=await(await b.newContext({...opt,deviceScaleFactor:kind?undefined:1})).newPage(),bad=[];p.on('pageerror',e=>bad.push(e.stack.split('\n').slice(0,3).join(' ')));
await p.addInitScript(()=>{localStorage.setItem('rushsan-san',JSON.stringify({quest:'dao'}))});await p.goto('file://'+S+'/hoi-tho-san.html');await p.waitForFunction(()=>window.TaleUI&&window.HeroArt);
await p.evaluate(()=>{const s=Engine.prototype.step;window.__step=s;Engine.prototype.step=function(...a){window.__e=this;return s.apply(this,window.__hold?[1e-9,a[1]]:a)}});
await p.evaluate(()=>startDungeon(['blade','knight','hunter'])).catch(async()=>{});
if(!await p.evaluate(()=>!!window.__e?.tale)){ // through the hall, the way a person goes
 await p.evaluate(()=>document.getElementById('inn').click());await p.waitForTimeout(700);await p.keyboard.press('ArrowRight');await p.waitForTimeout(120);await p.evaluate(()=>document.querySelector('#pick [data-go=chon]').click());await p.waitForTimeout(900);
 await p.evaluate(()=>document.getElementById('menu').click());await p.evaluate(()=>document.querySelector('[data-spot="cua"]').click());await p.waitForTimeout(300);await p.screenshot({path:out+'/00-ban.png'});await p.evaluate(()=>document.getElementById('call-mates').click());await p.waitForTimeout(200);await p.evaluate(()=>document.getElementById('go-trip').click());}
await p.waitForFunction(()=>window.__e?.tale,null,{timeout:15000});
const shot=async n=>{await p.waitForTimeout(260);await p.screenshot({path:out+'/'+n+'.png'})};
const run=(secs,stop='false')=>p.evaluate(([secs,stop])=>{const e=__e,s=e.state,t=e.tale,me=s.players[0],P=e.party,f=new Function('s','t','me','P','e','return '+stop);for(let k=0;k<secs*30&&s.phase!=='end'&&!f(s,t,me,P,e);k++)__step.call(e,1/30,[]);return [t.v.goal,s.phase]},[secs,stop]);
const keep=()=>p.evaluate(()=>{const e=__e;if(!window.__safe){window.__safe=1;const d=e.damage.bind(e);e.damage=(i,...r)=>i===0&&!window.__die?false:d(i,...r)}});
await keep();await run(30,"me.air==='plane'&&s.plane.t>3");await shot('01-maybay');
await run(1.2);await p.evaluate(()=>{__e.jump(__e.state.players[0],0)});await run(2.4);await shot('02-roi');await run(6,'!me.air');await run(3);await shot('03-dap');
await run(120,'P.wait.slice(1,4).some(w=>w>0)');await p.waitForTimeout(700);await shot('04-phao');await run(9,'P.wait.slice(1,4).every(w=>!(w>0))');await run(.8);await shot('05-ve');
await run(100,'t.v.ask');await shot('06-hoi');await p.evaluate(()=>__e.tale.next(0));await run(6);
await p.evaluate(()=>{window.__die=1;const e=__e,me=e.state.players[0];me.hp=1;me.armor=0;me.invuln=0;e.party.flares.hoi=1;e.damage(0,19,500,{pierceArmor:true})});await run(.6);await shot('07-guc');await run(9,'me.alive');await p.evaluate(()=>{window.__die=0});await run(.9);await shot('08-xuong');
await run(200,'t.v.ask&&t.v.ask.who==="radio"');await shot('09-loa');await p.evaluate(()=>__e.tale.next(0));await run(2);await shot('10-goi');
await run(300,'P.left()<=2');await shot('11-haidoi');await run(300);await p.waitForTimeout(3000);await shot('12-het');
console.log(kind||'máy tính',await p.evaluate(()=>[__e.state.phase,__e.party.place('hoi'),document.getElementById('modal').textContent.replace(/\s+/g,' ').slice(0,260)]),'lỗi:',bad.length?bad:'không');await b.close()})();
