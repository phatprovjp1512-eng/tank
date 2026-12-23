// The whole loop with real keys, mouse and fingers in a real browser. Pictures go to <folder>/shots.
// HUNT=<folder made by build.sh> node play-through.cjs [desk phone drop fail ham]
const fs=require('fs'),{chromium}=require('playwright');const S=process.env.HUNT||'/tmp/hoi-tho-san',which=process.argv.slice(2),all=['desk','phone','drop','fail','ham'];fs.mkdirSync(S+'/shots',{recursive:true});
(async()=>{const b=await chromium.launch(),log=[];let bad=0;
 const run={},ok=(name,v,x='')=>{log.push((v?'ok   ':'SAI  ')+name+(v?'':' '+JSON.stringify(x)));if(!v)bad++};
 const open=async(name,phone,save)=>{const ctx=await b.newContext(phone?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:860}}),p=await ctx.newPage();
  p.on('pageerror',e=>ok(name+' lỗi trang',false,e.message+(e.stack||'').split('\n').slice(1,3)));
  await p.addInitScript(s=>{if(s&&!localStorage.getItem('rushsan-san'))localStorage.setItem('rushsan-san',s)},save?JSON.stringify(save):'');
  await p.goto('file://'+S+'/hoi-tho-san.html');await p.waitForFunction(()=>window.TaleUI);
  await p.evaluate(()=>{const step=Engine.prototype.step;window.__step=step;Engine.prototype.step=function(...a){window.__e=this;return step.apply(this,a)}});
  await p.click('#inn');await p.waitForTimeout(500);await p.keyboard.press('ArrowRight');await p.waitForTimeout(100);await p.click('#pick [data-go=chon]');await p.waitForTimeout(1000);return p};
 const go=async(p,tap)=>{const hit=s=>tap?p.tap(s):p.click(s);if(await p.$('#call-mates')){await hit('#call-mates');await p.waitForSelector('#go-trip',{timeout:4000});await p.waitForTimeout(120)}await hit('#go-trip');await p.waitForFunction(()=>window.__e?.tale,null,{timeout:6000})};
 const put=(p,x,y)=>p.evaluate(([x,y])=>{const q=__e.state.players[0];q.x=x;q.y=y},[x,y]);
 const san=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('rushsan-san')||'{}'));
 const pic=(p,n)=>p.screenshot({path:S+'/shots/'+n+'.png'});
 // Let the machine play until something is said, asked, or done.
 const auto=(p,until,secs=400)=>p.evaluate(([until,secs])=>{const e=__e,s=e.state,t=e.tale,me=s.players[0];me.bot=true;t.auto=true;let k=0;const f=new Function('s','t','e','return '+until);while(!f(s,t,e)&&k++<secs*60&&s.phase!=='end')__step.call(e,1/60,[]);if(s.phase!=='end'){me.bot=false;t.auto=false;for(const q of s.players)if(q.team==='hero')q.invuln=2}return k},[until,secs]);
 const v=(p,f)=>p.evaluate(f=>new Function('s','t','e','return '+f)(__e.state,__e.tale,__e),f);
 run.desk=async()=>{const p=await open('desk');
  await put(p,366,318);await p.waitForTimeout(200);ok('đứng trước bàn thấy nút nói chuyện',/việc/i.test(await p.textContent('#use-label')),await p.textContent('#use-label'));
  await p.keyboard.press('KeyE');await p.waitForTimeout(400);ok('E mở bàn tiếp tân',await p.isVisible('#man-says'));
  ok('cô đọc ngày hôm nay',/Nhiệm vụ của ngày hôm nay/.test(await p.textContent('#man-says')),await p.textContent('#man-says'));
  const ranks=await p.$$eval('.job-card .seal',l=>l.map(q=>q.textContent).join(''));ok('hai B, hai A, hai S',ranks==='BBAASS',ranks);
  await p.waitForTimeout(1800);await p.click('.job-card.secret');await p.waitForTimeout(150);ok('việc bí mật còn khoá',/rách/.test(await p.textContent('#man-says')),await p.textContent('#man-says'));
  await p.check('#all-jobs');await p.waitForTimeout(200);ok('mở hết: đủ 17 thẻ',(await p.$$('.job-card')).length===17,(await p.$$('.job-card')).length);
  await p.click('[data-job="nhot"]');await p.waitForTimeout(300);await p.click('#take-job');await p.waitForTimeout(300);ok('nhận việc: đóng bảng, còn trong sảnh',!(await p.isVisible('#modal'))&&(await san(p)).quest==='nhot',await san(p));
  await put(p,576,262);await p.waitForTimeout(200);ok('cổng nói màu',/cổng xanh lá/i.test(await p.textContent('#use-label')),await p.textContent('#use-label'));
  await p.keyboard.press('KeyE');await p.waitForTimeout(300);await go(p);ok('sang bên kia',true);
  await auto(p,'t.v.line',10);await p.waitForTimeout(190);ok('khung thoại hiện',await p.isVisible('#tale'));
  // Both looks in one breath inside the page, so a busy computer cannot finish the sentence in between.
  const one=()=>p.evaluate(async()=>{const el=document.getElementById('tale'),key=()=>{const o={code:'KeyE',key:'e',bubbles:true};dispatchEvent(new KeyboardEvent('keydown',o));dispatchEvent(new KeyboardEvent('keyup',o))},nap=ms=>new Promise(r=>setTimeout(r,ms));
    for(let k=0;k<8;k++){const l=__e.tale.v.line,n=l?.n;if(l&&!el.classList.contains('typed')){const before=el.textContent.length;key();await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);return {n,same:__e.tale.v.line?.n===n,typed:el.classList.contains('typed'),text:l.text}}key();await nap(170)}return null});
  const o1=await one(),n0=o1?.n,l0=o1?.text;ok('chữ chạy dần',!!o1,o1);ok('E lần đầu: hiện hết câu',!!o1&&o1.typed&&o1.same,l0);
  await p.keyboard.press('KeyE');await p.waitForTimeout(120);ok('E lần hai: câu sau',await v(p,'t.v.line?.n')!==n0,[n0,await v(p,'t.v.line?.n')]);
  const shots=await v(p,'s.players[0].ammo'),held=await v(p,'t.held');await p.mouse.click(640,300);await p.waitForTimeout(250);ok('bấm chuột lúc nói không bắn',!held||await v(p,'s.players[0].ammo')===shots,[held,shots,await v(p,'s.players[0].ammo')]);
  for(let k=0;k<30&&await v(p,'t.held');k++){await p.keyboard.press('Space');await p.waitForTimeout(170)}ok('đọc hết đoạn đầu',!(await v(p,'t.held')));
  await p.waitForTimeout(300);const x0=await v(p,'s.players[0].x');await p.keyboard.down('KeyD');await p.waitForTimeout(500);await p.keyboard.up('KeyD');ok('đi lại được',await v(p,'s.players[0].x')>x0+30,[x0,await v(p,'s.players[0].x')]);
  await auto(p,'t.v.spots.some(q=>!q.off)&&!t.held',60);await p.evaluate(()=>{const e=__e,q=e.tale.v.spots.find(q=>!q.off);const m=e.state.players[0];m.x=q.x;m.y=q.y+30;m.pick='';m.invuln=3});await p.waitForTimeout(250);
  ok('gần đồ vật thấy nút',await p.isVisible('#use-btn')||/\S/.test(await p.textContent('#use-label')),await v(p,'t.v.near'));const label=await v(p,'t.v.spots[t.v.near]?.act');await p.keyboard.press('KeyE');await p.waitForTimeout(150);ok('E: làm việc đó ('+label+')',await v(p,'!!t.v.busy||t.held||!t.v.spots[t.v.near]'),label);
  await auto(p,'t.v.ask&&t.held',200);await p.waitForTimeout(200);ok('tới chỗ phải chọn',await p.isVisible('#tale .picks'));await pic(p,'desk-ask');const q0=await v(p,'t.v.ask.n');await p.keyboard.press('Space');await p.waitForTimeout(120);await p.keyboard.press('Space');await p.waitForTimeout(150);ok('Space không tự chọn giùm',await v(p,'t.v.ask?.n')===q0);
  await p.keyboard.press('Digit2');await p.waitForTimeout(200);ok('phím 2 trả lời',await v(p,'t.v.ask?.n')!==q0);
  await p.keyboard.press('Escape');await p.waitForTimeout(150);ok('tạm dừng có gợi ý và nút về Hội',/Mách/.test(await p.textContent('#body'))&&!!(await p.$('#to-inn')),await p.textContent('#body'));await pic(p,'desk-pause');await p.click('#resume');
  await auto(p,"s.phase==='end'",400);await p.waitForTimeout(700);ok('trang kết',/Xong việc/.test(await p.textContent('#heading')),await p.textContent('#heading'));await pic(p,'desk-end');
  const g=await san(p);ok('ghi sổ',g.guild.done.includes('nhot')&&g.guild.ways.nhot==='giu'&&g.quest==='',g);
  await p.click('#to-inn');await p.waitForTimeout(2300);ok('về Hội',await v(p,'s.mode')==='camp',await v(p,'s.mode'));await pic(p,'desk-home');
  await p.click('#pick button:has-text("Vẫn đi với")');await p.waitForTimeout(1300);await put(p,366,318);await p.waitForTimeout(500);await pic(p,'desk-hello');await p.keyboard.press('KeyE');await p.waitForTimeout(400);ok('thẻ có dấu XONG',/XONG/.test(await p.textContent('.board')));await pic(p,'desk-board');
  await p.reload();await p.waitForFunction(()=>window.TaleUI);ok('tải lại trang vẫn nhớ',(await san(p)).guild.count.nhot===1,await san(p));await p.close()};
 run.phone=async()=>{const p=await open('phone',true,{quest:'tau'});
  await p.evaluate(()=>document.getElementById('menu').click());await p.tap('[data-spot="cua"]');await p.waitForTimeout(300);await go(p,true);
  await auto(p,'t.v.line',10);await p.waitForTimeout(250);const n0=await v(p,'t.v.line.n');await p.tap('#tale');await p.waitForTimeout(200);await p.tap('#tale');await p.waitForTimeout(200);ok('chạm khung thoại: câu sau',await v(p,'t.v.line?.n')!==n0);
  const m0=await v(p,'t.v.line?.n');if(m0){await p.tap('#arena',{position:{x:420,y:120}});await p.waitForTimeout(200);await p.tap('#arena',{position:{x:420,y:120}});await p.waitForTimeout(200);ok('chạm ra ngoài cũng qua câu',await v(p,'t.v.line?.n')!==m0)}
  for(let k=0;k<30&&await v(p,'t.held');k++){await p.tap('#tale').catch(()=>{});await p.waitForTimeout(170)}
  await auto(p,'t.v.spots.length&&!t.held',30);await p.evaluate(()=>{const e=__e,q=e.tale.v.spots.find(q=>!q.off),m=e.state.players[0];m.x=q.x;m.y=q.y+30;m.pick=''});await p.waitForTimeout(300);await pic(p,'phone-spot');
  const n1=await v(p,'(t.v.line?.n||0)+(t.v.busy?1:0)');await p.tap('#fire');await p.waitForTimeout(250);ok('nút lớn dùng được đồ vật',await v(p,'(t.v.line?.n||0)+(t.v.busy?1:0)')!==n1,n1);
  await auto(p,'t.v.bark&&!t.held',60);await p.waitForTimeout(250);await pic(p,'phone-bark');
  await auto(p,'t.v.ask&&t.held',300);await p.waitForTimeout(1200);await pic(p,'phone-ask');const q0=await v(p,'t.v.ask.n');await p.tap('#tale .picks button:nth-child(1)');await p.waitForTimeout(250);ok('chạm để trả lời',await v(p,'t.v.ask?.n')!==q0);
  await auto(p,"s.phase==='end'",300);await p.waitForTimeout(600);await pic(p,'phone-end');ok('trang kết',/Xong việc/.test(await p.textContent('#heading')),await p.textContent('#heading'));await p.tap('#to-inn');await p.waitForTimeout(2200);ok('về Hội',await v(p,'s.mode')==='camp');await pic(p,'phone-home');await p.close()};
 run.drop=async()=>{const p=await open('drop',false,{quest:'dao'});
  await put(p,576,262);await p.waitForTimeout(200);await p.keyboard.press('KeyE');await p.waitForTimeout(300);ok('thiếu người thì cổng chưa cho đi',!!(await p.$('#call-mates'))&&!(await p.$('#go-trip')),await p.textContent('#modal'));await go(p);
  await p.waitForTimeout(1500);ok('phi công nói vọng',await p.isVisible('#bark'),await v(p,'t.v.bark'));await pic(p,'drop-lobby');
  await p.waitForFunction(()=>__e.state.phase==='play',null,{timeout:30000}).catch(()=>{});await p.waitForTimeout(1500);await pic(p,'drop-plane');ok('trên máy bay',!!(await v(p,"s.plane||s.players[0].air||s.phase")),await v(p,'s.phase'));await p.keyboard.press('Space');await p.waitForTimeout(3000);await pic(p,'drop-fall');
  // Alone down: the others fire a flare and you jump again. The whole party down: over.
  await p.evaluate(()=>{const e=__e,s=e.state,me=s.players[0];me.bot=true;e.tale.auto=true;for(let k=0;k<60*20;k++){me.hp=Math.max(me.hp,60);__step.call(e,1/60,[])}me.bot=false;e.tale.auto=false;for(const q of e.party.of('hoi'))if(q!==me&&q.alive)q.invuln=9;e.party.flares.hoi=1;me.invuln=0;e.damage(0,19,9999,{})});await p.waitForTimeout(500);
  ok('gục một mình thì đội bắn pháo hiệu',await v(p,'!s.players[0].alive&&s.party.back>6&&e.party.flares.hoi===0'),await v(p,'[s.players[0].alive,s.party]'));await pic(p,'drop-down');
  await p.evaluate(()=>{const e=__e;for(let k=0;k<60*14&&!(e.state.players[0].alive&&!e.state.players[0].air);k++){for(const q of e.party.of('hoi'))if(q.alive)q.hp=Math.max(q.hp,60);__step.call(e,1/60,[])}});ok('nhảy dù về, đứng cạnh đồng đội',await v(p,"s.players[0].alive&&e.party.of('hoi').some(q=>q!==s.players[0]&&q.alive&&Math.hypot(q.x-s.players[0].x,q.y-s.players[0].y)<700)"),await v(p,'s.party'));
  await p.evaluate(()=>{const e=__e,s=e.state;s.players.forEach((q,i)=>{if(q.team==='hoi'){q.invuln=0;e.damage(i,19,9999,{})}})});await p.waitForTimeout(3600);
  ok('cả đội gục là hết chuyến',await p.isVisible('#to-inn')&&/Hạng \d\/5 đội/.test(await p.textContent('#modal')),await v(p,'[s.party,s.phase]'));await pic(p,'drop-end');await p.close()};
 run.fail=async()=>{const p=await open('fail',false,{quest:'lang'});await p.evaluate(()=>document.getElementById('menu').click());await p.click('[data-spot="cua"]');await p.waitForTimeout(300);await go(p);
  await auto(p,'t.v.goal&&!t.held',10);await p.evaluate(()=>__e.dungeon.finish('thua'));await p.waitForTimeout(900);ok('trang thua',/Chưa xong/.test(await p.textContent('#heading')),await p.textContent('#heading'));await pic(p,'fail');ok('vẫn giữ việc',(await san(p)).quest==='lang',await san(p));
  await p.click('#again');await p.waitForTimeout(1800);ok('đi lại ngay',await v(p,"!!t&&s.phase!=='end'"));await p.keyboard.press('Escape');await p.waitForTimeout(200);await p.click('#to-inn');await p.waitForTimeout(2200);ok('bỏ dở về Hội',await v(p,'s.mode')==='camp'&&(await san(p)).quest==='lang');await p.close()};
 run.ham=async()=>{const p=await open('ham',false,{quest:'ham'});await p.evaluate(()=>document.getElementById('menu').click());await p.click('[data-spot="cua"]');await p.waitForTimeout(300);await go(p);
  await auto(p,'t.v.ask&&t.held',500);await p.waitForTimeout(400);ok('hết tầng một thì hỏi xuống hay lên',await p.isVisible('#tale .picks')&&await v(p,'s.dg.floor')===1,await v(p,'s.dg.floor'));await p.waitForTimeout(700);await p.keyboard.press('Digit2');await p.waitForTimeout(400);
  for(let k=0;k<20&&await v(p,"s.phase!=='end'&&t.held");k++){await p.keyboard.press('KeyE');await p.waitForTimeout(170)}await auto(p,"s.phase==='end'",60);await p.waitForTimeout(700);ok('lên sớm vẫn xong việc',/Xong việc/.test(await p.textContent('#heading')),await p.textContent('#heading'));await pic(p,'ham-end');await p.close()};
 await Promise.all((which.length?which:all).map(async n=>{try{await run[n]()}catch(e){ok(n+' đứng giữa chừng',false,e.message.split('\n').slice(0,3).join(' '))}}));
 await b.close();console.log(log.join('\n'));console.log(bad?bad+' SAI':'TẤT CẢ ĐÚNG')})();
