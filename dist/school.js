// Hội Thợ Săn, the opening, parts 2 and 3: "Hầm Nhập Môn". Twelve years after the night their parents did not come back, a brother (Nam, red: the one who is
// played) and a sister (Út, green: she looks after herself, duo.js) sit at supper in a rented room. Somebody under the floor calls for help; one of the two answers,
// and the floor opens under both. Below: a storeroom where one picks a gun and gets its mark, nine rooms whose lamps have gone out, and the stop where a cart comes by.
// All words are the owner's own: prototypes/hoi-tho-san/truyen/kich-ban-mo-dau.md. The numbers and the steps: ham-nhap-mon.md, beside it.
// The rules of a place one walks through: explore.js. How it looks: school-art.js. What comes before: childhood.js, and after: gates.js.
//
// Whatever changes this place is done by Nam: no door, lamp, bell or target ever waits for Út (tests/nhap-mon.cjs plays it without her).
(() => {
  'use strict';
  const S = Tale.SCRIPTS, {KINDS} = Explore, {MOBS, ACT, Mob} = Dungeon, {talk, begin, one, gap, carry, lead} = Opening, KID = {anh: 'red', ut: 'green'}, T = 64, N = -Math.PI / 2, W = Math.PI, SOUTH = Math.PI / 2;
  const roll = (lo, hi) => lo + Math.random() * (hi - lo);

  Object.assign(Tale.WHO, {
    tiengdat: {name: 'Tiếng Dưới Sàn', pic: ['x', 'tiengdat'], color: '#e0c48a'}, tiengchu: {name: 'Tiếng Người Đàn Ông', pic: ['x', 'tiengdat'], color: '#e0c48a'}, bengan: {name: 'Ngân', pic: ['f', 'ngan'], color: '#ffd9a0'},
    tu: {name: 'Chữ Trên Tủ', pic: ['x', 'chuvach'], color: '#dfe6ee'}, than: {name: 'Chữ Viết Bằng Than', pic: ['x', 'chuvach'], color: '#dfe6ee'}, bia: {name: 'Bia Đá', pic: ['x', 'biada'], color: '#b9c8d8'}, vach: {name: 'Chữ Trên Vách', pic: ['x', 'chuvach'], color: '#dfe6ee'},
    vachma: {name: 'Chữ Trên Vách', pic: ['x', 'chunghieng'], color: '#ffd6c0'}, van: {name: 'Chữ Dưới Tấm Ván', pic: ['x', 'chunghieng'], color: '#ffd6c0'}, cot: {name: 'Chữ Trên Cột Đèn', pic: ['x', 'chuvach'], color: '#dfe6ee'},
    vinh: {name: 'Chú Vinh', pic: ['f', 'vinh'], color: '#ffd84a'}, hien: {name: 'Cô Hiền', pic: ['f', 'hien'], color: '#ffc0b0'}
  });
  Saga.CLUES.nhapmon = [];

  // ==== What there is to learn ===========================================================================
  // keys: at a keyboard ('chuot': the mouse). pad: the button on a phone (hud-art.js; 'can': the stick). text: what for; pc, touch: how. btn: the button that glows (tale-ui.js).
  Object.assign(Tale.CARDS, {
    di: {keys: ['W', 'A', 'S', 'D'], pad: ['can'], text: 'Đi lại', pc: 'Giữ phím W, A, S, D để đi', touch: 'Kéo ngón tay ở nửa bên trái màn hình', btn: 'stick'},
    xem: {keys: ['E'], pad: ['hand'], text: 'Cầm, mở, xem đồ vật', pc: 'Lại gần món đồ rồi bấm E', touch: 'Lại gần món đồ rồi chạm nút bàn tay', btn: 'use-btn'},
    ban: {keys: ['chuot'], pad: ['gun'], text: 'Bắn', pc: 'Rê chuột để ngắm, nhấn chuột trái để bắn', touch: 'Giữ nút súng, súng tự ngắm', btn: 'fire'},
    nap: {keys: ['R'], pad: ['reload'], text: 'Nạp đạn', pc: 'Bấm R để nạp sớm', touch: 'Chạm vào hàng đạn để nạp sớm', btn: 'ammo-hud'},
    luot: {keys: ['Q'], pad: ['roll'], text: 'Lướt', pc: 'Giữ hướng + Q', touch: 'Kéo cần về hướng muốn tới rồi chạm nút Lướt', btn: 'skill-btn'}
  });

  // ==== The rented room, the fall, the storeroom ==========================================================
  // Prefixed names: KINDS is one table for every house of the game. thep: a plate of steel, the only thing that throws a shot back (duo.js).
  for (const [w, h, l] of [[2, 2, 'giuongtro'], [2, 1, 'bepnho banxep gheda'], [1, 1, 'quatdung thungcu chumcu dentram'], [3, 1, 'tukho']]) for (const k of l.split(' ')) KINDS[k] = {w, h};
  Object.assign(KINDS, {thepdung: {w: 1, h: 2, pad: 0, thep: true}, vachgo1: {w: 1, h: 1, pad: 0}, vachgo2: {w: 2, h: 1, pad: 0}});
  for (const k of 'cuatro cuamua lichtuong duocda chuvach denvach daykeo loten vachme khevach khienvach laovach sungvach'.split(' ')) KINDS[k] = {wall: true};
  const SEAT = {ut: [3.84, 3.62], anh: [6.16, 3.62]};   // at the two ends of the table, each on a chair that looks to it
  // The storeroom: where things hang, and the ground the wall comes down on.
  const GIA = {khien: 10.5, lao: 11.35, do: 15.75, xanh: 16.95}, VUNG = {x: 11.4, y: 0, w: 6.6, h: 4.7}, BIA = [5.2, 0.55], CHUONGNHO = [7.5, 0.35], TENSUNG = {do: 'súng đỏ', xanh: 'súng xanh'};

  Explore.house('nhatro', {
    name: 'Hầm Nhập Môn', start: 'phong', bed: {room: 'kho', x: 9, y: 7.2}, bare: '!cosung', green: '!biet',
    rooms: {
      phong: {name: 'Phòng Trọ', w: 10, h: 6, look: 'nhatro', things: [
        ['cuatro', 3, 0, {}], ['giuongtro', 0, 0, {}], ['capsach', 2.45, 1.05, {}],
        ['cuamua', 5.9, 0, {id: 'xe', if: 'ranh !dattm', act: 'Nhìn ra hiên', pop: 'Chiếc xe đạp cũ. Yên đã nâng hết cỡ.'}], ['cuamua', 5.9, 0, {if: '!ranh'}], ['cuamua', 5.9, 0, {if: 'dattm'}],
        ['lichtuong', 7.25, 0, {id: 'lich', if: 'ranh !dattm', act: 'Xem tờ lịch', pop: 'Ngày 28 khoanh đỏ. Giỗ ba má, còn năm hôm nữa.'}], ['lichtuong', 7.25, 0, {if: '!ranh'}], ['lichtuong', 7.25, 0, {if: 'dattm'}],
        ['bepnho', 8, 0, {id: 'noimi', if: 'ranh !bung !dattm', at: [8.7, 1.4], act: 'Bưng hai tô mì', nau: 1, run: BUNG}], ['bepnho', 8, 0, {id: 'bep1', if: '!ranh', nau: 1}], ['bepnho', 8, 0, {id: 'bep2', if: 'bung'}],
        ['banxep', 4, 3, {id: 'ban0', if: '!bung !dattm'}], ['banxep', 4, 3, {id: 'ban', if: 'bung !dattm', at: [5, 4.32], r: 70, act: 'Đặt hai tô mì xuống bàn', run: function* (t, h, by) { yield* COI(t, h, (function* () { yield* AN(t, h, by); yield* GIENG(t, h); })(), roi(t, h), true); yield* KHO(t, h); }}], ['banxep', 4, 3, {id: 'ban2', if: 'dattm !cuasan', mi: 1}],
        ['dotrenban', 4.6, 3.86, {id: 'hove', if: 'ranh !bung !dattm', at: [4.35, 4.3], r: 38, act: 'Xem hai tấm vé', pop: 'Hai vé xe về quê, đi ngày 26.'}], ['dotrenban', 5.6, 3.86, {id: 'bop', if: 'ranh !bung !dattm', at: [5.7, 4.3], r: 38, act: 'Xem tấm ảnh trong bóp', run: function* (t) { t.pic = 'anhnha'; yield* t.say('ke', 'Trái bóng xanh có cái miệng má vẽ lên.'); t.pic = ''; }}],
        ['ghequan', SEAT.ut[0], SEAT.ut[1] + 0.2, {quay: 'E', mau: 'xanh'}], ['ghequan', SEAT.anh[0], SEAT.anh[1] + 0.2, {quay: 'W', mau: 'xanh'}], ['quatdung', 9, 3, {}], ['cuasan', 5, 3.86, {if: 'cuasan'}]
      ]},
      gieng: {name: '', w: 13, h: 8, look: 'gieng', things: []},
      kho: {name: 'Kho Đồ Cũ', w: 18, h: 9, look: 'nhapmon', things: [
        ['cuada', 1.7, 0, {id: 'cuakho', mo: 0, if: '!mokho'}], ['cuada', 1.7, 0, {id: 'vaoham', mo: 1, if: 'mokho', at: [1.7, 0.62], act: 'Vào gian đầu tiên', run: XUONG}],
        ['daychuong', 2.75, 0, {}], ['khevach', 3.75, 0, {}], ['duocda', 4.6, 0, {}], ['duocda', 8.5, 0, {}],
        // Where one tries a gun: a target straight ahead, and a bell in a corner that only the plate of steel beside it leads to.
        ['biago', ...BIA, {if: '!biatrung'}], ['biago', ...BIA, {if: 'biatrung', up: 1}], ['vachgo1', 6, 0, {}], ['vachgo2', 6, 1, {}], ['chuongnho', ...CHUONGNHO, {if: '!renho'}], ['chuongnho', ...CHUONGNHO, {if: 'renho', reng: 1}], ['thepdung', 9, 0, {}],
        ['khienvach', GIA.khien, 0, {if: '!caykhien'}], ['laovach', GIA.lao, 0, {}], ['tukho', 12, 0, {}], ['sungvach', GIA.do, 0, {mau: 'do', if: '!caydo'}], ['sungvach', GIA.xanh, 0, {mau: 'xanh', if: '!cayxanh'}],
        ...['khien', 'lao', 'day'].map(k => ['bongvach', 10.8, 0, {bong: k, if: 'bong' + k}]), ['bongvach', 16.3, 0, {bong: 'sung', if: 'bongsung'}], ['bongvach', 13.5, 0, {bong: 'hai', if: 'haibong'}],
        ['donggach', 12.3, 1.3, {if: '!dodo'}], ['donggach', 13.6, 1.75, {if: 'dodo', do: 1}], ['bialuat', 3.8, 4.5, {}], ['dongrom', 9, 8.1, {}], ['thungcu', 0, 5, {}], ['chumcu', 0, 6, {}], ['thungcu', 17, 7, {}], ['chumcu', 0, 8, {}]
      ]},
      // What one sees through the crack: the seventh room, from the wrong side.
      khe: {name: '', w: 9, h: 5, look: 'nhapmon', things: [['vachme', 2.35, 0, {}], ['denvach', 6.6, 0, {}], ['chumcu', 0, 3, {}]]}
    },
    doors: [], path: ['noimi:bung', 'ban:dattm', 'vaoham:het'],
    goal: h => h.has('trongkho') ? h.has('mokho') ? ['Tìm người gõ vách', 'Đi theo vệt đèn vào gian đầu tiên.'] : ['', ''] : !h.has('ranh') || h.has('dattm') ? ['', ''] : h.has('bung') ? ['Đặt hai tô mì xuống bàn', ''] : ['Bưng hai tô mì ra bàn', ''],
    scenes: []
  });

  // ==== Small things every scene needs ====================================================================
  const num = (t, p) => t.s.players.indexOf(p), angle = (p, q) => Math.atan2(q.y - p.y, q.x - p.x), aim = (p, a) => { p.a = p.aimAngle = a; }, full = p => { if (p.mag) { p.ammo = p.mag; p.reload = 0; } };
  // The picture takes in whatever matters (k: how far it goes over there).
  const look = (t, q, k = 0.5) => { const p = t.me; t.v.look = {x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k}; };
  const wall = (t, h, room, x, k = 0.5) => { const X = h.H.rooms[room].X0 + x * T; t.v.look = {x: X - Math.max(-170, Math.min(170, (X - t.me.x) * k)), y: h.H.rooms[room].Y0 - 26}; };
  const near = (t, h, room, x, y, z = 1.5) => t.closeUp(h.pt(room, x, y), z);
  // Something to do with E at one place. giu: as long as the key is down, and what has been done stays done; moi(p): each moment of it. The machine walks there by itself.
  function* lam(t, h, room, x, y, o = {}) {
    const q = h.pt(room, x, y), me = t.me; if (t.auto || me.bot) { yield* t.run(me, q.x, q.y + (o.duoi ?? 8), 230); me.hop = null; }
    const s = t.put({main: true, x: q.x, y: q.y, r: 66, ...(o.giu ? {secs: 1.2, keep: true} : {}), ...o}); while (!s.done) { o.moi?.(s.p); yield; } o.moi?.(1); return s;
  }
  // Lướt, whoever it is, even while the story leads them.
  const rollTo = (t, p, a) => { p.hop = null; p.skillCd = 0; p.recover = 0; return t.e.useSkill(p, num(t, p), {skillA: a, moveA: a}); };
  // Somebody the machine plays shows how it is done: turns to the place and shoots once. False: the gun is being loaded.
  function* shootAt(t, p, a) { for (let u = 0; u < 0.3; u += t.dt) { aim(p, a); yield; } if (p.reload > 0 || !p.alive) return false; p.cooldown = 0; aim(p, a); t.e.shoot(p, num(t, p)); return true; }
  // Who sits, lies or falls is somebody of the story; the hero is put aside meanwhile (as in bus.js).
  const doll = (t, h, who, room, x, y, act, a = 0, o = {}) => { const p = one(t, who), q = h.pt(room, x, y); if (p) { h.put(p, q.x, q.y); p.away = true; h.apart.add(p); } return (h.dolls ||= {})[who] = t.folk(KID[who], q.x, q.y, {sheet: 'h', kind: KID[who], act, a, name: '', ...o}); };
  const wakeUp = (t, h, who, a = SOUTH) => { const f = h.dolls?.[who], p = one(t, who); if (f) { t.gone(f); delete h.dolls[who]; } if (p) { p.away = false; h.apart.delete(p); if (f) h.put(p, f.x, f.y); aim(p, a); } return p; };
  // Both of them led to a place of the room (cells), one after the other or together.
  function* di(t, h, p, room, l, pace = 200) { h.apart.add(p); p.hop = null; for (const [x, y] of l) { const q = h.pt(room, x, y); yield* t.run(p, q.x, q.y, pace); } }
  const tha = (t, h, ...l) => { for (const p of l) { t.let(p); h.apart.delete(p); } };
  // What her way leaves out of the script: she is with him again, wherever he is.
  const sat = (t, h, room) => { const A = t.me, U = one(t, 'ut'); if (!U || U.away) return; const q = {x: A.x - 34, y: A.y + 22}; if (h.room(U) !== room || gap(U, A) > 5 * T) h.put(U, q.x, q.y); t.d.mate?.forget(); };

  // ==== 1 · The rented room ===============================================================================
  // Seen before (the whole opening gone through once): the key that goes past it, held for a second. What the scene has begun ends with it, and xong() leaves
  // the place as the scene would have. dark: the next one opens the eyes again.
  function* COI(t, h, it, xong = null, dark = false) {
    if (!t.past('nhapmon')) { yield* it; return false; } const side = [...t.side]; let held = 0, over = false; t.v.skip = true;
    for (;;) {
      if (it.next().done) break; held = t.over ? held + t.dt : 0; t.v.boqua = held / 1.1; if (held <= 1.1) { yield; continue; }
      t.v.line = t.v.ask = null; t.held = false; t.side = t.side.filter(g => side.includes(g)); t.v.spots = []; t.hands.clear(); t.shush(); yield* t.lids(1, 0.25);
      for (const w in h.dolls) t.gone(h.dolls[w]); h.dolls = {}; for (const p of t.d.heroes) { p.away = false; t.let(p); } h.apart = new Set(); Object.assign(t.v, {viet: null, moc: null, builuot: null, quacua: null, khe: null, bui: null, look: null, tay: ''}); t.pic = ''; t.backOff(); t.goal(''); t.lesson(); h.clear('lua'); xong?.(); if (!dark) yield* t.lids(0, 0.35); over = true; break;
    } t.v.skip = false; t.v.boqua = 0; return over;
  }
  const roi = (t, h) => () => { t.bag.dap ||= 1; t.v.lids = 1; if (h.bowl) t.let(h.bowl); t.v.acts = []; h.clear('cupdien', 'suongsan', 'gon', 'cuasan', 'rungthen'); };   // fallen already
  function* PHONG(t, h) {
    const d = t.d, A = one(t, 'anh'), U = one(t, 'ut'), table = h.pt('phong', 5, 3.5); h.apart = new Set(); h.f.clear(); h.write();
    doll(t, h, 'ut', 'phong', ...SEAT.ut, 'ngoi', 0, {seat: 1}); doll(t, h, 'anh', 'phong', ...SEAT.anh, 'ngoi', W, {seat: 1}); d.e.emit('keoghe', t.me, -1); t.v.moc = ['Thành phố', 'Mười hai năm sau đêm mất tích']; yield* t.wait(0.7); d.e.emit('mualon', t.me, -1); yield* t.wait(2.6); near(t, h, 'phong', 7.25, -0.6, 1.8); yield* t.lids(0, 1); t.v.moc = null; yield* t.wait(0.6);
    yield* t.say('ke', 'Nhà lấy ngày ba má mất tích làm ngày giỗ. Còn năm hôm nữa.'); t.closeUp({x: table.x, y: table.y - 10}, 1.6); h.set('tien'); yield* t.wait(0.7); for (let k = 0; k < 3; k++) { d.e.emit('giay', table, -1); yield* t.wait(0.42); }
    // She has kept the two tickets in the paper with which she leaves school for these days.
    h.set('ve'); d.e.emit('giay', table, -1); yield* t.wait(0.9); t.emote('giat', h.dolls.anh, 1); yield* talk(t, [['anh', 'Ủa, anh nói mai anh mua mà.'], ['ut', 'Chỗ em phụ bán cơm mới trả tiền. Em mua luôn rồi.'], ['anh', 'Sao về sớm một bữa vậy?'], ['ut', 'Em tính ghé tiệm hình, in lại tờ dán ngoài cửa. Ngoại nói đợt mưa rồi nó rách hết trơn.']]);
    h.clear('tien'); d.e.emit('giay', table, -1); yield* t.wait(0.6); h.set('anhban'); d.e.emit('datxuong', table, -1); yield* t.wait(0.8); t.pic = 'anhnha'; t.emote('vui', h.dolls.ut, 2.4); yield* t.wait(0.4); yield* t.say('anh', 'Lần này in luôn bốn người đi em.'); t.pic = ''; h.clear('anhban'); h.set('anhbop'); yield* t.wait(0.5); t.backOff();
    // From here on he is on his feet: the porch, the calendar, the tickets, the picture; and supper.
    wakeUp(t, h, 'anh', SOUTH); { const q = h.pt('phong', 6.9, 4.3); h.put(A, q.x, q.y); } h.set('ranh');
    t.also((function* () { yield* t.until(() => h.has('bung'), 14); wakeUp(t, h, 'ut', N); h.apart.add(U); yield* di(t, h, U, 'phong', [[3.4, 2.4], [5.9, 0.78]], 150); if (h.has('dattm')) return; aim(U, N); t.pin(U, 900); })());
  }
  // Both bowls at once, one in each hand.
  function* BUNG(t, h, by) { t.d.e.emit('nhacto', by, -1); h.set('bung'); h.bowl = by; t.v.acts.push({i: num(t, by), k: 'bung', to: '2', l: false}); }
  function* AN(t, h, by) {
    const d = t.d, A = one(t, 'anh'), U = one(t, 'ut'); h.own = true; if (h.bowl) t.let(h.bowl); h.set('dattm'); h.clear('bung'); d.e.emit('datxuong', by, -1); t.goal(''); yield* t.wait(0.5);
    yield* t.until(() => !h.dolls?.ut && gap(U, h.pt('phong', 5.9, 0.78)) < 12, 5); aim(U, N); t.pin(U, 900); yield* di(t, h, A, 'phong', [[6.55, 4.35], [6.6, 2.3]], 190); aim(A, angle(A, U)); t.pin(A, 900); t.closeUp({x: (A.x + U.x) / 2, y: (A.y + U.y) / 2 + 20}, 1.5); yield* t.wait(0.4);
    yield* t.say('anh', 'Út ơi, vô ăn. Mì nở hết bây giờ.'); yield* t.wait(0.5); yield* t.say('ut', 'Anh kêu em lại đi.'); yield* t.wait(0.4); yield* t.say('anh', 'Út ơi?'); aim(U, angle(U, A)); yield* t.wait(0.8); yield* t.say('ut', 'Kỳ ha. Em ráng nhớ giọng má kêu em vô ăn cơm. Cứ ra giọng anh.');
    t.emote('im', A, 1.6); yield* t.wait(1.6); yield* TOI(t, h);
  }
  // Ten at night: dark, and somebody knocks. Both knocks come from below; only the second is heard for what it is.
  function* TOI(t, h) {
    const d = t.d, A = one(t, 'anh'), U = one(t, 'ut'), P = [A, U], door = h.pt('phong', 3, 0), table = h.pt('phong', 5, 3.5);
    h.set('cupdien'); d.e.emit('cupdien', table, -1); t.emote('giat', P, 1.2); t.backOff(); yield* t.wait(1.2); t.let(A); yield* t.use({x: A.x, y: A.y, r: 400, act: 'Bật lửa'}); d.e.emit('batlua', A, -1); h.set('lua'); t.pin(A, 2); yield* t.wait(1);
    d.e.emit('gomot', door, -1, 'xa'); h.set('rungthen'); t.v.look = {x: door.x + 40, y: door.y + 40}; t.emote('hoi', U, 1.4); yield* t.wait(0.5); h.clear('rungthen'); yield* t.wait(0.6); t.v.look = null; tha(t, h, A);
    t.goal('Ra cửa'); yield* lam(t, h, 'phong', 3, 0.72, {act: 'Đặt tay lên then cửa'}); t.goal(''); h.apart.add(A); const q = h.pt('phong', 3, 0.7); t.also(di(t, h, U, 'phong', [[4.3, 1.7]], 170)); yield* t.run(A, q.x - 6, q.y, 180); aim(A, N); t.grip(A, 'cao', {kind: '', x: q.x + 9}); near(t, h, 'phong', 3, -0.35, 2); yield* t.wait(1.5);
    const knock = function* (soft) { h.set('gon'); d.e.emit('gomot', table, -1, soft ? 'yeu' : ''); yield* t.wait(1.1); h.clear('gon'); };
    t.closeUp({x: table.x, y: table.y + 6}, 1.9); yield* t.wait(0.28); t.also(knock()); yield* t.wait(0.4); t.let(A); t.pin(A, 90); t.emote('giat', P, 1.3); for (const o of P) aim(o, angle(o, table)); yield* t.wait(1.3);
    yield* t.say('tiengdat', 'Có ai trên đó không? Vợ tôi xỉu rồi. Làm ơn…');
    t.backOff(); t.also(di(t, h, U, 'phong', [[3.5, 2.4], [3.5, 4.45], [4.3, 4.45]], 210)); yield* di(t, h, A, 'phong', [[3.2, 2.2], [6.55, 2.35], [6.55, 4.45], [5.85, 4.45]], 260); yield* t.until(() => gap(U, h.pt('phong', 4.3, 4.45)) < 6, 3); aim(U, 0); aim(A, W); t.pin(U, 90); t.pin(A, 90); t.closeUp({x: table.x, y: table.y + 58}, 1.7);
    yield* t.say('anh', 'Út, lùi ra. Dưới này toàn đất mà.'); yield* t.wait(0.3); doll(t, h, 'ut', 'phong', 4.42, 4.42, 'quy', 0); yield* t.wait(0.7);
    const k = yield* t.ask('ut', 'Mình làm thinh, ổng tưởng không có ai.', ['Lên tiếng', 'Im lặng']); t.bag.dap = k ? 2 : 1;   // who of the two has answered: he will know the voice again (CUU)
    if (!k) { doll(t, h, 'anh', 'phong', 5.5, 4.42, 'quy', W); yield* t.wait(0.7); yield* t.say('anh', 'Chú ơi, chú nghe con không?'); }
    else { t.grip(A, 'suyt', U); yield* t.wait(1.3); yield* knock(true); yield* t.say('tiengdat', 'Hiền… Hiền ơi…'); const F = h.dolls.ut; t.emote('im', F, 1.4); yield* t.wait(1.2); yield* t.say('ut', 'Dạ, con nghe! Chú chờ chút!'); t.let(A); t.pin(A, 30); }
    h.set('suongsan'); d.e.emit('suongsan', table, -1); t.closeUp({x: table.x, y: table.y + 10}, 1.45); yield* t.wait(1.9); yield* ROI(t, h);
  }
  // The floor opens under both of them, whoever it was that answered.
  function* ROI(t, h) {
    const d = t.d, table = h.pt('phong', 5, 3.7), P = {ut: one(t, 'ut'), anh: one(t, 'anh')};
    for (const w of ['ut', 'anh']) { const f = h.dolls?.[w], q = f || P[w], x = (q.x - h.H.rooms.phong.X0) / T, y = (q.y - h.H.rooms.phong.Y0) / T; if (f) { t.gone(f); delete h.dolls[w]; } doll(t, h, w, 'phong', x, y, 'dung', SOUTH); }
    const D = h.dolls; t.v.acts = []; t.emote('giat', Object.values(D), 1.2); yield* t.wait(0.5); h.set('cuasan'); d.e.emit('cuasan', table, -1);
    // For one beat they hang in the air, and know it.
    for (const w in D) { D[w].act = 'roi'; D[w].wing = true; D[w].a = D[w].x < table.x ? 0 : W; } yield* t.wait(0.95); const at = Object.values(D).map(f => ({f, x: f.x, y: f.y})); d.e.emit('rotxuong', table, -1);
    for (let u = 0; u < 0.42; u += t.dt) { const k = Math.min(1, u / 0.42), e = k * k; for (const o of at) { o.f.x = o.x + (table.x - o.x) * e * 0.8; o.f.y = o.y + (table.y - o.y) * e + 26 * e; o.f.scale = 1 - 0.72 * e; o.f.fade = 1 - e * 0.75; } yield; }
    yield* t.lids(1, 0.12); t.backOff(); yield* t.wait(0.5); h.own = false;
  }

  // ==== 2 · Falling =======================================================================================
  // Past doors that stay shut. The stick still steers him: what matters is to reach her.
  function* GIENG(t, h) {
    const d = t.d, R = h.H.rooms.gieng; for (const w in h.dolls) t.gone(h.dolls[w]); h.dolls = {}; h.clear('cupdien', 'suongsan', 'gon', 'cuasan', 'lua'); h.set('dangroi');
    const F = {ut: doll(t, h, 'ut', 'gieng', 4, 3, 'roi', 0, {wing: true}), anh: doll(t, h, 'anh', 'gieng', 9, 5.2, 'roi', W, {wing: true, lua: 1})}, vel = {ut: {x: 0, y: 0}, anh: {x: 0, y: 0}}, steer = I => Number.isFinite(I?.moveA) ? {x: Math.cos(I.moveA), y: Math.sin(I.moveA)} : {x: (I?.right ? 1 : 0) - (I?.left ? 1 : 0), y: (I?.down ? 1 : 0) - (I?.up ? 1 : 0)};
    d.e.emit('gioroi', t.me, -1); yield* t.lids(0, 0.35); t.bark('ut', 'Anh Hai!', 2.4); t.goal('Chụp lấy tay Út'); t.why(''); let held = 0;
    for (let u = 0; u < 13 && held < 3; u += t.dt) {
      for (const w of ['ut', 'anh']) {
        const f = F[w], v = vel[w], o = F[w === 'ut' ? 'anh' : 'ut'], p = w === 'anh' && !t.me.bot, g = Math.hypot(o.x - f.x, o.y - f.y) || 1; let k = p ? steer(t.keys?.[num(t, t.me)]) : {x: Math.sin(u * 1.7) * 0.25, y: Math.cos(u * 1.3) * 0.3}; const n = Math.hypot(k.x, k.y); if (n > 1) k = {x: k.x / n, y: k.y / n};
        const pull = held ? 0 : (p ? u > 4 ? 0.9 : 0 : u > 1.6 ? 0.45 : 0) + (t.auto ? 0.8 : 0), ax = k.x + (o.x - f.x) / g * pull, ay = k.y + (o.y - f.y) / g * pull;   // whoever does nothing drifts there in the end
        v.x += (ax * 250 - v.x) * Math.min(1, t.dt * 3.2); v.y += (ay * 250 - v.y) * Math.min(1, t.dt * 3.2);
        if (held) { v.x += ((R.X0 + R.X1) / 2 - f.x) * t.dt * 2; v.y += (R.Y0 + (R.Y1 - R.Y0) * 0.42 - f.y) * t.dt * 5; }   // back to the middle, clear of the card with what they say
      }
      if (!held && Math.abs(F.ut.x - F.anh.x) > 12) { const l = F.ut.x < F.anh.x; F.ut.a = l ? 0 : W; F.anh.a = l ? W : 0; }   // an arm out to the other one, whichever side they drift to
      if (!held && Math.hypot(F.ut.x - F.anh.x, F.ut.y - F.anh.y) < 56) { held = 0.001; d.e.emit('omnhau', F.ut, -1); const l = F.ut.x <= F.anh.x; F.ut.a = l ? 0 : W; F.anh.a = l ? W : 0; t.shush(); t.bark('anh', 'Anh đây! Nắm chặt vô!', 2.4); }
      if (held) { held += t.dt; const v = {x: (vel.ut.x + vel.anh.x) / 2, y: (vel.ut.y + vel.anh.y) / 2}, m = {x: (F.ut.x + F.anh.x) / 2, y: (F.ut.y + F.anh.y) / 2}, l = F.ut.x <= F.anh.x ? -1 : 1; vel.ut = {...v}; vel.anh = {...v}; F.ut.x += (m.x + l * 17 - F.ut.x) * 0.2; F.anh.x += (m.x - l * 17 - F.anh.x) * 0.2; F.ut.y += (m.y - F.ut.y) * 0.2; F.anh.y += (m.y - F.anh.y) * 0.2; if (Math.abs(F.ut.x - F.anh.x) < 37 && Math.abs(F.ut.x - F.anh.x) > 31 && Math.abs(F.ut.y - F.anh.y) < 2) F.ut.act = F.anh.act = 'roinam'; }   // drawn holding on only once the two hands really meet
      for (const w of ['ut', 'anh']) { const f = F[w]; f.x = Math.max(R.X0 + 90, Math.min(R.X1 - 90, f.x + vel[w].x * t.dt)); f.y = Math.max(R.Y0 + 90, Math.min(R.Y1 - 70, f.y + vel[w].y * t.dt)); }
      // The picture keeps both of them in it and comes closer as they do.
      { const g = Math.hypot(F.ut.x - F.anh.x, F.ut.y - F.anh.y); t.closeUp({x: (F.ut.x + F.anh.x) / 2, y: (F.ut.y + F.anh.y) / 2 + 14}, held ? 1.7 : 1 + 0.4 * Math.max(0, Math.min(1, (300 - g) / 220))); }
      yield;
    }
    t.goal(''); yield* t.lids(1, 0.16); t.backOff(); d.e.emit('roirom', t.me, -1); for (const w in h.dolls) t.gone(h.dolls[w]); h.dolls = {}; yield* t.wait(1.4);
  }

  // ==== 3 · The storeroom =================================================================================
  // Dark, straw, his hand still round her wrist. The flame of the lighter always leans the same way: to the small lamp between the two rows of weapons.
  function* KHO(t, h) {
    const d = t.d, A = one(t, 'anh'), U = one(t, 'ut'); h.apart = new Set(); h.f.clear(); h.set('trongkho', 'toi'); h.gather('kho', 9, 7.2);
    doll(t, h, 'ut', 'kho', 8.7, 7.75, 'guc', 0); doll(t, h, 'anh', 'kho', 9.32, 7.75, 'guc', W); t.v.moc = ['Cửa I', 'Hầm Nhập Môn']; t.closeUp(h.pt('kho', 9, 7.7), 1.6); yield* t.wait(2.4); yield* t.lids(0, 0.7); t.v.moc = null; yield* t.wait(0.6);
    wakeUp(t, h, 'anh', W); t.pin(A, 90); d.e.emit('batlua', A, -1); h.set('lua'); const Den = h.pt('kho', 13.5, 0); t.v.nghieng = {x: Den.x, y: Den.y}; yield* t.wait(0.8); wakeUp(t, h, 'ut', 0); h.apart.add(U); h.put(U, A.x - 35, A.y + 1); t.pin(U, 90); aim(U, 0); t.grip(A, 'nam', U); t.closeUp({x: A.x - 18, y: A.y - 14}, 1.9); yield* t.wait(1.3);
    yield* t.say('ut', 'Anh Hai, em đứng được rồi.'); t.let(A); t.pin(A, 1); t.let(U); t.backOff(); yield* t.wait(0.5); tha(t, h, A, U);
    // Towards the lamp: longer whenever he faces it, a thread of smoke with it; nothing else says where to go.
    t.goal('Đi theo ngọn lửa'); if (t.auto || A.bot) { const q = h.pt('kho', 13.5, 1.5); yield* t.run(A, q.x, q.y + 6, 230); A.hop = null; } yield* t.use({x: Den.x, y: Den.y + 1.45 * T, r: 74, act: 'Châm đèn', lit: 'tukho'}); t.goal(''); h.apart.add(A); t.grip(A, 'cao', {kind: '', x: Den.x + 20}); d.e.emit('batlua', A, -1); yield* t.wait(0.5); h.set('den_kho'); h.clear('lua', 'toi'); t.v.nghieng = null; d.e.emit('thapden', {x: Den.x, y: Den.y - 60}, -1); yield* t.wait(0.5); for (const k of [1, 2]) { h.set('duoc' + k); d.e.emit('chamduoc', h.pt('kho', k > 1 ? 4.6 : 8.5, 0), -1); yield* t.wait(0.4); } t.let(A);
    // Two drawers spring open: one as high as his hand, one down on her side.
    const a = h.pt('kho', 14.1, 1.5), u = h.pt('kho', 12.7, 1.6); t.also(di(t, h, U, 'kho', [[12.7, 1.6]], 260)); yield* t.run(A, a.x, a.y, 200); aim(A, N); t.pin(A, 90); near(t, h, 'kho', 13.5, 0.1, 1.7); h.set('ngan1'); d.e.emit('ngankeo', Den, -1); yield* t.wait(0.5); h.set('ngan2'); d.e.emit('ngankeo', Den, -1); yield* t.until(() => gap(U, u) < 6, 3); aim(U, N); t.pin(U, 90); yield* t.wait(0.5);
    yield* t.say('tu', 'Mỗi người chọn một món. Chọn món nào, nhận phép của món đó.', 'Cất đồ đi, dấu vẫn theo người.'); t.backOff(); tha(t, h, A); t.also(di(t, h, U, 'kho', [[13, 2.4]], 160)); yield* CHON(t, h);
  }
  // The things on the wall. Shield and lance only show what they are for, on the wall behind them; the two guns can be tried on the wooden target, for as long as one likes.
  function* CHON(t, h) {
    const d = t.d, A = one(t, 'anh'); let cam = '', chot = '', nghe = false, L = [];
    const mau = function* (k) { don(); const q = h.pt('kho', GIA[k], 0.78); h.apart.add(A); yield* t.run(A, q.x, q.y, 200); aim(A, N); t.grip(A, 'cao', {kind: '', x: q.x + 9}); wall(t, h, 'kho', 10.8, 0.2); k === 'khien' ? d.e.emit('thuvk', q, -1, 'keng') : d.e.emit('cham', q, -1); h.set('bong' + k); yield* t.wait(k === 'khien' ? 2.6 : 2.8); h.clear('bong' + k); t.v.look = null; tha(t, h, A); bay(); };
    const thu = function* (k) {
      don(); const q = h.pt('kho', GIA[k], 0.78), kia = k === 'do' ? 'xanh' : 'do'; h.apart.add(A); yield* t.run(A, q.x, q.y, 200); aim(A, N); t.grip(A, 'cao', {kind: '', x: q.x + 9}); d.e.emit('cham', q, -1); yield* t.wait(0.4); h.set('bongsung'); d.e.emit('luotgio', q, -1); yield* t.wait(1.2);
      if (!nghe) { nghe = true; t.closeUp({x: q.x, y: q.y - 24}, 1.7); yield* t.wait(0.4); t.pic = 'bangdo'; yield* t.say('anh', 'Hồi đó ba khắc hư một trái. Em nhớ hông?'); yield* t.say('ut', 'Cái cuống dài thòng chứ gì. Ba nói để vậy cho khỏi tuột dây.'); t.pic = 'bangdo2'; yield* t.wait(2.4); t.pic = ''; t.backOff(); }
      h.clear('bongsung', 'cay' + kia); h.set('cay' + k, 'cosung'); cam = k; Duo.gear(t, k, false); t.v.tay = 'green'; full(A); d.e.emit('nhatdo', A, -1, 'sung'); tha(t, h, A); t.lesson('ban', {n: 1}); bay();
    };
    const don = () => { for (const q of L) t.drop(q); L = []; }, dat = (k, o) => { const q = h.pt('kho', GIA[k], 0.78); L.push(t.put({x: q.x, y: q.y, r: 44, stay: true, ...o})); };
    const bay = () => { don(); dat('khien', {act: 'Xem thử khiên', run: () => mau('khien')}); dat('lao', {act: 'Xem thử lao', run: () => mau('lao')}); for (const k of ['do', 'xanh']) dat(k, k === cam ? {act: 'Giữ để chọn ' + TENSUNG[k], giu: true, secs: 1, keep: true, run: function* () { chot = k; }} : {act: 'Thử ' + TENSUNG[k], run: () => thu(k)}); };
    // The range: a shot that arrives turns the target or rings the bell; whoever walks away finds both as they were.
    const B = h.pt('kho', ...BIA), C = h.pt('kho', ...CHUONGNHO); let xa = 0; t.also((function* () { while (!h.has('biet')) { for (const o of t.s.bullets) if (o.owner === num(t, A)) { if (!h.has('biatrung') && Math.hypot(o.x - B.x, o.y - B.y + 26) < 34) { h.set('biatrung'); d.e.emit('trungbia', B, -1); t.learnt(); } if (!h.has('renho') && Math.hypot(o.x - C.x, o.y - C.y) < 26) { h.set('renho'); d.e.emit('reng', C, -1); t.learnt(); } } if (A.x > h.pt('kho', 10.4, 0).x) { if ((xa += t.dt) > 0.8) h.clear('biatrung', 'renho'); } else xa = 0; yield; } h.clear('biatrung', 'renho'); })());
    t.goal('Xem đồ trên giá, chọn một khẩu súng'); t.why('Mỗi người chọn một lần.'); bay();
    if (t.auto || A.bot) {
      const k = t.bag.thu || 'do'; yield* mau('khien'); yield* mau('lao'); yield* thu(k === 'do' ? 'xanh' : 'do'); yield* thu(k); const q = h.pt('kho', 5.6, 3.95); yield* t.run(A, q.x, q.y, 250); A.hop = null; for (let i = 0; i < 4 && !h.has('biatrung'); i++) { yield* shootAt(t, A, angle(A, {x: B.x, y: B.y - 10})); yield* t.wait(0.8); }
      for (let i = 0; i < 6 && !h.has('renho'); i++) { const M = {x: 2 * (h.H.rooms.kho.X0 + 9 * T - 4) - C.x, y: C.y}; yield* shootAt(t, A, angle(A, M) + [0, 0.02, -0.02, 0.04, -0.04, 0.06][i]); yield* t.wait(1.1); } const g = h.pt('kho', GIA[k], 1.1); yield* t.run(A, g.x, g.y, 260); A.hop = null; chot = k;
    }
    while (!chot) yield; don(); t.lesson(); t.goal(''); yield* DAU(t, h, chot);
  }
  // The mark in the palm: his, then hers. What each of them has picked stays theirs for good (t.bag.sung).
  function* DAU(t, h, k) {
    const d = t.d, A = one(t, 'anh'), U = one(t, 'ut'), kia = k === 'do' ? 'xanh' : 'do'; t.bag.sung = k; h.apart.add(A); yield* di(t, h, A, 'kho', [[15.7, 1.75]], 200); aim(A, SOUTH); t.grip(A, 'ngo'); t.closeUp({x: A.x - 40, y: A.y}, 1.6); d.e.emit('nhanphep', A, -1); yield* t.wait(0.6);
    { const q = {x: A.x - 20, y: A.y + 8}; t.v.builuot = {x: q.x, y: q.y, x1: q.x - 3 * T, u: 0}; d.e.emit('luotgio', A, -1); for (let u = 0; u < 0.9; u += t.dt) { t.v.builuot = {...t.v.builuot, u: u / 0.9}; yield; } t.v.builuot = null; }
    t.pic = 'dauluot'; yield* t.say('ke', 'Nam đã nhận Lướt. Chọn hướng rồi nhấn Q.'); t.pic = ''; t.backOff(); t.let(A); t.pin(A, 90); aim(A, W);
    // She tries the shield: on the wall the one who holds it is pushed back, step by step; the one with the gun is through already.
    const s = h.pt('kho', GIA.khien, 0.85); yield* t.run(U, s.x, s.y, 220); aim(U, N); t.grip(U, 'cao', {kind: '', x: s.x + 9}); wall(t, h, 'kho', 11.4, 0.2); yield* t.wait(0.5); h.set('caykhien', 'bongday'); t.let(U); aim(U, SOUTH); t.grip(U, 'vk_khien'); d.e.emit('thuvk', U, -1, 'uych'); t.emote('im', U, 1.6); yield* t.wait(1.7); h.set('bongsung'); d.e.emit('luotgio', A, -1); yield* t.wait(0.9);
    yield* t.say('ut', 'Cái này nặng quá. Cho em thử cây súng kia.'); h.clear('caykhien', 'bongday', 'bongsung'); d.e.emit('datxuong', U, -1); t.let(U); t.v.look = null; const g = h.pt('kho', GIA[kia], 0.85); yield* di(t, h, U, 'kho', [[GIA.khien + 1, 2.7], [GIA[kia] + (kia === 'do' ? 0.5 : 0), 2.7]], 240); yield* t.run(U, g.x, g.y, 220); aim(U, N); t.grip(U, 'cao', {kind: '', x: g.x + 9}); yield* t.wait(0.5); h.set('cay' + kia); t.v.tay = ''; d.e.emit('nhatdo', U, -1, 'sung'); t.let(U); Duo.gear(t, k, true); full(U);
    yield* di(t, h, U, 'kho', [[14.5, 1.75]], 190); aim(U, 0); aim(A, W); t.grip(U, 'ngo'); t.closeUp({x: (A.x + U.x) / 2, y: A.y - 6}, 1.8); d.e.emit('nhanphep', U, -1); yield* t.wait(0.7); t.pic = 'dauluotut'; yield* t.say('ke', 'Út đã nhận Lướt. Em tự theo Nam, bắn phụ và né đòn.'); t.pic = ''; t.let(U); t.backOff(); yield* DO(t, h);
  }
  // The heap at the foot of the cabinet leans, and the wall behind it. One small brick, a strip of dust on the floor, then all of it. Nothing hurts here: whoever
  // stands still sees the first brick break in front of them, whoever dashes the wrong way is put back and may do it again at once.
  function* DO(t, h) {
    const d = t.d, A = one(t, 'anh'), U = one(t, 'ut'), R = h.H.rooms.kho, trong = p => p.x > R.X0 + VUNG.x * T && p.y < R.Y0 + (VUNG.y + VUNG.h) * T, S0 = h.pt('kho', 14.9, 2.5); h.set('biet', 'nghiengdo'); h.safe = true; d.e.emit('gachroi', h.pt('kho', 12.6, 1.6), -1); t.v.look = {...h.pt('kho', 13.6, 2)}; yield* t.wait(0.9); t.v.look = null; tha(t, h, A); t.also(di(t, h, U, 'kho', [[12.6, 3.4]], 210)); A.skillCd = 0;
    const V = t.v.bui = {...VUNG, room: 'kho', p: 0}, back = secs => { t.shove(A, S0.x - A.x, S0.y - A.y); const i = num(t, A); t.also((function* () { yield* t.wait(secs); t.v.acts = t.v.acts.filter(q => q.i !== i || q.k !== 'nga'); })()); A.skillCd = 0; };
    t.goal('Lướt khỏi vùng bụi'); let u = 0, di0 = {x: A.x, y: A.y}, chi = false, bay = false, ok = false, lan = 0;
    while (!ok) {
      u += t.dt; V.p = Math.min(1, u / 2.8); if (Math.random() < t.dt * (4 + V.p * 14)) d.e.emit('buiroi', {x: R.X0 + (VUNG.x + 0.3 + Math.random() * 6) * T, y: R.Y0 + Math.random() * VUNG.h * T}, -1);
      if (!chi && (gap(A, di0) > 12 || u > 2)) { chi = true; t.lesson('luot', {n: 1}); }
      if (A.skillTime > 0) bay = true;
      else if (bay) { bay = false; if (!trong(A)) { ok = true; break; } lan++; d.e.emit('gachvo', {x: A.x, y: A.y - 34}, -1); back(0.42); u = 0; yield* t.wait(0.5); }
      else if (!trong(A) && !A.hop) { d.e.emit('gachvo', {x: A.x, y: A.y}, -1); back(0.42); u = Math.min(u, 1.4); yield* t.wait(0.45); }   // on foot one does not get out: that is where the bricks come down
      else if (u > 2.8) { d.e.emit('gachvo', {x: A.x, y: A.y + 40}, -1); u = 0.6; lan++; }
      if ((t.auto || A.bot) && chi && u > 1.2) { yield* t.wait(0.2); rollTo(t, A, SOUTH); }
      yield;
    }
    t.learnt(); t.v.bui = null; t.goal(''); rollTo(t, U, W * 0.86); d.e.emit('dosap', h.pt('kho', 13.6, 1.6), -1); h.clear('nghiengdo'); h.set('dodo', 'haibong'); h.apart.add(A); t.pin(A, 90); yield* t.wait(0.5); aim(A, N); wall(t, h, 'kho', 13.5, 0.3); t.lesson(); yield* t.wait(1.3); h.clear('haibong'); yield* t.wait(0.5); t.v.look = null; h.safe = false;
    // Two shapes too tall for either of them have stood on the wall for half a beat longer.
    yield* di(t, h, U, 'kho', [[(A.x - R.X0) / T - 0.9, (A.y - R.Y0) / T]], 230); aim(U, N); aim(A, N); t.pin(U, 90); t.closeUp({x: A.x - 28, y: A.y + 20}, 1.7); yield* t.wait(1); yield* t.say('anh', 'Em có thấy hai cái bóng…'); aim(A, W); aim(U, 0); t.grip(U, 'suyt', A); yield* t.say('ut', 'Suỵt.'); yield* t.wait(0.4); t.backOff(); wall(t, h, 'kho', 3.75, 0.25); for (let k = 0; k < 2; k++) { d.e.emit('goxa', h.pt('kho', 3.75, 0), -1); yield* t.wait(0.75); } t.emote('hoi', [A, U], 1.4); yield* t.wait(0.6); t.let(U);
    // Dust runs off what is cut into the floor.
    t.also(di(t, h, U, 'kho', [[5.2, 5.4]], 270)); t.v.look = null; yield* di(t, h, A, 'kho', [[4.6, 5.6]], 270); aim(A, W); t.pin(A, 90); aim(U, W); near(t, h, 'kho', 3.9, 4.6, 1.6); h.set('bialo'); d.e.emit('phuibui', h.pt('kho', 3.8, 4.4), -1); yield* t.wait(1); yield* t.say('bia', 'Chín gian chung một cửa. Xong việc, nắp đèn mở.', 'Châm lửa để mở lối. Quái dừng ở mép sáng.'); yield* t.say('than', 'Vô hai người thì ráng ra đủ hai.'); t.backOff(); tha(t, h, A, U); h.set('docbia'); yield* KHE(t, h);
  }
  // Through the crack: somebody beats on the wall with a stone, a lamp out of his reach. Then only mist, and one striped cuff.
  function* KHE(t, h) {
    const d = t.d, A = one(t, 'anh'), U = one(t, 'ut'); t.goal('Tìm người gõ vách'); const g = h.pt('kho', 3.75, 0); let gonhip = true; t.also((function* () { while (gonhip) { yield* t.wait(2.6); if (gonhip) { d.e.emit('goxa', g, -1); yield* t.wait(0.5); if (gonhip) d.e.emit('goxa', g, -1); } } })());
    yield* lam(t, h, 'kho', 3.75, 0.72, {act: 'Nhìn qua khe vách'}); gonhip = false; t.goal(''); h.apart.add(A); aim(A, N); t.pin(A, 90); near(t, h, 'kho', 3.75, -0.4, 2.1); yield* t.wait(0.6); yield* t.lids(1, 0.3); const was = {x: A.x, y: A.y}; A.away = U.away = true; h.apart.add(U); { const q = h.pt('khe', 4.4, 2.4); h.put(A, q.x, q.y); }
    const p = h.pt('khe', 3.1, 1.35), V = t.folk('vinh', p.x, p.y, {kind: 'vinh', name: '', act: 'lam', a: W}), q = h.pt('khe', 4.7, 3), H = t.folk('hien', q.x, q.y, {kind: 'hien', name: '', act: 'nam', a: W}); t.v.khe = {m: 0}; near(t, h, 'khe', 4, 1.6, 1.7); yield* t.wait(0.4); yield* t.lids(0, 0.5);
    for (let k = 0; k < 3; k++) { d.e.emit('goda', p, -1); yield* t.wait(0.62); } yield* t.wait(0.4); for (let u = 0; u < 2.4; u += t.dt) { t.v.khe = {m: Math.min(1, u / 2)}; yield; } yield* t.wait(0.9);
    yield* t.lids(1, 0.3); t.v.khe = null; t.gone(V); t.gone(H); A.away = U.away = false; h.put(A, was.x, was.y); { const o = h.pt('kho', 4.7, 1.2); h.put(U, o.x, o.y); } aim(A, N); aim(U, W); t.pin(A, 90); t.pin(U, 90); near(t, h, 'kho', 3.6, 0.3, 1.5); yield* t.wait(0.3); yield* t.lids(0, 0.4); aim(A, 0); yield* t.say('anh', 'Bên kia kìa. Có đường vòng không?');
    // The string of a bell runs out of the crack, along the wall and in over the door.
    aim(A, W); h.set('lua'); t.grip(A, 'cao', {kind: '', x: A.x - 20}); d.e.emit('batlua', A, -1); yield* t.wait(0.7); h.set('daysang'); t.closeUp(h.pt('kho', 2.4, 0.2), 1.5); d.e.emit('reng', h.pt('kho', 2, 0), -1, 'xa'); yield* t.wait(1.1); h.clear('lua'); h.set('bung', 'dattm', 'mokho'); d.e.emit('mocuada', h.pt('kho', 1.7, 0), -1); yield* t.wait(1.5); t.backOff(); tha(t, h, A, U);
  }
  function* XUONG(t, h, by) { t.d.e.emit('buocxa', by, -1); yield* t.lids(1, 0.6); h.set('het'); yield* t.wait(0.3); t.bag.x = ''; yield* t.turn(2); }

  const land = id => { Places.MAKE[id] = () => Explore.board(id, id); Land.LANDS[id] = {name: 'Hầm Nhập Môn', theme: id, trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true}; }; land('nhatro'); land('nhapmon');
  S.nhapmon2 = function* (t, d) {
    begin(t); const h = new Explore.House(t, d, 'nhatro'); d.s.dg.flags = 3; h.apart = new Set(); Duo.begin(t, h, t.bag.sung || '', !!t.bag.sung).quiet = true; t.v.tay = '';
    // Whoever comes back finds themselves where it matters: at the open door, in the straw, or at supper once more.
    if (h.has('mokho')) { h.set('bung', 'dattm'); h.gather('kho', 3.6, 3.4); yield* t.wait(0.5); yield* t.lids(0, 0.9); }
    else if (h.has('docbia')) { h.clear('nghiengdo'); h.gather('kho', 4.6, 5.4); h.busy++; yield* t.wait(0.5); yield* t.lids(0, 0.9); yield* KHE(t, h); h.busy--; }
    else if (h.has('trongkho')) { t.bag.sung = ''; h.busy++; yield* KHO(t, h); h.busy--; }
    else { h.busy++; if (yield* COI(t, h, PHONG(t, h), roi(t, h), true)) yield* KHO(t, h); h.busy--; }
    yield* h.run();
  };

  // ==== The nine rooms ====================================================================================
  // One room, one thing: what there is to do, the cage of the lamp, a flame, what the light brings back, the door. 're' is the fork in front of the eighth lamp.
  const ROOMS = ['bong', 'chuong', 'ten', 'quai', 'vach', 'thung', 'cuu', 'thi', 'san'], SO = ['Một', 'Hai', 'Ba', 'Bốn', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín'];
  const AT = {bong: 10.6, chuong: 9.5, ten: 13.4, quai: 7, vach: 7, thung: 7, cuu: 7.4, thi: 5, san: 8}, IN = {bong: 7, chuong: 9.5, ten: 1, quai: 7, vach: 7, thung: 7, cuu: 6, re: 7.5, thi: 5, san: 8, tram: 8}, ROWSOF = {bong: 9, chuong: 9, ten: 7, quai: 9, vach: 9, thung: 9, cuu: 8, re: 9, thi: 6, san: 11, tram: 9};
  const LAMP = {bong: 2.5, chuong: 7.8, ten: 9, quai: 4.5, thung: 4.5, cuu: 4.7, thi: 2.5};
  // What stands on the walls: his hand (vach), and hers, leaning (vachma). One reads it only once the lamp burns.
  const CHU = {
    bong: {x: 4.6, l: ['Thở ra rồi hãy bắn.']}, chuong: {x: 11.3, l: ['Cái bên phải vợ tôi treo.', 'Tôi bắn trật chín phát, bả mới chịu chỉ chỗ đứng.']}, ten: {x: 11.1, l: ['Bảy đêm tụi tôi xuống coi đèn một lần.', 'Bả cứ hỏi sao tôi nhớ đường về mà quên hoài cái chỗ có chông.']},
    vach: {x: 9.7, l: ['Gỗ dư hồi đóng quầy. Đẽo chơi, ai dè xài được.']}, thung: {x: 9.8, who: 'vachma', l: ['Còn thùng nào thì đẩy sát vô vách giùm. Chỗ này tối, dễ vấp.']}, thi: {x: 7.6, l: ['Bữa trước tối quá, tôi tưởng lạc bả. Kêu một tiếng, bả thưa ngay sau lưng.']}, san: {x: 11.3, l: ['Vợ tôi hay chào nó lúc đi ngang. Có bữa nó gật đầu.']}
  };
  for (const [w, h, l] of [[1, 1, 'coday trudon'], [2, 1, 'trunut mannap cotre'], [4, 1, 'quaybat vachgo4'], [5, 3, 'khoida'], [2, 1, 'bacthem bientram']]) for (const k of l.split(' ')) KINDS[k] = {w, h, pad: 0}; KINDS.quaybat.thap = true;
  Object.assign(KINDS, {thepcao: {w: 1, h: 3, pad: 0, thep: true}, thepbo: {w: 1, h: 5, pad: 0, thep: true}});
  for (const k of 'gachbat hocben'.split(' ')) KINDS[k] = {wall: true};
  const doc = id => CHU[id] && ['chuvach', CHU[id].x, 0, {id: 'chu_' + id, net: CHU[id].who || 'vach', trong: 1, ...(id === 'thung' ? {toi: 1} : {}), if: 'den_' + id, act: 'Đọc chữ trên vách', run: function* (t) { yield* t.say(CHU[id].who || 'vach', ...CHU[id].l); }}];
  const day = id => [['cuada', AT[id], 0, {id: 'cua_' + id, mo: 0, if: '!xong_' + id}], ['cuada', AT[id], 0, {id: 'mo_' + id, mo: 1, if: 'xong_' + id}], ...(id === 'bong' || id === 'thi' ? [] : [['cuasau', IN[id], ROWSOF[id], {}]]), ...(LAMP[id] ? [['denvach', LAMP[id], 0, {}]] : []), ...(CHU[id] ? [doc(id)] : [])], duoc = l => l.map(x => ['duocda', x, 0, {}]);
  // Two bells, each behind planks and over a hole: only a shot that comes back off the steel gets there. The curtains of arrows, in cells.
  const BELL = [[2, 1.25], [17, 1.25]], FOOT = [[2, 6], [17, 6]], MAN = [{x: 0, y: 3, w: 2, h: 2}, {x: 6, y: 0, w: 2, h: 3}];
  const REN = [{x: 2.6, dung: 0}, {x: 12.4, dung: 1}];   // the two ways out of the fork: left, right. dung: which of them the flame leans to the first time

  Explore.house('nhapmon', {
    name: 'Hầm Nhập Môn', start: 'bong', bed: {room: 'bong', x: 7, y: 7.4},
    rooms: {
      bong: {name: 'Gian Một · Quầy cuối chợ', w: 14, h: 9, look: 'nhapmon', things: [...day('bong'), ...duoc([0.9, 13]), ['quaybat', 5, 5, {}], ['coday', 9, 5, {}], ['thungcu', 0, 0, {}], ['chumcu', 13, 7, {}], ['chumcu', 0, 7, {}]]},
      chuong: {name: 'Gian Hai · Chuông bên kia vách', w: 19, h: 9, look: 'nhapmon', pit: [[0, 0, 6, 3], [4, 3, 2, 2], [13, 0, 6, 3], [13, 3, 2, 2]], things: [...day('chuong'),
        ['vachgo4', 0, 3, {}], ['thepcao', 6, 2, {}], ['thepcao', 12, 2, {vet: 1}], ['vachgo4', 15, 3, {}],
        ['chuongnho', ...BELL[0], {id: 'ch0', if: '!reng0'}], ['chuongnho', ...BELL[0], {id: 'ch0r', if: 'reng0', reng: 1}], ['chuongnho', ...BELL[1], {id: 'ch1', if: '!reng1'}], ['chuongnho', ...BELL[1], {id: 'ch1r', if: 'reng1', reng: 1}], ['vachtruot', 17, 1.95, {}],
        ['daugiay', ...FOOT[0], {huong: 0}], ['loethep', 6, 3.62, {if: 'loe0'}], ['loethep', 13, 3.62, {if: 'loe1', trai: 1}], ['chumcu', 0, 8, {}], ['thungcu', 18, 8, {}]]},
      ten: {name: 'Gian Ba · Màn tên', w: 15, h: 7, look: 'nhapmon', pit: [[2, 3, 13, 4]], spikes: [[10, 0], [10, 1], [10, 2]], things: [...day('ten'), ['loben', 0, 5, {}], ['manten2', 1, 5, {if: '!ngungten', so: 0, W: 2, H: 2, ngang: 1}], ['loten', 6.5, 0, {}], ['loten', 7.5, 0, {}], ['manten2', 7, 3, {if: '!ngungten', so: 1, W: 2, H: 3}], ['vetluot', 1, 5.55, {len: 1}], ['vetluot', 5.5, 1.75, {}], ['daugiay', 9, 0.95, {id: 'giayte', if: 'den_ten !chamgiay', huong: -1, act: 'Chạm dấu giày', r: 50, run: GIAYTE}], ['daugiay', 9, 0.95, {if: 'den_ten chamgiay', huong: -1}]]},
      quai: {name: 'Gian Bốn · Đèn đẩy lùi bóng tối', w: 14, h: 9, look: 'nhapmon', things: [...day('quai'), ['chanlo', AT.quai, 0, {if: 'thochan'}], ...duoc([1.6, 12.6]), ['thepdung', 0, 3, {}], ['vachgo2', 2, 4, {}], ['thungcu', 13, 0, {}], ['chumcu', 13, 6, {}], ['thungcu', 0, 0, {}], ['gheda', 11, 3, {}], ['goibang', 11.6, 3.62, {id: 'bang_quai', if: 'cobang', at: [11.6, 4.35], r: 52, act: 'Lấy gói băng', once: 1, run: BANG}]]},
      vach: {name: 'Gian Năm · Mộc Nhân', w: 14, h: 9, look: 'nhapmon', things: [...day('vach'), ...duoc([1.4, 4.4, 12.6]), ['ghethap', 5.1, 2.5, {k: 0}], ['ghethap', 9.3, 2.9, {k: 1}], ['ghethap', 8.6, 5.6, {k: 2}], ['ghethap', 4.4, 5.2, {k: 3}], ['mocdung', 7, 3.7, {id: 'mocthap', if: 'mocxong !den_vach'}], ['mocdung', 7, 3.7, {id: 'mocdo', if: 'den_vach !doso', at: [7.9, 4], r: 60, act: 'Quẹt lớp sơn đỏ trên vai', run: DOSO}], ['mocdung', 7, 3.7, {id: 'mocso', if: 'doso', so: 1}], ['thungcu', 0, 7, {}], ['chumcu', 13, 7, {}]]},
      thung: {name: 'Gian Sáu · Kho thùng', w: 14, h: 9, look: 'nhapmon', spikes: [[5, 3], [6, 3], [7, 3], [6, 6], [7, 6], [8, 6]], props: [['barrel', 2, 3], ['barrel', 12, 2]], things: [...day('thung'), ...duoc([1.4, 12.8]), ['trudon', 9, 4, {}], ['thungcu', 8, 0, {}], ['thungcu', 10, 0, {}], ['thungcu', 11, 0, {}], ['chumcu', 0, 7, {}], ['gachbat', 2.6, 0, {id: 'gb0', if: '!gachbat'}], ['gachbat', 2.6, 0, {id: 'gb1', if: 'gachbat', bat: 1}]]},
      cuu: {name: 'Gian Bảy · Người gõ dưới sàn', w: 12, h: 8, look: 'nhapmon', things: [...day('cuu'), ...duoc([10.6]), ['vachme', 1.72, 0, {}], ['diemuot', 2.95, 1.85, {}], ['vangoi', 2.05, 1.12, {if: 'loivan'}], ['aokhoac', 3.55, 1.1, {if: 'kedau'}], ['nhiptho', 3.05, 0.4, {if: 'nhiptho'}], ['thungcu', 11, 0, {}], ['chumcu', 11, 1, {}], ['chumcu', 0, 6, {}], ['thungcu', 0, 7, {}]]},
      re: {name: 'Gian Tám · Trong sương', w: 15, h: 9, look: 'nhapmon', things: [['cuasau', IN.re, 9, {}], ['khoida', 5, 0, {}], ['cotre', 7, 5, {}], ['bongchu', 2.6, 0.4, {if: 'goi0'}], ['bongchu', 12.4, 0.4, {if: 'goi1'}], ['vetkhoi', 7.5, 3, {if: '!nga2'}], ['vetkhoi', 7.5, 3, {if: 'nga2', trai: 1}], ['vetbun', 2.6, 1.7, {if: 'bun0'}], ['vetbun', 12.4, 1.7, {if: 'bun1'}]]},
      thi: {name: 'Gian Tám · Trong sương', w: 10, h: 6, look: 'nhapmon', things: [...day('thi'), ['chumcu', 0, 0, {}], ['thungcu', 9, 0, {}], ['cotre', 4, 3, {id: 'cotcuoi'}]]},
      san: {name: 'Gian Chín · Thạch Môn', w: 16, h: 11, look: 'nhapmon', things: [['thachmon', AT.san, 0, {id: 'tm0', mo: 0, if: '!roituong !tranh !xong_san'}], ['hocda', AT.san, 0, {if: 'roituong'}], ['cuada', AT.san, 0, {id: 'mo_san', mo: 1, if: 'tranh'}], ['tmdung', AT.san + 2.35, 66 / T, {if: 'tranh'}], ['cuasau', IN.san, 11, {}], ...duoc([1.6, 4.2, 14.4]), doc('san'), ['hocben', 2.9, 0, {}], ['thepbo', 0, 3, {}], ['thepbo', 15, 3, {}], ['trunut', 7, 6, {}], ['daugiay', 10.6, 8, {if: 'vetphai', huong: 0}]]},
      // Outside, at the edge of the mist: the stop where the last car comes by.
      tram: {name: 'Trạm Đèn', w: 16, h: 9, look: 'tram', things: [['cuasau', IN.tram, 9, {}], ['dentram', 8, 4, {if: '!laumuoi'}], ['dentram', 8, 4, {id: 'cotden', at: [8.5, 5.5], act: 'Đọc chữ trên cột đèn', if: 'laumuoi', run: function* (t) { yield* t.say('cot', ...COT); }}], ['gheda', 3, 6, {}], ['bacthem', 9, 5, {}], ['chumcu', 1, 6, {}], ['bientram', 5, 4, {}], ['bacuot', 8, 7.3, {}], ['cualuoi', 13, 3.2, {if: 'cualuoi'}], ['obanh', 12.2, 4.15, {if: 'banhroi'}]]}
    },
    doors: [...['bong chuong', 'chuong ten', 'ten quai', 'quai vach', 'vach thung', 'thung cuu', 'cuu re', 'thi san', 'san tram'].map(l => { const [a, b] = l.split(' '); return ['d_' + a, a, AT[a], b, IN[b], 'n', {day: 'xong_' + a + ' !vao_' + b, hidden: true, look: 'nhapmon'}]; })],
    path: ['chuong', 'ten', 'quai', 'vach', 'thung', 'cuu', 're', 'thi', 'san'].map(r => '@' + r).concat('@tram:het'),
    goal: h => { const r = h.room(); return h.has('xong_' + r) ? r === 'san' ? ['Ra trạm', ''] : r === 'quai' ? ['Đi về phía tiếng gõ', ''] : ['Qua gian kế tiếp', ''] : ['', '']; },
    scenes: [...[['bong', BONG], ['chuong', CHUONG], ['ten', TEN], ['quai', QUAI], ['vach', VACH], ['thung', THUNG], ['cuu', CUU], ['re', RE], ['thi', THI], ['san', SAN]].map(([id, run]) => ({id, in: id, if: '!xong_' + id, run: function* (t, h) { yield* GIAN(t, h, id, run); }})), {id: 'tram', in: 'tram', run: function* (t, h) { yield* COI(t, h, TRAM(t, h), () => { for (const q of [...t.d.things('xe')]) t.d.unthing(q); for (const f of Object.values(h.doi || {})) t.gone(f); h.doi = null; t.bag.gio = NGAY; t.bag.dau = t.bag.nhan = 1; t.v.gio = NGAY; t.v.dau = 1; h.safe = false; h.set('den_tram', 'laumuoi', 'chuviet', 'het'); }, true); }}]
  });

  // ---- What every room needs
  const mouth = (h, room) => ({x: h.H.rooms[room].X0 + (AT[room] ?? h.H.rooms[room].w / 2) * T, y: h.H.rooms[room].Y0});
  const auto = t => t.auto || t.me.bot, ut = t => one(t, 'ut');
  // What passes in the blink of an eye: a picture over the whole screen, and gone (school-art.js: FLASH).
  function* chop(t, k, secs = 1.5) { t.d.e.emit('chop', t.me, -1); t.v.chop = {k, u: 0}; for (let u = 0; u < secs; u += t.dt) { t.v.chop = {k, u: u / secs}; yield; } t.v.chop = null; yield; }
  // The writing of a room, read aloud: the picture goes to it first.
  function* xem(t, h, id, secs = 0.7) { wall(t, h, id, CHU[id].x); yield* t.wait(secs); yield* t.say(CHU[id].who || 'vach', ...CHU[id].l); }
  // The two of them for a scene: he stands at a, she at u (cells of the room).
  function* PAIR(t, h, room, a, u, pace = 210) {
    const A = one(t, 'anh'), U = ut(t), p = h.pt(room, ...a), q = h.pt(room, ...u); for (const o of [A, U]) { h.apart.add(o); o.hop = null; } if (h.room(U) !== room) h.put(U, p.x - 30, p.y + 20);
    t.also(t.run(U, q.x, q.y, pace)); yield* t.run(A, p.x, p.y, pace); yield* t.until(() => gap(U, q) < 5, 3); for (const o of [A, U]) t.pin(o, 90); return [A, U];
  }
  // The cage springs open; he lights the lamp with his own hand, and the mist goes back.
  function* THAP(t, h, id, {room = id, at = null, act = 'Châm đèn', lit = 'denvach', goal = 'Châm đèn', nap = 'napden'} = {}) {
    const d = t.d, A = t.me, q = at || h.pt(room, LAMP[id], 0.75);
    if (h.set('nap_' + id)) { t.v.look = {x: (q.x + A.x) / 2, y: q.y + 20}; yield* t.wait(0.35); d.e.emit(nap, q, -1); yield* t.wait(0.8); t.v.look = null; }
    t.goal(goal); t.why(''); if (auto(t)) { yield* t.run(A, q.x, q.y + 8, 230); A.hop = null; } yield* t.use({id: 'den', x: q.x, y: q.y, r: 66, act, lit}); t.goal(''); aim(A, N);
    t.grip(A, 'cao', {kind: '', x: q.x + 1}); h.set('lua'); d.e.emit('batlua', A, -1); yield* t.wait(0.6); h.set('den_' + id); d.e.emit('thapden', {x: q.x, y: q.y - 60}, -1); yield* t.wait(0.9); h.clear('lua'); t.let(A); for (const p of d.heroes) { p.armor = p.maxArmor; full(p); }
  }
  // One room from its door to its lamp. After a fall the same task begins again, with nothing lost (n: how often it has been tried).
  const YEN = new Set(['bong', 'chuong', 'ten', 'vach', 'cuu', 're', 'thi']);   // here Út keeps her gun down
  function* GIAN(t, h, id, run) {
    const d = t.d, A = t.me, R = h.H.rooms[id], x = IN[id], so = ROOMS.indexOf(id === 're' ? 'thi' : id), late = d.heroes.filter(p => h.room(p) !== id); let n = h.has('vao_' + id) ? 1 : 0;
    h.up(); if (late.length) h.gather(id, x, R.h - 1.4, late); h.apart = new Set(); h.clear('nap_' + id, 'den_' + id); h.set('vao_' + id); d.s.dg.flags = 3; h.fell = false; h.own = true; t.goal(''); t.shush(); t.v.gian = so; if (d.mate) { d.mate.quiet = YEN.has(id); d.mate.barred = null; d.mate.forget(); } t.duo.onBeast = t.duo.onHurt = null;
    A.hp = Math.max(A.hp, 60); A.armor = A.maxArmor; full(A); h.nest = {room: id, x, y: R.h - 1.6}; d.camp = {...h.pt(id, x, R.h - 1.6)};
    for (; !(yield* run(t, h, n)); n++) { h.fell = false; d.s.dg.flags = 3; }
    t.lesson(); t.goal(''); t.v.look = null; if (d.mate) d.mate.quiet = true; t.duo.onBeast = null; for (const p of d.heroes) if (p.hop) t.let(p); h.apart = new Set(); h.up();
    if (LAMP[id] && !h.has('den_' + id)) yield* THAP(t, h, id); if (SAU[id]) yield* COI(t, h, SAU[id](t, h));
    if (h.set('xong_' + id) && AT[id]) d.e.emit('mocuada', mouth(h, id), -1); for (const p of d.heroes) t.let(p); t.backOff(); t.v.look = null; h.apart = new Set(); h.own = false; h.write();
  }
  // He is down: dark, and once more from the door of this room.
  const nga = (t, h) => h.fell || t.me.down || !t.me.alive;
  function* lai(t, h) { h.lock = ''; h.sweep(); t.goal(''); t.lesson(); yield* h.bed('nga'); t.d.s.marks = []; return false; }
  // A locked room, wave after wave. waves: [() => [beasts]].
  function* TRAN(t, h, id, waves, {text = 'Hạ hết quái', why = '', each = null} = {}) {
    const d = t.d, R = h.H.rooms[id]; h.out(); h.lock = id; h.fell = false; h.write(); d.e.emit('dongcua', h.pt(id, IN[id], R.h), -1); t.goal(text); t.why(why); if (auto(t)) t.also(BAN(t, h, id));
    for (let k = 0; k < waves.length && !nga(t, h); k++) { const L = waves[k]().filter(Boolean); each?.(k, L); while (!nga(t, h) && L.some(m => !m.gone)) yield; if (k < waves.length - 1) yield* t.wait(0.6); }
    if (nga(t, h)) return yield* lai(t, h); h.lock = ''; h.sweep(); h.write(); t.goal(''); d.e.emit('mocua', mouth(h, id), -1); return true;
  }
  // How the machine fights where he is not at the keys (tests, films): keeps away from what is marked, and shoots.
  function* BAN(t, h, id) {
    const d = t.d, A = t.me; h.apart.add(A); while (h.lock === id && !nga(t, h)) {
      const M = d.s.marks.filter(m => m.k !== 'spawn' && m.k !== 'puff' && m.t > 0.2), bad = M.find(m => m.k === 'circle' ? gap(m, A) < m.r + 26 : m.k === 'lane' || m.k === 'spear' ? (() => { const x = A.x - m.x, y = A.y - m.y, u = x * Math.cos(m.a) + y * Math.sin(m.a), v = y * Math.cos(m.a) - x * Math.sin(m.a); return u > -20 && u < m.l + 20 && Math.abs(v) < m.r + 24; })() : m.k === 'cone' && gap(m, A) < m.r + 30);
      if (bad) { let best = null; for (let k = 0; k < 12 && !best; k++) { const a = (bad.a ?? angle(bad, A)) + (k % 2 ? 1 : -1) * (Math.PI / 2 - (k >> 1) * 0.4), x = A.x + Math.cos(a) * 96, y = A.y + Math.sin(a) * 96; if (d.free(x, y) && h.room({x, y}) === id && Engine.kit.trace(t.s.walls, A, x - A.x, y - A.y, 18).fraction > 0.98) best = {x, y}; } if (best) { yield* t.run(A, best.x, best.y, 256); A.hop = null; } else yield* t.wait(0.1); continue; }
      const L = d.mobs.filter(m => !m.gone && !m.up && !m.guarded && d.clear(A, m.p, 6)).sort((a, b) => gap(a.p, A) - gap(b.p, A)); if (L[0]) { A.hop = null; yield* shootAt(t, A, angle(A, L[0].p)); continue; }
      const m = d.mobs.find(q => !q.gone); if (m) { const o = d.leg(A, m.p); if (o) { yield* t.run(A, A.x + Math.max(-50, Math.min(50, o.x - A.x)), A.y + Math.max(-50, Math.min(50, o.y - A.y)), 230); A.hop = null; } } yield* t.wait(0.12);
    } A.hop = null; h.apart.delete(A);
  }

  // ---- What one practises on. toy: no kill, no coins, and nothing of Út's counts (duo.js).
  Object.assign(MOBS, {
    bongbong: {name: 'Bia Gỗ', hp: 10, r: 19, speed: 0, touch: 0, gold: 0, cost: 0.1, mass: 0, fly: true, toy: true},
    mocnhan: {name: 'Mộc Nhân', hp: 40, r: 27, speed: 0, touch: 0, gold: 0, cost: 1, mass: 0, toy: true},
    thachmon: {name: 'Thạch Môn', title: 'Người gác cửa cuối', hp: 20, r: 38, speed: 74, touch: 0, gold: 0, mass: 0, big: 1}
  });
  for (const k of ['bongbong', 'mocnhan', 'thachmon']) if (!Dungeon.KINDS.includes(k)) Dungeon.KINDS.push(k);
  const im = function* () { for (;;) { this.vx = this.vy = 0; this.p.act = ACT.idle; yield; } };
  Object.assign(Mob.prototype, {
    // Goes where `flow` says (a function of its age). Hit, it turns its back, and the rope takes it up.
    *bongbong() { const p = this.p; for (let u = 0; ; u += this.dt) { if (this.lat === undefined) { const q = this.flow?.(u); if (q) { p.x = q.x; p.y = q.y; } } p.act = ACT.idle; this.vx = this.vy = 0; yield; } },
    *mocnhan() { yield* im.call(this); },
    *thachmon() { yield* im.call(this); }
  });

  // ---- 1. The stall at the end of the market: a rope, six discs of wood, five shots in the gun.
  function* BONG(t, h, n) {
    const d = t.d, A = t.me, U = ut(t), at = (x, y) => h.pt('bong', x, y), B = at(7, 5.6); let got = 0; h.clear('chot1', 'chot2', 'chot3', 'chot4', 'chot5', 'chot6');
    if (!n) { yield* t.wait(0.5); t.closeUp({x: B.x, y: B.y + 6}, 1.45); yield* t.wait(0.4); h.set('batroi'); d.e.emit('batroi', B, -1); yield* t.wait(1.7); t.backOff(); } else h.set('batroi');
    { const q = at(9.5, 6.3); t.goal('Kéo dây hạ bia'); t.why(''); if (auto(t)) { yield* t.run(A, q.x, q.y + 6, 230); A.hop = null; } yield* t.use({id: 'day', x: q.x, y: q.y, r: 66, act: 'Kéo sợi dây', lit: 'coday'}); t.goal(''); aim(A, N); t.grip(A, 'cao', {kind: '', x: q.x + 4}); d.e.emit('keoday', q, -1); yield* t.wait(0.7); t.let(A); }
    t.duo.onBeast = (m, by) => { if (m.lat !== undefined || by !== num(t, A)) return false; m.lat = 1; m.p.guise += 10; got++; h.set('chot' + got); d.e.emit('trungbia', m.p, -1); d.e.emit('chotbat', at(LAMP.bong, 0.2), -1); t.also((function* () { yield* t.wait(0.5); m.up = true; for (let u = 0; u < 0.4; u += t.dt) { m.p.y -= 420 * t.dt; yield; } if (!m.gone) d.remove(m); })()); return false; };
    const ha = (l, tone) => { d.e.emit('habia', at(7, 0.4), -1); return l.map((flow, k) => { const q = flow(0), m = d.spawn('bongbong', q.x, q.y); if (m) { m.flow = u => { const o = flow(Math.max(0, u - 0.7)), k = Math.min(1, u / 0.7), e = 1 - k * (2 - k); return {x: o.x, y: o.y - e * 150}; }; m.hot = true; m.p.guise = tone + k; } return m; }).filter(Boolean); };
    const sach = function* (L) { while (L.some(m => m.lat === undefined)) { if (!t.bag.nap && A.ammo === 0 && !t.v.learn) { t.lesson('nap', {n: 1}); t.also((function* () { yield* t.until(() => A.ammo > 0, 9); t.bag.nap = 1; t.learnt(); yield* t.wait(0.7); t.lesson(); })()); } if (auto(t)) { const m = L.find(q => q.lat === undefined); yield* shootAt(t, A, angle(A, m.flow ? {x: m.p.x, y: m.p.y - 4} : m.p)); yield* t.wait(0.5); } else yield; } };
    if (auto(t)) { const q = at(7, 6.6); h.apart.add(A); yield* t.run(A, q.x, q.y, 230); A.hop = null; }
    t.goal('Bắn trúng sáu bia · {k}/6'.replace('{k}', 0)); t.why('Mỗi bia trúng, một móc trên nắp đèn tuột ra.'); let on = true; t.also((function* () { while (on) { t.goal('Bắn trúng sáu bia · ' + got + '/6'); yield; } })());
    yield* sach(ha([[5, 2.7], [7, 2.4], [9, 2.7]].map(([x, y]) => { const q = at(x, y); return u => ({x: q.x, y: q.y + Math.sin(u * 2 + x) * 4}); }), 0)); yield* t.wait(0.7);
    yield* sach(ha([[7, 2, 0.95, 0], [7, 3.3, 0.8, 2.4]].map(([x, y, v, o]) => { const q = at(x, y); return u => ({x: q.x + Math.sin(u * v + o) * 170, y: q.y}); }), 3)); yield* t.wait(0.8);
    // The last one hangs on a blue string. He says it to himself, and she looks at him.
    const L = ha([u => { const q = at(7, 2.6); return {x: q.x, y: q.y + Math.sin(u * 1.4) * 5}; }], 5); yield* t.wait(0.7); aim(U, angle(U, A)); t.bark('anh', 'Thở ra rồi hãy bắn.', 2.8); yield* t.wait(auto(t) ? 1.6 : 0); yield* sach(L); on = false; yield; t.goal(''); t.lesson(); yield* t.wait(0.9); return true;
  }

  // ---- 2. A shot comes back off steel. By the first bell somebody has worn a place to stand into the floor; the second one is the same, the other way round.
  function* CHUONG(t, h, n) {
    const d = t.d, A = t.me, B = BELL.map(q => h.pt('chuong', ...q)), F = FOOT.map(q => h.pt('chuong', ...q)), R = h.H.rooms.chuong, rung = k => h.has('reng' + k), mine = num(t, A), seen = new Map(); let miss = 0; h.clear('reng0', 'reng1', 'loe0', 'loe1', 'truot');
    let on = true; t.also((function* () { while (on) {
      const live = new Set(); for (const o of t.s.bullets) if (o.owner === mine && !o.foe) { live.add(o.id); seen.set(o.id, o); B.forEach((q, k) => { if (!rung(k) && (k === 0 || h.has('truot')) && Math.hypot(o.x - q.x, o.y - q.y + 18) < 38) { h.set('reng' + k); o.age = 99; seen.delete(o.id); miss = 0; h.clear('loe' + k); d.e.emit('reng', q, -1); } }); }
      for (const id of [...seen.keys()]) if (!live.has(id)) { seen.delete(id); const k = rung(0) ? 1 : 0; if (++miss >= 3 && !rung(k) && h.set('loe' + k)) d.e.emit('keng', {x: R.X0 + (k ? 13 : 6) * T, y: R.Y0 + 3.6 * T}, -1); } yield; } })());
    const ban = function* (k) { h.apart.add(A); yield* t.run(A, F[k].x, F[k].y, 230); A.hop = null; const X = R.X0 + (k ? 13 * T + 4 : 6 * T - 4); for (let i = 0; i < 8 && !rung(k); i++) { yield* shootAt(t, A, angle(A, {x: 2 * X - B[k].x, y: B[k].y - 10}) + [0, 0.02, -0.02, 0.04, -0.04, 0.05, -0.05, 0][i]); yield* t.until(() => rung(k), 1.5); full(A); } };
    if (!n) { yield* t.wait(0.4); look(t, B[0], 0.75); yield* t.wait(1.1); t.v.look = null; }
    t.goal('Rung hai chuông · 0/2'); t.why(''); if (auto(t)) yield* ban(0); yield* t.until(() => rung(0)); t.goal('Rung hai chuông · 1/2'); yield* t.wait(0.7);
    look(t, B[1], 0.8); yield* t.wait(0.6); h.set('truot'); d.e.emit('vachtruot', B[1], -1); yield* t.wait(1.5); t.v.look = null; if (auto(t)) yield* ban(1); yield* t.until(() => rung(1)); on = false; t.goal('Rung hai chuông · 2/2'); d.e.emit('reng', B[0], -1); yield* t.wait(1.6); return true;
  }

  // ---- 3. Arrows without a pause: nobody walks through. Three cells of a dash, two cells of arrows.
  function* TEN(t, h, n) {
    const d = t.d, A = t.me, R = h.H.rooms.ten, box = MAN.map(m => ({x: R.X0 + m.x * T, y: R.Y0 + m.y * T, w: m.w * T, h: m.h * T})), trong = (p, b, e = 0) => p.x > b.x - e && p.x < b.x + b.w + e && p.y > b.y - e && p.y < b.y + b.h + e; let xong = false, dang = 0; h.clear('ngungten', 'man1');
    if (d.mate) d.mate.barred = (p, q) => !h.has('ngungten') && box.some(b => trong(q, b, 16));
    const hat = (x, y) => { const i = num(t, A); t.shove(A, x - A.x, y - A.y); d.e.emit('trungten', A, i); A.skillCd = Math.min(A.skillCd, 0.6); dang = 0.5; t.also((function* () { yield* t.wait(0.42); t.v.acts = t.v.acts.filter(q => q.i !== i || q.k !== 'nga'); })()); };
    t.also((function* () { while (!xong) { yield; dang = Math.max(0, dang - t.dt); if (!A.alive || A.away || A.hop || dang || A.skillTime > 0) continue; const [a, b] = box;
      if (trong(A, a, -2)) { if (A.y < a.y + 14) A.y = a.y - 6; else hat(A.x, h.has('man1') && A.y < a.y + a.h / 2 ? a.y - 26 : a.y + a.h + 26); } else if (trong(A, b, -2)) { if (A.x > b.x + b.w - 14) A.x = b.x + b.w + 6; else hat(b.x - 30, A.y); }
      if (A.y < a.y - 2 && h.set('man1')) t.learnt(); if (A.x > b.x + b.w + 2) { xong = true; t.learnt(); } } })());
    // What the arrows do to whoever only walks.
    if (!n) { const p = h.pt('ten', 1, 1.5), m = d.spawn('nhot', p.x, p.y); yield* t.wait(0.3); if (m) { m.guarded = true; m.hot = true; t.v.look = {x: p.x + 60, y: p.y + 100}; let het = false; m.gen = (function* () { yield* this.pose(ACT.idle, 0.7); yield* this.leap(p.x, p.y + 70, 0.32); yield* this.pose(ACT.wind, 0.4); yield* this.leap(p.x, p.y + 116, 0.22); d.e.emit('trungten', this.p, -1); yield* this.leap(p.x, p.y - 4, 0.26); yield* this.pose(ACT.stun, 0.8); for (const x of [90, 190, 280]) { yield* this.leap(p.x + x, p.y + (x > 200 ? 150 : 10), 0.34); yield* this.pose(ACT.idle, 0.12); } het = true; yield* im.call(this); }).call(m); yield* t.until(() => het || m.gone, 6); if (!m.gone) d.remove(m); } t.v.look = null; }
    t.goal('Băng qua màn tên'); t.why(''); t.lesson('luot', {n: 2});
    if (auto(t)) { h.apart.add(A); for (const [x, y, a] of [[1, 5.5, N], [5.5, 1.7, 0]]) { const q = h.pt('ten', x, y); if (!a) yield* t.run(A, R.X0 + T, q.y, 230); yield* t.run(A, q.x, q.y, 230); A.hop = null; yield* t.until(() => !(A.skillCd > 0), 4); aim(A, a); rollTo(t, A, a); yield* t.until(() => !(A.skillTime > 0), 1); yield* t.wait(0.3); } }
    yield* t.until(() => xong); h.set('ngungten'); d.e.emit('ngungten', h.pt('ten', 7, 1), -1); rut(t, h); if (d.mate) { d.mate.barred = null; d.mate.forget(); } yield* t.wait(0.7); t.lesson(); return true;
  }
  // The spikes at the end of the third room stay down for good once its machine has stopped.
  const rut = (t, h) => { const R = h.H.rooms.ten; t.d.plan.spikes = t.d.plan.spikes.filter(([x]) => (x + 0.5) * T < R.X0 || (x + 0.5) * T > R.X1 || false); };
  function* GIAYTE(t, h, by) { h.own = true; h.apart.add(by); const q = h.pt('ten', 9, 1.35); yield* t.run(by, q.x, q.y, 160); aim(by, N); t.pin(by, 60); yield* t.wait(0.3); yield* chop(t, 'ngoaigoi', 2.6); h.set('chamgiay'); t.let(by); h.apart.delete(by); h.own = false; }

  // ---- 4. The first ones that mean it.
  function* BANG(t, h, by) { h.clear('cobang'); t.d.e.emit('giay', by, -1); by.hp = Math.min(by.maxHp, by.hp + 35); t.pop(by, '+35'); }
  function* QUAI(t, h, n) {
    const d = t.d, at = (x, y) => h.pt('quai', x, y), con = (k, x, y, o) => { const q = at(x, y); return Duo.beast(t, k, q.x, q.y, o); }; h.clear('thochan', 'cobang'); if (!n) yield* t.wait(0.3);
    if (!(yield* TRAN(t, h, 'quai', [() => { const m = con('nhot', 11.6, 1.6); if (d.mate && m) t.also((function* () { d.mate.wait = 9; yield* t.until(() => m.gone || m.jumps, 9); d.mate.wait = 0; })()); return [m]; }, () => [con('nhot', 10.8, 1.5), con('nhot', 12, 5.4, {late: 0.8}), con('cung', 3, 2.6, {post: true})]], {text: 'Giữ lối tới đèn', each: (k, L) => { if (!k) { t.emote('giat', d.heroes, 0.9); return; } const c = L.find(m => m.p.kind === 'cung'); t.also((function* () { look(t, c.p, 0.5); t.bark('ut', 'Bên trái anh!', 2.4); yield* t.wait(1.4); t.v.look = null; })()); }}))) return false;
    yield* t.wait(0.4); if (t.me.hp < 80) h.set('cobang'); return true;
  }

  // ---- 5. The wooden man. His club sticks in the floor after every blow; then the two pins at his shoulders catch the light.
  function* VACH(t, h, n) {
    const d = t.d, A = t.me, c = h.pt('vach', 7, 3.7), X = {tay: 0, trai: h.has('gaytrai') ? 0 : 2, phai: h.has('gayphai') ? 0 : 2}; h.clear('mocxong'); const m = d.spawn('mocnhan', c.x, c.y); if (!m) return true; m.hot = m.spare = true; m.target = () => A.alive ? A : null; let truot = 0;
    t.duo.onBeast = (q, by, o) => {
      if (q !== m || by !== num(t, A)) return false; if (!(X.tay > 0)) { d.e.emit('buigo', q.p, -1); return false; } const u = o.shot ? o.shot.x - q.p.x : 0, k = u < -5 ? 'trai' : u > 5 ? 'phai' : X.trai ? 'trai' : 'phai';
      if (!X[k]) { d.e.emit('buigo', q.p, -1); return false; } X[k]--; d.e.emit('keng', {x: q.p.x + (k === 'trai' ? -24 : 24), y: q.p.y - 34}, -1); if (!X[k]) { h.set('gay' + k); d.e.emit('chotgay', q.p, -1); } return 0;
    };
    m.gen = (function* () { const p = this.p; yield* this.pose(ACT.idle, 1.1); while (X.trai || X.phai) {
      if (!A.alive || h.fell) { yield; continue; } p.guise = 1; const a = this.toward(), k = this.mark({k: 'cone', x: p.x, y: p.y, a, r: 214, w: 0.62, d: 1.5}); d.e.emit('nhacchuy', p, this.slot); yield* this.pose(ACT.wind, 1.5, () => this.face(a, 9)); d.cone(this, p.x, p.y, a, 214, 0.62, 15, 60); d.e.emit('nenchuy', {x: p.x + Math.cos(a) * 92, y: p.y + Math.sin(a) * 92}, this.slot); h.set('ghebay');
      p.guise = 2; X.tay = 3; h.set('mocket'); for (; X.tay > 0 && (X.trai || X.phai); X.tay -= this.dt) { this.vx = this.vy = 0; p.act = ACT.stun; yield; } X.tay = 0; h.clear('mocket'); if (!X.trai && !X.phai) break; p.guise = 3; d.e.emit('keoday', p, -1); yield* this.pose(ACT.wind, 0.7); p.guise = 0; if (++truot === 3) d.e.emit('keng', p, -1); yield* this.rest(1); } p.guise = 0; yield* im.call(this); }).call(m);
    yield* t.wait(0.5); if (!n) { t.v.look = {x: (A.x + c.x) / 2, y: c.y + 40}; yield* t.wait(1.4); t.v.look = null; } h.lock = 'vach'; h.write(); t.goal('Chờ lúc Mộc Nhân mắc chùy, bắn hai chốt vai'); t.why('');
    if (auto(t)) t.also((function* () { h.apart.add(A); while (!m.gone && (X.trai || X.phai) && !nga(t, h)) { const k = X.trai ? -1 : 1, q = h.pt('vach', 7 + k * 0.36, 7.1); if (X.tay > 0.3) { yield* t.run(A, q.x, q.y, 256); A.hop = null; yield* shootAt(t, A, N); yield* t.wait(0.12); } else { const s = h.pt('vach', 7, 8.1); yield* t.run(A, s.x, s.y, 256); A.hop = null; yield; } } })());
    while ((X.trai || X.phai) && !nga(t, h)) yield; if (nga(t, h)) { if (!m.gone) d.remove(m); return yield* lai(t, h); }
    d.s.marks = []; h.lock = ''; h.write(); t.goal(''); yield* t.wait(0.8); h.clear('mocket'); if (!m.gone) d.remove(m); h.set('mocxong'); d.e.emit('halong', c, -1); yield* t.wait(1.3);
    // He has folded his arms and holds the lantern out, at the height of a hand.
    yield* THAP(t, h, 'vach', {at: h.pt('vach', 7, 4.55), lit: 'mocdung', nap: 'cham'}); return true;
  }
  // Under the red paint on his shoulder: pencil, a row of heights, like at the back of the stall at home.
  function* DOSO(t, h, by) {
    const d = t.d, A = t.me, U = ut(t); h.own = true; yield* PAIR(t, h, 'vach', [7.95, 4], [9.1, 4.3], 180); aim(A, W); aim(U, W); t.grip(A, 'chi', {kind: '', x: A.x - 40}); t.closeUp({x: A.x + 2, y: A.y - 18}, 1.9); d.e.emit('cham', A, -1); yield* t.wait(0.8); h.set('doso'); d.e.emit('giay', A, -1); t.let(A); t.pin(A, 60); yield* t.wait(1.2); t.pic = 'vachcao'; yield* t.say('ut', 'Đứng thử coi anh.'); t.pic = null;
    yield* di(t, h, A, 'vach', [[7.86, 3.86]], 90); aim(A, SOUTH); t.pin(A, 60); yield* di(t, h, U, 'vach', [[8.5, 3.95]], 120); aim(U, W); t.grip(U, 'cao', A); yield* t.wait(1); t.grip(U, 'chi', A); yield* t.wait(1.6); t.let(U); t.let(A); t.backOff(); h.apart = new Set(); h.own = false;
  }

  // ---- 6. What stands about in a room fights too: a red barrel, spikes in the floor, a pillar to stand behind.
  const restock = (d, k) => { if (d.s.dg.gone[k] === '1') { d.s.dg.gone = d.s.dg.gone.slice(0, k) + '0' + d.s.dg.gone.slice(k + 1); Dungeon.sync(d.s); } };
  function* THUNG(t, h, n) {
    const d = t.d, A = t.me, R = h.H.rooms.thung, at = (x, y) => h.pt('thung', x, y), own = d.plan.props.map((p, k) => k).filter(k => { const p = d.plan.props[k]; return p.x > R.X0 && p.x < R.X1 && p.y > R.Y0 && p.y < R.Y1; }); for (const k of own) restock(d, k); d.plan.solid = [[R.X0 + 9 * T, R.Y0 + 4 * T, T, T]];
    // They wait round the barrel until he has seen both, the barrel in the west and the pillar in the east.
    const con = (k, x, y, o) => { const q = at(x, y), m = Duo.beast(t, k, q.x, q.y, o); if (m) { const g = m.gen; m.gen = (function* () { while (!h.has('dongthung')) { this.vx = this.vy = 0; this.p.act = ACT.idle; yield; } if (this.cho) yield* this.pose(ACT.idle, this.cho); yield* g; }).call(m); } return m; }; h.clear('dongthung'); const L0 = [con('nhot', 1.6, 2.6), con('nhot', 3.7, 2.9), con('nhot', 2.6, 4.7), con('huc', 6, 1.5, {cho: 1.2})];
    if (!n) { yield* t.wait(0.3); look(t, at(3, 3.4), 0.6); yield* t.wait(1); look(t, at(9.5, 4.4), 0.6); t.bark('ut', 'Khoan bắn. Đợi nó chạy tới.', 3); yield* t.wait(1); t.v.look = null; }
    t.also((function* () { yield* t.until(() => h.lock === 'thung' && (A.y < R.Y0 + 6.6 * T || L0.some(m => m?.gone || m && m.p.hp < m.p.maxHp)), auto(t) ? 1.2 : 12); h.set('dongthung'); })());
    if (!(yield* TRAN(t, h, 'thung', [() => L0], {text: 'Phá vòng vây'}))) return false; d.plan.solid = []; yield* t.wait(0.4); return true;
  }

  // ---- 7. Whoever has been knocking.
  const doi = (t, h, room, a, b, o = {}) => { for (const f of Object.values(h.doi || {})) t.gone(f); const p = h.pt(room, ...a), q = h.pt(room, ...b); return h.doi = {vinh: t.folk('vinh', p.x, p.y, {kind: 'vinh', name: '', speed: 120, ...o}), hien: t.folk('hien', q.x, q.y, {kind: 'hien', name: '', speed: 120, ...o})}; };
  // The two of them walk as one: she leans on him.
  function* DIU(t, F, x, y, pace = 78) { F.vinh.diu = 1; F.hien.diu = 1; t.also(t.walk(F.hien, x + 13, y + 1, pace)); yield* t.walk(F.vinh, x - 13, y, pace); }
  function* CUU(t, h, n) {
    const d = t.d, A = t.me, F = doi(t, h, 'cuu', [2.35, 0.86], [3.02, 1.02]), V = F.vinh, I = F.hien, lie = h.pt('cuu', 3.02, 1.02); h.clear('loivan', 'kedau', 'nhiptho', 'tho1', 'tho2', 'tho3'); I.act = 'nam'; I.a = W; V.act = 'ngoi'; V.a = 0; h.safe = true;
    const [, U] = yield* PAIR(t, h, 'cuu', [4.7, 3.1], [5.6, 3.3], 180); for (const p of [A, U]) aim(p, angle(p, V)); t.closeUp({x: V.x + 80, y: V.y + 46}, 1.5); yield* t.wait(0.5); V.da = 1; t.emote('giat', V, 1.2); yield* t.wait(0.5); yield* t.say('vinh', 'Khoan! Đứng đó!');
    // Both put the guns down. Whoever has answered upstairs speaks first: he knows the voice.
    t.v.tay = 'red green'; yield* t.wait(0.7); if (t.bag.dap === 2) yield* t.say('ut', 'Dạ, con nghe. Tụi con tới rồi, chú ơi.'); else yield* t.say('anh', 'Chú ơi, chú nghe con không?'); yield* t.wait(0.3); V.da = 2; yield* t.wait(0.9); V.da = 0; d.e.emit('datda', V, -1); yield* t.say('vinh', 'Chú gỡ được cái nắp rồi. Hai đứa có lửa không?'); t.backOff(); h.set('nap_cuu');
    // He lights it; she kneels, and puts her jacket under the woman's head.
    t.also((function* () { yield* t.wait(0.4); yield* di(t, h, U, 'cuu', [[3.95, 1.5]], 150); aim(U, W); doll(t, h, 'ut', 'cuu', 3.9, 1.42, 'quy', W); yield* t.wait(0.5); h.set('kedau'); d.e.emit('giay', U, -1); })()); t.let(A); h.apart.delete(A); yield* THAP(t, h, 'cuu', {goal: 'Châm đèn'}); yield* t.until(() => h.has('kedau'), 5);
    // In the ring of light, until she breathes as people breathe. What has been stood is kept.
    t.goal('Ở lại với cô Hiền'); t.why('Đứng trong vòng sáng cạnh cô.'); h.set('nhiptho'); { let p = 0, was = 0; const trong = () => gap(A, lie) < 104; if (auto(t)) { yield* t.run(A, lie.x + 24, lie.y + 62, 200); A.hop = null; } while (p < 3) { if (trong() && !A.away) p += t.dt; const k = Math.floor(p); if (k > was) { was = k; h.set('tho' + k); d.e.emit('tho', lie, -1); } yield; } } t.goal(''); t.why('');
    yield* COI(t, h, (function* () {
    h.apart.add(A); { const q = h.pt('cuu', 4.3, 2.35); yield* t.run(A, q.x, q.y, 170); } aim(A, angle(A, I)); t.pin(A, 90); t.closeUp({x: lie.x + 26, y: lie.y + 18}, 1.65); d.e.emit('ho', lie, -1); yield* t.wait(1); h.clear('nhiptho'); { const f = wakeUp(t, h, 'ut', W); h.apart.add(f); t.pin(f, 90); } I.act = 'ngoi'; I.a = W; I.x = lie.x + 6; h.clear('kedau'); d.e.emit('tinhlai', lie, -1); yield* t.wait(0.9);
    yield* t.say('hien', 'Anh… Ngân đâu rồi?'); yield* t.say('vinh', 'Con ở nhà. Để anh đỡ em dậy.'); V.act = 'dung'; h.set('loivan'); yield* t.walk(V, I.x + 26, I.y - 1, 60); V.act = 'ngoi'; V.a = I.a = SOUTH; V.diu = I.diu = 1; yield* t.wait(0.6); t.backOff(); t.let(A); h.apart.delete(A);
    // Where he has been sitting: a board with a hollow, and rain in it.
    yield* lam(t, h, 'cuu', 2.05, 1.25, {act: 'Xem mảnh ván', lit: 'vangoi', r: 60}); h.apart.add(A); aim(A, N); t.pin(A, 90); yield* t.wait(0.3); yield* chop(t, 'tomiduoi', 2.4); near(t, h, 'cuu', 3, 1.3, 1.6); yield* t.say('ut', 'Cái tô mẻ của em kìa.'); aim(A, 0);
    yield* t.say('vinh', 'Chú gõ hết chỗ này tới chỗ khác. Tới nhà hai đứa mới có người thưa.'); yield* t.wait(0.4);
    yield* talk(t, [['vinh', 'Tối qua cô chú đang dỡ hàng. Con Ngân kêu ngoài cửa. Chú tính làm cho xong rồi mở.', 'Dưới gầm sạp có ai kêu cứu.'], ['ut', 'Cũng gõ như chú hả?'], ['vinh', 'Ừ. Chú mới hỏi “Ai đó?” thì sương tràn vô. Tỉnh dậy nằm sấp trong đống rơm.', 'Tụi chú đi được sáu gian. Tới đây thì bả ngã.'], ['ut', 'Còn người kêu cứu?'], ['vinh', 'Chú gọi khản cổ. Có ai thưa đâu.']]); t.emote('im', [A, U], 1.4); yield* t.wait(1.1);
    V.banh = 1; d.e.emit('giay', V, -1); yield* t.wait(1); yield* t.say('vinh', 'Mua cho con Ngân. Hai đứa ăn đỡ đi.'); yield* t.say('ut', 'Dạ thôi. Chú để phần cho Ngân.'); V.banh = 0; yield* t.wait(0.4);
    near(t, h, 'cuu', 2.2, 1.1, 2); d.e.emit('cham', A, -1); yield* t.wait(0.5); yield* t.say('van', 'Gõ để tìm người nghe.', 'Ai đáp lời cầu cứu dưới sàn, sương kéo người đó cùng những ai đứng sát bên xuống.', 'Tới Trạm Đèn, người còn sống được nhìn về nhà.'); near(t, h, 'cuu', 3, 1.3, 1.6);
    I.diu = V.diu = 0; I.act = 'dung'; I.y += 8; yield* t.wait(0.8); d.e.emit('ngaquy', I, -1); t.emote('giat', I, 0.9); I.act = 'ngoi'; I.y -= 8; t.emote('giat', V, 0.9); V.diu = I.diu = 1; yield* t.wait(1.1);
    { const q = h.pt('cuu', 4.5, 2.2); yield* t.run(A, q.x, q.y, 150); } aim(A, 0); t.grip(A, 'chi', {kind: '', x: A.x + 60}); yield* t.say('anh', 'Tụi con đi mở cửa trước. Cô đỡ rồi, chú cứ theo đèn mà đi.'); t.let(A);
    })(), () => { h.clear('nhiptho', 'kedau'); h.set('loivan'); V.act = I.act = 'ngoi'; V.a = I.a = SOUTH; V.diu = I.diu = 1; V.to = I.to = null; V.x = lie.x + 32; V.y = I.y = lie.y; I.x = lie.x + 6; }); t.v.tay = ''; h.safe = false; d.heal(1); for (const p of d.heroes) { p.armor = p.maxArmor; full(p); } t.backOff(); return true;
  }

  // ---- 8. Two ways, and the same voice out of both. She is behind him and keeps still. Only the flame knows.
  function* RE(t, h, n) {
    const d = t.d, A = t.me, U = ut(t), R = h.H.rooms.re, C = h.pt('re', 8, 6.5); let dung = 1, nham = 0; h.clear('nga2', 'bun0', 'bun1', 'goi0', 'goi1', 'rebat'); h.set('suongday'); h.safe = true;
    const goi = function* () { for (const k of [0, 1]) { h.set('goi' + k); d.e.emit('goianh', h.pt('re', REN[k].x, 1), -1, k ? 'phai' : 'trai'); yield* t.wait(0.9); } yield* t.wait(1.2); h.clear('goi0', 'goi1'); };
    if (!n) { yield* t.wait(0.4); t.v.look = {x: R.X0 + 7.5 * T, y: R.Y0 + 3.4 * T}; yield* goi(); aim(U, N); yield* t.say('ut', 'Hồi nhỏ em kêu anh y vậy đó.'); t.v.look = null; }
    for (let k = 0; k < 2;) {
      if (!h.has('rebat')) { t.goal('Thử lửa bên cột đá'); t.why(''); if (auto(t)) { yield* t.run(A, C.x, C.y, 230); A.hop = null; } yield* t.use({id: 'cot', x: C.x, y: C.y - 8, r: 74, act: 'Bật lửa', lit: 'cotre'}); h.set('rebat', 'lua'); d.e.emit('batlua', A, -1); }
      const G = REN[dung].x * T + R.X0; t.v.nghieng = {x: G, y: C.y - 30}; if (nham > 1) h.set('khoiro'); t.goal('Đi theo ngọn lửa'); t.why('');
      if (auto(t)) { const w = t.bag.lac && nham < 1 ? 1 - dung : dung, q = h.pt('re', REN[w].x, 1.1), m = h.pt('re', REN[w].x, 4.4); h.apart.add(A); yield* t.run(A, m.x, m.y, 240); yield* t.run(A, q.x, q.y, 240); A.hop = null; }
      yield* t.until(() => A.y < R.Y0 + 1.7 * T && (A.x < R.X0 + 5 * T || A.x > R.X0 + 10 * T)); const w = A.x > R.X0 + 7.5 * T ? 1 : 0; t.goal(''); h.apart.add(A); t.pin(A, 9); yield* t.lids(1, 0.45); yield* t.wait(0.25);
      if (w === dung) { k++; if (k < 2) { dung = 0; nham = 0; h.set('nga2'); h.clear('bun0', 'bun1', 'khoiro'); } d.e.emit('buocxa', A, -1); } else { nham++; h.set('bun' + w); d.e.emit('buocxa', A, -1); }
      if (k < 2) { h.put(A, C.x, C.y + 26); if (U && !U.away) h.put(U, C.x - 34, C.y + 44); aim(A, N); t.let(A); h.apart.delete(A); d.mate?.forget(); t.v.nghieng = {x: REN[dung].x * T + R.X0, y: C.y - 30}; yield* t.lids(0, 0.45); }
    }
    t.v.nghieng = null; h.clear('lua', 'suongday', 'khoiro'); h.safe = false; h.set('vao_thi'); h.gather('thi', 5, 4.9); for (const p of d.heroes) aim(p, N); h.apart = new Set(); yield* t.lids(0, 0.6); return true;
  }
  function* THI(t, h) { yield* t.wait(0.5); return true; }

  // ---- 9. The one at the last door. Its lamp is almost out, so it takes everybody for a beast.
  function* SAN(t, h, n) {
    const d = t.d, q = mouth(h, 'san'), R = h.H.rooms.san, A = t.me, U = ut(t), name = {name: 'Thạch Môn', title: 'Người gác cửa cuối'}, P = h.pt('san', 8, 6.5), X = {ket: 0, mo: 0, chot: h.has('chot_san') ? 1 : 0, reng: false, truot: 0, thang: 0, quat: 0}; h.clear('roituong', 'den_san', 'nap_san', 'tranh', 'nguc', 'buitru', 'vetphai', 'loebo', 'rengtm'); h.set('ben' + (X.chot ? 'trai' : 'phai')); h.clear('ben' + (X.chot ? 'phai' : 'trai'));
    if (!n) { yield* t.wait(0.3); yield* PAIR(t, h, 'san', [8.6, 8.6], [7.5, 8.9]); for (const p of [A, U]) aim(p, N); } t.v.look = {x: q.x, y: q.y + 130}; d.e.emit('dadong', q, -1); yield* t.wait(0.8); h.set('roituong'); const m = d.chief('thachmon', q.x, q.y + 86, name); if (!m) { h.set('den_san', 'tranh'); return true; }
    Object.assign(m, {hot: true, spare: true}); m.p.maxHp = 20; m.p.hp = X.chot ? 10 : 20; m.target = () => A.alive && !A.away ? A : null; m.gen = im.call(m); m.p.a = SOUTH; const canh = f => { m.gen = f.call(m); };
    if (!n) {
      d.s.dg.intro = null; d.s.dg.boss = -1; m.guarded = true; m.p.guise = 8; yield* t.wait(1); m.p.guise = 9; d.e.emit('dadong', m.p, -1); t.closeUp({x: q.x, y: q.y + 170}, 1.2); yield* t.wait(2.1); m.p.guise = 8; yield* t.wait(0.4);
      canh(function* () { const p = this.p, x = p.x; for (let u = 0; u < 1.8; u += this.dt) { const k = u / 1.8, e = k * k * (3 - 2 * k); p.x = x + 96 * e; p.act = ACT.move; p.a = SOUTH; this.vx = this.vy = 0; yield; } yield* im.call(this); }); d.e.emit('dadong', m.p, -1); yield* t.wait(2.3);
      m.p.guise = 0; d.e.emit('dentat', {x: m.p.x, y: m.p.y - 40}, -1); t.emote('giat', d.heroes, 1.1); yield* t.wait(0.8); d.s.dg.intro = {t: 1.6, name: name.name, title: name.title, k: 'thachmon', alias: name}; d.e.emit('boss', m.p, -1); for (const p of d.heroes) t.let(p); h.apart = new Set(); t.backOff(); d.mate?.forget();
    } d.s.dg.boss = m.slot; m.guarded = false; t.v.look = null;
    // What counts: the bell at its flank, by way of the steel; then one shot into the open chest. Everything else is stone.
    t.duo.onBeast = (o, by, w) => {
      if (o !== m || by !== num(t, A) || !w.shot) return false; const b = w.shot;
      if (X.mo > 0) { X.mo = 0; X.ket = 0; X.reng = false; X.chot++; X.truot = X.thang = 0; h.set('chot_san'); h.clear('nguc', 'rengtm', 'vetphai', 'loebo'); d.e.emit('chotgay', m.p, -1); return X.chot > 1 ? 9 : 10; }
      if (X.ket > 0 && !X.reng && b.bounces > 0 && (X.chot ? b.x < m.p.x - 4 : b.x > m.p.x + 4)) { X.reng = true; h.set('rengtm'); d.e.emit('reng', {x: m.p.x + (X.chot ? -58 : 58), y: m.p.y - 10}, -1); X.mo = 4; X.ket = 4.2; h.set('nguc'); return false; }
      d.e.emit('keng', {x: b.x, y: b.y}, -1); if (X.ket > 0 && !b.bounces && ++X.thang >= 2) h.set('loebo'); return false;
    };
    // Back to the head of the room, its face to them all the way: there is always the length of the room to lure it down.
    const ve = function* (to, pace = 120) { const p = this.p; for (let u = 0; u < 4 && gap(p, to) > 10; u += this.dt) { const o = d.clear(p, to, 40) ? to : d.leg(p, to) || to, a = angle(p, o); p.x += Math.cos(a) * pace * this.dt; p.y += Math.sin(a) * pace * this.dt; p.act = ACT.move; p.a = SOUTH; this.vx = this.vy = 0; yield; } };
    const life = function* () {
      const p = this.p, nha = {x: q.x, y: q.y + 96}; yield* this.pose(ACT.idle, 0.6); for (;;) {
        if (X.chot > 1) { yield* im.call(this); }
        if (X.chot === 1 && !X.lui) {   // back to the head of the room; out of the hollow in the wall comes one beast; the bell hangs on the other side now
          X.lui = true; h.clear('benphai'); h.set('bentrai'); p.guise = 0; yield* ve.call(this, nha); if (!X.nhot) { const c = h.pt('san', 2.9, 1); d.e.emit('dadong', c, -1); X.nhot = Duo.beast(t, 'nhot', c.x, c.y); } yield* this.pose(ACT.idle, 0.6); }
        const T0 = this.target(); if (!T0) { yield* this.pose(ACT.idle, 0.2); continue; } p.guise = 0;
        if (this.far() < 170 && !X.quat) { X.quat = 1; p.guise = 3; const a = this.toward(); this.mark({k: 'cone', x: p.x, y: p.y, a, r: 220, w: 0.6, d: 1.5}); yield* this.pose(ACT.wind, 1.5, () => this.face(a, 9)); d.cone(this, p.x, p.y, a, 220, 0.6, 15, 90); d.e.emit('dongcuada', p, this.slot); yield* this.pose(ACT.strike, 0.35); p.guise = 0; yield* this.rest(0.8); continue; }
        X.quat = 0; if (gap(p, P) < 210) yield* ve.call(this, nha, 96); yield* this.pose(ACT.idle, 1, () => this.face(this.toward(), 6)); p.guise = 4; const a = this.toward(), len = d.reach(p, a, 900, this.r * 0.85) + this.r; this.mark({k: 'lane', x: p.x, y: p.y, a, l: len, r: this.r + 2, d: 0.9}); d.e.emit('caochan', p, this.slot); yield* this.pose(ACT.wind, 0.9, () => this.face(a, 12));
        const wall = yield* this.dash(a, 560, len + 30, 20, {knock: 70}), dx = Math.max(0, Math.abs(p.x - P.x) - 64), dy = Math.max(0, Math.abs(p.y - P.y) - 32), tru = wall && Math.hypot(dx, dy) < this.r + 26; p.guise = 0;
        if (!tru) { if (wall) { d.e.emit('dap', p, this.slot); yield* this.stun(0.7); } if (++X.truot === 2) h.set('buitru'); yield* this.rest(0.5); continue; }
        X.truot = 0; h.clear('buitru'); d.e.emit('damtru', P, this.slot); X.ket = 6; if (!X.chot) h.set('vetphai'); if (X.reng) { X.mo = 4; X.ket = 4.2; h.set('nguc'); d.e.emit('reng', p, -1); }
        while (X.ket > 0) { X.ket -= this.dt; if (X.mo > 0 && (X.mo -= this.dt) <= 0) h.clear('nguc'); p.act = ACT.stun; p.a = SOUTH; this.vx = this.vy = 0; yield; } X.mo = 0; h.clear('nguc', 'vetphai', 'loebo'); if (X.chot > 1) continue; d.e.emit('dadong', p, -1); yield* this.rest(0.7);
      }
    }; m.gen = life.call(m);
    h.lock = 'san'; h.write(); t.goal('Giữ Thạch Môn đứng yên'); t.why('Dụ nó đâm vào trụ.');
    if (auto(t)) t.also((function* () { h.apart.add(A); while (X.chot < 2 && !m.gone && !nga(t, h)) {
      if (X.mo > 0) { const s = h.pt('san', m.p.y < P.y ? 10.9 : 8, m.p.y < P.y ? Math.min(6, (m.p.y - R.Y0) / T + 1.2) : 9.6); if (!d.clear(A, m.p, 5)) yield* t.run(A, s.x, s.y, 256); t.pin(A, 1.5); yield* shootAt(t, A, angle(A, m.p)); yield* t.wait(0.3); continue; }
      if (X.ket > 0) { const k = X.chot ? -1 : 1, s = h.pt('san', 8 + k * 3.4, 7.7), F = k > 0 ? R.X1 - T - 4 : R.X0 + T + 4, b = {x: m.p.x + k * 28, y: m.p.y}; yield* t.run(A, s.x, s.y, 256); t.pin(A, 1.5); yield* shootAt(t, A, angle(A, {x: 2 * F - b.x, y: b.y}) + (Math.random() - 0.5) * 0.05); full(A); yield* t.wait(0.3); continue; }
      A.hop = null; const a = angle(m.p, P), s = {x: P.x + Math.cos(a) * 120, y: P.y + Math.sin(a) * 96}; if (gap(A, s) > 26) { const o = d.clear(A, s, 18) ? s : d.leg(A, s) || s, g = Math.min(40, gap(A, o)), b = angle(A, o); yield* t.run(A, A.x + Math.cos(b) * g, A.y + Math.sin(b) * g, 256); A.hop = null; } yield; } h.apart.delete(A); })());
    while (X.chot < 2 && !m.gone && !nga(t, h)) { m.p.x = Math.max(R.X0 + 108, Math.min(R.X1 - 108, m.p.x)); m.p.y = Math.max(R.Y0 + 60, Math.min(R.Y1 - 40, m.p.y)); yield; }
    const xoa = () => { if (!m.gone) d.remove(m); if (d.boss === m) d.boss = null; Object.assign(d.s.dg, {boss: -1, hint: null}); d.duel = null; }; if (nga(t, h)) { xoa(); h.clear('roituong'); return yield* lai(t, h); }
    // It kneels. Nothing else is left in the room, and he lights what has gone out.
    t.duo.onBeast = null; t.goal(''); h.lock = ''; h.write(); d.hush(); d.s.marks = []; for (const o of [...d.mobs]) if (o !== m) d.remove(o); d.heal(1); d.s.dg.boss = -1; m.guarded = true;
    // The last shot throws it back a step, clear of the pillar: whoever brings the flame has to get at its chest, and both must be seen when it nods.
    { const p = m.p, y0 = p.y, y1 = Math.abs(p.x - P.x) < 170 && y0 < P.y + 70 ? Math.min(y0, P.y - 244) : y0; if (y1 < y0) { d.e.emit('dadong', p, -1); canh(function* () { for (let u = 0; u < 0.5; u += this.dt) { const k = Math.min(1, u / 0.5); p.y = y0 + (y1 - y0) * k * (2 - k); p.act = ACT.stun; p.a = SOUTH; this.vx = this.vy = 0; yield; } p.y = y1; yield* im.call(this); }); yield* t.wait(0.6); } }
    m.p.guise = 6; m.gen = im.call(m); d.e.emit('quyda', m.p, -1); look(t, m.p, 0.7); yield* t.wait(1.6); t.v.look = null; h.set('nap_san');
    { const p = m.p; yield* THAP(t, h, 'san', {at: {x: p.x, y: p.y + 40}, act: 'Châm lại đèn', goal: 'Châm lại đèn trong ngực Thạch Môn', lit: 'thachmon'}); p.guise = 7; yield* COI(t, h, (function* () { yield* t.wait(0.8);
      const x = Math.max(R.X0 + 130, Math.min(R.X1 - 130, p.x)), y = Math.min(9.8, (p.y - R.Y0) / T + 1.55), k = (x - R.X0) / T; yield* PAIR(t, h, 'san', [k + 0.55, y], [k - 0.55, y + 0.05]); aim(A, N); aim(U, N); t.closeUp({x: p.x, y: p.y + 20}, 1.4); p.guise = 10; d.e.emit('dadong', p, -1); yield* t.wait(1.8);
      // She puts the gun down and nods. It nods as well, and makes way.
      t.v.tay = 'green'; yield* t.wait(0.5); U.gat = 1; t.emote('vui', U, 1); yield* t.wait(1.1); p.guise = 7; yield* t.wait(0.5); p.guise = 10; yield* t.wait(0.7); p.guise = 11; t.backOff();
      const x0 = p.x, y0 = p.y, GX = q.x + 2.35 * T, GY = q.y + 66; t.v.look = {x: q.x + 40, y: q.y + 110}; canh(function* () { for (let u = 0; u < 2.6; u += this.dt) { const k = u / 2.6, e = k * k * (3 - 2 * k); p.x = x0 + (GX - x0) * e; p.y = y0 + (GY - y0) * e; p.act = ACT.move; p.a = SOUTH; this.vx = this.vy = 0; yield; } p.x = GX; p.y = GY; yield* im.call(this); }); yield* t.wait(2.9); xoa(); h.clear('roituong'); h.set('tranh'); d.e.emit('mocuada', q, -1); yield* t.wait(1); t.v.tay = '';
      const F = doi(t, h, 'san', [IN.san - 0.2, 10.3], [IN.san + 0.2, 10.4], {fade: 0}), a = h.pt('san', 9.6, 4.6), b = h.pt('san', 8, 0.8); t.also(PAIR(t, h, 'san', [6.4, 3.4], [5.6, 3.9])); t.v.look = {x: P.x, y: P.y - 60}; F.vinh.diu = F.hien.diu = 1; yield* DIU(t, F, h.pt('san', 10, 8).x, h.pt('san', 10, 8).y, 100); yield* DIU(t, F, a.x, a.y, 100); for (const p of [A, U]) aim(p, angle(p, F.vinh)); t.v.look = {x: q.x, y: q.y + 120}; yield* DIU(t, F, b.x, b.y, 96); for (const f of [F.vinh, F.hien]) t.gone(f, true); h.doi = null;
      })(), () => { xoa(); h.clear('roituong'); h.set('tranh'); for (const f of Object.values(h.doi || {})) t.gone(f); h.doi = null; }); }
    yield* xem(t, h, 'san'); t.v.look = null; for (const p of [A, U]) t.let(p); h.apart = new Set(); return true;
  }

  // ==== What the light brings back ========================================================================
  const SAU = {
    *bong(t, h) {
      const d = t.d, [A, U] = yield* PAIR(t, h, 'bong', [3.4, 1.5], [5.6, 1.6]); aim(A, 0); aim(U, N); t.closeUp({x: A.x + 60, y: A.y - 34}, 1.5); yield* t.wait(0.4); yield* t.say('vach', ...CHU.bong.l); aim(U, W); yield* t.say('ut', 'Hồi nãy anh đọc được rồi hả?'); yield* t.say('anh', 'Chưa.');
      h.set('daybay'); d.e.emit('luotgio', A, -1); yield* t.wait(1); yield* chop(t, 'dayxanh', 1.9); t.backOff(); d.e.emit('rengxa', mouth(h, 'bong'), -1); t.emote('giat', [A, U], 0.9); aim(A, 0); aim(U, 0); yield* t.wait(0.8);
    },
    *chuong(t, h) { const g = mouth(h, 'chuong'), d = t.d; yield* PAIR(t, h, 'chuong', [8.8, 1.6], [10.4, 1.9]); for (const p of d.heroes) aim(p, 0); t.closeUp({x: g.x + 50, y: g.y + 50}, 1.35); yield* t.wait(0.4); yield* t.say('vach', ...CHU.chuong.l); yield* t.wait(0.9); for (let k = 0; k < 2; k++) { d.e.emit('goxa', g, -1); yield* t.wait(0.55); } t.emote('giat', d.heroes, 0.9); for (const p of d.heroes) aim(p, N); yield* t.wait(0.7); },
    *ten(t, h) { const d = t.d; yield* t.wait(0.3); const [A, U] = yield* PAIR(t, h, 'ten', [9.3, 1.7], [8.5, 1.9]); aim(A, 0); aim(U, 0); { const q = h.pt('ten', 10.1, 1); t.closeUp(q, 1.4); } yield* t.say('vach', ...CHU.ten.l); aim(U, 0); aim(A, W); yield* t.say('ut', 'Anh Hai, hồi đó mấy bữa ngoại ôm gối qua ngủ với mình…'); yield* t.say('anh', 'Ừ. Cũng mỗi tuần một bữa.'); t.backOff(); t.let(A); h.apart.delete(A); if (auto(t)) { yield* GIAYTE(t, h, A); h.own = true; } },
    *quai(t, h) {
      const d = t.d, A = t.me, U = ut(t), g = mouth(h, 'quai'); h.set('thochan'); d.e.emit('thochan', g, -1); yield* t.wait(1.7); h.clear('thochan'); d.e.emit('tho', {x: g.x, y: g.y - 20}, -1); yield* PAIR(t, h, 'quai', [6.3, 1.7], [7.8, 2]); aim(A, N); aim(U, N); yield* t.wait(0.3); yield* t.say('tiengchu', 'Còn ai ở đó không? Tay bả lạnh hết rồi.'); yield* t.say('anh', 'Con nghe! Chú gõ thêm một cái đi!'); yield* t.wait(0.7); d.e.emit('goxa', g, -1); yield* t.wait(0.4);
    },
    *vach(t, h) { yield* t.wait(0.2); yield* PAIR(t, h, 'vach', [8.8, 1.7], [10.7, 1.9]); for (const p of t.d.heroes) aim(p, N); yield* xem(t, h, 'vach'); t.v.look = null; if (auto(t)) { yield* DOSO(t, h, t.me); h.own = true; } },
    *thung(t, h) {
      const d = t.d, [A, U] = yield* PAIR(t, h, 'thung', [9.2, 2], [10.6, 1.9]); aim(A, N); aim(U, N); t.closeUp({...h.pt('thung', 9.9, 0.6)}, 1.6); yield* t.wait(0.5); yield* t.say('vachma', ...CHU.thung.l); yield* t.say('ut', 'Anh coi chữ “tối” nè. Má cũng gạch một đường tới tận chữ i.'); aim(A, W); yield* t.say('anh', 'Ừ, giống. Đi thôi em.'); aim(U, W); yield* t.say('ut', 'Anh có nhìn đâu.'); yield* t.wait(0.7);
      aim(A, N); t.grip(A, 'cao', {kind: '', x: A.x + 12}); d.e.emit('giay', A, -1); yield* t.wait(0.5); yield* chop(t, 'haitoi', 3); t.let(A); t.pin(A, 60); t.backOff(); const g = h.pt('thung', 2.6, 0.2); t.v.look = {x: g.x + 130, y: g.y + 60}; d.e.emit('goxa', g, -1); yield* t.wait(0.6); d.e.emit('goda', g, -1); h.set('gachbat'); d.e.emit('gachroi', g, -1); aim(A, W); t.emote('giat', d.heroes, 0.9); yield* t.wait(1.2);
    },
    *thi(t, h) { yield* t.wait(0.2); yield* PAIR(t, h, 'thi', [6.8, 1.6], [6, 2.1]); for (const p of t.d.heroes) aim(p, N); yield* xem(t, h, 'thi'); t.v.look = null; }
  };

  // ==== 5 · Out: the stop with the lamp, a door from home, and the last car ================================
  // What their father has cut into the post with the point of a knife.
  const COT = ['Về khuya phải gõ hai lần. Gõ lần đầu, thằng lớn còn bận giả bộ ngủ.'], NGAY = 86400;
  // The clock of a life: one second is a minute, and it stands still while somebody talks (generators beside the story do).
  function* DONGHO(t, h) { t.bag.gio ??= NGAY; for (;;) { if (!h.apart.has(t.me) && !t.me.away) t.bag.gio = Math.max(3661, t.bag.gio - t.dt * 60); t.v.gio = Math.round(t.bag.gio); yield; } }
  // The car and its driver move as one. q.lam: the little lorry with a windscreen (school-art.js: trekCart).
  function xeTu(t, x, y) { const d = t.d, q = d.thing('xe', x, y, {a: 0, go: 0, dist: 0, wheel: 1, open: 0, sound: '', plain: 1, lam: 1, tai: 1}); return {q, place(X) { q.dist += Math.abs(X - q.x); q.x = X; }}; }
  function* TRAM(t, h) {
    const d = t.d, me = t.me, R = h.H.rooms.tram, post = h.pt('tram', 8.5, 5.5), pace = 100; h.own = true; t.goal(''); h.up(); h.gather('tram', 7.2, 8.2); for (const p of d.heroes) t.pin(p, 90); h.clear('den_tram', 'cualuoi', 'cuatan', 'moctay', 'diao', 'diday', 'banhroi', 'laumuoi', 'chuviet', 'kho1', 'kho2', 'kho3', 'kho4'); h.set('nap_tram', 'vao_tram'); d.camp = {...h.pt('tram', 8, 7)}; if (d.mate) d.mate.quiet = true; t.v.gian = 9; h.safe = true;
    const F = doi(t, h, 'tram', [8.2, 8.75], [7.75, 8.8]), V = F.vinh, I = F.hien, A = one(t, 'anh'), U = ut(t); V.a = I.a = N; V.diu = I.diu = 1; t.v.look = {x: post.x - 10, y: post.y + 60}; yield* t.wait(0.7);
    // Four wet hands on the step. One dries for every one of them who goes over it.
    { const s = h.pt('tram', 8, 7.3), q = [[A, 7.3, 6.5], [U, 6.5, 6.8]]; let k = 0; for (const [p, x, y] of q) { const o = h.pt('tram', x, y); yield* t.run(p, s.x - 20, s.y - 6, 150); h.set('kho' + ++k); d.e.emit('cham', p, -1); t.also(t.run(p, o.x, o.y, 150)); yield* t.wait(0.5); } const o = h.pt('tram', 6.1, 7.4); yield* DIU(t, F, s.x, s.y - 4, 84); h.set('kho3'); d.e.emit('cham', V, -1); yield* t.wait(0.35); h.set('kho4'); d.e.emit('cham', I, -1); yield* DIU(t, F, o.x, o.y, 84); V.a = I.a = 0; }
    for (const p of [A, U]) { aim(p, 0); t.pin(p, 90); } t.grip(A, 'ngo', {kind: '', x: A.x + 40}); t.grip(U, 'ngo', {kind: '', x: U.x + 40}); t.closeUp({x: A.x - 14, y: A.y - 4}, 1.5); yield* t.wait(0.7); yield* chop(t, 'vongtay', 2.6);
    t.bag.gio = NGAY; t.bag.dau = 1; t.v.gio = NGAY; t.v.dau = 1; t.backOff(); d.e.emit('quacua', me, -1); t.v.quacua = {u: 0}; for (let u = 0; u < 4.4; u += t.dt) { t.v.quacua = {u}; yield; } t.v.quacua = null; t.also(DONGHO(t, h)); t.closeUp({x: (A.x + U.x) / 2, y: A.y - 14}, 1.7); yield* t.wait(0.4);
    aim(U, angle(U, A)); yield* t.say('ut', 'Anh, cái này có đau không?'); t.let(A); t.pin(A, 90); t.grip(A, 'keo', {kind: '', x: A.x + 20}); d.e.emit('giay', A, -1); yield* t.wait(0.7); yield* chop(t, 'sotay', 2.2); for (const p of [A, U]) t.let(p); t.backOff(); t.v.look = null; h.safe = false; h.write();
    yield* THAP(t, h, 'tram', {at: post, goal: 'Thắp đèn trạm', act: 'Thắp đèn', lit: 'dentram'}); yield* t.wait(0.5);

    // A screen door stands in the road, and behind it somebody small on the tips of her toes.
    const G = h.pt('tram', 13, 3.4); d.e.emit('khoaxoay', G, -1); h.set('cualuoi'); t.emote('giat', [V, I], 1.2); yield* PAIR(t, h, 'tram', [9.6, 5.7], [9, 6.5], 180); aim(A, 0); aim(U, 0); t.closeUp({x: G.x - 70, y: G.y + 30}, 1.3); yield* t.wait(1.6); yield* t.say('bengan', 'Ba má về chưa?');
    aim(A, W); t.emote('im', A, 1); yield* t.wait(0.5); yield* chop(t, 'munghoi', 2.2); aim(A, 0); I.diu = V.diu = 0; t.also(t.walk(V, G.x - 78, G.y + 46, pace)); yield* t.walk(I, G.x - 30, G.y + 26, pace); I.a = N; yield* t.say('hien', 'Má đây, Ngân ơi. Ngó qua đây nè con.');
    // Two steps, for whoever plays: as far as the door, and no further.
    t.backOff(); for (const p of [A, U]) { t.let(p); h.apart.delete(p); } t.goal('Về nhà'); { const q = {x: G.x + 34, y: G.y + 44}; if (auto(t)) { yield* t.run(me, q.x, q.y, 200); me.hop = null; } yield* t.until(() => gap(me, G) < 86, 40); } t.goal(''); h.apart.add(A); h.apart.add(U); t.also(t.run(U, G.x - 96, G.y + 92, 190)); yield* t.run(A, G.x + 44, G.y + 50, 160); aim(A, N); t.pin(A, 90); t.closeUp({x: G.x, y: G.y - 4}, 1.75);
    // Ngân looks straight at her mother and does not see her. The hook goes through the hand that lies on the wire.
    I.act = 'moi'; h.set('moctay'); yield* t.wait(1.1); d.e.emit('khoaxoay', G, -1); yield* t.wait(1.5); t.emote('giat', I, 1); I.act = 'dung'; yield* t.say('bengan', 'Dì ơi, con nghe ngoài sân có người.'); h.clear('moctay'); h.set('diday'); yield* t.wait(1.2);
    V.banh = 1; d.e.emit('giay', V, -1); yield* t.walk(V, G.x - 2, G.y + 34, 150); V.a = N; t.emote('hoi', V, 1.2); yield* t.wait(0.9); h.set('cuatan'); d.e.emit('nhoacua', G, -1); yield* t.wait(1.3); V.banh = 0; h.set('banhroi'); d.e.emit('datxuong', V, -1); t.emote('giat', V, 1); h.clear('cualuoi', 'cuatan', 'diday'); yield* t.wait(1.8);
    t.goal('Tìm đường về'); t.closeUp({x: V.x - 12, y: V.y - 6}, 1.6); aim(U, 0); t.pin(U, 90); yield* t.wait(1); yield* t.say('hien', 'Con bé ở với dì nó rồi, anh.'); V.act = 'cui'; yield* t.wait(0.7); h.clear('banhroi'); d.e.emit('giay', V, -1); V.act = 'dung'; V.a = Math.PI / 2; V.banh = 1; yield* t.wait(1.4); yield* t.say('vinh', 'Hồi đi mua nó dặn chú đừng bỏ ngò.');
    V.banh = 0; I.banh = 1; d.e.emit('giay', I, -1); yield* t.wait(1.7); d.e.emit('giay', I, -1); I.banh = 0; t.backOff(); t.v.look = null; { const g = h.pt('tram', 4, 6.95); t.also((function* () { yield* DIU(t, F, g.x, g.y + 14, 88); V.x = g.x - 13; I.x = g.x + 14; V.y = I.y = g.y - 7; V.act = I.act = 'ngoi'; V.seat = I.seat = 1; V.a = I.a = SOUTH; })()); } for (const p of [A, U]) t.let(p); h.apart = new Set(); h.own = true;

    // Soot on the post, and a line under it.
    yield* lam(t, h, 'tram', 8.5, 5.5, {act: 'Giữ để lau muội đèn', lit: 'dentram', giu: true, moi: p => { t.v.viet = p > 0 ? {k: 'cotlau', p: Math.min(0.999, p)} : null; }}); h.set('laumuoi'); h.apart.add(A); aim(A, N); t.pin(A, 200); yield* t.wait(0.5); t.v.viet = null; t.pic = 'chucot'; yield* t.say('cot', ...COT); t.pic = ''; t.grip(A, 'cao', {kind: '', x: A.x + 10}); t.closeUp({x: post.x + 6, y: post.y - 30}, 1.7); t.emote('vui', A, 1.3); yield* t.wait(2.6);
    // He sits down on the step under it. What he has never told anybody.
    t.let(A); { const s = h.pt('tram', 9.85, 5.93); yield* t.run(A, s.x, s.y + 8, 90); } const S0 = doll(t, h, 'anh', 'tram', 9.85, 5.93, 'ngoi', 0, {seat: 1}); h.apart.add(U); { const q = h.pt('tram', 10.5, 6.75); yield* t.run(U, q.x, q.y, 150); } aim(U, W); t.pin(U, 200); t.closeUp({x: S0.x + 26, y: S0.y - 8}, 1.6); yield* t.wait(1.1);
    yield* t.say('anh', 'Út nè. Cái đêm ba má không về… anh có nghe gõ cửa.'); yield* t.wait(0.7); yield* t.say('ut', 'Em nhớ anh nói ba má về rồi. Em chạy xuống bếp kiếm hoài.'); yield* t.wait(0.4); yield* t.say('anh', 'Tay anh để trên cái then rồi. Anh chờ ba hỏi… “Chủ nhà ơi, còn chỗ ngủ hông?”'); yield* t.wait(1.3); yield* t.say('ut', 'Sao anh không kể với ngoại?'); yield* t.wait(0.5); yield* t.say('anh', 'Anh sợ ngoại hỏi… “Nghe rồi, sao con không mở?”'); yield* t.wait(1.2);
    // She sits down beside him, and wipes the soot off his hand with the tail of her shirt.
    { const s = h.pt('tram', 10.42, 5.93); yield* t.run(U, s.x, s.y + 8, 80); } const S1 = doll(t, h, 'ut', 'tram', 10.42, 5.93, 'ngoi', W, {seat: 1}); t.closeUp({x: (S0.x + S1.x) / 2, y: S0.y - 14}, 1.9); yield* t.wait(0.8); S1.lau = 1; for (let k = 0; k < 3; k++) { d.e.emit('giay', S1, -1); yield* t.wait(0.4); } yield* t.say('anh', 'Dơ áo em.'); yield* t.say('ut', 'Anh để yên coi.'); yield* t.wait(1.6); S1.lau = 0;

    // Two lights in the mist: somebody has seen the lamp burn. He bends down and looks up at it through the glass.
    const y = R.Y0 + 2.1 * T, X = R.X0 + 6.6 * T, C = xeTu(t, R.X0 - 360, y); t.backOff(); t.v.look = {x: X + 10, y: y + 120}; C.q.go = 1; d.e.emit('xemay', {x: R.X0, y}, -1); for (let u = 0; u < 4.6; u += t.dt) { const k = Math.min(1, u / 4.6), e = 1 - (1 - k) ** 2; C.place(R.X0 - 360 + (X - R.X0 + 360) * e); yield; } C.q.go = 0; d.e.emit('phanhtay', C.q, -1); C.q.cui = 1; yield* t.wait(0.7);
    V.act = I.act = 'dung'; V.seat = I.seat = 0; { const a = wakeUp(t, h, 'anh', N), u = wakeUp(t, h, 'ut', N); h.apart.add(a); h.apart.add(u); const p = h.pt('tram', 8.6, 4.5), q = h.pt('tram', 9.6, 4.6); t.also(DIU(t, F, R.X0 + 5.3 * T, y + 116, 96)); t.also((function* () { yield* t.run(u, q.x + 16, q.y + 30, 170); yield* t.run(u, q.x, q.y, 170); aim(u, N); t.pin(u, 90); })()); yield* t.run(a, post.x + 74, post.y - 10, 170); yield* t.run(a, p.x + 30, p.y, 170); aim(a, N); t.pin(a, 90); } yield* t.wait(0.5);
    yield* t.say('chutu', 'Mười hai năm rồi tui mới thấy đèn nhánh này sáng lại. Ai thắp đó?'); C.q.cui = 0; yield* t.say('anh', 'Dạ, tụi con. Hồi trước ai thắp vậy chú?'); yield* t.say('chutu', 'Có hai vợ chồng. Bảy đêm xuống coi đèn một bận.', 'Tui tới đầu dốc đã nghe kêu “Anh Tư, ghé!”'); t.emote('im', [A, U], 1.4); yield* t.wait(1.2); yield* t.say('anh', 'Chú nhớ lần cuối chở họ về là bữa nào không?'); yield* t.say('chutu', 'Để tui giở sổ coi. Bốn người lên hết đi.'); V.a = I.a = 0; yield* t.say('vinh', 'Xe chú chạy ngang chợ Cầu Dừa hông? Cho vợ chồng tui xuống đó.');
    // He sees the mark on the man's wrist, pulls the brake and gets out.
    yield* t.wait(0.5); d.e.emit('phanhtay', C.q, -1); yield* t.wait(0.4); d.e.emit('cuaxe', C.q, -1); C.q.tai = 0; const J = t.folk('chutu', X + 56, y + 58, {kind: 'chutu', name: 'Chú Tư', speed: 110, a: Math.PI / 2}); yield* t.walk(J, V.x + 62, V.y - 2, 100); J.a = W; yield* t.wait(0.4); yield* t.say('chutu', 'Chú mới qua cửa đầu à? Còn tám cửa nữa mới về tới nhà. Xe này về Quán Trọ Miệng Hầm thôi.'); t.emote('im', [V, I], 1.6); yield* t.wait(1.3);
    // He helps her up; they sit in the back.
    { const tail = {x: X - 92, y: y + 54}; V.diu = 0; t.also(t.walk(J, tail.x + 40, tail.y + 12, 84)); t.also(t.walk(I, tail.x + 6, tail.y + 4, 74)); yield* t.walk(V, tail.x - 24, tail.y + 10, 74); yield* t.wait(0.4); I.hide = true; C.q.khach = 1; d.e.emit('buocxa', I, -1); yield* t.wait(0.6); V.hide = true; C.q.khach = 2; d.e.emit('buocxa', V, -1); J.a = 0; yield* t.wait(0.5); t.gone(I); t.gone(V); h.doi = null; }
    // The pencil from behind his ear. She holds it out; he looks at the empty wood under the line and understands.
    yield* t.run(U, J.x + 34, J.y + 14, 150); aim(U, W); t.grip(U, 'chi', J); J.act = 'moi'; yield* t.wait(0.8); J.act = 'dung'; t.let(U); t.also(t.walk(J, X + 56, y + 58, 100)); yield* t.run(U, post.x + 44, post.y + 14, 170); yield* t.run(A, post.x + 2, post.y + 6, 160); aim(U, W); aim(A, 0); t.grip(U, 'chi', A); t.grip(A, 'chi', U); yield* t.wait(0.9); t.let(U); t.let(A); aim(A, N); h.apart.delete(A); t.v.look = null;
    yield* lam(t, h, 'tram', 8.5, 5.5, {act: 'Giữ để viết lời nhắn', lit: 'dentram', giu: true, moi: p => { t.v.viet = p > 0 ? {k: 'cotden', p} : null; }}); h.set('chuviet'); t.bag.nhan = 1; h.apart.add(A); t.pin(A, 90); yield* t.wait(1.7); t.v.viet = null;
    { const p = {x: X + 24, y: y + 70}; yield* t.run(U, p.x + 40, p.y + 20, 180); yield* t.run(U, p.x, p.y, 180); aim(U, angle(U, A)); t.pin(U, 90); } t.v.look = {x: post.x - 20, y: post.y - 40}; aim(A, angle(A, U)); yield* t.say('anh', 'Đọc được không?'); yield* t.say('ut', 'Anh xích qua chút. Anh che đèn rồi.'); yield* t.run(A, post.x + 62, post.y + 4, 110); aim(A, angle(A, U)); yield* t.wait(0.5); t.emote('vui', U, 1.2); yield* t.wait(1.2); t.let(A); h.apart.delete(A); t.v.look = null;
    { const q = {x: C.q.x - 74, y: y + 62}; t.goal('Lên xe'); if (auto(t)) { yield* t.run(me, q.x + 120, q.y + 40, 220); yield* t.run(me, q.x, q.y + 6, 220); me.hop = null; } yield* t.use({id: 'xe', x: q.x, y: q.y, r: 88, act: 'Lên xe', lit: 'xe'}); t.goal(''); }
    A.away = U.away = true; h.apart.add(A); h.apart.add(U); C.q.khach = 4; t.gone(J); C.q.tai = 1; d.e.emit('cuaxe', C.q, -1); t.v.look = {x: post.x - 40, y: post.y - 60}; yield* t.wait(1);
    // Out of habit he waves at the post. There is nobody under it any more, only what is written there.
    C.q.go = 1; d.e.emit('xemay', C.q, -1, 'di'); for (let u = 0, x = C.q.x; u < 5.4; u += t.dt) { C.place(x + 92 * u * Math.min(1, u / 1.2)); C.q.vay = u > 1 && u < 3 ? 1 : 0; if (u > 4.2) t.v.lids = Math.min(1, (u - 4.2) / 1.1); yield; } yield* t.lids(1, 0.2); d.unthing(C.q); t.v.look = null; h.set('het');
  }

  S.nhapmon3 = function* (t, d) {
    begin(t); const h = new Explore.House(t, d, 'nhapmon'), mau = t.bag.sung || (t.bag.sung = 'do'); d.s.dg.flags = 3; h.apart = new Set(); h.clear('ngungten', 'man1', 'roituong', 'suongday', 'thochan', 'dongthung', 'ghebay', 'mocket', 'nguc', 'buitru', 'vetphai', 'loebo', 'rengtm', 'e_tram', 'lua', 'khoiro', 'goi0', 'goi1');
    const m = Duo.begin(t, h, mau, true); if (m) m.quiet = true; t.v.tay = ''; if (h.has('xong_ten')) { h.set('ngungten'); rut(t, h); } h.set(h.has('chot_san') ? 'bentrai' : 'benphai');
    // Whoever comes back begins in the room they had not finished.
    const id = [...ROOMS.slice(0, 7), h.has('vao_thi') ? 'thi' : 're', 'san'].find(k => !h.has('xong_' + k)) || 'tram', R = h.H.rooms[id]; for (const p of d.heroes) { full(p); aim(p, N); } h.gather(id, IN[id], R.h - 1.6); h.nest = {room: id, x: IN[id], y: R.h - 1.6}; for (const k of [...ROOMS.slice(0, 7), 're', 'thi', 'san']) { if (k === id) break; h.set('r_' + k); } if (id === 'tram') h.set('xong_san'); yield* t.wait(0.4); h.busy++; yield* t.lids(0, 0.9); h.busy--;
    yield* h.run(); if (S.nhapmon4) { t.bag.x = ''; yield* t.turn(3); } else { t.close('Hai anh em thắp lại hết đèn trong Hầm Nhập Môn, rồi theo xe chú Tư về Quán Trọ Miệng Hầm.', h.way, true); d.finish('thang'); }
  };
  S.don = function* (t) { begin(t); yield* t.lids(0, 0.6); };
  globalThis.School = {num, angle, aim, full, look, lam, near, auto, ut, doll, wakeUp, di, tha, chop, doi, DIU, shootAt, KID, KHO: {BIA, CHUONGNHO, GIA}, GOC: {BELL, FOOT, REN}};   // gates.js goes on with the same hands
})();
