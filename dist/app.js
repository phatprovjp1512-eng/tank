(() => {
'use strict';
const $=id=>document.getElementById(id);
const all=selector=>Array.from(document.querySelectorAll(selector));
const touch=matchMedia('(pointer:coarse),(max-width:700px)');
const read=key=>{try{return localStorage.getItem('rush-'+key)}catch{return null}};
const save=(key,value)=>{try{localStorage.setItem('rush-'+key,value)}catch{}};
const clean=value=>value.normalize('NFC').replace(/[<>&"'\u0000-\u001F\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,14);
const profileKey=document.body.dataset.player;
const keyOf=field=>profileKey?field+'-'+profileKey:field;
const offline=location.protocol==='file:';
const publicOrigin='https://tank-rush-vn.evergreenwhale8.chatgpt.site';
let name=clean(read(keyOf('name'))||'')||(profileKey?'Tay lái '+profileKey.slice(0,4).toUpperCase():'Tân binh');
if(offline)$('login').href=publicOrigin+'/?login=1';
if(profileKey){
  $('login').textContent='Đã đăng nhập';
  $('login').className='member';
  $('login').href='#';
  $('login').onclick=e=>{e.preventDefault();$('profile').click()};
}
$('name').textContent=name;
for(let i=0;i<48;i++){
  const star=document.createElement('i');
  star.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*39+'%;animation-delay:-'+Math.random()*4+'s';
  $('sky').append(star);
}

// Synthesized arcade sounds. Only create an audio context after a gesture.
let audio, audible=read('sound')!=='off';
function unlock(){
  try{
    if(audible && !audio) audio=new (window.AudioContext||window.webkitAudioContext)();
    if(audible && audio.state==='suspended')audio.resume().catch(()=>{});
  }catch{}
}
function tone(from,to,seconds,vol=.04,delay=0,type='square'){
  if(!audio||!audible||audio.state!=='running')return;
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;
  osc.type=type;osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+seconds);
  gain.gain.setValueAtTime(vol,t);gain.gain.exponentialRampToValueAtTime(.0001,t+seconds);
  osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+seconds);
}
function sound(type){
  switch(type){
    case 'laser':tone(1750,90,.48,.07,0,'sawtooth');tone(830,270,.34,.045);break;
    case 'seeker':tone(80,490,.55,.07,0,'sawtooth');break;
    case 'lock':tone(1050,1050,.12);tone(1050,1050,.12,.04,.15);break;
    case 'shoot':tone(230,49,.16,.055);break;
    case 'bounce':tone(640,370,.07,.013,0,'triangle');break;
    case 'pickup':case 'shield':tone(620,1130,.17);tone(1150,1490,.14,.03,.08);break;
    case 'explode':tone(143,25,.57,.11,0,'sawtooth');tone(88,25,.38,.08,.07);break;
    case 'win':[392,523,659,784,1047].forEach((v,i)=>tone(v,v,.25,.05,i*.105));break;
    case 'go':tone(900,900,.27);break;
    case 'count':tone(520,520,.13,.03);break;
    default:tone(390,780,.1,.025);
  }
}
function speaker(){
  for(const el of all('.sound')){
    el.querySelector('use').setAttribute('href',audible?'#sound':'#mute');
    el.title=audible?'Tắt âm thanh':'Bật âm thanh';
    el.setAttribute('aria-label',el.title);
  }
}
speaker();
document.addEventListener('click',e=>{
  if(e.target.closest('button')){unlock();sound('click')}
},true);
for(const b of all('.sound'))b.onclick=()=>{
  audible=!audible;save('sound',audible?'on':'off');speaker();if(audible){unlock();sound('pickup')}
};
for(const b of all('.expand')){
  if(!document.fullscreenEnabled)b.hidden=true;
  b.onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{notice('Trình duyệt không hỗ trợ toàn màn hình.')}
  };
}
document.addEventListener('fullscreenchange',()=>{
  for(const b of all('.expand')){
    b.querySelector('use').setAttribute('href',document.fullscreenElement?'#shrink':'#expand');
    b.title=document.fullscreenElement?'Thu nhỏ':'Toàn màn hình';
  }
});
let toastTimer;
function notice(message){
  clearTimeout(toastTimer);
  $('toast').textContent=message;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,4000);
}

