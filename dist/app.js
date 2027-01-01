(() => {
'use strict';
const $=id=>document.getElementById(id);
const all=selector=>Array.from(document.querySelectorAll(selector));
const touch=matchMedia('(pointer:coarse),(max-width:700px)');
const read=key=>{try{return localStorage.getItem('rush-'+key)}catch{return null}};
const save=(key,value)=>{try{localStorage.setItem('rush-'+key,value)}catch{}};
const remove=key=>{try{localStorage.removeItem('rush-'+key)}catch{}};
// Bots keep what they learned from each round between visits (learnRound in dist/engine.js).
try{Engine.loadBotMemory(JSON.parse(read('bot-memory')||'null'))}catch{}
Engine.onLearn=()=>save('bot-memory',JSON.stringify(Engine.botMemory(),(k,v)=>typeof v==='number'?Math.round(v*1e4)/1e4:v));
const clean=value=>String(value||'').normalize('NFC').replace(/[<>&"'\u0000-\u001F\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,14);
const profileKey=document.body.dataset.player||'';
// Playtest switch, on for now: no sign-in anywhere, and all eight heroes can be picked in every
// mode. false brings back the sign-in for rooms and matchmaking, and keeps the heroes marked
// preview:true in the training yard only.
const OPEN_TEST=true;

// Starter heroes: Red (Nam Súng Lục) and Green (Nữ Tiểu Liên) are one gun hero in two looks
// (Q Lăn Né); Hunter (Lao Thủ) slashes, throws charged javelins and dives from the sky with Q Thiên Thương Giáng.
const STARTERS=[
  {id:'red',   name:'Nam Súng Lục',     colorIndex:1, accent:'#ff6e5e', skillTitle:'Q: Lăn Né · Súng Lục', skillDesc:'Xoay 8 hướng mượt, áo khoác da, khăn đỏ & lăn né đạn.', hasSkill:true},
  {id:'green', name:'Nữ Tiểu Liên',     colorIndex:0, accent:'#7be053', skillTitle:'Q: Lăn Né · Tiểu Liên', skillDesc:'Tóc hai bím, mũ nồi, xả tiểu liên 4 hướng & lăn né.', hasSkill:true},
  {id:'hunter',name:'Lao Thủ',          colorIndex:3, accent:'#8ee2be', skillTitle:'Ném Lao · Thiên Thương Giáng', skillDesc:'Nhấp chém, giữ gồng ném lao (3 cây). Q bay lên trời, Q nữa đâm xuống.', hasSkill:true},
  // Kỹ Sư Drone: look preview, only in Test Nhân Vật until her kit is signed off (preview:true
  // keeps her out of the starter picker, the shop and online rooms, unless OPEN_TEST is on).
  {id:'engineer',name:'Kỹ Sư Drone',   colorIndex:2, accent:'#ff9a4a', skillTitle:'Cầu Năng Lượng · Lái Drone Chiến Đấu', skillDesc:'Bắn cầu năng lượng nổ (4 quả). Q đứng yên cầm tay điều khiển lái drone bay (3 máu, trúng 3 đòn tự nổ), nhấp chuột bắn đạn, tự nổ sau 10s hoặc bấm Q kích nổ ngay.', hasSkill:true, isNew:true, preview:true},
  // Song Kiếm: dual-blade assassin, also a Test Nhân Vật preview for now.
  {id:'blade',name:'Song Kiếm',        colorIndex:2, accent:'#5cb6ff', skillTitle:'Liên Trảm · Ảnh Bộ', skillDesc:'Giữ chuột chém liên hoàn 2 kiếm, nhát 3 xoay lốc 360° chém rơi đạn, chém sau lưng mạnh hơn. Q lướt 2 lần tầm ngắn, nhấn Q lần 3 biến về vị trí ban đầu.', hasSkill:true, isNew:true, preview:true},
  // Rối Sư: dagger tap-slash, 1-throw charged dagger (auto-reloads), 20s Marionette form (long-range slash wave + giant poison needle) & Q 3-hit joint drill combo!
  {id:'puppeteer',name:'Rối Sư',       colorIndex:1, accent:'#c084fc', skillTitle:'Lên Dây · Hợp Kích Khoan', skillDesc:'Nhấp chém dao ngắn, giữ tụ ném 1 dao rồi nạp lại. Q gọi rối 20s (hồi 35s): nhấp rối nhích sát chủ chém sóng khí thật xa, giữ nhả 1 kim độc khổng lồ. Bấm Q lần 1-2 cùng bay chém, lần 3 nhảy trời khoan đất, rồi chờ 6s là Q lại được. Rối ở đến hết 20s.', hasSkill:true, isNew:true, preview:true},
  // Hiệp Sĩ Khiên: 3-hit sword-wave combo + Hit-3 overhead Excalibur beam + rest; Q 4s stationary absorb shield (grows bigger per shot!) -> scaled shockwave detonation!
  {id:'knight',name:'Hiệp Sĩ Khiên',   colorIndex:0, accent:'#e0bb5c', skillTitle:'Kiếm Khí Excalibur · Khiên Hấp Thụ', skillDesc:'Đứng yên khi đánh thường, chém 3 phát rồi hồi chiêu: 2 phát đầu bắn kiếm khí lưỡi liềm, phát 3 chém từ trên trời phóng kiếm khí thẳng Excalibur! Q giơ Đại Khiên đứng yên 4s (khóa 1 hướng), hấp thụ mọi đạn bắn trúng để khiên ngày càng to hơn; hết 4s hoặc bấm Q lại kích nổ sóng xung kích càng lớn theo lượng đạn đã hấp thụ.', hasSkill:true, isNew:true, preview:true},
  // Chiến Binh Vòng Đao: two returning chakrams instead of a gun; Q circling rings that stop shots, then a fan throw.
  {id:'chakram',name:'Chiến Binh Vòng Đao', colorIndex:2, accent:'#4fd1a8', skillTitle:'Vòng Đao · Vòng Đao Hộ Thân', skillDesc:'Ném vòng đao bay thẳng rồi tự quay về tay (xuyên tường lúc về), mỗi lần ném cứa mỗi địch một lần, trượt lượt đi vẫn cứa được lượt về. Có 2 vòng, không cần nạp đạn. Q: 3 vòng đao xoay quanh người 3s chặn đạn và cứa địch đứng sát; nhấn Q lần nữa bắn 3 vòng toả hình quạt.', hasSkill:true, isNew:true, preview:true},
];
// Heroes anyone can pick outside the training yard.
const PLAYABLE=STARTERS.filter(s=>OPEN_TEST||!s.preview);
// Q skill names shown on the skill button and in hints.
const SKILL_NAMES={roll:'Lăn Né',leap:'Thiên Thương',drone:'Drone',dash:'Ảnh Bộ',puppet:'Lên Dây',guard:'Khiên',orbit:'Hộ Thân'};
const RESERVED_NAMES=new Set(['boss','boss hắc ám','boss thiết giáp','tân binh','người chơi','sấm','chớp']);

function starterById(id){
  return STARTERS.find(s=>s.id===id)||STARTERS[0];
}

// Local account registry (persists registered Gmail accounts & unique player names on this browser).
function loadAccounts(){
  try{
    const parsed=JSON.parse(read('accounts')||'{}');
    return parsed&&typeof parsed==='object'?parsed:{};
  }catch{return {}}
}
function saveAccounts(accounts){
  save('accounts',JSON.stringify(accounts));
}
function normalizeEmail(raw){
  return String(raw||'').trim().toLowerCase();
}
function isValidGmail(email){
  return /^[a-z0-9._%+-]+@gmail\.com$/.test(email);
}
async function hashPassword(email,password){
  const input='tank-rush-v2:'+email+':'+password;
  try{
    if(crypto?.subtle){
      const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input));
      return Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('');
    }
  }catch{}
  let h1=0x811c9dc5,h2=0x01000193;
  for(let i=0;i<input.length;i++){
    const ch=input.charCodeAt(i);
    h1=Math.imul(h1^ch,16777619)>>>0;
    h2=Math.imul(h2^(ch+i),2246822519)>>>0;
  }
  return h1.toString(16).padStart(8,'0')+h2.toString(16).padStart(8,'0');
}
function isNameTaken(candidate,excludeEmail=''){
  const norm=clean(candidate).toLowerCase();
  if(!norm||RESERVED_NAMES.has(norm))return true;
  const accounts=loadAccounts();
  for(const [mail,acc] of Object.entries(accounts)){
    if(mail===excludeEmail)continue;
    if(acc?.name&&clean(acc.name).toLowerCase()===norm)return true;
  }
  return false;
}

let currentEmail=normalizeEmail(read('session')||'');
function getAccount(){
  if(!currentEmail)return null;
  const accounts=loadAccounts();
  return accounts[currentEmail]||null;
}
function updateAccount(patch){
  if(!currentEmail)return null;
  const accounts=loadAccounts();
  if(!accounts[currentEmail])return null;
  accounts[currentEmail]={...accounts[currentEmail],...patch};
  saveAccounts(accounts);
  return accounts[currentEmail];
}
function isOnboarded(acc=getAccount()){
  return Boolean(acc&&acc.name&&acc.tankId);
}
function activeName(){
  const acc=getAccount();
  if(acc?.name)return acc.name;
  if(profileKey)return 'Tay lái '+profileKey.slice(0,4).toUpperCase();
  return OPEN_TEST?journey.guild.ten||guestName:'Tân binh';   // a guest goes by the name given in the opening
}
// Nobody signs in while OPEN_TEST is on: a number tells guests apart in a room. New on each page
// load, so two tabs of one browser differ too.
const guestName='Tân binh '+(100+Math.floor(Math.random()*900));
// Kept in memory too: storage may be blocked (inside a frame, private browsing).
let guestHero=read('guest-hero')||'';   // '': nobody has been chosen on this machine yet
function activeStarter(){
  const st=starterById(getAccount()?.tankId||guestHero||'red');
  return PLAYABLE.includes(st)?st:STARTERS[0];
}
function chooseHero(id){
  guestHero=id;save('guest-hero',id);
  if(getAccount()){updateAccount({tankId:id});syncAccountUI()}
}

function syncAccountUI(){
  const acc=getAccount();
  const box=$('account');
  if(!acc||!isOnboarded(acc)){
    box.hidden=true;
    return;
  }
  const st=starterById(acc.tankId);
  box.hidden=false;
  $('name').textContent=acc.name;
  $('account-sub').textContent=st.name;
  $('account-sub').style.color=st.accent;
  window.Showcase?.drawTank($('profile-tank'),st.id,0);
}
syncAccountUI();

// Synthesized arcade sounds. Only create an audio context after a gesture.
let audio, desk, past=null, audible=read('sound')!=='off';
function unlock(){
  try{
    if(audible && !audio) {audio=new (window.AudioContext||window.webkitAudioContext)();desk=audio.desk=audio.createGain();desk.connect(audio.destination)}   // the desk: every sound and the music go through it, so that everything can fall silent at once
    if(audible && audio.state==='suspended')audio.resume().catch(()=>{});
  }catch{}
}
function tone(from,to,seconds,vol=.04,delay=0,type='square'){
  if(!audio||!audible||audio.state!=='running')return;
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;
  osc.type=type;osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+seconds);
  gain.gain.setValueAtTime(vol,t);gain.gain.exponentialRampToValueAtTime(.0001,t+seconds);
  osc.connect(gain);gain.connect(past||desk);osc.start(t);osc.stop(t+seconds);
}
// Rushing air or cloth: filtered noise whose pitch slides from one frequency to another.
let hissBuffer=null;
function hiss(from,to,seconds,vol=.03,delay=0,q=.8){
  if(!audio||!audible||audio.state!=='running')return;
  if(!hissBuffer){
    hissBuffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
    const d=hissBuffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),t=audio.currentTime+delay;
  src.buffer=hissBuffer;src.loop=true;filter.type='bandpass';filter.Q.value=q;
  filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+seconds);
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(vol,t+Math.min(.08,seconds*.3));gain.gain.linearRampToValueAtTime(.0001,t+seconds);
  src.connect(filter);filter.connect(gain);gain.connect(past||desk);src.start(t,Math.random()*.5);src.stop(t+seconds);
}
// Everything goes quiet, the music too, for some seconds at most; the next blow opens it again. past: the way for the one thing that may be heard in such a silence.
function hush(seconds=3){
  if(!audio)return;const t=audio.currentTime,g=desk.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+.06);g.setValueAtTime(0,t+seconds);g.linearRampToValueAtTime(1,t+seconds+.8);
}
function unhush(){if(!audio)return;const t=audio.currentTime,g=desk.gain;g.cancelScheduledValues(t);g.setValueAtTime(1,t)}
// A scream is not high, it is rough: its loudness breaks some seventy times a second, which no voice does that is all right.
// Five voices that rise at once through a throat (two bands), driven until they tear. side, tune, late: one throat at each ear, not quite in tune
// and not quite at once: then it is not in front of one, it is all around.
let torn=null;
function scream(vol=.3,seconds=1.15,side=0,tune=1,late=0){
  if(!audio||!audible||audio.state!=='running')return;
  const t=audio.currentTime+late,out=audio.createGain(),rough=audio.createGain(),ear=side&&audio.createStereoPanner?audio.createStereoPanner():null,beat=audio.createOscillator(),deep=audio.createGain(),drive=audio.createWaveShaper();
  drive.curve=torn||=Float32Array.from({length:512},(_,i)=>Math.tanh((i/255.5-1)*5));
  beat.type='triangle';beat.frequency.setValueAtTime(62,t);beat.frequency.linearRampToValueAtTime(84,t+.25);beat.frequency.linearRampToValueAtTime(43,t+seconds);deep.gain.value=.55;rough.gain.value=.5;beat.connect(deep);deep.connect(rough.gain);
  out.gain.setValueAtTime(vol,t);out.gain.setValueAtTime(vol,t+seconds*.55);out.gain.exponentialRampToValueAtTime(.0001,t+seconds);
  for(const f of [900,1500,2900]){const band=audio.createBiquadFilter();band.type='bandpass';band.frequency.value=f;band.Q.value=1.1;drive.connect(band);band.connect(rough)}
  rough.connect(out);if(ear){ear.pan.value=side;out.connect(ear);ear.connect(desk)}else out.connect(desk);
  for(const [v,k] of [[523,.5],[587,.5],[831,.4],[1108,.34],[1244,.3]]){
    const f=v*tune,osc=audio.createOscillator(),g=audio.createGain();osc.type='sawtooth';g.gain.value=k;osc.frequency.setValueAtTime(f*.62,t);osc.frequency.exponentialRampToValueAtTime(f*1.18,t+.07);osc.frequency.linearRampToValueAtTime(f*1.05,t+seconds*.5);osc.frequency.exponentialRampToValueAtTime(f*.55,t+seconds);
    osc.connect(g);g.connect(drive);osc.start(t);osc.stop(t+seconds);
  }
  beat.start(t);beat.stop(t+seconds);
}
function sound(type){
  switch(type){
    case 'laser':tone(1750,90,.48,.07,0,'sawtooth');tone(830,270,.34,.045);break;
    case 'seeker':tone(80,490,.55,.07,0,'sawtooth');break;
    case 'lock':tone(1050,1050,.12);tone(1050,1050,.12,.04,.15);break;
    case 'shoot':tone(230,49,.16,.055);break;
    case 'warp':tone(240,1400,.16,.03,0,'sine');tone(1800,600,.12,.016,.05,'triangle');break;
    case 'bush':tone(2600,900,.08,.016,0,'triangle');tone(1900,700,.07,.012,.05,'triangle');break;
    case 'splash':tone(700,170,.2,.03,0,'sine');tone(1500,520,.12,.014,.04,'triangle');break;
    case 'throw':tone(520,160,.14,.04,0,'triangle');tone(1200,700,.08,.02,0,'sine');break;
    case 'charged':tone(1320,1320,.06,.035,0,'square');tone(1760,1760,.08,.03,.06,'square');break;
    case 'leap':tone(300,900,.22,.05,0,'triangle');break;
    // Chạy Bo opening: engines' drone aboard, take-off, out of the door, the rush of the fall (every
    // .3 s while it lasts), the canopy cracking open, the quiet glide, touchdown and its settling cloth.
    case 'hum':tone(62,58,.55,.018,0,'sawtooth');tone(124,118,.5,.008,0,'square');break;
    case 'takeoff':tone(70,190,1.4,.035,0,'sawtooth');break;
    case 'jump':hiss(500,1900,.5,.09);tone(420,150,.3,.02,0,'triangle');break;
    case 'wind':hiss(900,1200,.46,.07);break;
    case 'canopy':hiss(1500,320,.34,.16,0,.6);tone(130,52,.22,.07,.05,'triangle');break;
    case 'glide':hiss(420,360,.46,.045);break;
    case 'land':tone(150,48,.2,.06,0,'square');hiss(700,240,.5,.05,.06);break;
    case 'join':tone(880,1320,.07,.012,0,'triangle');break;
    case 'slam':tone(160,40,.32,.1,0,'sawtooth');tone(900,300,.12,.04,0,'square');break;
    case 'dive':tone(1100,260,.3,.05,0,'triangle');break;
    case 'slash':tone(900,200,.1,.05,0,'sawtooth');tone(2400,900,.06,.02,0,'sine');break;
    case 'cut':tone(1500,500,.07,.035,0,'sawtooth');tone(3200,1800,.04,.015,0,'sine');break;
    case 'spin':tone(600,1800,.18,.04,0,'sawtooth');tone(2600,1200,.14,.02,.04,'sine');break;
    case 'parry':tone(2400,2400,.05,.03,0,'square');tone(3600,3000,.06,.02,.03,'sine');break;
    case 'dash':tone(1800,300,.16,.04,0,'triangle');tone(500,200,.1,.02,0,'sawtooth');break;
    case 'dashCut':tone(2200,700,.09,.04,0,'sawtooth');break;
    case 'blink':tone(300,1500,.12,.035,0,'triangle');tone(1800,2400,.06,.02,.05,'sine');break;
    case 'puppet':tone(140,420,.34,.05,0,'sawtooth');tone(900,600,.08,.02,.06,'triangle');tone(700,450,.08,.02,.18,'triangle');break;
    case 'daggerSlash':tone(1650,620,.08,.04,0,'sawtooth');tone(3100,1600,.045,.02,0,'sine');break;
    case 'puppetThrow':tone(760,240,.1,.025,0,'triangle');break;
    case 'puppetSlash':tone(1100,320,.1,.045,0,'sawtooth');tone(2200,1100,.06,.02,0,'sine');break;
    case 'puppetSpit':tone(420,1650,.11,.045,0,'triangle');tone(1800,720,.12,.03,.04,'sawtooth');break;
    case 'possessDash':tone(220,980,.18,.055,0,'sawtooth');tone(1400,420,.16,.04,.04,'triangle');break;
    case 'possessCut':tone(1900,520,.11,.05,0,'sawtooth');tone(420,160,.12,.04,.02,'square');break;
    case 'drillDive':tone(240,860,.26,.055,0,'sawtooth');tone(1300,340,.28,.04,.03,'square');break;
    case 'drillSlam':tone(120,34,.38,.11,0,'sawtooth');tone(740,140,.22,.05,0,'square');tone(1800,500,.14,.03,.04,'triangle');break;
    case 'poison':tone(340,220,.07,.02,0,'sine');break;
    case 'puppetHit':tone(520,300,.05,.035,0,'square');break;
    case 'puppetBreak':tone(400,90,.3,.07,0,'square');tone(1200,300,.12,.04,0,'sawtooth');break;
    case 'knock':tone(300,180,.07,.035,0,'triangle');break;
    case 'cleaveWind':tone(420,680,.1,.025,0,'triangle');break;
    case 'excaliburWind':tone(520,1380,.22,.04,0,'triangle');tone(1040,2080,.18,.025,.04,'sine');break;
    case 'cleave':tone(820,210,.13,.055,0,'sawtooth');tone(2100,900,.07,.025,0,'sine');break;
    case 'excalibur':tone(180,55,.38,.1,0,'sawtooth');tone(660,1320,.26,.06,0,'triangle');tone(1760,880,.30,.04,.04,'sine');break;
    case 'knightReady':tone(980,1480,.08,.03,0,'triangle');tone(1960,2240,.09,.02,.05,'sine');break;
    case 'guard':tone(1380,1080,.1,.045,0,'square');tone(360,300,.16,.04,.02,'triangle');break;
    case 'block':tone(2400,3200,.06,.04,0,'square');tone(1500,2600,.08,.03,.02,'triangle');break;
    case 'ringThrow':tone(700,1300,.12,.035,0,'triangle');tone(1900,1500,.06,.015,.02,'sine');break;
    case 'ringCatch':tone(1500,1800,.05,.03,0,'square');break;
    case 'ringHit':tone(1700,900,.07,.04,0,'sawtooth');break;
    case 'ringWall':tone(1300,700,.05,.03,0,'square');break;
    case 'orbit':tone(500,1100,.2,.04,0,'triangle');tone(1100,1600,.14,.025,.08,'sine');break;
    case 'orbitFan':tone(1400,500,.18,.05,0,'sawtooth');tone(2200,1200,.1,.025,.02,'triangle');break;
    case 'wave':tone(260,68,.26,.075,0,'sawtooth');tone(920,320,.14,.03,0,'triangle');break;
    case 'waveBig':tone(260,48,.36,.095,0,'sawtooth');tone(1620,480,.18,.045,0,'square');break;
    case 'backstab':tone(1700,400,.12,.05,0,'sawtooth');tone(260,90,.14,.05,.02,'square');break;
    case 'drop':tone(240,120,.08,.03,0,'square');break;
    case 'orb':tone(980,520,.1,.035,0,'triangle');tone(1900,1400,.05,.015,0,'sine');break;
    case 'blast':tone(320,60,.24,.07,0,'square');tone(1400,500,.1,.03,0,'triangle');break;
    case 'drone':tone(180,620,.3,.04,0,'sawtooth');tone(900,1300,.18,.02,.05,'triangle');break;
    case 'droneShoot':tone(1350,620,.07,.03,0,'square');tone(2100,1200,.04,.018,0,'sine');break;
    case 'droneBlast':tone(260,40,.4,.09,0,'square');tone(120,50,.35,.06,0,'sawtooth');tone(1600,400,.14,.03,0,'triangle');break;
    case 'droneHit':tone(960,420,.09,.045,0,'square');tone(1680,920,.05,.025,0,'triangle');break;
    case 'droneDown':tone(700,140,.22,.04,0,'square');tone(300,120,.12,.03,.1,'triangle');break;
    case 'bounce':tone(640,370,.07,.013,0,'triangle');break;
    case 'reload':tone(520,260,.09,.035,0,'square');tone(220,180,.08,.03,.08,'square');break;
    case 'reloaded':tone(300,300,.05,.04,0,'square');tone(760,760,.07,.04,.07,'square');break;
    case 'elecReload':tone(360,240,.06,.03,0,'square');tone(540,980,.14,.028,.07,'triangle');break;
    case 'elecReloaded':tone(680,1040,.07,.035,0,'triangle');tone(1360,1760,.09,.03,.06,'sine');break;
    case 'craft':tone(420,280,.05,.03,0,'triangle');tone(680,460,.05,.025,.09,'triangle');tone(940,620,.04,.02,.18,'sine');break;
    case 'crafted':tone(460,640,.06,.035,0,'triangle');tone(1120,1480,.08,.035,.06,'sine');break;
    case 'skill':tone(420,980,.24,.055,0,'triangle');tone(680,1320,.26,.04,.06,'sine');break;
    case 'hit':tone(190,75,.2,.08,0,'sawtooth');break;
    case 'pickup':case 'shield':tone(620,1130,.17);tone(1150,1490,.14,.03,.08);break;
    case 'chest':[523,659,784,1047].forEach((v,i)=>tone(v,v*1.04,.16,.055,i*.06,'triangle'));break;
    case 'explode':tone(143,25,.57,.11,0,'sawtooth');tone(88,25,.38,.08,.07);break;
    // Hầm Ngục: monsters, gates, loot, bosses.
    case 'quaiHa':tone(420,110,.12,.035,0,'square');tone(900,260,.06,.014,0,'triangle');break;
    case 'quaiToHa':tone(300,40,.5,.09,0,'sawtooth');hiss(900,160,.5,.09);tone(660,990,.2,.03,.18,'triangle');break;
    case 'guc':tone(440,90,.45,.06,0,'triangle');tone(220,60,.4,.04,.08,'sawtooth');break;
    // The inn: the door, somebody speaks, the anvil, the drum, a fish.
    case 'vaoquan':tone(180,140,.18,.03,0,'triangle');hiss(700,300,.2,.04);[392,494,587,784].forEach((v,i)=>tone(v,v,.22,.028,.16+i*.09,'triangle'));break;
    // A duck, a gust of wind, something wet, a buffalo with an opinion.
    case 'quac':[0,.13].forEach(d=>{tone(720,430,.09,.035,d,'sawtooth');tone(1040,640,.07,.014,d,'square')});break;
    case 'gio':hiss(320,1500,.9,.07);hiss(900,260,1.1,.05,.5);break;
    case 'sup':hiss(1500,420,.22,.07);tone(420,150,.16,.03,.02,'sine');break;
    case 'trau':tone(150,96,.9,.05,0,'sawtooth');tone(152,99,.9,.03,.03,'triangle');break;
    // Chuyến Bay 07: a chime before an announcement, slippers in a corridor, a ticket punch, a tape that dies.
    case 'chuongbao':[784,659,523].forEach((v,i)=>{tone(v,v,.7,.045,i*.3,'sine');tone(v*2,v*2,.4,.012,i*.3,'sine')});break;
    case 'dep':[0,.42,.84,1.26].forEach((d,i)=>{hiss(900,420,.1,.03+i*.014,d);hiss(620,300,.16,.03+i*.014,d+.16)});break;
    case 'lat':hiss(1700,3200,.09,.05);hiss(3000,1400,.1,.04,.07);break;
    // A house one searches: into the pocket, a door, a lock that gives, a card in the clock, his steps, a wardrobe, a safe, an engine.
    case 'nhatdo':tone(660,990,.09,.03,0,'triangle');tone(1320,1320,.12,.018,.08,'sine');hiss(2200,3400,.08,.03);break;
    case 'quacua':hiss(700,300,.12,.035);tone(170,120,.09,.03,.02,'triangle');break;
    case 'mokhoa':tone(900,700,.03,.05,0,'square');tone(420,640,.07,.05,.07,'square');hiss(2400,900,.09,.05,.08);tone(190,110,.14,.07,.16,'triangle');break;
    case 'dongho7':tone(240,120,.05,.08,0,'square');hiss(1800,500,.07,.09);tone(1980,1970,.5,.03,.1,'sine');tone(2640,2630,.4,.014,.1,'sine');hiss(160,60,1.4,.09,.25);tone(52,34,1.4,.08,.25,'sawtooth');break;
    case 'chop':hiss(2600,900,.05,.07);tone(1400,700,.03,.03,0,'square');hiss(1800,3200,.09,.05,.11);tone(2200,3600,.5,.012,.14,'sine');break;
    case 'gioluat':hiss(240,900,1.3,.06);tone(131,124,1.5,.02,.1,'triangle');break;
    case 'tudong':tone(150,90,.12,.07,0,'square');hiss(900,260,.12,.06);tone(420,300,.2,.02,.05,'sawtooth');break;
    case 'batgap':tone(988,988,.14,.06,0,'square');tone(740,740,.3,.06,.13,'square');tone(110,70,.6,.09,0,'sawtooth');break;
    case 'gachlo':[0,.1,.17,.3].forEach((d,i)=>{hiss(800-i*90,180,.16,.1,d);tone(130-i*12,60,.12,.08,d,'square')});break;
    case 'cuoinho':[0,.13,.25,.42].forEach((d,i)=>{const w=880+[0,120,60,180][i];tone(w,w*1.12,.09,.026,d,'triangle')});break;
    case 'thangchay':tone(74,92,1.5,.06,0,'sawtooth');hiss(400,700,1.5,.035);tone(1046,1046,.5,.03,1.4,'sine');break;
    case 'moket':for(let k=0;k<6;k++)tone(1500,1300,.02,.04,k*.09,'square');tone(220,90,.3,.09,.62,'square');hiss(500,1400,.5,.05,.7);break;
    case 'dao':[0,.42,.84].forEach(d=>{hiss(1300,400,.18,.09,d);tone(160,90,.1,.05,d+.02,'triangle');hiss(700,300,.2,.05,d+.2)});break;
    case 'mayno':for(let k=0;k<9;k++){tone(70+k*4,48+k*3,.12,.09,k*(.2-k*.012),'sawtooth');hiss(500,200,.08,.05,k*(.2-k*.012))}tone(98,98,1.6,.05,1.1,'sawtooth');tone(196,196,1.6,.02,1.1,'square');break;
    case 'khackhoi':[0,.16,.38].forEach(d=>{tone(110,46,.12,.09,d,'sawtooth');hiss(900,200,.16,.09,d)});break;
    case 'rotnuoc':for(let k=0;k<7;k++)tone(420+k*60+Math.random()*80,700+k*60,.06,.022,k*.07,'sine');hiss(1600,2600,.6,.03);break;
    case 'caycua':tone(140,360,.5,.05,0,'sawtooth');hiss(400,1700,.45,.07);tone(120,50,.24,.12,.5,'square');hiss(3000,400,.3,.12,.5);break;
    case 'maykhau':for(let k=0;k<12;k++){tone(300,240,.02,.03,k*.07,'square');hiss(2400,1800,.02,.03,k*.07+.03)}break;
    case 'niuao':hiss(1500,700,.1,.09);tone(150,95,.1,.08,0,'sine');hiss(2400,1300,.22,.045,.1);break;   // a hand closes on a coat
    case 'xeao':hiss(3400,900,.2,.11);for(let k=0;k<6;k++)hiss(2800-k*240,1700,.03,.05,k*.032);tone(1760,2640,.1,.03,.2,'triangle');tone(170,60,.2,.1,.06,'sine');break;   // it is torn out of it, and something small of metal rings
    case 'keotu':hiss(300,480,.8,.08);tone(92,80,.8,.05,0,'sawtooth');hiss(900,300,.14,.08,.8);break;
    case 'xihoi':hiss(5200,3600,.9,.08);hiss(2600,1600,.7,.04,.1);break;
    case 'dongdau':tone(170,70,.12,.11,0,'square');hiss(520,180,.12,.1);hiss(2400,1500,.14,.03,.16);break;   // a stamp comes down on paper, and is lifted off again
    case 'datxuong':[0,.16].forEach(d=>{tone(150,84,.1,.08,d,'square');hiss(700,240,.09,.06,d);tone(1500,1100,.05,.018,d+.01,'triangle')});break;   // two guns laid on a counter
    case 'khanrot':hiss(1200,300,.16,.1);tone(240,110,.1,.05,0,'sine');break;
    case 'ngoam':tone(520,200,.05,.07,0,'square');hiss(1800,600,.06,.08);tone(170,90,.08,.06,.03,'square');break;
    case 'ngaykho':[0,.7,1.5].forEach((d,i)=>{hiss(320,180,.5,.035,d);tone(92-i*4,76-i*4,.45,.03,d,'sawtooth')});break;
    case 'khoacua':[0,.09,.24,.33].forEach(d=>{tone(320,210,.05,.05,d,'square');hiss(1500,500,.05,.04,d)});break;
    case 'rung':tone(58,41,1.5,.1,0,'sawtooth');tone(61,44,1.5,.07,.02,'triangle');tone(1470,1390,1.1,.012,.05,'sine');tone(1555,1500,1.1,.01,.05,'sine');break;
    case 'tach':[0,.11,.19].forEach((d,i)=>tone(2300+i*260,2200+i*200,.08,.022,d,'sine'));hiss(500,260,.22,.03);break;
    case 'uong':[0,.2].forEach(d=>tone(330,170,.11,.05,d,'sine'));break;
    case 'bamlo':tone(1900,700,.04,.05,0,'square');hiss(3600,900,.05,.07);tone(240,120,.07,.05,.03,'square');break;
    case 'lay':[0,.12].forEach(d=>hiss(600,1100,.09,.05,d));break;
    case 'noxa':tone(110,22,1.7,.14,0,'sawtooth');hiss(900,70,1.6,.2);tone(60,24,1.4,.1,.1);break;
    case 'tatden':tone(460,60,.35,.05,0,'square');tone(60,58,.9,.05,.2,'sine');break;
    case 'tatbang':tone(620,34,1.1,.05,0,'sawtooth');hiss(1600,120,.9,.04);tone(200,120,.06,.06,1.1,'square');break;
    case 'loi':tone(1250,1760,.28,.018,0,'sine');[392,523,659].forEach((v,i)=>tone(v,v,.55,.045,.16+i*.07,'triangle'));hiss(500,1900,.3,.05,.1);break;
    case 'manhmoi':tone(880,880,.14,.026,0,'sine');tone(1319,1319,.3,.026,.11,'sine');break;
    case 'lodien':tone(73,38,2.4,.12,0,'sawtooth');tone(110,52,1.6,.09,.02,'square');[466,440,349,311,233].forEach((v,i)=>{tone(v,v*.99,.5,.04,.1+i*.2,'triangle');tone(v*1.06,v*1.05,.5,.022,.1+i*.2,'square')});hiss(300,2600,.8,.08);hiss(2600,120,1.4,.06,.5);break;
    // Phòng Số 4: the slip burns, people shout, the lamps go, then the siren, the staff door, a heart under a blanket.
    case 'nong':hiss(5200,2600,.5,.035);tone(880,990,.3,.02,0,'sine');break;
    case 'chaygiay':hiss(1800,5200,.45,.05);hiss(700,300,.35,.05,.08);tone(196,185,.6,.04,0,'sawtooth');tone(207,196,.6,.03,.02,'triangle');break;
    case 'het':{const v=300+Math.random()*260;tone(v,v*1.7,.12,.035,0,'sawtooth');tone(v*1.6,v*.9,.16,.025,.1,'square');break}
    case 'dentat':tone(150,48,.22,.09,0,'square');hiss(2400,500,.07,.05);tone(3100,1900,.08,.012,.02,'sine');break;
    case 'imlang':tone(52,50,2.2,.05,0,'sine');break;
    case 'coi':tone(420,880,.75,.05,0,'sawtooth');tone(880,420,.75,.05,.75,'sawtooth');tone(424,888,.75,.03,.01,'square');tone(888,424,.75,.03,.76,'square');break;
    case 'sapcua':tone(120,32,.5,.13,0,'square');hiss(900,90,.3,.13);tone(300,90,.09,.06,0,'sawtooth');hiss(2600,700,.06,.05,.12);break;
    case 'timdap':tone(62,44,.13,.13,0,'sine');tone(56,40,.16,.1,.2,'sine');break;
    // Something at the hole in the door: the breath before it, the blow. The gasp of whoever saw it. A sob. Something useless in a drawer.
    case 'giatminh':if(matchMedia('(prefers-reduced-motion: reduce)').matches){unhush();tone(180,60,.5,.05,0,'sawtooth');break}
      unhush();scream(.29,1.15,-.85,.94);scream(.29,1.05,.85,1.06,.013);hiss(6800,1500,.05,.2);tone(96,24,1.1,.15,0,'sawtooth');tone(130,30,.5,.2,0,'sine');hiss(5200,300,.4,.16);hiss(700,120,1.2,.1,.2);break;
    // Before it: everything stops, her threads creak, a cap rubs along the door. After it: a ringing in the ears, and the room comes back slowly.
    case 'tatca':hush();break;
    case 'nhomlen':hiss(420,760,1.5,.045);tone(49,55,1.6,.07,0,'sine');for(let k=0;k<5;k++)hiss(1500+k*160,900,.05,.02,.2+k*.27);break;
    case 'rangchi':if(!audio)break;past=audio.destination;for(let k=0;k<7;k++){tone(210+k*34,150+k*30,.035,.035,k*.045,'sawtooth');hiss(2400,1600,.025,.03,k*.045)}past=null;break;
    case 'dapkinh':unhush();tone(105,28,.45,.3,0,'sine');hiss(2600,240,.22,.26);tone(120,40,.16,.13,.13,'sine');hiss(1800,300,.09,.09,.13);[2217,2489,3322].forEach((v,i)=>tone(v,v*.98,.5,.022,.02+i*.03,'triangle'));if(!matchMedia('(prefers-reduced-motion: reduce)').matches){scream(.16,.6,-.85,.94);scream(.16,.55,.85,1.06,.013)}break;
    // What may be heard while everything else is silent: one's own heart, something soft that is drawn over the glass; and, after the blow, a face that slides down it.
    case 'tim':if(!audio)break;past=audio.destination;for(const [at,v] of [[0,1],[.46,1.15],[.84,1.3]]){tone(66,38,.13,.2*v,at,'sine');tone(132,70,.06,.035*v,at,'triangle');tone(56,34,.15,.13*v,at+.15,'sine')}past=null;break;
    case 'cokinh':if(!audio)break;past=audio.destination;hiss(2100,3000,.75,.09,0,2);for(let k=0;k<4;k++)hiss(3800-k*300,3000,.06,.055,.12+k*.15,3);past=null;break;
    case 'truotkinh':for(let k=0;k<11;k++)tone(1500-k*62+(k%3)*70,1380-k*62,.05,.03,k*.07+(k%2)*.012,'triangle');hiss(1500,600,.9,.05,0,2);break;
    case 'utai':if(audio&&audible){tone(4100,4060,2.6,.012,0,'sine');const t=audio.currentTime,g=desk.gain;g.cancelScheduledValues(t);g.setValueAtTime(1,t);g.linearRampToValueAtTime(.3,t+.3);g.setValueAtTime(.3,t+1.4);g.linearRampToValueAtTime(1,t+3)}break;
    case 'hithot':hiss(700,2600,.2,.08);tone(420,820,.16,.02,0,'triangle');break;
    case 'nac':[0,.24,.6].forEach((d,i)=>{const v=520+Math.random()*120;tone(v*1.18,v*.82,.16,.022,d,'triangle');hiss(1500,700,.12,.02,d+.1)});break;
    case 'run':for(let k=0;k<7;k++)hiss(2100,1500,.03,.03,k*.06);break;
    case 'luc':hiss(900,2200,.11,.05);tone(260,190,.05,.03,.02,'square');hiss(1700,700,.13,.04,.14);tone(190,240,.06,.03,.26,'square');break;
    case 'rotdo':tone(1150,820,.05,.03,0,'triangle');tone(860,600,.06,.025,.09,'triangle');hiss(1500,500,.07,.03,.02);break;
    case 'nay':tone(170,330,.4,.05,0,'sawtooth');hiss(500,1500,.35,.06);tone(120,60,.2,.1,.42,'square');hiss(2600,400,.3,.12,.42);tone(700,240,.12,.05,.44,'square');break;
    case 'gocua':[0,.17,.34].forEach(d=>{tone(210,120,.07,.07,d,'square');hiss(800,300,.04,.05,d)});break;
    case 'giay':hiss(3800,1600,.12,.045);hiss(2600,4400,.16,.04,.1);hiss(4200,1500,.2,.035,.26);break;
    case 'chan':hiss(1100,420,.2,.035);break;
    // Chuyến Xe Không Điểm Đến: a train over the joints of the rails; somebody who calls a name, near and far away; the engine of a bus, its
    // brakes; steps on a road outside; curtain rings on a rail; something long drawn over a floor; a voice that is not one's own; a small watch.
    case 'tautoa':[0,.13,.62,.75,1.24,1.37].forEach(d=>{tone(96,58,.1,.09,d,'sine');hiss(900,300,.07,.045,d)});hiss(200,260,1.7,.03);break;
    case 'goiten':tone(330,392,.26,.05,0,'triangle');tone(332,396,.26,.02,.01,'sine');[0,.012].forEach((d,i)=>tone(i?415:411,i?296:294,.95,.045,.26+d,'triangle'));tone(822,588,.8,.012,.28,'sine');hiss(1300,700,1,.016,.1);break;
    case 'goixa':tone(330,390,.28,.013,0,'sine');[0,.014].forEach((d,i)=>tone(i?414:411,i?293:296,1.2,.013,.28+d,'sine'));hiss(900,500,1.3,.008,.1);break;
    case 'xechay':tone(52,60,1.8,.07,0,'sawtooth');tone(78,86,1.8,.03,.05,'triangle');hiss(180,240,1.8,.035);break;
    case 'phanhxe':tone(1900,1240,.8,.022,0,'sawtooth');hiss(2600,900,.8,.05);tone(70,34,.9,.08,.3,'sawtooth');hiss(3000,500,.5,.07,1);break;
    case 'buocxa':hiss(900,360,.09,.05);tone(130,80,.06,.04,0,'sine');break;
    case 'gancau':hiss(3000,1200,.05,.07);tone(240,150,.07,.06,.02,'square');tone(110,112,.4,.03,.1,'sawtooth');break;
    case 'keorem':for(let k=0;k<11;k++)tone(2500-k*60,2300-k*60,.03,.022,k*.045+(k%3)*.008,'triangle');hiss(2600,1100,.55,.05);break;
    case 'dongho':tone(2300,2100,.014,.03,0,'square');tone(1700,1600,.014,.02,.25,'square');break;
    case 'kele':hiss(520,210,.95,.055);hiss(1500,700,.5,.016,.2);tone(70,52,.7,.03,.05,'sine');break;
    case 'giongnhai':[523,494,440].forEach((v,i)=>{tone(v,v*.97,.3,.016,i*.16,'triangle');tone(v*2.02,v*1.94,.24,.006,i*.16,'square')});hiss(1500,1900,.6,.014);break;
    case 'gao':tone(620,1240,.7,.06,0,'sawtooth');tone(657,1310,.7,.05,.02,'sawtooth');tone(311,180,.9,.06,.05,'square');hiss(2400,5200,.7,.07);break;
    case 'nemtra':tone(1240,500,.16,.05,0,'sawtooth');tone(980,420,.2,.035,.05,'triangle');break;
    case 'yen':[523,659,880].forEach((v,i)=>tone(v,v,.4,.026,i*.12,'sine'));break;
    case 'trave':[1319,988,784,587].forEach((v,i)=>tone(v,v*.94,.42,.02,i*.09,'triangle'));hiss(3200,900,.7,.02);break;
    // Two bumps behind walls. A body lands on its back. Writing comes up through paper. An iron bar on tiles, and the scrape of it being picked up. Seen by his lamp.
    case 'dongxa':[0,.52].forEach((d,i)=>{tone(92,52,.24,.12-i*.03,d,'sine');hiss(260,120,.3,.05,d)});hiss(420,240,.7,.025,.9);break;
    case 'omnhau':hiss(700,300,.24,.05);tone(262,330,.5,.035,.1,'triangle');tone(392,440,.7,.03,.3,'triangle');break;
    case 'ngado':tone(130,44,.22,.14,0,'sine');hiss(700,160,.26,.09);hiss(1300,500,.2,.04,.1);break;
    case 'hienchu':hiss(1800,4200,1.5,.022);[311,330,466].forEach((v,i)=>tone(v,v*1.03,1.5,.018,i*.32,'sine'));tone(74,70,1.8,.05,.1,'sine');break;
    case 'rotsat':[[0,.07],[.17,.045],[.29,.028],[.37,.016]].forEach(([d,v])=>{tone(2210,2150,.2,v,d,'triangle');tone(3340,3270,.13,v*.6,d,'square');tone(870,820,.16,v*.7,d,'triangle')});hiss(4200,1800,.08,.06);break;
    case 'nhatsat':hiss(3400,1500,.22,.045);tone(1980,2140,.18,.025,.16,'triangle');break;
    case 'bigap':[0,.13].forEach(d=>{tone(1180,880,.1,.05,d,'square');tone(590,440,.1,.03,d,'sawtooth')});break;
    case 'trang':[523,659,784,988,1319].forEach((v,i)=>tone(v,v,.9,.03,i*.13,'sine'));hiss(400,1300,1.6,.03);break;
    case 'chu':tone(520+Math.random()*90,500,.028,.009,0,'triangle');break;
    case 'the':tone(900,520,.07,.03,0,'triangle');tone(1500,1900,.05,.014,.05,'sine');break;
    case 'khoa':tone(240,190,.09,.04,0,'square');tone(200,150,.1,.03,.1,'square');break;
    case 'noi':[330,392,350].forEach((v,i)=>tone(v,v*1.08,.05,.02,i*.07,'triangle'));break;
    case 'ren':[0,.2,.4].forEach(d=>{tone(2300,1700,.12,.045,d,'square');hiss(3200,1200,.08,.05,d)});[659,880,1319].forEach((v,i)=>tone(v,v,.2,.035,.6+i*.07,'triangle'));break;
    case 'trong':tone(150,70,.22,.12,0,'sine');hiss(500,160,.08,.07);tone(190,90,.16,.08,.2,'sine');break;
    case 'ca':tone(420,900,.07,.03,0,'sine');tone(700,1300,.06,.02,.08,'sine');hiss(1800,700,.1,.03);break;
    case 'tai':[523,784,1047,1568].forEach((v,i)=>tone(v,v,.14,.035,i*.05,'triangle'));break;
    case 'giapKeng':tone(2100,1700,.05,.022,0,'square');tone(3200,2600,.04,.012,.01,'sine');break;
    case 'no':tone(150,28,.45,.1,0,'sawtooth');hiss(1400,120,.4,.13);break;
    case 'choang':[1200,1500,1200,1500].forEach((v,i)=>tone(v,v,.05,.018,i*.07,'sine'));break;
    case 'goi':tone(180,520,.3,.035,0,'triangle');tone(360,760,.25,.02,.06,'square');break;
    case 'phun':tone(520,180,.12,.025,0,'triangle');break;
    case 'banTen':tone(1100,380,.07,.02,0,'triangle');hiss(2200,900,.09,.025);break;
    case 'huc':tone(90,190,.35,.05,0,'sawtooth');hiss(300,700,.3,.05);break;
    case 'dap':tone(130,36,.3,.09,0,'square');hiss(500,120,.25,.08);break;
    case 'dam':tone(700,240,.09,.03,0,'sawtooth');break;
    case 'vung':hiss(700,1700,.16,.05);break;
    case 'roi':tone(260,70,.16,.04,0,'square');hiss(900,300,.12,.04);break;
    // Hầm Nhập Môn (school-art.js), first the rented room: the rain on a tin roof, the pot, a bowl one slurps from, the light going, knuckles under a floor.
    case 'mualon':hiss(2400,2100,2.2,.05,0,.4);hiss(5200,4600,2.2,.02,0,.5);[.2,.5,.9,1.3,1.6].forEach((d,i)=>tone(900+i*130,620,.03,.008,d,'sine'));break;
    case 'noisoi':[0,.09,.2,.27,.4,.52].forEach((d,i)=>tone(180+i%3*60,320+i%2*90,.06,.03,d,'sine'));tone(2100,2060,.09,.012,.1,'triangle');tone(2100,2060,.09,.012,.36,'triangle');break;
    case 'nhacto':tone(1760,1720,.09,.025,0,'triangle');hiss(1800,900,.1,.03);break;
    case 'hupmi':[0,.5].forEach(d=>{hiss(900,2600,.32,.06,d,2.4);tone(420,900,.3,.01,d,'sine')});break;
    case 'cupdien':tone(120,118,.12,.06,0,'square');tone(900,60,.9,.03,.02,'sawtooth');hiss(1600,120,1,.05,.05);break;
    // The opening (school.js), as the script has it: one knock at a time, and what two pairs of hands do.
    case 'gomot':tone(118,46,.2,.22,0,'sine');tone(236,104,.07,.08,0,'square');hiss(420,110,.14,.1);tone(2100,1900,.16,.008,.03,'sine');break;        // under one's feet; the bowls ring a little
    case 'gomot_xa':tone(190,92,.09,.07,0,'sine');tone(380,210,.03,.025,0,'square');hiss(900,400,.05,.03);break;                                    // somewhere by the door
    case 'gomot_yeu':tone(112,54,.16,.07,0,'sine');hiss(320,110,.1,.03);break;
    case 'gomot_vach':tone(170,74,.13,.15,0,'sine');tone(520,300,.04,.05,0,'triangle');hiss(1400,500,.06,.06);tone(150,76,.34,.03,.12,'sine');break;   // stone, and a room behind it
    case 'gomot_cua':tone(210,104,.1,.17,0,'triangle');tone(420,230,.05,.07,0,'square');hiss(1100,420,.07,.07);break;                              // wood
    // The years at home (childhood.js)
    case 'hoicho':hiss(500,700,2.6,.03,0,.5);[523,659,784,659,587,698,880,698].forEach((f,i)=>tone(f,f*.995,.2,.02,i*.24,'triangle'));[.3,1.1,1.9].forEach(d=>tone(900,300,.05,.02,d,'square'));break;
    case 'cokho':tone(1400,500,.03,.05,0,'square');hiss(3000,1600,.04,.05);tone(300,180,.04,.03,.03,'square');break;                 // a trigger, and nothing in the gun
    case 'trung0':tone(1180,1240,.1,.03,0,'triangle');break;
    case 'nhatdo':tone(520,760,.08,.04,0,'triangle');hiss(1500,2600,.09,.03);break;
    case 'cotday':[0,.12,.22].forEach(d=>hiss(2600,1500,.07,.035,d,1));tone(300,420,.12,.02,.2,'sine');break;
    case 'giay':hiss(4200,2600,.12,.045,0,1);hiss(3200,4600,.1,.035,.13,1);break;
    case 'chop':tone(2100,900,.03,.05,0,'square');hiss(6000,900,.34,.12,.02);tone(3200,2400,.5,.012,.05,'sine');tone(1200,500,.04,.04,.42,'square');break;
    case 'thencua':hiss(420,760,.42,.09);tone(118,150,.42,.045,0,'sawtooth');tone(180,80,.09,.1,.44,'square');break;                     // a wooden bolt drawn back
    case 'cuakeo':[0,.1,.21,.35,.5].forEach((d,i)=>tone(210+i*32,260+i*36,.11,.03,d,'sawtooth'));hiss(500,340,.6,.04);break;
    case 'cuoi':[0,.11,.22,.35,.47].forEach((d,i)=>tone(760+(i%2)*170+i*18,980+(i%2)*120,.09,.035,d,'triangle'));break;
    case 'phanh':tone(1500,900,.2,.045,0,'sawtooth');hiss(2600,1100,.24,.06);tone(130,70,.08,.07,.2,'square');break;                      // a wheel that stops dead
    case 'sencot':[0,.06,.12,.18,.24].forEach(d=>tone(1900,1500,.018,.02,d,'square'));hiss(2400,1800,.26,.025);break;
    case 'thedong':tone(1660,1640,.3,.035,0,'triangle');tone(2490,2470,.22,.018,.02,'sine');break;
    case 'tanhmua':hiss(2000,900,2,.03,0,.5);[.3,.9,1.6].forEach((d,i)=>tone(1100-i*120,640,.05,.02,d,'sine'));break;
    case 'ech':[0,.34,.52,1,1.3,1.5].forEach((d,i)=>{tone(i%2?320:240,i%2?270:200,.13,.035,d,'square');tone(i%2?330:250,i%2?250:190,.12,.02,d+.05,'sawtooth')});break;
    case 'rua':hiss(1300,2600,.2,.05,0,.8);[.05,.13,.22].forEach((d,i)=>tone(700+i*170,1100+i*140,.05,.02,d,'sine'));break;
    case 'cotden':tone(900,1500,.03,.03,0,'square');hiss(3000,2200,.18,.03,0,1);tone(120,120,.5,.012,.2,'sawtooth');break;
    case 'chuongxe':[0,.12].forEach(d=>{tone(2093,2080,.4,.04,d,'triangle');tone(3136,3120,.3,.02,d,'sine')});break;
    case 'coixe':[0,.42].forEach(d=>{tone(311,308,.3,.07,d,'sawtooth');tone(392,388,.3,.05,d,'square')});break;
    case 'maygoi':[0,1].forEach(d=>tone(425,425,.42,.022,d,'sine'));break;
    case 'mayrung':[0,.14,.28,.42].forEach(d=>tone(118,112,.1,.06,d,'square'));[0,.16,.32].forEach(d=>tone(988,988,.09,.018,d,'triangle'));break;
    case 'daythun':tone(420,900,.05,.05,0,'triangle');tone(900,300,.05,.04,.05,'triangle');hiss(2400,1200,.1,.04,.12);break;
    case 'kyten':[0,.13,.24,.4,.52,.7,.86].forEach((d,i)=>hiss(3400-i*180,2300+(i%2)*900,.09,.03,d,1));tone(900,700,.03,.02,1.05,'square');break;
    case 'dayot':hiss(2400,1300,.32,.045,0,1);hiss(3600,2800,.08,.03,.34);break;
    case 'camdua':[0,.07].forEach(d=>{tone(1250,1050,.04,.035,d,'triangle');hiss(3000,1800,.03,.02,d)});break;
    case 'datdua':[0,.05].forEach(d=>{tone(980,760,.05,.05,d,'triangle');hiss(2400,1100,.04,.03,d)});break;
    case 'dattm':[0,.22].forEach(d=>{tone(620,540,.12,.045,d,'triangle');tone(1860,1780,.16,.014,d,'sine');hiss(700,240,.07,.05,d)});break;
    case 'keoghe':hiss(520,760,.34,.09);tone(142,168,.34,.045,0,'sawtooth');tone(120,70,.08,.06,.36,'square');break;
    case 'dungkhien':tone(150,66,.18,.12,0,'square');tone(740,690,.4,.035,.01,'triangle');tone(1180,1120,.34,.016,.02,'sine');hiss(800,220,.12,.08);break;
    case 'dongcua':hiss(420,260,.3,.05);tone(120,58,.18,.14,.26,'square');hiss(900,200,.12,.1,.26);break;
    case 'keotay':hiss(1200,500,.12,.06);[0.02,.12].forEach(d=>{tone(110,70,.06,.06,d,'square');hiss(600,260,.06,.05,d)});break;
    case 'suongsan':hiss(260,900,1.7,.075,0,.6);hiss(1800,700,1.4,.03,.2);tone(98,92,1.8,.03,.1,'triangle');break;
    case 'phuibui':[0,.17,.33].forEach((d,i)=>hiss(1500+i*300,700,.13,.055,d,1));break;
    case 'caoson':[0,.2,.37].forEach((d,i)=>{hiss(2600-i*300,1500,.13,.05,d,2);tone(420-i*40,360,.05,.014,d,'sawtooth')});break;
    case 'phuitay':[0,.14].forEach(d=>{hiss(1700,900,.06,.07,d);tone(210,140,.04,.03,d,'triangle')});break;
    case 'keocung':for(let i=0;i<6;i++){tone(150+i*17,158+i*17,.07,.03,i*.11,'sawtooth');hiss(900+i*90,600,.04,.025,i*.11)}tone(300,340,.4,.02,.66,'triangle');break;
    case 'ho':[0,.34].forEach((d,i)=>{hiss(1500-i*200,420,.16,.12,d,1);tone(330-i*40,190,.11,.05,d,'sawtooth');tone(660,380,.06,.02,d,'triangle')});hiss(500,1100,.6,.035,.66);break;
    case 'khoaxoay':[0,.2,.3].forEach((d,i)=>{tone(1500-i*240,900,.03,.05,d,'square');hiss(3200,1600,.05,.05,d)});tone(260,130,.1,.09,.46,'square');hiss(1200,400,.08,.07,.46);break;
    case 'nhoacua':tone(523,300,.9,.03,0,'triangle');tone(784,420,.8,.016,.05,'sine');hiss(2600,300,.9,.06,0,.6);break;
    case 'lucdo':[0,.24,.52,.7,1.05,1.3].forEach((d,i)=>{hiss(900+i%3*500,400,.14,.055,d);tone(180+i%2*90,120,.05,.035,d,'square')});hiss(3600,2200,.2,.03,1.6);break;
    case 'gosan':[0,.24,.48].forEach(d=>{tone(120,52,.16,.2,d,'sine');tone(240,110,.06,.07,d,'square');hiss(420,120,.12,.09,d)});break;
    case 'imang':hiss(1600,140,.5,.05,0,.5);tone(58,56,1.6,.05,.4,'sine');break;
    case 'sansang':[392,494,587,784].forEach((v,i)=>tone(v,v*1.01,.9,.02,i*.09,'sine'));tone(98,147,1,.05,0,'triangle');break;
    // The floor opens; the air on the way down; straw.
    case 'cuasan':tone(180,42,.3,.2,0,'sine');tone(320,90,.12,.1,0,'square');hiss(1400,160,.34,.18);[.12,.2,.31].forEach(d=>hiss(2600,1200,.05,.05,d));break;
    case 'rotxuong':tone(980,110,.62,.06,0,'triangle');hiss(700,2200,.7,.1);break;
    case 'gioroi':hiss(420,1300,.6,.09);hiss(1300,900,7,.07,.5,.5);tone(74,60,7,.03,.4,'sine');break;
    case 'roirom':tone(110,38,.26,.18,0,'sine');hiss(1500,320,.32,.16);hiss(3200,1400,.5,.05,.14);break;
    // Fire, stone, and what each old weapon in the heap has to say.
    case 'chamduoc':hiss(300,1500,.3,.12);hiss(1200,500,.5,.05,.2);tone(120,190,.24,.04,0,'triangle');break;
    case 'batlua':[0,.16].forEach(d=>{hiss(4200,2600,.05,.09,d,2);tone(1800,900,.03,.02,d,'square')});hiss(700,1700,.4,.05,.2);break;
    case 'napden':tone(420,300,.06,.07,0,'square');tone(180,90,.2,.09,.05,'square');hiss(900,300,.5,.07,.08);[.2,.34].forEach(d=>tone(1300,1240,.12,.02,d,'triangle'));break;
    case 'thapden':hiss(260,1900,.5,.14);tone(98,147,.9,.05,0,'triangle');[392,523,659].forEach((v,i)=>tone(v,v*1.004,1.3,.024,.14+i*.13,'sine'));break;
    case 'suongtan':hiss(1800,300,1.1,.07,0,.5);tone(330,440,.7,.016,.1,'sine');break;
    case 'tinhlai':hiss(500,1500,.5,.07,0,1.6);tone(262,330,.7,.02,.2,'sine');break;
    case 'cham':tone(260,190,.05,.04,0,'triangle');hiss(900,500,.06,.04);break;
    case 'ngankeo':hiss(700,1500,.16,.09);tone(190,130,.08,.09,.15,'square');hiss(600,260,.1,.07,.15);break;
    case 'luotgio':hiss(500,3400,.16,.14);hiss(2600,700,.2,.07,.12);tone(220,520,.14,.03,0,'triangle');break;
    case 'gachvo':tone(210,90,.09,.1,0,'square');hiss(1900,500,.16,.13);[.07,.13,.21].forEach((d,i)=>tone(900-i*160,700-i*150,.04,.03,d,'triangle'));break;
    case 'goxa':tone(150,70,.14,.09,0,'sine');tone(300,140,.05,.03,0,'square');tone(150,80,.3,.025,.16,'sine');break;
    case 'gamxa':tone(92,58,1.3,.07,0,'sawtooth');hiss(320,130,1.2,.07,.05,.7);tone(88,52,1.4,.025,.4,'sawtooth');break;
    case 'nhacvk':hiss(700,1700,.12,.05);tone(420,620,.08,.03,0,'triangle');break;
    case 'keng':tone(1900,1840,.6,.05,0,'triangle');tone(2850,2800,.4,.025,0,'sine');hiss(3400,1800,.07,.08);break;
    case 'uych':tone(110,40,.24,.17,0,'sine');hiss(500,140,.18,.1);break;
    case 'xoet':hiss(2200,5200,.24,.09,0,2);tone(2400,3600,.2,.018,0,'sine');break;
    case 'cach':tone(520,500,.04,.06,0,'square');tone(380,360,.05,.06,.16,'square');tone(300,280,.07,.05,.36,'square');break;
    case 'vuvu':[0,.2,.4].forEach((d,i)=>hiss(600+i*160,1500+i*160,.16,.07,d,1.8));tone(700,1000,.55,.016,0,'sine');break;
    case 'tittit':[0,.14,.28].forEach(d=>tone(1568,1568,.07,.03,d,'square'));tone(180,260,.9,.03,.1,'sawtooth');tone(1175,784,.2,.03,.95,'square');break;
    case 'dongdo':[0,.16,.3,.44].forEach((d,i)=>{tone(300-i*40,120,.12,.06,d,'square');hiss(1800,500,.14,.07,d)});tone(1700,1600,.3,.02,.2,'triangle');break;
    case 'dungim':hiss(2600,120,.34,.1);tone(420,58,.5,.09,0,'sine');tone(58,57,1.6,.05,.3,'sine');break;
    case 'dosap':tone(120,28,.7,.22,0,'sine');hiss(1500,120,.8,.2);[0,.09,.2,.33,.5,.7].forEach((d,i)=>{tone(1500+i%3*500,1300+i%3*400,.22,.035,d,'triangle');hiss(2600,900,.08,.07,d)});break;
    case 'nangluc':[392,523,659,784,1047].forEach((v,i)=>{tone(v,v,.16,.05,i*.07,'square');tone(v*2,v*2,.3,.02,i*.07,'triangle')});tone(1568,1568,.6,.03,.36,'triangle');hiss(900,4200,.5,.07);break;
    // The nine rooms: a new card, one more done, wooden discs, bells, arrows.
    case 'baihoc':tone(784,784,.07,.03,0,'triangle');tone(1047,1047,.12,.03,.08,'triangle');break;
    case 'lamduoc':tone(988,988,.06,.035,0,'triangle');tone(1319,1319,.14,.035,.06,'triangle');break;
    case 'noibong':tone(900,120,.07,.12,0,'square');hiss(3600,900,.1,.15);break;
    case 'keoday':[0,.1,.2,.3].forEach((d,i)=>{tone(260+i*40,220+i*40,.06,.05,d,'square');hiss(1500,700,.06,.05,d)});tone(110,70,.4,.07,.36,'square');break;
    case 'chop':hiss(5200,900,.34,.06);tone(880,1320,.5,.022,.04,'sine');break;
    case 'quacua':[392,494,587,784].forEach((f,i)=>{tone(f,f*.998,1.5,.055,i*.16,'triangle');tone(f*2,f*2,.8,.018,i*.16+.03,'sine')});hiss(900,200,1.1,.035,.2);break;
    case 'phanhtay':[0,.05,.1,.15].forEach(d=>tone(420,300,.03,.05,d,'square'));hiss(900,300,.12,.07,.18);break;
    case 'cuaxe':hiss(700,160,.12,.14);tone(150,60,.16,.12,0,'square');hiss(1600,600,.05,.06,.14);break;
    case 'tho':hiss(620,300,.55,.03);hiss(300,520,.5,.022,.7);break;
    case 'vachtruot':[0,.2,.42,.66,.9].forEach((d,i)=>{hiss(520-i*30,240,.18,.08,d);tone(90,70,.16,.05,d,'sawtooth')});tone(120,50,.2,.14,1.24,'square');break;
    case 'ngungten':[0,.16,.34,.56,.84].forEach((d,i)=>tone(240-i*26,190-i*26,.07,.06-i*.008,d,'square'));hiss(900,120,.9,.07,.2);break;
    case 'goianhtrai':case 'goianhphai':{const k=name==='goianhtrai'?1:1.03;[[0,520,600,.16],[.24,610,430,.42]].forEach(([d,a,b,s])=>{tone(a*k,b*k,s,.05,d,'triangle');tone(a*2*k,b*2*k,s*.8,.012,d,'sine');tone(a*k,b*k,s,.018,d+.3,'sine')});break}
    case 'xemay':for(let i=0;i<16;i++){tone(74+i%2*9,58,.1,.05,i*.13,'sawtooth');hiss(260,120,.09,.035,i*.13+.03)}break;
    case 'rengxa':[0,.4].forEach((d,i)=>{tone(1047,1040,.9,.02/(i+1),d,'triangle');tone(2093,2080,.6,.008,d,'sine')});break;
    case 'chotbat':tone(1500,700,.05,.06,0,'square');hiss(3000,1200,.05,.06,.03);break;
    case 'habia':[0,.12,.25,.38].forEach((d,i)=>{tone(340-i*30,280-i*30,.05,.04,d,'triangle');hiss(1900,900,.07,.05,d)});break;
    case 'reng':[0,.32,.64].forEach((d,i)=>{const v=.08/(i+1);tone(1047,1040,.9,v,d,'triangle');tone(2093,2080,.7,v*.5,d,'sine');tone(3136,3120,.4,v*.3,d,'sine')});break;
    case 'trungten':tone(300,130,.1,.08,0,'square');hiss(1500,500,.09,.09);break;
    case 'lepbep':[0,.1,.18,.32].forEach(d=>hiss(2600,1500,.03,.08,d,2));break;
    case 'moc':tone(190,60,.18,.13,0,'square');tone(420,240,.06,.06,0,'square');hiss(900,200,.18,.1);break;
    case 'anno':[0,.45,.9].forEach(d=>hiss(900,2400,.26,.05,d,2.4));[523,659,784].forEach((v,i)=>tone(v,v,.2,.03,1.3+i*.1,'triangle'));break;
    // The last room: a door that gets up and walks, slams, throws stones, and kneels.
    case 'roituong':tone(70,30,.9,.2,0,'sine');hiss(900,110,.9,.2);[.1,.24,.42,.6].forEach(d=>hiss(1700,400,.1,.09,d));break;
    case 'vaotuong':tone(90,34,.5,.17,0,'sine');hiss(600,120,.6,.13);tone(180,120,.1,.08,.42,'square');break;
    case 'dongcuada':tone(150,34,.4,.24,0,'sine');tone(300,80,.1,.1,0,'square');hiss(1300,140,.34,.2);break;
    case 'mocua':tone(240,150,.05,.06,0,'square');hiss(300,620,.5,.05,.05);tone(130,96,.42,.035,.08,'sawtooth');hiss(900,240,.1,.07,.56);break;   // an old wooden door on its hinges
    case 'batden':tone(1900,1200,.025,.05,0,'square');hiss(2600,900,.04,.05);tone(523,523,.5,.03,.07,'triangle');tone(784,784,.7,.03,.15,'triangle');break;   // one pane of the lantern
    case 'gobang':tone(160,64,.16,.2,0,'sine');tone(430,210,.05,.08,0,'triangle');hiss(900,260,.09,.09);tone(150,70,.36,.045,.17,'sine');tone(140,66,.3,.02,.36,'sine');break;   // the stock of a gun on stone, and the stone after it
    case 'tualai':tone(300,900,.44,.05,0,'sawtooth');hiss(400,2600,.46,.07);tone(1200,1700,.06,.03,.42,'triangle');break;   // what was seen runs back
    case 'gomot_bua':tone(1320,1290,.5,.07,0,'triangle');tone(2210,2180,.3,.03,0,'sine');tone(190,80,.12,.18,0,'sine');hiss(1900,500,.05,.1);break;   // a small hammer on bronze
    case 'mocuada':hiss(260,1700,.7,.16);tone(88,130,.7,.07,0,'sawtooth');break;
    case 'dadong':tone(58,46,1.1,.12,0,'sawtooth');hiss(240,520,1,.12);[.1,.34,.55,.8].forEach(d=>hiss(1700,400,.08,.09,d));break;
    case 'quyda':tone(82,26,.8,.24,0,'sine');hiss(1100,100,.9,.2);[.12,.3,.5].forEach(d=>tone(160,60,.12,.08,d,'square'));tone(74,60,1.4,.05,.5,'triangle');break;
    case 'nem':hiss(1400,3000,.12,.07);tone(700,420,.09,.03,0,'triangle');break;
    // Outside: somebody far away calls, a door opens in the mist and shuts again, a cart comes, its axle and a wooden bell.
    case 'goixa':tone(587,494,.34,.03,0,'triangle');tone(494,440,.5,.022,.36,'triangle');tone(587,494,.34,.01,.5,'sine');break;
    case 'cuanha':tone(520,640,.22,.03,0,'triangle');hiss(900,2400,.4,.05);[392,494,587].forEach((v,i)=>tone(v,v,1.4,.018,.2+i*.1,'sine'));break;
    case 'dongnha':tone(640,480,.2,.025,0,'triangle');tone(170,80,.16,.1,.24,'square');hiss(900,300,.2,.08,.24);break;
    case 'xetoi':[0,.55,1.1,1.65].forEach((d,i)=>{tone(700,660,.12,.016+i*.006,d,'triangle');tone(210,260,.3,.01+i*.004,d+.2,'sawtooth')});hiss(300,420,2.2,.03);break;
    case 'longcong':tone(698,660,.13,.03,0,'triangle');tone(560,530,.12,.022,.22,'triangle');tone(190,240,.26,.012,.5,'sawtooth');break;
    case 'gam':tone(150,62,.9,.1,0,'sawtooth');tone(97,45,.9,.07,.04,'square');hiss(500,180,.8,.07);break;
    case 'trumRa':tone(65,62,1.1,.07,0,'sawtooth');[196,185,165].forEach((v,i)=>tone(v,v*.98,.34,.04,.1+i*.3,'square'));break;
    case 'dot':tone(330,330,.09,.03,0,'square');tone(440,440,.12,.03,.1,'square');break;
    case 'cong':tone(210,60,.18,.06,0,'square');hiss(1800,500,.16,.05,.02);tone(120,60,.12,.05,.14,'square');break;
    case 'mocong':tone(90,230,.32,.035,0,'sawtooth');hiss(500,1500,.3,.04);break;
    case 'sach':[659,784,988].forEach((v,i)=>tone(v,v,.13,.04,i*.08,'triangle'));break;
    case 'haBoss':tone(200,24,1.1,.12,0,'sawtooth');hiss(1500,90,1,.13);[392,523,659,784,1047,1319].forEach((v,i)=>tone(v,v,.28,.045,.45+i*.1));break;
    case 'chong':tone(1500,700,.05,.016,0,'square');hiss(3000,1500,.07,.03);break;
    case 'thung':tone(260,90,.1,.045,0,'square');hiss(1200,400,.14,.06);break;
    case 'xu':tone(1320,1320,.04,.02,0,'square');tone(1760,1760,.08,.02,.04,'square');break;
    case 'tim':tone(660,990,.12,.03,0,'sine');tone(880,1320,.12,.02,.07,'sine');break;
    case 'mua':tone(990,990,.06,.035,0,'square');tone(1320,1320,.06,.035,.07,'square');tone(1980,1980,.14,.03,.14,'triangle');break;
    case 'co':[262,392,523,784,1047].forEach((v,i)=>tone(v,v*1.01,.24,.045,i*.08,'triangle'));break;
    case 'xuong':[520,440,370,310].forEach((v,i)=>tone(v,v*.94,.13,.04,i*.11,'triangle'));break;
    // Bosses with a stance, their weak spots, event rooms.
    case 'vothe':tone(2600,180,.5,.07,0,'square');tone(90,28,.8,.13,.03,'sawtooth');hiss(2400,160,.6,.15);[784,1047,1568].forEach((v,i)=>tone(v,v,.3,.035,.16+i*.05,'triangle'));break;
    case 'nutthe':tone(1500,420,.2,.05,0,'square');hiss(2600,500,.2,.07);tone(784,1180,.16,.03,.08,'triangle');break;
    case 'nesat':tone(700,1700,.12,.035,0,'sine');tone(1400,2300,.12,.02,.05,'triangle');break;
    case 'qday':tone(880,1320,.09,.03,0,'triangle');tone(1320,1760,.12,.03,.07,'triangle');break;
    case 'hut':hiss(240,1500,1.3,.09);tone(70,150,1.2,.035,0,'sawtooth');break;
    case 'nuot':tone(300,70,.2,.07,0,'sine');tone(120,230,.12,.05,.16,'sine');break;
    case 'xiu':hiss(5200,900,1.1,.15);tone(520,130,.6,.035,0,'triangle');break;
    case 'thu':tone(420,430,.3,.03,0,'square');tone(640,640,.3,.02,.05,'triangle');break;
    case 'cheo':[620,740,880].forEach((v,i)=>tone(v,v*1.2,.08,.022,i*.09,'triangle'));break;
    case 'dut':tone(1900,150,.3,.05,0,'triangle');tone(120,34,.4,.1,.22,'square');hiss(700,120,.35,.1,.22);break;
    case 'hoada':tone(200,70,.6,.06,0,'square');hiss(420,110,.6,.09);break;
    case 'da':tone(1100,600,.05,.03,0,'square');hiss(2400,700,.07,.05);break;
    case 'voda':tone(240,40,.45,.09,0,'square');hiss(3000,240,.5,.15);break;
    case 'haulanh':[523,698,880].forEach((v,i)=>tone(v,v,.13,.035,i*.05,'square'));break;
    case 'chuoi':[880,1175,1568].forEach((v,i)=>tone(v,v,.1,.026,i*.045,'triangle'));break;
    case 'cuunguoi':[392,523,659,784,1047].forEach((v,i)=>tone(v,v*1.01,.22,.04,i*.09,'triangle'));break;
    case 'ruongdoi':tone(180,60,.4,.08,0,'sawtooth');tone(900,300,.12,.04,.05,'square');break;
    case 'to':tone(500,900,.1,.02,0,'triangle');hiss(1800,2600,.12,.03);break;
    case 'thedat':tone(180,90,.5,.06,0,'triangle');[330,392,494].forEach((v,i)=>tone(v,v,.4,.025,.08+i*.07,'sine'));break;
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
// The music (music.js): which tune, how many of its parts, how loud. Asked four times a second, so
// it follows whatever the game is doing without the game having to tell it.
const band=new TankMusic.Music();
let tunes=read('music')!=='off';
function conduct(){
  if(!audio)return;
  if(!audible||!tunes||document.hidden){if(band.name)band.stop();return}
  let name='quan',level=0,up=0,loud=.5;
  if(playing&&state&&!finished){
    const dg=state.dg,mine=state.players[me];
    loud=paused||modal.open?.35:1;
    if(mapOpts.mode==='camp')loud=.8;
    else if(dg&&state.plan){
      const floor=state.plan.floor;
      if(dg.boss>=0&&state.players[dg.boss]?.alive){name='trum';up=[-2,0,3][floor-1]||0;level=dg.intro?0:dg.stage>2?2:1}
      else if(state.tale?.quest==='dao'){   // a music box that has played too often; the morning after it
        const free=state.mapTheme==='thaploa'&&dg.hunt.dark<.2;name=free?'quan':'ve07';loud*=free?.6:.9;
        const inn=(dg.trek?.things||[]).find(q=>q.k==='phong');
        if(inn?.red){band.ask(audio,'trum',{level:2,up:2,loud:loud*.85});return}   // back to bed, now
        if(inn?.im&&inn.hall||inn?.eye){band.ask(audio,name,{level:0,up:0,loud:.03});return}   // nobody snores, nobody breathes
        level=free?0:(dg.trek?.eyes||[]).length||state.tale.plates||(dg.trek?.things||[]).some(q=>q.hot)||state.players.some(p=>p.alive&&p.tankId==='mob')?1:0;
      }
      else if(dg.hunt){name='tran';loud*=.7;level=state.players.some(p=>p.alive&&p.tankId==='mob'&&!p.mood)?1:0}
      else{name='ham'+floor;level=dg.shut.includes('1')?1:0}
    }else{
      name='tran';loud*=mapOpts.mode==='test'?.4:.8;
      if(state.phase==='play'&&mine?.alive&&!mine.air)level=state.players.some((p,i)=>i!==me&&p.alive&&!p.hidden&&(!p.team||p.team!==mine.team)&&Math.hypot(p.x-mine.x,p.y-mine.y)<440)?1:0;
    }
  }
  band.ask(audio,name,{level,up,loud});
}
setInterval(conduct,250);
document.addEventListener('visibilitychange',conduct);
function setTunes(on){tunes=on;save('music',on?'on':'off');unlock();if(on&&!audible){audible=true;save('sound','on');speaker();unlock()}noteFace();conduct()}
function noteFace(){for(const b of all('.music')){b.querySelector('use').setAttribute('href',tunes?'#note':'#nonote');b.title=tunes?'Tắt nhạc nền':'Bật nhạc nền';b.setAttribute('aria-label',b.title)}if($('tune'))$('tune').textContent=tuneText()}
const tuneText=()=>'Nhạc nền: '+(tunes?'BẬT':'TẮT');
for(const b of all('.music'))b.onclick=()=>setTunes(!tunes);
noteFace();
for(const b of all('.expand')){
  if(!document.fullscreenEnabled)b.hidden=true;
  b.onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();if(touch.matches)screen.orientation?.lock?.('landscape').catch(()=>{})}}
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
let dismiss, modalTimer=0;
function stopModalAnim(){
  if(modalTimer){clearInterval(modalTimer);modalTimer=0}
}
function hide(){
  stopModalAnim();
  modal.classList.remove('wide');
  if(modal.open)modal.close();
  dismiss=null;
}
function panel(title,content,onClose=hide,wide=false){
  stopModalAnim();
  dismiss=onClose;
  modal.classList.toggle('wide',wide);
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

function tankDot(colorIndex){
  const col=paints[colorIndex]?.[1]||'#38bdf8';
  return '<span class="tank-dot" style="background:'+col+'"></span>';
}
// Health and armor bars for a score card; syncScoreCard keeps them current.
// Heart mode (Quick) shows a row of hearts instead of the bars.
function vitalsMarkup(){
  return '<span class="vitals"><span class="vbar armor"><i></i><em></em></span><span class="vbar hp"><i></i><em></em></span><span class="hearts" hidden></span></span>';
}

function animateModalTanks(selector){
  let phase=0;
  const drawAll=()=>{
    for(const el of modal.querySelectorAll(selector)){
      window.Showcase?.drawTank(el,el.dataset.tank,phase);
    }
    phase++;
  };
  drawAll();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    modalTimer=setInterval(drawAll,140);
  }
}

// Auth gate -> Gmail + Password -> Starter Tank (Red/Green/Blue) + Unique Name
let pendingAfterAuth=null;
function requireAuthFor(action){
  const acc=getAccount();
  if(OPEN_TEST||(acc&&isOnboarded(acc))){
    action();
    return;
  }
  pendingAfterAuth=action;
  if(acc&&!isOnboarded(acc)){
    openStarterOnboarding();
    return;
  }
  panel('Yêu cầu đăng nhập',
    '<div class="auth-hero"><svg><use href="#lock"/></svg>'+
    '<p>Bạn cần <b>đăng nhập tài khoản</b> để tạo phòng đấu trực tuyến cùng bạn bè.</p></div>'+
    '<div class="modal-actions"><button id="go-login" class="yellow">Đăng nhập</button></div>');
  $('go-login').onclick=()=>openAuthModal();
}

function openAuthModal(){
  panel('Đăng nhập',
    '<p>Nhập <b>Gmail</b> và <b>tạo mật khẩu</b> để bắt đầu (hoặc đăng nhập tài khoản đã tạo trước đó).</p>'+
    '<form id="auth-form" novalidate>'+
      '<div class="form-field"><label class="field-label" for="auth-email">Địa chỉ Gmail</label>'+
        '<input id="auth-email" type="email" required placeholder="tenban@gmail.com" autocomplete="email"></div>'+
      '<div class="form-field"><label class="field-label" for="auth-pass">Mật khẩu</label>'+
        '<div class="pw-wrap"><input id="auth-pass" type="password" required minlength="6" placeholder="Tối thiểu 6 ký tự" autocomplete="new-password">'+
        '<button type="button" class="pw-toggle" id="toggle-pass" aria-label="Hiện hoặc ẩn mật khẩu"><svg><use href="#eye"/></svg></button></div></div>'+
      '<div id="auth-err" class="form-error" hidden></div>'+
      '<button type="submit" class="yellow">Tiếp tục</button>'+
    '</form>'+
    '<p class="note">Tài khoản mới sẽ chuyển sang bước chọn nhân vật khởi đầu và đặt tên người chơi.</p>');
  const emailEl=$('auth-email'), passEl=$('auth-pass'), errEl=$('auth-err');
  emailEl.focus();
  const clearErr=()=>{errEl.hidden=true;errEl.textContent=''};
  emailEl.oninput=clearErr; passEl.oninput=clearErr;
  $('toggle-pass').onclick=()=>{
    passEl.type=passEl.type==='password'?'text':'password';
  };
  $('auth-form').onsubmit=async e=>{
    e.preventDefault();
    const email=normalizeEmail(emailEl.value);
    const pass=passEl.value;
    if(!isValidGmail(email)){
      errEl.textContent='Vui lòng nhập đúng địa chỉ Gmail (ví dụ: tenban@gmail.com).';
      errEl.hidden=false;emailEl.focus();return;
    }
    if(pass.length<6){
      errEl.textContent='Mật khẩu phải có ít nhất 6 ký tự.';
      errEl.hidden=false;passEl.focus();return;
    }
    const passHash=await hashPassword(email,pass);
    const accounts=loadAccounts();
    const existing=accounts[email];
    if(existing){
      if(existing.passHash!==passHash){
        errEl.textContent='Mật khẩu không đúng cho tài khoản Gmail này.';
        errEl.hidden=false;passEl.focus();return;
      }
      currentEmail=email;
      save('session',email);
      sound('pickup');
      syncAccountUI();
      if(!isOnboarded(existing)){
        openStarterOnboarding();
      }else{
        const next=pendingAfterAuth;pendingAfterAuth=null;
        if(next)next();else hide();
      }
      return;
    }
    accounts[email]={email,passHash,name:'',tankId:'',matches:0,wins:0,createdAt:Date.now()};
    saveAccounts(accounts);
    currentEmail=email;
    save('session',email);
    sound('pickup');
    openStarterOnboarding();
  };
}

function openStarterOnboarding(){
  let selectedId='red';
  const cards=PLAYABLE.map(st=>
    '<button type="button" class="tank-card'+(st.id===selectedId?' selected':'')+'" data-id="'+st.id+'" style="--accent:'+st.accent+'">'+
      '<canvas class="tank-preview" width="128" height="128" data-tank="'+st.id+'"></canvas>'+
      '<span class="tank-name">'+st.name+'</span>'+
      '<div class="tank-skill-slot'+(st.hasSkill?' active-skill':'')+'"><strong>'+st.skillTitle+'</strong><span>'+st.skillDesc+'</span></div>'+
    '</button>'
  ).join('');
  panel('Chọn nhân vật & đặt tên',
    '<p>Chọn nhân vật: <b>Nam hoặc Nữ cầm súng</b> (giống nhau, chỉ khác tạo hình) hay <b>Lao Thủ</b> ném lao, rồi đặt tên không trùng với người chơi khác.</p>'+
    '<form id="onboard-form" novalidate>'+
      '<div class="tank-grid">'+cards+'</div>'+
      '<div class="form-field"><label class="field-label" for="starter-name">Tên người chơi</label>'+
        '<input id="starter-name" class="center-input" maxlength="14" required placeholder="Nhập tên (2–14 ký tự)" autocomplete="nickname"></div>'+
      '<div id="onboard-err" class="form-error" hidden></div>'+
      '<button type="submit" class="yellow">Hoàn tất & Tạo phòng</button>'+
    '</form>',hide,true);

  animateModalTanks('.tank-preview');
  const errEl=$('onboard-err'), nameEl=$('starter-name');
  for(const card of modal.querySelectorAll('.tank-card')){
    card.onclick=()=>{
      selectedId=card.dataset.id;
      for(const other of modal.querySelectorAll('.tank-card')){
        other.classList.toggle('selected',other===card);
      }
    };
  }
  nameEl.oninput=()=>{errEl.hidden=true;errEl.textContent=''};
  nameEl.focus();
  $('onboard-form').onsubmit=e=>{
    e.preventDefault();
    const chosen=clean(nameEl.value);
    if(chosen.length<2){
      errEl.textContent='Tên người chơi phải có từ 2 đến 14 ký tự.';
      errEl.hidden=false;nameEl.focus();return;
    }
    if(isNameTaken(chosen,currentEmail)){
      errEl.textContent='Tên "'+chosen+'" đã có người chơi trước sử dụng. Hãy chọn tên khác!';
      errEl.hidden=false;nameEl.focus();return;
    }
    updateAccount({name:chosen,tankId:selectedId});
    syncAccountUI();
    sound('win');
    notice('Chào mừng '+chosen+' ('+starterById(selectedId).name+')!');
    const next=pendingAfterAuth;pendingAfterAuth=null;
    if(next)next();else hide();
  };
}

// Profile modal (accessible when logged in via top-left badge)
$('profile').onclick=()=>{
  const acc=getAccount();
  if(!acc)return;
  const st=starterById(acc.tankId);
  panel('Hồ sơ người chơi',
    '<p class="note">'+acc.email+' · <b style="color:'+st.accent+'">'+st.name+'</b></p>'+
    '<form id="profile-form" novalidate>'+
      '<div class="form-field"><label class="field-label" for="nickname">Đổi tên người chơi</label>'+
        '<input id="nickname" class="center-input" maxlength="14" required value="'+acc.name.replace(/"/g,'&quot;')+'" autocomplete="nickname"></div>'+
      '<div id="profile-err" class="form-error" hidden></div>'+
      '<button class="yellow">Lưu tên mới</button>'+
    '</form>'+
    '<div class="row stats"><span><strong>'+(acc.matches||0)+'</strong>Số trận</span><span><strong>'+(acc.wins||0)+'</strong>Trận thắng</span></div>'+
    '<button type="button" id="logout" class="account-action">Đăng xuất tài khoản</button>');
  const input=$('nickname'), errEl=$('profile-err');
  input.oninput=()=>{errEl.hidden=true;errEl.textContent=''};
  $('profile-form').onsubmit=e=>{
    e.preventDefault();
    const next=clean(input.value);
    if(next.length<2){
      errEl.textContent='Tên người chơi phải có từ 2 đến 14 ký tự.';
      errEl.hidden=false;return;
    }
    if(isNameTaken(next,currentEmail)){
      errEl.textContent='Tên "'+next+'" đã có người chơi khác sử dụng.';
      errEl.hidden=false;return;
    }
    updateAccount({name:next});
    syncAccountUI();
    hide();
    notice('Đã cập nhật tên thành '+next+'.');
  };
  $('logout').onclick=()=>{
    currentEmail='';
    remove('session');
    syncAccountUI();
    hide();
    notice('Đã đăng xuất tài khoản.');
  };
};

// Shop modal (3 gun hero starters + Cosmic Starwalker sparkling skin preview)
function openShop(){
  const curId=activeStarter().id;
  const cards=PLAYABLE.map(st=>{
    const owned=curId===st.id;
    return '<div class="shop-card'+(owned?' owned':'')+'" data-equip="'+st.id+'" style="cursor:pointer">'+
      '<canvas class="shop-preview" width="128" height="128" data-tank="'+st.id+'"></canvas>'+
      '<strong style="color:'+st.accent+'">'+st.name+'</strong>'+
      '<span class="shop-status">'+(owned?'Đang trang bị':'Nhấn để chọn')+'</span>'+
      '<div class="tank-skill-slot'+(st.hasSkill?' active-skill':'')+'"><strong>'+st.skillTitle+'</strong><span>'+st.skillDesc+'</span></div>'+
    '</div>';
  }).join('')+
    '<div class="shop-card cosmic">'+
      '<canvas class="shop-preview" width="128" height="128" data-tank="cosmic"></canvas>'+
      '<strong style="color:#e4b8ff">Chiến Binh Vũ Trụ</strong>'+
      '<span class="shop-status">Skin đặc biệt · Sắp mở bán</span>'+
      '<div class="tank-skill-slot"><strong>Áo choàng tinh vân</strong><span>Hào quang vàng, sao lấp lánh & súng tinh tú.</span></div>'+
    '</div>';
  panel('Shop Nhân Vật',
    '<p>Nhấn vào nhân vật để trang bị ngay. Các trang phục đặc biệt sẽ sớm mở bán tại đây.</p>'+
    '<div class="shop-grid">'+cards+'</div>'+
    '<button id="shop-close" class="yellow">Đóng Shop</button>',hide,true);
  animateModalTanks('.shop-preview');
  for(const card of modal.querySelectorAll('[data-equip]')){
    card.onclick=()=>{
      chooseHero(card.dataset.equip);
      sound('pickup');
      for(const c of modal.querySelectorAll('[data-equip]')){
        c.classList.toggle('owned',c===card);
        c.querySelector('.shop-status').textContent=c===card?'Đang trang bị':'Nhấn để chọn';
      }
    };
  }
  $('shop-close').onclick=hide;
}
$('shop').onclick=openShop;

// Game modes: 1) Chạy Bo 10p (65x45), 2) Thám Hiểm Hầm Ngục (co-op, dungeon.js), 3) Bắn Nhau Nhanh (15x9),
// 4) Hỗn Chiến 7 Tướng (25x15, one of each hero but Vòng Đao, everyone for themselves)
const GAME_MODES={
  royale:{
    id:'royale',name:'Chạy Bo Sinh Tồn',shortName:'Chạy Bo 10p',
    badge:'ĐẢO 129×89 · 20 NGƯỜI · SẢNH CHỜ · MÁY BAY',accent:'#38bdf8',
    desc:'Hòn đảo lớn 129×89 có sân bay, 2 thị trấn, hàng chục làng, nông trại, rừng, hồ, Thành Cổ và cổng dịch chuyển. Chờ ở sảnh tới khi đủ 20 người, lên máy bay bay ngang đảo, tự chọn lúc nhảy dù và chỗ đáp. Vòng bo thu hẹp nhiều tầng, bụi cỏ để nấp & bản đồ chiến thuật [M].',
    opts:{mode:'royale',cols:129,rows:89,zone:true,roundTime:600,target:1,lobby:15,drop:true}
  },
  explore:{
    id:'explore',name:'Hội Thợ Săn',shortName:'Hội Thợ Săn',
    badge:'1–8 NGƯỜI CÙNG ĐỘI · 17 CHUYẾN · 6 TRÙM',accent:'#ffcf40',
    desc:'Nhận việc ở bàn Cô Mận rồi bước qua cổng: săn trùm giữa đất hoang, hộ tống xe trâu, giữ làng, gặp cướp biển trên du thuyền, xuống Hầm Ngục ba tầng, nhảy dù xuống đảo. Cấp B một người đi được, cấp A cần hai người, cấp S cần bốn người. Thiếu người thì rủ bạn bè, hoặc rủ thợ săn trong Hội.',
    // Rules: dist/dungeon.js (rooms, monsters), hunt.js (open land), trek.js and tales.js (stories).
    opts:{mode:'explore',cols:Dungeon.COLS,rows:Dungeon.ROWS,zone:false,roundTime:0,speedMul:Dungeon.PACE,target:3}
  },
  quick:{
    id:'quick',name:'Bắn Nhau Nhanh',shortName:'Bắn Nhanh',
    badge:'GỌN 15×9 · 3 TIM · VÔ HẠN THỜI GIAN',accent:'#7be053',
    desc:'Mỗi người 3 tim, vô hạn thời gian, trúng đạn bất tử 2,5 giây & rơi skill để nhặt. Mỗi vòng một sân đối xứng mới (8 sân, có sân cổng dịch chuyển, + mê cung ngẫu nhiên) — chạm 5 điểm thắng ngay!',
    // 3 hearts instead of health/armor: a hit costs one heart, then 2.5 s of blinking invulnerability.
    // Every 15-20 s (the first one each round a bit sooner) a pickup drops (at most 2 on the map): 5 timed/one-shot powers + an instant +1 heart.
    opts:{mode:'quick',cols:15,rows:9,zone:false,roundTime:0,speedMul:1.16,target:5,hearts:3,
      maxItems:2,itemEvery:[15,20],items:['shield','speed','triple','rapid','laser','heart']}
  },
  brawl:{
    id:'brawl',name:'Hỗn Chiến 7 Tướng',shortName:'Hỗn Chiến',
    badge:'ĐẤU TRƯỜNG 25×15 · 7 TƯỚNG · AI CŨNG LÀ ĐỊCH',accent:'#f472b6',
    desc:'Bạn và 6 bot, mỗi người một tướng khác nhau (trừ Vòng Đao), ai cũng là địch. Vòng bo thu hẹp dần. Người cuối cùng còn sống thắng vòng, thắng 3 vòng là thắng trận. Mỗi vòng một trong 5 đấu trường, có sân cổng dịch chuyển. Máu và sát thương được chỉnh riêng cho chế độ này để tướng nào cũng có cửa.',
    // Small-map storm (first shrink after 10 s), rounds last about a minute; time out = draw.
    opts:{mode:'brawl',cols:25,rows:15,zone:true,roundTime:180,target:3}
  },
  team:{
    id:'team',name:'Đấu Đội 4v4',shortName:'Đấu Đội 4v4',
    badge:'4 ĐẤU 4 · HỒI SINH · CHẠM 15 MẠNG',accent:'#4fb4ff',
    desc:'Đội Xanh đấu Đội Đỏ, mỗi đội 4 người (thiếu thì bot vào thay). Mỗi đội có căn cứ ở mép map: đứng trong căn cứ nhà được hồi máu, địch bước vào bị đốt máu. Ngã xuống thì vài giây sau hồi sinh ở căn cứ. Hạ 1 địch được 1 mạng cho đội: chạm 15 mạng trước hoặc dẫn trước khi hết 4 phút là thắng. Hòa thì đấu thêm, mạng kế tiếp quyết định. Mỗi trận một trong 4 sân, có Trạm Không Gian với cổng dịch chuyển.',
    // Team fight with respawns (see SQUAD in dist/engine.js); one match, no rounds.
    opts:{mode:'team',cols:21,rows:11,zone:false,roundTime:240,goal:15,target:1}
  },
  test:{
    id:'test',name:'Phòng Test Nhân Vật',shortName:'Test Nhân Vật',
    badge:'TỰ DO · BIA TẬP TỰ HỒI SINH',accent:'#8ce2be',
    desc:'Sân tập rộng thoáng có 2 Bia Tập tự hồi sinh. Test chạy 8 hướng, chém, gồng ném lao, lao cắm tường & chiêu Q thoải mái!',
    // Training yard: no countdown or rounds, dummies come back 2.2 s after falling, Q cooldown 2.4 s.
    opts:{mode:'test',cols:15,rows:9,zone:false,roundTime:0,target:99}
  }
};
const MODE_LIST=[GAME_MODES.royale,GAME_MODES.explore,GAME_MODES.quick,GAME_MODES.brawl,GAME_MODES.team];
// Hỗn Chiến: one bot per hero nobody has picked, up to 7 heroes in all. Vòng Đao sits out (still
// being tuned). Same order on every machine, so host and guests build the same roster.
const BRAWL_HEROES=['red','green','hunter','engineer','blade','puppeteer','knight'];
function brawlBots(taken,count){
  return BRAWL_HEROES.filter(id=>!taken.includes(id)).slice(0,Math.max(0,count)).map(id=>{
    const st=starterById(id);
    return {name:st.name,bot:true,color:st.colorIndex,tankId:id};
  });
}

// Đấu Đội: bots take every empty place up to 4 a team, each a hero its team does not have yet.
// The order of heroes comes from `seed`, so host and guests (same seed: the match number) build
// the same roster.
const TEAM_SIZE=4;
function teamBots(roster,seed=Math.floor(Math.random()*1e6)){
  let r=seed>>>0||1;
  const next=()=>(r=(Math.imul(r,1103515245)+12345)>>>0)/4294967296;
  const bots=[];
  for(const team of ['A','B']){
    const taken=roster.filter(p=>p.team===team).map(p=>p.tankId);
    const pool=BRAWL_HEROES.filter(id=>!taken.includes(id));
    for(let k=pool.length-1;k>0;k--){const j=Math.floor(next()*(k+1));[pool[k],pool[j]]=[pool[j],pool[k]]}
    for(let k=taken.length;k<TEAM_SIZE;k++){
      const id=pool[(k-taken.length)%pool.length],st=starterById(id);
      bots.push({name:st.name,bot:true,color:st.colorIndex,tankId:id,team});
    }
  }
  return bots;
}

// Bots use the two base heroes only (Nam = red, Nữ = green); colors 2 and 3 just tint
// their score cards so a 4-player match still shows four colors.
const BOT_SQUAD=[
  {name:'Bão Đỏ',color:1,tankId:'red'},
  {name:'Lục Ảnh',color:0,tankId:'green'},
  {name:'Sương Lam',color:2,tankId:'hunter'},
  {name:'Hỏa Tiễn',color:3,tankId:'red'},
  {name:'Rừng Xanh',color:0,tankId:'green'},
  {name:'Hồng Viêm',color:1,tankId:'red'},
  {name:'Lá Thép',color:0,tankId:'green'},
  {name:'Xích Hỏa',color:1,tankId:'red'},
  {name:'Tinh Vân',color:2,tankId:'green'},
  {name:'Băng Phong',color:2,tankId:'hunter'},
  {name:'Kim Ưng',color:3,tankId:'hunter'}
];
// Chạy Bo: 20 places; bots take the ones no person has. Names and heroes come from `seed`, so
// host and guests (same seed: the match number) build the same roster.
const ROYALE_SIZE=20, ONLINE_LOBBY=40;
const ROYALE_NAMES=['Bão Đỏ','Lục Ảnh','Sương Lam','Hỏa Tiễn','Rừng Xanh','Hồng Viêm','Lá Thép','Xích Hỏa','Tinh Vân','Băng Phong',
  'Kim Ưng','Sấm Sét','Gió Bấc','Đá Tảng','Mây Bạc','Cát Vàng','Sóng Bạc','Lửa Rừng','Trăng Khuyết','Cánh Diều'];
function royaleBots(roster,seed=Math.floor(Math.random()*1e6)){
  let r=seed>>>0||1;
  const next=()=>(r=(Math.imul(r,1103515245)+12345)>>>0)/4294967296;
  const names=ROYALE_NAMES.filter(n=>!roster.some(p=>p.name===n));
  for(let k=names.length-1;k>0;k--){const j=Math.floor(next()*(k+1));[names[k],names[j]]=[names[j],names[k]]}
  const bots=[];
  for(let k=roster.length;k<ROYALE_SIZE;k++){
    const id=BRAWL_HEROES[Math.floor(next()*BRAWL_HEROES.length)],st=starterById(id);
    bots.push({name:names[(k-roster.length)%names.length]||'Bot '+(k+1),bot:true,color:st.colorIndex,tankId:id});
  }
  return bots;
}
// Hầm Ngục: friends played by the machine, each a hero nobody in the party has. The order comes from
// `seed`, so host and guests build the same roster. The monsters are added by dungeon.js.
function dungeonMates(roster,count,seed=Math.floor(Math.random()*1e6)){
  const pool=BRAWL_HEROES.filter(id=>!roster.some(p=>p.tankId===id));
  return Array.from({length:count},(_,k)=>{
    const st=starterById(pool.splice((seed*7+k*3)%pool.length,1)[0]);
    return {name:st.name,bot:true,color:st.colorIndex,tankId:st.id,team:'hero'};
  });
}
// Hội Thợ Săn: the quest you hold and what you have hunted, kept beside the journey.
function huntSave(){save('san',JSON.stringify({quest:journey.quest||'',hunts:journey.hunts||{},guild:journey.guild}))}
// What the guild remembers: today's jobs done, pieces of the purple letter, how each trip ended.
function guildOf(kept={}){
  const g=kept&&typeof kept==='object'?kept:{},ids=l=>Array.isArray(l)?[...new Set(l.filter(id=>Quests.get(id)))]:[],day=Quests.stamp();
  const ways={},count={};
  for(const q of [...Quests.LIST,...Quests.PAIR]){if(g.ways&&typeof g.ways[q.id]==='string')ways[q.id]=g.ways[q.id].slice(0,12);if(g.count&&g.count[q.id]>0)count[q.id]=Math.min(9999,Math.floor(g.count[q.id]))}
  return {day,read:g.day===day&&!!g.read,done:g.day===day?ids(g.done):[],shards:ids(g.shards).filter(id=>Quests.SHARDS[id]).slice(0,3),ways,count,all:!!g.all,saga:sagasOf(g.saga),
    don:g.don==='cho'?'cho':'',mo:['bo','xong'].includes(g.mo)?g.mo:'',vai:Quests.OPENING.pair.includes(g.vai)?g.vai:'',ten:heroName(g.ten)};   // mo: the opening was put off or seen to its end; vai: the brother or the sister; ten: the name one has given oneself; don: out of the opening and not yet welcomed in the hall
}
function heroName(v){return typeof v==='string'?v.normalize('NFC').replace(/[<>&"'\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim().slice(0,14):''}
// How far somebody is in a story of several chapters, and what they remember (saga.js).
function sagasOf(kept){
  const out={};
  for(const q of [...Quests.LIST,...Quests.PAIR]){const k=q.parts&&kept&&typeof kept==='object'?kept[q.id]:null;if(!k)continue;const at=o=>({part:Math.max(0,Math.min(q.parts.length-1,Math.floor(+o.part)||0)),bag:Saga.clean(o.bag)});out[q.id]=at(k);if(!out[q.id].part&&k.fork&&typeof k.fork==='object'&&k.fork.part>0)out[q.id].fork=at(k.fork)}   // fork: where the short way home was taken
  return out;
}
const sagaOf=id=>journey.guild.saga[id]||{part:0,bag:{}};
// The two buttons of a story on its card: told from the beginning, or back to where the short way home was taken.
function sagaButtons(id,draw){
  const G=journey.guild,set=v=>{if(v)G.saga[id]=v;else delete G.saga[id];huntSave();sound('noi');draw()};
  if($('afresh'))$('afresh').onclick=()=>set(null);
  if($('tofork'))$('tofork').onclick=()=>set(G.saga[id].fork);
}
// What a story may look back on: how the other jobs ended, and which purple pieces are here already.
const pastOf=()=>({ways:{...journey.guild.ways},shards:[...journey.guild.shards]});
// A new morning: the list is another one.
function newDay(){if(journey.guild.day!==Quests.stamp()){journey.guild=guildOf(journey.guild);huntSave()}}
const jobNow=()=>Quests.get(journey.quest);
// The desk: Cô Mận reads out what there is today, card by card; tap one for the whole of it.
function openQuests(){
  newDay();
  const first=!journey.guild.read,timers=[];
  const close=()=>{timers.forEach(clearTimeout);hide();paused=false;lastTime=performance.now()};
  const draw=fresh=>{
    release();paused=true;
    panel('Bàn Tiếp Tân',CampUI.counter(journey,fresh),close,true);CampUI.faces(modal);
    if(fresh){journey.guild.read=true;huntSave();sound('noi');const n=modal.querySelectorAll('.job-card').length;for(let k=0;k<n;k++)timers.push(setTimeout(()=>{if(modal.open)sound(k===n-1?'mocong':'the')},(.3+(k+1)*.17)*1000))}
    const says=$('man-says'),was=says.innerHTML;let on='';
    for(const b of modal.querySelectorAll('[data-job]')){
      const id=b.dataset.job,q=Quests.get(id),shut=b.dataset.shut,read=()=>{if(on===id)return;on=id;says.innerHTML=CampUI.words(shut?'Tờ này tôi chưa đọc được. Giấy rách làm ba, ở đây chỉ còn cái phong bì.':q.say)};
      b.onpointerenter=e=>{if(e.pointerType==='mouse')read()};b.onfocus=read;
      b.onclick=()=>{if(shut){on='';read();sound('khoa');return}detail(id)};
    }
    $('all-jobs').onchange=e=>{journey.guild.all=e.target.checked;huntSave();draw(false)};
  };
  const detail=id=>{
    timers.forEach(clearTimeout);
    panel(Quests.RANKS[Quests.get(id).rank].name,CampUI.sheet(journey,id,'ban'),()=>draw(false),true);CampUI.faces(modal);sound('noi');
    $('other-quest').onclick=()=>draw(false);
    sagaButtons(id,()=>detail(id));
    $('take-job').onclick=()=>{
      const same=journey.quest===id;journey.quest=id;huntSave();close();
      if(same){openDungeon();return}
      const q=Quests.get(id),R=Quests.RANKS[q.rank];sound('mocong');buzz(20);
      if(q.pair){const me=arena.inn?.hero;for(const o of crewIn())if(!q.pair.includes(o))crewHome(o);if(q.pair.includes(me))crewAsk(q.pair.find(o=>o!==me))}   // the other of the two gets up and comes along; nobody else does
      if(playing&&mapOpts.mode==='camp')innSay('man',q.pair?'Ghi tên hai đứa rồi, '+R.word+' vừa mở. Qua ngưỡng cửa thì súng tự vào tủ, hai đứa đi tay không.':'Ghi tên bạn rồi. '+(R.need>1+crewIn().length?'Việc này phải đủ '+R.need+' người, rủ ai trong Hội cũng được. Ra cổng còn thiếu thì tôi gọi giúp.':R.word[0].toUpperCase()+R.word.slice(1)+' vừa mở, đi một mình cũng được.'),Camp.FOLK.man,8);
    };
  };
  draw(first);
}
// A trip is over: write it down once.
function bankTrip(){
  const v=state?.tale,q=v?Quests.get(v.quest):null;
  if(!q||state.banked)return null;
  state.banked=true;newDay();
  const G=journey.guild,d=state.dg,h=d?.hunt,paid=[],pay=(text,n)=>{n=Math.round(n);if(n>0){paid.push({text,n});journey.dong+=n;journey.earned+=n}};
  let won=q.parts?!!v.whole:d?d.result==='thang':false,top=false,run=null,fresh=false;
  // A story: the truth closes it; anything else leaves a mark for the next time.
  if(q.parts&&engine){if(won)delete G.saga[q.id];else if(v.way&&v.way!=='im'){const keeps=engine.tale.keeps,here=mapOpts.part||0;G.saga[q.id]={part:0,bag:Saga.clean({...keeps}),...(here?{fork:{part:here,bag:Saga.clean({...engine.tale.bag,...keeps})}}:{})}}}   // 'im': they went home and left it as it is; what is in the pocket stays there, and so does the place
  const R=Quests.RANKS[won&&v.rank||q.rank],again=G.done.includes(q.id),knew=Quests.threads(G);
  if(q.kind==='dungeon'&&(d.cleared||finished)){run=bankRun(true)}
  if(won){
    pay(again?'Làm lại: '+q.title:'Xong việc: '+q.title,R.pay*(v.part||1)*(again?.5:1));
    if(!G.count[q.id])pay('Lần đầu làm việc này',10);
    for(const o of v.extra)pay(o.text,o.dong);
    G.count[q.id]=(G.count[q.id]||0)+1;G.ways[q.id]=v.way||'';if(!again)G.done.push(q.id);if(q.opening){G.mo='xong';G.don='cho'}if(q.pair)G.vai=state.players[me].tankId
    if(q.kind==='hunt'){journey.hunts[q.id]=(journey.hunts[q.id]||0)+1;fresh=!journey.met[q.boss]?.won}
    if(q.kind!=='dungeon')journey.wins++;
  }
  if(h){pay('Khám phá '+d.cleared+' nơi',h.trek?Math.min(8,d.cleared):d.cleared);pay('Đánh lén '+h.sneaks+' con',Math.min(8,h.sneaks))}
  // Everybody who works at the inn finds the way home, one with each of the first trips.
  let friend='';
  if(h?.spots?.some(o=>o.k==='cu'&&o.done)||won&&!run&&!q.pair){friend=['bep','tho','thu'].find(k=>!journey.folk.includes(k))||'';if(friend)journey.folk.push(friend)}
  if(h?.spots?.some(o=>o.k==='cu'&&o.done))pay('Cứu người bị nhốt',5);
  const shard=won&&v.shard&&Quests.SHARDS[q.id]&&!G.shards.includes(q.id)&&G.shards.length<Quests.NEED;
  if(shard)G.shards.push(q.id);
  // The hero, the three goals on the wall, whoever follows a beaten boss home: every trip counts.
  let more=run;
  if(!run){
    const r=d?Journey.read(state,me,journey.meal):{hero:state.players[me].tankId};
    if(won&&q.kind==='hunt'&&!r.deeds.some(o=>o[0]===q.boss))r.deeds.push([q.boss,1,0]);
    more=Journey.stroll(journey,r);for(const o of more.paid)paid.push(o);
  }
  const held=journey.quest===q.id;   // a friend's job may be another one than the one you hold
  if(won){if(held)journey.quest='';innHello=Quests.BACK[q.id]?.[v.way||'']||''}else innHello=q.opening?'':v.way&&Quests.BACK[q.id]?.[v.way]||(q.pair?'Hai đứa về được là tốt rồi.':'Về được là tốt rồi.')+(held?' Việc “'+q.title+'” tôi vẫn giữ tên bạn.':'');
  if(run)for(const o of run.paid)paid.push(o);
  saveJourney();huntSave();
  return {threads:Quests.threads(G).filter(o=>!knew.includes(o)),quest:won&&q.truth?Quests.seen(q.id,{count:{[q.id]:1}}):q,clues:q.parts&&engine?[Saga.found(q.id,engine.tale.bag).map(c=>c.id),Saga.CLUES[q.id]]:null,paid,total:paid.reduce((n,o)=>n+o.n,0),friend,won,shard,end:v.end||(won?'':FAIL[q.id]||FAIL.hunt),keep:won?Quests.KEEP[q.id]:'',fresh:fresh?[q.boss]:run?.fresh||[],news:more.news,goals:more.goals};
}
const FAIL={nhapmon:'Hai anh em ngồi nghỉ trong Hầm Nhập Môn. Đèn đã thắp thì vẫn sáng, quay lại là đi tiếp từ gian đang dở.',mo:'Hai anh em tỉnh dậy trong Hội. Cô Mận nói hôm sau đi lại cũng được.',hunt:'Nó vẫn còn ngoài đó. Dấu chân sáng mai sẽ mới hơn.',kinh:'Cụ Rùa pha trà cho bạn, rồi hỏi bạn đang đi tìm cái gì.',pho:'Tô phở nguội ngắt. Bà Hai nấu tô khác, mai bưng lại.',vit:'Chưa đủ sáu con. Bé Tí ngồi trước chuồng, thổi sáo gọi vịt.',nhot:'Bé Nhớt dìu bạn về tới bàn Cô Mận rồi ngồi lại chỗ cũ. Cuốn sổ lại ướt.',xe:'Chú Tư quay xe về. Cái thùng vẫn ngáy.',tau:'Tàu Hải Âu quay mũi vào bờ. Tối mai tàu chạy lại chuyến khác.',lang:'Làng dựng lại rào từ đầu. Đêm mai thú rừng lại chạy ngang.',phu:'Lính khiêng bạn bỏ ra ngoài cổng. Cuốn sổ vẫn còn trong đó.',ham:'Cụ Rùa đỡ bạn lên. Cuốn nhật ký còn nằm ở dưới.',guong:'Bạn tỉnh dậy trước tấm gương của Hội. Trong gương có người vừa tắt đèn.'};
let innHello='';
// ids: the heroes who come along, each played by the machine until friends can.
function startDungeon(ids){
  const st=activeStarter(),q=jobNow()||Quests.LIST[0],mine={name:activeName(),bot:false,color:st.colorIndex,tankId:st.id};
  ids=ids.filter(id=>id!==st.id).slice(0,Quests.PARTY-1);
  // More seats than people: strangers from the hall sit down in the empty ones.
  if(q.seats){const rest=Camp.HEROES.filter(id=>id!==st.id&&!ids.includes(id));while(ids.length<q.seats-1&&rest.length)ids.push(rest.splice(Math.floor(Math.random()*rest.length),1)[0])}
  lastCrew=ids;TaleUI.log=[];
  const mates=ids.map(id=>{const m=starterById(id);return {name:m.name,bot:true,color:m.colorIndex,tankId:id}});
  openTrip('solo',q,sagaOf(q.id).part,[mine,...mates],0,1);
}
// A trip begins, or its next part. people: who goes; the rules of the land are those of that part.
function openTrip(type,q,part,people,index,seed,opts=GAME_MODES.explore.opts){
  const job=Quests.at(q.id,part),bag=index===0?sagaOf(q.id).bag:{};
  if(job.kind==='drop'){
    // Twenty people in five parties: yours, as big as it is, and whoever is left over in four more.
    // A story has no waiting yard: it has a plane.
    const roster=people.map(p=>({...p,team:'hoi'}));roster.push(...royaleBots(roster,seed).map((p,k)=>({...p,team:'d'+(1+k%4)})));
    begin(type,roster,index,{...GAME_MODES.royale.opts,lobby:q.parts?0:6,story:q.id,part,bag,past:pastOf()});return;
  }
  begin(type,people.map((p,i)=>({...p,team:'hero',...(type==='solo'&&i===0&&!q.pair?{meal:journey.meal,pet:journey.pet}:null)})),index,{...opts,target:job.kind==='dungeon'?3:1,part,bag,past:pastOf(),trip:{...(opts.trip||tripOf(q)),part}});
}
// A story about the brother and the sister (quests.js: PAIR): from the start or where it was left.
// The opening comes up by itself the first time somebody wants to go to the guild, and from its own button at any time; one may also go
// straight to the guild. The dark one is a job like the others: it is taken at the desk, and this is what stands at its gate: who one is
// in it, and through.
function openOpening(q=Quests.OPENING){
  const G=journey.guild,solo=q.opening,R=Quests.RANKS[q.rank];let pick=solo?'red':G.vai||(activeStarter().id==='green'?'green':'red'),name=G.ten||heroName(getAccount()?.name);
  const draw=()=>{
    const html=CampUI.opening(journey,pick,name,q);solo?panel(q.title,html,hide,true):innPanel(R.word[0].toUpperCase()+R.word.slice(1)+' · '+q.title,html);CampUI.faces(modal);if($('open-name')){$('open-name').oninput=e=>{name=heroName(e.target.value)};$('open-name').onkeydown=e=>{if(e.key==='Enter')$('open-go').click()}}
    for(const b of modal.querySelectorAll('[data-vai]'))b.onclick=()=>{pick=b.dataset.vai;sound('the');draw()};
    sagaButtons(q.id,draw);
    $('open-go').onclick=()=>{unlock();G.vai=pick;if(!solo)G.ten=name;huntSave();if(solo){hide();startOpening(q)}else stepThrough(()=>startOpening(q))};
    if(solo)$('open-skip').onclick=()=>{G.mo||='bo';huntSave();hide();startInn()};
    else{$('call-friends').onclick=()=>{G.vai=pick;G.ten=name;huntSave();inviteTrip()};$('other-quest').onclick=openQuests}
  };
  draw();
}
function startOpening(q=Quests.OPENING){
  const me=q.opening?'red':journey.guild.vai||'red',ids=[me,q.pair.find(id=>id!==me)];lastCrew=[];TaleUI.log=[];
  openTrip('solo',q,sagaOf(q.id).part,ids.map((id,k)=>({name:q.opening?{red:'Nam',green:'Út'}[id]:k?CampUI.SIBS[id].name:journey.guild.ten||Tale.OWN[id],bot:k>0,color:starterById(id).colorIndex,tankId:id})),0,1);
}
// Whoever comes to the guild out of the opening is still the one they were in it.
function innAs(q,back){startInn(back);if(q?.pair&&journey.guild.vai)takeHero(journey.guild.vai)}
let keptAt=0,keptWhen=0;
// This part is over (tale.js: v.onto): write down where we are, and go on in the dark behind closed eyes.
function turnPage(){
  const v=state.tale,id=v.quest;
  journey.guild.saga[id]={part:v.onto-1,bag:Saga.clean(engine.tale.bag)};huntSave();
  if(net){net.part=v.onto-1;net.start(1);return}
  openTrip('solo',Quests.get(id),v.onto-1,state.players.filter(p=>p.team===state.players[me].team&&p.tankId!=='mob').slice(0,Quests.PARTY).map(p=>({name:p.name,bot:!!p.bot,color:p.color,tankId:p.tankId})),0,1+v.onto);
}
// What the journey brings along. The level (Bậc khó) is a thing of the old dungeon alone.
const tripOf=q=>({...Journey.trip(journey),quest:q.id,...(q.kind==='dungeon'?null:{tier:0})});
// Through the gate: its light closes over the picture and opens again on the other side.
function stepThrough(then){const R=Quests.RANKS[jobNow()?.rank||'B'];sound('warp');hide();release();paused=true;TaleUI.warp(R.gate,()=>{paused=false;then()})}
// The gate, from the hall or from the list of modes: who comes along, then through.
function openDungeon(){
  if(!playing||mapOpts.mode!=='camp'){startInn();return}
  if(!jobNow()){innSay('man','Cổng chỉ mở theo việc đã nhận. Lại bàn chọn việc trước đã.',Camp.FOLK.man,5);openQuests();return}
  if(jobNow().pair){openOpening(jobNow());return}
  const me=arena.inn.hero;
  const draw=()=>{
    const top=modal.scrollTop,R=Quests.RANKS[jobNow().rank],ids=crewIn();
    innPanel(R.word[0].toUpperCase()+R.word.slice(1),CampUI.party(journey,journey.quest,me,ids,id=>starterById(id).name));CampUI.faces(modal);modal.scrollTop=top;
    for(const b of modal.querySelectorAll('[data-mate]'))b.onclick=()=>{const id=b.dataset.mate;crewIn().includes(id)?crewHome(id):crewAsk(id);draw()};
    if($('call-mates'))$('call-mates').onclick=()=>{const free=Camp.HEROES.filter(id=>id!==me&&!crewIn().includes(id));while(crewIn().length<R.need-1&&free.length)crewAsk(free.splice(Math.floor(Math.random()*free.length),1)[0]);sound('goi');draw()};
    if($('go-trip'))$('go-trip').onclick=()=>stepThrough(()=>startDungeon(crewIn()));
    if($('call-friends'))$('call-friends').onclick=inviteTrip;
    sagaButtons(journey.quest,draw);
    $('other-quest').onclick=openQuests;wireInn(draw);
  };
  draw();
}
// ---- Who comes along: [{id, pad, x, y, a, there, back}], walking from their corner to the gate.
let crew=[],lastCrew=[],crewAt=0;
const crewIn=()=>crew.filter(q=>!q.back).map(q=>q.id);
function crewAsk(id){
  if(crewIn().length>=Quests.PARTY-1||id===arena.inn?.hero)return;
  const pad=Camp.PADS.map((_,k)=>k).find(k=>k&&!crew.some(q=>q.pad===k&&!q.back)),was=crew.find(q=>q.id===id),[x,y]=Camp.out(id);
  if(was)Object.assign(was,{pad,back:false,there:false});else crew.push({id,pad,x,y:y+16,a:Math.PI/2,there:false,back:false});
  sound('pickup');
}
function crewHome(id){
  const q=crew.find(o=>o.id===id);if(!q)return;
  q.back=true;q.there=false;sound('click');
  crew.filter(o=>!o.back).sort((a,b)=>a.pad-b.pad).forEach((o,k)=>{if(o.pad!==k+1){o.pad=k+1;o.there=false}});   // the others close up
}
function crewStep(now){
  const dt=Math.min(.05,Math.max(0,(now-crewAt)/1000));crewAt=now;
  for(const q of crew){
    if(q.there)continue;
    const [gx,gy]=q.back?[Camp.JOBS[q.id].x,Camp.JOBS[q.id].y]:Camp.PADS[q.pad],[ox,oy]=Camp.out(q.id),near=Math.hypot(gx-q.x,gy-q.y)<70;
    // Feet on the picture are 16 px below where the engine thinks a hero is.
    const to=near?{x:gx,y:gy}:(w=>({x:w.x,y:w.y+16}))(Engine.kit.waypoint(engine,{x:q.x,y:q.y-16},q.back?{x:ox,y:oy}:{x:gx,y:gy-16})),d=Math.hypot(to.x-q.x,to.y-q.y),go=Math.min(d,270*dt);
    if(d>1){q.a=Math.atan2(to.y-q.y,to.x-q.x);q.x+=(to.x-q.x)/d*go;q.y+=(to.y-q.y)/d*go}
    if(Math.hypot(gx-q.x,gy-q.y)<4){q.there=true;Object.assign(q,{x:gx,y:gy});if(!q.back)sound('vung')}
  }
  crew=crew.filter(q=>!(q.back&&q.there));
}

// ---- Quán Trọ Miệng Hầm: the inn before the dungeon (camp.js, camp-art.js, camp-ui.js) ----------
// What you keep between runs: rules in journey.js, stored in this browser.
let journey=Journey.load(read('hanhtrinh')), innSpot=null, innTalk=null, innTurn=0, innPick=null;
{const kept=(()=>{try{return JSON.parse(read('san')||'{}')}catch{return {}}})();journey.quest=Quests.get(kept.quest)?.id||'';journey.guild=guildOf(kept.guild);journey.hunts=kept.hunts&&typeof kept.hunts==='object'?kept.hunts:{}}
Journey.heroName=id=>starterById(id).name;
const saveJourney=()=>save('hanhtrinh',Journey.text(journey));
const CAMP_OPTS={mode:'camp',cols:Camp.COLS,rows:Camp.ROWS,zone:false,roundTime:0,target:99,learn:false};
// You come in as nobody: the hall, everybody at work, and you tap the one you want to be. Whoever
// steps out is who you are until you leave: nothing inside changes it.
// back: what the run that just ended brought home {cheer, fresh: [bosses beaten for the first time]}.
function startInn(back={}){
  const st=activeStarter();
  Camp.decor=journey.decor;
  innSpot=innTalk=null;crew=[];
  begin('solo',[{name:activeName(),bot:false,color:st.colorIndex,tankId:st.id,team:'hero'},
    ...[1,2,3].map(()=>({name:'Bù Nhìn',bot:true,color:0,tankId:'green',team:'dummy'}))],0,{...CAMP_OPTS});
  const last=getAccount()?.tankId||guestHero, {x}=Camp.JOBS[last]||Camp.FIRE;
  innPick={on:'',hover:'',last,since:0,x,y:Camp.H/2};
  arena.inn={j:journey,hero:'',spot:null,talk:null,touch:touch.matches,cheer:back.cheer||0,fresh:back.fresh||[],pick:innPick};
  $('battle').classList.add('picking');
  layout();drawPick();
  sound('vaoquan');
  if(journey.guild.don&&journey.guild.vai)takeHero(journey.guild.vai);   // straight out of the opening: who one is has been settled there
}
function drawPick(){
  const box=$('pick'),{on,last}=innPick;
  box.hidden=false;box.classList.toggle('one',!!on);box.classList.toggle('left',!!on&&arena.campFar(on));
  box.innerHTML=on?CampUI.hero(journey,starterById(on),Engine.CHARACTERS[on],PLAYABLE.some(q=>q.id===on)):CampUI.choose(last&&starterById(last).name,touch.matches,journey.runs);
  for(const c of box.querySelectorAll('canvas'))HudArt.show(c,c.dataset.art);
  const act={truoc:()=>lookNext(-1),sau:()=>lookNext(1),lai:()=>lookAt(''),chon:()=>takeHero(innPick.on),cu:()=>takeHero(innPick.last)};
  for(const b of box.querySelectorAll('[data-go]'))press(b,()=>{unlock();b.blur();if(innPick)act[b.dataset.go]()});
}
// Look at one of them close up ('': at everybody again).
function lookAt(id){
  if(!innPick||innPick.on===id)return;
  if(id){const q=Camp.JOBS[id];innPick.x=q.x;innPick.y=q.y}
  innPick.on=id;innPick.hover='';innPick.since=0;pickPress=null;
  canvas.style.cursor='';
  sound('click');drawPick();
}
function lookNext(step){
  const all=Camp.ORDER,k=all.indexOf(innPick.on);
  lookAt(k<0?innPick.last||all[step>0?0:all.length-1]:all[(k+step+all.length)%all.length]);
}
function endPick(){innPick=pickPress=null;canvas.style.cursor='';$('pick').hidden=true;$('pick').innerHTML='';$('battle').classList.remove('picking')}
function takeHero(id){
  if(!innPick||!PLAYABLE.some(q=>q.id===id))return;
  const isNew=!!journey.guild.don&&id===journey.guild.vai,st=starterById(id),p=state.players[0],[x,y]=isNew?[Camp.GATE[0]+34,Camp.GATE[1]]:Camp.out(id),home=isNew?{x:Camp.GATE[0],y:Camp.GATE[1]}:Camp.JOBS[id];
  chooseHero(id);
  engine.switchHero(0,id);
  Object.assign(p,{x,y,a:Math.PI/2,color:st.colorIndex});
  (arena.tracks||=[])[0]={x,y,dist:0,kick:0};
  arena.inn.hero=id;arena.inn.pick=null;arena.campLeave(home.x,home.y);
  endPick();release();
  $('hud-me').replaceWith(dressMine(buildScoreCard({name:isNew&&id==='red'?'Nam':activeName()},st.colorIndex,'hud-me')));   // straight out of the opening he is still Nam
  gauge=fresh();
  sound('pickup');buzz(20);
  layout();requestAnimationFrame(layout);
  newDay();
  if(isNew){Tale.scene(engine,'don',pastOf());return}
  greet();
}
// What Cô Mận calls over from her desk to whoever has come in.
function greet(){
  const q=jobNow(),G=journey.guild,left=Quests.board(G).filter(o=>!G.done.includes(o)).length;
  innSay('man',innHello||(!G.read?'Nhiệm vụ của ngày hôm nay có rồi. Lại bàn tôi đọc cho nghe.':q?'Việc “'+q.title+'” đang đợi bạn. '+Quests.RANKS[q.rank].word[0].toUpperCase()+Quests.RANKS[q.rank].word.slice(1)+' mở sẵn rồi.':left?'Hôm nay còn '+left+' việc. Lại bàn xem đi.':'Việc hôm nay xong hết rồi. Muốn đi lại việc nào cũng được.'),Camp.FOLK.man,innHello?8:6);
  innHello='';
}
// Keys while you choose. true: this one was ours.
function pickKey(e){
  const step={ArrowLeft:-1,KeyA:-1,ArrowUp:-1,KeyW:-1,ArrowRight:1,KeyD:1,ArrowDown:1,KeyS:1}[e.code];
  if(step){e.preventDefault();lookNext(step);return true}
  if(['Enter','NumpadEnter','Space','KeyE','KeyF'].includes(e.code)){
    e.preventDefault();
    if(!e.repeat){unlock();if(innPick.on)takeHero(innPick.on);else lookNext(1)}
    return true;
  }
  if((e.code==='Escape'||e.code==='Backspace')&&innPick.on){e.preventDefault();lookAt('');return true}
  return e.code!=='Escape'&&e.code!=='KeyP';
}
// The mouse or a finger on the hall: a tap is a choice, a drag looks round (upright phones see only part of it).
let pickPress=null;
const pickPoint=e=>{const r=canvas.getBoundingClientRect(),k=arena.W/r.width/arena.zoom;return {k,x:(e.clientX-r.left)*k+arena.camX,y:(e.clientY-r.top)*arena.H/r.height/arena.zoom+arena.camY}};
const pickHero=e=>{const q=pickPoint(e);return Camp.heroAt(q.x,q.y,(e.pointerType==='touch'?20:7)*q.k)};
function pickDown(e){
  if(e.button>0||pickPress)return;
  e.preventDefault();unlock();
  pickPress={id:e.pointerId,x:e.clientX,y:e.clientY,px:innPick.x,py:innPick.y,drag:false};
  try{canvas.setPointerCapture(e.pointerId)}catch{}
}
function leaveInn(){if(playing&&mapOpts.mode==='camp')quit()}
// A panel over the inn: everything waits while it is open.
function innPanel(title,html,wide=true){
  release();paused=true;
  panel(title,html,()=>{hide();paused=false;lastTime=performance.now()},wide);
}
// Every button of a board says what it does; `draw` shows the board again afterwards.
function wireInn(draw){
  for(const b of modal.querySelectorAll('[data-do]'))b.onclick=()=>{
    const id=b.dataset.id, top=modal.scrollTop;
    let ok=true;
    switch(b.dataset.do){
      case 'mua':ok=Journey.buy(journey,b.dataset.kind,id);break;
      case 'an':ok=Journey.mealOpen(journey,id);if(ok)journey.meal=id;break;
      case 'bac':ok=+id<=journey.tier;if(ok)journey.lvl=+id;break;
      case 'dat':journey.pet=journey.pets.includes(id)?id:'';break;
      case 'doi':ok=Journey.swap(journey,id);break;
    }
    if(!ok)return;
    sound(b.dataset.do==='mua'?'mua':'pickup');
    saveJourney();
    if(b.dataset.do==='mua'&&b.dataset.kind==='do')refitInn();
    draw();modal.scrollTop=top;
  };
}
// Something new stands in the hall: it is in the way from now on.
function refitInn(){
  Camp.decor=journey.decor;
  if(engine&&mapOpts.mode==='camp')state.walls=Camp.map(Engine.kit).walls;
}
function innBoard(title,make){const draw=()=>{innPanel(title,make(journey));wireInn(draw)};draw()}
function innSay(who,text,at,secs=6){innTalk={who,text,at,until:performance.now()+secs*1000};sound('noi')}
function talkTo(who,at){
  const q=Camp.say(journey,who,innTurn++,state.players[me].tankId);
  if(q.id){journey.told.push(q.id);saveJourney()}
  innSay(who,q.text,at,4+q.text.length*.05);
  return q;
}
function useSpot(spot=innSpot){
  if(!spot||!playing||mapOpts.mode!=='camp'||modal.open)return;
  if(state.tale){engine.tale.use2();return}
  const news=who=>Camp.waiting(journey,who);
  switch(spot.id){
    case 'cua':openDungeon();break;
    case 'bang':if(news('man'))talkTo('man');else openQuests();break;
    case 'be':innBoard('Trùm Đã Gặp',CampUI.bosses);break;
    case 'viec':innBoard('Việc Đang Treo',CampUI.jobs);break;
    case 'chu':case 'khach':talkTo(spot.id);break;
    // The first press says hello, the next one opens the counter.
    case 'bep':if(spot.closed||news('bep'))talkTo('bep');else innBoard('Bếp Của Bác Mập',CampUI.kitchen);break;
    case 'tho':talkTo('tho');if(!spot.closed)sound('ren');break;
    case 'thu':if(spot.closed||news('thu'))talkTo('thu');else innBoard('Chuồng Thú',CampUI.pets);break;
    case 'rua':if(news('rua'))talkTo('rua');else innBoard('Quầy Cụ Rùa',CampUI.stall);break;
    case 'dau':openModePicker();paused=true;dismiss=()=>{hide();paused=false;lastTime=performance.now()};$('back').hidden=false;break;
    case 'trong':arena.jolt.trong=.5;sound('trong');break;
    case 'ca':arena.jolt.ca=.2;sound('ca');innSay('ca','Ba con cùng nổi lên, há miệng chờ.',[spot.x,spot.y-60],3);break;
    case 'lan':arena.jolt.lan=4;sound('trong');setTimeout(()=>sound('trong'),420);setTimeout(()=>sound('trong'),840);break;
    case 'ban':{
      const id=spot.hero,at=[Camp.JOBS[id].x,Camp.JOBS[id].y],R=Quests.RANKS[jobNow()?.rank];
      if(spot.crew){innSay(id,Camp.STAY[innTurn++%Camp.STAY.length],Camp.PADS[crew.find(q=>q.id===id).pad],3);crewHome(id);break}
      if(!spot.ask){talkTo(id,at);break}
      crewAsk(id);const short=R.need-1-crewIn().length;
      innSay(id,Camp.JOIN[id]+(short>0?' Còn thiếu '+short+' người.':''),at,5);break;
    }
  }
}
// Every frame in the inn: what is in reach, who is still talking, the button for a thumb.
function innStep(now){
  crewStep(now);
  const v=state.tale,p=state.players[0];
  if(v&&!engine.tale.main&&!v.held){engine.tale=null;delete state.tale;journey.guild.don='';huntSave();greet()}   // the newcomers have been welcomed: an inn like any other
  const list=state.tale?state.tale.held?[]:state.tale.spots:Camp.spots(journey,arena.inn.hero,crew);
  innSpot=p.alive&&!innPick?Camp.near(list,p.x,p.y):null;
  if(innTalk&&now>innTalk.until)innTalk=null;
  if(innTalk){const q=crew.find(o=>o.id===innTalk.who);if(q)innTalk.at=[q.x,q.y]}   // words go along with whoever says them
  Object.assign(arena.inn,{j:journey,crew,spot:innSpot,talk:innTalk,touch:touch.matches});
  const btn=$('use-btn'), act=innSpot?innSpot.act+(innSpot.hero?' '+starterById(innSpot.hero).name:''):'';
  btn.hidden=!innSpot;
  HudArt.show(btn.querySelector('canvas'),'hand');
  if(act)put('use-label',act);
}
$('use-btn').onclick=()=>{unlock();useSpot();$('use-btn').blur()};
$('inn').onclick=()=>journey.guild.mo?startInn():openOpening();
$('story').onclick=()=>openOpening();
// Từ đầu: this browser forgets everything one has played, as if nobody had ever been here. Settings stay (sound, music, buttons), and so does
// an account. Done in memory as well as in the storage, which may be blocked, so that no reload is needed.
function startOver(){
  for(const key of ['hanhtrinh','san','guest-hero','bot-memory'])remove(key);
  journey=Journey.load(null);journey.quest='';journey.guild=guildOf();journey.hunts={};
  guestHero='';innHello='';crew=[];lastCrew=[];lastSlip=null;TaleUI.log=[];Camp.decor=journey.decor;Engine.resetBotMemory();
}
$('start-over').onclick=()=>{
  const G=journey.guild,jobs=Object.values(G.count).reduce((a,n)=>a+n,0),half=Object.values(G.saga).filter(q=>q.part||q.bag?.x).length;
  const got=[G.ten&&'tên “'+G.ten+'”',jobs&&jobs+' việc đã làm xong',half&&half+' truyện đang kể dở',journey.dong&&journey.dong+' Đồng Cổ',journey.folk.length&&journey.folk.length+' người đã về Hội'].filter(Boolean);
  panel('Chơi lại từ đầu?','<p>Game sẽ quên hết những gì bạn đã chơi trên máy này, giống như mới vào lần đầu: truyện mở đầu, các nhiệm vụ, Đồng Cổ, người và thú trong Hội.</p>'+
    (got.length?'<p class="note"><b>Đang có:</b> '+plainText(got.join(', '))+'.</p>':'')+'<p>Xoá rồi thì không lấy lại được. Âm thanh, nhạc và cỡ nút vẫn giữ nguyên.</p>'+
    '<div class="pause-row"><button type="button" id="over-no">Thôi, giữ nguyên</button><button type="button" class="boss-btn" id="over-yes">Xoá hết, chơi lại từ đầu</button></div>');
  $('over-no').onclick=hide;$('over-no').focus();
  $('over-yes').onclick=()=>{startOver();hide();notice('Đã xoá hết. Giờ game giống như bạn mới vào lần đầu.')};
};
// The run is over (or left halfway): write it down once and give back the receipt.
function bankRun(inner=false){
  if(state?.tale&&!inner)return bankTrip();
  if(!state?.dg||!finished&&!state.dg.cleared)return null;   // left before the first room: not a run
  const run=Journey.read(state,me,journey.meal), beaten=Object.keys(journey.met).filter(k=>journey.met[k].won);
  const receipt=Journey.record(journey,run);
  if(!receipt)return null;
  saveJourney();
  receipt.fresh=run.deeds.map(d=>d[0]).filter(k=>!beaten.includes(k));receipt.won=run.won;receipt.cleared=run.cleared;
  return receipt;
}

function startOfflineMode(modeId){
  const cfg=GAME_MODES[modeId]||GAME_MODES.royale;
  const st=activeStarter();
  if(modeId==='explore'){openDungeon();return}
  if(modeId==='brawl'){
    const roster=[{name:activeName(),bot:false,color:st.colorIndex,tankId:st.id}];
    roster.push(...brawlBots([st.id],7-roster.length));
    begin('solo',roster,0,{...cfg.opts});
    return;
  }
  if(modeId==='team'){
    const roster=[{name:activeName(),bot:false,color:st.colorIndex,tankId:st.id,team:'A'}];
    roster.push(...teamBots(roster));
    begin('solo',roster,0,{...cfg.opts});
    return;
  }
  if(modeId==='quick'){
    const roster=[
      {name:activeName(),bot:false,color:st.colorIndex,tankId:st.id},
      ...BOT_SQUAD.slice(0,3).map(b=>({...b,bot:true}))
    ];
    begin('solo',roster,0,{...cfg.opts});
    return;
  }
  // Chạy Bo: you + 19 bots, who come into the waiting yard one by one.
  const roster=[{name:activeName(),bot:false,color:st.colorIndex,tankId:st.id}];
  roster.push(...royaleBots(roster));
  begin('solo',roster,0,{...cfg.opts});
}

function startHeroTest(heroId='hunter'){
  const st=starterById(heroId);
  const roster=[
    {name:st.name,bot:false,color:st.colorIndex,tankId:st.id,team:'hero'},
    {name:'Bia Tập Đứng',bot:true,color:1,tankId:'red',team:'dummy'},
    {name:'Bia Tập Di Chuyển',bot:true,color:0,tankId:'green',team:'dummy'}
  ];
  begin('solo',roster,0,{...GAME_MODES.test.opts});
}

function openHeroTestPicker(){
  // Put the newest hero first so it is one click away.
  const ordered=[...STARTERS.filter(s=>s.isNew),...STARTERS.filter(s=>!s.isNew)];
  const cards=ordered.map(st=>
    '<button type="button" class="tank-card'+(st===ordered[0]?' selected':'')+'" data-test-hero="'+st.id+'" style="--accent:'+st.accent+'">'+
      (st.isNew?'<span class="hero-new-badge">'+(st.preview?'XEM TRƯỚC':'MỚI')+'</span>':'')+
      '<canvas class="tank-preview" width="128" height="128" data-tank="'+st.id+'"></canvas>'+
      '<span class="tank-name">'+st.name+'</span>'+
      '<div class="tank-skill-slot active-skill"><strong>'+st.skillTitle+'</strong><span>'+st.skillDesc+'</span></div>'+
      '<span class="mode-cta" style="margin-top:4px;color:'+st.accent+'">Test ngay →</span>'+
    '</button>'
  ).join('');
  panel('Test Nhân Vật',
    '<p>Chọn nhân vật để vào <b>Sân Tập Tự Do</b> (hồi chiêu như trận thật, có nút bật <b>∞ Hồi chiêu</b>, <b>tua chậm 0.5x–0.1x</b> soi hiệu ứng và đổi tướng ngay trong sân):</p>'+
    '<div class="tank-grid">'+cards+'</div>'+
    '<button type="button" id="jump-boss-test" class="boss-test-btn" style="margin-top:4px">Sang Phòng Test 6 Quái Trùm →</button>',hide,true);
  animateModalTanks('.tank-preview');
  for(const btn of modal.querySelectorAll('[data-test-hero]')){
    btn.onclick=()=>startHeroTest(btn.dataset.testHero);
  }
  if($('jump-boss-test'))$('jump-boss-test').onclick=openBossTestPicker;
}
$('test-hero').onclick=openHeroTestPicker;

// ---- Test Quái Trùm: jump straight into any boss room to inspect Soul Knight scale, movement & every skill! ----
const BOSS_TEST_LIST=[
  {id:'vua',floor:0,accent:'#7fc75c',moves:[
    {id:'nhay',label:'Nhảy Đè'},{id:'phun',label:'Phun Nhớt'},{id:'hut',label:'Há Miệng Hút'},{id:'xoay',label:'Xoay Đạn'},{id:'goi',label:'Gọi Slime'}
  ]},
  {id:'lo',floor:0,accent:'#ff8a3a',moves:[
    {id:'bua',label:'Đập Búa Nứt'},{id:'nem',label:'Ném Than'},{id:'lao',label:'Húc Lò'},{id:'quat',label:'Quạt Đỏ Rực'},{id:'blow',label:'Nổ Lò'}
  ]},
  {id:'cua',floor:1,accent:'#52c2e2',moves:[
    {id:'xong',label:'Húc Tường'},{id:'kep',label:'Kẹp Càng'},{id:'mua',label:'Mưa Pha Lê'},{id:'bong',label:'Bong Bóng'}
  ]},
  {id:'nhenchua',floor:1,accent:'#e25d7d',moves:[
    {id:'dam',label:'Đâm Tơ'},{id:'luoi',label:'Giăng Lưới'},{id:'vo',label:'Vồ Đập'},{id:'treo',label:'Treo Trần'},{id:'goi',label:'Gọi Nhện'}
  ]},
  {id:'tuongquan',floor:2,accent:'#f7c95c',moves:[
    {id:'dam',label:'Đâm Lướt'},{id:'thu',label:'Thủ Thế'},{id:'mua',label:'Mưa Giáo'},{id:'quat',label:'Quạt Xương'},{id:'xoay',label:'Xoay Đao'}
  ]},
  {id:'nghe',floor:2,accent:'#6cbf98',moves:[
    {id:'vo',label:'Vồ Đập'},{id:'gam',label:'Gầm Sóng'},{id:'lan',label:'Lăn Bóng'},{id:'hoada',label:'Hóa Đá'}
  ]}
];
let bossGodMode=true;

function startBossTest(bossKind='vua'){
  const st=activeStarter();
  const roster=[{name:st.name,bot:false,color:st.colorIndex,tankId:st.id,team:'hero'}];
  bossGodMode=true;
  begin('solo',roster,0,{
    ...GAME_MODES.explore.opts,
    bossTest:bossKind,
    trip:{bosses:[bossKind,bossKind,bossKind],events:[],lost:[]}
  });
}

function drawBossThumb(cv,kind){
  const ctx=cv.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  ctx.clearRect(0,0,cv.width,cv.height);
  const all=window.SpriteSheets?.manifest?.characters?.quai;
  const key=all&&['trum','trumhai'].find(k=>all[k]?.rowOrder.includes(kind));
  const info=key&&all[key];
  if(!info||!SpriteSheets.ready(info.file))return;
  const img=SpriteSheets.images[info.file],row=info.rowOrder.indexOf(kind);
  const scale=Math.min((cv.width-8)/info.cellW,(cv.height-4)/info.cellH)*1.18;
  const dw=Math.round(info.cellW*scale),dh=Math.round(info.cellH*scale);
  ctx.drawImage(img,0,row*info.cellH,info.cellW,info.cellH,Math.round((cv.width-dw)/2),Math.round(cv.height-dh+2),dw,dh);
}

function openBossTestPicker(){
  const cards=BOSS_TEST_LIST.map(b=>{
    const def=Dungeon.MOBS[b.id];
    const moveText=b.moves.map(m=>m.label).join(' · ');
    return '<button type="button" class="boss-pick-card" data-boss-pick="'+b.id+'" style="--accent:'+b.accent+'">'+
      '<canvas class="boss-pick-canvas" width="128" height="104" data-boss-thumb="'+b.id+'"></canvas>'+
      '<strong>'+def.name+' <small style="color:#d8d2ed">(Tầng '+(b.floor+1)+')</small></strong>'+
      '<small>'+def.title+'</small>'+
      '<span class="boss-pick-moves">'+moveText+'</span>'+
      '<span class="mode-cta" style="color:'+b.accent+'">Vào xem di chuyển &amp; skill →</span>'+
    '</button>';
  }).join('');
  panel('Test 6 Quái Trùm Hầm Ngục',
    '<p>Chọn trùm để vào thẳng <b>Phòng Trùm</b> (kích thước lớn, có nút bấm <b>kích hoạt từng skill</b>, <b>Vỡ Thế</b>, <b>Đổi Pha</b>, <b>Bất tử</b> và <b>tua chậm</b>):</p>'+
    heroBar()+
    '<div class="boss-pick-grid">'+cards+'</div>',hide,true);
  wireHeroBar();
  for(const cv of modal.querySelectorAll('[data-boss-thumb]'))drawBossThumb(cv,cv.dataset.bossThumb);
  for(const btn of modal.querySelectorAll('[data-boss-pick]')){
    btn.onclick=()=>startBossTest(btn.dataset.bossPick);
  }
}
if($('test-boss'))$('test-boss').onclick=openBossTestPicker;

// A row of all the heroes anyone can pick, to change hero right before playing.
function heroBar(){
  const cur=activeStarter();
  return '<div class="hero-pick"><div class="hero-bar" role="group" aria-label="Chọn nhân vật">'+PLAYABLE.map(st=>
    '<button type="button" class="hero-chip'+(st===cur?' selected':'')+'" data-hero="'+st.id+'" aria-pressed="'+(st===cur)+'" style="--accent:'+st.accent+'">'+
      '<canvas class="chip-preview" width="128" height="128" data-tank="'+st.id+'" aria-hidden="true"></canvas><span>'+st.name+'</span></button>'
  ).join('')+'</div><p class="hero-line note"></p></div>';
}
function wireHeroBar(onPick){
  const say=()=>{const st=activeStarter();modal.querySelector('.hero-line').innerHTML='<b style="color:'+st.accent+'">'+st.name+'</b> · '+st.skillTitle};
  say();
  animateModalTanks('.chip-preview');
  for(const chip of modal.querySelectorAll('.hero-chip')){
    chip.onclick=()=>{
      chooseHero(chip.dataset.hero);
      for(const c of modal.querySelectorAll('.hero-chip')){
        c.classList.toggle('selected',c===chip);
        c.setAttribute('aria-pressed',c===chip);
      }
      say();
      sound('pickup');
      onPick?.(chip.dataset.hero);
    };
  }
}

function openModePicker(){
  const cards=MODE_LIST.map(m=>
    '<button type="button" class="mode-card" data-mode="'+m.id+'" style="border-top:4px solid '+m.accent+'">'+
      '<span class="mode-badge" style="color:'+m.accent+'">'+m.badge+'</span>'+
      '<strong style="color:'+m.accent+'">'+m.name+'</strong>'+
      '<p>'+m.desc+'</p>'+
      '<span class="mode-cta">Chơi ngay →</span>'+
    '</button>'
  ).join('');
  const inInn=playing&&mapOpts.mode==='camp';   // there you already are somebody
  panel('Chọn Chế Độ Chơi',
    (inInn?'<p>Bạn đang là <b>'+activeStarter().name+'</b>. Chọn 1 chế độ để đấu ngay cùng máy:</p>':'<p>Chọn nhân vật, rồi chọn 1 chế độ để đấu ngay cùng máy:</p>'+heroBar())+
    '<div class="mode-grid">'+cards+'</div>',hide,true);
  if(!inInn)wireHeroBar();
  for(const btn of modal.querySelectorAll('.mode-card')){
    btn.onclick=()=>startOfflineMode(btn.dataset.mode);
  }
}
$('offline').onclick=openModePicker;

// Multiplayer & Room flow (up to 12 players per room, host selects mode live!)
let net,roomCode,mode,me,engine,state,arena,playing=false,paused=false,finished=false,mapOpts=GAME_MODES.royale.opts;
let lastGround='';
let previous,frame,lastFrame=0,lastSend=0,remoteInputs=[],inputAt=[],lastInput,clockKey='';
const keys=new Set();
let moveA,touchAim,screenCursor,stickId,fireId,fireOrigin,trigger=false,tap=false,skillTap=false,reloadTap=false,manualRed=false;
// Lao Thủ's dive from the Q button: dragging it picks direction and distance (skillAimA, skillReach).
let skillOrigin,skillDrag,skillAimA,skillReach;
// Hold-to-aim Q: holding Q (or the skill button) shows where the skill will go; letting go casts
// it, right click or dropping the finger on the cancel chip calls it off.
let skillHold=null,skillCastKey=false;
// Touch (class pad on the match): the stick sits where the thumb landed (stickAt), the big button
// aims by itself (lockOn: who at, looked up at lockT) until it is dragged; aimUntil keeps a dragged
// aim for the shot that leaves on release; useHeld: the press began on something to use.
let padOn=false,stickAt=null,lockOn=-1,lockT=0,aimUntil=0,useHeld=false,steered=false,startedAt=0;
const PAD={size:1,left:false,auto:true,buzz:true,float:true};
try{Object.assign(PAD,JSON.parse(read('nut')||'{}'))}catch{}
let historyInputs=[],seq=0,predicted=null,remoteTaps=[],remoteSkillTaps=[],remoteSkillA=[],remoteReloadTaps=[],ack=[],errorX=0,errorY=0;

function release(){
  keys.clear();moveA=touchAim=screenCursor=stickId=fireId=fireOrigin=undefined;trigger=tap=skillTap=reloadTap=false;
  skillOrigin=skillDrag=skillAimA=skillReach=undefined;
  skillHold=null;skillCastKey=false;$('skill-cancel').hidden=true;
  if(arena)arena.skillAim=null;
  stickAt=null;lockOn=-1;aimUntil=0;useHeld=steered=false;
  $('stick').firstElementChild.style.transform=$('stick').style.transform='';$('stick').classList.remove('held');
  $('fire').classList.remove('aiming','held');$('skill-btn').classList.remove('held');
}
function quit(){
  net?.close();net=null;playing=false;paused=false;
  cancelAnimationFrame(frame);release();hide();endPick();
  $('home').hidden=false;$('battle').hidden=true;$('battle').classList.remove('mapped');padOn=false;
  state=engine=previous=arena=null;
}
// The room knows what you ate, which animal comes along and, for the host, how deep you have been.
function openNet(){const n=new Net(onNetwork,12);n.kit={meal:journey.meal,pet:journey.pet,tier:journey.lvl};return n}
function openCreateRoom(){
  const st=activeStarter();
  net=openNet();
  roomCode=net.host(activeName(),st.id);
  lobby(true);
}
$('create').onclick=()=>requireAuthFor(openCreateRoom);
// Ghép trận (Đấu Đội): a room of your own in Đấu Đội that starts looking for a match once online
// (friends can still join it first by code, then the host looks again for the whole party).
// Ghép Chạy Bo: the same, in Chạy Bo: it goes into a match still in its waiting yard, or opens one.
let autoSearch=false;
function quickMatch(gameMode='team'){
  openCreateRoom();
  net.setMode(gameMode);
  renderLobbyMode(gameMode);
  autoSearch=true;
}
function matchPicker(){
  panel('Ghép trận',
    '<p>Tự tìm người chơi khác trên mạng.</p>'+
    heroBar()+
    '<button class="yellow" id="mm-royale">Chạy Bo · 20 người</button>'+
    '<p class="note">Vào sảnh chờ của một trận đang gom người, hoặc mở sảnh mới. Chỗ trống do bot giữ tới khi có người vào. Máy bay cất cánh sau 40 giây.</p>'+
    '<button id="mm-team">Đấu Đội · 4 đấu 4</button>'+
    '<p class="note">Tìm một đội khác. Chỗ trống trong mỗi đội là bot.</p>');
  wireHeroBar();
  $('mm-royale').onclick=()=>quickMatch('royale');
  $('mm-team').onclick=()=>quickMatch('team');
}
if($('quick-match'))$('quick-match').onclick=()=>requireAuthFor(matchPicker);

function renderLobbyMode(gameMode){
  const cfg=GAME_MODES[gameMode]||GAME_MODES.royale;
  for(const tab of modal.querySelectorAll('.mode-tab')){
    tab.classList.toggle('active',tab.dataset.mode===cfg.id);
  }
  const sum=$('lobby-mode-info');
  if(sum)sum.innerHTML='<b>'+cfg.name+'</b> · '+cfg.badge;
}

function lobby(host){
  const tabs=host
    ?'<div class="mode-tabs">'+MODE_LIST.map(m=>'<button type="button" class="mode-tab'+(m.id===(net?.gameMode||'royale')?' active':'')+'" data-mode="'+m.id+'">'+m.shortName+'</button>').join('')+'</div>'
    :'';
  panel('Phòng đấu',
    '<button id="invite" class="small" title="Sao chép mã phòng">'+roomCode+'<svg><use href="#copy"/></svg></button>'+
    '<p id="status" class="note">'+(host?'Đang kết nối Internet…':'Đã vào phòng')+'</p>'+
    heroBar()+
    tabs+
    '<div id="lobby-mode-info" class="mode-summary"></div>'+
    '<div id="job-box" class="job-box" hidden></div>'+
    '<div id="list" class="many"></div>'+
    '<div id="team-actions" class="team-actions" hidden></div>'+
    (location.protocol.startsWith('http')?'<button id="link">Sao chép liên kết mời</button>':'')+
    (host?'<button id="start" class="yellow" disabled>Chờ người chơi (2–12)</button>'+
      '<button id="find-match" class="match-btn" hidden>Ghép trận</button>'+
      '<button id="switch-join" class="small">Vào phòng bằng mã</button>':'<p id="guest-wait">Đợi chủ phòng chọn chế độ và bắt đầu…</p>'),quit,true);
  renderLobbyMode(net?.gameMode||'royale');
  wireHeroBar(id=>net?.chooseHero(id));
  if(host){
    for(const tab of modal.querySelectorAll('.mode-tab')){
      tab.onclick=()=>{
        if(net&&tab.dataset.mode==='explore')net.quest=roomQuest();
        if(net?.setMode(tab.dataset.mode)===false){
          if(tab.dataset.mode==='team'&&net.count>8)notice('Đấu Đội tối đa 8 người (4 đấu 4).');
          if(tab.dataset.mode==='explore'&&net.count>Quests.PARTY)notice('Một chuyến của Hội tối đa '+Quests.PARTY+' người.');
          return;
        }
        renderLobbyMode(tab.dataset.mode);
      };
    }
    $('start').onclick=()=>{
      const cfg=GAME_MODES[net?.gameMode||'royale']||GAME_MODES.royale;
      net.part=cfg.id==='explore'&&net.quest?sagaOf(net.quest).part:0;   // a story goes on where the host left it
      net.start(cfg.opts.target||1);
    };
    $('find-match').onclick=()=>{
      if(!net)return;
      if(net.search)net.cancelSearch();
      else if(!net.online)setStatus('Chưa kết nối Internet, chưa ghép trận được.');
      else net.findMatch();
    };
    $('switch-join').onclick=()=>{quit();join('')};
    setTimeout(()=>{if(net?.isHost&&!net.online&&$('status'))online(false)},9000);
  }
  $('invite').onclick=()=>copy(roomCode);
  if($('link'))$('link').onclick=()=>copy(location.origin+location.pathname+'#'+roomCode);
}
// The trip is over and the host opened the room again: the lobby, over the front page.
function toRoom(){
  cancelAnimationFrame(frame);release();hide();playing=finished=false;
  $('home').hidden=false;$('battle').hidden=true;$('battle').classList.remove('mapped');padOn=false;
  state=engine=previous=arena=null;
  lobby(net?.isHost);
  if(net?.isHost)online(net.online);
}
// Hội Thợ Săn in a room: the job of the whole party (the host may change it) and who the machine plays.
let choosingJob=false;
const roomQuest=()=>net?.quest||journey.quest||CampUI.jobsOf(journey)[0];
function renderJob(data){
  const box=$('job-box');if(!box)return;
  const on=data.gameMode==='explore'&&!!data.quest;box.hidden=!on;if(!on){box.innerHTML='';return}
  const host=!!net?.isHost;
  box.innerHTML=CampUI.roomJob(journey,data.quest,host,host&&choosingJob,data.names.length)+(host&&!choosingJob&&Quests.get(data.quest)?.kind==='dungeon'?CampUI.levels(journey):'');CampUI.faces(box);
  if(!host)return;
  for(const b of box.querySelectorAll('[data-do="bac"]'))b.onclick=()=>{journey.lvl=Math.min(+b.dataset.id,journey.tier);if(net)net.kit.tier=journey.lvl;saveJourney();sound('pickup');renderRoster(data)};
  $('room-job').onclick=()=>{choosingJob=!choosingJob;sound('click');renderJob(data)};
  for(const b of box.querySelectorAll('[data-job]'))b.onclick=()=>{choosingJob=false;sound('the');net?.setQuest(b.dataset.job)||renderJob(data)};
}
// From the gate: a room for this job, with whoever you have already asked along.
function inviteTrip(){
  const mates=jobNow()?.pair?[]:crewIn();
  requireAuthFor(()=>{quit();openCreateRoom();Object.assign(net,{mates,extra:mates.length,quest:journey.quest});net.setMode('explore')});
}
function setStatus(text){if($('status'))$('status').textContent=text}

// Room list: everyone in join order, or in Đấu Đội two team columns (empty places go to bots).
let searchSince=0,searchTick=0;
function slotRow(data,i){
  const row=document.createElement('div');row.className='slot';
  const tid=data.tanks?.[i]||(i===data.me?activeStarter().id:['red','green'][i%2]);
  const ci=colorOfTankId(tid,i);
  row.innerHTML=tankDot(ci)+'<strong></strong><small></small>';
  row.querySelector('strong').textContent=data.names[i];
  row.style.color=paints[ci][0];
  const short=data.gameMode==='team'||matchMedia('(max-width:640px)').matches;  // narrow columns: short tags
  const kit=data.gameMode==='explore'?data.kits?.[i]:null;
  row.querySelector('small').textContent=[!i?(short?'Chủ':'Chủ phòng'):'',i===data.me?'Bạn':'',kit&&kit.meal!=='khong'?DungeonPrep.MEALS[kit.meal].name:'',kit?.pet?Journey.PETS[kit.pet].name:''].filter(Boolean).join(' · ');
  if(i===data.me)row.classList.add('me');
  return row;
}
function renderRoster(data){
  const team=data.gameMode==='team', list=$('list');
  list.innerHTML='';
  list.className=team?'team-cols':'many';
  if(team){
    for(const t of ['A','B']){
      const col=document.createElement('div');
      col.className='team-col';col.style.setProperty('--team',TEAM_COLORS[t]);
      const members=data.names.map((_,i)=>i).filter(i=>(data.teams?.[i]||'A')===t);
      col.innerHTML='<h4>Đội '+(t==='A'?'Xanh':'Đỏ')+'<small>'+members.length+'/'+TEAM_SIZE+'</small></h4>';
      members.forEach(i=>col.append(slotRow(data,i)));
      for(let k=members.length;k<TEAM_SIZE;k++){
        const r=document.createElement('div');r.className='slot bot-slot';r.textContent='Bot';col.append(r);
      }
      list.append(col);
    }
  }else{
    const trip=data.gameMode==='explore',two=trip&&!!Quests.get(data.quest)?.pair,cap=two?2:trip?Quests.PARTY:12, slots=trip?Math.min(cap,Math.max(4,data.names.length+(data.crew?.length||0)+1)):Math.max(6,Math.min(cap,data.names.length+2));
    for(let i=0;i<slots;i++){
      if(i<data.names.length){list.append(slotRow(data,i));continue}
      const row=document.createElement('div'),mate=data.quest&&data.crew?.[i-data.names.length],n=data.crew?.length||0;row.className='slot';
      if(mate){
        // A hunter of the guild, played by the machine until a friend takes the place.
        const m=starterById(mate),must=Quests.needOf(data.quest)>data.names.length+n-1;
        row.classList.add('hunter');row.style.color=paints[m.colorIndex][0];
        row.innerHTML=tankDot(m.colorIndex)+'<strong>'+(two?CampUI.SIBS[mate].name:m.name)+'</strong><small>máy chơi'+(must?' · việc này cần':'')+'</small>'+(net?.isHost&&!must&&i===data.names.length+n-1?'<button type="button" class="tiny" data-crew="'+(n-1)+'">Thôi</button>':'');
      }else{
        row.innerHTML='<strong>Trống ('+(i+1)+'/'+cap+')</strong>'+(data.quest&&!two&&net?.isHost&&i===data.names.length+n?'<button type="button" class="tiny" data-crew="'+(n+1)+'">Rủ thợ săn máy</button>':'');
      }
      for(const b of row.querySelectorAll('[data-crew]'))b.onclick=()=>net?.setCrew(Number(b.dataset.crew));
      list.append(row);
    }
  }
  // Switch team (Đấu Đội, not while looking for a match).
  const actions=$('team-actions');
  if(actions){
    const mine=data.teams?.[data.me]||'A', other=mine==='A'?'B':'A';
    const full=data.names.filter((_,i)=>(data.teams?.[i]||'A')===other).length>=TEAM_SIZE;
    actions.hidden=!team||!!data.search;
    actions.innerHTML='<button type="button" id="swap-team" class="small"'+(full?' disabled':'')+' style="--team:'+TEAM_COLORS[other]+'">'+
      (full?'Đội '+(other==='A'?'Xanh':'Đỏ')+' đã đủ 4':'Sang Đội '+(other==='A'?'Xanh':'Đỏ'))+'</button>';
    $('swap-team').onclick=()=>net?.chooseTeam(other);
  }
  if($('start')){
    const n=data.names.length, royale=data.gameMode==='royale', dungeon=data.gameMode==='explore';
    $('start').disabled=team||royale||dungeon?!!data.search:n<2;
    $('start').textContent=team?(n>=8?'Bắt đầu · 4 đấu 4':'Bắt đầu · '+n+' người + '+(8-n)+' bot'):
      royale?'Bắt đầu · '+n+' người + '+(ROYALE_SIZE-n)+' bot':
      data.quest?'Qua cổng · '+n+' người'+(data.crew?.length?' + '+data.crew.length+' máy':'')+(journey.lvl&&Quests.get(data.quest)?.kind==='dungeon'?' · Bậc '+journey.lvl:''):
      dungeon?(n>1?'Xuống hầm · '+n+' người':'Xuống hầm · bạn + 2 đồng đội máy')+(data.tier?' · Bậc '+data.tier:''):
      n<2?'Chờ người chơi (2–12)':'Bắt đầu · '+n+'/12';
  }
  for(const tab of modal.querySelectorAll('.mode-tab'))tab.disabled=!!data.search||(tab.dataset.mode==='team'&&data.names.length>8)||(tab.dataset.mode==='explore'&&data.names.length>Quests.PARTY);
  if($('guest-wait'))$('guest-wait').textContent=data.search?'Chủ phòng đang tìm đội đối thủ…':data.quest?'Đợi chủ phòng mở cổng…':'Đợi chủ phòng chọn chế độ và bắt đầu…';
  renderJob(data);
  searchUi(data);
}
// Matchmaking progress in the room: status line, the Ghép trận / Huỷ button, and after 30 s
// without a match an offer to play the bots instead.
function searchUi(data){
  const team=data.gameMode==='team', royale=data.gameMode==='royale', state=data.search||'';
  if(state&&!searchSince)searchSince=performance.now();
  if(!state)searchSince=0;
  clearTimeout(searchTick);
  const btn=$('find-match');
  if(btn){
    btn.hidden=!team&&!royale;
    btn.disabled=!state&&team&&data.names.length>TEAM_SIZE;
    btn.textContent=state==='found'?'Đã tìm thấy trận!':state?'Huỷ tìm trận':royale?'Ghép trận (vào sảnh chờ chung)':
      data.names.length>TEAM_SIZE?'Ghép trận: tối đa 4 người':'Ghép trận (tìm đội khác)';
    if(state==='found')btn.disabled=true;
  }
  if(!state||!$('status'))return;
  const secs=Math.floor((performance.now()-searchSince)/1000);
  const clock=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0');
  setStatus(state==='found'?'Đã tìm thấy trận! Đang vào trận…':state==='waiting'?'Đang chờ đội khác ghép vào… '+clock:
    royale?'Đang tìm sảnh chờ còn chỗ… '+clock:'Đang tìm đội đối thủ… '+clock);
  if(net?.isHost&&team&&state!=='found'&&secs>=30&&$('start')){
    $('start').disabled=false;
    $('start').textContent='Chưa có đội · Đánh với bot';
    $('start').onclick=()=>{net.cancelSearch();net.start(GAME_MODES.team.opts.target)};
  }
  if(state!=='found')searchTick=setTimeout(()=>{if(net&&$('status')&&lastRoster)searchUi(lastRoster)},1000);
}
let lastRoster=null;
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
  if($('status')&&net?.isHost&&!net.search)$('status').textContent=ok?(net.gameMode==='team'?'Đã kết nối · Mời bạn vào đội hoặc bấm Ghép trận':
    net.gameMode==='royale'?'Đã kết nối · Mời bạn bè bằng mã, hoặc bấm Ghép trận để vào sảnh chung':net.gameMode==='explore'?'Đã kết nối · Gửi mã cho tối đa 3 bạn bè':'Đã kết nối · Gửi mã cho tối đa 11 bạn bè'):'Chưa kết nối Internet · Đang thử lại…';
  if(ok&&autoSearch&&net?.isHost){autoSearch=false;net.findMatch()}
}
// Matchmaking found a match: leave this room and join the other party's as team B.
function moveRoom(data){
  const st=activeStarter();
  net?.close();
  roomCode=data.code;lastRoster=null;
  panel('Đã tìm thấy trận!','<p>Đang vào phòng của đội đối thủ…</p><button id="abort">Hủy</button>',quit);
  $('abort').onclick=quit;
  net=openNet();
  net.join(roomCode,activeName(),st.id,{team:'B',ticket:data.ticket});
}
function join(code=''){
  panel('Vào phòng',
    '<form id="join-form">'+
      '<div class="form-field"><label class="field-label" for="code">Nhập mã phòng 6 ký tự</label>'+
        '<input id="code" required maxlength="6" minlength="6" placeholder="MÃ PHÒNG" aria-label="Mã phòng" spellcheck="false" autocapitalize="characters" autocomplete="off"></div>'+
      heroBar()+
      '<button class="yellow">Vào phòng</button>'+
    '</form>');
  wireHeroBar();
  const box=$('code');
  box.value=code;
  box.oninput=()=>{box.value=box.value.toUpperCase().replace(/[^A-Z0-9]/g,'')};
  if(!code)box.focus();
  $('join-form').onsubmit=e=>{
    e.preventDefault();
    roomCode=box.value.trim().toUpperCase();
    panel('Đang kết nối','<p>Đang tìm phòng '+roomCode.replace(/[^A-Z0-9]/g,'')+'…</p><button id="abort">Hủy</button>',quit);
    $('abort').onclick=quit;
    const st=activeStarter();
    net=openNet();
    net.join(roomCode,activeName(),st.id);
  };
}
function invite(){
  const code=location.hash.slice(1).toUpperCase();
  if(/^[A-Z0-9]{6}$/.test(code)&&!playing){
    try{history.replaceState(null,'',location.pathname)}catch{}
    quit();
    requireAuthFor(()=>join(code));
  }
}
window.addEventListener('hashchange',invite);
invite();

function colorOfTankId(id,fallbackIdx){
  return id==='red'?1:id==='green'?0:id==='hunter'?3:id==='engineer'||id==='blade'?2:id==='puppeteer'?1:id==='knight'?0:id==='chakram'?2:(fallbackIdx%4);
}
function onNetwork(event,data){
  switch(event){
    case 'online': online(data);break;
    case 'roster':{
      if(playing&&!finished)break;
      if(data.open&&playing)toRoom();   // the trip is over and the host opened the room again
      if(!$('invite'))lobby(net?.isHost);
      lastRoster=data;
      renderLobbyMode(data.gameMode||'royale');
      renderRoster(data);
      break;
    }
    case 'search':
      if(data.state==='failed'){setStatus('Không tìm được trận. Kiểm tra mạng rồi bấm Ghép trận lại.');searchSince=0}
      else if(data.state==='idle'&&net)online(net.online);
      break;
    case 'move':moveRoom(data);break;
    case 'ready':
      // Both parties are in this room (or the wait ran out): start, bots fill the empty places.
      if(net?.isHost)net.start(GAME_MODES.team.opts.target);
      break;
    case 'start':{
      const cfg=GAME_MODES[data.gameMode||'royale']||GAME_MODES.royale;
      const isExplore=cfg.id==='explore', job=isExplore?Quests.get(data.quest):null;
      const opts={...cfg.opts};
      if(cfg.id==='quick'&&data.names.length>4){opts.cols=21;opts.rows=13;opts.maxItems=3}
      const isTeam=cfg.id==='team';
      const roster=data.names.map((n,i)=>{
        const tid=data.tanks?.[i]||(i===data.me?activeStarter().id:['red','green'][i%2]);
        return {name:n,bot:false,color:colorOfTankId(tid,i),tankId:tid,team:isExplore?'hero':isTeam?(data.teams?.[i]||'A'):'',...(isExplore?data.kits?.[i]:null)};
      });
      if(isExplore&&net?.isHost)opts.trip=job?tripOf(job):Journey.trip(journey);   // the host's journey sets the level, who sits in the cage
      if(isTeam)roster.push(...teamBots(roster,data.match||1));
      if(job){
        // A trip of the guild: people first, then the hunters the machine plays (network.js: crewNow).
        const bots=(data.crew||[]).map(id=>{const m=starterById(id);return {name:Quests.get(data.quest)?.pair?CampUI.SIBS[id].name:m.name,bot:true,color:m.colorIndex,tankId:id,team:'hero'}});
        openTrip('online',job,data.part||0,[...roster,...bots],data.me,data.match||1,opts);
        break;
      }
      if(isExplore&&roster.length===1)roster.push(...dungeonMates(roster,2,data.match||1));
      if(cfg.id==='brawl'){
        roster.push(...brawlBots(roster.map(r=>r.tankId),7-roster.length));
        if(roster.length>7){opts.cols=29;opts.rows=17}
      }
      // Chạy Bo online: a longer wait, so others can still come in; bots hold the empty places.
      if(cfg.id==='royale'){roster.push(...royaleBots(roster,data.match||1));opts.lobby=ONLINE_LOBBY}
      begin('online',roster,data.me,opts);
      break;
    }
    case 'seat':{
      // Chạy Bo: someone came in during the waiting yard and takes bot `index`'s place.
      if(!engine||!playing||finished||mapOpts.mode!=='royale')return false;
      const ok=engine.seat(data.index,{name:data.name,tankId:data.tankId,color:colorOfTankId(data.tankId,data.index)});
      if(ok){delete remoteInputs[data.index];remoteTaps[data.index]=remoteSkillTaps[data.index]=remoteReloadTaps[data.index]=false}
      return ok;
    }
    // A trip, a guest: used what is in reach, has read a line, gave an answer (tale.js counts them).
    case 'act':{
      const tale=engine?.tale;if(!tale||!playing||finished)break;
      if(data.k==='use')tale.use2(data.index);else tale.next(data.k==='pick'?data.v:-1,data.index,data.n);
      break;
    }
    case 'input':
      if(data.input.fire&&!remoteInputs[data.index]?.fire)remoteTaps[data.index]=true;
      if(data.input.skill&&!remoteInputs[data.index]?.skill){
        remoteSkillTaps[data.index]=true;remoteSkillA[data.index]=data.input.skillA;
      }
      if(data.input.reload&&!remoteInputs[data.index]?.reload)remoteReloadTaps[data.index]=true;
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
        else if(net.count<2&&state?.mode!=='team'&&!state?.dg&&$('again')){$('again').disabled=true;$('again').textContent='Bạn chơi đã rời trận'}
      }
      break;
    case 'error':quit();notice(data);break;
  }
}

function toggleMap(){
  if(!playing||!arena||modal.open)return;
  const z=arena.zoom||1;
  if(arena.worldW>arena.W/z+1||arena.worldH>arena.H/z+1){
    arena.showMap=!arena.showMap;
    if(arena.showMap&&padOn)release();
    $('map-btn').classList.toggle('active',arena.showMap);$('battle').classList.toggle('mapped',arena.showMap);
    sound('click');
  }
}

const controls=['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyR','KeyN','KeyM','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','NumpadEnter','Comma','Period'];
window.addEventListener('keydown',e=>{
  if(!playing||modal.open)return;
  if(innPick&&pickKey(e))return;
  if(e.code==='Escape'||e.code==='KeyP'){
    if(!e.repeat){
      e.preventDefault();
      if(arena?.showMap){toggleMap();return}
      pause();
    }
  }else if(e.code==='KeyM'){
    if(!e.repeat){e.preventDefault();toggleMap()}
  }else if(e.code==='KeyX'&&state?.tale?.skip&&teller()){
    e.preventDefault();unlock();teller().over=true;   // held: past what one has seen before (childhood.js)
  }else if(e.code==='KeyJ'&&state?.tale){
    if(!e.repeat){e.preventDefault();openBook()}
  }else if(e.code==='KeyR'&&state?.tale?.xoay&&teller()){
    e.preventDefault();unlock();teller().held2=true;   // held: a card or a ticket turns over in the hand (gates.js: XOAY)
  }else if(telling()&&taleKey(e)){
    e.preventDefault();
  }else if(teller()&&(e.code==='KeyE'||e.code==='KeyF')){
    e.preventDefault();if(!e.repeat){unlock();teller().held1=true;if(!teller().use2())sound('click')}
  }else if(mapOpts.mode==='camp'&&(e.code==='KeyE'||e.code==='KeyF')){
    e.preventDefault();if(!e.repeat){unlock();useSpot()}
  }else if(controls.includes(e.code)){
    e.preventDefault();
    if(e.code==='KeyQ'&&!e.repeat&&state?.players[me]?.roll){if(playing&&!paused&&!modal.open&&!Explore.unskilled(state?.tale))skillTap=true}   // Lướt (duo.js) goes at once, the way one walks
    else if(e.code==='KeyQ'&&!e.repeat&&!skillHold&&(state?.players[me]?.air||!Explore.unskilled(state?.tale)))skillHold={key:true};
    if(e.code==='KeyR'&&!e.repeat)reloadTap=true;
    if(mode==='shared'&&(e.code==='Comma'||e.code==='Period'))manualRed=true;
    keys.add(e.code);if(!e.repeat)unlock();
  }
});
window.addEventListener('keyup',e=>{
  keys.delete(e.code);
  if((e.code==='KeyE'||e.code==='KeyF')&&teller())teller().held1=false;   // what is only done while the key is down (tale.js: giu)
  if(e.code==='KeyX'&&teller())teller().over=false;
  if(e.code==='KeyR'&&teller())teller().held2=false;
  if(e.code==='KeyQ'&&skillHold?.key){
    if(playing&&!paused&&!modal.open){skillTap=true;skillCastKey=true}
    skillHold=null;
  }
});
// Right click while aiming the Q skill calls it off.
window.addEventListener('pointerdown',e=>{
  if(e.button===2&&skillHold?.key){e.preventDefault();skillHold=null;sound('click')}
  if(state?.tale?.xoay&&teller()&&(e.button===2||e.target===canvas)){teller().held2=true;turning=e.pointerId}
},true);
// What is turned over in the hand goes back when the button, or the finger on the picture, is let go.
let turning;for(const k of ['pointerup','pointercancel'])window.addEventListener(k,e=>{if(turning===e.pointerId){turning=undefined;if(teller())teller().held2=false}},true);
window.addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{
  release();
  if(document.hidden&&playing&&!net&&!modal.open)pause();
});
const skillBtn=$('skill-btn'),skillCancel=$('skill-cancel');
// Over the cancel chip (shown above the button while a finger drags the skill)?
function overCancel(e){
  if(skillCancel.hidden)return false;
  const r=skillCancel.getBoundingClientRect(),pad=14;
  return e.clientX>=r.left-pad&&e.clientX<=r.right+pad&&e.clientY>=r.top-pad&&e.clientY<=r.bottom+pad;
}
skillBtn.onpointerdown=e=>{
  if(!playing||paused||modal.open||e.button>0)return;
  unlock();
  skillOrigin=[e.clientX,e.clientY];skillDrag=undefined;
  skillHold={touch:true,id:e.pointerId,cancel:false};skillBtn.classList.add('held');buzz(8);
  try{skillBtn.setPointerCapture(e.pointerId)}catch{}
  if(e.pointerType==='touch'){
    const r=skillBtn.getBoundingClientRect();
    skillCancel.hidden=false;skillCancel.classList.remove('hot');
    const w=skillCancel.offsetWidth||64,h=skillCancel.offsetHeight||40;
    skillCancel.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))+'px';
    skillCancel.style.top=Math.max(6,r.top-h-Math.max(70,r.height*1.6))+'px';
  }
};
skillBtn.onpointermove=e=>{
  if(!skillOrigin||skillHold?.id!==e.pointerId)return;
  skillDrag=[e.clientX-skillOrigin[0],e.clientY-skillOrigin[1]];
  skillHold.cancel=overCancel(e);
  skillCancel.classList.toggle('hot',skillHold.cancel);
};
// The drag's direction and length: where the skill goes, and Lao Thủ's dive distance (about 1.6
// button widths = the circle's edge). A plain tap casts it the default way.
function skillDragAim(){
  const len=skillDrag?Math.hypot(skillDrag[0],skillDrag[1]):0;
  if(len<=12)return null;
  const width=skillBtn.getBoundingClientRect().width||80,range=Engine.LEAP?.range||256;
  return {a:Math.atan2(skillDrag[1],skillDrag[0]),reach:Math.min(1,len/(width*1.6))*range};
}
skillBtn.onpointerup=e=>{
  if(skillHold?.id!==e.pointerId)return;
  if(playing&&!paused&&!modal.open&&!overCancel(e)){
    skillTap=true;
    const aim=skillDragAim();
    if(aim){skillAimA=aim.a;skillReach=aim.reach}
  }
  skillHold=null;
};
skillBtn.onlostpointercapture=skillBtn.onpointercancel=e=>{
  if(skillHold?.id===e.pointerId)skillHold=null;
  skillOrigin=skillDrag=undefined;skillCancel.hidden=true;skillBtn.classList.remove('held');
};
// A browser makes no click out of a second finger. While one thumb holds the stick, a tap of the
// other must still count, so that finger is listened to directly.
function press(el,fn){
  el.onclick=fn;
  el.onpointerup=e=>{
    if(e.isPrimary||e.pointerType!=='touch')return;
    const r=el.getBoundingClientRect();
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)fn(e);
  };
}
const reloadNow=()=>{
  if(playing&&!paused&&!modal.open){unlock();reloadTap=true}
};
$('ammo-hud').onclick=reloadNow;
$('ammo-hud').onpointerdown=e=>{if(e.pointerType==='touch'){reloadNow();buzz(8)}};   // at once, not when the thumb lifts
press($('map-btn'),toggleMap);press($('menu'),pause);press($('book'),openBook);

