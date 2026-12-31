// Hội Thợ Săn: "Hầm Nhập Môn", the opening of the game and the place where one learns to play it. A brother (red) and a sister (green) sit at
// supper in a rented room; somebody under the floor calls for help, one of the two answers, and the floor opens under both. Below is an old dungeon of rank C whose
// lamps have gone out. They pick a weapon out of what others have left, light the place room by room, find whoever called, and a cart that sees
// the lamp at the last stop burn again takes them to the inn. What is true, and whose writing that is on the walls: prototypes/hoi-tho-san/truyen/ham-nhap-mon.md.
// The rules of a place one walks through: explore.js. How it looks: school-art.js.
//
// How a room teaches (skill gamedev-craft-onboarding): one thing to learn, seen before it is explained; the card says the keys (Tale.CARDS); it
// goes on when it has been done, not when it has been read; whoever is stuck is helped a little more each time, and in the end let through (tries).
(() => {
  'use strict';
  const S = Tale.SCRIPTS, {KINDS} = Explore, {MOBS, ACT, Mob} = Dungeon, {lead, talk, begin, one, gap, carry} = Opening, KID = {anh: 'red', ut: 'green'}, T = 64;
  const other = who => who === 'anh' ? 'ut' : 'anh', NAME = {anh: 'Nam', ut: 'Út'}, roll = (lo, hi) => lo + Math.random() * (hi - lo);

  // Two hands on the walls: his letters stand straight (vach), hers lean (vachma). Nobody says who they were.
  Object.assign(Tale.WHO, {
    tiengdat: {name: 'Tiếng Dưới Sàn', pic: ['x', 'tiengdat'], color: '#e0c48a'}, tienggo: {name: 'Tiếng Từ Gian Sâu', pic: ['x', 'tiengdat'], color: '#e0c48a'}, bengan: {name: 'Tiếng Ngân', pic: ['x', 'cuasang'], color: '#ffd9a0'},
    bia: {name: 'Bia Đá', pic: ['x', 'biada'], color: '#b9c8d8'}, vach: {name: 'Chữ Trên Vách', pic: ['x', 'chuvach'], color: '#dfe6ee'}, vachma: {name: 'Chữ Trên Vách', pic: ['x', 'chunghieng'], color: '#ffd6c0'}, the: {name: 'Chữ Trên Thẻ', pic: ['x', 'chuvach'], color: '#dfe6ee'}, cot: {name: 'Chữ Trên Cột Đèn', pic: ['x', 'chuvach'], color: '#dfe6ee'},
    vinh: {name: 'Chú Vinh', pic: ['f', 'vinh'], color: '#ffd84a'}, hien: {name: 'Cô Hiền', pic: ['f', 'hien'], color: '#ffc0b0'}
  });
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
    cuu: {keys: ['W', 'A', 'S', 'D'], pad: ['can'], text: 'Đỡ người gục dậy', pc: 'Đi lại sát bên người đó rồi đứng yên', touch: 'Đi lại sát bên người đó rồi đứng yên'}
  });

  // ==== What is written on the walls =====================================================================
  // tren: can be read at once, and is of use. duoi: the mist has eaten it; it comes back when the lamp of that room burns. All of it in the owner's own words.
  // x: where on the north wall. who: whose hand, low: whose hand the lower lines are. An empty `tren`: nothing to be read there at all before.
  const CHU = {
    bong: {x: 4.4, who: 'vach', tren: ['Kéo dây hạ bia. Bắn trúng mười tấm để mở nắp đèn.'], duoi: ['Thở ra rồi hãy bắn, đừng nín thở.']},
    chuong: {x: 5.5, who: 'vach', tren: ['Rung hai chuông để mở nắp đèn. Đạn nảy khi chạm tường.', 'Đứng vào dấu chân và bắn vào dấu X.'], duoi: ['Cái bên phải vợ tôi treo. Tôi bắn trật chín phát, bả mới chỉ chỗ đứng.']},
    ten: {x: 2.9, who: 'vach', tren: ['Lăn qua màn tên. Đi bộ qua sẽ bị chặn.'], duoi: ['Bảy đêm tụi tôi xuống coi đèn một lần. Qua đây riết, một người lăn là người kia lăn theo.']},
    quai: {x: 4.4, who: 'vach', tren: [], duoi: ['Tụi nó nghe động là xông tới. Cứ đứng trong vòng đèn.']},
    vach: {x: 4.4, who: 'vach', tren: ['Ra khỏi vùng đỏ trước khi Mộc Nhân đánh. Các gian sau dùng cùng dấu báo đòn.', 'Bắn lúc Mộc Nhân choáng để gây thêm sát thương.'], duoi: ['Gỗ dư hồi đóng quầy. Đẽo chơi, ai dè xài được.']},
    thung: {x: 4.4, who: 'vach', low: 'vachma', toi: 1, tren: ['Thùng đỏ trúng đạn sẽ nổ. Cả người lẫn quái đều mất máu khi giẫm lên chông.'], duoi: ['Còn thùng nào thì đẩy sát vô vách giùm. Chỗ này tối, dễ vấp.']},
    cuu: {x: 8.7, who: 'vachma', tren: [], duoi: ['Ai đáp tiếng gọi dưới sàn, sương kéo người đó xuống cùng những người đứng sát bên.', 'Tới trạm, thắp đèn. Nghe người nhà gọi thì đáp. Cửa chỉ mở cho người được gọi.']},
    thi: {x: 5, who: 'vach', tren: [], duoi: ['Bữa trước tối quá, tôi tưởng lạc bả. Kêu một tiếng, bả thưa ngay sau lưng.']},
    san: {x: 5, who: 'vach', tren: ['Đèn trong ngực còn cháy thì Thạch Môn nhận ra người.'], duoi: ['Vợ tôi hay chào nó lúc đi ngang. Có bữa nó gật đầu.']}
  };
  // Where the lamp of each room hangs.
  const LAMP = {kho: 4.9, bong: 9.4, chuong: 8.5, ten: 13.6, quai: 9.4, vach: 9.4, thung: 9.4, cuu: 4.6, thi: 10};
  const DOC = id => { const q = CHU[id]; return ['chuvach', q.x, 0, {id: 'chu_' + id, net: q.who, ...(q.low ? {duoi: q.low, toi: 1} : {}), trong: q.tren.length ? 0 : 1, act: 'Đọc chữ trên vách', if: q.tren.length ? '' : 'den_' + id, run: function* (t, h) { if (q.tren.length) yield* t.say(q.who, ...q.tren); if (h.has('den_' + id)) { if (q.toi) t.pic = 'chutoi'; yield* t.say(q.low || q.who, ...q.duoi); t.pic = ''; } }}]; };

  // ==== The two houses ===================================================================================
  // Prefixed names: KINDS is one table for every house of the game.
  for (const [w, h, l] of [[2, 2, 'giuongtro'], [2, 1, 'bepnho banxep'], [1, 1, 'quatdung thungcu chumcu dentram'], [2, 1, 'gheda bepda'], [3, 2, 'dongvk']]) for (const k of l.split(' ')) KINDS[k] = {w, h};
  for (const [w, h, l] of [[1, 3, 'vachda'], [4, 1, 'vachda2']]) KINDS[l] = {w, h, pad: 0};   // no slit between the two of them: no shot goes straight to the bell
  for (const k of 'cuatro anhquay cuamua lichtuong duocda chuvach denvach biada daykeo loten dauxphan vachme'.split(' ')) KINDS[k] = {wall: true};
  const SEAT = {ut: [3.42, 3.62], anh: [6.58, 3.62]};

  Explore.house('nhatro', {
    name: 'Hầm Nhập Môn', start: 'phong', bed: {room: 'kho', x: 6.5, y: 6.4}, bare: '!cosung', green: '!biet',
    rooms: {
      phong: {name: 'Phòng Trọ', w: 10, h: 6, look: 'nhatro', things: [
        ['cuatro', 3, 0, {}],
        ['anhquay', 4.4, 0, {id: 'anh', act: 'Xem tấm ảnh', if: '!ngam', pop: 'Cả nhà bên quầy bắn bong bóng.'}], ['anhquay', 4.4, 0, {id: 'goiut', if: 'ngam', at: [4.7, 0.72], r: 74, act: 'Gọi Út', run: GOI}],
        ['cuamua', 5.9, 0, {id: 'cuaso', act: 'Nhìn ra cửa sổ', pop: 'Nước dâng ngoài hẻm.'}],
        ['lichtuong', 7.25, 0, {id: 'lich', act: 'Xem tờ lịch', pop: 'Hôm nay là ngày 23. Ngày 28 được khoanh đỏ, bên cạnh ghi “Giỗ ba má”.'}],
        ['giuongtro', 0, 0, {}],
        ['capsach', 2.45, 1.05, {if: '!doncap'}], ['capsach', 2.45, 1.05, {id: 'cap', if: 'doncap', don: 1, at: [2.5, 1.6], act: 'Xem lá đơn trong cặp', pop: 'Đơn xin nghỉ học. Út ký tên rồi.'}],
        ['bepnho', 8, 0, {id: 'noimi', if: 'ranh !bung !dattm', at: [8.7, 1.4], act: 'Bưng hai tô mì', nau: 1, run: BUNG}], ['bepnho', 8, 0, {id: 'bep1', if: '!ranh', nau: 1}], ['bepnho', 8, 0, {id: 'bep2', if: 'bung'}],
        ['banxep', 4, 3, {id: 'ban0', if: '!bung !dattm', don: 1}], ['banxep', 4, 3, {id: 'ban', if: 'bung !dattm', at: [5, 4.32], r: 70, act: 'Đặt hai tô mì xuống bàn', run: AN}], ['banxep', 4, 3, {id: 'ban2', if: 'dattm !cuasan', mi: 1}],
        ['ghenho', ...SEAT.ut, {}], ['ghenho', ...SEAT.anh, {}], ['quatdung', 9, 3, {}], ['cuasan', 5, 3.86, {if: 'cuasan'}]
      ]},
      gieng: {name: '', w: 13, h: 8, look: 'gieng', things: []},
      kho: {name: 'Kho Đồ Cũ', w: 13, h: 8, look: 'nhapmon', things: [
        ['cuada', 6.5, 0, {id: 'cuakho', mo: 0, if: '!mokho'}], ['cuada', 6.5, 0, {id: 'cuakho1', mo: 1, if: 'mokho !xongkho', at: [6.5, 0.62], act: 'Nhìn vào trong hầm', pop: 'Bên trong tối om. Lấy đồ trên kệ trước đã.'}], ['cuada', 6.5, 0, {id: 'vaoham', mo: 1, if: 'xongkho', at: [6.5, 0.62], act: 'Bước vào hầm', run: XUONG}],
        ['duocda', 1.6, 0, {}], ['duocda', 3.6, 0, {}], ['duocda', 9.9, 0, {}], ['duocda', 11.9, 0, {}], ['denvach', LAMP.kho, 0, {}],
        ['biada', 8.3, 0, {id: 'bia', act: 'Đọc bia đá', if: 'den_kho', run: BIA}], ['biada', 8.3, 0, {if: '!den_kho'}],
        ['chuvach', 2.6, 0, {id: 'dauten', dau: 1, if: 'den_kho'}],
        ['chuvach', 11, 0, {id: 'chu_kho', net: 'vach', act: 'Đọc thẻ trên kệ', if: 'den_kho', run: function* (t) { yield* t.say('the', KE); }}], ['thungcu', 0, 0, {}], ['chumcu', 12, 0, {}],
        ['dongrom', 6.5, 7.1, {}], ['dongvk', 5, 3, {id: 'dong0', if: '!lac !dosap'}], ['dongvk', 5, 3, {id: 'dong1', if: 'lac !dosap', lac: 1}], ['dongvk', 5, 3, {id: 'dong2', if: 'dosap', sap: 1}],
        // What those who got out have left for whoever comes after them. Each of them can be taken into the hand, and each has a tag with a word of its last owner.
        ['vkcu', 4.35, 4.1, {id: 'vk_lao', m: 'lao', if: 'chon !dosap', act: 'Cầm thử cây lao', run: THU}], ['vkcu', 8.75, 4.35, {id: 'vk_khien', m: 'khien', if: 'chon !dosap', act: 'Cầm thử tấm khiên', run: THU}],
        ['vkcu', 3.3, 5.5, {id: 'vk_kiem', m: 'kiem', if: 'chon !dosap', act: 'Cầm thử cặp kiếm', run: THU}], ['vkcu', 9.9, 5.6, {id: 'vk_roi', m: 'roi', if: 'chon !dosap', act: 'Cầm thử con rối', run: THU}],
        ['vkcu', 2.5, 3, {id: 'vk_vong', m: 'vong', if: 'chon !dosap', act: 'Cầm thử vòng đao', run: THU}], ['vkcu', 10.5, 3.1, {id: 'vk_drone', m: 'drone', if: 'chon !dosap', act: 'Cầm thử cái máy bay nhỏ', run: THU}],
        ...['lao', 'khien', 'kiem', 'roi', 'vong', 'drone'].map((m, k) => ['vkcu', [4.35, 8.75, 3.3, 9.9, 2.5, 10.5][k], [4.1, 4.35, 5.5, 5.6, 3, 3.1][k], {m, if: '!chon'}]),
        ...['lao', 'khien', 'kiem', 'roi', 'vong', 'drone'].map((m, k) => ['vkcu', [4.35, 8.75, 3.3, 9.9, 2.5, 10.5][k], [4.1, 4.35, 5.5, 5.6, 3, 3.1][k], {m, if: 'chon dosap'}]),
        ['bangsung', 6.5, 5.12, {id: 'vk_sung0', if: '!chon'}], ['bangsung', 6.5, 5.12, {id: 'sung', if: 'chon !cosung', at: [6.5, 5.5], r: 46, act: 'Xem hai cái báng súng', run: SUNG}]
      ]}
    },
    doors: [], path: ['noimi:bung', 'ban:dattm', 'goiut:trongkho', 'vk_lao', 'sung:cosung', 'vaoham:het'],
    goal: h => h.has('trongkho') ? h.has('xongkho') ? ['Vào Hầm Nhập Môn', ''] : h.has('thaysung') ? ['Lại chỗ Út', 'Út thấy cái gì dưới đống đồ.'] : h.has('chon') ? ['Thử đồ trên kệ', 'Cần gì cứ lấy.'] : ['', '']
      : h.has('ngam') ? ['Kêu Út vô ăn', 'Mì để lâu là nở hết.'] : !h.has('ranh') ? ['', ''] : h.has('bung') ? ['Đặt hai tô mì lên bàn', ''] : ['Bưng hai tô mì ra bàn', 'Mì trên bếp chín rồi.'],
    scenes: []
  });

  // The nine rooms, in the order of what there is to learn. The door of each opens when its lamp burns.
  const ROOMS = ['bong', 'chuong', 'ten', 'quai', 'vach', 'thung', 'cuu', 'thi', 'san'], AT = {bong: 7, chuong: 7, ten: 15.4, quai: 7, vach: 7, thung: 7, cuu: 6, thi: 7.5, san: 8.5}, IN = {...AT, ten: 1.5, tram: 8};
  const ROWSOF = {bong: 9, chuong: 9, ten: 6, quai: 9, vach: 9, thung: 9, cuu: 8, thi: 9, san: 11, tram: 9};
  const day = room => [['cuada', AT[room], 0, {id: 'cua_' + room, mo: 0, if: '!xong_' + room}], ['cuada', AT[room], 0, {id: 'mo_' + room, mo: 1, if: 'xong_' + room}], ...(room === 'bong' ? [] : [['cuasau', IN[room], ROWSOF[room], {}]]), DOC(room), ['denvach', LAMP[room], 0, {}]];
  const duoc = l => l.map(x => ['duocda', x, 0, {}]);
  // The bell behind the wall: from no place in the room can it be hit straight, with one bounce off the north wall from a whole patch of floor.
  const BELL = [{x: 1.6, y: 3.6}, {x: 12.4, y: 3.6}], CURTAIN = [4.5, 8.5, 12];

  Explore.house('nhapmon', {
    name: 'Hầm Nhập Môn', start: 'bong', bed: {room: 'bong', x: 7, y: 6.6},
    rooms: {
      bong: {name: 'Gian Một: Bia Bong Bóng', w: 14, h: 9, look: 'nhapmon', things: [...day('bong'), ...duoc([1.4, 12.6]), ['daykeo', 11.2, 0, {}], ['gheda', 12, 1, {}], ['thungcu', 0, 0, {}], ['chumcu', 0, 7, {}]]},
      chuong: {name: 'Gian Hai: Hai Cái Chuông', w: 14, h: 9, look: 'nhapmon', pit: [[0, 0, 5, 2], [0, 2, 3, 3], [9, 0, 5, 2], [11, 2, 3, 3]], things: [...day('chuong'),
        ['vachda', 3, 2, {}], ['vachda2', 0, 5, {}], ['vachda', 10, 2, {}], ['vachda2', 10, 5, {}],
        ['chuongdong', BELL[0].x, BELL[0].y, {id: 'ch0', if: '!reng0'}], ['chuongdong', BELL[0].x, BELL[0].y, {id: 'ch0r', if: 'reng0', reng: 1}], ['chuongdong', BELL[1].x, BELL[1].y, {id: 'ch1', if: '!reng1'}], ['chuongdong', BELL[1].x, BELL[1].y, {id: 'ch1r', if: 'reng1', reng: 1}],
        ['dauxphan', 3.4, 0, {}], ['dauchan', 5.75, 4.15, {}], ['dauxphan', 10.6, 0, {if: 'phan1'}], ['dauchan', 8.25, 4.15, {if: 'phan1', nguoc: 1}]]},
      ten: {name: 'Gian Ba: Màn Tên', w: 17, h: 6, look: 'nhapmon', things: [...day('ten'), ...duoc([6.5, 10.2]), ...CURTAIN.flatMap((x, k) => [['loten', x, 0, {}], ['manten', x, 6, {if: '!xong_ten', so: k}]]), ['mondat', 11.1, 3.2, {if: 'den_ten'}]]},
      quai: {name: 'Gian Bốn: Đợt Quái Đầu', w: 14, h: 9, look: 'nhapmon', things: [...day('quai'), ['chanlo', AT.quai, 0, {if: 'thochan'}], ...duoc([1.4, 12.6]), ['thungcu', 1, 6, {}], ['thungcu', 12, 6, {}], ['chumcu', 3, 2, {}], ['chumcu', 10, 2, {}], ['gheda', 1, 1, {}], ['chumcu', 13, 0, {}]]},
      vach: {name: 'Gian Năm: Mộc Nhân', w: 14, h: 9, look: 'nhapmon', things: [...day('vach'), ...duoc([1.4, 12.6]), ['vongphan', 7, 3.7, {}], ['mocdung', 7, 3.7, {if: 'mocdung'}], ['gheda', 0, 1, {}], ['gheda', 12, 1, {}], ['thungcu', 0, 7, {}], ['chumcu', 13, 7, {}]]},
      thung: {name: 'Gian Sáu: Thùng Đỏ Và Chông', w: 14, h: 9, look: 'nhapmon', spikes: [[4, 5], [5, 5], [8, 5], [9, 5]], props: [['barrel', 6, 3], ['barrel', 2, 2], ['barrel', 11, 2], ['barrel', 2, 7], ['barrel', 11, 7]], things: [...day('thung'), ...duoc([1.4, 12.6]), ['thungcu', 0, 0, {}], ['thungcu', 13, 0, {}], ['chumcu', 0, 4, {}]]},
      cuu: {name: 'Gian Bảy: Chú Vinh Và Cô Hiền', w: 12, h: 8, look: 'nhapmon', things: [...day('cuu'), ...duoc([1.4, 10.8]), ['vachme', 1.72, 0, {}], ['diemuot', 2.9, 1.5, {}], ['thungcu', 11, 0, {}], ['chumcu', 11, 1, {}], ['chumcu', 0, 6, {}], ['thungcu', 0, 7, {}]]},
      thi: {name: 'Gian Tám: Trong Sương', w: 15, h: 9, look: 'nhapmon', spikes: [[7, 4]], props: [['barrel', 3, 3], ['barrel', 11, 3], ['barrel', 3, 6], ['barrel', 11, 6]], things: [...day('thi'), ...duoc([1.4, 13.6]), ['chumcu', 5, 2, {}], ['chumcu', 9, 2, {}], ['thungcu', 5, 7, {}], ['thungcu', 9, 7, {}], ['chumcu', 14, 0, {}]]},
      san: {name: 'Gian Chín: Thạch Môn', w: 17, h: 11, look: 'nhapmon', things: [['thachmon', AT.san, 0, {id: 'tm0', mo: 0, if: '!roituong !tranh !xong_san'}], ['hocda', AT.san, 0, {if: 'roituong'}], ['cuada', AT.san, 0, {id: 'mo_san', mo: 1, if: 'tranh'}], ['tmdung', AT.san + 2.35, 66 / T, {if: 'tranh'}], ['cuasau', IN.san, 11, {}], ...duoc([1.6, 12, 15.4]), DOC('san'), ['gheda', 0, 1, {}], ['gheda', 15, 1, {}]]},
      // Outside, on the edge of the mist: the stop where the carts come by.
      tram: {name: 'Trạm Đèn', w: 16, h: 9, look: 'tram', things: [['cuasau', IN.tram, 9, {}], ['dentram', 8, 4, {id: 'cotden', at: [8.5, 5.5], act: 'Đọc chữ trên cột đèn', if: 'doctram', run: function* (t) { yield* t.say('cot', ...COT); }}], ['dentram', 8, 4, {if: '!doctram'}], ['gheda', 3, 6, {}], ['bacthem', 9.4, 6.05, {}], ['chumcu', 1, 6, {}], ['bientram', 5.4, 5.2, {}], ['cuanha', 13, 3.1, {if: 'cuanha'}]]},
      duong: {name: '', w: 14, h: 8, look: 'duongsuong', things: []}
    },
    doors: [...ROOMS.slice(1).map((r, k) => ['d_' + ROOMS[k], ROOMS[k], AT[ROOMS[k]], r, IN[r], 'n', {day: 'xong_' + ROOMS[k] + ' !vao_' + r, hidden: true, look: 'nhapmon'}]), ['d_san', 'san', AT.san, 'tram', IN.tram, 'n', {day: 'xong_san !vao_tram', hidden: true, look: 'nhapmon'}]],
    path: [...ROOMS.slice(1).map(r => '@' + r), '@tram:het'],
    goal: h => { const r = h.room(), k = ROOMS.indexOf(r); return h.has('xong_' + r) ? r === 'san' ? ['Qua cửa đá', 'Bên kia là Trạm Đèn.'] : ['Qua gian kế tiếp', ''] : ['', '']; },
    scenes: [...[['bong', BONG], ['chuong', CHUONG], ['ten', TEN], ['quai', QUAI], ['vach', VACH], ['thung', THUNG], ['cuu', CUU], ['thi', THI], ['san', SAN]].map(([id, run]) => ({id, in: id, if: '!xong_' + id, run: function* (t, h) { yield* GIAN(t, h, id, run); }})), {id: 'tram', in: 'tram', run: TRAM}]
  });

  // ==== Small things every scene needs ====================================================================
  const mouth = (h, room) => ({x: h.H.rooms[room].X0 + (AT[room] ?? h.H.rooms[room].w / 2) * T, y: h.H.rooms[room].Y0});
  const real = t => t.d.heroes.filter(p => !p.bot), sib = t => one(t, other(lead(t))), num = (t, p) => t.s.players.indexOf(p);
  // The picture takes in whoever speaks (k: how far it goes over to them).
  const look = (t, q, k = 0.5) => { const p = t.me; t.v.look = {x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k}; };
  const wall = (t, h, room, x) => { const X = h.H.rooms[room].X0 + x * T; t.v.look = {x: X - Math.max(-170, Math.min(170, (X - t.me.x) * 0.5)), y: h.H.rooms[room].Y0 - 26}; };
  // What the other of the two calls out meanwhile.
  const ban = (t, text, secs) => t.bark(other(lead(t)), text, secs);
  // The writing of a room is read aloud: the upper half (what one needs), or what the light has brought back.
  function* doc(t, h, id, low = false) { wall(t, h, id, CHU[id].x); yield* t.wait(0.5); if (low) yield* t.say(CHU[id].low || CHU[id].who, ...CHU[id].duoi); else if (CHU[id].tren.length) yield* t.say(CHU[id].who, ...CHU[id].tren); t.v.look = null; }
  // The cage of the lamp springs open, somebody goes there and lights it with their own hand; then the mist goes back, and one can read the rest.
  function* THAP(t, h, id, {room = id, at = null, goal = 'Thắp đèn lên', why = 'Thắp đèn lên thì cửa kế tiếp mở.', act = 'Thắp đèn', lit = 'denvach', quy = false} = {}) {
    const d = t.d, me = t.me, q = at || h.pt(room, LAMP[id], 0.75);
    if (h.set('nap_' + id)) { t.v.look = {x: (q.x + me.x) / 2, y: q.y + 20}; yield* t.wait(0.35); d.e.emit('napden', q, -1); yield* t.wait(0.8); t.v.look = null; }
    t.goal(goal); t.why(why); if (t.auto || me.bot) { yield* t.run(me, q.x, q.y + 8, 230); me.hop = null; }
    const by = (yield* t.use({id: 'den', x: q.x, y: q.y, r: 66, act, lit})).by || me; t.goal(''); let low = null; if (quy) { const w = by.tankId === 'red' ? 'anh' : 'ut', c = {x: (q.x - 20 - h.H.rooms[room].X0) / T, y: (q.y - h.H.rooms[room].Y0) / T}; by.hop = null; low = w; doll(t, h, w, room, c.x, c.y, 'quy', 0, {lua: 1}); yield* t.wait(0.5); } else t.grip(by, 'cao', {kind: '', x: q.x}); d.e.emit('batlua', by, -1); yield* t.wait(0.5); h.set('den_' + id); d.e.emit('thapden', {x: q.x, y: q.y - 60}, -1); yield* t.wait(1); if (low) wakeUp(t, h, low, NORTH); t.let(by); return by;
  }
  // Until test(). Whoever is stuck gets help, one piece after the other (a word of the other one's or something that happens), each after `every` quiet
  // seconds. mark(): a number that changes whenever there is progress; then the clock starts again. The last piece always brings it to an end.
  function* tries(t, test, help = [], {every = 17, mark = () => 0} = {}) {
    for (let quiet = 0, n = 0, was = mark(); !test(); quiet += t.dt) {
      const now = mark(); if (now !== was) { was = now; quiet = 0; }
      if (quiet > (n < help.length ? every : 1e9)) { quiet = 0; const q = help[n++]; if (typeof q === 'string') ban(t, q); else yield* q(); }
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
  // Who says and does what, in which order: the owner's own script (prototypes/hoi-tho-san/truyen/ham-nhap-mon.md). Change it there first.
  function* PHONG(t, h) {
    const d = t.d, me = t.me, q = h.pt('phong', 6.9, 4.95), table = h.pt('phong', 5, 3.4); h.apart = new Set(); h.put(me, q.x, q.y); aim(me, -Math.PI / 2);
    doll(t, h, 'ut', 'phong', ...SEAT.ut, 'ngoi', 0, {seat: 1}); h.set('donxin'); d.e.emit('mualon', me, -1); d.e.emit('noisoi', h.pt('phong', 9, 0.8), -1); yield* t.wait(1); yield* t.lids(0, 1.2); yield* t.wait(0.4);
    yield* t.say('ke', 'Phòng trọ, mười giờ đêm. Mưa tạt qua cửa sổ.'); t.closeUp({x: table.x - 34, y: table.y - 8}, 1.5); yield* t.wait(0.7); h.set('kyten'); d.e.emit('kyten', table, -1); yield* t.wait(1.7); t.backOff(); yield* t.wait(0.3);
    t.also(NHET(t, h)); h.set('ranh'); t.also(WALK(t, h));
  }
  // She puts the paper into her bag, where he will not look; then she waits for supper.
  function* NHET(t, h) {
    const U = wakeUp(t, h, 'ut', -Math.PI / 2), q = h.pt('phong', 2.55, 1.62), s = h.pt('phong', ...SEAT.ut); h.clear('donxin', 'kyten'); h.apart.add(U); yield* t.run(U, q.x + 40, q.y + 70, 200); yield* t.run(U, q.x, q.y, 200); aim(U, -Math.PI / 2);
    t.grip(U, 'cao', {kind: '', x: q.x + 9}); t.d.e.emit('giay', U, -1); yield* t.wait(0.7); h.set('doncap'); yield* t.wait(0.3); t.let(U); if (!U.bot) { h.apart.delete(U); return; }
    yield* t.run(U, q.x + 24, q.y + 90, 190); yield* t.run(U, s.x - 26, s.y + 6, 190); if (!h.has('dattm')) doll(t, h, 'ut', 'phong', ...SEAT.ut, 'ngoi', 0, {seat: 1});
  }
  // The very first card: how one walks; then how one takes something. Both go by themselves as soon as it has been done.
  function* WALK(t, h) {
    const P = real(t).length ? real(t) : [t.me], at = P.map(p => ({x: p.x, y: p.y})), far = P.map(() => 0); t.lesson('di', {n: 1});
    while (!h.has('bung') && far.some(f => f < 90)) { P.forEach((p, k) => { if (!h.apart.has(p)) far[k] += gap(p, at[k]); at[k] = {x: p.x, y: p.y}; }); yield; }
    t.learnt(); yield* t.wait(0.7); if (!h.has('bung')) { t.lesson('xem'); yield* t.until(() => h.has('bung')); } t.lesson();
  }
  // Both bowls at once, one in each hand.
  function* BUNG(t, h, by) { t.d.e.emit('nhacto', by, -1); h.set('bung'); h.bowl = by; t.v.acts.push({i: num(t, by), k: 'bung', to: '2', l: false}); }
  function* AN(t, h, by) {
    const d = t.d, table = h.pt('phong', 5, 3.5); h.own = true; if (h.bowl) t.let(h.bowl); h.set('dattm'); d.e.emit('datxuong', by, -1); t.goal(''); yield* t.wait(0.35); yield* t.until(() => h.dolls?.ut || !one(t, 'ut')?.bot, 6);
    for (const p of real(t)) { const w = p.tankId === 'red' ? 'anh' : 'ut', s = h.pt('phong', ...SEAT[w]); yield* t.run(p, s.x + (w === 'ut' ? -26 : 26), s.y + 6, 190); }
    for (const w of ['ut', 'anh']) if (!h.dolls?.[w]) { const p = one(t, w); if (p) p.hop = null; doll(t, h, w, 'phong', ...SEAT[w], 'ngoi', w === 'ut' ? 0 : Math.PI, {seat: 1}); }
    // The chilli goes over to his side: she does not take any. The same thing happens again at the inn.
    t.closeUp({x: table.x, y: table.y - 24}, 1.4); yield* t.wait(0.7); d.e.emit('dayot', table, -1); h.set('ot'); yield* t.wait(1.3);
    yield* talk(t, [['anh', 'Em xin nghỉ hai bữa hả?'], ['ut', 'Em tính về trước ngày giỗ. Anh mua vé chưa?'], ['anh', 'Mua rồi. Để trong túi áo anh.']]); yield* t.wait(0.4); t.backOff();
    // She gets up for the picture on the wall; he may look round the room until he calls her.
    const U = wakeUp(t, h, 'ut', -Math.PI / 2), A = wakeUp(t, h, 'anh', Math.PI / 2), a = h.pt('phong', ...SEAT.anh); h.put(A, a.x + 26, a.y + 14); h.set('ngam'); h.own = false;
    if (U.bot) { h.apart.add(U); t.also((function* () { const o = h.pt('phong', 3.5, 2.4), q = h.pt('phong', 4.25, 0.72); yield* t.run(U, o.x, o.y, 170); yield* t.run(U, q.x, q.y, 170); aim(U, -Math.PI / 2); t.pin(U, 600); })()); }
  }
  // At the picture; then dark, and somebody knocks. Both knocks come from below: only the second is heard for what it is.
  function* GOI(t, h) {
    const d = t.d, A = one(t, 'anh'), U = one(t, 'ut'), p = h.pt('phong', 4.4, 0.72), door = h.pt('phong', 3, 0), table = h.pt('phong', 5, 3.5), P = [A, U]; h.own = true; t.goal(''); for (const o of P) { h.apart.add(o); o.hop = null; }
    t.also(t.run(U, p.x - 10, p.y, 200)); yield* t.run(A, p.x + 30, p.y + 6, 200); aim(A, -Math.PI / 2); aim(U, -Math.PI / 2); t.pin(U, 90); t.pin(A, 90); t.closeUp({x: p.x + 8, y: p.y - 26}, 1.7); yield* t.wait(0.5);
    t.pic = 'anhnha'; yield* t.say('ke', 'Tấm ảnh cả nhà bên quầy bắn bong bóng. Dưới ảnh, má viết “Cả nhà mình, tối khai trương.”', 'Nét ngang chữ t trong chữ “tối” kéo dài tới tận chữ i.'); t.pic = ''; aim(A, Math.PI);
    yield* talk(t, [['anh', 'Út ơi, vô ăn. Mì nở hết bây giờ.'], ['ut', 'Anh kêu em lại đi.'], ['anh', 'Út ơi?']]); aim(U, 0); yield* t.wait(0.5); yield* t.say('ut', 'Kỳ ha. Em ráng nhớ giọng má kêu em vô ăn cơm. Cứ ra giọng anh.');
    t.emote('im', A, 1.7); yield* t.wait(1.7); h.set('cupdien'); d.e.emit('cupdien', table, -1); t.emote('giat', P, 1.2); yield* t.wait(1.7);
    d.e.emit('batlua', A, -1); h.set('lua'); t.backOff(); yield* t.wait(1.1);
    d.e.emit('gomot', door, -1, 'xa'); t.emote('hoi', U, 1.4); yield* t.wait(0.35); aim(U, Math.PI * 1.15); t.v.look = {x: door.x + 30, y: door.y + 60}; yield* t.wait(1.6);
    const knock = function* (soft) { h.set('gon'); d.e.emit('gomot', table, -1, soft ? 'yeu' : ''); yield* t.wait(1.1); h.clear('gon'); };
    t.v.look = null; t.closeUp({x: table.x, y: table.y - 14}, 1.75); yield* t.wait(0.5); t.emote('giat', P, 1.3); for (const o of P) aim(o, Math.PI / 2); yield* knock(); yield* t.wait(0.5);
    // They come to the table: she on its left, he on its right, both in front of it.
    const u = h.pt('phong', 4.3, 4.42), a = h.pt('phong', 5.85, 4.42), way = (o, x, q) => (function* () { const m = h.pt('phong', x, 2.4), n = h.pt('phong', x, 4.5); yield* t.run(o, m.x, m.y, 220); yield* t.run(o, n.x, n.y, 220); yield* t.run(o, q.x, q.y, 220); })();
    yield* t.say('tiengdat', 'Có ai trên đó không? Vợ tôi xỉu rồi. Làm ơn…'); t.also(way(U, 3.5, u)); yield* way(A, 6.55, a); yield* t.until(() => gap(U, u) < 5, 3); aim(U, 0); aim(A, Math.PI); t.pin(U, 60); t.pin(A, 60); t.closeUp({x: table.x, y: table.y + 26}, 1.7);
    yield* t.say('anh', 'Út, đừng thưa. Nhớ hồi ở quê ba dặn sao không?'); yield* t.wait(0.3);
    doll(t, h, 'ut', 'phong', 4.42, 4.42, 'quy', 0); yield* t.wait(1.2); yield* knock(true); yield* t.wait(0.4);
    const k = yield* t.ask('ke', 'Người kia gõ thêm một cái, yếu hẳn.', ['Lên tiếng hỏi', 'Ra hiệu im lặng']); t.bag.dap = k ? 2 : 1;   // who of the two has answered: the man down there knows the voice again (CUU)
    if (!k) {
      // He pulls her behind him, bends down, and asks.
      wakeUp(t, h, 'ut', 0); const o = h.pt('phong', 6.5, 4.62); h.apart.add(U); aim(A, Math.PI); t.grip(A, 'keo', U); yield* t.wait(0.4); d.e.emit('keotay', U, -1); yield* t.run(U, u.x + 26, o.y + 16, 250); t.let(A); yield* t.run(U, o.x, o.y, 250); aim(U, Math.PI); t.pin(U, 60); yield* t.wait(0.2);
      doll(t, h, 'anh', 'phong', 5.35, 4.42, 'quy', Math.PI); yield* t.wait(0.8); yield* t.say('anh', 'Chú ơi, chú có nghe con không?');
    } else {
      // A finger on his lips. Below, a man calls his wife; she looks up at her brother, and bends down again.
      t.grip(A, 'suyt', U); yield* t.wait(1.2); yield* t.say('ke', 'Dưới sàn, người đàn ông gọi vợ.'); const F = h.dolls.ut; F.act = 'dung'; t.emote('im', F, 1.6); yield* t.wait(1.5); F.act = 'quy'; yield* t.wait(0.7); yield* t.say('ut', 'Dạ, con nghe. Chú chờ chút!'); t.let(A); t.pin(A, 30);
    }
    h.set('suongsan'); d.e.emit('suongsan', table, -1); yield* t.wait(1.9); yield* ROI(t, h);
  }
  // The floor opens under both of them, whoever it was that answered.
  function* ROI(t, h) {
    const d = t.d, table = h.pt('phong', 5, 3.7), P = {ut: one(t, 'ut'), anh: one(t, 'anh')}; t.closeUp({x: table.x, y: table.y + 6}, 1.45);
    for (const w of ['ut', 'anh']) { const f = h.dolls?.[w], q = f || P[w], x = (q.x - h.H.rooms.phong.X0) / T, y = (q.y - h.H.rooms.phong.Y0) / T; if (f) { t.gone(f); delete h.dolls[w]; } doll(t, h, w, 'phong', x, y, 'dung', Math.PI / 2); }
    const D = h.dolls; t.v.acts = []; t.emote('giat', Object.values(D), 1.2); yield* t.wait(0.5); h.set('cuasan'); d.e.emit('cuasan', table, -1);
    // For one beat they hang in the air, and know it.
    for (const w in D) { D[w].act = 'roi'; D[w].wing = true; D[w].a = D[w].x < table.x ? 0 : Math.PI; } yield* t.wait(0.95); const at = Object.values(D).map(f => ({f, x: f.x, y: f.y})); d.e.emit('rotxuong', table, -1);
    for (let u = 0; u < 0.42; u += t.dt) { const k = Math.min(1, u / 0.42), e = k * k; for (const o of at) { o.f.x = o.x + (table.x - o.x) * e * 0.8; o.f.y = o.y + (table.y - o.y) * e + 26 * e; o.f.scale = 1 - 0.72 * e; o.f.fade = 1 - e * 0.75; } yield; }
    yield* t.lids(1, 0.12); t.backOff(); yield* t.wait(0.5); h.own = false; yield* GIENG(t, h);
  }

  // ==== 2 · Falling =======================================================================================
  // The first thing one does with the stick that matters: to reach the other one. Everybody who plays steers their own.
  function* GIENG(t, h) {
    const d = t.d, R = h.H.rooms.gieng; for (const w in h.dolls) t.gone(h.dolls[w]); h.dolls = {}; h.clear('cupdien', 'suongsan', 'gon', 'ngam', 'cuasan', 'lua'); h.set('dangroi');
    const F = {ut: doll(t, h, 'ut', 'gieng', 4, 3, 'roi', 0, {wing: true}), anh: doll(t, h, 'anh', 'gieng', 9, 5.2, 'roi', Math.PI, {wing: true, lua: 1})}, vel = {ut: {x: 0, y: 0}, anh: {x: 0, y: 0}}, who = p => p.tankId === 'red' ? 'anh' : 'ut', mine = real(t);
    d.e.emit('gioroi', t.me, -1); yield* t.lids(0, 0.35); t.bark('ut', 'Anh Hai!', 2.4); t.goal(mine.length > 1 ? 'Nắm lấy tay nhau' : 'Chụp lấy tay ' + NAME[other(lead(t))]); t.why(''); t.lesson('di', {n: 1});
    let held = 0;
    for (let u = 0; u < 13 && held < 3; u += t.dt) {
      for (const w of ['ut', 'anh']) {
        const f = F[w], v = vel[w], o = F[other(w)], p = mine.find(q => who(q) === w), g = Math.hypot(o.x - f.x, o.y - f.y) || 1; let k = p ? steer(t.keys?.[num(t, p)]) : {x: Math.sin(u * 1.7) * 0.25, y: Math.cos(u * 1.3) * 0.3}; const n = Math.hypot(k.x, k.y); if (n > 1) k = {x: k.x / n, y: k.y / n};
        // Whoever does nothing drifts there in the end; the machine comes to meet whoever plays.
        const pull = held ? 0 : (p ? u > 5 ? 0.9 : 0 : u > 1.6 ? 0.45 : 0) + (t.auto ? 0.8 : 0), ax = k.x + (o.x - f.x) / g * pull, ay = k.y + (o.y - f.y) / g * pull;
        v.x += (ax * 250 - v.x) * Math.min(1, t.dt * 3.2); v.y += (ay * 250 - v.y) * Math.min(1, t.dt * 3.2);
        if (held) { v.x += ((R.X0 + R.X1) / 2 - f.x) * t.dt * 2; v.y += (R.Y0 + (R.Y1 - R.Y0) * 0.42 - f.y) * t.dt * 5; }   // back to the middle, clear of the card with what they say
      }
      if (!held && Math.abs(F.ut.x - F.anh.x) > 12) { const l = F.ut.x < F.anh.x; F.ut.a = l ? 0 : Math.PI; F.anh.a = l ? Math.PI : 0; }   // an arm out to the other one, whichever side they drift to
      if (!held && Math.hypot(F.ut.x - F.anh.x, F.ut.y - F.anh.y) < 56) { held = 0.001; t.learnt(); d.e.emit('omnhau', F.ut, -1); const l = F.ut.x <= F.anh.x; F.ut.a = l ? 0 : Math.PI; F.anh.a = l ? Math.PI : 0; t.shush(); t.bark('anh', 'Anh đây! Nắm chặt vô!', 2.4); }
      if (held) { held += t.dt; const v = {x: (vel.ut.x + vel.anh.x) / 2, y: (vel.ut.y + vel.anh.y) / 2}, m = {x: (F.ut.x + F.anh.x) / 2, y: (F.ut.y + F.anh.y) / 2}, l = F.ut.x <= F.anh.x ? -1 : 1; vel.ut = {...v}; vel.anh = {...v}; F.ut.x += (m.x + l * 17 - F.ut.x) * 0.2; F.anh.x += (m.x - l * 17 - F.anh.x) * 0.2; F.ut.y += (m.y - F.ut.y) * 0.2; F.anh.y += (m.y - F.anh.y) * 0.2; if (Math.abs(F.ut.x - F.anh.x) < 37 && Math.abs(F.ut.x - F.anh.x) > 31 && Math.abs(F.ut.y - F.anh.y) < 2) F.ut.act = F.anh.act = 'roinam'; }   // drawn holding on only once the two hands really meet
      for (const w of ['ut', 'anh']) { const f = F[w]; f.x = Math.max(R.X0 + 90, Math.min(R.X1 - 90, f.x + vel[w].x * t.dt)); f.y = Math.max(R.Y0 + 90, Math.min(R.Y1 - 70, f.y + vel[w].y * t.dt)); }
      // The picture keeps both of them in it and comes closer as they do.
      { const g = Math.hypot(F.ut.x - F.anh.x, F.ut.y - F.anh.y); t.closeUp({x: (F.ut.x + F.anh.x) / 2, y: (F.ut.y + F.anh.y) / 2 + 14}, held ? 1.7 : 1 + 0.4 * Math.max(0, Math.min(1, (300 - g) / 220))); }
      yield;
    }
    t.lesson(); t.goal(''); yield* t.lids(1, 0.16); t.backOff(); d.e.emit('roirom', t.me, -1); yield* t.wait(1.5); yield* KHO(t, h);
  }

  // ==== 3 · The storeroom =================================================================================
  const LIE = {ut: [6.2, 6.75], anh: [6.82, 6.75]};
  // The old law of the place is cut into a slab; the last line is of a later hand, in charcoal.
  const LUAT = ['Qua chín gian là tới Trạm Đèn. Xong việc trong gian, nắp đèn sẽ mở.', 'Thắp đèn lên thì cửa kế tiếp mở. Quái chỉ tới được mép vòng sáng.'], THEM = 'Vô hai người thì ráng ra đủ hai.', KE = 'Đồ của người đi trước. Cần gì cứ lấy.';
  function* BIA(t) { yield* t.say('bia', ...LUAT); yield* t.say('vach', THEM); }
  function* KHO(t, h) {
    const d = t.d; for (const w in h.dolls || {}) t.gone(h.dolls[w]); h.dolls = {}; h.apart = new Set(); h.clear('dangroi', 'den_kho', 'nap_kho', 'mokho', 'khe', 'lua'); h.gather('kho', 6.5, 6.4); for (const w of ['ut', 'anh']) doll(t, h, w, 'kho', ...LIE[w], 'guc', w === 'ut' ? 0 : Math.PI); h.set('trongkho', 'toi');
    const q = h.pt('kho', 6.5, 6.75); t.closeUp({x: q.x, y: q.y}, 1.5); yield* t.wait(0.5); yield* t.wake(0.8); yield* t.wait(0.5); yield* t.say('ke', 'Hai anh em rơi xuống đống rơm.');
    // He sits up with the lighter; she gets to her feet; and his hand is still round her wrist.
    const A = wakeUp(t, h, 'anh', Math.PI); t.pin(A, 60); d.e.emit('batlua', A, -1); h.set('lua'); yield* t.wait(0.9); const U = wakeUp(t, h, 'ut', 0); h.put(U, A.x - 35, A.y + 1); t.pin(U, 60); aim(U, 0); t.grip(A, 'nam', U); t.closeUp({x: A.x - 18, y: A.y - 14}, 1.9); yield* t.wait(1.2);
    yield* t.say('ut', 'Anh Hai, đau. Buông tay em ra coi.'); t.let(A); t.pin(A, 60); yield* t.wait(0.6); aim(A, Math.PI / 2); t.backOff(); t.emote('hoi', [A, U], 1.2); yield* t.wait(0.7); t.let(U); t.let(A); h.apart = new Set(); t.lesson('xem');
    yield* THAP(t, h, 'kho', {goal: 'Tìm và thắp đèn kho', why: ''}); t.lesson(); h.clear('lua');
    // The torches of the room catch from it, one after the other: the slab, and the way in.
    const m = mouth(h, 'kho'), P = [A, U]; for (const p of P) { h.apart.add(p); t.pin(p, 60); } t.v.look = {x: m.x, y: m.y + 60}; for (let k = 1; k <= 4; k++) { h.set('duoc' + k); d.e.emit('chamduoc', {x: m.x + [-186, 218, -314, 346][k - 1], y: m.y}, -1); yield* t.wait(0.42); } h.clear('toi'); yield* t.wait(1);
    wall(t, h, 'kho', 8.3); yield* t.wait(0.4); yield* BIA(t); t.v.look = null; yield* t.wait(0.3);
    // A knock behind the stone door. She goes one step towards it; he holds the light to what creeps through the gap.
    { const a = h.pt('kho', 5.85, 1.9), u = h.pt('kho', 6.95, 1.95); t.also(t.run(U, u.x, u.y, 230)); yield* t.run(A, a.x, a.y, 230); yield* t.until(() => gap(U, u) < 5, 3); for (const p of P) { aim(p, -Math.PI / 2); t.pin(p, 90); } }
    t.closeUp({x: m.x, y: m.y + 66}, 1.35); h.set('khe'); yield* t.wait(0.4); for (let k = 0; k < 2; k++) { d.e.emit('goxa', m, -1); yield* t.wait(0.7); } yield* t.run(U, U.x - 8, U.y - 34, 90); aim(U, -Math.PI / 2); t.pin(U, 90); yield* t.wait(0.2); h.set('lua'); d.e.emit('batlua', A, -1); t.grip(A, 'cao', {kind: '', x: m.x}); yield* t.wait(1);
    const k = yield* t.ask('ke', 'Nam đưa bật lửa lên, soi phần sương đang luồn qua khe.', ['Tìm người gọi', 'Tìm đường về', 'Coi chừng tiếng gọi']);
    if (k === 0) { yield* t.say('anh', 'Còn nghe chú đó gõ không?'); d.e.emit('goxa', m, -1); t.grip(U, 'cao', {kind: '', x: m.x}); yield* t.wait(0.5); yield* t.say('ut', 'Đằng này nè anh.'); }
    else if (k === 1) yield* t.say('anh', 'Tìm đường ra trước. Gặp cô chú thì dẫn theo.');
    else { yield* t.say('anh', 'Lát nghe gõ nữa, để anh coi trước. Em đứng sau anh.'); const o = h.pt('kho', 6.1, 2.75); yield* t.run(U, o.x, o.y, 170); aim(U, -Math.PI / 2); yield* t.wait(0.3); }
    t.let(A); t.let(U); h.clear('lua', 'khe'); h.set('mokho'); d.e.emit('mocuada', m, -1); for (const p of P) t.pin(p, 30); yield* t.wait(1.4); t.backOff(); wall(t, h, 'kho', 11); yield* t.wait(0.5); yield* t.say('the', KE); t.v.look = null; h.set('chon'); h.apart = new Set(); t.let(A); t.let(U); t.also(CHI(t, h));
  }
  // What happens when one takes one of them up; nothing is said about who had it.
  const MON = {lao: ['Lao vướng tường.', 'keng'], khien: ['Khiên quá nặng.', 'uych'], kiem: ['Hai lưỡi kiếm va vào nhau.', 'xoet'], roi: ['Kéo dây mãi, con rối vẫn nằm im.', 'cach'], vong: ['Vòng đao xoay một vòng rồi rơi xuống.', 'vuvu'], drone: ['Chiếc máy bay nhỏ kêu tít rồi tự đáp.', 'tittit']};
  function* THU(t, h, by, first) {
    const d = t.d, m = h.H.rooms.kho.things.filter(q => q.m && 'vk_' + q.m === q.id).sort((a, b) => gap({x: a.sx, y: a.sy}, by) - gap({x: b.sx, y: b.sy}, by))[0].m, [text, tone] = MON[m];
    t.grip(by, 'vk_' + m); d.e.emit('nhacvk', by, -1, m); yield* t.wait(0.5); d.e.emit('thuvk', by, -1, tone); if (m === 'khien') t.emote('im', by, 1.2); else if (m === 'vong') t.emote('giat', by, 1); t.pop(by, text); yield* t.wait(m === 'drone' ? 2.2 : 1.9); d.e.emit('datxuong', by, -1); t.let(by); if (first) h.tried = (h.tried || 0) + 1;
  }
  // After three of them, or a while, she has found something at the bottom of the heap, and wipes the dust off.
  function* CHI(t, h) {
    for (let u = 0; u < 36 && (h.tried || 0) < 3; u += h.busy ? 0 : t.dt) { if (h.has('cosung')) return; yield; } yield* t.wait(0.6); if (h.has('cosung')) return;
    const b = one(t, 'ut'); if (b?.bot) { h.apart.add(b); const q = h.pt('kho', 7.05, 5.55); while (h.busy) yield; yield* t.run(b, q.x, q.y, 200); aim(b, -Math.PI / 2); t.pin(b, 600); }
    if (h.has('cosung') || h.own) return; h.set('thaysung'); for (let u = 0; !h.has('cosung') && !h.own; u += h.busy ? 0 : t.dt) { if (u > 0 && b?.bot && Math.floor(u / 2.6) !== Math.floor((u - t.dt) / 2.6)) { t.grip(b, 'cao', {kind: '', x: b.x - 20}); t.d.e.emit('phuibui', h.pt('kho', 6.5, 4.9), -1); yield* t.wait(0.6); if (h.own) return; t.let(b); t.pin(b, 600); if (u < 3) t.emote('hoi', b, 1.6); } yield; }
  }
  // The two guns, and what the hands do with them. Two pale shapes roll out from under the heap first: whoever held these before did it every seven nights.
  function* SUNG(t, h, by) {
    const d = t.d, A = one(t, 'anh') || by, U = one(t, 'ut') || by, a = h.pt('kho', 6, 5.5), u = h.pt('kho', 7, 5.5), heap = h.pt('kho', 6.5, 4.6), P = [A, U].filter((p, k, l) => l.indexOf(p) === k); h.own = true; t.goal(''); for (const p of P) { t.let(p); h.apart.add(p); }
    t.also(t.run(U, u.x, u.y, 210)); yield* t.run(A, a.x, a.y, 210); yield* t.until(() => gap(U, u) < 4, 3); for (const p of P) { aim(p, -Math.PI / 2); t.pin(p, 60); } t.closeUp({x: heap.x, y: heap.y + 30}, 1.6); yield* t.wait(0.3); t.grip(U, 'cao', {kind: '', x: heap.x}); d.e.emit('phuibui', {x: heap.x, y: heap.y + 18}, -1); yield* t.wait(0.8); t.let(U); t.pin(U, 60);
    yield* talk(t, [['ut', 'Ủa, cái hình ba hay khắc nè. Anh coi.'], ['anh', 'Ừ, giống thiệt. Em lấy cây xanh đi.'], ['the', 'Cần thì lấy cả hai cây. Đừng tách ra.', 'Súng nhớ tay người cầm trước. Mới cầm, coi chừng té.']]);
    for (const p of P) t.grip(p, 'keo', {kind: '', x: heap.x}); d.e.emit('keotu', heap, -1); h.set('lac'); yield* t.wait(0.75); d.e.emit('keotu', heap, -1); yield* t.wait(0.55); for (const p of P) t.let(p); h.set('cosung'); for (const p of P) { full(p); t.pin(p, 60); aim(p, -Math.PI / 2); } d.e.emit('nhatdo', by, -1, 'sung'); yield* t.wait(0.7); t.emote('giat', P, 1); d.e.emit('dongdo', heap, -1); yield* t.wait(0.65);
    // The heap comes down on them, and stops in mid-air: there is one key to press.
    h.set('biet', 'sap'); t.closeUp({x: heap.x, y: heap.y + 44}, 1.35); const was = new Set(), keys = () => { for (const p of P) if (!p.bot && t.keys?.[num(t, p)]?.skill) was.add(p); return real(t).length > 0 && real(t).every(p => was.has(p)); };
    d.e.emit('dungim', heap, -1); h.set('hinhbong'); t.lesson('lan', {big: true}); yield* t.still(keys, 9); t.lesson(); t.free();
    for (const p of P) rollTo(t, p, Math.PI / 2 + (p === A ? 0.42 : -0.42)); h.clear('sap', 'lac', 'hinhbong'); h.set('dosap'); d.e.emit('dosap', heap, -1); t.backOff(); yield* t.wait(0.62); for (const p of P) { t.pin(p, 40); aim(p, -Math.PI / 2); } t.emote('giat', P, 1.4); yield* t.wait(1.1);
    // He looks down at his own knees.
    t.closeUp({x: (A.x + U.x) / 2, y: A.y - 8}, 1.8); aim(A, Math.PI / 2); t.grip(A, 'ngo'); t.emote('hoi', A, 1.6); yield* t.wait(1.5); yield* t.say('anh', 'Sao tự nhiên anh lăn vậy ta?'); aim(U, U.x < A.x ? 0 : Math.PI); yield* t.say('ut', 'Em tưởng anh vấp.'); yield* t.wait(0.4); t.backOff();
    h.set('xongkho'); for (const p of P) { t.let(p); h.apart.delete(p); } h.own = false;
  }
  function* XUONG(t, h, by) { t.d.e.emit('buocxa', by, -1); yield* t.lids(1, 0.6); h.set('het'); yield* t.wait(0.3); yield* t.turn(1); }

  const land = id => { Places.MAKE[id] = () => Explore.board(id, id); Land.LANDS[id] = {name: 'Hầm Nhập Môn', theme: id, trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true}; }; land('nhatro'); land('nhapmon');
  S.nhapmon1 = function* (t, d) {
    begin(t); const h = new Explore.House(t, d, 'nhatro'); d.s.dg.flags = 3; h.apart = new Set();
    // Whoever comes back finds themselves where it matters: with the guns in the hand, at the heap, or at supper once more.
    if (h.has('xongkho')) { h.gather('kho', 6.5, 5.9); yield* t.wait(0.5); yield* t.lids(0, 0.9); }
    else if (h.has('trongkho')) { h.clear('cosung', 'biet', 'lac', 'sap', 'dosap', 'toi', 'dangroi', 'u_sung', 'hinhbong', 'lua', 'khe', 'thaysung'); h.set('chon', 'den_kho', 'nap_kho', 'mokho', 'duoc1', 'duoc2', 'duoc3', 'duoc4'); h.gather('kho', 6.5, 6.4); yield* t.wait(0.5); yield* t.lids(0, 0.9); yield* t.say('the', KE); t.also(CHI(t, h)); }
    else { h.f.clear(); h.write(); h.gather('phong', 2.9, 3.1); h.busy++; yield* PHONG(t, h); h.busy--; }
    yield* h.run();
  };

  // ==== 4 · The nine rooms ================================================================================
  // One room, one thing: what is written there, the task, the lamp, what the light brings back, the door. Everybody is brought in and the way back
  // shuts; after a fall the same task begins again (n: how often it has been tried). SAU: what the two say to each other once the lamp burns.
  const NGA = ['Quái chỉ tới được mép vòng sáng. Mình nghỉ chút đã.', 'Thở chút đi, rồi mình vô lại.', 'Từ từ thôi. Vô hai người thì ra đủ hai.'];
  function* GIAN(t, h, id, run) {
    const d = t.d, R = h.H.rooms[id], x = id === 'ten' ? 1.6 : IN[id], late = d.heroes.filter(p => h.room(p) !== id); let n = h.has('vao_' + id) ? 1 : 0;
    h.up(); if (late.length) h.gather(id, x, R.h - 1.6, late); h.apart = new Set(); h.clear('nap_' + id, 'den_' + id); if (id === 'cuu') h.set('nap_cuu'); h.set('vao_' + id); d.s.dg.flags = 3; h.fell = false; h.own = true; t.goal(''); t.shush();
    h.nest = {room: id, x, y: R.h - 1.8, say: function* () { yield* t.say('ut', NGA[Math.min(2, (t.bag.bed = (t.bag.bed || 0) + 1) - 1)]); }}; d.camp = {...h.pt(id, x, R.h - 1.8)};
    for (; !(yield* run(t, h, n)); n++) { h.fell = false; d.s.dg.flags = 3; }
    t.lesson(); t.goal(''); t.v.look = null; for (const p of d.heroes) if (p.hop) t.let(p); h.apart = new Set(); h.up();
    if (id !== 'san') { if (!h.has('den_' + id)) yield* THAP(t, h, id); yield* SAU[id](t, h); }
    if (h.set('xong_' + id)) d.e.emit('mocuada', mouth(h, id), -1); for (const p of d.heroes) t.let(p); t.backOff(); h.apart = new Set(); h.own = false;
  }
  // The party went down outside a proper fight (explore.js: fight): once more from the start of the task.
  function* fallen(t, h) { h.lock = ''; yield* h.bed('nga'); return false; }
  // The two of them for a scene: he stands at a, she at u (cells of the room); both are led until the scene is over.
  function* PAIR(t, h, room, a, u, pace = 210) {
    const A = one(t, 'anh'), U = one(t, 'ut'), p = h.pt(room, ...a), q = h.pt(room, ...u); for (const o of [A, U]) { h.apart.add(o); o.hop = null; }
    t.also(t.run(U, q.x, q.y, pace)); yield* t.run(A, p.x, p.y, pace); yield* t.until(() => gap(U, q) < 5, 3); for (const o of [A, U]) t.pin(o, 90); return [A, U];
  }
  const NORTH = -Math.PI / 2;
  // What the light brings back, and what the two make of it. Nobody says whose hands these are.
  const SAU = {
    // The line their father used to say, with three words more. She looks at the wall, then at him; he loads, and looks at the targets.
    *bong(t, h) { yield* doc(t, h, 'bong', true); const [A, U] = yield* PAIR(t, h, 'bong', [6, 2.4], [5, 2]); t.closeUp({x: (A.x + U.x) / 2, y: A.y - 20}, 1.7); aim(U, NORTH); aim(A, 0); yield* t.wait(1); aim(U, 0); t.emote('im', U, 1.5); yield* t.wait(0.5); if (A.mag) { A.ammo = Math.min(A.ammo, A.mag - 1); A.reload = 0; t.e.startReload(A, num(t, A)); } yield* t.wait(1.6); },
    *chuong(t, h) {
      yield* doc(t, h, 'chuong', true); const [A, U] = yield* PAIR(t, h, 'chuong', [7.35, 1.9], [6.6, 1.95]); t.d.e.emit('goxa', mouth(h, 'chuong'), -1); for (const p of [A, U]) aim(p, NORTH); yield* t.wait(1); t.closeUp({x: A.x - 20, y: A.y - 20}, 1.7);
      // A hand on her shoulder; then a sign: behind me.
      aim(A, Math.PI); t.grip(A, 'vai', U); yield* t.wait(1.1); t.let(A); aim(A, NORTH); t.pin(A, 30); yield* t.run(U, A.x - 6, A.y + 34, 120); aim(U, NORTH); yield* t.wait(0.6);
    },
    // Two places on the floor before the arrows, worn smooth by hands.
    *ten(t, h) {
      const [A, U] = yield* PAIR(t, h, 'ten', [10.3, 3.9], [10.3, 2.6]), q = h.pt('ten', 11.1, 3.2); t.closeUp({x: q.x - 16, y: q.y}, 1.6); aim(A, 0); aim(U, 0); yield* t.wait(1.5); yield* doc(t, h, 'ten', true); t.closeUp({x: A.x, y: q.y}, 1.7); aim(U, Math.PI / 2);
      yield* t.say('ut', 'Hai cái bóng hồi nãy cũng lăn y vậy.'); aim(A, Math.PI / 2); t.grip(A, 'ngam'); t.closeUp({x: A.x, y: A.y - 14}, 2.1); t.emote('im', A, 1.6); yield* t.wait(2.2);
    },
    // The door goes up; something puts a leg in, and takes it back at the edge of the light. Then he calls out himself.
    *quai(t, h) {
      const m = mouth(h, 'quai'); yield* t.wait(0.2); const [A, U] = yield* PAIR(t, h, 'quai', [8, 2.7], [6, 2.7]); for (const p of [A, U]) aim(p, NORTH); t.closeUp({x: m.x, y: m.y + 60}, 1.5); h.set('xong_quai'); t.d.e.emit('mocuada', m, -1); yield* t.wait(1.4); h.set('thochan'); t.d.e.emit('lepbep', m, -1); yield* t.wait(0.7); t.emote('giat', [A, U], 1.2); yield* t.wait(1.4); h.clear('thochan'); yield* t.wait(0.4);
      yield* doc(t, h, 'quai', true); yield* t.say('tienggo', 'Còn ai ở đó không? Tay bả lạnh hết rồi.'); aim(U, 0); t.emote('im', U, 1.3); yield* t.wait(0.9); const q = h.pt('quai', 7, 0.95); yield* t.run(A, q.x, q.y, 200); aim(A, NORTH); t.pin(A, 60); t.closeUp({x: m.x, y: m.y + 40}, 1.5);
      yield* t.say('anh', 'Con nghe! Chú gõ thêm cái nữa đi!'); yield* t.wait(0.9); t.d.e.emit('goxa', m, -1); yield* t.wait(1.7);
    },
    // The wooden man still stands. The red on his neck comes off on the fingers.
    *vach(t, h) {
      yield* doc(t, h, 'vach', true); const [A, U] = yield* PAIR(t, h, 'vach', [7.62, 4.02], [6.3, 4.02]), c = h.pt('vach', 7, 3.7); aim(A, Math.PI); aim(U, 0); t.closeUp({x: c.x, y: c.y - 26}, 2); yield* t.wait(0.5);
      yield* t.say('ut', 'Anh coi lớp sơn nè. Cái quầy nhà mình cũng đỏ vầy.'); t.grip(A, 'son', {kind: '', x: c.x}); yield* t.wait(0.5); t.d.e.emit('caoson', {x: c.x, y: c.y - 22}, -1); h.set('caoson'); yield* t.wait(1.1); aim(A, Math.PI / 2); t.grip(A, 'ngam'); t.v.acts[t.v.acts.length - 1].to = 'son'; yield* t.wait(1.7); t.d.e.emit('phuitay', A, -1); t.let(A); t.pin(A, 30); yield* t.wait(0.8);
    },
    // The bar of the t that runs as far as the i, as under the picture at home. He goes on; and comes back.
    *thung(t, h) {
      t.pic = 'chutoi'; yield* doc(t, h, 'thung', true); t.pic = ''; const x = CHU.thung.x, [A, U] = yield* PAIR(t, h, 'thung', [x + 0.75, 0.95], [x - 0.45, 0.95]); for (const p of [A, U]) aim(p, NORTH); t.closeUp({x: U.x + 26, y: U.y - 26}, 1.7); yield* t.wait(0.4);
      yield* t.say('ut', 'Anh coi chữ “tối” nè. Má cũng gạch một đường tới tận chữ i.'); aim(A, Math.PI); yield* t.say('anh', 'Ừ, giống. Đi thôi em.'); const q = h.pt('thung', x + 2.1, 1.5); yield* t.run(A, q.x, q.y, 130); aim(A, 0); t.pin(A, 60); aim(U, 0); yield* t.say('ut', 'Anh có nhìn đâu.'); t.emote('im', A, 1.4); yield* t.wait(1.5);
      const b = h.pt('thung', x + 0.25, 0.85); yield* t.run(A, b.x, b.y, 130); aim(A, NORTH); t.pin(A, 60); t.closeUp({x: b.x - 8, y: b.y - 34}, 2.1); yield* t.wait(0.3); t.grip(A, 'lan', {kind: '', x: b.x - 20}); t.d.e.emit('giay', A, -1); yield* t.wait(2); t.let(A); t.pin(A, 60); yield* t.wait(0.6);
      t.d.e.emit('gomot', {x: b.x + 60, y: b.y - 40}, -1, 'vach'); t.emote('giat', [A, U], 1.3); yield* t.wait(1.6);
    },
    *cuu() {}, *thi() {}
  };

  // ---- What one practises on. toy: no kill, no coins (dungeon.js: fell).
  Object.assign(MOBS, {
    bongbong: {name: 'Bia Gỗ', hp: 1, r: 17, speed: 0, touch: 0, gold: 0, cost: 0.1, mass: 0, fly: true, toy: true},
    mocnhan: {name: 'Mộc Nhân', hp: 190, r: 25, speed: 0, touch: 0, gold: 0, cost: 1, mass: 0, toy: true},
    thachmon: {name: 'Thạch Môn', title: 'Cửa Đá Canh Cuối Hầm', hp: 1000, r: 38, speed: 74, touch: 6, gold: 30, mass: 0, big: 2}
  });
  for (const k of ['bongbong', 'mocnhan', 'thachmon']) if (!Dungeon.KINDS.includes(k)) Dungeon.KINDS.push(k);
  Object.assign(Mob.prototype, {
    // It goes where `flow` says (a function of its age): let down on a rope, then swinging.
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
    // The last door. Its lamp is almost out, so it takes everybody for a beast. It never speaks: in the first half the other of the two calls out what is coming.
    *thachmon() {
      const p = this.p, d = this.d, say = text => { if (this.stage < 2 && d.t) ban(d.t, text, 1.1); }; yield* this.intro(1.6);
      for (;;) {
        const far = this.far(), late = this.stage > 1, first = this.dash1, move = first ? 'lao' : this.choose({dong: far < 230 ? 3 : 1, mo: far < 360 ? 3 : 1, da: 2, lao: 2.2, phan: late ? 2.4 : 0}); this.dash1 = false; p.guise = 1 + ['dong', 'mo', 'da', 'lao', 'phan'].indexOf(move);
        if (move === 'dong') {   // both leaves slam, and the floor shakes round it
          yield* this.approach(120, {max: 2.2, los: false}); say('Né qua bên!'); const t = late ? 0.78 : 0.95, m = this.mark({k: 'circle', x: p.x, y: p.y, r: 134, d: t}); yield* this.pose(ACT.wind, t, () => { m.x = p.x; m.y = p.y; });
          d.circle(this, p.x, p.y, 134, 13, 90); d.e.emit('dongcuada', p, this.slot); if (late) this.ring(8, 150, 6, 'manh', {rad: 6, life: 1.6}); yield* this.pose(ACT.strike, 0.32);
        } else if (move === 'mo') {   // a gust out of the dark behind it; while it stands open one can shoot right in
          say('Né qua bên!'); const a = this.toward(), t = late ? 0.75 : 0.9; this.mark({k: 'cone', x: p.x, y: p.y, a, r: 340, w: 0.6, d: t}); yield* this.pose(ACT.wind, t, () => this.face(a, 9));
          for (const q of d.cone(this, p.x, p.y, a, 340, 0.6, 7, 0)) d.push(q, a, 150); d.e.emit('mocuada', p, this.slot); this.mouth = true; this.fed = false; p.act = ACT.strike; this.onOpen?.(); yield* this.pose(ACT.strike, 1.5); this.mouth = false;
        } else if (move === 'da') {   // rings of broken stone
          say('Coi chừng đá!'); yield* this.pose(ACT.wind, 0.7, () => this.face(this.toward(), 5)); const from = Math.random() * 6; for (let k = 0; k < (late ? 3 : 2); k++) { this.ring(10, 140, 6, 'manh', {rad: 6, life: 2.4}, from + k * 0.314); yield* this.pose(ACT.strike, 0.5); }
        } else if (move === 'lao') {   // straight across the room, into the wall
          say('Nó lao tới kìa!'); const a = yield* this.aim(late ? 0.8 : 1, 760, this.r, {wall: true}), wall = yield* this.dash(a, 470, 820, 13, {knock: 80}); if (wall) { d.e.emit('dap', p, this.slot); yield* this.stun(1.7); }
        } else { say('Coi chừng đá!'); for (let k = 0; k < 3; k++) { yield* this.pose(ACT.wind, 0.34, () => this.face(this.toward(), 8)); this.shot(this.toward(), 300, 7, 'manh', {rad: 6, life: 2.6}); d.e.emit('nem', p, this.slot); yield* this.pose(ACT.strike, 0.14); } }
        p.guise = 0; yield* this.rest(late ? 0.65 : 0.9);
      }
    },
    *thachmonStage() { this.p.guise = 0; const d = this.d; d.t?.shush(); d.e.emit('dongcuada', this.p, this.slot); yield* this.pose(ACT.stun, 0.8); }
  });

  // ---- 1. Wooden discs on ropes, painted like balloons: what they have shot at since they were little. Five hang still, then five swing.
  function blow(t, h, room, paths) {
    const d = t.d, R = h.H.rooms[room], alone = !real(t).length || t.auto; d.e.emit('habia', mouth(h, room), -1);
    return paths.map((flow, k) => { const q = flow(0), m = d.spawn('bongbong', q.x, R.Y0 + 26); if (m) { m.flow = flow; m.deaf = !alone; m.hot = alone; m.p.guise = k % 5; } return m; }).filter(Boolean);   // deaf: the machine's hero leaves them to whoever plays
  }
  function* BONG(t, h, n) {
    const d = t.d, at = (x, y) => h.pt('bong', x, y), P = real(t).length ? real(t) : d.heroes, b = sib(t);
    if (!n) { yield* t.wait(0.4); yield* doc(t, h, 'bong'); }
    { const q = h.pt('bong', 11.2, 0.75), me = t.me; t.goal('Kéo dây hạ bia'); t.why('Sợi dây ở bên phải.'); if (t.auto || me.bot) { yield* t.run(me, q.x, q.y + 8, 230); me.hop = null; } const by = (yield* t.use({id: 'day', x: q.x, y: q.y, r: 62, act: 'Kéo sợi dây', lit: 'daykeo'})).by || me; t.goal(''); t.grip(by, 'cao', {kind: '', x: q.x}); d.e.emit('keoday', q, -1); yield* t.wait(0.7); t.let(by); }
    const count = L => L.filter(m => !m.gone).length, shoot = (L, ...first) => { let left = L.length; return tries(t, () => { const k = count(L); if (k < left) { t.learnt(left - k); left = k; } return !k; }, [...first,
      function* () { const m = L.find(q => !q.gone); if (!b?.bot || !m) return; ban(t, 'Để em bắn thử một tấm cho anh coi.'); yield* t.wait(0.6); for (let k = 0; k < 3 && !m.gone; k++) { yield* shootAt(t, b, angle(b, m.p)); yield* t.wait(0.9); } },
      function* () { for (const m of L) if (!m.gone) { d.e.emit('noibong', m.p, -1); d.remove(m); yield* t.wait(0.16); } }], {mark: () => count(L)}); };
    const five = function* (paths, goal, why) { t.v.look = {...at(7, 2.6)}; yield* t.wait(0.3); const L = blow(t, h, 'bong', paths); yield* t.wait(1.2); t.v.look = null; t.goal(goal); t.why(why); t.lesson('ban', {n: 5}); return L; };   // one sees them come down
    { const L = yield* five([[3, 3.3], [5, 2.6], [7, 3.5], [9, 2.6], [11, 3.3]].map(([x, y]) => { const q = at(x, y); return u => ({x: q.x, y: q.y + Math.sin(u * 2 + x) * 5}); }), 'Bắn trúng mười tấm để mở nắp đèn', 'Năm tấm đầu đứng yên.'); yield* shoot(L, 'Lại gần chút nữa đi anh.'); }
    t.lesson(); yield* t.wait(0.5);
    if (P.some(p => p.mag && p.ammo < p.mag && !(p.reload > 0))) { t.goal('Nạp đạn'); t.why('Hết đạn thì súng tự nạp. Muốn nạp sớm thì bấm nạp.'); t.lesson('nap', {n: 1}); yield* tries(t, () => P.some(p => p.reload > 0) || P.every(p => p.ammo >= (p.mag || 0)), [function* () { for (const p of P) t.e.startReload(p, num(t, p)); }], {every: 9}); t.learnt(); yield* t.wait(0.9); }
    // Before the last shot he says something under his breath.
    const last = yield* five([0, 1, 2, 3, 4].map(k => { const q = at(3 + k * 2, 3 + (k % 2) * 1.2); return u => ({x: q.x + Math.sin(u * 0.62 + k * 1.3) * 120, y: q.y + Math.sin(u * 1.1 + k * 2) * 46}); }), 'Bắn trúng mười tấm để mở nắp đèn', 'Năm tấm sau di chuyển.'); let mum = false; t.also((function* () { while (!mum && !h.has('nap_bong')) { if (last.filter(m => !m.gone).length === 1) { mum = true; t.bark('anh', 'Thở ra rồi hãy bắn.', 2.6); } yield; } })());
    yield* shoot(last, 'Nhắm trước mặt nó một chút đi anh.');
    t.lesson(); yield* t.wait(0.4); return true;
  }

  // ---- 2. What only these two guns do: a shot comes back off a wall. By the first bell somebody has marked where to stand and where to aim; by the second one the mist hides it.
  function* CHUONG(t, h, n) {
    const d = t.d, B = BELL.map(q => h.pt('chuong', q.x, q.y)), foot = [h.pt('chuong', 5.75, 4.12), h.pt('chuong', 8.25, 4.12)], b = d.heroes.find(p => p.bot), rung = k => h.has('reng' + k); h.clear('reng0', 'reng1', 'phan1');
    // A bell rings when a shot reaches it; there is no straight way there.
    t.also((function* () { while (!h.has('xong_chuong')) { for (const o of t.s.bullets) if (!o.foe && o.owner >= 0 && o.owner < d.heroes.length) B.forEach((q, k) => { if (!rung(k) && Math.hypot(o.x - q.x, o.y - q.y) < 40) { h.set('reng' + k); d.e.emit('reng', q, -1); t.learnt(); } }); yield; } })());
    const show = k => function* () { if (!b) return; h.apart.add(b); const f = foot[k], s = b === t.me ? 0 : k ? -26 : 26; yield* t.run(b, f.x + s, f.y + (s ? 10 : 0), 220); for (let i = 0; i < 5 && !rung(k); i++) { const a = (242 + [0, 3, -3, 5, -5][i]) * Math.PI / 180; yield* shootAt(t, b, k ? Math.PI - a : a); yield* t.until(() => rung(k), 1.6); full(b); } b.hop = null; h.apart.delete(b); };
    const ring = k => function* () { if (rung(k)) return; d.e.emit('dap', B[k], -1); h.set('reng' + k); d.e.emit('reng', B[k], -1); yield; };
    if (!n) { yield* t.wait(0.4); yield* doc(t, h, 'chuong'); look(t, B[0], 0.7); yield* t.wait(0.9); t.v.look = null; }
    t.goal('Rung hai chuông để mở nắp đèn'); t.why('Đạn nảy khi chạm tường.'); t.lesson('nay', {n: 1}); if (t.auto || t.me.bot) yield* show(0)();
    yield* tries(t, () => rung(0) || rung(1), ['Anh đứng vào dấu chân, rồi bắn vào dấu X đó.', show(0), ring(0)], {every: 20}); yield* t.wait(1.2); const k = rung(0) ? 1 : 0;
    if (!rung(k)) {
      look(t, B[k], 0.7); yield* t.wait(0.6); t.v.look = null; t.goal('Rung cái chuông còn lại'); t.why('Tự tìm góc bắn.'); t.lesson('nay2', {n: 1}); if (t.auto || t.me.bot) yield* show(k)();
      yield* tries(t, () => rung(k), ['Bên này lật ngược lại với bên kia đó anh.', function* () { if (!h.set('phan1')) return; d.e.emit('suongtan', B[1], -1); yield; }, show(k), ring(k)], {every: 20});
    }
    t.lesson(); yield* t.wait(1.1); return true;
  }

  // ---- 3. Arrows out of the wall, without a pause, against the beasts: nobody walks through, whoever rolls does.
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
    if (!n) { yield* t.wait(0.4); yield* doc(t, h, 'ten'); }
    t.goal('Lăn qua ba màn tên'); t.why('Đi bộ qua sẽ bị chặn.'); t.lesson('lanqua', {n: 3}); for (const p of d.heroes) if (p.bot) t.also(cross(p, R.Y0 + (p === b ? 4.4 : 3.3) * T, t.auto || !real(t).length));
    const help = ['Đứng sát vô rồi hãy lăn anh.', function* () { if (!b?.bot) return; ahead = least() + 1; ban(t, 'Để em lăn trước.'); }, function* () { h.set('ngungten'); }];
    for (let got = 0; got < 3;) {
      yield* tries(t, () => least() > got, help, {every: 15}); h.clear('ngungten'); got = least();
      if (got < 2) t.learnt(); else if (got === 2) t.lesson('lannap', {n: 1}); else t.learnt();
    }
    yield* t.until(() => !b?.bot || over(b) === 3, 6); h.set('ngungten'); yield* t.wait(0.5); t.lesson(); return true;
  }

  // ---- 4. The first real ones: the way back shuts, something jumps out of the corner, and on the other side a bow is drawn.
  function* QUAI(t, h, n) {
    const d = t.d, a = h.pt('quai', 11.4, 2.7), b = h.pt('quai', 2.4, 3.3);
    if (!n) { yield* t.wait(0.3); d.e.emit('dongcua', h.pt('quai', IN.quai, 9), -1); t.emote('giat', d.heroes, 1); yield* t.wait(0.5); }
    if (!(yield* h.fight('quai', [['nhot', 'cung'], ['nhot', 'doi', 'doi']], {spots: [a, b], text: 'Hạ hết quái để mở nắp đèn', why: 'Giáp tự hồi sau một lúc không trúng đòn. Máu không tự hồi.', each: k => { if (k) return; t.also((function* () { look(t, a, 0.45); yield* t.wait(0.9); d.e.emit('keocung', b, -1); look(t, b, 0.45); t.bark('ut', 'Bên trái! Có đứa bắn cung!', 2.6); yield* t.wait(1.1); t.v.look = null; })()); }}))) return false;
    yield* t.wait(0.5); return true;
  }

  // ---- 5. The red on the floor. The wooden man was carved for whoever comes new; he stays on his post when it is over.
  function* VACH(t, h, n) {
    const d = t.d, c = h.pt('vach', 7, 3.7); h.clear('mocdung'); const m = d.spawn('mocnhan', c.x, c.y); if (!m) return true; m.hot = m.spare = m.mild = true; let hits = 0, all = 0, seen = false; h.lock = 'vach'; h.write();
    const teach = () => { t.goal('Ra khỏi vùng đỏ trước khi Mộc Nhân đánh'); t.why('Các gian sau dùng cùng dấu báo đòn.'); t.lesson('ne', {n: 3}); };
    m.onMiss = () => { hits = 0; t.learnt(); }; m.onHit = () => { hits++; all++; if (hits === 3) t.bark('ut', 'Anh, né!', 1.6); if (all >= 9) { all = 0; m.miss = 3; } };
    m.onDizzy = () => { t.lesson('ban'); t.goal('Bắn lúc Mộc Nhân choáng'); t.why('Lúc choáng thì trúng đòn đau hơn.'); }; m.onUp = teach;
    yield* t.wait(0.6); if (!n) yield* doc(t, h, 'vach'); teach(); m.awake = true;
    // Whoever does not shoot at all is not kept here for ever.
    for (let u = 0; !m.yielded && !m.gone && !h.fell; u += t.dt) { if (!seen && m.p.act === ACT.wind) { seen = true; if (!n) t.bark('ut', 'Anh, né!', 1.6); } if (u > 75) { u = -999; m.guarded = false; d.e.damage(m.slot, -1, 9999, {base: true, pierceArmor: true}); } yield; }
    if (!m.gone) d.remove(m); if (h.fell) return yield* fallen(t, h);
    h.set('mocdung'); d.e.emit('dap', c, -1); h.lock = ''; d.s.marks = []; t.lesson(); t.goal(''); h.write(); d.heal(0.5); yield* t.wait(0.9); return true;
  }

  // ---- 6. What stands about in a room fights too: a red barrel, spikes in the floor.
  const restock = (d, k) => { if (d.s.dg.gone[k] === '1') { d.s.dg.gone = d.s.dg.gone.slice(0, k) + '0' + d.s.dg.gone.slice(k + 1); Dungeon.sync(d.s); d.e.emit('roi', d.plan.props[k], -1); } };
  function* THUNG(t, h, n) {
    const d = t.d, R = h.H.rooms.thung, own = d.plan.props.map((p, k) => k).filter(k => { const p = d.plan.props[k]; return p.x > R.X0 && p.x < R.X1 && p.y > R.Y0 && p.y < R.Y1; }), c = h.pt('thung', 6.5, 3.5); for (const k of own) restock(d, k); yield* t.wait(0.3);
    // In a ring round the barrel; from the south one sees it between them.
    const L = [-2.2, -1.35, -0.5, 0.35, 2.75, -3.05].map(a => { const m = d.spawn('nhotcon', c.x + Math.cos(a) * 50, c.y + Math.sin(a) * 44); if (m) { m.ease(2); m.deaf = true; m.gen = (function* () { for (;;) { this.vx = this.vy = 0; this.p.act = ACT.idle; yield; } }).call(m); } return m; }).filter(Boolean), left = () => L.filter(m => !m.gone).length;
    let blown = 0; if (!n) { yield* doc(t, h, 'thung'); look(t, c, 0.6); yield* t.wait(1); t.v.look = null; }
    t.goal('Bắn nổ cái thùng đỏ giữa đám nhớt'); t.why('Thùng đỏ trúng đạn sẽ nổ.'); t.lesson('thung', {n: 1}); const keg = own.find(k => gap({x: d.plan.props[k].x + 18, y: d.plan.props[k].y + 18}, c) < 40), boom = () => keg !== undefined && d.s.dg.gone[keg] === '1';
    const b = d.heroes.find(p => p.bot), light = function* () { if (!b) return; h.apart.add(b); const f = h.pt('thung', 6.5, 6.5); yield* t.run(b, f.x + (b === t.me ? 0 : 50), f.y, 220); for (let k = 0; k < 4 && !boom(); k++) { yield* shootAt(t, b, angle(b, c)); yield* t.wait(1.1); full(b); } b.hop = null; h.apart.delete(b); }; if (t.auto || t.me.bot) yield* light();
    yield* tries(t, () => h.fell || boom() && (blown ||= 1) || !left(), ['Đứng dưới này bắn thẳng lên là trúng cái thùng.', light, function* () { if (keg !== undefined) d.crush(c.x, c.y, 30); for (const m of L) if (!m.gone) d.e.damage(m.slot, -1, 999, {base: true, pierceArmor: true}); yield; }], {every: 16, mark: left}); if (h.fell) return yield* fallen(t, h);
    t.learnt(); yield* t.wait(1); if (left()) yield* t.until(() => !left() || h.fell, 14); for (const m of L) if (!m.gone) d.remove(m); if (h.fell) return yield* fallen(t, h); t.lesson(); for (const k of own) restock(d, k);
    if (!(yield* h.fight('thung', ['huc', 'nhot', 'nhot', 'nhotcon'], {text: 'Hạ hết quái để mở nắp đèn', why: 'Con có sừng húc theo đường thẳng. Chông đâm cả người lẫn quái.', each: () => t.bark('ut', 'Khoan bắn cái thùng! Chờ nó chạy tới.', 3)}))) return false;
    yield* t.wait(0.4); return true;
  }

  // ---- 7. Whoever called. The lamp here was broken open long ago; all his matches are wet.
  // The couple: where they are in each part.
  const doi = (t, h, room, a, b, o = {}) => { for (const f of Object.values(h.doi || {})) t.gone(f); const p = h.pt(room, ...a), q = h.pt(room, ...b); return h.doi = {vinh: t.folk('vinh', p.x, p.y, {kind: 'vinh', name: 'Chú Vinh', speed: 120, ...o}), hien: t.folk('hien', q.x, q.y, {kind: 'hien', name: 'Cô Hiền', speed: 120, ...o})}; };
  // The two of them walk as one: she leans on him.
  function* DIU(t, F, x, y, pace = 78) { F.vinh.diu = 1; F.hien.diu = 1; t.also(t.walk(F.hien, x + 13, y + 1, pace)); yield* t.walk(F.vinh, x - 13, y, pace); }
  function* CUU(t, h, n) {
    const d = t.d, me = t.me, F = doi(t, h, 'cuu', [2.35, 0.86], [3.02, 1.02]), V = F.vinh, I = F.hien, lie = h.pt('cuu', 3.02, 1.02); I.act = 'nam'; I.a = Math.PI; V.act = 'ngoi'; V.a = 0; V.da = 1;
    const [A, U] = yield* PAIR(t, h, 'cuu', [4.7, 3], [5.5, 3.2], 170); for (const p of [A, U]) aim(p, angle(p, V)); t.closeUp({x: V.x + 70, y: V.y + 40}, 1.5); t.emote('giat', V, 1.2); yield* t.wait(0.9);
    yield* t.say('vinh', 'Khoan! Đừng lại gần.'); yield* t.wait(0.3);
    // Whoever has answered at home speaks first (t.bag.dap): he knows the voice, and lowers the stone.
    yield* t.say(t.bag.dap === 2 ? 'ut' : 'anh', 'Chú ơi, tụi con đây. Cô sao rồi chú?'); yield* t.wait(0.3); V.da = 2; yield* t.wait(0.9); V.da = 0; d.e.emit('nem', V, -1); yield* t.say('vinh', 'À, con… Cô chưa tỉnh. Hai đứa có lửa không?'); t.backOff(); for (const p of [A, U]) t.let(p); h.apart = new Set();
    // He kneels to it. What stands at the foot of the lamp.
    yield* THAP(t, h, 'cuu', {goal: 'Thắp đèn cho cô Hiền', why: '', quy: true}); { const q = h.pt('cuu', LAMP.cuu, 0.4); t.closeUp({x: q.x, y: q.y + 6}, 1.7); yield* t.wait(0.5); yield* t.say('vachma', 'Ai ngất vì sương thì thắp đèn lên. Ở bên họ tới khi tỉnh.'); t.backOff(); }
    // The lesson of this room: somebody who lies there gets up when one stands beside them. It is the same for the two of them from here on.
    t.goal('Đứng cạnh cô Hiền trong vòng sáng'); t.why('Ở bên cô tới khi cô tỉnh.'); t.lesson('cuu', {n: 1}); { const q = {x: lie.x, y: lie.y, r: 64, p: 0, secs: 2.4}, P = d.heroes, near = p => p.alive && gap(p, lie) < 64; if (t.auto || me.bot) { yield* t.run(me, lie.x + 36, lie.y + 26, 220); me.hop = null; } for (let u = 0; q.p < 1 && u < 60; u += t.dt) { const p = P.find(o => near(o) && !o.bot) || (t.auto || u > 40 ? P.find(near) : null); if (p && !t.hands.has(p) && !q.done) t.hands.set(p, q); if (q.done) break; if (Math.abs(u - 20) < t.dt) t.bark('ut', 'Anh lại sát bên cô đi.'); if (u > 40 && Math.abs(u - 40) < t.dt && U.bot) yield* t.run(U, lie.x + 34, lie.y + 26, 200); yield; } for (const [p, o] of t.hands) if (o === q) t.hands.delete(p); }
    t.learnt(); t.goal(''); const B = yield* PAIR(t, h, 'cuu', [4.25, 1.75], [3.45, 2.15]); for (const p of B) aim(p, angle(p, I)); t.closeUp({x: lie.x + 24, y: lie.y + 14}, 1.6); d.e.emit('ho', lie, -1); yield* t.wait(1.1); I.act = 'ngoi'; I.a = Math.PI; I.x = lie.x + 6; d.e.emit('tinhlai', lie, -1); yield* t.wait(1); t.lesson();
    yield* t.say('hien', 'Anh… Ngân đâu rồi?'); yield* t.say('vinh', 'Con ở nhà. Em ngồi yên, để anh đỡ.'); V.act = 'dung'; yield* t.walk(V, I.x - 15, I.y - 1, 60); V.act = 'ngoi'; V.a = I.a = Math.PI / 2; V.diu = I.diu = 1; yield* t.wait(0.7);
    yield* talk(t, [['vinh', 'Tối qua cô chú còn đang dỡ hàng. Con Ngân ở ngoài gọi, chú tính làm cho xong rồi ra mở cửa.', 'Ngay lúc đó, dưới gầm sạp có người kêu cứu.'], ['ut', 'Cũng gõ như hồi nãy hả chú?'], ['vinh', 'Ừ. Chú mới hỏi “Ai đó?” thì sương tràn vô. Tỉnh dậy đã nằm ở đây rồi.'], ['ut', 'Còn người kêu cứu?'], ['vinh', 'Chú gọi khản cổ. Có ai thưa đâu.']]); t.emote('im', B, 1.4); yield* t.wait(1.1);
    V.banh = 1; d.e.emit('giay', V, -1); yield* t.wait(1.2); yield* t.say('vinh', 'Mua cho con Ngân hồi chiều qua. Hai đứa ăn đỡ đi.'); yield* t.say('ut', 'Dạ thôi. Chú để phần cho Ngân.'); V.banh = 0; yield* t.wait(0.4);
    // The law of the place, for all four of them.
    yield* doc(t, h, 'cuu', true); t.closeUp({x: lie.x + 24, y: lie.y + 14}, 1.6); yield* t.say('hien', 'Anh, giờ này con Ngân hay ra cửa ngóng mình đó.'); I.act = 'dung'; I.y += 8; yield* t.wait(0.8); d.e.emit('nem', I, -1); t.emote('giat', I, 0.9); I.act = 'ngoi'; I.y -= 8; t.emote('giat', V, 0.9); yield* t.wait(1.2);
    aim(A, 0); t.grip(A, 'chi', {kind: '', x: A.x + 60}); t.closeUp({x: A.x + 10, y: A.y - 6}, 1.45); yield* t.say('anh', 'Để tụi con đi mở cửa. Cô đỡ rồi, chú cứ theo đèn mà đi.'); t.let(A); V.diu = I.diu = 0; d.heal(1); for (const p of d.heroes) { p.armor = p.maxArmor; full(p); } t.backOff(); return true;
  }

  // ---- 8. Nothing is written here that one could read. First what hides in the mist; then only the mist, and somebody who answers.
  function* THI(t, h, n) {
    const d = t.d, R = h.H.rooms.thi; h.clear('suongday'); if (!n) yield* t.wait(0.5); d.plan.props.forEach((p, k) => { if (p.x > R.X0 && p.x < R.X1 && p.y > R.Y0 && p.y < R.Y1) restock(d, k); });
    if (!(yield* h.fight('thi', [['nhot', 'nhot', 'cung'], ['doi', 'doi', 'huc', 'nhot']], {text: 'Hạ hết quái để mở nắp đèn', why: 'Quái nấp trong sương.'}))) return false;
    yield* t.wait(0.4); d.s.marks = []; const [A, U] = yield* PAIR(t, h, 'thi', [7.1, 6.3], [5.6, 6.9], 200); aim(A, NORTH); aim(U, NORTH); h.set('suongday'); d.e.emit('suongtan', A, -1); t.closeUp({x: A.x, y: A.y - 10}, 1.6); yield* t.wait(2.4);
    // He feels for her behind him, and finds nothing.
    aim(A, Math.PI); t.grip(A, 'chi', {kind: '', x: A.x - 40}); yield* t.wait(0.9); t.emote('giat', A, 1.2); yield* t.say('anh', 'Út ơi?'); yield* t.say('ut', 'Em đây, ngay sau anh nè.'); t.let(A); t.pin(A, 30); aim(A, NORTH); yield* t.run(U, A.x - 24, A.y + 7, 150); aim(U, 0); t.grip(U, 'vai', A); yield* t.wait(1.1);
    // To the lamp, close together: whoever plays leads, her hand stays where it is.
    t.backOff(); let on = true; t.also((function* () { let was = {x: A.x, y: A.y}; while (on && h.has('suongday')) { const go = Math.hypot(A.x - was.x, A.y - was.y) > 0.3, s = A.x < was.x - 0.3 ? 1 : A.x > was.x + 0.3 ? -1 : (U.x <= A.x ? -1 : 1), x = A.x + s * 24, y = A.y + 7, k = Math.min(1, t.dt * 9); was = {x: A.x, y: A.y}; U.x += (x - U.x) * k; U.y += (y - U.y) * k; t.pin(U, 2); aim(U, go ? angle({x: 0, y: 0}, {x: -s, y: 0}) : s < 0 ? 0 : Math.PI); if (U.bot) { const q = t.v.acts.find(o => o.i === num(t, U)); if (!q) t.grip(U, 'vai', A); else q.l = s > 0; } yield; } })());
    if (!U.bot) on = false; h.apart.delete(A); A.hop = null; if (!U.bot) { t.let(U); h.apart.delete(U); }
    yield* THAP(t, h, 'thi', {goal: 'Đi sát nhau tới chỗ đèn', why: ''}); on = false; yield; h.clear('suongday'); d.e.emit('suongtan', h.pt('thi', CHU.thi.x, 0.5), -1); yield* t.wait(1); t.let(U); yield* doc(t, h, 'thi', true); return true;
  }

  // ---- 9. The stone door with a lamp in it.
  const FALLS = t => t.bag.nga || 0, WAY = t => FALLS(t) > 2 ? 'tam' : FALLS(t) ? 'chin' : 'muoi';
  function* SAN(t, h, n) {
    const d = t.d, q = mouth(h, 'san'), R = h.H.rooms.san, me = t.me, name = {name: 'Thạch Môn', title: 'Cửa Đá Canh Cuối Hầm'}; h.clear('roituong', 'den_san', 'nap_san', 'tranh'); if (!n) { yield* t.wait(0.4); yield* doc(t, h, 'san'); }
    // It steps out of the wall. Its lamp burns by fits: it bends down to look at them, and makes way; then the lamp goes out, and it knows nobody.
    if (!n) yield* PAIR(t, h, 'san', [9, 5.2], [8, 5.3]); t.v.look = {x: q.x, y: q.y + 110}; d.e.emit('dadong', q, -1); yield* t.wait(1); h.set('roituong'); d.e.emit('dadong', q, -1); const m = d.chief('thachmon', q.x, q.y + 86, name); if (!m) { h.clear('roituong'); h.set('den_san', 'tranh'); return true; } Object.assign(m, {hot: true, spare: true, mild: true}); if (h.sanHp) m.p.hp = Math.round(m.p.maxHp * h.sanHp); const scene = f => { m.gen = f.call(m); };
    if (!n) {
      d.s.dg.intro = null; d.s.dg.boss = -1; m.guarded = m.deaf = true; m.p.guise = 8; scene(function* () { for (;;) { this.vx = this.vy = 0; this.p.act = ACT.idle; this.p.a = Math.PI / 2; yield; } }); for (const p of d.heroes) aim(p, NORTH); yield* t.wait(1.2);
      m.p.guise = 9; d.e.emit('dadong', m.p, -1); t.closeUp({x: q.x, y: q.y + 150}, 1.3); yield* t.wait(2.2); m.p.guise = 8; yield* t.wait(0.5);
      scene(function* () { const p = this.p, x = p.x; for (let u = 0; u < 2.2; u += this.dt) { const k = u / 2.2, e = k * k * (3 - 2 * k); p.x = x + 104 * e; p.act = ACT.move; p.a = Math.PI / 2; this.vx = this.vy = 0; yield; } for (;;) { this.vx = this.vy = 0; p.act = ACT.idle; yield; } }); d.e.emit('dadong', m.p, -1); yield* t.wait(2.9);
      m.p.guise = 0; d.e.emit('dentat', {x: m.p.x, y: m.p.y - 40}, -1); t.emote('giat', d.heroes, 1.2); yield* t.wait(1); d.s.dg.boss = m.slot; d.s.dg.intro = {t: 1.9, name: name.name, title: name.title, k: 'thachmon', alias: name}; d.e.emit('boss', m.p, -1); m.guarded = m.deaf = false; m.gen = m.life(); m.dash1 = true; for (const p of d.heroes) t.let(p); h.apart = new Set(); t.backOff();
    }
    h.lock = 'san'; h.write(); t.goal('Bắn vào phần lộ ra khi cửa ngực mở'); t.why('Khi Thạch Môn quỳ, châm lại đèn.'); yield* t.wait(1.7); t.v.look = null; t.also((function* () { yield* t.wait(7); if (h.lock === 'san') t.why(''); })());   // then the reason is off the picture, the fight needs the room
    while (!m.yielded && !m.gone && !h.fell) { if (h.room(m.p) !== 'san') { m.p.x = Math.max(R.X0 + 70, Math.min(R.X1 - 70, m.p.x)); m.p.y = Math.max(R.Y0 + 70, Math.min(R.Y1 - 70, m.p.y)); } yield; }
    const gone = () => { if (!m.gone) d.remove(m); if (d.boss === m) d.boss = null; Object.assign(d.s.dg, {boss: -1, hint: null}); d.duel = null; };
    if (h.fell) { h.sanHp = Math.max(0.35, Math.min(0.7, m.p.hp / m.p.maxHp + 0.1)); gone(); h.clear('roituong'); return yield* fallen(t, h); }
    // It kneels, and keeps still while somebody reaches in and lights what has gone out.
    t.shush(); t.goal(''); h.lock = ''; h.write(); d.hush(); d.s.marks = []; h.up(); d.heal(1); d.s.dg.boss = -1; m.p.guise = 6; m.guarded = m.deaf = true; scene(function* () { for (;;) { this.vx = this.vy = 0; this.p.act = ACT.idle; this.p.a = Math.PI / 2; yield; } }); d.e.emit('quyda', m.p, -1); look(t, m.p, 0.7); yield* t.wait(1.6); t.v.look = null;
    { const p = m.p; if (t.auto || me.bot) { yield* t.run(me, p.x, p.y + 52, 230); me.hop = null; } t.goal('Châm lại đèn trong ngực Thạch Môn'); t.why(''); const by = (yield* t.use({id: 'den', x: p.x, y: p.y + 34, r: 84, act: 'Châm đèn', lit: 'thachmon'})).by || me; t.goal(''); aim(by, angle(by, p)); t.grip(by, 'cao', {kind: '', x: p.x}); d.e.emit('batlua', by, -1); yield* t.wait(0.7); p.guise = 7; h.set('den_san'); d.e.emit('thapden', {x: p.x, y: p.y - 40}, -1); yield* t.wait(1.2); t.let(by); }
    // It looks at them once more. She lowers the gun. It goes right out of the way, and the door behind it stands open.
    { const p = m.p, l = p.x < q.x + 40 ? 1 : -1, x = Math.max(R.X0 + 120, Math.min(R.X1 - 120, p.x)); const [A, U] = yield* PAIR(t, h, 'san', [(x - R.X0) / T + 0.55, Math.min(9.6, (p.y - R.Y0) / T + 1.5)], [(x - R.X0) / T - 0.55, Math.min(9.6, (p.y - R.Y0) / T + 1.55)]); aim(A, NORTH); aim(U, NORTH); t.closeUp({x: p.x, y: p.y + 20}, 1.4); p.guise = 10; d.e.emit('dadong', p, -1); yield* t.wait(1.8); aim(U, Math.PI / 2); t.pin(U, 60); yield* t.wait(1.1); p.guise = 11; t.backOff();
      const x0 = p.x, y0 = p.y, X = q.x + 2.35 * T, Y = q.y + 66; t.v.look = {x: q.x + 40, y: q.y + 110}; scene(function* () { for (let u = 0; u < 2.6; u += this.dt) { const k = u / 2.6, e = k * k * (3 - 2 * k); p.x = x0 + (X - x0) * e; p.y = y0 + (Y - y0) * e; p.act = ACT.move; p.a = Math.PI / 2; this.vx = this.vy = 0; yield; } p.x = X; p.y = Y; for (;;) { this.vx = this.vy = 0; p.act = ACT.idle; p.a = Math.PI / 2; yield; } }); yield* t.wait(2.9); gone(); h.clear('roituong'); h.set('tranh'); d.e.emit('mocuada', q, -1); yield* t.wait(1.2);
      // He waits until the two others have come, through nothing but lit rooms.
      const F = doi(t, h, 'san', [IN.san - 0.2, 10.3], [IN.san + 0.2, 10.4], {fade: 0}), a = h.pt('san', 8.5, 4.2); t.also(PAIR(t, h, 'san', [9.6, 3.4], [7.4, 3.4])); t.v.look = {x: a.x, y: a.y + 60}; yield* DIU(t, F, a.x, a.y, 96); for (const p of [A, U]) aim(p, angle(p, F.vinh)); F.vinh.a = F.hien.a = NORTH; yield* t.wait(0.5); }
    yield* doc(t, h, 'san', true); h.way = WAY(t); return true;
  }

  // ==== 5 · Out: the stop with the lamp, and the cart ======================================================
  // What their father has written on the post. He keeps to himself whom it means (ward.js, wharf.js); what he did that night he says.
  const COT = ['Cứ bảy đêm lại ra đây ngồi đợi xe. Về tới nhà phải gõ hai lần.', 'Gõ lần đầu, thằng lớn còn bận giả bộ ngủ.'];
  // The cart and its driver move as one: q is the cart (trek-art.js: trekCart, plain), f sits on the board in front.
  function xeTu(t, x, y) { const d = t.d, q = d.thing('xe', x, y, {a: 0, go: 0, dist: 0, wheel: 1, open: 0, sound: '', plain: 1}), f = t.folk('chutu', x + 26, y - 13, {kind: 'chutu', name: '', act: 'ngoi', a: 0, straight: true, ride: 1}); return {q, f, place(X) { q.dist += Math.abs(X - q.x); q.x = X; f.x = X + 26; f.y = q.y - 13; }}; }
  const STEP = {ut: [9.75, 6.1], anh: [9.15, 6.1]};
  function* TRAM(t, h) {
    const d = t.d, me = t.me, R = h.H.rooms.tram, post = h.pt('tram', 8.5, 5.5), pace = 108; h.own = true; t.goal(''); h.up(); h.gather('tram', 8, 7.4); h.clear('den_tram', 'cuanha', 'cuamo', 'cuanhoa', 'doctram'); h.set('nap_tram', 'vao_tram'); d.camp = {...h.pt('tram', 8, 7.4)}; const F = doi(t, h, 'tram', [6.3, 7.8], [5.85, 7.85]), V = F.vinh, I = F.hien; V.a = I.a = NORTH; V.diu = I.diu = 1;
    yield* t.wait(0.6); yield* THAP(t, h, 'tram', {at: post, goal: 'Châm đèn trạm', why: '', lit: 'dentram'}); yield* t.wait(0.6);
    // A key turns in a lock. Somebody calls from home; this time they answer, and the door is there.
    const G = h.pt('tram', 13, 3.6), [A, U] = yield* PAIR(t, h, 'tram', [9.4, 5.5], [10.4, 5.3], 180); aim(A, 0); aim(U, 0); d.e.emit('khoaxoay', G, -1); t.emote('giat', [V, I], 1.2); t.v.look = {x: G.x - 90, y: G.y + 60}; yield* t.wait(1); h.set('cuanha', 'cuamo'); yield* t.wait(1.5); yield* t.say('bengan', 'Ba má về chưa?'); yield* t.wait(0.3); I.act = 'vui'; yield* t.say('hien', 'Má đây!'); yield* t.say('vinh', 'Ngân, mở cửa cho ba với.'); I.act = 'dung';
    h.clear('cuamo'); d.e.emit('cuanha', G, -1); yield* t.wait(1.1); t.also(t.walk(I, G.x - 62, G.y + 38, pace)); yield* t.walk(V, G.x - 34, G.y + 16, pace); V.a = I.a = Math.PI; V.diu = I.diu = 0;
    // He holds out a hand to her. The door is for those who have been called: the tip of her shoe on the step, and it is not there any more.
    t.closeUp({x: G.x - 30, y: G.y + 6}, 1.5); V.act = 'moi'; yield* t.wait(0.8); I.y += 4; yield* t.run(U, G.x - 58, G.y + 62, 170); yield* t.run(U, G.x - 4, G.y + 30, 110); aim(U, NORTH); h.set('cuanhoa'); d.e.emit('nhoacua', G, -1); t.emote('giat', [U, V], 1.2); yield* t.wait(0.9); yield* t.run(U, G.x - 14, G.y + 74, 130); aim(U, NORTH); t.pin(U, 60); yield* t.wait(0.5); yield* t.walk(V, G.x - 8, G.y + 10, 70); V.a = NORTH; h.clear('cuanhoa'); d.e.emit('cuanha', G, -1); yield* t.wait(1.2);
    V.a = Math.PI / 2; yield* t.say('vinh', 'Hay để chú kêu con bé gọi hai đứa.'); yield* t.say('ut', 'Chú vô với Ngân đi. Tụi con đợi ở đây được.'); V.banh = 1; d.e.emit('giay', V, -1); yield* t.wait(1.6); V.banh = 0;
    t.also((function* () { yield* t.walk(I, G.x + 2, G.y + 10, 80); yield* t.wait(0.25); t.gone(I, true); })()); yield* t.wait(0.5); yield* t.walk(V, G.x, G.y + 4, 60); t.gone(V, true); yield* t.wait(0.9); h.doi = null; d.e.emit('dongnha', G, -1); h.set('cuanhoa'); yield* t.wait(1.2); h.clear('cuanha', 'cuanhoa'); t.backOff();
    // Nobody calls. Only the wind.
    d.e.emit('gio', me, -1); t.v.look = {x: (A.x + U.x) / 2, y: A.y - 30}; yield* t.wait(3.6);
    t.also(t.run(U, post.x + 34, post.y + 14, 140)); yield* t.run(A, post.x - 4, post.y + 2, 150); aim(A, NORTH); aim(U, NORTH); t.pin(A, 200); t.closeUp({x: post.x + 14, y: post.y - 40}, 1.5); yield* t.wait(0.5); yield* t.say('cot', ...COT); h.set('doctram');
    // He reads the last line again. She sits down on the step.
    yield* t.wait(0.8); { const s = h.pt('tram', ...STEP.ut); yield* t.run(U, s.x, s.y + 6, 120); } const S0 = doll(t, h, 'ut', 'tram', STEP.ut[0] - 0.12, STEP.ut[1], 'ngoi', Math.PI, {seat: 1}); t.closeUp({x: (A.x + S0.x) / 2, y: A.y - 12}, 1.55); yield* t.wait(1.2);
    yield* t.say('anh', 'Út nè. Cái đêm ba má không về… anh có nghe tiếng gõ.'); yield* t.say('ut', 'Anh có ra coi không?'); yield* t.say('anh', 'Không. Anh cứ nằm im. Tưởng đâu ba gõ thêm cái nữa.'); yield* t.wait(1.6); yield* t.say('anh', 'Anh đợi tới sáng.'); yield* t.wait(1.2);
    // She makes room for him.
    for (let u = 0, x = S0.x; u < 0.5; u += t.dt) { S0.x = x + 20 * Math.min(1, u / 0.5); yield; } yield* t.wait(0.3); yield* t.say('ut', 'Mình ngồi đây chút đi anh.'); { const s = h.pt('tram', ...STEP.anh); yield* t.run(A, s.x, s.y + 8, 90); } doll(t, h, 'anh', 'tram', STEP.anh[0] + 0.1, STEP.anh[1], 'ngoi', 0, {seat: 1}); t.closeUp({x: h.dolls.anh.x + 20, y: A.y - 26}, 1.6); yield* t.wait(3.4);
    // Two lights in the mist: somebody has seen the lamp burn.
    const y = R.Y0 + 1.75 * T, X = R.X0 + 7.6 * T, C = xeTu(t, R.X0 - 330, y); C.q.den = 1; t.backOff(); t.v.look = {x: X - 60, y: y + 110}; C.q.go = 1; d.e.emit('xetoi', {x: R.X0, y}, -1); for (let u = 0; u < 5.4; u += t.dt) { const k = Math.min(1, u / 5.4), e = 1 - (1 - k) ** 2; C.place(R.X0 - 330 + (X - R.X0 + 330) * e); if (Math.floor(u) !== Math.floor(u + t.dt)) d.e.emit('longcong', C.q, -1); yield; } C.q.go = 0; C.f.name = 'Chú Tư';
    { const a = wakeUp(t, h, 'anh', NORTH), u = wakeUp(t, h, 'ut', NORTH), l = {x: X + 6, y: R.Y0 + 3.4 * T}; h.apart.add(a); h.apart.add(u); t.also((function* () { yield* t.run(u, 10.2 * T + R.X0, R.Y0 + 5 * T, 170); yield* t.run(u, X + 106, l.y + 6, 170); aim(u, NORTH); })()); yield* t.run(a, X + 108, R.Y0 + 5 * T, 170); yield* t.run(a, l.x + 52, l.y, 170); aim(a, NORTH); yield* t.wait(0.4); }
    yield* t.say('chutu', 'Mười hai năm rồi mới thấy đèn trạm này sáng.'); yield* t.say('anh', 'Tụi con muốn về nhà. Phải đi đường nào chú?'); yield* t.say('chutu', 'Lên đi. Tui chở về Quán Trọ Miệng Hầm. Hội Thợ Săn có cái cổng đi lên, mấy bữa nữa mới mở.'); t.v.look = null; for (const p of [A, U]) t.let(p); h.apart = new Set();
    { const q = {x: C.q.x - 34, y: y + 62}; t.goal('Lên xe chú Tư'); t.why(''); if (t.auto || me.bot) { yield* t.run(me, q.x, q.y, 220); me.hop = null; } yield* t.use({id: 'xe', x: q.x, y: q.y, r: 84, act: 'Lên xe', lit: 'xe'}); t.goal(''); }
    // They get up; the cart pulls out; from habit he waves at the post. Nobody is there.
    for (const w of ['ut', 'anh']) { const f = doll(t, h, w, 'tram', w === 'ut' ? 6.7 : 7.28, 1.35, 'ngoi', w === 'ut' ? 0 : Math.PI, {seat: 1, ride: 1}); f.at = f.x - C.q.x; } t.v.look = {x: X + 60, y: y + 110}; yield* t.wait(0.8); C.q.go = 1; d.e.emit('longcong', C.q, -1);
    for (let u = 0, x = C.q.x; u < 4.2; u += t.dt) { C.place(x + 78 * u * Math.min(1, u / 1.2)); for (const w in h.dolls) h.dolls[w].x = C.q.x + h.dolls[w].at; if (u > 0.9 && u < 2.7) C.f.act = 'vay'; else C.f.act = 'ngoi'; if (u > 2.9) t.v.lids = Math.min(1, (u - 2.9) / 1.2); yield; }
    yield* t.lids(1, 0.2); for (const w in h.dolls) t.gone(h.dolls[w]); h.dolls = {}; for (const p of d.heroes) p.away = false; t.gone(C.f); d.unthing(C.q); t.v.look = null; yield* t.wait(0.4); yield* DUONG(t, h);
  }
  // On the way there: nothing to do but to listen. Before the inn he stops, and looks for his ledger under the seat.
  function* DUONG(t, h) {
    const d = t.d, R = h.H.rooms.duong, c = h.pt('duong', 7.4, 4.9); h.apart = new Set(); h.gather('duong', 7, 5); const C = xeTu(t, c.x, c.y); C.f.name = ''; C.q.go = 1; const D = {ut: doll(t, h, 'ut', 'duong', 6.5, 4.5, 'ngoi', 0, {seat: 1, ride: 1}), anh: doll(t, h, 'anh', 'duong', 7.08, 4.5, 'ngoi', Math.PI, {seat: 1, ride: 1})}, at = [C.f, D.ut, D.anh].map(f => ({f, y: f.y}));
    let on = true, v = 1; t.also((function* () { let u = 0; while (on) { u += t.dt; C.q.dist += t.dt * 92 * v; const b = t.e.reduced || v < 0.1 ? 0 : Math.round(Math.abs(Math.sin(u * 5.2)) * 1.6); for (const o of at) o.f.y = o.y - b; if (v > 0.5 && Math.floor(u / 1.5) !== Math.floor((u + t.dt) / 1.5)) d.e.emit('longcong', C.q, -1); yield; } })());
    t.closeUp({x: c.x - 10, y: c.y - 16}, 1.3); yield* t.wait(0.3); yield* t.lids(0, 1.1); yield* t.wait(1.4);
    yield* t.say('chutu', 'Hồi đó có hai người coi đèn. Tui chạy ngang là họ vẫy. Từ bữa đèn tắt, mất hút.'); t.emote('im', Object.values(D), 1.6); yield* t.wait(1.4); yield* t.say('anh', 'Lần cuối chú chở họ về là ngày mấy, chú nhớ không?'); yield* t.say('chutu', 'Lâu quá rồi. Để tui giở sổ ra coi.'); yield* t.wait(0.8);
    h.set('thayquan'); yield* t.wait(3.4); for (let u = 0; u < 1.6; u += t.dt) { v = 1 - u / 1.6; yield; } v = 0; C.q.go = 0; yield* t.wait(0.5); C.f.act = 'cui'; d.e.emit('lucdo', C.f, -1); yield* t.wait(2.2); yield* t.lids(1, 1); on = false; h.way ||= WAY(t); for (const f of [C.f, D.ut, D.anh]) t.gone(f); h.dolls = {}; for (const p of d.heroes) p.away = false; d.unthing(C.q); h.set('het');
  }

  // The line of keys at the edge of the picture (app.js) names only what has been learnt so far.
  Opening.keys = (v, pad) => { if (v?.quest !== 'nhapmon') return null; if (pad) return ''; const f = new Set(String(v.x?.f || '').split(',')), k = v.x?.id === 'nhapmon'; if (!k && !f.has('ranh') && !f.has('trongkho')) return ''; return ['WASD để đi', 'E xem, mở', ...(k && f.has('xong_bong') ? ['Chuột bắn', 'R nạp đạn'] : []), ...(k && f.has('xong_ten') ? ['Q lăn né'] : [])].join(' · '); };

  S.nhapmon2 = function* (t, d) {
    begin(t); carry(t, 'hoc'); const h = new Explore.House(t, d, 'nhapmon'); d.s.dg.flags = 3; h.apart = new Set(); h.clear('ngungten', 'roituong', 'e_tram', 'cuanha', 'cuamo', 'cuanhoa', 'doctram', 'suongday', 'thochan');
    // How often somebody who plays has gone down: the hall hears of it.
    t.also((function* () { const was = new Map(); for (;;) { for (const p of real(t)) { if (p.down && !was.get(p)) t.bag.nga = (t.bag.nga || 0) + 1; was.set(p, !!p.down); } yield; } })());
    // Whoever comes back begins in the room they had not finished.
    const id = ROOMS.find(k => !h.has('xong_' + k)) || 'tram', R = h.H.rooms[id], x = id === 'ten' ? 1.6 : IN[id]; for (const p of d.heroes) { full(p); aim(p, -Math.PI / 2); } h.gather(id, x, R.h - 1.8); h.nest = {room: id, x, y: R.h - 1.8}; yield* t.wait(0.5); h.busy++; yield* t.lids(0, 0.9); h.busy--;
    yield* h.run(); t.close('Hai anh em thắp lại hết đèn trong Hầm Nhập Môn, rồi theo xe chú Tư về Quán Trọ Miệng Hầm.', h.way, true); d.finish('thang');
  };

  // ==== 6 · In the hall (app.js: welcome) =================================================================
  // The inn itself, no trip and no dungeon. They come in by the door of the house (camp.js: GATE) and sit down at the table before the kitchen. Everybody there
  // remembers one thing of the two who kept the lamps, and nobody more than that.
  Object.assign(Tale.WHO, {knight: {name: 'Hiệp Sĩ Khiên', pic: ['h', 'knight'], color: '#f2d27a'}, hunter: {name: 'Lao Thủ', pic: ['h', 'hunter'], color: '#8fe0d0'}});
  S.don = function* (t) {
    begin(t); const C = globalThis.Camp, me = t.me, v = t.v, hai = lead(t) === 'anh', kid = hai ? 'green' : 'red', [GX, GY] = C.GATE, S = C.TALL; v.lids = 1; me.x = GX + 34; me.y = GY; me.a = me.aimAngle = 0; t.pin(me, 900);
    const sib = t.folk(kid, GX - 4, GY + 14, {sheet: 'h', kind: kid, a: 0, scale: S, name: '', straight: true, speed: 150}), P = {anh: hai ? me : sib, ut: hai ? sib : me}, D = {};
    const face = (w, a) => { const q = P[w]; if (q === me) me.a = me.aimAngle = a; else q.a = a; if (D[w]) D[w].a = a; };
    const go = function* (w, x, y, pace = 150) { if (P[w] === me) yield* t.run(me, x, y, pace); else yield* t.walk(sib, x, y, pace); };
    // On a stool: whoever plays is drawn as one of the people as long as they sit there.
    const sit = (w, x, y, a) => { const q = P[w]; if (q === me) { me.away = true; me.x = x; me.y = y; t.pin(me, 900); D[w] = t.folk('ngoi_' + w, x, y, {sheet: 'h', kind: hai ? 'red' : 'green', act: 'ngoi', a, scale: S}); } else { Object.assign(sib, {act: 'ngoi', x, y, a, to: null}); D[w] = sib; } };
    const up = w => { const q = P[w]; if (q === me) { t.gone(D[w]); me.away = false; } else sib.act = 'dung'; delete D[w]; };
    const K = t.folk('knight', 246, 420, {sheet: 'h', kind: 'knight', scale: S, a: Math.PI, straight: true, speed: 120}), L = t.folk('hunter', C.JOBS.hunter.x - 40, C.JOBS.hunter.y - 6, {sheet: 'h', kind: 'hunter', scale: S, a: Math.PI / 2, straight: true, speed: 170}), B = t.folk('chu', 176, 298, {sheet: 'n', kind: 'chu', straight: true, speed: 110}), M = t.folk('man', C.FOLK.man[0], C.FOLK.man[1], {kind: 'man', straight: true, speed: 130});
    const ban = v.ban = {canh: [], ot: 0, sung: 0, ghe: null}, at = (x, y, z = 1.2) => { v.look = {x, y, z}; };
    at(150, 420, 1); yield* t.wait(0.5); yield* t.lids(0, 1.2);
    t.also(go('ut', 118, 388)); yield* go('anh', 74, 384, 120); yield* t.wait(0.3);
    // One of them stands his shield by the stove, and makes room.
    K.a = -Math.PI / 2; yield* t.walk(K, 262, 366, 120); K.a = -Math.PI / 2; yield* t.wait(0.3); v.khien = [262, 350]; t.e.emit('dungkhien', K, -1); yield* t.wait(0.5); t.also((function* () { yield* t.walk(K, 312, 398, 120); K.a = Math.PI; })()); yield* t.wait(0.5);
    yield* go('ut', 118, 398); yield* go('ut', 236, 398, 170); sit('ut', 234, 444, Math.PI); at(176, 410);
    t.also((function* () { yield* t.wait(0.7); L.a = Math.PI; yield* t.wait(0.4); yield* t.walk(L, 330, 452, 190); yield* t.walk(L, 292, 450, 150); L.a = Math.PI; })()); yield* t.say('ke', 'Nam vừa nhắc tới Hầm Nhập Môn, Lao Thủ đã quay lại.'); yield* t.until(() => Math.hypot(L.x - 292, L.y - 450) < 8, 5); face('ut', 0); yield* t.wait(0.2);
    yield* t.say('hunter', 'Hai đứa ra từ đó hả? Hồi nhỏ anh cũng lạc trong đó.', 'Có hai người dắt anh ra tận trạm.'); yield* t.say('ut', 'Anh còn nhớ họ không?'); yield* t.say('hunter', 'Anh quên mặt rồi. Chỉ nhớ cô đó cầm cây súng xanh giống của em.', 'Cứ tới chỗ tối là cổ đổi tay cầm súng để dắt anh.'); t.emote('im', [P.anh, sib].filter((q, k, a) => a.indexOf(q) === k), 1.6); yield* t.wait(1.3);
    // Two bowls of soup. The chilli goes over to him.
    B.canh = 2; yield* t.walk(B, 256, 312, 110); yield* t.walk(B, 256, 372, 110); yield* t.walk(B, 176, 400, 110); B.a = Math.PI / 2; yield* t.wait(0.2); B.canh = 0; ban.canh = [126, 186]; ban.ot = 206; t.e.emit('dattm', B, -1); yield* t.wait(0.7); face('ut', Math.PI); yield* t.wait(0.4); D.ut.tay = 'dua1'; for (let u = 0; u < 0.5; u += t.dt) { ban.ot = 206 - 98 * Math.min(1, u / 0.5); yield; } ban.ot = 108; t.e.emit('dayot', {x: 118, y: 410}, -1); yield* t.wait(0.3); D.ut.tay = ''; yield* t.wait(0.5);
    // The book comes to them.
    yield* t.walk(M, 452, 246, 150); yield* t.walk(M, 446, 330, 150); yield* t.walk(M, 300, 372, 150); yield* t.walk(M, 214, 392, 130); M.a = Math.PI; yield* t.wait(0.2); face('ut', Math.PI);
    yield* t.say('man', 'Hai đứa tên gì để cô ghi vô sổ? Tới bữa mở cổng cô gọi.'); yield* t.say('anh', 'Dạ, con tên Nam.'); yield* t.say('ut', 'Cô ghi Út giùm con.'); M.act = 'lam'; t.e.emit('giay', M, -1); yield* t.wait(1.3); M.act = 'dung';
    // Both guns on the table, for their numbers.
    v.look = null; t.let(me); t.goal('Đặt súng lên bàn cho Cô Mận ghi số'); if (hai) yield* t.use({id: 'sung', x: 78, y: 404, r: 78, name: 'Bàn bếp', act: 'Đặt súng'}); else yield* t.wait(0.8); t.goal(''); at(150, 420, 1.4); if (hai && Math.hypot(me.x - 82, me.y - 404) > 10) yield* t.run(me, 82, 404, 150); face('anh', 0); t.pin(me, 900); if (hai) t.grip(me, 'cao', {kind: '', x: 130}); v.bare = true; ban.sung = 1; t.e.emit('datxuong', P.anh, 0); yield* t.wait(0.7); D.ut.tay = 'dua1'; ban.sung = 2; t.e.emit('datxuong', P.ut, 0); yield* t.wait(0.4); D.ut.tay = ''; if (hai) { t.let(me); t.pin(me, 900); } M.act = 'lam'; t.e.emit('kyten', M, -1); yield* t.wait(1.4); M.act = 'dung';
    // She sees what is carved in the red grip.
    B.a = Math.PI; t.emote('giat', B, 1.2); at(128, 412, 1.9); yield* t.wait(1.3); at(156, 414, 1.35);
    yield* t.say('bahai', 'Trái bong bóng này, hồi đó ổng ngồi khắc ngay bàn bếp của bà nè.', 'Mạt gỗ rớt vô nồi canh, bà bắt ổng vớt từng miếng.'); yield* t.say('anh', 'Bữa cuối hai người đó ghé đây là hồi nào vậy bà?'); yield* t.say('bahai', 'Ngay cái bữa đèn tắt đó con. Đang ăn thì nghe có người kêu dưới hầm.', 'Hai người buông đũa, dặn bà cứ để đó, lát lên ăn tiếp.'); t.emote('im', [P.anh, sib].filter((q, k, a) => a.indexOf(q) === k), 1.6); yield* t.wait(1.2);
    t.e.emit('dayot', B, -1); for (let u = 0; u < 0.7; u += t.dt) { const k = Math.min(1, u / 0.7); ban.canh = [126 + 56 * k, 186 + 20 * k]; yield; } yield* t.wait(0.4); D.ut.tay = 'dua'; t.e.emit('camdua', P.ut, 0); yield* t.wait(1);
    yield* t.say('anh', 'Cô Mận, chú Tư còn ngoài đó không cô?'); yield* t.say('man', 'Còn, xe đậu ngoài hiên kìa. Hai đứa cứ ăn đi.'); ban.sung = 0; v.bare = false; if (me.mag) me.ammo = me.mag; t.e.emit('nhatdo', P.anh, 0, 'sung'); yield* t.wait(0.7);
    // He pulls up the stool beside her.
    if (hai) { v.look = null; t.let(me); t.goal('Ngồi xuống ăn với Út'); yield* t.use({id: 'ghe', x: 82, y: 456, r: 74, name: 'Ghế gỗ', act: 'Kéo ghế lại gần Út'}); t.goal(''); at(170, 430, 1.35); }
    yield* go('anh', 62, 470, 170); ban.ghe = [82, 470]; t.e.emit('keoghe', P.anh, 0); face('anh', 0); { const x1 = 146; for (let u = 0; u < 1.1; u += t.dt) { const k = Math.min(1, u / 1.1), x = 82 + (x1 - 82) * k; ban.ghe = [x, 470]; P.anh.x = x - 20; P.anh.y = 471; if (P.anh === me) t.pin(me, 900); else sib.act = 'di'; yield; } sit('anh', x1, 468, 0); } v.bare = true; yield* t.wait(0.4); D.anh.tay = 'dua'; t.e.emit('camdua', P.anh, 0); yield* t.wait(2.2);
    // One knock. He does not wait for the second.
    t.e.emit('gomot', {x: GX, y: GY}, -1, 'cua'); D.anh.tay = 'dua1'; t.e.emit('datdua', P.anh, 0); face('anh', Math.PI); yield* t.wait(0.35); D.anh.tay = ''; yield* t.say('anh', 'Ra liền!');
    up('anh'); v.bare = false; if (P.anh === me) { me.x = 146; me.y = 486; me.a = me.aimAngle = Math.PI; } v.look = null; ban.canh = [206]; t.let(me); v.nhat = 1;
    // Everybody goes back to what they were at.
    t.also(t.walk(L, C.JOBS.hunter.x, C.JOBS.hunter.y, 200)); t.also((function* () { yield* t.walk(M, 300, 372, 150); yield* t.walk(M, 452, 330, 170); yield* t.walk(M, 452, 246, 170); yield* t.walk(M, ...C.FOLK.man, 150); })()); t.also((function* () { yield* t.walk(B, 256, 372, 130); yield* t.walk(B, ...C.FOLK.chu, 150); })()); t.also((function* () { yield* t.walk(K, 268, 366, 130); v.khien = null; t.e.emit('dungkhien', K, -1); yield* t.walk(K, 420, 372, 180); yield* t.walk(K, C.JOBS.knight.x - 40, 330, 200); yield* t.walk(K, C.JOBS.knight.x, C.JOBS.knight.y, 160); })());
    yield* t.wait(3); if (P.ut !== me) { D.ut.tay = ''; ban.canh = []; up('ut'); const home = C.JOBS[kid]; yield* t.walk(sib, 290, 420, 170); yield* t.walk(sib, 440, 500, 190); yield* t.walk(sib, 506, 520, 190); yield* t.walk(sib, home.x, home.y - 12, 190); } else { up('ut'); yield* t.wait(2); }
    yield* t.until(() => ![K, L, B, M].some(f => f.to), 8);
  };
})();