const modal=$('modal');
let dismiss;
function hide(){
  if(modal.open)modal.close();
  dismiss=null;
}
function panel(title,content,onClose=hide){
  dismiss=onClose;
  $('heading').textContent=title;
  $('body').innerHTML=content;modal.scrollTop=0;
  $('back').hidden=!onClose;
  if(!modal.open)modal.showModal();
}
$('back').onclick=()=>dismiss?.();
modal.oncancel=e=>{e.preventDefault();dismiss?.()};
modal.onclick=e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss?.();
};
function nameField(){
  const input=$('nickname');
  input.value=name;
  input.oninput=()=>input.setCustomValidity('');
  return input;
}
function setName(input){
  const n=clean(input.value);
  if(!n){input.setCustomValidity('Nhập tên người chơi');input.reportValidity();return false}
  name=n; $('name').textContent=name;save(keyOf('name'),name);return true;
}
const field='<input id="nickname" maxlength="14" required placeholder="Tên người chơi" autocomplete="nickname" aria-label="Tên người chơi">';
$('profile').onclick=()=>{
  const played=Number(read(keyOf('matches')))||0,wins=Number(read(keyOf('wins')))||0;
  const auth=profileKey?
    '<a class="account-action" target="_top" href="/signout-with-chatgpt?return_to=%2F">Đăng xuất</a>':
    '<a class="account-action" target="_top" href="'+$('login').getAttribute('href')+'">Đăng nhập bằng ChatGPT</a>';
  panel(profileKey?'Hồ sơ của bạn':'Người chơi khách',
    '<form>'+field+'<button class="yellow">Lưu biệt danh</button></form>'+
    '<div class="row stats"><span><strong>'+played+'</strong>Số trận</span><span><strong>'+wins+'</strong>Trận thắng</span></div>'+
    '<p class="note">Biệt danh và thành tích được lưu trên thiết bị này.</p>'+auth);
  const input=nameField();input.select();
  input.form.onsubmit=e=>{e.preventDefault();if(setName(input))hide()};
};
if(!profileKey&&new URLSearchParams(location.search).has('login'))$('profile').click();

const guide='<div class="row"><span>Di chuyển 8 hướng</span><kbd>W A S D</kbd></div>'+
 '<div class="row"><span>Ngắm độc lập</span><kbd>Rê chuột</kbd></div>'+
 '<div class="row"><span>Bắn</span><kbd>Chuột trái</kbd><kbd>Space</kbd></div>';
const skillNotes={
  laser:'Ngắm theo vạch ngắn rồi bắn một tia dài. Tia có thể dội qua nhiều bức tường và trúng cả xe bạn.',
  seeker:'Bay tự do 5 giây, rồi đuổi theo xe gần nhất trong tối đa 10 giây, kể cả xe đã phóng nó.',
  ghost:'Né đạn trong 4 giây.',
  rapid:'Tăng tốc độ bắn trong 6 giây.',
  shield:'Chặn một lần trúng đạn trong 10 giây.',
  speed:'Di chuyển nhanh hơn trong 8 giây.',
  triple:'Bắn tỏa ba hướng trong 8 giây.'
};
$('help').onclick=()=>{
  panel('Cách chơi',
    '<p>Xe cuối cùng còn lại được <b>1 điểm</b>. Đạt <b>5 điểm</b> trước để thắng trận. Cẩn thận với đạn nảy của chính bạn!</p>'+
    (touch.matches?'<p>Kéo cần trái để lái. Kéo nút phải để ngắm và bắn. Xoay ngang để nhìn rõ hơn.</p>':guide)+
    '<p>Chọn <b>Tạo phòng</b> để mời bạn bè. <b>Chơi ngay</b> để đấu với máy.</p>'+
    '<p>Vật phẩm xuất hiện ngẫu nhiên sau vài giây. Lái qua để nhặt. Với laser và tên lửa, nhả nút rồi bắn một lần để dùng.</p>'+
    '<div class="skills">'+Object.entries(skillNotes).map(([type,text])=>
      '<div class="skill" style="--accent:'+bonuses[type][1]+'"><b>'+bonuses[type][0]+'</b><p>'+text+'</p></div>'
    ).join('')+'</div><button id="gotit" class="yellow">Đã hiểu</button>');
  $('gotit').onclick=hide;
};
function tank(i){
  return '<img alt="" src="'+$('profile').querySelector('img').getAttribute('src')+'" style="filter:hue-rotate('+[0,-79,123,-34][i]+'deg)">';
}
$('quick').onclick=()=>begin('solo',[name,'Sấm','Chớp'],0);
$('local').onclick=()=>{
  panel('2 người cùng máy','<p>Xe xanh ngắm bằng chuột và bắn bằng chuột trái hoặc Space. Xe đỏ ngắm theo hướng đi, bấm phím dấu phẩy và dấu chấm để xoay tháp pháo độc lập.</p>'+
    '<div class="row">'+tank(0)+'<span>Xe xanh</span><kbd>WASD</kbd><kbd>Space</kbd></div>'+
    '<div class="row">'+tank(1)+'<span>Xe đỏ</span><kbd>↑←↓→</kbd><kbd>, .</kbd><kbd>Enter</kbd></div>'+
    '<button class="yellow" id="ready">Bắt đầu</button>');
  $('ready').onclick=()=>begin('shared',['Xe xanh','Xe đỏ'],0);
};