const stick=$('stick'),zone=$('stick-zone'),knob=stick.firstElementChild,fire=$('fire'),nub=fire.querySelector('.nub'),canvas=$('arena');
const buzz=ms=>{if(padOn&&PAD.buzz)try{navigator.vibrate?.(ms)}catch{}};
// The left half of the screen is the stick. Floating, its base comes to the thumb and is pulled
// along when the thumb goes past the rim, so a turn never needs lifting it; fixed, it stays put.
function steer(e){
  if(stickId!==e.pointerId||!stickAt)return;
  const limit=stick.offsetWidth*.34;
  let x=e.clientX-stickAt.x,y=e.clientY-stickAt.y;
  const far=Math.hypot(x,y),rim=limit*1.15;
  if(PAD.float&&far>rim){
    const k=1-rim/far;stickAt.x+=x*k;stickAt.y+=y*k;x-=x*k;y-=y*k;
    stick.style.transform='translate('+(stickAt.x-stickAt.hx)+'px,'+(stickAt.y-stickAt.hy)+'px)';
  }
  const distance=Math.hypot(x,y),ratio=Math.min(1,limit/Math.max(1,distance));
  moveA=distance>limit*.24?Math.atan2(y,x):undefined;
  knob.style.transform='translate('+x*ratio+'px,'+y*ratio+'px)';
}
zone.onpointerdown=e=>{
  if(stickId!==undefined||!playing)return;
  unlock();stickId=e.pointerId;try{zone.setPointerCapture(stickId)}catch{}
  stick.style.transform='';
  const r=stick.getBoundingClientRect(),half=r.width/2,hx=r.left+half,hy=r.top+half;
  stickAt={hx,hy,x:hx,y:hy};
  if(PAD.float){
    stickAt.x=Math.max(half*.8,Math.min(innerWidth-half*.8,e.clientX));stickAt.y=Math.max(half,Math.min(innerHeight-half*.8,e.clientY));
    stick.style.transform='translate('+(stickAt.x-hx)+'px,'+(stickAt.y-hy)+'px)';
  }
  stick.classList.add('held');steer(e);
};
zone.onpointermove=steer;
zone.onlostpointercapture=zone.onpointercancel=e=>{
  if(stickId!==e.pointerId)return;
  stickId=moveA=undefined;stickAt=null;knob.style.transform=stick.style.transform='';stick.classList.remove('held');
};
// A story on the screen: E, Space, Enter or a tap goes on; 1, 2, 3 answer.
const telling=()=>{const v=state?.tale;return playing&&!paused&&!modal.open&&!!(v?.line||v?.ask)};
// What is in reach of you: a guest works it out from the same list the host has.
const taleSpot=()=>{const v=state?.tale;return v&&!v.held?v.spots?.[Tale.within(state,me)]||null:null};
// The story, for TaleUI and the keys: the host's own (tale.js), or for a guest what they are shown of
// it and a word to the host for every press.
const guestTale={
  get v(){return state?.tale},
  next(k=-1){const q=this.v?.ask||this.v?.line;if(q)net?.sendAct(this.v.ask?'pick':'go',q.n,k);return !!q},
  use2(){if(!taleSpot())return false;net?.sendAct('use');return true}
};
const teller=()=>engine?engine.tale||null:net&&!net.isHost&&state?.tale?guestTale:null;
const taleHeld=()=>!!(engine?engine.tale?.held:state?.tale?.held);
function taleKey(e){
  if(state.tale.ask?.dial&&TaleUI.wheels){if(TaleUI.shown<state.tale.ask.text.length&&['KeyE','Enter','Space'].includes(e.code)){if(!e.repeat)TaleUI.go(teller());return true}if(TaleUI.dialKey(e,answer)){if(!e.repeat)sound('chu');return true}}
  const n=/^(Digit|Numpad)[1-4]$/.test(e.code)?Number(e.code.at(-1))-1:-1;
  if(n>=0&&state.tale.ask){if(!e.repeat)answer(n);return true}
  if(!taleHeld()||!['KeyE','KeyF','Space','Enter','NumpadEnter'].includes(e.code))return false;
  if(!e.repeat){unlock();TaleUI.go(teller())}
  return true;
}
const answer=k=>{unlock();if(teller()&&TaleUI.go(teller(),k)){sound('nutthe');buzz(8)}};
press($('tale'),()=>{unlock();if(teller())TaleUI.go(teller())});
$('skip').onpointerdown=e=>{unlock();if(teller())teller().over=true;try{$('skip').setPointerCapture(e.pointerId)}catch{}};$('skip').onpointerup=$('skip').onpointercancel=$('skip').onlostpointercapture=()=>{if(teller())teller().over=false};
const singleUse=()=>['laser','seeker'].includes(state?.players[me]?.power);
fire.onpointerdown=e=>{
  if(fireId!==undefined||!playing||paused||modal.open)return;
  screenCursor=undefined;touchAim=undefined;aimUntil=0;
  fireId=e.pointerId;try{fire.setPointerCapture(fireId)}catch{}fireOrigin=[e.clientX,e.clientY];
  fire.classList.add('held');unlock();buzz(6);
  // Beside something you can use, the button is a hand: it acts when you let go.
  if(taleHeld()){TaleUI.go(teller());useHeld=true;return}
  useHeld=mapOpts.mode==='camp'?!!innSpot:!!taleSpot();
  if(useHeld){if(taleSpot()?.giu&&teller()){teller().held1=true;teller().use2()}return}
  trigger=!singleUse();
  if(trigger)tap=true;
};
fire.onpointermove=e=>{
  if(e.pointerId!==fireId||!fireOrigin||useHeld)return;
  const dx=e.clientX-fireOrigin[0],dy=e.clientY-fireOrigin[1],far=Math.hypot(dx,dy),r=fire.offsetWidth;
  // A thumb that only rolls a little is still a press: aiming by hand starts past a tenth of the button.
  if(far>Math.max(9,r*.13)){
    touchAim=Math.atan2(dy,dx);aimUntil=Infinity;fire.classList.add('aiming');
    const k=Math.min(far,r*.36)/far;nub.style.transform='translate('+dx*k+'px,'+dy*k+'px)';
  }
};
fire.onpointerup=e=>{
  if(fireId!==e.pointerId)return;
  if(useHeld){if(mapOpts.mode==='camp'){if(innSpot)useSpot()}else if(teller()?.held1)teller().held1=false;else if(!taleHeld())teller()?.use2()}else if(!trigger)tap=true;
};
// No click after the touch: it would land on the panel this very press has just opened, and shut it.
fire.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
fire.onlostpointercapture=fire.onpointercancel=e=>{
  if(fireId!==e.pointerId)return;
  trigger=useHeld=false;fireId=fireOrigin=undefined;fire.classList.remove('aiming','held');nub.style.transform='';
  // What was charged leaves on this release, in the dragged direction; then aiming is automatic again.
  if(Number.isFinite(touchAim)&&PAD.auto)aimUntil=performance.now()+260;
};
// The nearest foe that can be seen and shot at, from where you (or your drone) are.
function clear(ax,ay,bx,by){
  const x0=Math.min(ax,bx),x1=Math.max(ax,bx),y0=Math.min(ay,by),y1=Math.max(ay,by),dx=bx-ax,dy=by-ay;
  for(const w of state.walls){
    if(w.x>x1||w.x+w.w<x0||w.y>y1||w.y+w.h<y0)continue;
    let a=0,b=1;
    for(const [o,d,lo,hi] of [[ax,dx,w.x,w.x+w.w],[ay,dy,w.y,w.y+w.h]]){
      if(Math.abs(d)<1e-6){if(o<lo||o>hi){a=2;break}}
      else{const p=(lo-o)/d,q=(hi-o)/d;a=Math.max(a,Math.min(p,q));b=Math.min(b,Math.max(p,q))}
    }
    if(a<=b)return false;
  }
  return true;
}
function autoAim(p,x,y){
  if(mapOpts.mode==='camp'&&!arena.inYard(p))return null;   // straw men only from their own corner
  const now=performance.now(),list=state.players,far=[arena.W/arena.zoom/2+30,arena.H/arena.zoom/2+30];
  const fits=(q,i)=>q&&i!==me&&q.alive&&!q.away&&!q.air&&!(p.team&&q.team===p.team)&&Math.abs(q.x-x)<far[0]&&Math.abs(q.y-y)<far[1]&&arena.seen(q,i);
  if(now>lockT||!fits(list[lockOn],lockOn)){
    lockT=now+110;
    // Whoever you are on keeps a head start, so the aim does not jump between two of them.
    const near=list.map((q,i)=>[i,fits(q,i)?Math.hypot(q.x-x,q.y-y)*(i===lockOn?.72:1):Infinity]).filter(q=>q[1]<560).sort((a,b)=>a[1]-b[1]);
    lockOn=near.slice(0,5).find(([i])=>clear(x,y,list[i].x,list[i].y))?.[0]??-1;
  }
  const q=list[lockOn];
  return q?{a:Math.atan2(q.y-y,q.x-x),reach:Math.hypot(q.x-x,q.y-y)}:null;
}
// The shape of the match on this screen: framed on a computer, filling a phone, and what the corners
// must keep free for the cards, the pause button and the small map.
function layout(){
  if(!playing||!arena)return;
  const box=$('battle'),was=padOn,tall=innerHeight>innerWidth;
  padOn=touch.matches&&mode!=='shared';
  box.classList.toggle('pad',padOn);box.classList.toggle('tall',padOn&&tall);box.classList.toggle('lefty',padOn&&PAD.left);
  box.style.setProperty('--size',PAD.size);
  $('map-btn').style.cssText='';$('map-btn').dataset.at='';
  if(was&&!padOn)release();
  HudArt.show($('ammo-hud').querySelector('canvas'),'');   // the same button: your weapon on a computer, reload on a phone
  const r=canvas.getBoundingClientRect(),fine=w=>r.width*(devicePixelRatio||1)/w;   // render.js: view
  if(!padOn){arena.view(r.width?{fine:fine(960)}:{});return}
  if(!r.width||!r.height)return;
  // As many pixels as 960 x 576, in the shape of the screen: nobody sees more of the map than others.
  const aspect=Math.max(.6,Math.min(2.4,r.width/r.height)),w=2*Math.round(Math.sqrt(960*576*aspect)/2),h=2*Math.round(960*576/w/2);
  const css=w/r.width,ui=Math.max(1,Math.min(1.7,.95*css)),k=css/ui;   // k: a screen pixel in the units of the words
  const cards=$('scores').getBoundingClientRect(),stop=$('menu').getBoundingClientRect(),mapW=Math.round(k*Math.max(96,Math.min(150,r.width*.165)));
  const corner={r:Math.round((r.right-stop.left+8)*k),t:Math.round((stop.top-r.top+3)*k),w:mapW},maps=!$('map-btn').hidden;
  // The cards of the friends down the left edge: words over a head keep out of them (trek-art.js: taleHeads).
  const mate=[...document.querySelectorAll('#scores .mate')].map(q=>q.getBoundingClientRect()).filter(q=>q.width),side=mate.length&&!tall?{r:Math.round((Math.max(...mate.map(q=>q.right))-r.left+5)*k),b:Math.round((Math.max(...mate.map(q=>q.bottom))-r.top+4)*k)}:null;
  arena.view({w,h,ui,fine:fine(w),most:1.7,pad:true,corner,side,free:tall?{l:6,r:6,t:Math.round((Math.max(cards.bottom,stop.bottom)-r.top)*k)+(maps?22:6)}:
    {l:Math.round((cards.right-r.left+8)*k),r:corner.r+(maps?mapW+12:0),t:0}});
}
addEventListener('resize',()=>{layout();requestAnimationFrame(layout)});
touch.addEventListener('change',layout);
// Setting the buttons. They change at once behind the panel and are kept for next time.
function padPanel(back){
  const rows=[
    ['size','Cỡ nút','Nút to dễ bấm, nút nhỏ thoáng màn hình',[[.86,'Nhỏ'],[1,'Vừa'],[1.16,'Lớn']]],
    ['auto','Tự ngắm','Giữ nút đánh là tự nhắm địch gần nhất. Kéo nút đánh để ngắm bằng tay',[[true,'Bật'],[false,'Tắt']]],
    ['float','Cần di chuyển','Nổi: hiện ngay chỗ ngón tay chạm. Cố định: luôn ở một chỗ',[[true,'Nổi'],[false,'Cố định']]],
    ['left','Nút đánh ở','Thuận tay trái thì để nút đánh bên trái',[[false,'Phải'],[true,'Trái']]]];
  if(navigator.vibrate)rows.push(['buzz','Rung','Rung nhẹ khi bấm nút, khi trúng đòn và khi chiêu hồi xong',[[true,'Bật'],[false,'Tắt']]]);
  const draw=()=>{
    panel('Chỉnh nút','<div class="pick-rows">'+rows.map(([key,name,text,list])=>'<div class="pick-row"><div><strong>'+name+'</strong><small>'+text+'</small></div><div class="chips">'+
      list.map(([v,label],k)=>'<button type="button" data-pad="'+key+'" data-k="'+k+'"'+(PAD[key]===v?' class="on" aria-pressed="true"':' aria-pressed="false"')+'>'+label+'</button>').join('')+'</div></div>').join('')+
      '<button class="yellow" id="pad-done">Xong</button></div>',back);
    for(const b of modal.querySelectorAll('[data-pad]'))b.onclick=()=>{
      const row=rows.find(q=>q[0]===b.dataset.pad);PAD[row[0]]=row[3][b.dataset.k][0];
      save('nut',JSON.stringify(PAD));layout();buzz(14);draw();
    };
    $('pad-done').onclick=back;
  };
  draw();
}
$('turn').onclick=()=>{$('turn').hidden=true;document.querySelector('#battle .expand').click()};
$('touch').oncontextmenu=e=>e.preventDefault();
function aimMouse(e){
  if(!playing||modal.open||e.pointerType==='touch')return;
  const r=canvas.getBoundingClientRect();
  if(!r.width||!r.height)return;
  screenCursor={x:(e.clientX-r.left)*(arena?.W||960)/r.width,y:(e.clientY-r.top)*(arena?.H||576)/r.height};
}
window.addEventListener('pointermove',aimMouse);
canvas.onpointerdown=e=>{
  if(innPick&&playing&&!modal.open){pickDown(e);return}
  if(taleHeld()&&playing&&!paused&&!modal.open){e.preventDefault();unlock();TaleUI.go(teller());return}   // a click or a tap anywhere reads on
  if(e.button!==0||e.pointerType==='touch'||!playing||modal.open)return;
  e.preventDefault();aimMouse(e);unlock();
  // Clicking the corner minimap or full map toggles the tactical map instead of firing!
  if(arena?.showMap){toggleMap();return}
  const mr=arena?.minimapRect;
  if(mr&&screenCursor&&screenCursor.x>=mr.x&&screenCursor.x<=mr.x+mr.w&&screenCursor.y>=mr.y&&screenCursor.y<=mr.y+mr.h){
    toggleMap();return;
  }
  tap=trigger=true;
};
window.addEventListener('pointerup',e=>{
  if(e.pointerType!=='touch'&&e.button===0)trigger=false;
});
window.addEventListener('pointercancel',e=>{
  if(e.pointerType!=='touch')trigger=false;
});
canvas.oncontextmenu=e=>e.preventDefault();
// Choosing a hero in the inn (pickDown began it).
canvas.addEventListener('pointermove',e=>{
  if(!innPick||modal.open)return;
  if(pickPress?.id===e.pointerId){
    const dx=e.clientX-pickPress.x,dy=e.clientY-pickPress.y;
    if(!pickPress.drag&&Math.hypot(dx,dy)<10)return;
    pickPress.drag=true;
    if(!innPick.on){const {k}=pickPoint(e);innPick.x=pickPress.px-dx*k;innPick.y=pickPress.py-dy*k}
  }else if(e.pointerType!=='touch'){
    innPick.hover=innPick.on?'':pickHero(e);
    canvas.style.cursor=pickHero(e)?'pointer':'';
  }
});
canvas.addEventListener('pointerup',e=>{
  if(!innPick||pickPress?.id!==e.pointerId)return;
  const tapped=!pickPress.drag;pickPress=null;
  if(tapped&&!modal.open)lookAt(pickHero(e));   // the floor: back to everybody
});
canvas.addEventListener('pointercancel',()=>{pickPress=null});
// No click after the touch: it would land on a button of the card this very tap has opened.
canvas.addEventListener('touchend',e=>{if(innPick&&e.cancelable)e.preventDefault()},{passive:false});

