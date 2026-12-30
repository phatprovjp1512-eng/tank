// Hội Thợ Săn: "Hầm Nhập Môn", the opening of the game and the place where one learns to play it. A brother (red) and a sister (green) sit at
// supper in a rented room; somebody under the floor calls the roll, she answers out of habit, and the floor opens. Below is a school: a dungeon
// of rank C whose teacher is a door (Thầy Môn). They pick a weapon out of a heap, the guns remember a hand that knew how to roll, and room by
// room they learn one thing at a time, until the last lesson is the teacher himself. What is true: prototypes/hoi-tho-san/truyen/ham-nhap-mon.md.
// The rules of a place one walks through: explore.js. How it looks: school-art.js.
//
// How a room teaches (skill gamedev-craft-onboarding): one thing to learn, seen before it is explained; the card says the keys (Tale.CARDS); it
// goes on when it has been done, not when it has been read; whoever is stuck is helped a little more each time, and in the end let through (tries).
(() => {
  'use strict';
  const S = Tale.SCRIPTS, {KINDS} = Explore, {MOBS, ACT, Mob} = Dungeon, {lead, talk, begin, one, gap, carry} = Opening, KID = {anh: 'red', ut: 'green'}, T = 64;
  const other = who => who === 'anh' ? 'ut' : 'anh', NAME = {anh: 'Anh Hai', ut: 'Út'}, roll = (lo, hi) => lo + Math.random() * (hi - lo);

  Object.assign(Tale.WHO, {thaymon: {name: 'Thầy Môn', pic: ['x', 'thaymon'], color: '#c9d3c0'}, tiengdat: {name: 'Tiếng Dưới Nền Nhà', pic: ['x', 'tiengdat'], color: '#e0c48a'}});
  Saga.CLUES.nhapmon = [];

  // ==== What there is to learn ===========================================================================
  // keys: at a keyboard ('chuot': the mouse). pad: the button on a phone (hud-art.js; 'can': the stick). text: what for; pc, touch: how. btn: the button that glows (tale-ui.js).
  Object.assign(Tale.CARDS, {
    di: {keys: ['W', 'A', 'S', 'D'], pad: ['can'], text: 'Đi lại', pc: 'Giữ phím W, A, S, D để đi', touch: 'Kéo ngón tay ở nửa bên trái màn hình', btn: 'stick'},
    xem: {keys: ['E'], pad: ['hand'], text: 'Cầm, mở, xem đồ vật', pc: 'Lại gần món đồ rồi bấm E', touch: 'Lại gần món đồ rồi chạm nút bàn tay', btn: 'use-btn'},
    ban: {keys: ['chuot'], pad: ['gun'], text: 'Bắn', pc: 'Đưa chuột vào mục tiêu rồi nhấp', touch: 'Giữ nút súng, súng tự ngắm', btn: 'fire'},
    nap: {keys: ['R'], pad: ['reload'], text: 'Nạp đạn', pc: 'Bấm R để nạp sớm', touch: 'Chạm vào hàng đạn để nạp sớm', btn: 'ammo-hud'},
    nay: {keys: ['chuot'], pad: ['gun'], text: 'Bắn đạn nảy', pc: 'Đứng trên dấu chân, bắn vào dấu X trên tường', touch: 'Đứng trên dấu chân, kéo nút súng về phía dấu X', btn: 'fire'},
    nay2: {keys: ['chuot'], pad: ['gun'], text: 'Bắn đạn nảy', pc: 'Tự tìm chỗ đứng, bắn vào tường cho đạn dội tới chuông', touch: 'Tự tìm chỗ đứng, kéo nút súng để ngắm vào tường', btn: 'fire'},
    lan: {keys: ['Q'], pad: ['roll'], text: 'Lăn né', pc: 'Bấm Q', touch: 'Chạm nút lăn', btn: 'skill-btn'},
    lanqua: {keys: ['Q'], pad: ['roll'], text: 'Lăn xuyên qua màn tên', pc: 'Đi về phía bên phải rồi bấm Q', touch: 'Kéo cần sang phải rồi chạm nút lăn', btn: 'skill-btn'},
    lannap: {keys: ['chuot', 'Q'], pad: ['gun', 'roll'], text: 'Bắn hết đạn rồi lăn', pc: 'Bắn hết năm viên, bấm Q là súng đầy lại', touch: 'Bắn hết năm viên, chạm nút lăn là súng đầy lại', btn: 'skill-btn'},
    ne: {keys: ['W', 'A', 'S', 'D'], pad: ['can'], text: 'Né vệt đỏ', pc: 'Thấy vệt đỏ thì bước ra, hoặc bấm Q', touch: 'Thấy vệt đỏ thì kéo cần chạy ra, hoặc lăn'},
    thung: {keys: ['chuot'], pad: ['gun'], text: 'Bắn thùng đỏ', pc: 'Đứng xa, nhấp vào thùng đỏ giữa đám nhớt', touch: 'Đứng xa, kéo nút súng về phía thùng đỏ', btn: 'fire'},
    cuu: {keys: ['W', 'A', 'S', 'D'], pad: ['can'], text: 'Cứu bạn', pc: 'Đi lại sát bên bạn rồi đứng yên', touch: 'Đi lại sát bên bạn rồi đứng yên'}
  });

  // ==== The two houses ===================================================================================
  // Prefixed names: KINDS is one table for every house of the game.
  for (const [w, h, l] of [[2, 2, 'giuongtro'], [2, 1, 'bepnho banxep'], [1, 1, 'quatdung ghiday chongsach chaucay'], [2, 1, 'ghetruong trong'], [3, 2, 'dongvk']]) for (const k of l.split(' ')) KINDS[k] = {w, h};
  for (const [w, h, l] of [[1, 3, 'vachda'], [4, 1, 'vachda2']]) KINDS[l] = {w, h, pad: 0};   // no slit between the two of them: no shot goes straight to the bell
  for (const k of 'cuatro anhquay cuamua lichtuong duocda bangphan loten dauxphan'.split(' ')) KINDS[k] = {wall: true};
  const SEAT = {ut: [3.42, 3.62], anh: [6.58, 3.62]};

  Explore.house('nhatro', {
    name: 'Hầm Nhập Môn', start: 'phong', bed: {room: 'kho', x: 6.5, y: 6.4}, bare: '!cosung', green: '!biet',
    rooms: {
      phong: {name: 'Phòng Trọ', w: 10, h: 6, look: 'nhatro', things: [
        ['cuatro', 3, 0, {id: 'cua', act: 'Mở cửa ra ngoài', pop: 'Ngoài trời mưa lớn quá, giờ này không đi đâu được.'}],
        ['anhquay', 4.4, 0, {id: 'anh', act: 'Xem tấm hình', pop: 'Hình ba má chụp trước quầy bắn bong bóng. Hồi đó tối nào quầy cũng đông.'}],
        ['cuamua', 5.9, 0, {id: 'cuaso', act: 'Nhìn ra cửa sổ', pop: 'Mưa từ chiều tới giờ chưa tạnh. Dưới hẻm nước ngập tới mắt cá chân.'}],
        ['lichtuong', 7.25, 0, {id: 'lich', act: 'Xem tờ lịch', pop: 'Hôm nay hai mươi ba. Có một ngày khoanh mực đỏ, ghi là giỗ ba má.'}],
        ['giuongtro', 0, 0, {id: 'giuong', at: [1.3, 2.4], act: 'Xem giường tầng', pop: 'Giường tầng dưới của Anh Hai, tầng trên của Út. Chăn gấp gọn hết rồi.'}],
        ['capsach', 2.45, 1.05, {id: 'cap', at: [2.5, 1.6], act: 'Mở cặp', pop: 'Trong cặp của Út có sách với một tờ đơn xin nghỉ học hai bữa.'}],
        ['bepnho', 8, 0, {id: 'noimi', if: '!bung !dattm', at: [8.7, 1.4], act: 'Bưng tô mì', nau: 1, run: BUNG}], ['bepnho', 8, 0, {id: 'bep2', if: 'bung'}], ['bepnho', 8, 0, {id: 'bep3', if: 'dattm'}],
        ['banxep', 4, 3, {id: 'ban0', if: '!bung !dattm'}], ['banxep', 4, 3, {id: 'ban', if: 'bung !dattm', at: [5, 4.32], r: 70, act: 'Đặt tô mì xuống bàn', run: AN}], ['banxep', 4, 3, {id: 'ban2', if: 'dattm !cuasan', mi: 1}],
        ['ghenho', ...SEAT.ut, {}], ['ghenho', ...SEAT.anh, {}], ['quatdung', 9, 3, {}], ['cuasan', 5, 3.86, {if: 'cuasan'}]
      ]},
      gieng: {name: '', w: 13, h: 8, look: 'gieng', things: []},
      kho: {name: 'Kho Vũ Khí Cũ', w: 13, h: 8, look: 'nhapmon', things: [
        ['thaymon', 6.5, 0, {id: 'thay', mo: 0, if: '!xongkho'}], ['thaymon', 6.5, 0, {id: 'vaoham', mo: 1, if: 'xongkho', at: [6.5, 0.62], act: 'Bước vào hầm', run: XUONG}],
        ['duocda', 1.6, 0, {}], ['duocda', 4, 0, {}], ['duocda', 9, 0, {}], ['duocda', 11.4, 0, {}],
        ['bangphan', 2.8, 0, {id: 'bang1', act: 'Đọc bảng phấn', pop: 'Bảng ghi: “Khoá trước còn 0 trò”. Con số 0 cũ lắm rồi, phấn mờ hết.'}], ['chongsach', 0, 0, {}], ['chaucay', 12, 0, {}], ['bangphan', 10.2, 0, {id: 'bang2', act: 'Đọc bảng phấn', to: 1, pop: 'Bảng ghi: “Dùng xong nhớ trả lại chỗ cũ”. Không ai làm theo hết.'}],
        ['dongrom', 6.5, 7.1, {}], ['dongvk', 5, 3, {id: 'dong0', if: '!lac !dosap'}], ['dongvk', 5, 3, {id: 'dong1', if: 'lac !dosap', lac: 1}], ['dongvk', 5, 3, {id: 'dong2', if: 'dosap', sap: 1}],
        // What old pupils have left. Each of them can be taken into the hand, and each of them has something against it.
        ['vkcu', 4.35, 4.1, {id: 'vk_lao', m: 'lao', if: 'chon !dosap', act: 'Cầm thử cây lao', run: THU}], ['vkcu', 8.75, 4.35, {id: 'vk_khien', m: 'khien', if: 'chon !dosap', act: 'Cầm thử tấm khiên', run: THU}],
        ['vkcu', 3.3, 5.5, {id: 'vk_kiem', m: 'kiem', if: 'chon !dosap', act: 'Cầm thử cặp kiếm', run: THU}], ['vkcu', 9.9, 5.6, {id: 'vk_roi', m: 'roi', if: 'chon !dosap', act: 'Cầm thử con rối', run: THU}],
        ['vkcu', 2.5, 3, {id: 'vk_vong', m: 'vong', if: 'chon !dosap', act: 'Cầm thử vòng đao', run: THU}], ['vkcu', 10.5, 3.1, {id: 'vk_drone', m: 'drone', if: 'chon !dosap', act: 'Cầm thử cái máy bay nhỏ', run: THU}],
        ...['lao', 'khien', 'kiem', 'roi', 'vong', 'drone'].map((m, k) => ['vkcu', [4.35, 8.75, 3.3, 9.9, 2.5, 10.5][k], [4.1, 4.35, 5.5, 5.6, 3, 3.1][k], {m, if: '!chon'}]),
        ...['lao', 'khien', 'kiem', 'roi', 'vong', 'drone'].map((m, k) => ['vkcu', [4.35, 8.75, 3.3, 9.9, 2.5, 10.5][k], [4.1, 4.35, 5.5, 5.6, 3, 3.1][k], {m, if: 'chon dosap'}]),
        ['bangsung', 6.5, 5.12, {id: 'vk_sung0', if: '!chon'}], ['bangsung', 6.5, 5.12, {id: 'sung', if: 'chon !cosung', at: [6.5, 5.5], r: 46, act: 'Xem hai cái báng súng', run: SUNG}]
      ]}
    },
    doors: [], path: ['noimi:bung', 'ban:trongkho', 'vk_lao', 'sung:cosung', 'vaoham:het'],
    goal: h => h.has('trongkho') ? h.has('xongkho') ? ['Bước vào hầm', 'Cổng về nhà nằm ở cuối hầm. Muốn tới đó thì phải học xong.'] : h.has('chon') ? ['Chọn một món vũ khí', 'Trong hầm có quái, đi tay không là không được.'] : ['', '']
      : !h.has('ranh') ? ['', ''] : h.has('bung') ? ['Đặt tô mì lên bàn', 'Mì còn nóng, ăn liền mới ngon.'] : ['Bưng tô mì ra bàn', 'Mì trên bếp chín rồi, cả hai anh em đều đói.'],
    scenes: []
  });

  // The rooms of the school, in the order of the lessons. Each opens the next: the way on is the teacher's own mouth.
  const ROOMS = ['bong', 'chuong', 'ten', 'quai', 'vach', 'thung', 'cuu', 'thi', 'san'], AT = {bong: 7, chuong: 7, ten: 15.4, quai: 7, vach: 7, thung: 7, cuu: 6, thi: 7.5, san: 8.5}, IN = {...AT, ten: 1.5};
  const day = (room, words) => [['thaymon', AT[room], 0, {id: 'thay_' + room, mo: 0, if: '!xong_' + room}], ['thaymon', AT[room], 0, {id: 'mo_' + room, mo: 1, if: 'xong_' + room}], ...(room === 'bong' ? [] : [['cuasau', IN[room], ROWSOF[room], {}]]), ...(words || [])];
  const ROWSOF = {bong: 9, chuong: 9, ten: 6, quai: 9, vach: 9, thung: 9, cuu: 8, thi: 9, san: 11};
  const duoc = l => l.map(x => ['duocda', x, 0, {}]), bang = (x, id, pop, o = {}) => ['bangphan', x, 0, {id, act: 'Đọc bảng phấn', pop, ...o}];
  // The bell behind the wall: from no place in the room can it be hit straight, with one bounce off the north wall from a whole patch of floor.
  const BELL = [{x: 1.6, y: 3.6}, {x: 12.4, y: 3.6}], CURTAIN = [4.5, 8.5, 12];

  Explore.house('nhapmon', {
    name: 'Hầm Nhập Môn', start: 'bong', bed: {room: 'bong', x: 7, y: 6.6},
    rooms: {
      bong: {name: 'Bài Một: Tập Bắn', w: 14, h: 9, look: 'nhapmon', things: [...day('bong'), ...duoc([1.4, 4.6, 9.4, 12.6]), bang(3, 'b_bong', 'Bảng ghi: “Mỗi khẩu năm viên”. Bên dưới vẽ năm cái vòng tròn.'), ['ghetruong', 11, 0, {}], ['chaucay', 13, 0, {}], ['chongsach', 0, 0, {}]]},
      chuong: {name: 'Bài Hai: Đạn Nảy', w: 14, h: 9, look: 'nhapmon', pit: [[0, 0, 5, 2], [0, 2, 3, 3], [9, 0, 5, 2], [11, 2, 3, 3]], things: [...day('chuong'), ...duoc([5.6, 8.4]),
        ['vachda', 3, 2, {}], ['vachda2', 0, 5, {}], ['vachda', 10, 2, {}], ['vachda2', 10, 5, {}],
        ['chuongdong', BELL[0].x, BELL[0].y, {id: 'ch0', if: '!reng0'}], ['chuongdong', BELL[0].x, BELL[0].y, {id: 'ch0r', if: 'reng0', reng: 1}], ['chuongdong', BELL[1].x, BELL[1].y, {id: 'ch1', if: 'chuong2 !reng1'}], ['chuongdong', BELL[1].x, BELL[1].y, {id: 'ch1r', if: 'reng1', reng: 1}],
        ['dauxphan', 3.4, 0, {if: 'phan0'}], ['dauchan', 5.75, 4.15, {if: 'phan0'}], ['dauxphan', 10.6, 0, {if: 'phan1'}], ['dauchan', 8.25, 4.15, {if: 'phan1', nguoc: 1}]]},
      ten: {name: 'Bài Ba: Lăn Né', w: 17, h: 6, look: 'nhapmon', things: [...day('ten'), ...duoc([2.8, 6.5, 13.4]), ...CURTAIN.flatMap((x, k) => [['loten', x, 0, {}], ['manten', x, 6, {if: '!xong_ten', so: k}]])]},
      quai: {name: 'Bài Bốn: Quái Thật', w: 14, h: 9, look: 'nhapmon', things: [...day('quai'), ...duoc([1.4, 4.6, 9.4, 12.6]), bang(11, 'b_quai', 'Bảng ghi: “Quái không cắn trò nào ngồi học ngoan”. Ai đó gạch chữ “không”.'), ['ghiday', 1, 6, {}], ['ghiday', 12, 6, {}], ['ghiday', 3, 2, {}], ['ghiday', 10, 2, {}], ['ghetruong', 1, 0, {}], ['chaucay', 0, 0, {}], ['chongsach', 13, 0, {}]]},
      vach: {name: 'Bài Năm: Né Vệt Đỏ', w: 14, h: 9, look: 'nhapmon', things: [...day('vach'), ...duoc([1.4, 4.6, 9.4, 12.6]), ['vongphan', 7, 3.7, {}], ['ghetruong', 0, 0, {}], ['ghetruong', 12, 0, {}], ['chongsach', 3, 0, {}], ['chaucay', 10, 0, {}]]},
      thung: {name: 'Bài Sáu: Dùng Đồ Trong Phòng', w: 14, h: 9, look: 'nhapmon', spikes: [[4, 5], [5, 5], [8, 5], [9, 5]], props: [['barrel', 6, 3], ['barrel', 2, 2], ['barrel', 11, 2], ['barrel', 2, 7], ['barrel', 11, 7]], things: [...day('thung'), ...duoc([1.4, 4.6, 9.4, 12.6]), ['chongsach', 0, 0, {}], ['ghetruong', 2, 0, {}], ['chongsach', 13, 0, {}], ['chaucay', 10, 0, {}]]},
      cuu: {name: 'Bài Bảy: Cứu Bạn', w: 12, h: 8, look: 'nhapmon', things: [...day('cuu'), ...duoc([1.4, 10.6]), ['bangphan', 3.4, 0, {to: 2}], ['chieu', 3.2, 6.12, {}], ['chieu', 8.8, 6.12, {}],
        ['banxep', 5, 4, {id: 'bannha', if: '!daan', mi: 1}], ['banxep', 5, 4, {id: 'bannha2', if: 'daan'}], ['ghenho', 4.42, 4.62, {}], ['ghenho', 7.58, 4.62, {}], ['trong', 8, 0, {}], ['chaucay', 0, 0, {}], ['chongsach', 11, 0, {}]]},
      thi: {name: 'Phòng Kiểm Tra', w: 15, h: 9, look: 'nhapmon', spikes: [[7, 4]], props: [['barrel', 3, 3], ['barrel', 11, 3], ['barrel', 3, 6], ['barrel', 11, 6]], things: [...day('thi'), ...duoc([1.4, 4.6, 10.4, 13.6]), ['bangphan', 3, 0, {to: 3}], ['ghiday', 5, 1, {}], ['ghiday', 9, 1, {}], ['ghiday', 5, 7, {}], ['ghiday', 9, 7, {}], ['chongsach', 0, 0, {}], ['chaucay', 14, 0, {}]]},
      san: {name: 'Bài Cuối', w: 17, h: 11, look: 'nhapmon', things: [['thaymon', AT.san, 0, {id: 'thay_san', mo: 0, if: '!roituong !xong_san'}], ['hocthay', AT.san, 0, {if: 'roituong'}], ['cuasau', IN.san, 11, {}], ...duoc([1.6, 5, 12, 15.4]), ['trong', 11, 0, {}], ['ghetruong', 0, 0, {}], ['ghetruong', 15, 0, {}], ['chaucay', 5, 0, {}],
        ['thaymon', AT.san, 0, {id: 'congtrang', cong: 1, if: 'xong_san', at: [AT.san, 0.62], act: 'Bước qua cổng', run: QUACONG}]]}
    },
    doors: ROOMS.slice(1).map((r, k) => ['d_' + ROOMS[k], ROOMS[k], AT[ROOMS[k]], r, IN[r], 'n', {day: 'xong_' + ROOMS[k] + ' !vao_' + r, hidden: true, look: 'nhapmon'}]),
    path: [...ROOMS.slice(1).map(r => '@' + r), 'congtrang:het'],
    goal: h => { const r = h.room(), k = ROOMS.indexOf(r); return r === 'san' ? h.has('xong_san') ? ['Bước qua cổng trắng', 'Bên kia cổng là Hội Thợ Săn. Ở đó có cổng về nhà.'] : ['', ''] : h.has('xong_' + r) ? ['Qua bài tiếp theo', k > 5 ? 'Sắp hết hầm rồi. Cổng nằm sau bài cuối.' : 'Cổng về nhà nằm ở cuối hầm.'] : ['', '']; },
    scenes: [['bong', BONG], ['chuong', CHUONG], ['ten', TEN], ['quai', QUAI], ['vach', VACH], ['thung', THUNG], ['cuu', CUU], ['thi', THI], ['san', SAN]].map(([id, run]) => ({id, in: id, if: '!xong_' + id, run: function* (t, h) { yield* BAI(t, h, id, run); }}))
  });

  // ==== Small things every scene needs ====================================================================
  const mouth = (h, room) => ({x: h.H.rooms[room].X0 + (AT[room] ?? h.H.rooms[room].w / 2) * T, y: h.H.rooms[room].Y0});
  const real = t => t.d.heroes.filter(p => !p.bot), sib = t => one(t, other(lead(t))), num = (t, p) => t.s.players.indexOf(p);
  // The picture takes in whoever speaks (k: how far it goes over to them).
  const look = (t, q, k = 0.5) => { const p = t.me; t.v.look = {x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k}; };
  function* thay(t, h, ...l) { const m = mouth(h, h.room() || 'kho'); t.v.look = {x: m.x - Math.max(-170, Math.min(170, (m.x - t.me.x) * 0.5)), y: m.y - 30}; yield* t.wait(0.45); yield* t.say('thaymon', ...l); t.v.look = null; }
  // Until test(). Whoever is stuck gets help, one piece after the other (a word of the teacher's or something that happens), each after `every` quiet
  // seconds. mark(): a number that changes whenever there is progress; then the clock starts again. The last piece always brings it to an end.
  function* tries(t, test, help = [], {every = 17, mark = () => 0} = {}) {
    for (let quiet = 0, n = 0, was = mark(); !test(); quiet += t.dt) {
      const now = mark(); if (now !== was) { was = now; quiet = 0; }
      if (quiet > (n < help.length ? every : 1e9)) { quiet = 0; const q = help[n++]; if (typeof q === 'string') t.bark('thaymon', q); else yield* q(); }
      yield;
    }
  }
  const angle = (p, q) => Math.atan2(q.y - p.y, q.x - p.x), aim = (p, a) => { p.a = p.aimAngle = a; }, full = p => { if (p.mag) { p.ammo = p.mag; p.reload = 0; } };
  // Somebody the machine plays shows how it is done: turns to the place and shoots once. False: the gun is being loaded.
  function* shootAt(t, p, a) { for (let u = 0; u < 0.35; u += t.dt) { aim(p, a); yield; } if (p.reload > 0 || !p.alive) return false; p.cooldown = 0; aim(p, a); t.e.shoot(p, num(t, p)); return true; }
  // Rolls that way, whoever it is, even while the story leads them.
  const rollTo = (t, p, a) => { p.hop = null; p.skillCd = 0; p.recover = 0; return t.e.useSkill(p, num(t, p), {skillA: a, moveA: a}); };
  const steer = I => Number.isFinite(I?.moveA) ? {x: Math.cos(I.moveA), y: Math.sin(I.moveA)} : {x: (I?.right ? 1 : 0) - (I?.left ? 1 : 0), y: (I?.down ? 1 : 0) - (I?.up ? 1 : 0)};
  // Who sits, lies or falls is somebody of the story; the hero is put aside meanwhile (as in bus.js).
  const doll = (t, h, who, room, x, y, act, a = 0, o = {}) => { const p = one(t, who), q = h.pt(room, x, y); if (p) { h.put(p, q.x, q.y); p.away = true; h.apart.add(p); } return (h.dolls ||= {})[who] = t.folk(KID[who], q.x, q.y, {sheet: 'h', kind: KID[who], act, a, name: '', ...o}); };
  const wakeUp = (t, h, who, a = Math.PI / 2) => { const f = h.dolls?.[who], p = one(t, who); if (f) { t.gone(f); delete h.dolls[who]; } if (p) { p.away = false; h.apart.delete(p); if (f) h.put(p, f.x, f.y); aim(p, a); } return p; };

  // ==== 1 · The rented room ===============================================================================
  function* PHONG(t, h) {
    const d = t.d, me = t.me, hai = lead(t) === 'anh', q = h.pt('phong', 2.9, 3.1); h.apart = new Set();
    h.put(me, q.x, q.y); aim(me, 0); if (real(t).length < 2) doll(t, h, other(lead(t)), 'phong', ...SEAT[other(lead(t))], 'ngoi', hai ? 0 : Math.PI, {seat: 1}); else { const b = sib(t), o = h.pt('phong', 2.2, 4.3); h.put(b, o.x, o.y); aim(b, 0); }
    d.e.emit('mualon', me, -1); yield* t.wait(1); yield* t.lids(0, 1.2); yield* t.wait(0.7);
    yield* t.say('ke', 'Thành phố, mười giờ đêm, trời mưa. Hai anh em thuê chung một căn phòng trọ nhỏ.'); yield* t.wait(0.4);
    const pot = h.pt('phong', 9, 0.8); look(t, pot, 0.6); d.e.emit('noisoi', pot, -1); yield* t.wait(0.7); yield* t.say(...(hai ? ['ut', 'Anh Hai ơi, mì chín rồi kìa. Anh bưng ra bàn đi.'] : ['anh', 'Mì chín rồi Út ơi. Em bưng ra bàn giùm anh.'])); t.v.look = null;
    h.set('ranh'); t.also(WALK(t, h));
  }
  // The very first card: how one walks; then how one takes something. Both go by themselves as soon as it has been done.
  function* WALK(t, h) {
    const P = real(t).length ? real(t) : [t.me], at = P.map(p => ({x: p.x, y: p.y})), far = P.map(() => 0); t.lesson('di', {n: 1});
    while (!h.has('bung') && far.some(f => f < 90)) { P.forEach((p, k) => { far[k] += gap(p, at[k]); at[k] = {x: p.x, y: p.y}; }); yield; }
    t.learnt(); yield* t.wait(0.7); if (!h.has('bung')) { t.lesson('xem'); yield* t.until(() => h.has('bung')); } t.lesson();
  }
  function* BUNG(t, h, by) { t.d.e.emit('nhacto', by, -1); h.set('bung'); h.bowl = by; t.v.acts.push({i: num(t, by), k: 'bung', to: '', l: false}); t.pop(by, 'Nóng quá, đi từ từ thôi.', 2.2); }

  // Supper; then the light goes out, and somebody knocks from below.
  function* AN(t, h, by) {
    const d = t.d, me = t.me, table = h.pt('phong', 5, 3.5); if (h.bowl) t.let(h.bowl); t.v.acts = []; h.set('dattm'); d.e.emit('datxuong', by, -1); t.goal(''); yield* t.wait(0.35);
    for (const p of real(t)) { const w = p.tankId === 'red' ? 'anh' : 'ut', s = h.pt('phong', ...SEAT[w]); yield* t.run(p, s.x + (w === 'ut' ? -26 : 26), s.y + 6, 190); }
    for (const w of ['ut', 'anh']) if (!h.dolls?.[w]) { const p = one(t, w); if (p) p.hop = null; doll(t, h, w, 'phong', ...SEAT[w], 'ngoi', w === 'ut' ? 0 : Math.PI, {seat: 1}); }
    t.closeUp({x: table.x, y: table.y - 24}, 1.3); yield* t.wait(0.8); d.e.emit('hupmi', table, -1); yield* t.wait(1);
    yield* talk(t, [['ut', 'Tờ lịch ghi còn năm ngày nữa là giỗ ba má. Năm nay mình về quê hả anh Hai?'], ['anh', 'Về chứ. Anh xin nghỉ làm rồi, vé xe cũng mua rồi.'], ['ut', 'Vậy mai em xin cô cho nghỉ học hai bữa. Sáng nào điểm danh em cũng thưa to nhất lớp.'], ['anh', 'Ừ. Ăn đi, mì nguội bây giờ.']]);
    d.e.emit('hupmi', table, -1); yield* t.wait(1.5);
    // Dark; the fan runs down; only the rain is left. Then the rain stops too.
    h.set('cupdien'); d.e.emit('cupdien', table, -1); t.emote('giat', Object.values(h.dolls), 1.2); yield* t.wait(1.8); yield* t.say('ut', 'Cúp điện rồi.'); yield* t.say('anh', 'Để anh kiếm đèn pin.'); yield* t.wait(0.5);
    const knock = function* () { h.set('rung'); d.e.emit('gosan', table, -1); yield* t.wait(0.95); h.clear('rung'); }, D = h.dolls;
    h.set('imang'); d.e.emit('imang', table, -1); yield* t.wait(1.1); yield* knock(); t.emote('giat', Object.values(D), 1.4); yield* t.wait(0.9);
    yield* t.say('ut', 'Có ai gõ cửa.'); yield* t.wait(0.3); yield* knock(); yield* t.wait(0.5); yield* t.say('anh', 'Không phải ngoài cửa. Tiếng gõ ở dưới sàn nhà.'); t.closeUp({x: table.x, y: table.y + 6}, 1.65); yield* t.wait(1);
    yield* t.say('tiengdat', 'Có ai ở đó không?'); t.emote('run', Object.values(D), 2); yield* t.wait(0.9);
    yield* talk(t, [['anh', 'Ban đêm nghe ai gọi thì đừng trả lời. Ở quê ai cũng dặn vậy.'], ['ut', 'Nhưng lỡ người ta cần giúp thì sao?']]);
    const k = yield* t.ask('toi', 'Có tiếng người hỏi ở dưới sàn nhà. Làm gì bây giờ?', ['“Ai ở dưới đó vậy?”', '“Im lặng, đừng trả lời.”']);
    if (k) { yield* t.wait(1.3); yield* knock(); }
    yield* t.say('tiengdat', k ? 'Không ai lên tiếng thì ta ghi vắng mặt. Điểm danh lần cuối, có ai ở đó không?' : 'Ta hỏi trước mà. Điểm danh lần cuối, có ai ở đó không?'); yield* t.wait(0.25);
    yield* t.say('ut', 'Dạ có!'); t.emote('giat', D.anh, 1.6); yield* t.wait(0.9); yield* t.say('tiengdat', 'Tốt. Đủ hai trò.'); h.set('hesang'); d.e.emit('sansang', table, -1); yield* t.wait(0.7);
    yield* talk(t, [['anh', !k && lead(t) === 'anh' ? 'Anh chỉ hỏi lại thôi, sao em thưa luôn vậy?' : 'Sao em lại trả lời?'], ['ut', 'Em quen miệng. Nghe điểm danh là em thưa.']]);
    yield* ROI(t, h);
  }
  // The floor opens like a door. For one beat they hang in the air, and know it.
  function* ROI(t, h) {
    const d = t.d, table = h.pt('phong', 5, 3.7), D = h.dolls; t.closeUp({x: table.x, y: table.y - 6}, 1.45); h.set('cuasan'); d.e.emit('cuasan', table, -1); for (const w in D) { D[w].act = 'roi'; D[w].wing = true; D[w].x += w === 'ut' ? 34 : -34; D[w].a = D[w].x < table.x ? 0 : Math.PI; } t.emote('giat', Object.values(D), 1.3); yield* t.wait(1.05);
    const at = Object.values(D).map(f => ({f, x: f.x, y: f.y})); d.e.emit('rotxuong', table, -1);
    for (let u = 0; u < 0.42; u += t.dt) { const k = Math.min(1, u / 0.42), e = k * k; for (const o of at) { o.f.x = o.x + (table.x - o.x) * e * 0.8; o.f.y = o.y + (table.y - o.y) * e + 26 * e; o.f.scale = 1 - 0.72 * e; o.f.fade = 1 - e * 0.75; } yield; }
    yield* t.lids(1, 0.12); t.backOff(); yield* t.wait(0.5); yield* GIENG(t, h);
  }

  // ==== 2 · Falling =======================================================================================
  // The first thing one does with the stick that matters: to reach the other one. Everybody who plays steers their own.
  function* GIENG(t, h) {
    const d = t.d, R = h.H.rooms.gieng; for (const w in h.dolls) t.gone(h.dolls[w]); h.dolls = {}; h.clear('cupdien', 'imang', 'hesang', 'rung', 'cuasan'); h.set('dangroi');
    const F = {ut: doll(t, h, 'ut', 'gieng', 4, 3, 'roi', 0, {wing: true}), anh: doll(t, h, 'anh', 'gieng', 9, 5.2, 'roi', Math.PI, {wing: true})}, vel = {ut: {x: 0, y: 0}, anh: {x: 0, y: 0}}, who = p => p.tankId === 'red' ? 'anh' : 'ut', mine = real(t);
    d.e.emit('gioroi', t.me, -1); yield* t.lids(0, 0.35); t.bark('ut', 'Anh Hai ơi!', 1.6); t.bark('anh', 'Nắm tay anh, Út!', 2); t.goal(mine.length > 1 ? 'Nắm lấy tay nhau' : 'Nắm lấy tay ' + NAME[other(lead(t))]); t.why('Đang rơi mà lạc nhau là không biết đâu mà tìm.'); t.lesson('di', {n: 1});
    let held = 0;
    for (let u = 0; u < 13 && held < 2.5; u += t.dt) {
      for (const w of ['ut', 'anh']) {
        const f = F[w], v = vel[w], o = F[other(w)], p = mine.find(q => who(q) === w), g = Math.hypot(o.x - f.x, o.y - f.y) || 1; let k = p ? steer(t.keys?.[num(t, p)]) : {x: Math.sin(u * 1.7) * 0.25, y: Math.cos(u * 1.3) * 0.3}; const n = Math.hypot(k.x, k.y); if (n > 1) k = {x: k.x / n, y: k.y / n};
        // Whoever does nothing drifts there in the end; the machine comes to meet whoever plays.
        const pull = held ? 0 : (p ? u > 5 ? 0.9 : 0 : u > 1.6 ? 0.45 : 0) + (t.auto ? 0.8 : 0), ax = k.x + (o.x - f.x) / g * pull, ay = k.y + (o.y - f.y) / g * pull;
        v.x += (ax * 250 - v.x) * Math.min(1, t.dt * 3.2); v.y += (ay * 250 - v.y) * Math.min(1, t.dt * 3.2);
        if (held) { v.x += ((R.X0 + R.X1) / 2 - f.x) * t.dt * 2; v.y += (R.Y0 + (R.Y1 - R.Y0) * 0.42 - f.y) * t.dt * 5; }   // back to the middle, clear of the card with what they say
      }
      if (!held && Math.abs(F.ut.x - F.anh.x) > 12) { const l = F.ut.x < F.anh.x; F.ut.a = l ? 0 : Math.PI; F.anh.a = l ? Math.PI : 0; }   // an arm out to the other one, whichever side they drift to
      if (!held && Math.hypot(F.ut.x - F.anh.x, F.ut.y - F.anh.y) < 56) { held = 0.001; t.learnt(); d.e.emit('omnhau', F.ut, -1); const l = F.ut.x <= F.anh.x; F.ut.a = l ? 0 : Math.PI; F.anh.a = l ? Math.PI : 0; t.shush(); t.bark('anh', 'Nắm được rồi. Đừng buông ra!', 1.8); }
      if (held) { held += t.dt; const v = {x: (vel.ut.x + vel.anh.x) / 2, y: (vel.ut.y + vel.anh.y) / 2}, m = {x: (F.ut.x + F.anh.x) / 2, y: (F.ut.y + F.anh.y) / 2}, l = F.ut.x <= F.anh.x ? -1 : 1; vel.ut = {...v}; vel.anh = {...v}; F.ut.x += (m.x + l * 17 - F.ut.x) * 0.2; F.anh.x += (m.x - l * 17 - F.anh.x) * 0.2; F.ut.y += (m.y - F.ut.y) * 0.2; F.anh.y += (m.y - F.anh.y) * 0.2; if (Math.abs(F.ut.x - F.anh.x) < 37 && Math.abs(F.ut.x - F.anh.x) > 31 && Math.abs(F.ut.y - F.anh.y) < 2) F.ut.act = F.anh.act = 'roinam'; }   // drawn holding on only once the two hands really meet
      for (const w of ['ut', 'anh']) { const f = F[w]; f.x = Math.max(R.X0 + 90, Math.min(R.X1 - 90, f.x + vel[w].x * t.dt)); f.y = Math.max(R.Y0 + 90, Math.min(R.Y1 - 70, f.y + vel[w].y * t.dt)); }
      // The picture keeps both of them in it and comes closer as they do.
      { const g = Math.hypot(F.ut.x - F.anh.x, F.ut.y - F.anh.y); t.closeUp({x: (F.ut.x + F.anh.x) / 2, y: (F.ut.y + F.anh.y) / 2 + 14}, held ? 1.7 : 1 + 0.4 * Math.max(0, Math.min(1, (300 - g) / 220))); }
      yield;
    }
    t.lesson(); t.goal(''); yield* t.lids(1, 0.16); t.backOff(); d.e.emit('roirom', t.me, -1); yield* t.wait(1.5); yield* KHO(t, h);
  }

  // ==== 3 · The storeroom =================================================================================
  const LIE = {ut: [5.7, 6.75], anh: [7.3, 6.75]};
  function* KHO(t, h) {
    const d = t.d; for (const w in h.dolls || {}) t.gone(h.dolls[w]); h.dolls = {}; h.apart = new Set(); h.clear('dangroi'); h.gather('kho', 6.5, 6.4); for (const w of ['ut', 'anh']) doll(t, h, w, 'kho', ...LIE[w], 'guc', w === 'ut' ? 0 : Math.PI); h.set('trongkho', 'toi');
    { const q = h.pt('kho', 6.5, 6.9); t.closeUp({x: q.x, y: q.y}, 1.3); } yield* t.wait(0.5); yield* t.wake(0.8); yield* t.wait(0.4); yield* t.say('ke', 'Hai anh em rơi xuống một đống rơm.'); yield* t.wait(0.5); t.backOff();
    // She is up first and at his side.
    const U = wakeUp(t, h, 'ut'), a = h.pt('kho', ...LIE.anh); t.pin(U, 30); t.emote('hoi', U, 1.1); yield* t.wait(0.8); yield* t.run(U, a.x - 32, a.y + 2, 260); const A = wakeUp(t, h, 'anh', Math.PI); h.put(A, a.x, a.y); t.pin(A, 30); t.closeUp({x: a.x - 12, y: a.y - 14}, 1.6); yield* t.wait(0.35); yield* t.run(U, a.x - 21, a.y + 1, 240); t.grip(U, 'om', A); d.e.emit('omnhau', U, -1); yield* t.wait(0.4); aim(A, Math.PI); t.grip(A, 'om', U); yield* t.wait(0.6);
    yield* talk(t, [['ut', 'Anh có sao không?'], ['anh', 'Anh không sao. Rơm dày lắm, còn em?'], ['ut', 'Em cũng không sao.']]); yield* t.wait(0.3); t.let(U); t.let(A); t.pin(U, 20); t.pin(A, 20); aim(A, -Math.PI / 2); t.backOff(); t.emote('hoi', [A, U], 1.4); yield* t.wait(0.9);
    yield* talk(t, [['anh', 'Đây là đâu vậy?'], ['ut', 'Em không biết. Lúc nãy mình còn ngồi ăn mì mà.']]); yield* t.wait(0.4);
    // Torch after torch; and what looked like the door of the room looks back.
    const m = mouth(h, 'kho'), wall = {x: m.x, y: m.y + 40}; t.v.look = wall; yield* t.wait(0.5); for (let k = 1; k <= 4; k++) { h.set('duoc' + k); d.e.emit('chamduoc', {x: m.x + [-160, 160, -314, 314][k - 1], y: m.y}, -1); yield* t.wait(0.42); } h.clear('toi'); yield* t.wait(0.4);
    d.e.emit('momat', m, -1); h.set('momat'); t.emote('giat', [A, U], 1.4); yield* t.wait(1); yield* t.say('thaymon', 'Đây là Hầm Nhập Môn.'); yield* t.say('ut', 'Cánh cửa biết nói!');
    yield* t.say('thaymon', 'Ta là Thầy Môn, dạy người mới. Lúc nãy ta điểm danh, trò thưa rồi, vậy là trò nhập học.', `Sổ điểm danh hiện tên rồi: trò ${Tale.called(one(t, 'anh') || t.me)}, trò ${Tale.called(one(t, 'ut') || t.me)}.`);
    yield* t.say('anh', 'Thầy đem tụi em tới đây làm gì?'); yield* t.say('thaymon', 'Đêm nào ta cũng gõ cửa một căn nhà để tìm học trò. Mười hai năm nay không ai dám trả lời.');
    yield* t.say('ut', 'Tụi em phải về nhà. Năm ngày nữa là giỗ ba má rồi.'); yield* t.say('thaymon', 'Cổng về nhà nằm ở Hội Thợ Săn, cuối hầm này. Trong hầm có quái, nên phải học rồi mới đi được.');
    const k = yield* t.ask('toi', 'Muốn về nhà thì phải đi hết cái hầm này. Hỏi thầy chuyện gì đây?', ['“Học mất bao lâu vậy thầy?”', '“Quái là con gì vậy thầy?”', '“Tụi em không biết đánh nhau.”']);
    yield* t.say('thaymon', ['Mười phút. Trò nào lì thì mười lăm phút.', 'Là những con mà trò phải bắn. Vào lớp rồi biết.', 'Không biết thì mới phải học.'][k]);
    const heap = h.pt('kho', 6.5, 4.2); t.v.look = heap; h.set('chon'); yield* t.wait(0.5); yield* t.say('thaymon', 'Trước khi vào lớp, mỗi trò chọn một món vũ khí. Đống đó là của học trò cũ để lại.'); t.v.look = null; h.apart = new Set(); t.let(A); t.let(U); t.also(CHI(t, h));
  }
  // What each thing in the heap has against it. Nothing here is a joke about somebody: every one of them is the right thing for another hand.
  const MON = {
    lao: ['Dài quá, xoay một cái là quẹt trúng tường.', 'keng', 'Món đó của một trò cũ. Giờ trò ấy làm cho Hội rồi.'], khien: ['Nặng quá, nhấc không nổi.', 'uych', 'Không hợp tay thì đặt xuống, chọn món khác.'],
    kiem: ['Bén quá. Mới rút ra đã đứt mất mấy sợi tóc.', 'xoet', 'Rút kiếm trong lớp là bị đứng góc tường đó.'], roi: ['Nó vừa quay đầu lại nhìn mình. Thôi, để nó nằm đó.', 'cach', 'Con rối đó chỉ nghe lời một người thôi.'],
    vong: ['Ném đi là nó tự bay về. Suýt nữa trúng đầu.', 'vuvu', 'Hai cái vòng đó phải tập ba năm mới bắt được.'], drone: ['Bấm nút thì nó bay lên, kêu tít tít rồi tự đáp xuống. Không biết lái.', 'tittit', 'Cái đó của một trò mê máy móc. Trò ấy tự ráp lấy.']
  };
  function* THU(t, h, by, first) {
    const d = t.d, m = h.H.rooms.kho.things.filter(q => q.m && 'vk_' + q.m === q.id).sort((a, b) => gap({x: a.sx, y: a.sy}, by) - gap({x: b.sx, y: b.sy}, by))[0].m, [text, tone, word] = MON[m];
    t.grip(by, 'vk_' + m); d.e.emit('nhacvk', by, -1, m); yield* t.wait(0.5); d.e.emit('thuvk', by, -1, tone); if (m === 'khien') t.emote('im', by, 1.2); else if (m === 'roi' || m === 'vong' || m === 'kiem') t.emote('giat', by, 1); t.pop(by, text); yield* t.wait(m === 'drone' ? 2 : 1.5); d.e.emit('datxuong', by, -1); t.let(by);
    if (first) { h.tried = (h.tried || 0) + 1; if (h.tried % 2) t.bark('thaymon', word); }
  }
  // After three of them, or a while, the other one has found something at the bottom of the heap.
  function* CHI(t, h) {
    for (let u = 0; u < 42 && (h.tried || 0) < 3; u += h.busy ? 0 : t.dt) { if (h.has('cosung')) return; yield; } yield* t.wait(1); if (h.has('cosung')) return;
    const w = other(lead(t)), b = one(t, w), say = () => t.bark(w, w === 'ut' ? 'Anh Hai ơi, lại đây coi! Dưới đáy đống này có hai khẩu súng.' : 'Út ơi, lại đây coi! Dưới đáy đống này có hai khẩu súng.');
    if (b?.bot) { h.apart.add(b); const q = h.pt('kho', 7.3, 5.6); while (h.busy) yield; yield* t.run(b, q.x, q.y, 200); aim(b, -Math.PI / 2); t.pin(b, 90); t.grip(b, 'cao'); } say(); for (let u = 0; !h.has('cosung'); u += h.busy ? 0 : t.dt) { if (u > 26) { u = 0; say(); } yield; }
  }
  // The two guns; and what the hands do with them.
  function* SUNG(t, h, by) {
    const d = t.d, e = t.e, A = one(t, 'anh') || by, U = one(t, 'ut') || by, a = h.pt('kho', 6, 5.5), u = h.pt('kho', 7, 5.5), heap = h.pt('kho', 6.5, 4.6), P = [A, U].filter((p, k, l) => l.indexOf(p) === k); h.own = true; t.goal(''); for (const p of P) { t.let(p); h.apart.add(p); }
    t.also(t.run(U, u.x, u.y, 210)); yield* t.run(A, a.x, a.y, 210); yield* t.until(() => gap(U, u) < 4, 3); for (const p of P) { aim(p, -Math.PI / 2); t.pin(p, 60); } t.closeUp({x: heap.x, y: heap.y + 30}, 1.45); yield* t.wait(0.4);
    yield* talk(t, [['ut', 'Anh Hai, nhìn cái báng súng này đi. Giống y hệt súng ở quầy bắn bong bóng của ba má.'], ['anh', 'Hai khẩu luôn. Một đỏ, một xanh.']]);
    for (const p of P) t.grip(p, 'keo', {kind: '', x: heap.x}); d.e.emit('keotu', heap, -1); h.set('lac'); yield* t.wait(0.75); d.e.emit('keotu', heap, -1); yield* t.wait(0.55); for (const p of P) t.let(p); h.set('cosung'); for (const p of P) { full(p); t.pin(p, 60); aim(p, -Math.PI / 2); } d.e.emit('nhatdo', by, -1, 'sung'); yield* t.wait(0.7); t.emote('giat', P, 1); d.e.emit('dongdo', heap, -1); yield* t.wait(0.65);
    // The heap comes down on them, and stops in mid-air: there is one key to press.
    h.set('biet', 'sap'); t.closeUp({x: heap.x, y: heap.y + 44}, 1.35); const was = new Set(), keys = () => { for (const p of P) if (!p.bot && t.keys?.[num(t, p)]?.skill) was.add(p); return real(t).length > 0 && real(t).every(p => was.has(p)); };
    d.e.emit('dungim', heap, -1); t.lesson('lan', {big: true}); yield* t.still(keys, 9); t.lesson(); t.free();
    for (const p of P) rollTo(t, p, Math.PI / 2 + (p === A ? 0.42 : -0.42)); h.clear('sap', 'lac'); h.set('dosap'); d.e.emit('dosap', heap, -1); t.backOff(); yield* t.wait(0.62); for (const p of P) { t.pin(p, 40); aim(p, -Math.PI / 2); } t.emote('giat', P, 1.4); yield* t.wait(0.7);
    d.e.emit('nangluc', t.me, -1, 'lan'); yield* t.wait(3);
    yield* t.say('toi', (lead(t) === 'anh' ? 'Anh' : 'Em') + ' đâu có biết lăn. Tay vừa cầm súng là chân tự lăn.'); yield* thay(t, h, 'Vũ khí nhớ tay của người cầm nó trước. Người cầm hai khẩu đó né đòn rất giỏi, nên giờ trò cũng né được.');
    yield* t.say('ut', 'Người đó là ai vậy thầy?'); yield* thay(t, h, 'Ta không biết tên. Mười hai năm trước có người đem hai khẩu đó tới gửi, rồi không quay lại lấy.'); t.emote('im', P, 1.5); yield* t.wait(1); yield* thay(t, h, 'Vũ khí có rồi, vào lớp thôi.');
    h.set('xongkho'); d.e.emit('cuathay', mouth(h, 'kho'), -1); for (const p of P) { t.let(p); h.apart.delete(p); } h.own = false;
  }
  function* XUONG(t, h, by) { t.d.e.emit('buocxa', by, -1); yield* t.lids(1, 0.6); h.set('het'); yield* t.wait(0.3); yield* t.turn(1); }

  const land = id => { Places.MAKE[id] = () => Explore.board(id, id); Land.LANDS[id] = {name: 'Hầm Nhập Môn', theme: id, trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true}; }; land('nhatro'); land('nhapmon');
  S.nhapmon1 = function* (t, d) {
    begin(t); const h = new Explore.House(t, d, 'nhatro'); d.s.dg.flags = 3; h.apart = new Set();
    // Whoever comes back finds themselves where it matters: with the guns in the hand, at the heap, or at supper once more.
    if (h.has('xongkho')) { h.gather('kho', 6.5, 5.9); yield* t.wait(0.5); yield* t.lids(0, 0.9); }
    else if (h.has('trongkho')) { h.clear('cosung', 'biet', 'lac', 'sap', 'dosap', 'toi', 'dangroi', 'u_sung'); h.set('chon', 'momat', 'duoc1', 'duoc2', 'duoc3', 'duoc4'); h.gather('kho', 6.5, 6.4); yield* t.wait(0.5); yield* t.lids(0, 0.9); yield* thay(t, h, 'Đi đâu nãy giờ? Mỗi trò chọn một món vũ khí đi rồi vào lớp.'); t.also(CHI(t, h)); }
    else { h.f.clear(); h.write(); h.gather('phong', 2.9, 3.1); h.busy++; yield* PHONG(t, h); h.busy--; }
    yield* h.run();
  };

  // ==== 4 · The lessons ===================================================================================
  // One room, one thing. Everybody is brought in, the way back shuts; after a fall the same lesson begins again (n: how often it has been tried).
  function* BAI(t, h, id, run) {
    const d = t.d, R = h.H.rooms[id], x = id === 'ten' ? 1.6 : IN[id], late = d.heroes.filter(p => h.room(p) !== id); let n = h.has('vao_' + id) ? 1 : 0;
    h.up(); if (late.length) h.gather(id, x, R.h - 1.6, late); h.apart = new Set(); h.set('vao_' + id); d.s.dg.flags = 3; h.fell = false; h.own = true; t.goal(''); t.shush();
    h.nest = {room: id, x, y: R.h - 1.8, say: function* () { yield* t.say('thaymon', ['Ngã thì đứng dậy làm lại. Trò nào cũng từng ngã trong lớp này.', 'Thở một chút đi, rồi làm lại từ đầu bài.', 'Hồi trước có trò làm lại bài này chín lần. Cứ từ từ.'][Math.min(2, (t.bag.bed = (t.bag.bed || 0) + 1) - 1)]); }}; d.camp = {...h.pt(id, x, R.h - 1.8)};
    for (; !(yield* run(t, h, n)); n++) { h.fell = false; d.s.dg.flags = 3; }
    t.lesson(); t.goal(''); t.v.look = null; for (const p of d.heroes) if (p.hop) t.let(p); h.apart = new Set(); h.up(); h.set('xong_' + id); d.e.emit(id === 'san' ? 'congtrang' : 'cuathay', mouth(h, id), -1); h.own = false;
  }
  // The party went down outside a proper fight (explore.js: fight): once more from the start of the lesson.
  function* fallen(t, h) { h.lock = ''; yield* h.bed('nga'); return false; }

  // ---- What one practises on. toy: no kill, no coins (dungeon.js: fell).
  Object.assign(MOBS, {
    bongbong: {name: 'Bong Bóng', hp: 1, r: 17, speed: 0, touch: 0, gold: 0, cost: 0.1, mass: 0, fly: true, toy: true},
    mocnhan: {name: 'Mộc Nhân', hp: 190, r: 25, speed: 0, touch: 0, gold: 0, cost: 1, mass: 0, toy: true},
    thaymon: {name: 'Thầy Môn', title: 'Cánh Cửa Của Hầm Nhập Môn', hp: 1000, r: 38, speed: 74, touch: 6, gold: 30, mass: 0, big: 2}
  });
  for (const k of ['bongbong', 'mocnhan', 'thaymon']) if (!Dungeon.KINDS.includes(k)) Dungeon.KINDS.push(k);
  Object.assign(Mob.prototype, {
    // It goes where `flow` says (a function of its age), out of his mouth.
    *bongbong() { const p = this.p, from = {x: p.x, y: p.y}; for (let u = 0; ; u += this.dt) { const q = this.flow?.(u) || from, k = Math.min(1, u / 1.1), e = k * (2 - k); p.x = from.x + (q.x - from.x) * e; p.y = from.y + (q.y - from.y) * e; p.act = ACT.idle; this.vx = this.vy = 0; yield; } },
    // A wooden man on a post. He cannot walk and nothing hurts him, but he only ever strikes where the red has been: after three misses he is dizzy.
    *mocnhan() {
      const p = this.p, d = this.d; this.guarded = true; this.miss = 0; this.soft = 1; while (!this.awake) { p.act = ACT.idle; this.vx = this.vy = 0; yield; }
      for (let k = 0; ; k++) {
        // Whoever plays comes first: the lesson is for them.
        const own = d.heroes.filter(q => q.alive && !q.bot), hard = p.hp < p.maxHp * 0.55; if (own.length) { this.tgt = own[k % own.length]; this.retarget = d.clock + 9; }
        for (let twice = hard ? 2 : 1; twice > 0; twice--) {
          const q = this.target(); if (!q) { yield* this.rest(0.5); break; } const kind = (k + twice) % 3, secs = (hard ? 0.95 : 1.15) * this.soft, hurt = Math.round(7 / this.soft); let hit; p.guise = kind + 1;
          if (kind === 0) { const m = this.mark({k: 'circle', x: q.x, y: q.y, r: 76, d: secs}); yield* this.pose(ACT.wind, secs, () => this.face(Math.atan2(m.y - p.y, m.x - p.x), 6)); hit = d.circle(this, m.x, m.y, 76, hurt, 40); d.e.emit('moc', m, this.slot, 'tron'); }
          else if (kind === 1) { const a = yield* this.aim(secs, 560, 30, {wall: true}); hit = d.lane(this, p.x, p.y, a, d.reach(p, a, 560, 20) + 20, 30, hurt, 60); d.e.emit('moc', p, this.slot, 'dai'); }
          else { const a = this.toward(); this.mark({k: 'cone', x: p.x, y: p.y, a, r: 250, w: 0.62, d: secs}); yield* this.pose(ACT.wind, secs, () => this.face(a, 8)); hit = d.cone(this, p.x, p.y, a, 250, 0.62, hurt, 70); d.e.emit('moc', p, this.slot, 'quat'); }
          yield* this.pose(ACT.strike, 0.26);
          if (hit.some(o => !o.bot) || !own.length && hit.length) { this.soft = Math.min(1.7, this.soft + 0.14); this.onHit?.(); } else { this.miss++; this.onMiss?.(); }
        }
        if (this.miss >= 3) { this.miss = 0; this.guarded = false; this.onDizzy?.(); yield* this.stun(4.4); this.guarded = true; this.onUp?.(); yield* this.rest(0.7); } else yield* this.rest(0.55);
      }
    },
    // The last lesson. He says what he is going to do, and does it; only in the second half he stops saying it.
    *thaymon() {
      const p = this.p, d = this.d, say = text => { if (this.stage < 2) d.t?.bark('thaymon', text, 1); }; yield* this.intro(1.6);
      for (;;) {
        const far = this.far(), late = this.stage > 1, move = this.choose({dong: far < 230 ? 3 : 1, mo: far < 360 ? 3 : 1, diem: 2, don: 2.2, phan: late ? 2.4 : 0}); p.guise = 1 + ['dong', 'mo', 'diem', 'don', 'phan'].indexOf(move);
        if (move === 'dong') {   // "Đóng cửa!": both leaves slam, and the floor shakes round him
          yield* this.approach(120, {max: 2.2, los: false}); say('Đóng cửa!'); const t = late ? 0.78 : 0.95, m = this.mark({k: 'circle', x: p.x, y: p.y, r: 134, d: t}); yield* this.pose(ACT.wind, t, () => { m.x = p.x; m.y = p.y; });
          d.circle(this, p.x, p.y, 134, 13, 90); d.e.emit('dongcuada', p, this.slot); if (late) this.ring(8, 150, 6, 'manh', {rad: 6, life: 1.6}); yield* this.pose(ACT.strike, 0.32);
        } else if (move === 'mo') {   // "Mở cửa!": a gust out of the dark behind him; while he stands open one can shoot right in
          say('Mở cửa!'); const a = this.toward(), t = late ? 0.75 : 0.9; this.mark({k: 'cone', x: p.x, y: p.y, a, r: 340, w: 0.6, d: t}); yield* this.pose(ACT.wind, t, () => this.face(a, 9));
          for (const q of d.cone(this, p.x, p.y, a, 340, 0.6, 7, 0)) d.push(q, a, 150); d.e.emit('mocuada', p, this.slot); this.mouth = true; this.fed = false; p.act = ACT.strike; this.onOpen?.(); yield* this.pose(ACT.strike, 1.5); this.mouth = false;
        } else if (move === 'diem') {   // "Điểm danh!": rings of chalk
          say('Điểm danh!'); yield* this.pose(ACT.wind, 0.7, () => this.face(this.toward(), 5)); const from = Math.random() * 6; for (let k = 0; k < (late ? 3 : 2); k++) { this.ring(10, 140, 6, 'xuong', {rad: 6, life: 2.4}, from + k * 0.314); yield* this.pose(ACT.strike, 0.5); }
        } else if (move === 'don') {   // "Dọn bàn!": straight across the room, into the wall
          say('Dọn bàn!'); const a = yield* this.aim(late ? 0.8 : 1, 760, this.r, {wall: true}), wall = yield* this.dash(a, 470, 820, 13, {knock: 80}); if (wall) { d.e.emit('dap', p, this.slot); yield* this.stun(1.7); }
        } else { for (let k = 0; k < 3; k++) { yield* this.pose(ACT.wind, 0.34, () => this.face(this.toward(), 8)); this.shot(this.toward(), 300, 7, 'xuong', {rad: 6, life: 2.6}); d.e.emit('nem', p, this.slot); yield* this.pose(ACT.strike, 0.14); } }
        p.guise = 0; yield* this.rest(late ? 0.65 : 0.9);
      }
    },
    *thaymonStage() { this.p.guise = 0; const d = this.d; d.t?.shush(); d.t?.bark('thaymon', this.stage < 3 ? 'Khá lắm. Từ giờ ta không nhắc nữa.' : 'Gần đậu rồi đó. Ráng lên.', 1.8); this.d.e.emit('dongcuada', this.p, this.slot); yield* this.pose(ACT.stun, 0.8); }
  });

  // ---- 1. Balloons: what they have shot at since they were little. Five hang still, then five float about.
  function blow(t, h, room, paths) {
    const d = t.d, q = mouth(h, room), alone = !real(t).length || t.auto; d.e.emit('thoibong', q, -1);
    return paths.map((flow, k) => { const m = d.spawn('bongbong', q.x + (k - 2) * 9, q.y + 44); if (m) { m.flow = flow; m.deaf = !alone; m.hot = alone; m.p.guise = k % 5; } return m; }).filter(Boolean);   // deaf: the machine's hero leaves them to whoever plays
  }
  function* BONG(t, h, n) {
    const d = t.d, at = (x, y) => h.pt('bong', x, y), P = real(t).length ? real(t) : d.heroes, b = sib(t);
    if (!n) { yield* thay(t, h, 'Bài một, tập bắn. Hai trò từng bắn cái gì rồi?'); yield* t.say('ut', 'Dạ, bắn bong bóng. Nhà em từng có quầy bắn bong bóng ở hội chợ.'); yield* thay(t, h, 'Vậy thì bắn bong bóng.'); }
    const count = L => L.filter(m => !m.gone).length, shoot = (L, ...first) => { let left = L.length; return tries(t, () => { const k = count(L); if (k < left) { t.learnt(left - k); left = k; } return !k; }, [...first,
      function* () { const m = L.find(q => !q.gone); if (!b?.bot || !m) return; t.bark(other(lead(t)), b.tankId === 'red' ? 'Để anh bắn thử một trái cho em coi.' : 'Để em bắn thử một trái cho anh coi.'); yield* t.wait(0.6); for (let k = 0; k < 3 && !m.gone; k++) { yield* shootAt(t, b, angle(b, m.p)); yield* t.wait(0.9); } },
      function* () { yield* thay(t, h, 'Thôi, mấy trái còn lại ta cho qua.'); for (const m of L) if (!m.gone) { d.e.emit('noibong', m.p, -1); d.remove(m); yield* t.wait(0.16); } }], {mark: () => count(L)}); };
    const five = function* (paths, goal, why) { t.v.look = {...at(7, 2.6)}; yield* t.wait(0.3); const L = blow(t, h, 'bong', paths); yield* t.wait(1.2); t.v.look = null; t.goal(goal); t.why(why); t.lesson('ban', {n: 5}); return L; };   // one sees them come out of his mouth
    yield* shoot(yield* five([[3, 3.3], [5, 2.6], [7, 3.5], [9, 2.6], [11, 3.3]].map(([x, y]) => { const q = at(x, y); return u => ({x: q.x, y: q.y + Math.sin(u * 2 + x) * 5}); }), 'Bắn vỡ năm trái bong bóng', 'Đây là bài tập bắn. Trúng hết thì cửa qua phòng sau mở ra.'), 'Lại gần thêm chút nữa rồi bắn. Đạn bay thẳng, gần thì dễ trúng.');
    t.lesson(); yield* t.wait(0.5); yield* thay(t, h, 'Súng có năm viên. Hết thì nó tự nạp, muốn nạp sớm thì bấm nút.');
    if (P.some(p => p.mag && p.ammo < p.mag && !(p.reload > 0))) { t.goal('Nạp đạn'); t.why('Vào phòng có quái mà súng còn một viên thì nguy hiểm lắm.'); t.lesson('nap', {n: 1}); yield* tries(t, () => P.some(p => p.reload > 0) || P.every(p => p.ammo >= (p.mag || 0)), [function* () { for (const p of P) t.e.startReload(p, num(t, p)); }], {every: 9}); t.learnt(); yield* t.wait(0.9); }
    yield* thay(t, h, 'Giờ ta cho bong bóng bay. Trái nào cũng phải vỡ.');
    yield* shoot(yield* five([0, 1, 2, 3, 4].map(k => { const q = at(3 + k * 2, 3 + (k % 2) * 1.2); return u => ({x: q.x + Math.sin(u * 0.62 + k * 1.3) * 120, y: q.y + Math.sin(u * 1.1 + k * 2) * 46}); }), 'Bắn vỡ năm trái bong bóng đang bay', 'Quái không đứng yên cho mình bắn đâu.'), 'Nhắm vào chỗ nó sắp bay tới, đừng nhắm vào chỗ nó đang đứng.');
    t.lesson(); yield* t.wait(0.4); yield* thay(t, h, 'Được. Qua bài hai.'); return true;
  }

  // ---- 2. What only these two guns do: a shot comes back off a wall. The first bell is drawn on the wall for them, the second is not.
  function* CHUONG(t, h, n) {
    const d = t.d, B = BELL.map(q => h.pt('chuong', q.x, q.y)), foot = [h.pt('chuong', 5.75, 4.12), h.pt('chuong', 8.25, 4.12)], b = d.heroes.find(p => p.bot), rung = k => h.has('reng' + k); h.clear('reng0', 'reng1', 'chuong2', 'phan0', 'phan1');
    // A bell rings when a shot reaches it; there is no straight way there.
    t.also((function* () { while (!h.has('xong_chuong')) { for (const o of t.s.bullets) if (!o.foe && o.owner >= 0 && o.owner < d.heroes.length) B.forEach((q, k) => { if (!rung(k) && h.has(k ? 'chuong2' : 'phan0') && Math.hypot(o.x - q.x, o.y - q.y) < 40) { h.set('reng' + k); d.e.emit('reng', q, -1); t.learnt(); } }); yield; } })());
    const show = k => function* () { if (!b) return; h.apart.add(b); const f = foot[k], s = b === t.me ? 0 : k ? -26 : 26; yield* t.run(b, f.x + s, f.y + (s ? 10 : 0), 220); for (let i = 0; i < 5 && !rung(k); i++) { const a = (242 + [0, 3, -3, 5, -5][i]) * Math.PI / 180; yield* shootAt(t, b, k ? Math.PI - a : a); yield* t.until(() => rung(k), 1.6); full(b); } b.hop = null; h.apart.delete(b); };
    const ring = k => function* () { yield* thay(t, h, 'Thôi, để ta tự gõ cho trò nghe.'); if (!rung(k)) { h.set('reng' + k); d.e.emit('reng', B[k], -1); } };
    if (!n) { look(t, B[0], 0.7); yield* t.wait(0.5); yield* t.say('thaymon', 'Bài hai, đạn nảy. Cái chuông nằm sau bức vách, bắn thẳng không tới.'); t.v.look = null; }
    h.set('phan0'); d.e.emit('vephan', mouth(h, 'chuong'), -1); look(t, {x: foot[0].x - 60, y: foot[0].y - 120}, 0.6); yield* t.wait(0.7); yield* t.say('thaymon', 'Đạn của hai khẩu này chạm tường thì nảy lại. Đứng lên dấu chân phấn, bắn vào dấu X trên tường.'); t.v.look = null;
    t.goal('Bắn đạn nảy cho trúng cái chuông'); t.why('Đạn đụng tường thì quay ngược lại, tới được chỗ bắn thẳng không tới.'); t.lesson('nay', {n: 1}); if (t.auto || t.me.bot) yield* show(0)();
    yield* tries(t, () => rung(0), ['Đứng đúng lên dấu chân đã. Rồi bắn vào dấu X, đừng bắn vào vách.', show(0), ring(0)], {every: 20}); yield* t.wait(1.2);
    h.set('chuong2'); d.e.emit('hachuong', B[1], -1); look(t, B[1], 0.7); yield* t.wait(0.9); yield* t.say('thaymon', 'Còn một cái chuông bên kia. Lần này ta không vẽ nữa.'); t.v.look = null; t.goal('Bắn trúng cái chuông thứ hai'); t.why('Tự tìm chỗ đứng và chỗ tường để đạn nảy vào.'); t.lesson('nay2', {n: 1}); if (t.auto || t.me.bot) yield* show(1)();
    yield* tries(t, () => rung(1), ['Bên này giống hệt bên kia, chỉ lật ngược lại thôi.', function* () { h.set('phan1'); d.e.emit('vephan', B[1], -1); t.bark('thaymon', 'Thôi được, ta vẽ thêm một lần nữa.'); }, show(1), ring(1)], {every: 20});
    t.lesson(); yield* t.wait(1.1); yield* thay(t, h, 'Đạn nảy càng nhiều lần thì trúng càng đau. Nhớ lấy.'); return true;
  }

  // ---- 3. Wooden arrows out of the wall, without a pause: nobody walks through, whoever rolls does.
  function* TEN(t, h, n) {
    const d = t.d, R = h.H.rooms.ten, X = CURTAIN.map(x => R.X0 + x * T), HALF = 30, side = new Map(), within = new Map(), P = real(t).length ? real(t) : [t.me], b = sib(t), over = p => X.filter(x => p.x > x + HALF - 6).length, least = () => Math.min(...P.map(over)); h.clear('ngungten');
    t.also((function* () {
      while (!h.has('xong_ten')) {
        if (!h.has('ngungten')) for (const p of d.heroes) {
          const k = p.alive && !p.away ? X.findIndex(x => Math.abs(p.x - x) < HALF) : -1; if (k < 0) { within.delete(p); side.set(p, p.x); continue; }
          if (p.skillTime > 0) { within.set(p, 1); continue; } if (p.hop) continue;
          // from: the side they came from. A roll that ends beyond the middle is carried out on the other side, a short one is thrown back.
          const from = (side.get(p) ?? p.x) < X[k] ? -1 : 1, past = within.get(p) && (p.x - X[k]) * from < 0, x = X[k] + (past ? -from : from) * (HALF + (past ? 8 : 34)), i = num(t, p);
          if (past) p.hop = {t: 0, d: 0.12, x0: p.x, y0: p.y, x1: x, y1: p.y, high: 0, lift: 0, soft: 1};
          else { t.shove(p, x - p.x, 0); d.e.emit('trungten', p, i); t.also((function* () { yield* t.wait(0.42); t.v.acts = t.v.acts.filter(q => q.i !== i || q.k !== 'nga'); })()); }
        }
        yield;
      }
    })());
    // The machine's hero goes after whoever plays, or first, when nobody knows how (ahead).
    let ahead = 0; const cross = function* (p, y, first) { h.apart.add(p); for (let k = 0; k < 3; k++) { yield* t.until(() => first || least() > k || ahead > k); yield* t.run(p, X[k] - HALF - 16, y, 215); yield* t.wait(0.25); aim(p, 0); rollTo(t, p, 0); yield* t.until(() => !(p.skillTime > 0), 1); yield* t.wait(0.06); if (p.x < X[k] + HALF + 4) p.x = X[k] + HALF + 8; t.pin(p, 90); } };
    if (!n) { yield* thay(t, h, 'Bài ba, lăn né. Tên gỗ bắn liên tục, đi bộ qua là bị đẩy lại.', 'Lúc đang lăn thì không gì trúng trò được. Lăn xuyên qua đi.'); }
    t.goal('Lăn qua ba màn tên'); t.why('Lúc đang lăn thì tên không trúng được.'); t.lesson('lanqua', {n: 3}); for (const p of d.heroes) if (p.bot) t.also(cross(p, R.Y0 + (p === b ? 4.4 : 3.3) * T, t.auto || !real(t).length));
    const help = ['Đứng sát màn tên rồi mới lăn. Đứng xa quá thì chưa qua hết đã dừng.', function* () { if (!b?.bot) return; ahead = least() + 1; t.bark(other(lead(t)), b.tankId === 'red' ? 'Để anh lăn trước cho em coi.' : 'Để em lăn trước cho anh coi.'); }, function* () { t.bark('thaymon', 'Thôi, ta ngưng bắn một chút. Đi qua lẹ lên.'); h.set('ngungten'); }];
    for (let got = 0; got < 3;) {
      yield* tries(t, () => least() > got, help, {every: 15}); h.clear('ngungten'); got = least(); if (got === 1) t.bark('thaymon', 'Lăn xong phải chờ sáu giây. Vòng tròn trên nút đầy lại là lăn được nữa.');
      if (got < 2) t.learnt(); else if (got === 2) { t.bark('thaymon', 'Mẹo này hay: bắn hết đạn rồi hãy lăn. Lăn xong súng đầy lại, khỏi chờ nạp.'); t.lesson('lannap', {n: 1}); } else t.learnt();
    }
    yield* t.until(() => !b?.bot || over(b) === 3, 6); yield* t.wait(0.5); t.lesson(); yield* thay(t, h, 'Được. Tới lúc gặp quái thật rồi.'); return true;
  }

  // ---- 4. The first real ones.
  function* QUAI(t, h, n) {
    const d = t.d, q = h.pt('quai', 10.6, 3.4);
    if (!n) { look(t, q, 0.6); d.e.emit('lepbep', q, -1); yield* t.wait(0.8); yield* t.say('ut', 'Thầy ơi, trong góc có con gì nhúc nhích kìa.'); t.v.look = null; yield* thay(t, h, 'Bài bốn, quái thật. Phòng có quái thì cửa khoá lại, hạ hết mới mở.'); }
    if (!(yield* h.fight('quai', [['nhot', 'nhot'], ['doi', 'doi', 'cung', 'nhot']], {text: 'Hạ hết quái trong phòng', why: 'Phòng còn quái thì cửa còn khoá.', each: k => k ? t.bark('thaymon', 'Con cầm cung bắn từ xa, hạ nó trước. Con dơi thì chờ nó bay thẳng tới rồi bắn.') : t.bark('ut', 'Con gì tròn tròn mà biết nhảy kìa!')}))) return false;
    yield* t.wait(0.5); yield* thay(t, h, 'Giáp thì tự đầy lại, nếu ba giây không trúng đòn. Máu thì không, nên phải biết né.'); return true;
  }

  // ---- 5. The red on the floor.
  function* VACH(t, h, n) {
    const d = t.d, c = h.pt('vach', 7, 3.7), m = d.spawn('mocnhan', c.x, c.y); if (!m) return true; m.hot = true; let hits = 0, all = 0; h.lock = 'vach'; h.write();
    const teach = () => { t.goal('Né ba đòn của Mộc Nhân'); t.why('Né được ba đòn thì nó choáng.'); t.lesson('ne', {n: 3}); };
    m.onMiss = () => { hits = 0; t.learnt(); }; m.onHit = () => { hits++; all++; if (hits === 3) t.bark('thaymon', 'Đứng yên thì trúng đòn. Thấy đỏ dưới chân là bước ra liền.'); if (all >= 9) { all = 0; m.miss = 3; t.bark('thaymon', 'Thôi, ta bảo nó nghỉ tay một chút.'); } };
    let once = false; m.onDizzy = () => { t.lesson('ban'); t.goal('Bắn Mộc Nhân lúc nó choáng'); t.why('Lúc quái choáng thì trúng đòn đau hơn.'); if (!once) t.bark('thaymon', 'Nó choáng rồi, bắn đi! Lúc quái choáng thì trúng đòn đau hơn nhiều.'); once = true; }; m.onUp = teach;
    yield* t.wait(0.6); if (!n) yield* thay(t, h, 'Bài năm, né vệt đỏ. Đây là Mộc Nhân, nó đánh thật đấy.', 'Trước khi ra đòn, dưới đất hiện vệt đỏ. Bước ra khỏi vệt đó là né được.'); teach(); m.awake = true;
    // Whoever does not shoot at all is not kept here for ever.
    for (let u = 0; !m.gone && !h.fell; u += t.dt) { if (u > 75) { u = -999; t.bark('thaymon', 'Mộc Nhân mệt rồi. Coi như trò đậu bài này.'); m.guarded = false; d.e.damage(m.slot, -1, 9999, {base: true, pierceArmor: true}); } yield; }
    if (h.fell) { if (!m.gone) d.remove(m); return yield* fallen(t, h); }
    h.lock = ''; d.s.marks = []; t.lesson(); t.goal(''); h.write(); d.heal(0.5); yield* t.wait(0.7); yield* thay(t, h, 'Con nào trước khi đánh cũng có vệt đỏ. Nhìn đất nhiều hơn nhìn quái.'); return true;
  }

  // ---- 6. What stands about in a room fights too: a red barrel, spikes in the floor.
  const restock = (d, k) => { if (d.s.dg.gone[k] === '1') { d.s.dg.gone = d.s.dg.gone.slice(0, k) + '0' + d.s.dg.gone.slice(k + 1); Dungeon.sync(d.s); d.e.emit('roi', d.plan.props[k], -1); } };
  function* THUNG(t, h, n) {
    const d = t.d, R = h.H.rooms.thung, own = d.plan.props.map((p, k) => k).filter(k => { const p = d.plan.props[k]; return p.x > R.X0 && p.x < R.X1 && p.y > R.Y0 && p.y < R.Y1; }), c = h.pt('thung', 6.5, 3.5); for (const k of own) restock(d, k); yield* t.wait(0.3);
    // Asleep in a ring round the barrel; from the south one sees it between them.
    const L = [-2.2, -1.35, -0.5, 0.35, 2.75, -3.05].map(a => { const m = d.spawn('nhotcon', c.x + Math.cos(a) * 50, c.y + Math.sin(a) * 44); if (m) { m.ease(2); m.deaf = true; m.gen = (function* () { for (;;) { this.vx = this.vy = 0; this.p.act = ACT.idle; yield; } }).call(m); } return m; }).filter(Boolean), left = () => L.filter(m => !m.gone).length;
    let blown = 0; if (!n) { look(t, c, 0.6); yield* t.wait(0.6); yield* t.say('thaymon', 'Bài sáu, dùng đồ trong phòng. Thùng đỏ trúng đạn là nổ, đứng xa rồi hãy bắn.'); t.v.look = null; }
    t.goal('Bắn nổ cái thùng đỏ giữa đám nhớt'); t.why('Một viên đạn vào thùng thì cả đám nhớt văng hết.'); t.lesson('thung', {n: 1}); const keg = own.find(k => gap({x: d.plan.props[k].x + 18, y: d.plan.props[k].y + 18}, c) < 40), boom = () => keg !== undefined && d.s.dg.gone[keg] === '1';
    const b = d.heroes.find(p => p.bot), light = function* () { if (!b) return; h.apart.add(b); const f = h.pt('thung', 6.5, 6.5); yield* t.run(b, f.x + (b === t.me ? 0 : 50), f.y, 220); for (let k = 0; k < 4 && !boom(); k++) { yield* shootAt(t, b, angle(b, c)); yield* t.wait(1.1); full(b); } b.hop = null; h.apart.delete(b); }; if (t.auto || t.me.bot) yield* light();
    yield* tries(t, () => h.fell || boom() && (blown ||= 1) || !left(), ['Cái thùng đỏ nằm giữa đám nhớt đó. Đứng dưới này bắn thẳng lên là trúng.', light, function* () { t.bark('thaymon', 'Thôi, để ta.'); if (keg !== undefined) d.crush(c.x, c.y, 30); for (const m of L) if (!m.gone) d.e.damage(m.slot, -1, 999, {base: true, pierceArmor: true}); }], {every: 16, mark: left}); if (h.fell) return yield* fallen(t, h);
    t.learnt(); yield* t.wait(1); if (left()) yield* t.until(() => !left() || h.fell, 14); for (const m of L) if (!m.gone) d.remove(m); if (h.fell) return yield* fallen(t, h); t.lesson();
    yield* thay(t, h, blown ? 'Một viên đạn, cả đám. Chông dưới sàn cũng dùng được: nó đâm trò, mà cũng đâm quái.' : 'Đánh từng con cũng được, mà mệt hơn. Chông dưới sàn thì đâm trò, mà cũng đâm quái.'); for (const k of own) restock(d, k);
    if (!(yield* h.fight('thung', ['huc', 'nhot', 'nhot', 'nhotcon'], {text: 'Hạ hết quái, nhớ dùng thùng với chông', why: 'Dụ quái lại gần thùng đỏ rồi bắn, hoặc dụ nó chạy qua chông.', each: () => t.bark('anh', 'Con có sừng húc thẳng một đường. Dụ nó chạy qua chông đi!')}))) return false;
    yield* t.wait(0.4); yield* thay(t, h, 'Được. Vào đây thì trong phòng có gì cứ dùng cái đó.'); return true;
  }

  // ---- 7. Nobody gets up alone. And then supper, which has fallen down after them.
  function* CUU(t, h, n) {
    const d = t.d, me = t.me, b = sib(t) || me, w = lead(t), o = other(w), mat = [h.pt('cuu', 8.8, 6), h.pt('cuu', 3.2, 6)], table = h.pt('cuu', 6, 5); h.set('tapcuu');
    if (!n) { look(t, table, 0.7); yield* t.wait(0.5); yield* t.say('ut', 'Cái bàn của nhà mình kìa! Tô mì vẫn còn nguyên.'); t.v.look = null; yield* thay(t, h, 'Nó rơi theo hai trò đó. Học xong bài này rồi mới được ăn.'); }
    yield* thay(t, h, 'Bài bảy, cứu bạn. Một trò nằm xuống sàn, giả bộ bị đánh gục đi.');
    // down: whoever lies there gets up when a friend stands beside them (dungeon.js: stepFall), and only then.
    const lie = function* (p, q, by, card) {
      h.apart.add(p); yield* t.run(p, q.x, q.y, 200); t.let(p); p.hop = null; Object.assign(p, {alive: false, hp: 0, down: true, help: 0, recover: 0, skillTime: 0}); d.e.emit('ngado', p, -1); if (card) t.lesson('cuu', {n: 1});
      const near = () => d.heroes.some(x => x !== p && x.alive && gap(x, p) < 52); if (by.bot) t.also((function* () { yield* t.wait(1.1); h.apart.add(by); yield* t.run(by, q.x + (by.x < q.x ? -34 : 34), q.y + 2, 200); yield* t.until(() => p.alive, 6); by.hop = null; h.apart.delete(by); })());
      for (let u = 0; !p.alive; u += t.dt) { if (!near()) p.help = 0; if (u > 20 && u < 20 + t.dt * 1.5) t.bark('thaymon', 'Đi lại sát bên bạn, đứng yên đó chờ một chút là bạn dậy.'); if (u > 45) d.getUp(p, d.heroes.indexOf(p), 0.6); yield; } t.learnt(); t.emote('im', p, 0.1); h.apart.delete(p); yield* t.wait(0.5);
    };
    if (b !== me) { yield* t.say(o, o === 'ut' ? 'Để em nằm cho.' : 'Để anh nằm cho.'); t.goal('Cứu ' + NAME[o] + ' dậy'); t.why('Bạn gục thì đứng sát bên vài giây là bạn dậy được.'); yield* lie(b, mat[0], me, true); t.goal(''); t.lesson(); yield* thay(t, h, 'Đổi lại. Trò kia nằm xuống, để bạn cứu.'); }
    t.goal('Nằm chờ ' + NAME[o] + ' tới cứu'); t.why('Còn một người đứng là còn cứu được.'); t.bark('thaymon', 'Nằm yên mà chờ. Bạn trò sẽ tới.'); yield* lie(me, mat[1], b, b !== me && !b.bot); t.goal(''); t.lesson(); d.heal(1); h.clear('tapcuu');
    yield* thay(t, h, 'Còn một người đứng là còn cứu được. Cả hai cùng gục thì phải làm lại từ đầu phòng.', 'Giờ ra chơi. Ăn đi, năm phút nữa vào học.');
    // Supper, second half.
    t.goal('Ngồi xuống ăn mì'); t.why('Ăn xong thì máu với giáp đầy lại.'); const at = [h.pt('cuu', 4.42, 5.3), h.pt('cuu', 7.58, 5.3)]; if (t.auto || me.bot) yield* t.run(me, at[w === 'ut' ? 0 : 1].x, at[0].y, 220); yield* t.use({id: 'an', x: table.x, y: table.y + 26, r: 112, act: 'Ngồi xuống ăn mì', lit: 'banxep'}); t.goal('');
    for (const p of d.heroes) { const l = p.tankId === 'green'; h.apart.add(p); t.also(t.run(p, at[l ? 0 : 1].x, at[0].y, 200)); } yield* t.wait(0.8); yield* t.until(() => d.heroes.every((p, k) => !p.hop || gap(p, at[p.tankId === 'green' ? 0 : 1]) < 8), 2); const D = {ut: doll(t, h, 'ut', 'cuu', 4.42, 4.72, 'ngoi', 0, {seat: 1}), anh: doll(t, h, 'anh', 'cuu', 7.58, 4.72, 'ngoi', Math.PI, {seat: 1})};
    t.closeUp({x: table.x, y: table.y - 40}, 1.45); d.e.emit('hupmi', table, -1); yield* t.wait(1.3); yield* talk(t, [['ut', 'Mì còn nóng nguyên.'], ['anh', 'Mới có mấy phút thôi mà. Anh tưởng đi lâu lắm rồi.']]); d.e.emit('hupmi', table, -1); yield* t.wait(1.2);
    yield* talk(t, [['ut', 'Anh Hai có sợ không?'], ['anh', 'Có chứ. Nhưng đi hai người thì đỡ hơn.'], ['anh', 'Hồi đó ba dạy anh bắn. Ba nói đừng nín thở, cứ thở ra rồi hãy bắn.'], ['ut', 'Ba bắn giỏi không anh?'], ['anh', 'Anh chưa thấy ba bắn trượt lần nào.']]); t.emote('im', Object.values(D), 1.6); yield* t.wait(1.4);
    h.set('daan'); d.heal(1); for (const p of d.heroes) { p.armor = p.maxArmor; full(p); } d.e.emit('anno', table, -1); yield* t.wait(0.6); t.backOff(); d.e.emit('trongtruong', mouth(h, 'cuu'), -1); yield* t.wait(0.8); for (const k of ['ut', 'anh']) { const p = wakeUp(t, h, k); if (p) h.put(p, at[k === 'ut' ? 0 : 1].x, at[0].y); }
    yield* thay(t, h, 'Hết giờ ra chơi. Qua phòng kiểm tra.'); return true;
  }

  // ---- The test: nobody says a word. What was learnt has to come by itself.
  function* THI(t, h, n) {
    const d = t.d, R = h.H.rooms.thi; if (!n) { yield* thay(t, h, 'Kiểm tra mười lăm phút. Không được hỏi bài.'); yield* t.say('ut', 'Tới mười lăm phút hả thầy?'); yield* thay(t, h, 'Làm xong sớm thì nộp bài sớm.'); } d.plan.props.forEach((p, k) => { if (p.x > R.X0 && p.x < R.X1 && p.y > R.Y0 && p.y < R.Y1) restock(d, k); });
    if (!(yield* h.fight('thi', [['nhot', 'nhot', 'cung'], ['doi', 'doi', 'huc', 'nhotcon'], ['nam', 'giap', 'cung', 'nhot']], {text: 'Làm bài kiểm tra', why: 'Có ba đợt quái. Hạ hết là đậu.', each: k => t.goal('Bài kiểm tra: đợt ' + t.so(k + 1) + ' trong ba đợt')}))) return false;
    yield* t.wait(0.5); yield* thay(t, h, 'Hết giờ, thu bài. Đậu.', 'Còn một bài cuối nữa thôi.'); return true;
  }

  // ---- The last lesson is the teacher.
  const FALLS = t => t.bag.nga || 0, DIEM = t => FALLS(t) > 2 ? ['tam', 'Ta chấm tám điểm. Ngã nhiều, mà không bỏ lớp.'] : FALLS(t) ? ['chin', 'Ta chấm chín điểm. Có ngã, mà ngã xong biết đứng dậy.'] : ['muoi', 'Ta chấm mười điểm. Từ đầu tới cuối không gục lần nào.'];
  function* SAN(t, h, n) {
    const d = t.d, q = mouth(h, 'san'), R = h.H.rooms.san; h.clear('roituong');
    if (!n) { yield* thay(t, h, 'Bài cuối, thi tốt nghiệp. Đấu với ta.'); yield* t.say('ut', 'Đấu với thầy luôn hả?'); yield* thay(t, h, 'Đánh thật đi. Ta là cửa đá, không biết đau.'); } else yield* thay(t, h, 'Làm lại bài cuối. Lần này nhớ nhìn đất.');
    t.v.look = {x: q.x, y: q.y + 90}; d.e.emit('trongtruong', q, -1); yield* t.wait(1.2); h.set('roituong'); d.e.emit('roituong', q, -1); yield* t.wait(0.5); const m = d.chief('thaymon', q.x, q.y + 86, {name: 'Thầy Môn', title: 'Cánh Cửa Của Hầm Nhập Môn'}); if (!m) return true; Object.assign(m, {hot: true, spare: true}); if (h.sanHp) m.p.hp = Math.round(m.p.maxHp * h.sanHp);
    h.lock = 'san'; h.write(); t.goal('Thắng Thầy Môn'); t.why('Đây là bài thi tốt nghiệp. Đậu thì thầy mở cổng.'); let told = false; m.onOpen = () => { if (!told) { told = true; t.bark('anh', 'Cửa mở rồi, bắn vào trong đi!'); } }; yield* t.wait(1.7); t.v.look = null; t.also((function* () { yield* t.wait(5); if (h.lock === 'san') t.why(''); })());   // then the reason is off the picture, the fight needs the room
    while (!m.yielded && !m.gone && !h.fell) { if (h.room(m.p) !== 'san') { m.p.x = Math.max(R.X0 + 70, Math.min(R.X1 - 70, m.p.x)); m.p.y = Math.max(R.Y0 + 70, Math.min(R.Y1 - 70, m.p.y)); } yield; }
    const gone = () => { if (!m.gone) d.remove(m); if (d.boss === m) d.boss = null; Object.assign(d.s.dg, {boss: -1, hint: null}); d.duel = null; };
    if (h.fell) { h.sanHp = Math.max(0.35, Math.min(0.7, m.p.hp / m.p.maxHp + 0.1)); gone(); h.clear('roituong'); return yield* fallen(t, h); }
    // He has had enough: back into the wall he goes.
    t.shush(); t.goal(''); h.lock = ''; h.write(); d.hush(); d.s.marks = []; h.up(); d.heal(1); look(t, m.p, 0.7); yield* t.wait(1.5); yield* t.say('thaymon', 'Thôi, ta chịu thua. Hai trò đậu rồi.');
    d.s.dg.boss = -1; m.gen = (function* () { const p = this.p, x = p.x, y = p.y; for (let u = 0; u < 1.3; u += this.dt) { const k = u / 1.3, e = k * k * (3 - 2 * k); p.x = x + (q.x - x) * e; p.y = y + (q.y + 34 - y) * e; p.act = ACT.move; p.a = Math.PI / 2; this.vx = this.vy = 0; yield; } p.away = true; for (;;) yield; }).call(m); yield* t.wait(1.4); gone(); h.clear('roituong'); d.e.emit('vaotuong', q, -1); t.v.look = {x: q.x, y: q.y + 80}; yield* t.wait(0.8);
    const [way, text] = DIEM(t); h.way = way; yield* t.say('thaymon', text); yield* t.wait(0.3); h.set('xong_san'); d.e.emit('congtrang', q, -1); t.emote('giat', undefined, 1.2); yield* t.wait(1.4);
    yield* t.say('thaymon', 'Cổng màu trắng là cấp C, dành cho người mới. Bước qua là tới Hội Thợ Săn.'); yield* talk(t, [['anh', 'Cảm ơn thầy.'], ['ut', 'Đêm mai thầy còn đi điểm danh nữa không?'], ['thaymon', 'Còn. Lỡ có trò nào muốn học.'], ['ut', 'Vậy thầy nói rõ là lớp học, người ta nghe đỡ sợ.'], ['thaymon', 'Để ta ghi lại.']]); t.v.look = null; return true;
  }
  // The line of keys at the edge of the picture (app.js) names only what has been learnt so far.
  Opening.keys = (v, pad) => { if (v?.quest !== 'nhapmon') return null; if (pad) return ''; const f = new Set(String(v.x?.f || '').split(',')), k = v.x?.id === 'nhapmon'; if (!k && !f.has('ranh') && !f.has('trongkho')) return ''; return ['WASD để đi', 'E xem, mở', ...(k && f.has('xong_bong') ? ['Chuột bắn', 'R nạp đạn'] : []), ...(k && f.has('xong_ten') ? ['Q lăn né'] : [])].join(' · '); };
  function* QUACONG(t, h, by) { t.d.e.emit('quacong', by, -1); yield* t.lids(1, 0.7); h.way ||= DIEM(t)[0]; h.set('het'); }

  S.nhapmon2 = function* (t, d) {
    begin(t); carry(t, 'hoc'); const h = new Explore.House(t, d, 'nhapmon'); d.s.dg.flags = 3; h.apart = new Set(); h.clear('tapcuu', 'ngungten', 'roituong');
    // How often somebody who plays has gone down: the teacher marks it. Lying down because one was told to is no fall.
    t.also((function* () { const was = new Map(); for (;;) { for (const p of real(t)) { if (p.down && !was.get(p) && !h.has('tapcuu')) t.bag.nga = (t.bag.nga || 0) + 1; was.set(p, !!p.down); } yield; } })());
    // Whoever comes back begins at the lesson they had not finished.
    const id = ROOMS.find(k => !h.has('xong_' + k)) || 'san', R = h.H.rooms[id], x = id === 'ten' ? 1.6 : IN[id]; for (const p of d.heroes) { full(p); aim(p, -Math.PI / 2); } h.gather(id, x, R.h - 1.8); h.nest = {room: id, x, y: R.h - 1.8}; yield* t.wait(0.5); h.busy++; yield* t.lids(0, 0.9); h.busy--;
    yield* h.run(); t.close('Hai anh em học xong Hầm Nhập Môn, bước qua cánh cổng trắng tới Hội Thợ Săn. Cổng về nhà nằm ở đó.', h.way, true); d.finish('thang');
  };

  // ==== 5 · In the hall (app.js: welcome) =================================================================
  // The inn itself, no trip and no dungeon. They come with what they have learnt: Cô Mận has the teacher's paper, and Bà Hai knows the guns.
  Object.assign(Tale.WHO, {knight: {name: 'Hiệp Sĩ Khiên', pic: ['h', 'knight'], color: '#f2d27a'}, hunter: {name: 'Lao Thủ', pic: ['h', 'hunter'], color: '#8fe0d0'}});
  // What the two are called: the one who plays by the name they gave, the other by what they are at home.
  const TEN_HO = t => lead(t) === 'anh' ? ['anh', `Dạ, em tên ${Tale.called(t.me)}. Còn đây là em gái em.`] : ['ut', `Dạ, em tên ${Tale.called(t.me)}. Còn đây là anh của em.`];
  const GIAY = {muoi: 'Thầy Môn gửi giấy qua rồi. Thầy chấm mười điểm, lâu lắm tôi mới thấy con số này.', chin: 'Thầy Môn gửi giấy qua rồi. Thầy chấm chín điểm, vậy là giỏi đó.', tam: 'Thầy Môn gửi giấy qua rồi. Thầy chấm tám điểm, bên dưới ghi thêm hai chữ “lì đòn”.'};
  S.don = function* (t) {
    begin(t); const C = globalThis.Camp, me = t.me, v = t.v, hai = lead(t) === 'anh', kid = hai ? 'green' : 'red'; v.lids = 1; v.look = null;
    const sib = t.folk(kid, C.DOOR + 34, 246, {sheet: 'h', kind: kid, a: Math.PI / 2, scale: C.TALL, name: '', straight: true}), at = (id, k = 0.55) => { const q = C.FOLK[id] || (id === 'rua' ? C.KEEPER : [C.JOBS[id].x, C.JOBS[id].y]); v.look = {x: me.x + (q[0] - me.x) * k, y: me.y + (q[1] - me.y) * k}; };
    const says = function* (id, ...l) { at(id); sib.a = Math.atan2((C.FOLK[id] || C.KEEPER)[1] - sib.y, (C.FOLK[id]?.[0] ?? C.JOBS[id]?.x ?? C.KEEPER[0]) - sib.x); yield* t.wait(0.45); yield* t.say(id === 'chu' ? 'bahai' : id, ...l); };
    yield* t.wait(0.5); yield* t.lids(0, 1.2); yield* t.wait(0.5);
    yield* t.say('ke', 'Sau cánh cổng là một căn phòng ấm, có bếp lửa. Mọi người trong phòng ngừng tay, quay lại nhìn hai anh em.'); yield* t.wait(0.4);
    yield* says('knight', 'Lại có người mới à?'); yield* says('chu', 'Lâu lắm rồi mới có người mới tới đấy. Hai đứa đói chưa, để tôi múc canh.');
    yield* says('hunter', 'Qua được Thầy Môn rồi hả? Hồi đó tôi né vệt đỏ hoài không xong, thầy bắt học lại ba lần.'); v.look = null; t.emote('giat', [me, sib], 1.3); yield* t.wait(0.7);
    yield* t.say('ut', 'Tụi em muốn về nhà. Thầy Môn nói ở đây có cổng đi về bên kia.'); yield* says('man', 'Có, mà mấy hôm nữa cổng đó mới mở. Trong lúc chờ thì hai bạn ở lại đây, làm việc với Hội.', 'Lại bàn đi, tôi ghi tên cho.'); v.look = null;
    // Over to the desk, on one's own feet.
    t.goal('Lại bàn Cô Mận ghi tên'); t.also((function* () { yield* t.wait(0.5); yield* t.walk(sib, 548, 326, 130); yield* t.walk(sib, 440, 326, 130); sib.a = Math.PI; })()); const [mx, my] = [C.FOLK.man[0], 300]; yield* t.use({id: 'bang', x: mx, y: my, r: 62, name: 'Cô Mận · Tiếp Tân', act: 'Ghi tên'}); t.goal('');
    yield* t.until(() => Math.hypot(sib.x - 440, sib.y - 326) < 8, 3); sib.a = Math.PI; if (Math.hypot(me.x - mx, me.y - my) > 26) yield* t.run(me, mx, my, 170); me.a = -Math.PI / 2; me.aimAngle = -Math.PI / 2; yield* t.wait(0.3);
    yield* t.say('man', 'Hai bạn tên gì?'); yield* t.say(...TEN_HO(t)); yield* t.say('ut', 'Còn ở nhà thì kêu tụi em là Hai với Út.'); t.e.emit('giay', me, 0); yield* t.wait(0.6); yield* t.say('man', 'Ở nhà kêu sao thì tôi ghi vậy.', GIAY[t.past('nhapmon')] || GIAY.chin, 'Súng cũng để lên bàn đi, tôi ghi số luôn.');
    // Two old guns on the desk; and somebody at the stove has seen them before. The two do not know yet whom she is talking about (wharf.js: MAN).
    t.grip(me, 'cao'); t.e.emit('datxuong', me, 0); v.bare = true; v.sung = 2; yield* t.wait(0.9);
    yield* says('chu', 'Hai cây này tôi nhớ. Có người ngồi gọt báng súng ở bàn bếp, mạt gỗ rơi đầy nồi canh của tôi.'); v.look = null; t.emote('hoi', [me, sib], 1.3); yield* t.wait(0.5); yield* t.say('anh', 'Người đó giờ ở đâu vậy bà?'); yield* says('chu', 'Không biết. Mười hai năm rồi chưa thấy về trả tiền cơm.'); v.look = null; t.emote('im', [me, sib], 1.5); yield* t.wait(1.1);
    yield* t.say('man', 'Xong rồi. Từ giờ hai cây này là của hai bạn, cây của ai thì người đó cầm.'); v.sung = 0; t.e.emit('nhatdo', me, 0, 'sung'); if (me.mag) me.ammo = me.mag; t.let(me); v.bare = false; yield* t.wait(0.6);
    yield* says('knight', 'Mỗi món vũ khí nhớ một chiêu riêng. Khiên của tôi thì đỡ, súng của hai bạn thì lăn.'); v.look = null;
    yield* says('man', 'Sáng nào tôi cũng đọc việc trong ngày. Khi nào hai bạn sẵn sàng thì lại bàn tôi chọn.');
    // The other one finds a place of their own in the hall, and it is an inn like any other from here on.
    const home = C.JOBS[kid]; v.look = null; t.pop(me, hai ? 'Út đi đâu đó?' : 'Anh Hai đi đâu đó?', 1.6); for (const [x, y] of hai ? [[492, 380], [500, 500], [home.x, home.y - 12]] : [[290, 372], [214, 468], [home.x, home.y - 12]]) yield* t.walk(sib, x, y, 210); t.gone(sib);
  };
})();