let net,roomCode,mode,me,engine,state,arena,playing=false,paused=false,finished=false;
let previous,frame,lastFrame=0,lastSend=0,remoteInputs=[],inputAt=[],lastInput,clockKey='';
const keys=new Set();
let moveA,touchAim,cursor,stickId,fireId,fireOrigin,trigger=false,tap=false,manualRed=false;
let historyInputs=[],seq=0,predicted=null,remoteTaps=[],ack=[],errorX=0,errorY=0;
function release(){
  keys.clear();moveA=touchAim=cursor=stickId=fireId=fireOrigin=undefined;trigger=tap=false;
  $('stick').firstElementChild.style.transform='';
  $('fire').classList.remove('aiming');
}
function quit(){
  net?.close();net=null;playing=false;paused=false;
  cancelAnimationFrame(frame);release();hide();
  $('home').hidden=false;$('battle').hidden=true;
  state=engine=previous=arena=null;
}
$('create').onclick=()=>{
  net=new Net(onNetwork);
  roomCode=net.host(name);
  lobby(true);
};
function lobby(host){
  panel('Phòng đấu','<button id="invite" class="small" title="Sao chép mã phòng">'+roomCode+'<svg><use href="#copy"/></svg></button>'+
    '<p id="status" class="note">'+(host?'Đang kết nối Internet…':'Đã vào phòng')+'</p>'+
    '<div id="list"></div>'+
    (location.protocol.startsWith('http')?'<button id="link">Sao chép liên kết mời</button>':'')+
    (host?'<button id="start" class="yellow" disabled>Chờ người chơi</button>':'<p>Đợi chủ phòng bắt đầu trận đấu…</p>'),quit);
  if(host){
    $('start').onclick=()=>net.start(5);
    setTimeout(()=>{if(net?.isHost&&!net.online&&$('status'))online(false)},9000);
  }
  $('invite').onclick=()=>copy(roomCode);
  if($('link'))$('link').onclick=()=>copy(location.origin+location.pathname+'#'+roomCode);
}
async function copy(text){
  try{
    await navigator.clipboard.writeText(text);
    if($('status')){
      $('status').textContent=text===roomCode?'Đã sao chép mã phòng!':'Đã sao chép liên kết mời!';
      setTimeout(()=>{if($('status')&&net?.isHost)online(net.online)},2000);
    }
  }catch{window.prompt('Sao chép để mời bạn bè',text)}
}
function online(ok){
  if($('status')&&net?.isHost)$('status').textContent=ok?'Đã kết nối · Gửi mã này cho bạn bè':'Chưa kết nối Internet · Đang thử lại…';
}
function join(code=''){
  panel('Vào phòng','<form>'+field+'<input id="code" required maxlength="6" minlength="6" placeholder="MÃ PHÒNG" aria-label="Mã phòng" spellcheck="false" autocapitalize="characters" autocomplete="off"><button class="yellow">Vào phòng</button></form>');
  const input=nameField(),box=$('code');
  box.value=code;
  box.oninput=()=>{box.value=box.value.toUpperCase().replace(/[^A-Z0-9]/g,'')};
  if(!code)box.focus();
  input.form.onsubmit=e=>{
    e.preventDefault();
    if(!setName(input))return;
    roomCode=box.value.trim().toUpperCase();
    panel('Đang kết nối','<p>Đang tìm phòng '+roomCode.replace(/[^A-Z0-9]/g,'')+'…</p><button id="abort">Hủy</button>',quit);
    $('abort').onclick=quit;
    net=new Net(onNetwork);
    net.join(roomCode,name);
  };
}
$('enter').onclick=()=>join();
function invite(){
  const code=location.hash.slice(1).toUpperCase();
  if(/^[A-Z0-9]{6}$/.test(code)&&!playing){
    try{history.replaceState(null,'',location.pathname)}catch{}
    quit();join(code);
  }
}
window.addEventListener('hashchange',invite);
invite();
function onNetwork(event,data){
  switch(event){
    case 'online': online(data);break;
    case 'roster':{
      if(!$('list'))lobby(false);
      $('list').innerHTML='';
      for(let i=0;i<4;i++){
        const row=document.createElement('div');row.className='slot';
        if(i<data.names.length){
          row.innerHTML=tank(i)+'<strong></strong><small></small>';
          row.querySelector('strong').textContent=data.names[i];
          row.style.color=paints[i][0];
          row.querySelector('small').textContent=[!i?'Chủ phòng':'',i===data.me?'Bạn':''].filter(Boolean).join(' · ');
        }else row.textContent='Vị trí trống';
        $('list').append(row);
      }
      if($('start')){
        $('start').disabled=data.names.length<2;
        $('start').textContent=$('start').disabled?'Chờ người chơi':'Bắt đầu · '+data.names.length+'/4';
      }
      break;
    }
    case 'start':begin('online',data.names,data.me);break;
    case 'input':
      if(data.input.fire&&!remoteInputs[data.index]?.fire)remoteTaps[data.index]=true;
      remoteInputs[data.index]=data.input;inputAt[data.index]=performance.now();
      ack[data.index]={seq:data.input.seq,elapsed:0};
      break;
    case 'state':
      if(playing&&!finished){
        previous=state;state=data;lastFrame=performance.now();
        reconcile();
      }
      break;
    case 'disconnect':
      if(engine?.state.players[data]){
        const p=engine.state.players[data];p.bot=true;
        if(!finished)notice(p.name+' đã rời trận. Máy sẽ chơi thay.');
        else if(net.count<2&&$('again')){$('again').disabled=true;$('again').textContent='Bạn chơi đã rời trận'}
      }
      break;
    case 'error':quit();notice(data);break;
  }
}