function input(i){
  const down=(a,b)=>(i===0&&keys.has(a))||((i===1||mode!=='shared')&&keys.has(b));
  const p=predicted||state?.players[me];
  const command={
    up:down('KeyW','ArrowUp'),down:down('KeyS','ArrowDown'),
    left:down('KeyA','ArrowLeft'),right:down('KeyD','ArrowRight'),
    fire:down('Space','Enter')||down('Space','NumpadEnter')
  };
  if(i===0){
    let cursorReach,mouseA;
    if(screenCursor&&p){
      const z=arena?.zoom||1;  // screen pixels -> world pixels under the camera zoom
      const wx=screenCursor.x/z+(arena?.camX||0);
      const wy=screenCursor.y/z+(arena?.camY||0);
      const myDrone=p.piloting?state?.missiles?.find(m=>m.drone&&m.owner===me):null;
      const ox=myDrone?myDrone.x:p.x, oy=myDrone?myDrone.y:p.y;
      command.a=Math.atan2(wy-oy,wx-ox);
      cursorReach=Math.hypot(wx-ox,wy-oy);
      mouseA=myDrone?Math.atan2(wy-p.y,wx-p.x):command.a;
    }else if(Number.isFinite(touchAim)&&!(PAD.auto&&performance.now()>aimUntil))command.a=touchAim;
    // A thumb: face whoever is nearest. Lao Thủ in the air: over the nearest, until the stick moves the mark.
    let lock=null;
    if(padOn&&PAD.auto&&p?.alive&&!Number.isFinite(command.a)&&!screenCursor&&state.phase!=='countdown'){
      const drone=p.piloting?state.missiles?.find(m=>m.drone&&m.owner===me):null,leaping=p.air==='up'||p.air==='hover';
      if(!leaping)steered=false;else if(moveA!==undefined)steered=true;
      if((!p.air||leaping)&&!steered)lock=autoAim(p,drone?.x??p.x,drone?.y??p.y);
      if(lock){command.a=lock.a;if(leaping)cursorReach=lock.reach}
    }
    if(arena)arena.lockOn=lock?lockOn:-1;
    if(p&&Engine.SKILLS?.[p.tankId]==='leap'){
      // Thiên Thương Giáng's landing mark: on the mouse (capped at the circle's edge), or as the
      // Q button drag says; with neither (phones) the move stick pushes it.
      const range=Engine.LEAP.range;
      const drag=skillHold?.touch?skillDragAim():null;
      const reach=drag?drag.reach:Number.isFinite(skillReach)?skillReach:cursorReach;
      if(Number.isFinite(reach))command.reach=Math.min(range,reach);
      if(drag)command.a=drag.a;
      if(Number.isFinite(skillAimA))command.a=skillAimA;
    }
    command.moveA=moveA;
    command.fire=(!arena?.showMap)&&(command.fire||trigger||tap);
    command.skill=skillTap;
    if(skillTap){
      // Where the skill was pointed when it was let go: the finger's drag, else the mouse.
      const castA=Number.isFinite(skillAimA)?skillAimA:skillCastKey?mouseA:undefined;
      if(Number.isFinite(castA))command.skillA=castA;
    }
    if(arena){
      // The aim indicator: the drag or the mouse; with neither, the renderer falls back to the
      // move direction / facing, as the engine does.
      let aimA,move=moveA;
      if(skillHold){
        const drag=skillHold.touch?skillDragAim():null;
        aimA=drag?drag.a:skillHold.key?mouseA:undefined;
        if(!Number.isFinite(move)){
          const vx=Number(command.right)-Number(command.left),vy=Number(command.down)-Number(command.up);
          if(vx||vy)move=Math.atan2(vy,vx);
        }
      }
      arena.skillAim=skillHold?{a:aimA,move,cancel:!!skillHold.cancel}:null;
      {const vx=Number(command.right)-Number(command.left),vy=Number(command.down)-Number(command.up);arena.heading=Number.isFinite(moveA)?moveA:vx||vy?Math.atan2(vy,vx):state?.players[me]?.a;}   // where a dash would go (render.js: gunLine)
    }
    skillCastKey=false;
    command.reload=keys.has('KeyR')||reloadTap;
    tap=false;
    skillTap=false;
    reloadTap=false;
    skillAimA=skillReach=undefined;
  }else{
    command.skill=keys.has('KeyN');  // shared keyboard: player 2 rolls with N
    if(manualRed)command.turn=Number(keys.has('Period'))-Number(keys.has('Comma'));
  }
  return command;
}

