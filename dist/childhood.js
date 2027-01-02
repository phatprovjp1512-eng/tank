// Hội Thợ Săn, the opening, part 1: how it began. A boy of twelve and his sister of five at the stall their parents have just opened, two knocks in the
// night, one knock seven nights later, and the years after it: a note on a door, a bicycle, a telephone. No weapon and nothing to lose here; every scene has one thing
// the hands do (aim, draw a bolt, wash, write, pull a cable, pick up), and each of them comes back down in the dungeon with another meaning.
// All words are the owner's own: prototypes/hoi-tho-san/truyen/kich-ban-mo-dau.md. The rules of a place one walks through: explore.js. How it looks: childhood-art.js.
(() => {
  'use strict';
  const S = Tale.SCRIPTS, {KINDS} = Explore, {begin, gap, one} = Opening, T = 64, N = -Math.PI / 2, W = Math.PI, SOUTH = Math.PI / 2;
  Object.assign(Tale.WHO, {
    namnho: {name: 'Nam', pic: ['f', 'namnho'], color: '#ff9f8a'}, namlon: {name: 'Nam', pic: ['f', 'namlon'], color: '#ff9f8a'}, utnho: {name: 'Út', pic: ['f', 'utnho'], color: '#a8ec86'}, utlop: {name: 'Út', pic: ['f', 'utlop'], color: '#a8ec86'}, utmuoimot: {name: 'Út', pic: ['f', 'utmuoimot'], color: '#a8ec86'},
    bap: {name: 'Ba', pic: ['f', 'ba'], color: '#ffc08a'}, mah: {name: 'Má', pic: ['f', 'ma'], color: '#9fe6b4'}, ngoai: {name: 'Ngoại', pic: ['f', 'ngoai'], color: '#e4c8f4'}, thoanh: {name: 'Chú Thợ Ảnh', pic: ['f', 'thoanh'], color: '#e8d8a8'}
  });

  // ==== The places =======================================================================================
  for (const [w, h, l] of [[4, 1, 'quaydo'], [2, 1, 'tuthap bepcui'], [3, 1, 'bovan'], [1, 1, 'lunuoc ghemay thungsam'], [5, 2, 'xekhach']]) for (const k of l.split(' ')) KINDS[k] = {w, h};
  for (const k of 'bangbong cuaque cuahien bongden cuasoque phongnen kegac cuagac todan0'.split(' ')) KINDS[k] = {wall: true};

  Explore.house('tuoitho', {
    name: 'Hồi Còn Ở Quê', start: 'dinh', bed: {room: 'dinh', x: 2, y: 5}, bare: 'tuoitho', green: 'tuoitho',
    rooms: {
      dinh: {name: '', w: 14, h: 8, look: 'sandinh', things: [['bangbong', 7, 0, {}], ['quaydo', 5, 1, {}], ['thungke', 7.15, 2.75, {if: 'ke'}], ['maychup', 10.4, 4.9, {}], ['xeke', 1.6, 2.2, {}], ['banche', 12.3, 2.5, {}]]},
      nha: {name: '', w: 11, h: 6, look: 'nhaque', things: [['cuaque', 4, 0, {id: 'cua0', if: '!he !mo'}], ['cuaque', 4, 0, {he: 1, if: 'he !mo'}], ['cuaque', 4, 0, {mo: 1, if: 'mo'}], ['cuasoque', 1.6, 0, {}], ['chieumung', 2, 3.97, {}], ['vachla', 7, 6, {}], ['bovan', 8, 2, {}], ['guocdep', 5.2, .7, {}]]},
      bep: {name: 'Bếp', w: 9, h: 6, look: 'bepque', things: [['bepcui', 0, 0, {}], ['tuthap', 6, 0, {id: 'tu', if: '!anhtu'}], ['tuthap', 6, 0, {id: 'tuanh', if: 'anhtu', anh: 1}], ['cuasoque', 4, 0, {}], ['ghedau', 3.31, 3.5, {cao: 9}], ['ghedau', 5.49, 3.5, {cao: 7}], ['banan', 4.4, 3.5, {if: '!dondi'}], ['banan', 4.4, 3.5, {if: 'dondi', don: 1}]]},
      hien: {name: '', w: 14, h: 7, look: 'hienque', things: [['cuahien', 5, 0, {}], ['bongden', 6.9, 0, {}], ['lunuoc', 9, 0, {}], ['xedap', 2.6, 3.4, {lat: 1, if: 'xelat'}], ['xedap', 6.6, 3.1, {if: 'xesua'}], ['bacthem0', 5, .5, {}], ['ghecao', 6.8, .62, {if: 'treoden'}]]},
      tiem: {name: 'Tiệm Ảnh Đầu Chợ', w: 8, h: 5, look: 'tiemanh', things: [['phongnen', 2.2, 0, {}], ['banphong', 5.4, 2.1, {}], ['maychup', 1.2, 3.1, {}]]},
      duong: {name: '', w: 14, h: 7, look: 'duongque', things: []},
      ben: {name: '', w: 13, h: 5, look: 'benxeque', things: [['xekhach', 4, 0, {}], ['bangbenxe', 1.6, 1.2, {}], ['ghecho', 11.4, 1.2, {}], ['xedap', 5.4, 3.1, {thap: 1, if: 'xeut !utngoi'}], ['tuixach', 7.85, 3.2, {if: 'tuidat'}], ['tuixach', 6.95, 3.4, {if: 'tuigan'}]]},
      gac: {name: '', w: 8, h: 5, look: 'gactiem', things: [['kegac', 5.6, 0, {if: '!comxuong'}], ['kegac', 5.6, 0, {if: 'comxuong', trong: 1}], ['cuagac', 2.2, 0, {}], ['chieugac', 2.4, 2.9, {}], ['ghemay', 7, 1, {}], ['thungsam', 0, 0, {}], ['thungsam', 7, 3, {}], ['hopcom', 3.2, 3.5, {if: 'comxuong !como'}], ['hopcom', 3.2, 3.5, {if: 'comxuong como', mo: 1}]]}
    },
    doors: [], path: [], goal: () => null, scenes: []
  });
  Places.MAKE.tuoitho = () => Explore.board('tuoitho', 'tuoitho'); Land.LANDS.tuoitho = {name: 'Hồi Còn Ở Quê', theme: 'tuoitho', trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true};

  // ==== What every scene needs ============================================================================
  // How the one who plays looks here: another age, and whatever the scene has him do. face(): the walking boy again.
  const wear = (t, o = {}) => { t.v.wear = {red: {...(t.v.wear?.red || {kind: 'namnho'}), ...o}}; };
  const act = (t, act = '', a, o = {}) => { const {kind} = t.v.wear.red; t.v.wear = {red: {kind, act, ...(a === undefined ? {} : {a}), ...o}}; if (act) t.pin(t.me, 900); };
  const free = t => { act(t); t.me.hop = null; };
  const NAMES = {ba: 'Ba', ma: 'Má', ngoai: 'Ngoại', utnho: 'Út', utlop: 'Út', utmuoimot: 'Út'};
  const nguoi = (t, h, kind, room, x, y, o = {}) => { const p = h.pt(room, x, y); return t.folk(kind, p.x, p.y, {kind, name: NAMES[kind] || '', speed: 130, straight: true, ...o}); };
  const di = function* (t, h, f, room, l, pace = 130) { for (const [x, y] of l) { const p = h.pt(room, x, y); yield* t.walk(f, p.x, p.y, pace); } };
  const turn = (f, a) => { f.a = a; };
  // Eyes shut, another place and another hour, eyes open. moc: what is written on the dark: the owner's own headings.
  function* canh(t, h, room, x, y, {moc = null, kind = 'namnho', a = SOUTH, secs = 2.1, on = [], off = []} = {}) {
    h.busy++; if (t.v.lids < 1) yield* t.lids(1, 0.6); t.calm?.(); t.v.look = null; t.v.folk = []; t.goal(''); t.v.wear = {red: {kind}}; h.clear(...off); h.set(...on); const p = h.pt(room, x, y); h.put(t.me, p.x, p.y); t.me.a = t.me.aimAngle = a; t.me.hop = null;
    t.v.moc = moc; yield* t.wait(moc ? secs + (moc[1] ? 1.2 : 0) : 0.5); h.busy--;
  }
  function* mo(t, secs = 0.9) { yield* t.lids(0, secs); t.v.moc = null; }
  // Something to do with E. giu: as long as the key is down, and what has been done stays done. The machine walks there by itself.
  function* lam(t, h, room, x, y, o) {
    const q = h.pt(room, x, y), me = t.me; if (t.auto || me.bot) { yield* t.run(me, q.x, q.y + 8, 210); me.hop = null; }
    const s = t.put({main: true, x: q.x, y: q.y, r: 66, ...(o.giu ? {secs: 1.2, keep: true} : {}), ...o}); while (!s.done) { o.moi?.(s.p); yield; } o.moi?.(1); return s;
  }
  // Written by hand while the key is down (childhood-art.js: viet).
  function* viet(t, h, room, x, y, k, o = {}) { yield* lam(t, h, room, x, y, {giu: true, ...o, moi: p => { t.v.viet = p > 0 ? {k, p} : null; }}); yield* t.wait(1.5); t.v.viet = null; }
  const at = (t, h, room, x, y, z = 1.35) => t.closeUp(h.pt(room, x, y), z);
  const angle = (p, q) => Math.atan2(q.y - p.y, q.x - p.x), off = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

  // ==== 1 · The stall in front of the temple ==============================================================
  function* DINH(t, h) {
    const d = t.d, me = t.me; yield* canh(t, h, 'dinh', 2.2, 5.3, {a: 0, moc: ['Sân đình, mười hai năm trước', 'Hồi còn ở quê, Nam mười hai tuổi, Út lên năm.'], off: ['ke', 'thaobong', 'sungban']});
    const B = nguoi(t, h, 'ba', 'dinh', 8.5, 0.86, {a: W}), M = nguoi(t, h, 'ma', 'dinh', 9.7, 1.75, {a: W}), U = nguoi(t, h, 'utnho', 'dinh', 6.2, 2.5, {look: 'sau'}), C = nguoi(t, h, 'thoanh', 'dinh', 10.9, 4.95, {a: W});
    d.e.emit('hoicho', h.pt('dinh', 7, 1), -1); yield* mo(t, 1.1); yield* t.wait(0.5);
    t.pic = 'traixanh'; yield* t.say('utnho', 'Trái xanh đó, anh Hai.'); t.pic = '';
    // He is let go at once; his father puts the crate down where he will need it.
    t.lesson('di', {n: 1}); let xong = false; t.also((function* () { yield* di(t, h, B, 'dinh', [[9.4, 0.9], [9.6, 2.7], [7.9, 2.9]], 170); turn(B, W); B.act = 'cui'; yield* t.wait(0.5); h.set('ke'); d.e.emit('datxuong', B, -1); yield* t.wait(0.4); B.act = 'dung'; xong = true; })());
    t.goal('Lại chỗ ba kê thùng'); const K = h.pt('dinh', 7.15, 2.8); if (t.auto || me.bot) { yield* t.until(() => xong, 8); yield* t.run(me, K.x, K.y, 200); me.hop = null; } yield* t.until(() => xong && gap(me, K) < 50); t.learnt(); t.goal('');
    yield* t.run(me, K.x, K.y, 160); act(t, 'dung', N, {look: 'sau', up: 36}); d.e.emit('buocxa', me, -1); turn(B, W); at(t, h, 'dinh', 7, 0.7, 1.12); yield* t.wait(0.9); t.lesson(); act(t, 'dung', undefined, {look: 'sau', up: 36, nham: 1, giu: 'sungtap'});
    yield* t.say('bap', 'Thở ra rồi hãy bắn. Con nín chi mà mặt đỏ ké vậy?');
    // The gun is not loaded: there is nothing to miss. It is enough that the muzzle finds the green one.
    t.goal('Đưa nòng súng vào trái bóng xanh'); const G = {x: 0, y: 0}, o = h.pt('dinh', 8.15, -0.62); let hold = 0, was = false; h.set('ngam');
    for (let u = 0; hold < 0.28 && u < 20; u += t.dt) {
      G.x = o.x + Math.sin(t.clock * 1.5) * 13; G.y = o.y; const from = {x: me.x, y: me.y - 56}, w = angle(from, G); if (t.auto || me.bot) me.a = me.aimAngle = w; t.v.ngam = {x: G.x, y: G.y, a: me.a};
      const I = h.keys[t.s.players.indexOf(me)] || {}; if (I.fire && !was) d.e.emit('cokho', me, -1); was = !!I.fire; hold = off(me.a, w) < 0.09 ? hold + t.dt : 0; yield;
    }
    t.goal(''); h.clear('ngam'); d.e.emit('trung0', G, -1); U.look = ''; yield* di(t, h, U, 'dinh', [[6.62, 2.95]], 190); turn(U, 0); U.giu = 'niuao'; t.emote('giat', me, 1.1); act(t, 'dung', W, {up: 36, giu: 'sungtapxuoi'}); yield* t.wait(0.5); t.v.ngam = null;
    yield* t.say('utnho', 'Khoan! Anh bắn bể rồi sao em đem về?'); yield* t.say('namnho', 'Vậy nãy giờ em kêu anh bắn cái gì?'); yield* t.say('utnho', 'Em kêu anh lấy giùm.'); U.giu = '';
    // Father takes it off the board and ties it to her hand.
    t.emote('im', B, 1.1); yield* t.wait(0.8); yield* di(t, h, B, 'dinh', [[9.6, 2.7], [9.5, 0.9], [8.2, 0.86]], 210); B.look = 'sau'; yield* t.wait(0.35); h.set('thaobong'); d.e.emit('nhatdo', B, -1); B.look = ''; B.giu = 'bongxanh'; yield* t.wait(0.3);
    yield* di(t, h, B, 'dinh', [[9.5, 0.9], [9.6, 3.6], [6.1, 3.75]], 210); turn(B, -0.6); turn(U, SOUTH); B.act = 'cui'; yield* t.wait(0.7); B.giu = ''; U.giu = 'bongxanh'; B.act = 'dung'; t.emote('vui', U, 1); d.e.emit('cotday', U, -1); act(t, 'dung', SOUTH, {up: 36}); yield* t.wait(0.6);
    yield* di(t, h, M, 'dinh', [[8.3, 2.75]], 140); turn(M, W); M.act = 'lam'; M.giu = 'soghi'; d.e.emit('giay', M, -1); yield* t.wait(0.5);
    yield* t.say('mah', 'Mới mở hàng mà cho rồi. Để má ghi sổ. Ai thiếu má trái này?'); yield* t.say('utnho', 'Ba.');
    // Father turns round with his mouth open, mother laughs into the boy's shoulder, and the man with the camera presses.
    M.act = 'dung'; M.giu = ''; t.also(di(t, h, M, 'dinh', [[7.7, 2.98]], 120)); turn(B, 0); t.emote('giat', B, 1); turn(C, W); yield* t.wait(0.45); M.act = 'vui'; d.e.emit('chop', C, -1); h.set('loe'); yield* t.wait(0.5); h.clear('loe');
    t.pic = 'anhgoc'; yield* t.say('ke', 'Trong tấm ảnh, ba còn đang há miệng, má cười gục lên vai Nam. Trái xanh che mất nửa mặt Út.'); t.pic = '';
  }

  // ==== 2 · Two knocks ====================================================================================
  function* KHUYA(t, h) {
    const d = t.d, me = t.me; yield* canh(t, h, 'nha', 1.95, 2.6, {moc: ['Khuya hôm đó'], on: ['dem'], off: ['he', 'mo', 'mua', 'sang']});
    const G = nguoi(t, h, 'ngoai', 'nha', 9, 2.62, {act: 'nam', a: W, giu: 'men0'}), U = nguoi(t, h, 'utnho', 'nha', 1.95, 3.66, {act: 'nam', a: W, giu: 'men0'}); act(t, 'nam', W, {giu: 'men0'}); at(t, h, 'nha', 3.4, 1.7, 1.45); yield* mo(t);
    yield* t.say('ke', 'Ngoại đã dắt hai đứa về nhà trước. Bên kia tấm vách, ngoại ngủ trên bộ ván.', 'Nam nằm sát cửa, hai mắt mở thao láo.');
    const door = h.pt('nha', 4, 0), go = function* () { d.e.emit('gomot', door, -1, 'cua'); h.set('rungthen'); yield* t.wait(0.4); h.clear('rungthen'); };
    yield* go(); act(t, 'nam', W, {giu: 'men1'}); yield* t.wait(1.2); yield* t.say('utnho', 'Anh Hai, ba về kìa.'); yield* t.say('namnho', 'Suỵt. Để coi bữa nay ba nói gì.'); yield* t.wait(0.7); yield* go(); yield* t.wait(0.7); yield* t.say('bap', 'Chủ nhà ơi, còn chỗ ngủ hông?');
    // He gets up. The bolt is his to draw.
    const s = h.pt('nha', 3.2, 2.2); h.put(me, s.x, s.y); free(t); t.backOff(); t.goal('Kéo then cửa'); const q = yield* lam(t, h, 'nha', 4, 0.72, {act: 'Kéo then gỗ', lit: 'nha'}); t.goal('');
    yield* t.run(me, q.x - 22, q.y + 4, 190); act(t, 'dung', N, {look: 'sau'}); d.e.emit('thencua', door, -1); yield* t.wait(0.45); h.set('he'); at(t, h, 'nha', 4, 0.6, 1.55); yield* t.wait(0.5);
    yield* t.say('namnho', 'Mấy người?'); yield* t.say('bap', 'Hai. Có một người ngủ ngáy.'); yield* t.say('mah', 'Vậy cho cô vô. Để cái ông ngáy ở ngoài.');
    h.set('mo'); d.e.emit('cuakeo', door, -1); act(t, 'vui', SOUTH); U.act = 'dung'; const M = nguoi(t, h, 'ma', 'nha', 4.15, 0.5, {fade: 0}), B = nguoi(t, h, 'ba', 'nha', 4, 0.42, {fade: 0}); yield* t.run(me, h.pt('nha', 3.1, 1.1).x, h.pt('nha', 3.1, 1.1).y, 190); act(t, 'vui', 0);
    t.also(di(t, h, M, 'nha', [[4.5, 1.7]], 120)); U.speed = 220; yield* di(t, h, U, 'nha', [[3.4, 2.4], [4.05, 1.95]], 230); d.e.emit('cuoi', U, -1); turn(U, 0); turn(M, W); U.act = 'vui'; M.act = 'cui'; B.act = 'vui'; yield* t.wait(1.9);
  }

  // ==== 3 · Seven days later ==============================================================================
  function* NGAY28(t, h) {
    const d = t.d, me = t.me; yield* canh(t, h, 'hien', 12.6, 4, {a: W, moc: ['Bảy hôm sau, ngày 28'], on: ['chieu'], off: ['dem', 'he', 'mo', 'xelat', 'anhtu', 'dondi', 'sang', 'hienden', 'todan', 'xesua']}); wear(t, {giu: 'datxe'});
    const B = nguoi(t, h, 'ba', 'hien', 4.4, 1.5, {a: 0}); yield* mo(t); t.goal('Dắt xe vô sân'); const q = h.pt('hien', 3.6, 3.6); if (t.auto || me.bot) { yield* t.run(me, q.x + 20, q.y, 200); me.hop = null; } d.e.emit('sencot', me, -1); yield* t.until(() => gap(me, q) < 66); t.goal('');
    yield* t.run(me, q.x + 24, q.y, 150); yield* di(t, h, B, 'hien', [[2, 2.3], [1.8, 3.5]], 160); turn(B, 0); act(t, 'dung', W, {giu: 'datxe'}); yield* t.wait(0.3); d.e.emit('phanh', B, -1); t.emote('hoi', B, 1.1); yield* t.wait(1.1); act(t, 'dung', W); h.set('xelat'); d.e.emit('datxuong', B, -1); yield* t.wait(0.6);
    const Ng = nguoi(t, h, 'ngoai', 'hien', 13.5, 4.2, {fade: 0, a: W, giu: 'giodo'}); yield* di(t, h, Ng, 'hien', [[10.4, 4.2]], 190); t.emote('hoi', Ng, 0.9);   // calls from the lane, on her way in
    yield* t.say('ngoai', 'Phước ơi, cho má gởi cái giỏ.'); yield* t.say('bap', 'Để đây, sáng mai ba làm cho.'); t.also(di(t, h, B, 'hien', [[4.6, 4.3], [9.6, 4.4]], 190)); yield* t.wait(1.7);
    // The kitchen: the picture, a pen, and what is drawn on the balloon.
    yield* canh(t, h, 'bep', 6.9, 3.9, {a: W, on: ['chieu']}); const M = nguoi(t, h, 'ma', 'bep', 3.36, 3.3, {act: 'ngoi', a: 0}), U = nguoi(t, h, 'utnho', 'bep', 5.44, 3.3, {act: 'ngoi', a: W}); at(t, h, 'bep', 4.5, 2.9, 1.4); act(t, 'dung', W); M.giu = 'but'; yield* mo(t);
    d.e.emit('kyten', M, -1); t.pic = 'anhghi'; yield* t.say('ke', 'Trong bếp, má ghi dưới ảnh “Cả nhà mình, tối khai trương”.', 'Nét ngang chữ t trong chữ “tối” kéo tới tận chữ i. Út lấy móng tay cạy trái bóng trên ảnh.');
    yield* t.say('utnho', 'Má, gỡ ra coi mặt con được hông?'); yield* t.say('mah', 'Đưa má coi.'); d.e.emit('kyten', M, -1); t.pic = 'anhnha'; yield* t.say('ke', 'Má vẽ thêm con mắt và cái miệng lên trái bóng. Út lắc đầu. Má cười, cúi xuống vẽ thêm.'); t.pic = '';
    const Q = nguoi(t, h, 'ba', 'bep', 0.9, 4.6, {a: 0, fade: 0}); yield* t.wait(0.4); yield* t.say('bap', 'Hạnh ơi, đi em!'); M.act = 'dung'; const G = nguoi(t, h, 'ngoai', 'bep', 0.7, 5.2, {a: 0, fade: 0, giu: 'goi'}); t.also(di(t, h, G, 'bep', [[2.3, 5]], 90));
    t.also((function* () { yield* t.wait(0.4); Q.act = 'vui'; d.e.emit('thedong', Q, -1); yield* t.wait(0.8); Q.act = 'dung'; })()); yield* di(t, h, M, 'bep', [[3.3, 2.4], [6.6, 1.5]], 150); M.look = 'sau'; yield* t.wait(0.4); h.set('anhtu'); M.giu = ''; d.e.emit('giay', M, -1); yield* t.wait(0.5); M.look = '';
    yield* t.say('ke', 'Như mọi tuần, ngoại ôm gối qua. Ba đeo một tấm thẻ đồng vào cổ. Má cất bút và tấm ảnh lên nóc tủ.');
    turn(M, W); yield* t.say('mah', 'Út ơi, vô ăn cơm! Hai, rửa tay cho em giùm má nghen.'); yield* t.say('namnho', 'Ba má đi đâu nữa vậy?'); yield* t.say('mah', 'Ra bến chút. Con ăn trước với ngoại đi.');
    // At the jar. Behind them the two go down the lane, past the palms: nobody makes anything of it.
    yield* canh(t, h, 'hien', 6.4, 2.3, {a: 0, on: ['chieu']}); const U2 = nguoi(t, h, 'utnho', 'hien', 5.7, 2.5, {follow: me, near: 46, speed: 170, giu: 'taymuc'}), P = nguoi(t, h, 'ba', 'hien', 7.6, 5), Q2 = nguoi(t, h, 'ma', 'hien', 6.7, 5.1); yield* mo(t, 0.7);
    t.also((function* () { t.also(di(t, h, P, 'hien', [[10.6, 4.4], [13.7, 4.6]], 74)); yield* di(t, h, Q2, 'hien', [[9.8, 4.5], [13.1, 4.7]], 74); t.gone(Q2, true); t.gone(P, true); })());
    t.goal('Rửa tay cho Út'); let nuoc = 0; const l = yield* lam(t, h, 'hien', 9.5, 1.42, {act: 'Kỳ tay cho Út', giu: true, moi: p => { if (p > nuoc + 0.3) { nuoc = p; d.e.emit('rua', h.pt('hien', 9.5, 1), -1); } }}); t.goal(''); U2.follow = null; yield* t.run(me, l.x + 24, l.y + 10, 170); act(t, 'cui', W); yield* di(t, h, U2, 'hien', [[9.15, 1.6]], 190); turn(U2, 0); d.e.emit('rua', l, -1); yield* t.wait(1.1); U2.giu = ''; yield* t.until(() => !Q2.to, 6);
    yield* t.say('ke', 'Bên lu nước, Nam kỳ hai bàn tay dính mực của Út. Ngoài ngõ, ba má đi khuất sau hàng dừa nước.'); yield* t.wait(0.4);
  }

  // ==== 4 · One knock =====================================================================================
  function* GO(t, h) {
    const d = t.d, me = t.me; yield* canh(t, h, 'nha', 1.95, 2.6, {secs: 0.7, on: ['dem', 'mua'], off: ['chieu', 'he', 'mo', 'sang']}); const G = nguoi(t, h, 'ngoai', 'nha', 9, 2.62, {act: 'nam', a: W, giu: 'men0'}), U = nguoi(t, h, 'utnho', 'nha', 1.95, 3.66, {act: 'nam', a: W, giu: 'men0'}); act(t, 'nam', W, {giu: 'men0'}); at(t, h, 'nha', 3.4, 1.7, 1.45); d.e.emit('mualon', me, -1); yield* mo(t, 1.2);
    yield* t.say('ke', 'Đêm. Ngoại ngủ bên tấm vách. Mưa rơi lộp bộp trên lá chuối. Nam còn thức.'); const door = h.pt('nha', 4, 0); yield* t.wait(0.5); d.e.emit('gomot', door, -1, 'cua'); h.set('rungthen'); yield* t.wait(0.4); h.clear('rungthen'); yield* t.wait(0.3);
    act(t, 'nam', W, {giu: 'men1'}); yield* t.wait(1); yield* t.say('utnho', 'Ba má về chưa anh?'); yield* t.say('namnho', 'Về rồi. Ngủ đi.'); U.giu = 'men0 nham'; yield* t.wait(2.4);
    // Nothing more comes. The rain goes; the frogs begin.
    h.clear('mua'); d.e.emit('tanhmua', me, -1); yield* t.wait(1.4); d.e.emit('ech', me, -1); yield* t.say('ke', 'Mưa thưa dần. Tiếng ếch nhái nổi lên ngoài mương.'); const s = h.pt('nha', 3.2, 2.2); h.put(me, s.x, s.y); free(t); t.backOff();
    t.goal('Lại gần cửa'); const q = yield* lam(t, h, 'nha', 4, 0.72, {act: 'Ghé mắt nhìn qua khe', lit: 'nha'}); t.goal(''); yield* t.run(me, q.x - 16, q.y + 2, 170); act(t, 'dung', N, {look: 'sau'}); at(t, h, 'nha', 4, 0.6, 1.6); yield* t.wait(0.6);
    t.pic = 'khedem'; yield* t.say('ke', 'Sân tối om.'); h.clear('dem'); h.set('sang'); t.pic = 'khesang'; yield* t.say('ke', 'Vẫn góc nhìn ấy. Một vệt nắng rọi qua khe, cắt ngang mắt Nam.', 'Ngoài sân, hai bánh xe đạp chổng lên trời.'); t.pic = '';
    G.act = 'dung'; G.giu = ''; const g = h.pt('nha', 6.1, 1.9); G.x = g.x + 40; G.y = g.y; U.hide = true; t.backOff(); yield* di(t, h, G, 'nha', [[6, 1.9]], 90); act(t, 'dung', 0); turn(G, W); yield* t.say('ngoai', 'Hai ơi, hồi khuya con có nghe ai gõ cửa không?');
    d.e.emit('thencua', me, -1); t.emote('im', me, 1.6); yield* t.wait(1.5); yield* t.say('namnho', 'Dạ không.');
    // She goes to find somebody with a boat; the little one looks for them in every room there is.
    h.set('mo'); d.e.emit('cuakeo', door, -1); t.also((function* () { yield* di(t, h, G, 'nha', [[4.1, 0.6]], 190); t.gone(G, true); })()); yield* t.run(me, h.pt('nha', 5.4, 1.5).x, h.pt('nha', 5.4, 1.5).y, 170); act(t, 'dung', W);
    U.hide = false; U.act = 'dung'; U.giu = ''; yield* di(t, h, U, 'nha', [[2.8, 4.6], [6.2, 4.7]], 230); yield* t.wait(0.3); yield* di(t, h, U, 'nha', [[2.2, 4.8], [2.6, 1.4], [4.6, 1.5]], 230); turn(U, 0); yield* t.wait(0.5);
    yield* t.say('utnho', 'Anh Hai, anh nói ba má về rồi mà?'); t.emote('im', me, 1.8); yield* t.wait(1.8);
  }

  // ==== 5 · The paper on the door =========================================================================
  function* GIAY(t, h) {
    const d = t.d, me = t.me; yield* canh(t, h, 'hien', 4.7, 1.1, {moc: ['Chiều ngày thứ ba'], on: ['chieu', 'xelat'], off: ['dem', 'sang', 'mo', 'todan', 'hienden', 'treoden', 'chunhan']}); act(t, 'ngoi', SOUTH, {giu: 'doidep'}); const U = nguoi(t, h, 'utnho', 'hien', 6.2, 1.9, {speed: 220}); yield* mo(t);
    t.also((function* () { yield* t.wait(0.4); for (let k = 0; k < 2; k++) { d.e.emit('buocxa', h.pt('hien', 13, 4), -1); yield* di(t, h, U, 'hien', [[11.6, 4.3]], 240); turn(U, 0); yield* t.wait(1.2); yield* di(t, h, U, 'hien', [[6.2, 1.9]], 90); yield* t.wait(1.4); } })());
    yield* t.say('ke', 'Người trong xóm đã tìm dọc hai bờ sông, ở bến xe và mấy chợ lân cận.', 'Mỗi lần có tiếng chân ngoài ngõ, Út lại chạy ra.'); yield* t.until(() => !U.to, 8); yield* t.wait(0.6);
    // The picture down from the cupboard, and to the photographer with it.
    yield* canh(t, h, 'bep', 2.6, 4.6, {a: 0, on: ['anhtu', 'dondi']}); yield* mo(t, 0.7); t.goal('Lấy tấm hình trên nóc tủ'); const a = yield* lam(t, h, 'bep', 7, 1.45, {act: 'Lấy tấm hình', lit: 'nha'}); t.goal(''); act(t, 'dung', N, {look: 'sau'}); d.e.emit('giay', a, -1); yield* t.wait(0.4); h.clear('anhtu'); yield* t.wait(0.6);
    yield* canh(t, h, 'tiem', 4.2, 3.2, {a: 0}); const C = nguoi(t, h, 'thoanh', 'tiem', 6.4, 2.2, {a: W}), V = nguoi(t, h, 'utnho', 'tiem', 4.9, 3.35, {a: 0}); act(t, 'dung', 0); at(t, h, 'tiem', 5.2, 2.2, 1.45); yield* mo(t, 0.8); C.act = 'lam'; d.e.emit('giay', C, -1); yield* t.wait(0.9); C.act = 'dung';
    t.pic = 'anhche'; yield* t.say('ke', 'Chú thợ ảnh đặt hai miếng bìa lên tấm hình, che Nam với Út lại. Trong khung chỉ còn ba má.'); yield* t.say('utnho', 'Sao chú lấy hai đứa con ra?'); t.pic = ''; yield* t.say('namnho', 'Để chú phóng hình ba má bự lên. Người ta nhìn mới nhận ra.'); turn(V, W); yield* t.say('utnho', 'Vậy lỡ ba má cũng đi kiếm mình thì sao?'); t.emote('im', me, 1.5); yield* t.wait(1.5);
    // Back at the door. She does not want to leave it.
    yield* canh(t, h, 'hien', 7.6, 2.4, {a: W, on: ['todan', 'tatnang']}); const X = nguoi(t, h, 'utnho', 'hien', 3.9, 1.05, {act: 'ngoi', a: SOUTH}), G = nguoi(t, h, 'ngoai', 'hien', 10.8, 3.6, {a: W, giu: 'giodo'}); yield* mo(t, 0.8);
    yield* t.say('ke', 'Nam phụ ngoại dán giấy tìm người ở bến đò, ngoài chợ, rồi trước cửa nhà.', 'Đến lúc qua nhà ngoại, Út cứ ngồi lì trên bậc thềm.');
    t.goal('Viết dưới tờ giấy'); t.lesson('giu'); at(t, h, 'hien', 5.4, 1, 1.25); t.backOff(); yield* viet(t, h, 'hien', 5.5, 0.92, 'giaydan', {act: 'Giữ để viết', lit: 'nha'}); t.lesson(); t.goal(''); h.set('chunhan');
    act(t, 'dung', N, {look: 'sau'}); X.act = 'dung'; yield* di(t, h, X, 'hien', [[4.4, 2.6], [5.4, 3.2]], 130); X.look = 'sau'; yield* t.wait(0.9); X.look = ''; yield* di(t, h, X, 'hien', [[5.05, 1.5]], 150); turn(X, 0); X.giu = 'niuao'; act(t, 'dung', W); yield* t.say('utnho', 'Tối về sao đọc?'); X.giu = '';
    free(t); t.goal('Châm bóng đèn hiên'); const b = yield* lam(t, h, 'hien', 6.8, 0.95, {act: 'Kéo ghế, vặn lại bóng đèn', lit: 'nha'}); t.goal(''); h.set('treoden'); d.e.emit('keoghe', b, -1); yield* t.run(me, b.x, b.y - 8, 150); act(t, 'vui', N, {look: 'sau', up: 22}); at(t, h, 'hien', 5.9, 0.4, 1.5); yield* t.wait(1); d.e.emit('cotden', b, -1); h.set('hienden'); yield* t.wait(1.8);
  }

  // ==== 6 · The next year =================================================================================
  function* TUU(t, h) {
    const d = t.d, me = t.me; yield* canh(t, h, 'hien', 5.9, 3.5, {a: 0, moc: ['Mùa tựu trường năm sau'], on: ['hienden', 'todan', 'chunhan', 'bangkeo', 'xesua', 'tinhmo'], off: ['chieu', 'dem', 'xelat', 'treoden', 'tatnang', 'phanhan']}); const U = nguoi(t, h, 'utlop', 'hien', 7.03, 2.95, {a: W, giu: 'taylai'}); act(t, 'cui', 0); at(t, h, 'hien', 6, 1.4, 1.35); yield* mo(t, 1.1);
    yield* t.say('ke', 'Vẫn cái bóng đèn đó, còn sáng khi trời vừa hửng. Tờ giấy đã có thêm một lớp băng keo dán ngang chỗ rách.', 'Ba má vẫn bặt tin.'); t.backOff(); free(t); t.goal('Căng dây thắng'); let keo = 0;
    const s = yield* lam(t, h, 'hien', 6.2, 3.45, {act: 'Giữ để căng dây thắng', giu: true, lit: 'nha', moi: p => { if (p > keo + 0.24) { keo = p; d.e.emit('sencot', me, -1); } }}); t.goal(''); yield* t.run(me, s.x - 14, s.y, 140); act(t, 'cui', 0); at(t, h, 'hien', 6.6, 2.9, 1.5);
    h.set('banhquay'); yield* t.say('namnho', 'Bóp thử coi còn kẹt không.'); d.e.emit('phanh', U, -1); h.clear('banhquay'); h.set('phanhan'); yield* t.wait(0.7); act(t, 'ngoi', 0, {giu: 'nhot', don: 8}); yield* t.wait(0.7); yield* di(t, h, U, 'hien', [[7.2, 3.75], [6.6, 3.7]], 120); turn(U, W); U.giu = 'khan'; yield* t.wait(0.6);
    yield* t.say('namnho', 'Thôi, dơ khăn mới của em.'); yield* t.say('utlop', 'Anh ngồi yên coi. Bên kia còn nữa.'); act(t, 'ngoi', 0, {don: 8}); yield* t.wait(0.8); U.giu = '';
    const G = nguoi(t, h, 'ngoai', 'hien', 5, 0.8, {fade: 0, giu: 'goixoi'}); t.backOff(); yield* di(t, h, G, 'hien', [[5.2, 2.6]], 110); act(t, 'dung', N, {}); turn(G, 0.4); yield* t.wait(0.4); G.giu = ''; d.e.emit('nhatdo', G, -1);
    yield* t.say('ke', 'Ngoại đưa ra hai gói xôi. Nam nhét một gói vào cặp Út.', 'Út lấy sợi thun trên gói kia, cột ống quần anh lại cho khỏi mắc vào sên xe.');
    // To school, past the landing.
    yield* canh(t, h, 'duong', 7, 4.6, {on: ['tinhmo']}); t.v.wear = {red: {kind: 'namnho', fade: 0}}; t.pin(me, 900); const X = {k: 'choxe', x: h.pt('duong', 6.6, 4.7).x, y: h.pt('duong', 6.6, 4.7).y, dist: 0, ut: 'utlop', nam: 'namnho'}; t.v.choxe = X; at(t, h, 'duong', 6.9, 3.3, 1.3); d.e.emit('chuongxe', me, -1); let on = true; t.also((function* () { while (on) { X.dist += t.dt * 150; yield; } })());
    yield* mo(t, 0.9); yield* t.wait(3.2); X.ngoai = 1; yield* t.say('ke', 'Nam đạp xe chở em tới trường. Qua bến đò, Út ngoái lại nhìn tờ giấy dán trên cột.'); yield* t.wait(1.2); yield* t.lids(1, 0.7); on = false; t.v.choxe = null;
  }

  // ==== 7 · He goes to the city ===========================================================================
  function* LON(t, h) {
    const d = t.d, me = t.me; yield* canh(t, h, 'ben', 7.2, 3, {kind: 'namlon', a: W, moc: ['Nam mười tám tuổi, Út mười một'], on: ['xeut', 'utngoi', 'tuidat'], off: ['tuigan', 'tinhmo', 'chieu', 'dem']}); const U = nguoi(t, h, 'utmuoimot', 'ben', 5.4, 3.1, {a: 0, act: 'ngoi', giu: 'yenxe'}); act(t, 'dung', W); yield* mo(t);
    yield* t.say('ke', 'Học hết lớp mười hai, Nam lên thành phố học nghề sửa xe. Trước khi ra bến, anh dắt chiếc xe đạp cũ lại cho Út.'); yield* t.say('namlon', 'Anh hạ yên xuống rồi. Chống chân tới chưa?'); d.e.emit('datxuong', U, -1); h.clear('utngoi'); U.giu = ''; U.act = 'dung'; U.y += 6; yield* t.wait(0.8); free(t);
    t.goal('Xách túi lên'); const q = yield* lam(t, h, 'ben', 7.9, 3.4, {act: 'Xách túi', r: 56}); t.goal(''); h.clear('tuidat'); d.e.emit('nhacvk', q, -1); act(t, 'dung', 0, {giu: 'tuixach'}); yield* t.wait(0.5); act(t, 'dung', W, {giu: 'tuixach'});
    yield* t.say('utmuoimot', 'Anh đi rồi, chừng nào anh về?'); yield* t.say('namlon', 'Lãnh lương anh về.'); yield* t.say('utmuoimot', 'Bữa đó má cũng nói ra bến chút rồi về.'); d.e.emit('coixe', h.pt('ben', 6, 0), -1); t.emote('im', me, 1.6); yield* t.wait(1.7);
    free(t); wear(t, {giu: 'tuixach'}); t.goal('Đặt túi xuống'); const r = h.pt('ben', 6.2, 3.5); const p = yield* lam(t, h, 'ben', (r.x - h.pt('ben', 0, 0).x) / T, 3.5, {act: 'Đặt túi xuống', r: 74}); t.goal(''); yield* t.run(me, h.pt('ben', 6.4, 3.25).x, h.pt('ben', 6.4, 3.25).y, 150); act(t, 'dung', W); h.set('tuigan'); d.e.emit('datxuong', me, -1); yield* t.wait(0.5);
    yield* t.say('namlon', 'Bảy giờ tối nay, em mượn điện thoại ngoại nghen. Anh gọi về.'); U.act = 'vui'; yield* t.wait(0.9);
  }

  // ==== 8 · Seven in the evening ==========================================================================
  function* TOI(t, h) {
    const d = t.d, me = t.me; yield* canh(t, h, 'gac', 3.6, 3, {kind: 'namlon', a: 0, moc: ['Bảy giờ tối'], on: ['dem'], off: ['comxuong', 'como', 'mayxuong', 'mayreo']}); act(t, 'cui', 0); yield* mo(t); act(t, 'dung', 0); yield* t.wait(0.4); free(t);
    t.goal('Gọi về quê'); yield* lam(t, h, 'gac', 2.4, 3.2, {act: 'Bấm gọi về quê', r: 90}); t.goal(''); const s = h.pt('gac', 2.4, 3.1); yield* t.run(me, s.x, s.y, 150); act(t, 'ngoi', SOUTH, {giu: 'maynghe'}); at(t, h, 'gac', 3.4, 2, 1.35); d.e.emit('dienthoai', me, -1, 'goi'); yield* t.wait(1.6);
    yield* t.say('utmuoimot', 'Anh Hai hả? Ở trên đó sao rồi anh?'); act(t, 'ngoi', SOUTH, {giu: 'maynghe'}); yield* t.wait(0.7); yield* t.say('ke', 'Nam nhìn quanh. Một cái chiếu, một cây quạt bàn, hai thùng ruột xe.'); yield* t.say('namlon', 'Ở đây anh nằm một mình nguyên cái gác.');
    d.e.emit('goixa', h.pt('gac', 6, 5), -1); t.emote('giat', me, 0.9); yield* t.wait(0.8); yield* t.say('ke', 'Từ dưới nhà, chủ tiệm gọi xuống ăn. Nam nói vọng vào máy.'); yield* t.say('namlon', 'Út ơi, vô ăn cơm!'); yield* t.say('utmuoimot', 'Em nghe mà. Anh la chi dữ vậy?'); yield* t.wait(0.6); yield* t.lids(1, 0.9);
    yield* t.say('ke', 'Lãnh tháng lương đầu, Nam về thật. Lần sau anh đi, Út đạp xe chở giùm anh cái túi ra bến.', 'Tối nào anh cũng gọi, có bữa chỉ kịp kêu em vô ăn cơm.');
    // A late evening: this time it is she who calls.
    yield* canh(t, h, 'gac', 4.6, 2.2, {kind: 'namlon', a: 0, moc: ['Một tối tiệm đông khách'], secs: 1.7}); act(t, 'lam', 0); yield* mo(t); yield* t.wait(0.6); let nghe = false; h.set('mayreo'); t.also((function* () { while (!nghe) { d.e.emit('dienthoai', me, -1, 'reo'); yield* t.wait(1.7); } })());
    yield* t.wait(0.6); yield* t.say('ke', 'Gần chín giờ, Nam còn chưa kịp gọi thì điện thoại sáng lên. Trên màn hình là chữ “Ngoại”.'); free(t); t.goal('Nghe máy'); yield* lam(t, h, 'gac', 3, 3.1, {act: 'Nghe máy', r: 84}); nghe = true; h.clear('mayreo'); t.goal(''); yield* t.run(me, s.x, s.y, 170); act(t, 'ngoi', SOUTH, {giu: 'maynghe'}); at(t, h, 'gac', 3.4, 2, 1.35); yield* t.wait(0.6);
    yield* t.say('utmuoimot', 'Anh Hai, ăn cơm chưa?'); yield* t.say('namlon', 'Rồi.'); yield* t.say('utmuoimot', 'Ăn gì?'); t.v.look = {...h.pt('gac', 5, 0.4), z: 1.5}; yield* t.say('ke', 'Nam nhìn hộp cơm còn nguyên dây thun trên kệ.'); yield* t.say('namlon', 'Chút anh ăn.'); yield* t.say('utmuoimot', 'Anh lấy xuống ăn đi. Để máy đó.');
    t.backOff(); h.set('mayxuong'); free(t); t.goal('Lấy hộp cơm xuống'); const c = yield* lam(t, h, 'gac', 5.6, 0.9, {act: 'Lấy hộp cơm', lit: 'nha'}); h.set('comxuong'); d.e.emit('nhacto', c, -1); t.goal('Mở hộp cơm'); yield* lam(t, h, 'gac', 3.2, 3.5, {act: 'Tháo dây thun', r: 74}); t.goal(''); yield* t.run(me, s.x, s.y, 150); act(t, 'ngoi', SOUTH); at(t, h, 'gac', 3.2, 2.2, 1.45); yield* t.wait(0.3); d.e.emit('daythun', me, -1); h.set('como'); yield* t.wait(0.9);
    d.e.emit('keoghe', h.pt('gac', 3, 3), -1); yield* t.wait(0.7); yield* t.say('namlon', 'Em cũng chưa ăn hả?'); yield* t.say('utmuoimot', 'Em ăn rồi. Em ngồi đây với anh.'); yield* t.wait(0.7); yield* t.lids(1, 1.1);
  }

  const SCENES = [['dinh', DINH], ['khuya', KHUYA], ['ngay28', NGAY28], ['go', GO], ['giay', GIAY], ['tuu', TUU], ['lon', LON], ['toi', TOI]];
  Object.assign(Tale.CARDS, {giu: {keys: ['E'], pad: ['hand'], text: 'Giữ để làm', pc: 'Giữ phím E, buông ra thì phần đã làm vẫn còn', touch: 'Giữ nút bàn tay, buông ra thì phần đã làm vẫn còn', btn: 'use-btn'}});

  // What the rest of the opening knows of these years, whether one has sat through them again or not.
  const NHO = ['anhgd', 'ngay28', 'giaynha'];
  S.nhapmon1 = function* (t, d) {
    begin(t); const h = new Explore.House(t, d, 'tuoitho'); d.s.dg.flags = 3; h.apart = new Set(); h.set('tuoitho'); const U = one(t, 'ut'); if (U) { U.away = true; h.apart.add(U); }
    // Seen before: the key that goes past it (app.js: X, held).
    t.v.yen = true; const seen = t.v.skip = !!(t.past('nhapmon') || t.bag.lai);
    const it = (function* () { for (const [id, run] of SCENES) if (!h.has('s_' + id)) { yield* run(t, h); h.set('s_' + id); } h.set('het'); })(); t.also(it);
    let held = 0; t.also((function* () { while (seen && !h.has('het')) { held = t.over ? held + t.dt : 0; t.v.boqua = held / 1.1; if (held > 1.1) { t.v.line = t.v.ask = null; t.held = false; t.side = t.side.filter(g => g !== it); t.v.lids = 1; h.set('het'); } yield; } })());
    yield* h.run(); t.v.boqua = 0; t.v.skip = t.v.yen = false; t.v.viet = t.v.ngam = t.v.choxe = null; t.v.wear = null; t.v.folk = []; t.goal(''); if (t.v.lids < 1) yield* t.lids(1, 0.4); t.bag.x = NHO.join(); yield* t.turn(1);
  };
  globalThis.Childhood = {SCENES: SCENES.map(q => q[0]), wear, act, free, nguoi, di, turn, canh, mo, lam, viet, at, NHO};
})();