const controls=['KeyW','KeyS','KeyA','KeyD','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','NumpadEnter','Comma','Period'];
window.addEventListener('keydown',e=>{
  if(!playing||modal.open)return;
  if(e.code==='Escape'||e.code==='KeyP'){
    if(!e.repeat){e.preventDefault();pause()}
  }else if(controls.includes(e.code)){
    e.preventDefault();
    if(mode==='shared'&&(e.code==='Comma'||e.code==='Period'))manualRed=true;
    keys.add(e.code);if(!e.repeat)unlock();
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{
  release();
  if(document.hidden&&playing&&!net&&!modal.open)pause();
});
const stick=$('stick'),fire=$('fire'),canvas=$('arena');
function steer(e){
  if(stickId!==e.pointerId)return;
  const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const distance=Math.hypot(x,y),limit=r.width*.31,ratio=Math.min(1,limit/Math.max(1,distance));
  moveA=distance>limit*.22?Math.atan2(y,x):undefined;
  stick.firstElementChild.style.transform='translate('+x*ratio+'px,'+y*ratio+'px)';
}
stick.onpointerdown=e=>{
  stickId=e.pointerId;stick.setPointerCapture(stickId);steer(e);
};
stick.onpointermove=steer;
stick.onlostpointercapture=e=>{
  if(stickId===e.pointerId){stickId=moveA=undefined;stick.firstElementChild.style.transform=''}
};
const singleUse=()=>['laser','seeker'].includes(state?.players[me]?.power);
fire.onpointerdown=e=>{
  if(fireId!==undefined)return;
  cursor=undefined;
  fireId=e.pointerId;fire.setPointerCapture(fireId);fireOrigin=[e.clientX,e.clientY];
  fire.classList.add('aiming');unlock();
  trigger=!singleUse();
  if(trigger)tap=true;
};
fire.onpointermove=e=>{
  if(e.pointerId!==fireId||!fireOrigin)return;
  const dx=e.clientX-fireOrigin[0],dy=e.clientY-fireOrigin[1];
  if(Math.hypot(dx,dy)>7)touchAim=Math.atan2(dy,dx);
};
fire.onpointerup=e=>{
  if(fireId===e.pointerId&&!trigger)tap=true;
};
fire.onlostpointercapture=e=>{
  if(fireId!==e.pointerId)return;
  trigger=false;fireId=fireOrigin=undefined;fire.classList.remove('aiming');
};
$('touch').oncontextmenu=e=>e.preventDefault();
function aimMouse(e){
  if(!playing||modal.open||e.pointerType==='touch')return;
  const r=canvas.getBoundingClientRect();
  if(!r.width||!r.height)return;
  cursor={x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*576/r.height};
}
window.addEventListener('pointermove',aimMouse);
canvas.onpointerdown=e=>{
  if(e.button!==0||e.pointerType==='touch'||!playing||modal.open)return;
  e.preventDefault();aimMouse(e);unlock();tap=trigger=true;
};
window.addEventListener('pointerup',e=>{
  if(e.pointerType!=='touch'&&e.button===0)trigger=false;
});
window.addEventListener('pointercancel',e=>{
  if(e.pointerType!=='touch')trigger=false;
});
canvas.oncontextmenu=e=>e.preventDefault();

function input(i){
  const down=(a,b)=>(i===0&&keys.has(a))||((i===1||mode!=='shared')&&keys.has(b));
  const p=predicted||state?.players[me];
  const command={
    up:down('KeyW','ArrowUp'),down:down('KeyS','ArrowDown'),
    left:down('KeyA','ArrowLeft'),right:down('KeyD','ArrowRight'),
    fire:down('Space','Enter')||down('Space','NumpadEnter')
  };
  if(i===0){
    if(cursor&&p)command.a=Math.atan2(cursor.y-p.y,cursor.x-p.x);
    else if(Number.isFinite(touchAim))command.a=touchAim;
    command.moveA=moveA;
    command.fire=command.fire||trigger||tap;
    tap=false;
  }else if(manualRed)command.turn=Number(keys.has('Period'))-Number(keys.has('Comma'));
  return command;
}

function begin(type,names,index){
  cancelAnimationFrame(frame);release();hide();
  mode=type;me=index;playing=true;paused=false;finished=false;
  $('home').hidden=true;$('battle').hidden=false;
  $('battle').classList.toggle('shared',mode==='shared');
  $('banner').hidden=true;
  document.activeElement?.blur();
  arena=new Arena($('arena'),sound);
  $('scores').innerHTML='';
  names.forEach((n,i)=>{
    const el=document.createElement('div');el.className='score';el.style.color=paints[i][0];
    el.innerHTML=tank(i)+'<b></b><span>0</span>';
    el.querySelector('b').textContent=i===me&&mode!=='shared'?'Bạn':n;
    $('scores').append(el);
  });
  engine=me===0?new Engine(names.map((n,i)=>({name:n,bot:mode==='solo'&&i>0}))):null;
  state=engine?.state;previous=null;
  remoteInputs=[];inputAt=[];lastSend=0;lastInput=null;clockKey='';
  lastFrame=0;manualRed=false;errorX=errorY=seq=0;
  predicted=null;historyInputs=[];remoteTaps=[];ack=[];
  lastTime=performance.now();
  frame=requestAnimationFrame(loop);
}
function pause(){
  if(!playing||finished||modal.open)return;
  release();paused=!net;
  function resume(){hide();paused=false;lastTime=performance.now()}
  panel(net?'Trận trực tuyến':'Tạm dừng',
    (net?'<p>Trận đấu vẫn tiếp tục.'+(net.isHost?' Nếu bạn rời trận, phòng sẽ đóng.':'')+'</p>':'<p>Ai đạt <b>5 điểm</b> trước sẽ thắng.</p>')+
    '<button class="yellow" id="resume">Tiếp tục</button><button id="leave">Rời trận</button>',resume);
  $('resume').onclick=resume;$('leave').onclick=quit;
}
$('menu').onclick=pause;

function result(){
  finished=true;release();
  if(mode!=='shared'){
    const increment=key=>save(keyOf(key),(Number(read(keyOf(key)))||0)+1);
    increment('matches');
    if(state.winner===me)increment('wins');
  }
  if(state.winner===me||mode==='shared')sound('win');
  const winner=state.players[state.winner];
  const title=mode!=='shared'&&state.winner===me?'Bạn chiến thắng!':winner.name+' thắng!';
  panel(title,'<div id="list"></div>'+
    (me===0?'<button class="yellow" id="again">Chơi lại</button>':'<p>Chờ chủ phòng bắt đầu trận mới…</p>')+
    '<button id="leave">Về màn hình chính</button>',null);
  const ranking=state.players.map((p,i)=>({...p,i})).sort((a,b)=>b.score-a.score);
  for(const p of ranking){
    const row=document.createElement('div');
    row.className='slot';row.style.color=paints[p.i][0];
    row.innerHTML=tank(p.i)+'<strong></strong><small></small>';
    row.querySelector('strong').textContent=p.name;
    row.querySelector('small').textContent=p.score+' điểm';
    $('list').append(row);
  }
  if($('again')){
    $('again').disabled=!!net&&net.count<2;
    if($('again').disabled)$('again').textContent='Bạn chơi đã rời trận';
    $('again').onclick=()=>net?net.start(5):begin(mode,state.players.map(p=>p.name),0);
  }
  $('leave').onclick=quit;
}
function put(id,text){if($(id).textContent!==text)$(id).textContent=text}
function hud(s){
  const secs=Math.ceil(s.time);
  const message=s.phase==='countdown'?secs:s.phase==='round'?(s.winner<0?'Hòa!':s.players[s.winner].name+' +1'):'';
  $('banner').hidden=!message;
  if(message)put('banner',String(message));
  if(clockKey!==s.phase+secs){
    clockKey=s.phase+secs;
    if(s.phase==='countdown')sound('count');
    if(s.phase==='play'&&secs===55)sound('go');
    if(s.phase==='round'&&s.winner===me)sound('pickup');
  }
  const scores=$('scores').children;
  s.players.forEach((p,i)=>{
    const el=scores[i];
    if(el.lastElementChild.textContent!==String(p.score))el.lastElementChild.textContent=p.score;
    el.style.opacity=p.alive?1:.52;
  });
  put('round','Vòng '+s.round);
  put('time',s.phase==='play'?'0:'+String(secs).padStart(2,'0'):'5 điểm');
  const player=s.players[me];
  let hint=mode==='shared'?'WASD + chuột   /   ↑←↓→ + , . + Enter':
    touch.matches?'Trái để lái · Phải để ngắm và bắn':'WASD để lái　·　Rê chuột để ngắm　·　Nhấp trái để bắn';
  let color='';
  if(mode!=='shared'&&!player.alive)hint='Chờ vòng tiếp theo…';
  else if(mode!=='shared'&&s.missiles.some(m=>m.target===me)){
    hint='Tên lửa đang đuổi bạn!';color='#ff8c46';
  }else if(player.power&&bonuses[player.power]){
    color=bonuses[player.power][1];
    hint=bonuses[player.power][0]+' · '+(player.powerTime>0?Math.ceil(player.powerTime)+'s':
      touch.matches?'Kéo ngắm, thả bắn':'Nhấp để bắn');
  }
  $('keys').style.color=color;
  put('keys',hint);
}

// Predict the local tank on every animation frame. Rebuild its position from
// the host's last acknowledged control and replay only the unprocessed time.
function reconcile(){
  const real=state.players[me];
  if(state.phase!=='play'||!real.alive||previous?.round!==state.round){
    predicted=null;historyInputs=[];errorX=errorY=0;lastInput=null;
    return;
  }
  const confirmed=state.ack?.[me];
  if(Number.isSafeInteger(confirmed?.seq)){
    historyInputs=historyInputs.filter(entry=>entry.seq>=confirmed.seq);
  }
  const next={...real};
  let budget=.35;
  for(const entry of historyInputs){
    const consumed=entry.seq===confirmed?.seq&&Number.isFinite(confirmed.elapsed)?confirmed.elapsed:0;
    const dt=Math.min(budget,Math.max(0,entry.dt-consumed));
    if(dt>0)Engine.movePlayer(next,entry.command,dt,state.walls);
    budget-=dt;
  }
  if(predicted&&Math.hypot(predicted.x-next.x,predicted.y-next.y)<26){
    errorX+=predicted.x-next.x;errorY+=predicted.y-next.y;
  }else errorX=errorY=0;
  predicted=next;
}
function guestStep(mine,now,dt){
  const raw=JSON.stringify(mine);
  if(raw!==lastInput||now-lastSend>=100||!historyInputs.length){
    const command={...mine,seq:++seq};
    net.sendInput(command);lastInput=raw;lastSend=now;
    historyInputs.push({command,seq,dt:0});
    if(historyInputs.length>64)historyInputs.shift();
  }
  if(!predicted)return;
  historyInputs.at(-1).dt+=dt;
  Engine.movePlayer(predicted,mine,dt,state.walls);
  const factor=Math.exp(-dt*22);
  errorX*=factor;errorY*=factor;
}

// Interpolate the other tanks and moving projectiles between snapshots.
function interpolate(t){
  if(!previous||previous.round!==state.round||state.phase!=='play')return state;
  const ratio=Math.max(0,Math.min(1,(t-lastFrame)/40));
  const smooth=(p,q)=>{
    if(!q)return p;
    const v={...p,x:q.x+(p.x-q.x)*ratio,y:q.y+(p.y-q.y)*ratio};
    if('a' in p){const delta=p.a-q.a;v.a=q.a+Math.atan2(Math.sin(delta),Math.cos(delta))*ratio}
    return v;
  };
  return {...state,players:state.players.map((p,i)=>i===me&&predicted?
      {...predicted,x:predicted.x+errorX,y:predicted.y+errorY}:smooth(p,previous.players[i])),
    missiles:state.missiles.map(p=>smooth(p,previous.missiles.find(q=>q.id===p.id))),
    bullets:state.bullets.map(p=>smooth(p,previous.bullets.find(q=>q.id===p.id)))};
}
let lastTime=0;
function loop(now){
  if(!playing||finished)return;
  const dt=Math.min(.1,Math.max(0,(now-lastTime)/1000));
  lastTime=now;
  if(!paused){
    const mine=input(0);
    if(engine){
      const inputs=remoteInputs.map((v,i)=>{
        if(now-inputAt[i]>600)return {};
        if(state.phase==='play')ack[i].elapsed+=dt;
        const fire=v.fire||remoteTaps[i];
        remoteTaps[i]=false;
        return {...v,fire};
      });
      inputs[0]=mine;
      if(mode==='shared')inputs[1]=input(1);
      engine.step(dt,inputs);
      if(net&&(now-lastSend>=30||state.phase==='end')){
        state.ack=ack;
        net.sendState(state);lastSend=now;
      }
    }else{
      guestStep(mine,now,dt);
    }
    if(state){
      arena.draw(engine?state:interpolate(now),mode==='shared'?-1:me,dt,now/1000);
      hud(state);
      if(state.phase==='end'){result();return}
    }
  }
  frame=requestAnimationFrame(loop);
}
})();