function buildScoreCard(entry,ci,idAttr=''){
  const el=document.createElement('div');
  el.className='score';
  if(idAttr)el.id=idAttr;
  el.style.borderBottomColor=paints[ci%4][1];
  el.innerHTML=tankDot(ci%4)+'<div class="score-info"><b style="color:'+paints[ci%4][0]+'"></b>'+vitalsMarkup()+'</div><span class="pts">0</span>';
  el.querySelector('b').textContent=entry.name;
  return el;
}

// Your own card has your face and the numbers.
function dressMine(card){
  card.classList.add('mine');
  const face=document.createElement('canvas');face.className='face';face.width=face.height=24;card.prepend(face);
  return card;
}
function begin(type,rosterInput,index,opts=GAME_MODES.royale.opts){
  cancelAnimationFrame(frame);release();hide();endPick();
  const byIdx=['green','red','green','red'];
  const roster=rosterInput.map((entry,i)=>typeof entry==='string'?
    {name:entry,bot:type==='solo'&&i>0,color:i%4,tankId:byIdx[i%4]||'green',team:''}:
    {
      name:entry.name,bot:Boolean(entry.bot),
      color:Number.isInteger(entry.color)?entry.color%4:i%4,
      tankId:entry.tankId||byIdx[(Number.isInteger(entry.color)?entry.color:i)%4]||'green',
      team:entry.team||'',meal:entry.meal,pet:entry.pet
    });
  mode=type;me=index;mapOpts=opts;playing=true;paused=false;finished=false;
  $('home').hidden=true;$('battle').hidden=false;
  $('battle').classList.toggle('shared',mode==='shared');$('battle').classList.remove('mapped');
  $('battle').dataset.mode=opts.mode||'';$('battle').toggleAttribute('data-party',!!opts.story);$('battle').toggleAttribute('data-opening',!!Quests.get(opts.trip?.quest)?.opening);startedAt=performance.now();gauge=fresh();
  $('banner').hidden=true;
  document.activeElement?.blur();
  arena=new Arena($('arena'),sound);
  arena.pets=roster.map(r=>r.pet||'');
  $('use-btn').hidden=true;
  $('map-btn').classList.remove('active');$('book').hidden=!(opts.trip?.quest||opts.story);
  // Zoomed camera: every solo/online map is bigger than the view, so the map button is always there.
  $('map-btn').hidden=opts.mode==='camp'||!(type!=='shared'||opts.cols>15||opts.rows>9);

  // Build mode-aware top HUD: Hầm Ngục (the party + coins), Royale (Me + Alive/Kills + a rival), Quick (all 4 cards)
  const scoresEl=$('scores');
  scoresEl.innerHTML='';
  const isExplore=opts.mode==='explore';
  if(opts.mode==='team'){
    // Đấu Đội: your card, then the team score and your kills / deaths.
    scoresEl.append(buildScoreCard(roster[me],roster[me].color,'hud-me'));
    const pill=document.createElement('div');
    pill.className='alive-pill team-pill';pill.id='hud-alive';
    pill.innerHTML='<span class="team-score"><b style="color:'+TEAM_COLORS.A+'">XANH <strong id="score-a">0</strong></b>'+
      '<i>–</i><b style="color:'+TEAM_COLORS.B+'"><strong id="score-b">0</strong> ĐỎ</b></span>'+
      '<span class="kills">Hạ <b id="kill-count">0</b> · Ngã <b id="death-count">0</b></span>';
    scoresEl.append(pill);
  }else if(opts.mode==='camp'){
    scoresEl.append(buildScoreCard(roster[me],roster[me].color,'hud-me'));
    const pill=document.createElement('div');
    pill.className='alive-pill purse';pill.id='hud-alive';
    pill.innerHTML='<span title="Đồng Cổ: mua đồ trong quán"><i class="dong"></i><strong id="dong">0</strong></span>';
    scoresEl.append(pill);
  }else if(isExplore){
    // Hầm Ngục: the party (you first), then the shared purse and flags.
    scoresEl.append(buildScoreCard(roster[me],roster[me].color,'hud-me'));
    roster.forEach((entry,i)=>{
      if(i===me)return;
      const card=buildScoreCard(entry,entry.color);
      card.classList.add('mate');card.dataset.idx=String(i);
      scoresEl.append(card);
    });
    const pill=document.createElement('div');
    pill.className='alive-pill purse';pill.id='hud-alive';
    pill.innerHTML='<span title="Xu của cả đội"><i class="coin"></i><strong id="coins">0</strong></span><span class="flags" title="Cờ Hồi Sinh: cả đội gục vẫn đứng dậy một lần"><i class="flag"></i><b id="flags">1</b></span>';
    scoresEl.append(pill);
  }else if(roster.length<=4){
    roster.forEach((entry)=>scoresEl.append(buildScoreCard(entry,entry.color)));
  }else{
    scoresEl.append(buildScoreCard(roster[me],roster[me].color,'hud-me'));
    const pill=document.createElement('div');
    pill.className='alive-pill';pill.id='hud-alive';
    pill.innerHTML=(opts.story?'<span>Còn <strong id="alive-count">5 đội</strong></span><span title="Pháo hiệu: gọi một người gục nhảy dù về">Pháo <strong id="flares">2</strong></span>':'<span>Còn sống <strong id="alive-count">'+roster.length+'/'+roster.length+'</strong></span>')+'<span class="kills">Hạ: <b id="kill-count">0</b></span>';
    scoresEl.append(pill);
    // The island in parties: your three mates instead of a rival.
    if(opts.story)roster.forEach((entry,i)=>{
      if(i===me||!entry.team||entry.team!==roster[me].team)return;
      const card=buildScoreCard(entry,entry.color);card.classList.add('mate');card.dataset.idx=String(i);scoresEl.append(card);
    });
    const rivalIdx=me===0?1:0;
    if(!opts.story){const rivalCard=buildScoreCard(roster[rivalIdx],roster[rivalIdx].color,'hud-rival');
    rivalCard.dataset.idx=String(rivalIdx);
    scoresEl.append(rivalCard);}
  }

  $('battle').toggleAttribute('data-crowd',scoresEl.querySelectorAll('.mate').length>3);   // five to eight on a trip: small cards
  const mine=$('hud-me')||(mode!=='shared'&&scoresEl.children[me]);
  if(mine)dressMine(mine);
  $('turn').hidden=!document.fullscreenEnabled||!!document.fullscreenElement;
  setTimeout(()=>{$('turn').hidden=true},9000);
  layout();requestAnimationFrame(layout);

  testSpeed=1;simTime=0;
  const targetPts=Number.isInteger(opts.target)?opts.target:(opts.zone?1:5);
  engine=me===0?new Engine(roster,targetPts,0,opts):null;
  state=engine?.state;previous=null;TaleUI.clear();
  const story=opts.trip?.quest||opts.story;
  if(engine&&story&&Tale.attach(engine,story,opts.part,opts.bag,opts.past))engine.tale.early=!!opts.story;
  const isBossTest=Boolean(opts.bossTest&&engine&&engine.dungeon);
  if(isBossTest){
    const bSpec=BOSS_TEST_LIST.find(b=>b.id===opts.bossTest)||BOSS_TEST_LIST[0];
    for(let k=0;k<bSpec.floor;k++)engine.newRound();
    for(let k=0;k<400&&state.phase!=='play';k++)engine.step(1/60);
    engine.step(1/60);
    const d=engine.dungeon, r=d.rooms.find(rm=>rm.k==='boss');
    if(r){
      const mx=(r.x0+r.x1+1)/2*64, my=(r.y0+r.y1+1)/2*64;
      const p=state.players[0];
      p.x=mx;p.y=my+205;p.vx=p.vy=0;p.a=-Math.PI/2;p.invuln=2;
      if(d.hero[0])d.hero[0].prev=null;
      engine.step(1/60);engine.step(1/60);
      arena.dungeonStart?.(state);
      if(arena.lit&&r.n>=0)arena.lit[r.n]=1;
    }
  }
  // Test Nhân Vật / Test Quái Trùm control bar.
  const testBar=$('test-bar');
  if(testBar){
    const isTest=opts.mode==='test'&&engine;
    testBar.hidden=!(isTest||isBossTest);
    testBar.innerHTML='';
    if(isBossTest){
      const bSpec=BOSS_TEST_LIST.find(b=>b.id===opts.bossTest)||BOSS_TEST_LIST[0];
      const getBoss=()=>engine?.dungeon?.mobs?.find(m=>m.kind===bSpec.id&&!m.gone);
      const forceBossMove=moveId=>{
        const m=getBoss();
        if(!m)return;
        m.met=true;m.guarded=false;m.sworn=false;m.up=false;
        if(moveId==='blow'){
          m.heat=-1;m.p.mode=1;m.turnTo('blow');
        }else{
          if(moveId!=='hut'&&moveId!=='thu'&&moveId!=='hoada'&&moveId!=='treo')m.p.mode=m.bare?1:(m.heat>0?1:0);
          if(moveId==='xoay'&&m.kind==='vua')m.angry=true;
          if(moveId==='quat'&&m.kind==='lo'){m.heat=0;m.p.mode=0;}
          const orig=m._origChoose||(m._origChoose=m.choose.bind(m));
          m.choose=function(){m.choose=orig;this.last=moveId;return moveId;};
          m.turnTo(m.kind);
        }
        sound('pickup');
      };

      // 6 Boss switcher buttons
      for(const b of BOSS_TEST_LIST){
        const btn=document.createElement('button');
        btn.type='button';
        btn.className='test-swap'+(b.id===bSpec.id?' active':'');
        btn.textContent=Dungeon.MOBS[b.id].name;
        btn.onclick=()=>{startBossTest(b.id);sound('pickup');document.activeElement?.blur();};
        testBar.append(btn);
      }

      // Active boss skill trigger buttons
      const skGroup=document.createElement('div');
      skGroup.className='test-tools';
      const skLbl=document.createElement('span');
      skLbl.className='test-speed-label';
      skLbl.textContent='Skill:';
      skGroup.append(skLbl);
      for(const mv of bSpec.moves){
        const sb=document.createElement('button');
        sb.type='button';
        sb.className='boss-skill-btn';
        sb.dataset.bossSkill=mv.id;
        sb.textContent=mv.label;
        sb.title='Bắt '+Dungeon.MOBS[bSpec.id].name+' dùng ngay chiêu '+mv.label;
        sb.onclick=()=>{forceBossMove(mv.id);document.activeElement?.blur();};
        skGroup.append(sb);
      }
      testBar.append(skGroup);

      // Sandbox controls: God mode, Stagger, Phase+, Infinite Q CD, Slow-motion
      const tools=document.createElement('div');
      tools.className='test-tools';

      const godBtn=document.createElement('button');
      godBtn.type='button';
      godBtn.className='test-tool'+(bossGodMode?' active':'');
      godBtn.textContent=bossGodMode?'Bất tử: BẬT':'Bất tử: TẮT';
      godBtn.onclick=()=>{
        bossGodMode=!bossGodMode;
        godBtn.classList.toggle('active',bossGodMode);
        godBtn.textContent=bossGodMode?'Bất tử: BẬT':'Bất tử: TẮT';
        sound('pickup');document.activeElement?.blur();
      };
      tools.append(godBtn);

      const stunBtn=document.createElement('button');
      stunBtn.type='button';
      stunBtn.className='test-tool';
      stunBtn.textContent='Vỡ Thế';
      stunBtn.title='Phá thanh Thế để xem hiệu ứng Trùm choáng';
      stunBtn.onclick=()=>{
        const m=getBoss();
        if(m&&engine?.dungeon){m.met=true;m.guarded=false;engine.dungeon.crack(m,999,true);sound('pickup');}
        document.activeElement?.blur();
      };
      tools.append(stunBtn);

      const stageBtn=document.createElement('button');
      stageBtn.type='button';
      stageBtn.className='test-tool';
      stageBtn.textContent='Pha +1';
      stageBtn.title='Đẩy Trùm sang Pha 2 / Pha 3 (cuồng nộ)';
      stageBtn.onclick=()=>{
        const m=getBoss();
        if(m){
          m.met=true;m.guarded=false;
          const next=Math.min(3,(m.stage||1)+1);
          const targetHp=Math.max(10,Math.floor(m.p.maxHp*(next===2?0.62:0.28)));
          if(m.p.hp>targetHp)engine.damage(m.slot,-1,m.p.hp-targetHp,{base:true,pierceArmor:true});
          sound('pickup');
        }
        document.activeElement?.blur();
      };
      tools.append(stageBtn);

      const cdBtn=document.createElement('button');
      cdBtn.type='button';
      cdBtn.className='test-tool';
      cdBtn.textContent='∞ Q: TẮT';
      cdBtn.onclick=()=>{
        if(!engine)return;
        const on=engine.setNoSkillCd(!engine.noSkillCd);
        cdBtn.classList.toggle('active',on);
        cdBtn.textContent=on?'∞ Q: BẬT':'∞ Q: TẮT';
        sound('pickup');document.activeElement?.blur();
      };
      tools.append(cdBtn);

      const spdGroup=document.createElement('div');
      spdGroup.className='test-speed-group';
      for(const sp of [1,0.5,0.25]){
        const sb=document.createElement('button');
        sb.type='button';
        sb.className='test-speed'+(sp<1?' slow':'')+(sp===1?' active':'');
        sb.dataset.speed=String(sp);
        sb.textContent=sp+'x';
        sb.onclick=()=>{
          testSpeed=sp;
          for(const b of spdGroup.querySelectorAll('.test-speed'))b.classList.toggle('active',b.dataset.speed===String(sp));
          sound('pickup');document.activeElement?.blur();
        };
        spdGroup.append(sb);
      }
      tools.append(spdGroup);
      testBar.append(tools);
    }else if(isTest){
      const ordered=[...STARTERS.filter(s=>s.isNew),...STARTERS.filter(s=>!s.isNew)];
      for(const st of ordered){
        const btn=document.createElement('button');
        btn.type='button';
        btn.className='test-swap'+(roster[0].tankId===st.id?' active':'');
        btn.dataset.swap=st.id;
        btn.textContent=st.name;
        btn.onclick=()=>{
          if(!engine)return;
          engine.switchHero(0,st.id);
          state.players[0].name=st.name;
          const card=$('scores').children[0];
          if(card){
            const b=card.querySelector('b');
            if(b)b.textContent=st.name;
          }
          for(const b of testBar.querySelectorAll('.test-swap'))b.classList.toggle('active',b.dataset.swap===st.id);
          sound('pickup');
          document.activeElement?.blur();
        };
        testBar.append(btn);
      }
      const tools=document.createElement('div');
      tools.className='test-tools';

      // Infinite Q cooldown toggle (default OFF = exact real-match cooldowns)
      const cdBtn=document.createElement('button');
      cdBtn.type='button';
      cdBtn.className='test-tool';
      cdBtn.dataset.testNocd='1';
      cdBtn.setAttribute('aria-pressed','false');
      cdBtn.title='Bật/tắt vô hạn hồi chiêu Q (mặc định tắt: hồi chiêu đúng như trận thật)';
      cdBtn.textContent='∞ Hồi chiêu: TẮT';
      cdBtn.onclick=()=>{
        if(!engine)return;
        const on=engine.setNoSkillCd(!engine.noSkillCd);
        cdBtn.classList.toggle('active',on);
        cdBtn.setAttribute('aria-pressed',on?'true':'false');
        cdBtn.textContent=on?'∞ Hồi chiêu: BẬT':'∞ Hồi chiêu: TẮT';
        sound('pickup');
        document.activeElement?.blur();
      };
      tools.append(cdBtn);

      // Slow-motion time scale selector (1x, 0.5x, 0.25x, 0.1x)
      const spdGroup=document.createElement('div');
      spdGroup.className='test-speed-group';
      const lbl=document.createElement('span');
      lbl.className='test-speed-label';
      lbl.textContent='Tốc độ:';
      spdGroup.append(lbl);
      for(const sp of [1,0.5,0.25,0.1]){
        const sb=document.createElement('button');
        sb.type='button';
        sb.className='test-speed'+(sp<1?' slow':'')+(sp===1?' active':'');
        sb.dataset.speed=String(sp);
        sb.textContent=sp+'x';
        sb.title=sp===1?'Tốc độ bình thường (1x)':`Tua chậm ${sp}x để soi rõ hiệu ứng và hoạt ảnh`;
        sb.onclick=()=>{
          testSpeed=sp;
          for(const b of spdGroup.querySelectorAll('.test-speed'))b.classList.toggle('active',b.dataset.speed===String(sp));
          sound('pickup');
          document.activeElement?.blur();
        };
        spdGroup.append(sb);
      }
      tools.append(spdGroup);
      testBar.append(tools);
    }
  }
  remoteInputs=[];inputAt=[];lastSend=0;lastInput=null;clockKey='';
  lastFrame=0;manualRed=false;errorX=errorY=seq=0;
  predicted=null;historyInputs=[];remoteTaps=[];remoteSkillTaps=[];remoteReloadTaps=[];ack=[];
  lastTime=performance.now();
  frame=requestAnimationFrame(loop);
}

// What the corner of a phone has no room for: sound, the whole screen, setting the buttons.
const soundText=()=>'Âm thanh: '+(audible?'BẬT':'TẮT');
const padButtons=()=>padOn?'<div class="inn-jump pad-jump"><button id="pad-set" type="button">Chỉnh nút</button><button id="hush" type="button">'+soundText()+'</button>'+(document.fullscreenEnabled?'<button id="whole" type="button">'+(document.fullscreenElement?'Thu nhỏ':'Toàn màn hình')+'</button>':'')+'<button id="tune" type="button">'+tuneText()+'</button></div>':'<button id="tune">'+tuneText()+'</button>';
function wirePad(){
  $('tune').onclick=()=>setTunes(!tunes);
  if(!$('pad-set'))return;
  $('pad-set').onclick=()=>padPanel(()=>{hide();pause()});
  $('hush').onclick=()=>{document.querySelector('#battle .sound').click();$('hush').textContent=soundText()};
  if($('whole'))$('whole').onclick=()=>{document.querySelector('#battle .expand').click();setTimeout(()=>{if($('whole'))$('whole').textContent=document.fullscreenElement?'Thu nhỏ':'Toàn màn hình'},400)};
}
// The notebook: what we are doing and why, what has happened, what we know, what was just said. Whoever was
// called away from the screen, or read too fast, finds the thread again here. J, or the book beside the pause button.
const plainText=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function openBook(){
  const v=state?.tale,job=Quests.get(v?.quest);
  if(!playing||finished||modal.open||!job||!v.known&&!TaleUI.log.length&&!v.goal)return;
  release();paused=!net;sound('lat');
  const at=Quests.at(job.id,v.ch),known=(v.known||'').split(',').map(id=>(Saga.CLUES[job.id]||[]).find(c=>c.id===id)).filter(Boolean).reverse();
  const part=(title,html)=>html?'<section><h3>'+title+'</h3>'+html+'</section>':'';
  panel('Sổ tay','<div class="book">'+
    part('Đang làm','<p class="now">'+plainText(v.goal||'Nghe mọi người nói đã.')+'</p>'+(v.why?'<p class="why"><b>Vì sao?</b> '+plainText(v.why)+'</p>':'')+(v.note?'<p class="why"><b>Cách làm:</b> '+plainText(v.note)+'</p>':''))+
    part('Chuyện tới giờ','<p>'+plainText(at.soFar||job.text)+'</p>')+
    houseNotes(v,part)+
    part('Đã biết'+(known.length?' <b>'+known.length+'</b>':''),known.length?'<ul>'+known.map(c=>'<li><strong>'+c.name+'</strong> '+c.means+'</li>').join('')+'</ul>':job.parts?'<p>Chưa ghi được gì.</p>':'')+
    part('Vừa nghe',TaleUI.log.length?'<ul class="said">'+TaleUI.log.slice(-8).map(l=>'<li>'+(l.name?'<b style="color:'+l.color+'">'+plainText(l.name)+'</b> ':'')+plainText(l.text)+'</li>').join('')+'</ul>':'')+
    '</div><button class="yellow" id="resume">Đóng sổ, chơi tiếp</button>',()=>{hide();paused=false;lastTime=performance.now()});
  modal.scrollTop=0;$('resume').onclick=()=>dismiss();
  for(const b of modal.querySelectorAll('[data-doc]'))b.onclick=()=>{const box=$('doc-view'),same=box.dataset.doc===b.dataset.doc&&!box.hidden;box.hidden=same;box.dataset.doc=b.dataset.doc;for(const o of modal.querySelectorAll('[data-doc].on'))o.classList.remove('on');if(same)return;b.classList.add('on');const art=TaleUI.exhibit('doc_'+b.dataset.doc);if(!art){box.hidden=true;return}box.width=art.width;box.height=art.height;box.getContext('2d').drawImage(art,0,0);sound('giay');box.scrollIntoView({block:'nearest'})};
}
// What a house one searches has given so far (explore.js): in the pocket, not understood yet, understood, papers to read again.
function houseNotes(v,part){
  const X=v.x&&globalThis.Explore;if(!X)return '';
  const f=(v.x.f||'').split(','),has=p=>f.filter(k=>k.startsWith(p)).map(k=>k.slice(2)),bag=has('i_').filter(k=>X.ITEMS[k]),told=new Set(has('a_')),open=has('q_').filter(k=>X.ASKS[k]&&!told.has(k)),shut=[...told].filter(k=>X.ASKS[k]),docs=has('d_').filter(k=>X.DOCS[k]);
  const list=l=>'<ul>'+l.map(([a,b])=>'<li><strong>'+plainText(a)+'</strong> '+plainText(b)+'</li>').join('')+'</ul>',n=l=>' <b>'+l.length+'</b>';
  return (bag.length?part('Trong túi'+n(bag),list(bag.map(k=>[X.ITEMS[k].name,X.ITEMS[k].means]))):'')+
    (open.length?part('Chưa biết'+n(open),'<ul class="hoi">'+open.map(k=>'<li>'+plainText(X.ASKS[k].q)+'</li>').join('')+'</ul>'):'')+
    (docs.length?part('Giấy tờ'+n(docs),'<div class="docs">'+docs.map(k=>'<button type="button" data-doc="'+k+'">'+plainText(X.DOCS[k].name)+'</button>').join('')+'</div><canvas id="doc-view" hidden></canvas>'):'')+
    (shut.length?part('Đã hiểu ra'+n(shut),list(shut.map(k=>[X.ASKS[k].q,X.ASKS[k].a]))):'');
}
function pause(){
  if(!playing||finished||modal.open)return;
  release();paused=!net;
  function resume(){hide();paused=false;lastTime=performance.now()}
  if(mapOpts.mode==='camp'){
    // Every counter of the inn one tap away, for whoever does not feel like walking.
    const list=innPick||state.tale?[]:Camp.spots(journey,arena.inn.hero,crew).filter(q=>['bang','cua','viec','bep','tho','thu','rua'].includes(q.id)&&!q.closed);
    panel('Hội Thợ Săn',(innPick?'<p>Chạm vào một tướng để chọn người đi cùng bạn.</p>':state.tale?'<p>Người trong Hội đang nói chuyện với bạn.</p>':'<p>Không muốn đi bộ? Bấm thẳng vào chỗ cần tới.</p>')+'<div class="inn-jump">'+list.map(q=>'<button type="button" data-spot="'+q.id+'"'+(q.id==='cua'?' class="yellow"':'')+'>'+q.name+'</button>').join('')+'</div>'+
      '<button id="resume">Tiếp tục</button>'+padButtons()+'<button id="leave">'+(innPick?'Về màn hình chính':'Về màn hình chính (vào lại để chọn tướng khác)')+'</button>',resume);
    wirePad();
    for(const b of modal.querySelectorAll('[data-spot]'))b.onclick=()=>{resume();useSpot(list.find(q=>q.id===b.dataset.spot))};
    $('resume').onclick=resume;$('leave').onclick=quit;
    return;
  }
  const run=(mapOpts.mode==='explore'||!!state.tale)&&!mapOpts.bossTest, job=Quests.get(state.tale?.quest);
  const cfg=GAME_MODES[mapOpts.mode||'royale']||GAME_MODES.royale;
  panel(job?(state.tale.rank&&job.parts?job.name:job.title):net?'Trận trực tuyến':mapOpts.bossTest?'Tạm dừng · Test Quái Trùm':'Tạm dừng · '+cfg.shortName,
    (net?'<p>Trận đấu vẫn tiếp tục.'+(net.isHost?' Nếu bạn rời trận, phòng sẽ đóng.':'')+'</p>':
      job?'<p><b>'+(state.tale.rank?Quests.RANKS[state.tale.rank].name:job.type)+'</b> · '+(state.tale.goal||job.text)+'</p>'+(state.tale.why?'<p class="note"><b>Vì sao?</b> '+plainText(state.tale.why)+'</p>':''):'<p><b>'+cfg.name+'</b> · '+cfg.desc+'</p>')+
    (padOn?'<div class="pause-row">':'')+'<button class="yellow" id="resume">Tiếp tục</button>'+
    (!net?run?'<button id="to-inn">'+(job?.opening?'Để sau, vào Hội trước':job?.pair?'Để sau, về Hội':padOn?'Bỏ về Hội':'Bỏ dở, về Hội (vẫn giữ nhiệm vụ)')+'</button>':'<button id="switch-mode">'+(mapOpts.bossTest?'Chọn Quái Trùm khác':padOn?'Thoát, chọn trận khác':'Thoát ra chọn trận khác')+'</button>':'')+
    (padOn?'</div>':'')+padButtons()+'<button id="leave">Rời trận</button>',resume);
  wirePad();
  if($('to-inn'))$('to-inn').onclick=()=>{if(job?.opening){journey.guild.mo||='bo';huntSave()}const r=bankRun(),go=()=>{innAs(job,{fresh:r?.fresh});if(r?.total)notice('Mang về '+r.total+' Đồng Cổ.')};if(job)stepBack(job,go);else go()};
  $('resume').onclick=resume;
  if($('switch-mode'))$('switch-mode').onclick=()=>{quit();mapOpts.bossTest?openBossTestPicker():openModePicker()};
  $('leave').onclick=()=>{const r=run?bankRun():null;quit();if(r?.total)notice('Mang về '+r.total+' Đồng Cổ.')};
}

// The slip after a trip: how it ended first, then what it paid.
let lastSlip=null;
function tripResult(r){
  lastSlip=r;
  const q=r.quest,d=state.dg,far=q.parts?sagaOf(q.id).part:0;
  TaleUI.clear();
  panel(q.opening&&r.won?'Hai anh em đã tới Hội':r.won?'Xong việc: '+q.title:'Chưa xong: '+q.title,(!d?'':'<p class="run-line"><b>'+clock(d.total)+'</b>'+(d.hunt?(d.cleared?' · khám phá '+d.cleared+' nơi':'')+(d.hunt.sneaks?' · đánh lén '+d.hunt.sneaks+' con':''):' · tầng '+d.floor)+'</p>')+CampUI.spoils(r,journey)+
    (!net?'<button class="yellow" id="to-inn">'+(q.opening?'Vào Hội':'Về Hội')+'</button>'+(r.won?'':'<button id="again">'+(far?'Đi tiếp '+q.parts[far].at:'Đi lại chuyến này')+'</button>'):
      net.isHost?'<button class="yellow" id="to-room">Chọn việc khác cùng nhau</button><button id="again">'+(far?'Đi tiếp '+q.parts[far].at:'Đi lại chuyến này')+'</button>':'<p id="guest-wait">Chờ chủ phòng chọn việc tiếp theo…</p>')+
    '<div id="list"></div>'+(net?'<button id="to-inn">Rời phòng, về Hội</button>':'')+'<button id="leave">Về màn hình chính</button>',null,true);
  CampUI.faces(modal);modal.scrollTop=0;   // the button takes the focus: the end of the story is above it
  if(d)dungeonRows($('list'));
  if(r.shard)sound('tai');
  $('to-inn').onclick=()=>stepBack(q,()=>{if(net)quit();innAs(q,{cheer:r.won?7:0,fresh:r.fresh})});
  if($('to-room'))$('to-room').onclick=()=>net?.reopen();
  if($('again'))$('again').onclick=net?()=>{net.part=far;net.start(1)}:()=>{if(q.opening){hide();startOpening(q);return}journey.quest=q.id;stepThrough(()=>q.pair?startOpening(q):startDungeon(lastCrew))};
  $('leave').onclick=quit;
}
const stepBack=(q,then)=>{sound('warp');hide();TaleUI.warp(Quests.RANKS[state?.tale?.rank||q.rank].gate,then)};
function result(){
  finished=true;release();
  const acc=getAccount();
  const teamMode=state.mode==='team', myTeam=state.players[me]?.team;
  const won=state.dg?state.dg.result==='thang':
    teamMode?(state.winner>=0&&state.players[state.winner]?.team===myTeam):(state.winner===me);
  if(mode!=='shared'&&acc&&!mapOpts.bossTest){
    updateAccount({
      matches:(acc.matches||0)+1,
      wins:(acc.wins||0)+(won?1:0)
    });
  }
  if(won||mode==='shared')sound('win');
  if(state.tale&&!mapOpts.bossTest){tripResult(bankRun()||lastSlip);return}
  const winner=state.players[state.winner];
  const teamName=t=>t==='A'?'Đội Xanh':'Đội Đỏ';
  const title=mapOpts.bossTest
    ?(won?'Đã hạ '+Dungeon.MOBS[mapOpts.bossTest].name+'!':'Đã thử xong '+Dungeon.MOBS[mapOpts.bossTest].name)
    :state.dg
    ?(won?'Cả đội đã phá đảo Hầm Ngục!':'Cả đội gục ở tầng '+state.dg.floor+' · '+Dungeon.FLOORS[state.dg.floor-1].name)
    :teamMode?(!winner?'Hòa!':won?'Đội bạn thắng!':teamName(winner.team)+' thắng!')
    :(mode!=='shared'&&won?'Bạn chiến thắng!':winner.name+' thắng!');
  const scoreLine=teamMode?'<p class="team-final"><b style="color:'+TEAM_COLORS.A+'">Xanh '+(state.teamScore?.A||0)+'</b> – <b style="color:'+TEAM_COLORS.B+'">'+(state.teamScore?.B||0)+' Đỏ</b>'+(state.overtime?' · hiệp phụ':'')+'</p>':'';
  const learned=engine&&!state.dg&&state.players.some(p=>p.bot)?'<p>Bot đã rút kinh nghiệm từ trận này (tổng '+Math.round(Engine.botExperience()).toLocaleString('vi-VN')+' lượt học).</p>':'';
  const receipt=state.dg&&!mapOpts.bossTest?bankRun():null;
  panel(title,(state.dg?dungeonSummary(won)+(receipt?CampUI.receipt(receipt,journey):''):scoreLine)+'<div id="list" class="'+(teamMode?'team-cols':state.players.length>4?'many':'')+'"></div>'+learned+
    (mapOpts.bossTest?'<button class="yellow" id="again">Test lại Trùm này</button><button id="switch-mode">Chọn Trùm khác</button>':
    state.dg&&!net?'<button class="yellow" id="to-inn">Về Hội</button><button id="again">Đi lại chuyến này</button>':
      me===0?'<button class="yellow" id="again">Chơi lại</button>':'<p>Chờ chủ phòng bắt đầu trận mới…</p>')+
    (state.dg&&net?'<button id="to-inn">Rời phòng, về Hội</button>':'')+
    (!net&&!state.dg?'<button id="switch-mode">Đổi nhân vật hoặc chế độ</button>':'')+
    '<button id="leave">Về màn hình chính</button>',null,state.players.length>4);
  if(state.dg)dungeonRows($('list'));
  const ranking=state.players.map((p,i)=>({...p,i})).sort((a,b)=>b.score-a.score||(b.kills||0)-(a.kills||0)||(a.deaths||0)-(b.deaths||0));
  const resultRow=p=>{
    const ci=Number.isInteger(p.color)&&paints[p.color%4]?p.color%4:p.i%4;
    const row=document.createElement('div');
    row.className='slot'+(p.i===me?' me':'');row.style.color=paints[ci][0];
    row.innerHTML=tankDot(ci)+'<strong></strong><small></small>';
    row.querySelector('strong').textContent=p.name+(teamMode&&p.bot?' (bot)':'');
    row.querySelector('small').textContent=teamMode?(p.kills||0)+' hạ · '+(p.deaths||0)+' ngã':p.score+'đ · '+(p.kills||0)+' hạ';
    return row;
  };
  if(teamMode){
    for(const t of ['A','B']){
      const col=document.createElement('div');
      col.className='team-col';col.style.setProperty('--team',TEAM_COLORS[t]);
      col.innerHTML='<h4>'+teamName(t)+'<small>'+(state.teamScore?.[t]||0)+' mạng</small></h4>';
      ranking.filter(p=>p.team===t).forEach(p=>col.append(resultRow(p)));
      $('list').append(col);
    }
  }else if(!state.dg)for(const p of ranking)$('list').append(resultRow(p));
  if($('again')){
    $('again').disabled=!!net&&net.count<2&&!teamMode&&!state.dg;
    if($('again').disabled)$('again').textContent='Bạn chơi đã rời trận';
    $('again').onclick=()=>mapOpts.bossTest?startBossTest(mapOpts.bossTest):net?net.start(mapOpts.target||1):state.dg?startDungeon(lastCrew):begin(mode,state.players.filter(p=>p.tankId!=='mob').map(p=>({name:p.name,bot:p.bot,color:p.color,tankId:p.tankId,team:p.team||''})),0,mapOpts);
  }
  if($('switch-mode'))$('switch-mode').onclick=()=>{quit();mapOpts.bossTest?openBossTestPicker():openModePicker()};
  if($('to-inn'))$('to-inn').onclick=()=>{if(net)quit();startInn({cheer:won||receipt?.news.some(n=>n.k==='nguoi')?7:0,fresh:receipt?.fresh})};
  $('leave').onclick=quit;
}

// Hầm Ngục, after the run: how far and how long, then what each one did.
const clock=secs=>Math.floor(secs/60)+':'+String(Math.floor(secs%60)).padStart(2,'0');
function dungeonSummary(won){
  const d=state.dg, rooms=[...d.seen].filter(v=>v==='3').length;
  return '<p class="run-line">'+(won?'Đủ 3 tầng, 3 trùm':'Tầng '+d.floor+'/'+state.target+' · dọn '+rooms+' phòng ở tầng này')+' · <b>'+clock(d.total)+'</b> · còn '+d.coins+' xu</p>';
}
function dungeonRows(list){
  list.className='run-list';
  const best=k=>Math.max(...(state.dg.stats||[]).map(v=>v[k]));
  state.players.forEach((p,i)=>{
    if(p.tankId==='mob')return;
    const [kills=0,dealt=0,saves=0,falls=0]=state.dg.stats?.[i]||[], row=document.createElement('div');
    const praise=saves&&saves===best(2)?'Bạn tốt':dealt&&dealt===best(1)?'Mạnh tay':kills&&kills===best(0)?'Dọn quái giỏi':falls===0?'Không gục lần nào':'';
    row.className='slot run-row'+(i===me?' me':'');row.style.color=paints[p.color%4][0];
    row.innerHTML=tankDot(p.color%4)+'<div><strong></strong></div>'+
      '<small>Hạ <b>'+kills+'</b> · Đánh <b>'+Math.round(dealt).toLocaleString('vi-VN')+'</b><br>Cứu <b>'+saves+'</b> · Gục <b>'+falls+'</b>'+(praise?'<em>'+praise+'</em>':'')+'</small>';
    row.querySelector('strong').textContent=p.name+(p.bot?' (máy)':'');
    list.append(row);
  });
}
// What to do right now, when it is not simply fighting on.
// While a story is told only how to read on: what to look for, and where, is for the players to find out.
function taleTip(s,p){
  const v=s.tale;
  if(v.held&&!v.ask&&!v.line)return ['',''];   // the world waits for one key (tale.js: still): its card says which
  if(v.held)return [v.ask?(touch.matches?'Chạm để chọn':'Bấm 1, 2, 3 hoặc nhấp để chọn'):touch.matches?'Chạm để đọc tiếp':'E, Space hoặc nhấp chuột để đọc tiếp','#ffe27a'];
  if(v.ask)return [touch.matches?'Chạm một câu trả lời, trận vẫn tiếp tục':'Bấm phím số để trả lời, trận vẫn tiếp tục','#ffe27a'];
  if(!p.alive)return null;
  return null;
}
function dungeonTip(s,p){
  const told=s.tale?taleTip(s,p):null;if(told)return told;
  const d=s.dg, near=(q,r)=>Math.hypot(q.x-p.x,q.y-p.y)<r;
  if(!p.alive)return ['Bạn gục rồi · đồng đội đứng cạnh vài giây là bạn dậy','#ffb0a0'];
  const friend=s.players.find(q=>!q.alive&&q.team==='hero'&&!q.away&&q!==p);
  if(friend)return [near(friend,60)?'Đang cứu '+friend.name+'…':friend.name+' đang gục · đứng cạnh để cứu','#8dffb0'];
  if(d.stairs)return [d.hunt?'Hạ được rồi! Cả đội đứng vào cổng để về Hội':'Trùm đã gục · nhặt đồ rồi cả đội đứng vào cầu thang để xuống tầng','#8df2ff'];
  if(s.tale&&(!d.hunt||d.hunt.trek))return null;
  if(d.hunt){
    if(d.boss>=0&&d.hunt.traps.some(q=>!q.off&&near(q,520)))return ['Dụ trùm giẫm vào bẫy sắt có vòng vàng, nó sẽ kẹt lại','#ffe27a'];
    const calm=!s.players.some(q=>q.alive&&q.tankId==='mob'&&!q.mood&&near(q,560));
    if(calm&&s.players.some(q=>q.alive&&q.mood===2&&near(q,330)))return ['Con kia đang ngủ · lại gần nhẹ thôi, nhát đầu đau gấp ba','#cfe6ff'];
    if(calm&&s.players.some(q=>q.alive&&q.mood&&q.mood<4&&near(q,330)))return ['Nó chưa thấy bạn · nấp trong bụi, đánh lén đau gấp đôi','#ffe27a'];
    if(!d.hunt.known)return ['Lần theo dấu chân để tìm con trùm'+(touch.matches?'':' · M xem bản đồ'),''];
    if(!d.hunt.met)return ['Ổ của nó chỉ có một lối vào · đánh rồi là lối đó bị bít, chuẩn bị xong hãy vào',''];
    return null;
  }
  const lone=s.shop.find(g=>!g.sold&&Dungeon.GOODS[g.id].event&&near(g,340));
  if(lone)return [Dungeon.EVENTS[Dungeon.GOODS[lone.id].event].name+' · đứng sát một lúc để '+(lone.id==='cui'?'phá khoá, quái sẽ kéo tới':'chọn, chỉ một lần thôi'),'#8df2ff'];
  if(s.shop.some(g=>!g.sold&&!Dungeon.GOODS[g.id].event&&near(g,300)))return ['Quầy Cụ Rùa · đứng sát món đồ một lúc để mua, xu là của cả đội','#ffe27a'];
  return null;
}

function put(id,text){const el=$(id);if(el&&el.textContent!==text)el.textContent=text}
function syncScoreCard(el,p,hearts=0,points=p?.score){
  if(!el||!p)return;
  const pts=el.querySelector('.pts');
  if(pts&&pts.textContent!==String(points))pts.textContent=points;
  const maxHp=p.maxHp||1;
  const hp=Math.max(0,Math.round(p.hp??(p.alive?maxHp:0)));
  const armor=Math.max(0,Math.round(p.armor||0)), maxArmor=p.maxArmor||0;
  const regen=!!(p.alive&&p.regen);
  const key=hp+'/'+maxHp+'|'+armor+'/'+maxArmor+(regen?'+':'')+(hearts?'h':'');
  if(el.dataset.vitals!==key&&hearts){
    el.dataset.vitals=key;
    const row=el.querySelector('.hearts');
    el.querySelectorAll('.vbar').forEach(b=>b.hidden=true);
    row.hidden=false;
    row.innerHTML=Array.from({length:maxHp},(_,k)=>'<svg class="'+(k<hp?'full':'empty')+'"><use href="#heart"/></svg>').join('');
    el.title='Tim '+hp+'/'+maxHp;
  }else if(el.dataset.vitals!==key){
    el.dataset.vitals=key;
    el.querySelector('.hearts').hidden=true;
    el.querySelector('.vbar.hp').hidden=false;
    const f=hp/maxHp;
    const hpBar=el.querySelector('.vbar.hp i'), armorBar=el.querySelector('.vbar.armor i');
    hpBar.style.width=(f*100)+'%';
    hpBar.parentElement.dataset.level=f>.5?'ok':f>.25?'mid':'low';
    armorBar.parentElement.hidden=!maxArmor;
    armorBar.parentElement.classList.toggle('regen',regen);
    if(maxArmor)armorBar.style.width=(armor/maxArmor*100)+'%';
    if(el.classList.contains('mine')){hpBar.nextSibling.textContent=hp+'/'+maxHp;armorBar.nextSibling.textContent=maxArmor?armor+'/'+maxArmor:''}
    el.title='Máu '+hp+'/'+maxHp+(maxArmor?' · Giáp '+armor+'/'+maxArmor+(regen?' (đang hồi)':''):'');
  }
  el.style.opacity=p.alive?1:.52;
}
// ---- The buttons of a match: what you attack with, your Q, reload, map ----------------------------
// A length of time only ever says how much is left; the most it has been since it began is the whole.
const fresh=()=>({top:{},cd:0,hp:null,hero:'',busy:false});
let gauge=fresh();
(globalThis.Repaint??=[]).push(()=>{gauge.hero=''});   // the face on your card is a painted picture too
function share(key,left){
  if(!(left>0)){gauge.top[key]=0;return 0}
  gauge.top[key]=Math.max(gauge.top[key]||0,left);return left/gauge.top[key];
}
// Redrawn in 40 steps, not on every frame.
function turnTo(el,part){const v=part>0?(Math.ceil(part*40)/40).toFixed(3):'0';if(el&&el.dataset.v!==v){el.dataset.v=v;el.style.setProperty('--v',v)}}
function pips(el,all,on,next=-1){
  const key=all+'|'+on+'|'+next;
  if(el.dataset.key===key)return;
  el.dataset.key=key;el.innerHTML=Array.from({length:all},(_,k)=>'<i'+(k===next?' class="next"':k<on?' class="on"':'')+'></i>').join('');
}
const GUN_NAMES={red:'Súng lục',green:'Tiểu liên',hunter:'Lao',engineer:'Cầu điện',blade:'Song kiếm',puppeteer:'Dao ném',knight:'Kiếm khí',chakram:'Vòng đao'};
const SKILL_TITLES={
  orbit:'Vòng Đao Hộ Thân: Q cho 3 vòng đao xoay quanh người 3s, chặn mọi đạn địch chạm vào và cứa địch đứng sát. Nhấn Q lần nữa (giữ để ngắm) hoặc hết giờ: 3 vòng bay toả hình quạt theo hướng ngắm rồi quay về.',
  guard:'Khiên Hấp Thụ (4s): Q giơ Đại Khiên đứng yên 4s và khóa cứng 1 hướng. Đạn bắn trúng mặt trước sẽ bị hấp thụ làm khiên lớn dần lên; hết 4s hoặc bấm Q lại sẽ nổ sóng xung kích càng rộng và mạnh hơn theo số đạn đã hấp thụ!',
  puppet:'Lên Dây (20s · hồi 35s): gọi Con Rối chiến đấu! Nhấp chuột để rối nhích sát chủ vươn tay chém thật xa, giữ chuột để rối nhả 1 cây kim độc khổng lồ. Bấm Q lần 1-2 cùng bay chém, lần 3 nhảy trời khoan đất, rồi chờ 6s là Q lại được. Rối ở đến hết 20s.',
  dash:'Ảnh Bộ: nhấn Q lướt nhanh ~95px theo hướng chạy (đứng yên theo hướng ngắm), đạn bay xuyên qua và chém mỗi địch lướt qua. Để lại bóng ở vị trí ban đầu: nhấn Q lần 2 lướt tiếp một nhịp nữa, nhấn Q lần 3 biến về chỗ cũ!',
  drone:'Drone Chiến Đấu: Q đứng yên cầm tay điều khiển lái drone bằng WASD (3 máu, trúng 3 đòn tự nổ), nhấp chuột để drone bắn đạn, tự nổ sau 10s hoặc bấm Q sớm để kích nổ ngay tại vị trí drone.',
  leap:'Thiên Thương Giáng: Q bay vút lên trời, hiện vòng tầm 4 ô; Q lần nữa cầm lao đâm xuống chỗ con trỏ (ngoài vòng thì xuống rìa vòng), trúng ai trong vòng đỏ. Trên trời đạn bay xuyên qua. Điện thoại: cần trái chọn chỗ hoặc kéo nút Q.',
  roll:'Lăn Né: lăn nhanh, đạn bay xuyên qua người, lăn xong súng đầy đạn'};
function slots(s,player){
  const skillBtn=$('skill-btn'),ammoHud=$('ammo-hud'),skill=player&&Engine.SKILLS?.[player.tankId],hide=!skill||mode==='shared'||Explore.unskilled(s.tale);
  if(player&&gauge.hero!==player.tankId){   // a new hero in the same match (training yard, the inn)
    gauge=fresh();gauge.hero=player.tankId;
    const face=document.querySelector('.score.mine .face');
    if(face){   // the head, from the sprite
      const body=document.createElement('canvas');body.width=body.height=56;window.Showcase?.drawHero(body,player.tankId,0);
      const c=face.getContext('2d');c.clearRect(0,0,24,24);c.drawImage(body,16,6,24,24,0,0,24,24);
    }
  }
  skillBtn.hidden=hide;
  HudArt.show($('map-btn').querySelector('canvas'),'map');
  if(!hide){
    const myDrone=skill==='drone'?s.missiles.find(m=>m.drone&&m.owner===me):null;
    const droneOut=!!(myDrone&&player.piloting),droneRem=myDrone?Math.max(0,(Engine.DRONE?.life||10)-(myDrone.age||0)):0;
    const puppetUp=!!player.puppet,guardUp=player.guard>0,orbitUp=player.orbit>0;
    const busy=player.skillTime>0||!!player.air||droneOut||puppetUp||guardUp||orbitUp,cd=s.tale&&player.skillCd<.21?0:player.skillCd||0,leap=skill==='leap';   // a story that holds the hands keeps the last fifth of a second running (trek.js: noHands): nothing to read there
    const shadowReady=skill==='dash'&&!busy&&player.shadowTime>0,cooling=!busy&&!shadowReady&&cd>0;
    const pupLabel=()=>{
      if(player.air==='drillUp'||player.air==='drillDown')return 'Khoan Đất!';
      if(player.dash==='puppet1')return 'Hợp Kích 1!';
      if(player.dash==='puppet2')return 'Hợp Kích 2!';
      const m=player.puppet;
      if(m.rise>0)return 'Dựng…';
      if(m.comboCd>0.25)return 'Hồi '+Math.ceil(m.comboCd)+'s · '+Math.ceil(m.time)+'s';
      const step=m.combo||0;
      return (step===0?'Chém 1 ':step===1?'Chém 2 ':'Khoan! ')+Math.ceil(m.time)+'s';
    };
    skillBtn.classList.toggle('active',busy||shadowReady);
    skillBtn.classList.toggle('cooldown',cooling);
    HudArt.show(skillBtn.querySelector('canvas'),skill);
    if(skillBtn.dataset.skill!==skill){skillBtn.dataset.skill=skill;skillBtn.title=SKILL_TITLES[skill];}
    put('skill-name',player.roll?'Lướt':SKILL_NAMES[skill]);
    put('skill-label',busy?(orbitUp?'Toả! '+Math.ceil(player.orbit)+'s':guardUp?'Kích nổ '+Math.ceil(player.guard)+'s':puppetUp?pupLabel():droneOut?'Nổ! '+Math.ceil(droneRem)+'s':leap?(player.air==='down'?'Giáng!':'Đâm!'):skill==='dash'||player.roll?'Lướt!':'Lăn!'):
      shadowReady?(player.dashLeft>0?'Lướt 2!':'Về!'):cooling?'Hồi '+Math.ceil(cd)+'s':'Sẵn sàng');
    put('skill-cd',cooling?(cd<3?cd.toFixed(1):String(Math.ceil(cd))):'');
    turnTo(skillBtn.querySelector('.sweep'),cooling?share('cd',cd):share('cd',0));
    // What is running now: how long it still lasts, and which press of several comes next.
    const left=orbitUp?player.orbit:guardUp?player.guard:puppetUp?player.puppet.time:droneOut?droneRem:shadowReady?player.shadowTime:player.air==='hover'?player.skillTime:0;
    turnTo(skillBtn.querySelector('.ring'),share('run',left));
    const step=puppetUp?player.puppet.combo||0:shadowReady?(player.dashLeft>0?1:2):-1;
    if(guardUp)pips($('skill-pips'),Engine.GUARD.max,player.guardCharge||0,-1);else pips($('skill-pips'),step<0?0:3,step,step);   // the shield: shots it holds
    if(gauge.cd>0&&cd<=0&&player.alive){skillBtn.classList.remove('ready');void skillBtn.offsetWidth;skillBtn.classList.add('ready');buzz(16)}
    gauge.cd=cd;
  }
  // The weapon: rounds left (or the blow of the chain that comes next), reloading, charging.
  const gun=player&&Engine.gunOf(player),id=player?.tankId;
  const bare=!!Explore.bare(s.tale);   // nothing in the hands yet: no rounds to count, and the button only takes and talks
  ammoHud.hidden=!player||!HudArt.ATTACK[id]||bare||(mode==='shared'&&!gun);
  if(!ammoHud.hidden){
    const rings=!!gun?.rings,isPuppet=id==='puppeteer',puppetOn=isPuppet&&!!player.puppet,javelin=id==='hunter',orb=!!gun?.blast;
    const reloading=player.reload>0,ammo=player.ammo??gun?.mag??0,rest=!gun&&player.rest>0;
    const maxCh=puppetOn?(Engine.PUPPET?.needleTime||.50):(gun?.charge?.time||1),minShow=puppetOn?(Engine.PUPPET?.needleTap||.16)*.85:0;
    const charging=(!!gun?.charge||puppetOn)&&player.charge>minShow,fill=charging?Math.min(1,player.charge/maxCh):0;
    ammoHud.classList.toggle('empty',!!gun&&(reloading||ammo===0));
    ammoHud.classList.toggle('low',!!gun&&!reloading&&ammo>0&&ammo<=1&&gun.mag>1);
    ammoHud.classList.toggle('fixed',!gun||rings);
    ammoHud.querySelector('kbd').hidden=!gun||rings;
    HudArt.show(ammoHud.querySelector('canvas'),padOn?'reload':HudArt.ATTACK[id]);
    put('gun-name',puppetOn?'Con rối':player.gun?Duo.GUN[player.gun.mau].name:GUN_NAMES[id]);
    ammoHud.title=!gun?GUN_NAMES[id]:rings?'Vòng đao trong tay (ném xong tự bay về, không cần nạp)':reloading?(javelin?'Đang vót & buộc lao mới':orb?'Đang thay lõi năng lượng':isPuppet?'Đang rút & quấn chỉ dao mới':'Đang thay băng đạn'):(javelin?'Lao trong tay':orb?'Cầu năng lượng':isPuppet?'Dao ném (ném 1 lần sẽ hồi chiêu)':'Đạn trong băng')+' · bấm R hoặc chạm để '+(javelin?'chế sớm':orb?'nạp pin sớm':'nạp sớm');
    put('ammo-label',!gun?(rest?player.rest.toFixed(1)+'s':'Nhát '+((player.combo||0)+1)):reloading?player.reload.toFixed(1)+'s':
      charging&&!padOn?(fill>=1-1e-6?'Đầy!':Math.floor(fill*100)+'%'):player.power==='rapid'?'∞':ammo+'/'+gun.mag);
    if(gun)pips($('ammo-pips'),gun.mag,player.power==='rapid'?gun.mag:ammo);else pips($('ammo-pips'),3,player.combo||0,rest?-1:player.combo||0);
    const wait=reloading?share('load',player.reload):rest?share('load',player.rest):share('load',0);
    turnTo(ammoHud.querySelector('.sweep'),wait);
    if(padOn){
      const spot=mapOpts.mode==='camp'?innSpot:taleSpot(),use=!!spot,melee=javelin||isPuppet;   // these still hit while they reload
      fire.classList.toggle('use',use);fire.classList.toggle('dry',!use&&!melee&&(reloading||rest));fire.classList.toggle('full',fill>=1-1e-6);
      HudArt.show(fire.querySelector('canvas'),use?'hand':HudArt.ATTACK[id]);
      fire.setAttribute('aria-label',use?spot.act:'Đánh');
      turnTo(fire.querySelector('.sweep'),use?0:wait);turnTo(fire.querySelector('.ring'),fill);
      put('fire-wait',!use&&(reloading||rest)&&!melee?(reloading?player.reload:player.rest).toFixed(1):'');
    }
  }
  if(bare&&padOn&&player){
    const spot=taleSpot();fire.classList.toggle('use',!!spot);fire.classList.toggle('dry',!spot);fire.classList.remove('full');
    HudArt.show(fire.querySelector('canvas'),'hand');fire.setAttribute('aria-label',spot?spot.act:'Tay không');
    turnTo(fire.querySelector('.sweep'),0);turnTo(fire.querySelector('.ring'),0);put('fire-wait','');
  }
  if(padOn){
    // The unseen map button lies over the small map, wherever this map's shape puts it.
    const m=arena.minimapRect,btn=$('map-btn'),at=m?[m.x,m.y,m.w,m.h].map(Math.round).join():'none';
    if(btn.dataset.at!==at){   // measured only when it moved (layout() clears it): measuring makes the browser lay the page out
      btn.dataset.at=at;
      const r=canvas.getBoundingClientRect(),k=r.width/arena.W,q=r.height/arena.H;
      btn.style.cssText=m?'left:'+Math.round(r.left+m.x*k)+'px;top:'+Math.round(r.top+m.y*q)+'px;width:'+Math.round(m.w*k)+'px;height:'+Math.round(m.h*q)+'px':'display:none';
      $('battle').style.setProperty('--mapend',(m?Math.round(r.top+(m.y+m.h)*q):60)+'px');
    }
    // A hit on you is felt in the hand.
    const hp=player?(player.hp||0)+(player.armor||0):0;
    if(gauge.hp!==null&&hp<gauge.hp-3&&player.alive)buzz(Math.min(60,18+(gauge.hp-hp)));
    gauge.hp=hp;
  }
}
function hud(s){
  const secs=Math.ceil(s.time);
  const isExplore=s.mode==='explore';
  const roundMsg=s.winner<0?'Hòa!':isExplore?'Xuống tầng '+(s.round+1):s.players[s.winner].name+' +1';
  const message=s.phase==='countdown'?secs:s.phase==='round'?roundMsg:'';
  $('banner').hidden=!message;
  if(message)put('banner',String(message));
  if(clockKey!==s.phase+secs){
    const prevKey=clockKey;
    clockKey=s.phase+secs;
    if(s.phase==='countdown')sound('count');
    if(s.phase==='play'&&prevKey.startsWith('countdown'))sound('go');
    if(s.phase==='round'&&s.winner===me)sound('pickup');
  }
  if(s.mode==='team'){
    syncScoreCard($('hud-me'),s.players[me],s.hearts);
    put('score-a',String(s.teamScore?.A||0));
    put('score-b',String(s.teamScore?.B||0));
    put('kill-count',String(s.players[me]?.kills||0));
    put('death-count',String(s.players[me]?.deaths||0));
  }else if(isExplore){
    const mine=s.players[me];
    syncScoreCard($('hud-me'),mine,0,mine?.kills||0);
    for(const el of all('#scores .mate')){
      const p=s.players[Number(el.dataset.idx)];
      syncScoreCard(el,p,0,p.kills||0);
      el.classList.toggle('down',!p.alive);
    }
    put('coins',String(s.dg.coins));put('flags',String(s.dg.flags));
  }else if(s.mode==='camp'){
    syncScoreCard($('hud-me'),s.players[me],0,journey.runs);
    put('dong',String(journey.dong));
  }else if(s.players.length<=4){
    const scores=$('scores').children;
    s.players.forEach((p,i)=>syncScoreCard(scores[i],p,s.hearts));
  }else{
    syncScoreCard($('hud-me'),s.players[me],s.hearts);
    const alive=s.players.filter(p=>p.alive).length;
    put('alive-count',s.party?s.party.left+' đội':alive+'/'+s.players.length);
    if(s.party)put('flares',String(s.party.flares));
    if(s.party)for(const el of all('#scores .mate')){const p=s.players[Number(el.dataset.idx)];syncScoreCard(el,p,0,p.kills||0);el.classList.toggle('down',!p.alive)}
    put('kill-count',String(s.players[me]?.kills||0));
    const rEl=$('hud-rival');
    if(rEl){
      const rIdx=Number(rEl.dataset.idx);
      syncScoreCard(rEl,s.players[rIdx],s.hearts);
    }
  }
  const isTest=s.mode==='test', isCamp=s.mode==='camp';
  if(isCamp)put('round','Hội Thợ Săn');
  else if(mapOpts.bossTest)put('round','Test Trùm'+(testSpeed<1?' · '+testSpeed+'x':''));
  else if(isTest)put('round',testSpeed<1?'Sân Tập · '+testSpeed+'x':'Sân Tập');
  else if(s.mode==='team')put('round',s.overtime?'Hiệp phụ':'Chạm '+(s.goal||15));
  else if(isExplore)put('round',Quests.get(s.tale?.quest)?.opening?'Mở đầu':s.dg.hunt?.trek?Quests.RANKS[s.tale.rank||Quests.get(s.tale.quest).rank].name:s.dg.hunt?(s.dg.hunt.dark>=1?'Đêm':s.dg.hunt.dark>.6?'Chiều':'Ban ngày'):'Tầng '+s.round+'/'+(s.target||3));
  else if(s.phase==='lobby')put('round','Sảnh chờ · '+Math.ceil(s.time)+'s');
  else if(s.zone)put('round',s.zone.shrinking?'Bo '+s.zone.stage+' ĐANG THU':'Bo '+s.zone.stage+' · '+Math.ceil(s.zone.wait)+'s');
  else put('round','Vòng '+s.round);

  const mins=Math.floor(secs/60), rem=secs%60;
  const infinite=Boolean(s.unlimited||(s.mode==='quick'&&!mapOpts.roundTime)||isTest);
  put('time',isCamp?(journey.lvl&&jobNow()?.kind==='dungeon'?'Bậc '+journey.lvl:''):s.dg?clock(s.dg.total):s.phase==='play'?(infinite?'∞':mins+':'+String(rem).padStart(2,'0')):s.mode==='team'?'Đấu Đội':(s.target===1?'Sinh tồn':(s.target||5)+' điểm'));
  $('time').title=s.dg?'Thời gian của cả chuyến đi':infinite?'Vô hạn thời gian':'';

  const player=s.players[me];
  slots(s,player);
  const gun=player&&Engine.gunOf(player);

  const outOfZone=s.zone&&player?.alive&&Math.hypot(player.x-s.zone.x,player.y-s.zone.y)>s.zone.r;
  const hasMap=mode!=='shared'||mapOpts.cols>15||mapOpts.rows>9;
  const hunter=Engine.SKILLS?.[player?.tankId]==='leap', charger=gun?.charge;
  const engineer=Engine.SKILLS?.[player?.tankId]==='drone';
  const blade=Engine.SKILLS?.[player?.tankId]==='dash';
  const puppeteer=Engine.SKILLS?.[player?.tankId]==='puppet';
  const knight=Engine.SKILLS?.[player?.tankId]==='guard';
  const chakram=Engine.SKILLS?.[player?.tankId]==='orbit';
  const bare=!!Explore.bare(s.tale),raw=Explore.unskilled(s.tale);   // no weapon in the hand: nothing to aim, nothing to load, and no Q; raw: the hands do not know its skill yet, so no Q either (school.js: before the first roll)
  $('battle').toggleAttribute('data-bare',bare);
  const keysHint=bare?'WASD để đi · E để xem, hỏi, mở':player?.gun&&player.roll?'WASD để đi · Chuột ngắm, giữ để bắn · R nạp · Giữ hướng + Q để Lướt':raw?'WASD để đi · Chuột ngắm, giữ để bắn · R nạp':chakram?'WASD để đi · Nhấp ném vòng đao (bay thẳng rồi tự quay về, mỗi lần ném cứa mỗi địch một lần) · Giữ Q ngắm: 3 vòng xoay quanh chặn đạn, Q nữa toả hình quạt':knight?'WASD để đi · Giữ chuột đứng yên chém 3 phát kiếm khí (phát 3: Excalibur!) rồi hồi chiêu · Q dựng đại khiên 4s hấp thụ đạn to dần, Q nữa kích nổ sóng xung kích':puppeteer?'WASD để đi · Nhấp chém dao ngắn · Giữ tụ ném 1 dao (rồi nạp lại) · Q gọi rối 20s (Q 1-2 bay chém, Q 3 nhảy khoan đất, hồi 6s rồi Q lại)':blade?'WASD để đi · Giữ chuột chém liên hoàn (nhát 3 xoay tròn, chém sau lưng mạnh hơn) · Q lướt 2 nhịp, Q lần 3 về chỗ cũ':hunter?'WASD để đi · Nhấp chém · Giữ chuột gồng lao, thả ném · R chế lao · Q bay lên, Q nữa đâm xuống':
    engineer?'WASD để đi · Chuột ngắm bắn cầu · R nạp pin · Q lái drone (click bắn, Q nữa nổ)':'WASD để đi · Chuột ngắm · R nạp · Giữ Q ngắm, thả để lăn né';
  const thumb='Kéo bên trái để đi · '+(bare?'nút lớn để xem, hỏi, mở':player?.gun&&player.roll?'giữ nút lớn bắn, tự ngắm · kéo cần rồi chạm Q để Lướt':raw?'giữ nút lớn bắn, tự ngắm · kéo nút lớn để ngắm tay':chakram?'nút lớn ném vòng đao, tự ngắm · Q vòng hộ thân, Q nữa toả quạt':knight?'giữ nút lớn chém 3 phát (phát 3 Excalibur) · Q dựng khiên hút đạn, Q nữa kích nổ':puppeteer?'chạm nút lớn chém dao, giữ rồi thả để ném · Q gọi rối':blade?'giữ nút lớn chém liên hoàn · Q lướt 2 nhịp, Q lần 3 về chỗ cũ':
    hunter?'chạm nút lớn chém, giữ gồng rồi thả để ném · Q bay lên, Q nữa đâm xuống':engineer?'giữ nút lớn bắn · Q lái drone, Q nữa cho nổ':'giữ nút lớn bắn, tự ngắm · kéo nút lớn để ngắm tay · Q lăn né');
  // The school names only the keys one has learnt there so far (school.js).
  let hint=Opening.keys?.(s.tale,touch.matches)??(touch.matches?thumb:keysHint+(hasMap?' · M bản đồ':''));
  let color='', tip=s.dg&&s.phase==='play'?dungeonTip(s,player):s.tale&&(s.tale.held||s.tale.ask)?taleTip(s,player):innPick?[innPick.on?'Enter chọn · ← → xem người khác · Esc xem cả quán':'Bấm vào một tướng để xem, rồi chọn · ← → cũng được','#ffe27a']:isCamp&&!skillHold&&(!s.tale||innSpot)?[innSpot?(touch.matches?'Nút bàn tay: ':'Bấm E: ')+innSpot.act.toLowerCase()+(innSpot.name?' · '+innSpot.name:''):(touch.matches?'Kéo bên trái để đi':'WASD để đi')+' · tới gần đồ vật hay người là dùng được · Cô Mận giữ sổ việc, cổng mở theo màu của việc',innSpot?'#ffe27a':'']:null;
  const myDrone=player?.piloting?s.missiles.find(m=>m.drone&&m.owner===me):null;
  if(tip)[hint,color]=tip;
  else if(mode!=='shared'&&!player.alive)hint=s.mode==='team'&&player.wait>0&&s.phase==='play'?'Hồi sinh sau '+Math.ceil(player.wait)+'s ở căn cứ đội mình…':'Đang theo dõi trận đấu…';
  else if(s.mode==='team'&&s.overtime&&s.phase==='play'){hint='HIỆP PHỤ · mạng kế tiếp quyết định trận đấu!';color='#ffcf40';}
  else if(s.phase==='lobby'){hint='Sảnh chờ · máy bay cất cánh sau '+Math.ceil(s.time)+'s · ở đây không ai mất máu';color='#ffcf40';}
  else if(player.air==='plane'&&player.alive){
    color='#ffcf40';
    hint=s.plane&&s.plane.t<s.plane.open?(s.tale?'Ở mép cửa máy bay · tới đảo thì nhảy':'Trên máy bay · cửa mở khi bay vào đảo'):
      touch.matches?'Trên máy bay · chạm nút lớn để nhảy dù':'Trên máy bay · bấm chuột, Space hoặc Q để nhảy dù · M xem bản đồ';
  }else if(player.air==='chute'&&player.alive){
    color='#9be1ff';
    const falling=(1-(player.alt??0))*Engine.CHUTE.time<Engine.CHUTE.fall;
    hint=(falling?'Rơi tự do · ':'Đang lượn dù · ')+(touch.matches?'cần trái bẻ lái':'WASD bẻ lái')+' · chạm đất sau '+Math.ceil((player.alt??0)*(Engine.CHUTE?.time||6.5))+'s';
  }
  else if(skillHold&&player.alive){
    color=skillHold.cancel?'#ff7070':'#9be1ff';
    hint=skillHold.cancel?'Thả tay để huỷ chiêu':skillHold.touch?'Kéo nút Q để ngắm · thả tay dùng chiêu · kéo vào ✕ để huỷ':'Đang ngắm chiêu · chuột chỉ hướng · thả Q để dùng · chuột phải để huỷ';
  }
  else if(outOfZone){hint='NGOÀI VÒNG BO! Hãy chạy vào vùng an toàn!';color='#64f4ff';}
  else if(mode!=='shared'&&s.missiles.some(m=>m.target===me&&!m.drone)){
    hint='Tên lửa đang đuổi bạn!';color='#fb923c';
  }else if(s.hearts&&player.alive&&player.invuln>0.3){
    color='#ff4d6a';
    hint='Mất 1 tim · bất tử '+Math.ceil(player.invuln)+'s, đạn bay xuyên qua';
  }else if(player.piloting&&player.alive){
    const rem=myDrone?Math.max(0,(Engine.DRONE?.life||10)-(myDrone.age||0)):0;
    const dMax=myDrone?.maxHp||Engine.DRONE?.hp||3;
    const dHp=myDrone&&Number.isFinite(myDrone.hp)?myDrone.hp:dMax;
    color=dHp<=1?'#ff5268':'#5fd2ff';
    hint=(touch.matches?'Đang lái Drone · Trái bay · Phải bắn · Chạm Q nổ ngay':'Đang lái Drone · WASD bay · Nhấp chuột bắn · Q kích nổ ngay')+` · Máu ${dHp}/${dMax} (nổ sau ${Math.ceil(rem)}s)`;
  }else if(player.air&&player.alive){
    color=player.air==='drillUp'||player.air==='drillDown'?'#ffe39e':'#64f4ff';
    hint=player.air==='drillUp'||player.air==='drillDown'?'Hợp Kích Mũi Khoan · Rối & Chủ cùng đâm xuống đất!':
      player.air==='down'?'Thiên Thương Giáng!':
      (touch.matches?'Trên trời · cần trái chọn chỗ (hoặc kéo nút Q), chạm Q để đâm xuống':'Trên trời · nhấn Q lần nữa để đâm xuống chỗ chuột')+
      (player.air==='hover'?' · tự đâm sau '+Math.ceil(player.skillTime)+'s':'');
  }else if(player.reload>0&&player.alive&&!(puppeteer&&player.puppet)){
    color=engineer?'#5fd2ff':puppeteer?'#c084fc':'#fb923c';
    hint=hunter?'Đang vót & buộc lao mới · nhấp nhanh vẫn chém được':puppeteer?'Đang rút & quấn chỉ dao mới · nhấp nhanh vẫn chém dao được':engineer?'Đang thay lõi năng lượng'+(player.skillCd>0?'':' · Q vẫn lái drone được'):'Đang thay băng đạn'+(player.skillCd>0||raw?'':player.roll?' · Q Lướt là đầy lại':' · Q Lăn Né nạp ngay');
  }else if(player.skillTime>0){
    const pupDash=player.dash==='puppet1'||player.dash==='puppet2';
    color=pupDash?'#ffe39e':'#64f4ff';
    hint=pupDash?(player.dash==='puppet1'?'Hợp Kích 1 · Rối & Chủ cùng bay chém! (Q lần nữa chém tiếp)':'Hợp Kích 2 · Rối & Chủ cùng bay chém! (Q lần 3 nhảy trời khoan đất)'):player.dash?'Ảnh Bộ · lướt xuyên qua địch!':(player.roll?'Lướt':'Lăn Né')+' · đạn bay xuyên qua người!';
  }else if(puppeteer&&player.alive&&player.puppet){
    const m=player.puppet, P=Engine.PUPPET;
    if(player.charge>0){
      const full=player.charge>=P.needleTime-1e-6;
      color=full?'#4ef27a':'#c084fc';
      hint=full?'Kim Độc Khổng Lồ đầy · thả để bắn xuyên địch!':player.charge<P.needleTap?'Thả ngay: rối vươn tay chém xa · giữ tiếp: tụ kim độc khổng lồ':'Đang tụ 1 cây kim độc lớn trong miệng rối · thả để bắn!';
    }else{
      color='#e2c27a';
      const step=m.combo||0;
      const qNext=m.comboCd>0.25?'Q hồi '+Math.ceil(m.comboCd)+'s':step===0?'Q1: cùng bay chém':step===1?'Q2: chém tiếp':'Q3: nhảy trời khoan đất!';
      hint=m.rise>0?'Đang kéo dây triệu hồi Con Rối…':
        'Nhấp: rối vươn tay chém xa · Giữ: kim độc lớn · '+qNext+' · còn '+Math.ceil(m.time)+'s · rối '+Math.max(0,Math.ceil(m.hp))+'/'+P.hp;
    }
  }else if(chakram&&player.alive&&player.orbit>0){
    color='#f0b46e';
    hint='Vòng Đao Hộ Thân · chặn đạn & cứa địch đứng sát · '+(touch.matches?'chạm Q':'thả Q')+' để toả 3 vòng theo hướng ngắm · tự toả sau '+player.orbit.toFixed(1)+'s';
  }else if(knight&&player.alive&&player.guard>0){
    const G=Engine.GUARD, n=player.guardCharge||0, full=n>=G.heartCharge;
    color=full?'#fff3b8':'#e0bb5c';
    hint='Đại Khiên hấp thụ (còn '+player.guard.toFixed(1)+'s) · đã hấp thụ '+n+'/'+G.max+' · '+(touch.matches?'chạm Q':'nhấn Q')+' để kích nổ sóng xung kích!';
  }else if(knight&&player.alive&&player.rest>0){
    color='#e0bb5c';
    hint='Đang hồi kiếm khí · sẵn sàng sau '+player.rest.toFixed(1)+'s (Q vẫn dựng khiên được)';
  }else if(knight&&player.alive&&player.combo===2&&player.comboTime>0){
    color='#fff3b8';
    hint='Nhát thứ 3 sẵn sàng · EXCALIBUR chém từ trên trời xuống!';
  }else if(puppeteer&&player.alive&&player.recover>0){
    color='#ff8095';
    hint='Rối gãy · choáng!';
  }else if(blade&&player.alive&&player.shadowTime>0){
    color=player.dashLeft>0?'#64f4ff':'#8fb7d5';
    hint=player.dashLeft>0
      ?(touch.matches?'Chạm Q':'Nhấn Q')+' lần 2 để lướt tiếp · còn '+player.shadowTime.toFixed(1)+'s'
      :(touch.matches?'Chạm Q':'Nhấn Q')+' lần 3 để biến về vị trí ban đầu · còn '+player.shadowTime.toFixed(1)+'s';
  }else if(blade&&player.alive&&player.combo===2&&player.comboTime>0){
    color='#bfe6ff';
    hint='Chém tiếp: nhát xoay tròn, chém rơi cả đạn quanh mình';
  }else if(charger&&player.charge>0&&player.alive){
    const full=player.charge>=charger.time-1e-6;
    color=full?'#fff2a6':puppeteer?'#e2c27a':'#8ee2be';
    hint=puppeteer
      ?(full?'Tụ đầy 3 dao mạnh · thả để ném!':player.charge<charger.tap?'Thả ngay để chém dao · giữ tiếp để tụ ném 3 dao':'Đang tụ lực 3 dao · thả để ném về phía trước')
      :(full?'Gồng đầy: lao bay thẳng tới tường, '+charger.damage+' sát thương, xuyên 2 người · thả để ném':
        player.charge<charger.tap?'Thả ngay để chém · giữ tiếp để gồng ném':'Đang gồng · ném nhẹ lao rơi sớm, giữ lâu bay xa và mạnh hơn');
  }else if(player.power&&bonuses[player.power]){
    color=bonuses[player.power][1];
    hint=bonuses[player.power][0]+' · '+(player.powerTime>0?Math.ceil(player.powerTime)+'s':
      touch.matches?'Kéo ngắm, thả bắn':'Nhấp để bắn');
  }
  $('keys').style.color=color;
  // A phone says how it is played at the start, then only what cannot wait: the buttons show the rest.
  if(padOn)$('keys').classList.toggle('hush',!(performance.now()-startedAt<9000&&s.phase!=='lobby'&&!player.air||!isCamp&&(tip||!player.alive&&s.mode!=='team'||outOfZone||skillHold||player.piloting||s.missiles.some(m=>m.target===me&&!m.drone))));
  put('keys',hint);
}

// A guest moves its own hero at once, by the host's rules: on the ground, or falling and gliding.
function foretell(p,command,dt){
  if(p.air==='chute')Engine.glide(p,command,dt,state.worldW,state.worldH);
  else{
    const {x,y}=p,dry=state.plan?.dry||'';
    Engine.movePlayer(p,command,dt,state.walls,mapOpts.speedMul||1,state.terrain,state.cols);
    // Deep water, the edge of the world: the host puts you back, so do not even seem to walk there.
    if(state.plan?.land&&!p.air){const g=state.terrain?.[Math.floor(p.x/64)+Math.floor(p.y/64)*state.cols]||'';if(g==='v'||g&&dry.includes(g)){p.x=x;p.y=y}}
  }
}
function reconcile(){
  const real=state.players[me];
  // While a line is read the world waits; thrown by a pad, you fly where it sends you.
  if(state.phase!=='play'||!real.alive||previous?.round!==state.round||state.tale?.held||real.hop){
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
    if(dt>0)foretell(next,entry.command,dt);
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
  foretell(predicted,mine,dt);
  const factor=Math.exp(-dt*22);
  errorX*=factor;errorY*=factor;
}
function interpolate(t){
  if(!previous||previous.round!==state.round||(state.phase!=='play'&&state.phase!=='lobby'))return state;
  const ratio=Math.max(0,Math.min(1,(t-lastFrame)/40));
  const smooth=(p,q)=>{
    // No slide across the map after a teleport gate (or a respawn): jump straight there.
    if(!q||Math.abs(p.x-q.x)+Math.abs(p.y-q.y)>120)return p;
    const v={...p,x:q.x+(p.x-q.x)*ratio,y:q.y+(p.y-q.y)*ratio};
    if(p.air==='chute'&&q.air==='chute')v.alt=q.alt+(p.alt-q.alt)*ratio;
    if('a' in p){const delta=p.a-q.a;v.a=q.a+Math.atan2(Math.sin(delta),Math.cos(delta))*ratio}
    return v;
  };
  return Wire.glide({...state,players:state.players.map((p,i)=>i===me&&predicted?
      {...predicted,x:predicted.x+errorX,y:predicted.y+errorY}:smooth(p,previous.players[i])),
    plane:state.plane&&previous.plane?smooth(state.plane,previous.plane):state.plane,
    missiles:state.missiles.map(p=>smooth(p,previous.missiles.find(q=>q.id===p.id))),
    bullets:state.bullets.map(p=>smooth(p,previous.bullets.find(q=>q.id===p.id)))},previous,ratio);
}

let lastTime=0,testSpeed=1,simTime=0;
const told=new Set();
// One step of the match, one picture. An error in it costs that picture, never the match: the
// next one is asked for all the same. The error still reaches the console, once.
function loop(now){
  if(!playing||finished)return;
  let over=false;
  try{over=turn(now)}catch(e){
    arena.mend();
    if(!told.has(e.message)){told.add(e.message);setTimeout(()=>{throw e})}
  }
  if(!over&&playing&&!finished)frame=requestAnimationFrame(loop);
}
function turn(now){
  const rawDt=Math.min(.1,Math.max(0,(now-lastTime)/1000));
  lastTime=now;
  const inTest=Boolean(engine&&(mapOpts.mode==='test'||mapOpts.bossTest));
  const dt=inTest?rawDt*testSpeed:rawDt;
  if(!paused){
    if(inTest)simTime+=dt;
    const mine=innPick?{}:input(0);   // nobody to move yet
    if(engine){
      const inputs=remoteInputs.map((v,i)=>{
        if(now-inputAt[i]>600)return {};
        if(state.phase==='play')ack[i].elapsed+=dt;
        const fire=v.fire||remoteTaps[i];
        const skill=v.skill||remoteSkillTaps[i];
        const reload=v.reload||remoteReloadTaps[i];
        const skillA=Number.isFinite(v.skillA)?v.skillA:skill?remoteSkillA[i]:undefined;
        remoteTaps[i]=false;
        remoteSkillTaps[i]=false;
        remoteReloadTaps[i]=false;
        remoteSkillA[i]=undefined;
        return {...v,fire,skill,reload,skillA};
      });
      inputs[0]=mine;
      if(mode==='shared')inputs[1]=input(1);
      if(mapOpts.bossTest&&bossGodMode&&state?.players?.[0]){
        const meP=state.players[0];
        if(meP.alive){meP.hp=meP.maxHp;meP.invuln=Math.max(meP.invuln||0,0.3);}
      }
      engine.step(dt,inputs);
      // Chạy Bo online: newcomers are seated while the waiting yard is open (not in its last seconds).
      if(net?.isHost)net.setLobby(state.phase==='lobby'&&state.time>2&&mapOpts.mode==='royale'&&!mapOpts.story);
      if(net&&(now-lastSend>=30||state.phase==='end')){
        state.ack=ack;
        net.sendState(state);lastSend=now;
      }
    }else{
      guestStep(mine,now,dt);
    }
    if(state){
      if(mapOpts.mode==='camp')innStep(now);
      if(state.tale)state.tale.near=Tale.within(state,me);
      arena.draw(engine?state:interpolate(now),mode==='shared'?-1:me,dt,inTest?simTime:now/1000);
      hud(state);
      if(state.tale){
        TaleUI.sync(state,{dt,sound:n=>{sound(n==='noi'?'chu':n);if(n==='giatminh')buzz([40,20,260]);if(n==='dapkinh')buzz([90,45,30]);if(n==='tim')buzz([16,130,10,300,16,130,10])},hero:state.players[me].tankId,me,press,pick:answer,off:!!state.dg?.intro});
        // A long search is written down as it goes: whoever stops in the middle opens the same drawers only once.
        if(engine&&state.tale.save&&state.tale.save!==keptAt&&now-keptWhen>1500&&!finished&&state.phase==='play'&&!state.tale.onto){keptAt=state.tale.save;keptWhen=now;journey.guild.saga[state.tale.quest]={part:mapOpts.part||0,bag:Saga.clean(engine.tale.bag)};huntSave()}
        if(engine&&state.tale.onto&&!finished){turnPage();return true}
      }
      // A rustle stepping into a bush, a splash stepping into water (your own hero only).
      const meP=mode==='shared'?null:state.players[me];
      const ground=meP?.alive&&meP.air!=='plane'&&meP.air!=='chute'&&state.terrain?state.terrain[Math.floor(meP.x/64)+Math.floor(meP.y/64)*state.cols]||'':'';
      if(ground!==lastGround){if(ground==='b')sound('bush');else if(ground==='w')sound('splash');lastGround=ground;}
      if(state.phase==='end'){result();return true}
    }
  }
}
})();
