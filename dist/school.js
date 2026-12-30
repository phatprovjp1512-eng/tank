// Hội Thợ Săn: "Hầm Nhập Môn", the opening of the game and the place where one learns to play it. A brother (red) and a sister (green) sit at
// supper in a rented room; somebody under the floor calls for help, she answers, and the floor opens. Below is an old dungeon of rank C whose
// lamps have gone out. They pick a weapon out of what others have left, light the place room by room, find whoever called, and a cart that sees
// the lamp at the last stop burn again takes them to the inn. What is true, and whose writing that is on the walls: prototypes/hoi-tho-san/truyen/ham-nhap-mon.md.
// The rules of a place one walks through: explore.js. How it looks: school-art.js.
//
// How a room teaches (skill gamedev-craft-onboarding): one thing to learn, seen before it is explained; the card says the keys (Tale.CARDS); it
// goes on when it has been done, not when it has been read; whoever is stuck is helped a little more each time, and in the end let through (tries).
(() => {
  'use strict';
  const S = Tale.SCRIPTS, {KINDS} = Explore, {MOBS, ACT, Mob} = Dungeon, {lead, talk, begin, one, gap, carry} = Opening, KID = {anh: 'red', ut: 'green'}, T = 64;
  const other = who => who === 'anh' ? 'ut' : 'anh', NAME = {anh: 'Anh Hai', ut: 'Út'}, roll = (lo, hi) => lo + Math.random() * (hi - lo);

  // Two hands on the walls: his letters stand straight (vach), hers lean (vachma). Nobody says who they were.
  Object.assign(Tale.WHO, {
    tiengdat: {name: 'Tiếng Dưới Sàn Nhà', pic: ['x', 'tiengdat'], color: '#e0c48a'}, tienggo: {name: 'Tiếng Gọi Phía Trước', pic: ['x', 'tiengdat'], color: '#e0c48a'}, bengan: {name: 'Tiếng Trong Sương', pic: ['x', 'cuasang'], color: '#ffd9a0'},
    bia: {name: 'Bia Đá', pic: ['x', 'biada'], color: '#b9c8d8'}, vach: {name: 'Chữ Trên Vách', pic: ['x', 'chuvach'], color: '#dfe6ee'}, vachma: {name: 'Chữ Trên Vách', pic: ['x', 'chunghieng'], color: '#ffd6c0'}, the: {name: 'Chữ Trên Thẻ', pic: ['x', 'chuvach'], color: '#dfe6ee'}, cot: {name: 'Chữ Trên Cột Đèn', pic: ['x', 'chuvach'], color: '#dfe6ee'}, cotma: {name: 'Chữ Trên Cột Đèn', pic: ['x', 'chunghieng'], color: '#ffd6c0'},
    nguoigoi: {name: 'Người Gọi', pic: ['f', 'vinh'], color: '#ffd84a'}, vinh: {name: 'Chú Vinh', pic: ['f', 'vinh'], color: '#ffd84a'}, hien: {name: 'Cô Hiền', pic: ['f', 'hien'], color: '#ffc0b0'}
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
  // tren: can be read at once, and is of use. duoi: the mist has eaten it; it comes back when the lamp of that room burns, and tells of the two who wrote it.
  // x: where on the north wall. An empty `tren`: nothing to be read there at all before.
  const CHU = {
    bong: {x: 4.4, who: 'vach', tren: ['Kéo sợi dây bên phải thì bia gỗ hạ xuống. Trúng đủ mười tấm là nắp đèn mở.'], duoi: ['Thở ra rồi hãy bắn, đừng nín thở.']},
    chuong: {x: 5.5, who: 'vach', tren: ['Rung đủ hai cái chuông thì nắp đèn mở. Đạn của hai khẩu này chạm tường là nảy lại.', 'Đứng lên dấu chân, bắn vào dấu X trên tường.'], duoi: ['Cái chuông bên phải là vợ tôi treo. Tôi bắn tới lần thứ mười mới trúng.']},
    ten: {x: 2.9, who: 'vach', tren: ['Màn tên này để chặn quái. Lúc đang lăn thì tên không trúng được mình, cứ lăn xuyên qua.'], duoi: ['Bảy đêm tụi tôi vào coi đèn một lần. Lần nào cũng lăn qua chỗ này, riết rồi chân tự lăn.']},
    quai: {x: 4.4, who: 'vach', tren: ['Gian này hay có quái chui vào. Hạ hết thì nắp đèn mới mở.'], duoi: ['Quái trong hầm sợ tối. Đèn tắt lâu quá thì gặp ai chúng cũng cắn.']},
    vach: {x: 4.4, who: 'vach', tren: ['Con Mộc Nhân này tôi đẽo cho người mới tập né. Thấy dưới đất đỏ lên thì bước ra khỏi chỗ đó.'], duoi: ['Gỗ này còn dư hồi tôi đóng cái quầy ở hội chợ.']},
    thung: {x: 4.4, who: 'vachma', tren: ['Thùng đỏ trúng đạn là nổ, đứng xa rồi hãy bắn. Chông dưới sàn đâm mình mà cũng đâm quái.'], duoi: ['Nổ xong thì nhớ xếp thùng lại cho người tới sau.']},
    cuu: {x: 3.4, who: 'vachma', tren: ['Có người ngất vì sương thì thắp đèn lên trước, rồi đứng sát bên. Đừng để người ta nằm một mình.'], duoi: ['Ai lỡ một tiếng gọi thì bị sương kéo xuống đây. Ra tới trạm, nghe nhà gọi lại mà trả lời được thì về.']},
    thi: {x: 5, who: 'vachma', tren: [], duoi: ['Gian này lần nào đi qua tụi tôi cũng sợ. Đi hai người thì đỡ hơn.']},
    san: {x: 5, who: 'vach', tren: ['Thạch Môn giữ cửa cuối. Trong người nó có một ngọn đèn.'], duoi: ['Đèn còn sáng thì nó nhận ra người. Đừng giận nó, nó đứng đây một mình lâu lắm rồi.']}
  };
  // Where the lamp of each room hangs.
  const LAMP = {kho: 4.9, bong: 9.4, chuong: 8.5, ten: 13.6, quai: 9.4, vach: 9.4, thung: 9.4, cuu: 8.6, thi: 10};
  const DOC = id => ['chuvach', CHU[id].x, 0, {id: 'chu_' + id, net: CHU[id].who, trong: CHU[id].tren.length ? 0 : 1, act: 'Đọc chữ trên vách', if: CHU[id].tren.length ? '' : 'den_' + id, run: function* (t, h) { yield* t.say(CHU[id].who, ...CHU[id].tren, ...(h.has('den_' + id) ? CHU[id].duoi : [])); }}];

  // ==== The two houses ===================================================================================
  // Prefixed names: KINDS is one table for every house of the game.
  for (const [w, h, l] of [[2, 2, 'giuongtro'], [2, 1, 'bepnho banxep'], [1, 1, 'quatdung thungcu chumcu dentram'], [2, 1, 'gheda bepda'], [3, 2, 'dongvk']]) for (const k of l.split(' ')) KINDS[k] = {w, h};
  for (const [w, h, l] of [[1, 3, 'vachda'], [4, 1, 'vachda2']]) KINDS[l] = {w, h, pad: 0};   // no slit between the two of them: no shot goes straight to the bell
  for (const k of 'cuatro anhquay cuamua lichtuong duocda chuvach denvach biada daykeo loten dauxphan'.split(' ')) KINDS[k] = {wall: true};
  const SEAT = {ut: [3.42, 3.62], anh: [6.58, 3.62]};

  Explore.house('nhatro', {
    name: 'Hầm Nhập Môn', start: 'phong', bed: {room: 'kho', x: 6.5, y: 6.4}, bare: '!cosung', green: '!biet',
    rooms: {
      phong: {name: 'Phòng Trọ', w: 10, h: 6, look: 'nhatro', things: [
        ['cuatro', 3, 0, {id: 'cua', act: 'Mở cửa ra ngoài', pop: 'Ngoài trời mưa lớn quá, giờ này không đi đâu được.'}],
        ['anhquay', 4.4, 0, {id: 'anh', act: 'Xem tấm hình', pop: 'Hình cả nhà ở quầy bắn bong bóng. Bên dưới má viết: “Cả nhà mình, tối khai trương.”'}],
        ['cuamua', 5.9, 0, {id: 'cuaso', act: 'Nhìn ra cửa sổ', pop: 'Mưa từ chiều tới giờ chưa tạnh. Dưới hẻm nước ngập tới mắt cá chân.'}],
        ['lichtuong', 7.25, 0, {id: 'lich', act: 'Xem tờ lịch', pop: 'Hôm nay hai mươi ba. Có một ngày khoanh mực đỏ, ghi là giỗ ba má.'}],
        ['giuongtro', 0, 0, {id: 'giuong', at: [1.3, 2.4], act: 'Xem giường tầng', pop: 'Giường tầng dưới của Anh Hai, tầng trên của Út. Chăn gấp gọn hết rồi.'}],
        ['capsach', 2.45, 1.05, {id: 'cap', at: [2.5, 1.6], act: 'Mở cặp', pop: 'Trong cặp của Út có sách với một tờ đơn xin nghỉ học hai bữa.'}],
        ['bepnho', 8, 0, {id: 'noimi', if: '!bung !dattm', at: [8.7, 1.4], act: 'Bưng tô mì', nau: 1, run: BUNG}], ['bepnho', 8, 0, {id: 'bep2', if: 'bung'}], ['bepnho', 8, 0, {id: 'bep3', if: 'dattm'}],
        ['banxep', 4, 3, {id: 'ban0', if: '!bung !dattm'}], ['banxep', 4, 3, {id: 'ban', if: 'bung !dattm', at: [5, 4.32], r: 70, act: 'Đặt tô mì xuống bàn', run: AN}], ['banxep', 4, 3, {id: 'ban2', if: 'dattm !cuasan', mi: 1}],
        ['ghenho', ...SEAT.ut, {}], ['ghenho', ...SEAT.anh, {}], ['quatdung', 9, 3, {}], ['cuasan', 5, 3.86, {if: 'cuasan'}]
      ]},
      gieng: {name: '', w: 13, h: 8, look: 'gieng', things: []},
      kho: {name: 'Kho Đồ Cũ', w: 13, h: 8, look: 'nhapmon', things: [
        ['cuada', 6.5, 0, {id: 'cuakho', mo: 0, if: '!mokho'}], ['cuada', 6.5, 0, {id: 'cuakho1', mo: 1, if: 'mokho !xongkho', at: [6.5, 0.62], act: 'Nhìn vào trong hầm', pop: 'Bên trong tối om, có tiếng gầm. Phải kiếm cái gì cầm theo đã.'}], ['cuada', 6.5, 0, {id: 'vaoham', mo: 1, if: 'xongkho', at: [6.5, 0.62], act: 'Bước vào hầm', run: XUONG}],
        ['duocda', 1.6, 0, {}], ['duocda', 3.6, 0, {}], ['duocda', 9.9, 0, {}], ['duocda', 11.9, 0, {}], ['denvach', LAMP.kho, 0, {}],
        ['biada', 8.3, 0, {id: 'bia', act: 'Đọc bia đá', if: 'den_kho', run: BIA}], ['biada', 8.3, 0, {if: '!den_kho'}],
        ['chuvach', 2.6, 0, {id: 'dauten', dau: 1, act: 'Xem hình vẽ trên vách', if: 'den_kho', pop: 'Ai đó vẽ một trái bong bóng nhỏ bằng than. Chắc là dấu tên của người viết.'}],
        ['chuvach', 11, 0, {id: 'chu_kho', net: 'vach', act: 'Đọc chữ trên vách', if: 'den_kho', pop: 'Trên vách ghi: “Đồ của người đi trước để lại cho người tới sau. Cần món nào thì lấy món đó.”'}], ['thungcu', 0, 0, {}], ['chumcu', 12, 0, {}],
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
    doors: [], path: ['noimi:bung', 'ban:trongkho', 'vk_lao', 'sung:cosung', 'vaoham:het'],
    goal: h => h.has('trongkho') ? h.has('xongkho') ? ['Bước vào hầm', 'Người gọi vẫn còn ở trong đó. Đường ra cũng nằm ở đó.'] : h.has('chon') ? ['Tìm một món cầm theo', 'Trong hầm có tiếng gầm, đi tay không là không được.'] : ['', '']
      : !h.has('ranh') ? ['', ''] : h.has('bung') ? ['Đặt tô mì lên bàn', 'Mì còn nóng, ăn liền mới ngon.'] : ['Bưng tô mì ra bàn', 'Mì trên bếp chín rồi, cả hai anh em đều đói.'],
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
      bong: {name: 'Gian Một: Bia Gỗ', w: 14, h: 9, look: 'nhapmon', things: [...day('bong'), ...duoc([1.4, 12.6]), ['daykeo', 11.2, 0, {}], ['gheda', 12, 1, {}], ['thungcu', 0, 0, {}], ['chumcu', 0, 7, {}]]},
      chuong: {name: 'Gian Hai: Hai Cái Chuông', w: 14, h: 9, look: 'nhapmon', pit: [[0, 0, 5, 2], [0, 2, 3, 3], [9, 0, 5, 2], [11, 2, 3, 3]], things: [...day('chuong'),
        ['vachda', 3, 2, {}], ['vachda2', 0, 5, {}], ['vachda', 10, 2, {}], ['vachda2', 10, 5, {}],
        ['chuongdong', BELL[0].x, BELL[0].y, {id: 'ch0', if: '!reng0'}], ['chuongdong', BELL[0].x, BELL[0].y, {id: 'ch0r', if: 'reng0', reng: 1}], ['chuongdong', BELL[1].x, BELL[1].y, {id: 'ch1', if: '!reng1'}], ['chuongdong', BELL[1].x, BELL[1].y, {id: 'ch1r', if: 'reng1', reng: 1}],
        ['dauxphan', 3.4, 0, {}], ['dauchan', 5.75, 4.15, {}], ['dauxphan', 10.6, 0, {if: 'phan1'}], ['dauchan', 8.25, 4.15, {if: 'phan1', nguoc: 1}]]},
      ten: {name: 'Gian Ba: Đường Tên Bay', w: 17, h: 6, look: 'nhapmon', things: [...day('ten'), ...duoc([6.5, 10.2]), ...CURTAIN.flatMap((x, k) => [['loten', x, 0, {}], ['manten', x, 6, {if: '!xong_ten', so: k}]])]},
      quai: {name: 'Gian Bốn: Hang Quái', w: 14, h: 9, look: 'nhapmon', things: [...day('quai'), ...duoc([1.4, 12.6]), ['thungcu', 1, 6, {}], ['thungcu', 12, 6, {}], ['chumcu', 3, 2, {}], ['chumcu', 10, 2, {}], ['gheda', 1, 1, {}], ['chumcu', 13, 0, {}]]},
      vach: {name: 'Gian Năm: Mộc Nhân', w: 14, h: 9, look: 'nhapmon', things: [...day('vach'), ...duoc([1.4, 12.6]), ['vongphan', 7, 3.7, {}], ['gheda', 0, 1, {}], ['gheda', 12, 1, {}], ['thungcu', 0, 7, {}], ['chumcu', 13, 7, {}]]},
      thung: {name: 'Gian Sáu: Kho Thùng Nổ', w: 14, h: 9, look: 'nhapmon', spikes: [[4, 5], [5, 5], [8, 5], [9, 5]], props: [['barrel', 6, 3], ['barrel', 2, 2], ['barrel', 11, 2], ['barrel', 2, 7], ['barrel', 11, 7]], things: [...day('thung'), ...duoc([1.4, 12.6]), ['thungcu', 0, 0, {}], ['thungcu', 13, 0, {}], ['chumcu', 0, 4, {}]]},
      cuu: {name: 'Gian Bảy: Chỗ Nghỉ', w: 12, h: 8, look: 'nhapmon', things: [...day('cuu'), ...duoc([1.4, 10.8]), ['chieu', 3.2, 6.12, {}],
        ['bepda', 5, 4, {id: 'bep0', if: '!bepchay'}], ['bepda', 5, 4, {id: 'bep1', if: 'bepchay', chay: 1}], ['khucgo', 4.42, 4.7, {}], ['khucgo', 7.58, 4.7, {}], ['khucgo', 4.9, 3.56, {}], ['khucgo', 7.1, 3.56, {}], ['thungcu', 0, 0, {}], ['chumcu', 11, 1, {}], ['chumcu', 0, 1, {}]]},
      thi: {name: 'Gian Tám: Gian Sương', w: 15, h: 9, look: 'nhapmon', spikes: [[7, 4]], props: [['barrel', 3, 3], ['barrel', 11, 3], ['barrel', 3, 6], ['barrel', 11, 6]], things: [...day('thi'), ...duoc([1.4, 13.6]), ['chumcu', 5, 2, {}], ['chumcu', 9, 2, {}], ['thungcu', 5, 7, {}], ['thungcu', 9, 7, {}], ['chumcu', 14, 0, {}]]},
      san: {name: 'Gian Chín: Thạch Môn', w: 17, h: 11, look: 'nhapmon', things: [['thachmon', AT.san, 0, {id: 'tm0', mo: 0, if: '!roituong !xong_san !den_san'}], ['thachmon', AT.san, 0, {id: 'tm1', mo: 0, am: 1, if: 'den_san !roituong !xong_san'}], ['hocda', AT.san, 0, {if: 'roituong'}], ['thachmon', AT.san, 0, {id: 'tm2', mo: 1, am: 1, if: 'xong_san'}], ['cuasau', IN.san, 11, {}], ...duoc([1.6, 12, 15.4]), DOC('san'), ['gheda', 0, 1, {}], ['gheda', 15, 1, {}]]},
      // Outside, on the edge of the mist: the stop where the carts come by.
      tram: {name: 'Trạm Đèn', w: 16, h: 9, look: 'tram', things: [['cuasau', IN.tram, 9, {}], ['dentram', 8, 4, {id: 'cotden', at: [8.5, 5.5], act: 'Đọc chữ trên cột đèn', if: 'doctram', run: function* (t) { yield* t.say('cot', ...COT[0]); yield* t.say('cotma', ...COT[1]); }}], ['dentram', 8, 4, {if: '!doctram'}], ['gheda', 3, 6, {}], ['gheda', 11, 6, {}], ['chumcu', 1, 6, {}], ['bientram', 5.4, 5.2, {}], ['cuanha', 13, 3.1, {if: 'cuanha'}]]},
      duong: {name: '', w: 14, h: 8, look: 'duongsuong', things: []}
    },
    doors: [...ROOMS.slice(1).map((r, k) => ['d_' + ROOMS[k], ROOMS[k], AT[ROOMS[k]], r, IN[r], 'n', {day: 'xong_' + ROOMS[k] + ' !vao_' + r, hidden: true, look: 'nhapmon'}]), ['d_san', 'san', AT.san, 'tram', IN.tram, 'n', {day: 'xong_san !vao_tram', hidden: true, look: 'nhapmon'}]],
    path: [...ROOMS.slice(1).map(r => '@' + r), '@tram:het'],
    goal: h => { const r = h.room(), k = ROOMS.indexOf(r); return h.has('xong_' + r) ? r === 'san' ? ['Bước qua cửa đá', 'Bên kia là Trạm Đèn, chỗ có xe đón người ra.'] : ['Qua gian tiếp theo', k < 6 ? 'Người gọi vẫn còn đang chờ ở phía trước.' : 'Sắp hết hầm rồi. Trạm Đèn nằm sau gian cuối.'] : ['', '']; },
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
  function* doc(t, h, id, low = false) { wall(t, h, id, CHU[id].x); yield* t.wait(0.5); yield* t.say(CHU[id].who, ...(low ? CHU[id].duoi : CHU[id].tren)); t.v.look = null; }
  // The cage of the lamp springs open, somebody goes there and lights it with their own hand; then the mist goes back, and one can read the rest.
  function* THAP(t, h, id, {room = id, at = null, goal = 'Thắp đèn lên', why = 'Đèn sáng thì cửa sang gian sau mới mở.', act = 'Thắp đèn', lit = 'denvach'} = {}) {
    const d = t.d, me = t.me, q = at || h.pt(room, LAMP[id], 0.75);
    if (h.set('nap_' + id)) { t.v.look = {x: (q.x + me.x) / 2, y: q.y + 20}; yield* t.wait(0.35); d.e.emit('napden', q, -1); yield* t.wait(0.8); t.v.look = null; }
    t.goal(goal); t.why(why); if (t.auto || me.bot) { yield* t.run(me, q.x, q.y + 8, 230); me.hop = null; }
    const by = (yield* t.use({id: 'den', x: q.x, y: q.y, r: 66, act, lit})).by || me; t.goal(''); t.grip(by, 'cao', {kind: '', x: q.x}); d.e.emit('batlua', by, -1); yield* t.wait(0.5); h.set('den_' + id); d.e.emit('thapden', {x: q.x, y: q.y - 60}, -1); yield* t.wait(1); t.let(by); return by;
  }
  // The end of a room: its lamp, and what the light brings back on the wall.
  function* SANG(t, h, id, o) { yield* THAP(t, h, id, o); yield* doc(t, h, id, true); }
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
  // Three knocks from somewhere ahead, each time a little nearer.
  function* GO(t, h, q) { for (let k = 0; k < 3; k++) { t.d.e.emit('goxa', q, -1); yield* t.wait(0.42); } yield* t.wait(0.5); }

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

  // Supper; then the light goes out, and somebody knocks from below. She answers on purpose: she knows what it is to call and to hear nothing.
  function* AN(t, h, by) {
    const d = t.d, table = h.pt('phong', 5, 3.5); if (h.bowl) t.let(h.bowl); t.v.acts = []; h.set('dattm'); d.e.emit('datxuong', by, -1); t.goal(''); yield* t.wait(0.35);
    for (const p of real(t)) { const w = p.tankId === 'red' ? 'anh' : 'ut', s = h.pt('phong', ...SEAT[w]); yield* t.run(p, s.x + (w === 'ut' ? -26 : 26), s.y + 6, 190); }
    for (const w of ['ut', 'anh']) if (!h.dolls?.[w]) { const p = one(t, w); if (p) p.hop = null; doll(t, h, w, 'phong', ...SEAT[w], 'ngoi', w === 'ut' ? 0 : Math.PI, {seat: 1}); }
    const D = h.dolls; t.closeUp({x: table.x, y: table.y - 24}, 1.3); yield* t.wait(0.8); d.e.emit('hupmi', table, -1); yield* t.wait(1);
    yield* talk(t, [['ut', 'Còn năm ngày nữa là giỗ ba má. Năm nay mình về quê hả anh Hai?'], ['anh', 'Về chứ. Anh xin nghỉ làm rồi, vé xe cũng mua rồi.'], ['ut', 'Em không còn nhớ giọng của má nữa. Anh có nhớ không?']]); t.emote('im', D.anh, 1.6); yield* t.wait(1.2); yield* t.say('anh', 'Nhớ. Ăn đi Út, mì nguội bây giờ.');
    d.e.emit('hupmi', table, -1); yield* t.wait(1.5);
    // Dark; the fan runs down; only the rain is left. Then the rain stops too.
    h.set('cupdien'); d.e.emit('cupdien', table, -1); t.emote('giat', Object.values(D), 1.2); yield* t.wait(1.8); yield* t.say('ut', 'Cúp điện rồi.'); yield* t.say('anh', 'Anh có cái bật lửa đây.'); d.e.emit('batlua', D.anh, -1); yield* t.wait(0.3); h.set('lua'); yield* t.wait(0.9);
    const knock = function* () { for (let k = 0; k < 3; k++) { h.set('rung'); d.e.emit('gosan', table, -1); yield* t.wait(0.42); } yield* t.wait(0.3); h.clear('rung'); };
    h.set('imang'); d.e.emit('imang', table, -1); yield* t.wait(1.1); yield* knock(); t.emote('giat', Object.values(D), 1.4); yield* t.wait(0.9);
    yield* t.say('ut', 'Có ai gõ cửa.'); yield* t.wait(0.3); yield* knock(); yield* t.wait(0.5); yield* t.say('anh', 'Không phải ngoài cửa. Tiếng gõ ở dưới sàn nhà.'); t.closeUp({x: table.x, y: table.y + 6}, 1.65); yield* t.wait(1);
    yield* t.say('tiengdat', 'Có ai ở trên đó không?'); t.emote('run', Object.values(D), 2); yield* t.wait(0.9);
    yield* talk(t, [['anh', 'Ban đêm nghe ai gọi thì đừng trả lời. Ở quê ai cũng dặn vậy.'], ['ut', 'Nhưng lỡ người ta cần giúp thật thì sao?']]);
    const k = yield* t.ask('toi', 'Có tiếng người hỏi ở dưới sàn nhà. Làm gì bây giờ?', ['“Ai ở dưới đó vậy?”', '“Im lặng, đừng trả lời.”']);
    if (k) { yield* t.wait(1.6); yield* knock(); }
    yield* t.say('tiengdat', k ? 'Không có ai thật sao? Tôi gõ cả đêm rồi, vợ tôi nằm đây không tỉnh lại.' : 'Có người hả? Làm ơn giúp tôi với, vợ tôi nằm đây không tỉnh lại.'); yield* t.wait(0.5);
    yield* t.say('ut', 'Hồi ba má đi, tối nào em cũng đứng ở cửa mà gọi. Không có ai trả lời em hết.'); t.emote('im', D.anh, 1.8); yield* t.wait(1.3);
    yield* t.say('ut', 'Dạ, có tụi con ở đây!'); h.set('hesang'); d.e.emit('sansang', table, -1); t.emote('giat', D.anh, 1.6); yield* t.wait(1.1); yield* t.say('anh', 'Út, nắm tay anh!'); yield* t.wait(0.3);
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
    const d = t.d, R = h.H.rooms.gieng; for (const w in h.dolls) t.gone(h.dolls[w]); h.dolls = {}; h.clear('cupdien', 'imang', 'hesang', 'rung', 'cuasan', 'lua'); h.set('dangroi');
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
  // The old law of the place is cut into a slab; the last line is of a later hand.
  const LUAT = ['Đây là Hầm Nhập Môn. Sau cánh cửa này là chín gian, gian nào cũng có một ngọn đèn bị khoá nắp.', 'Làm xong việc của gian nào thì nắp đèn gian đó mở. Thắp đèn lên thì cửa sang gian sau mở theo.', 'Chỗ nào đèn còn sáng thì quái không vào được. Qua đủ chín gian là tới Trạm Đèn, ở đó có xe đón.'], THEM = 'Đi hai người thì phải ra đủ hai người.';
  function* BIA(t) { yield* t.say('bia', ...LUAT); yield* t.say('vach', THEM); }
  function* KHO(t, h) {
    const d = t.d; for (const w in h.dolls || {}) t.gone(h.dolls[w]); h.dolls = {}; h.apart = new Set(); h.clear('dangroi', 'den_kho', 'nap_kho', 'mokho'); h.gather('kho', 6.5, 6.4); for (const w of ['ut', 'anh']) doll(t, h, w, 'kho', ...LIE[w], 'guc', w === 'ut' ? 0 : Math.PI); h.set('trongkho', 'toi');
    { const q = h.pt('kho', 6.5, 6.9); t.closeUp({x: q.x, y: q.y}, 1.3); } yield* t.wait(0.5); yield* t.wake(0.8); yield* t.wait(0.4); yield* t.say('ke', 'Hai anh em rơi xuống một đống rơm.'); yield* t.wait(0.5); t.backOff();
    // She is up first and at his side.
    const U = wakeUp(t, h, 'ut'), a = h.pt('kho', ...LIE.anh); t.pin(U, 30); t.emote('hoi', U, 1.1); yield* t.wait(0.8); yield* t.run(U, a.x - 32, a.y + 2, 260); const A = wakeUp(t, h, 'anh', Math.PI); h.put(A, a.x, a.y); t.pin(A, 30); t.closeUp({x: a.x - 12, y: a.y - 14}, 1.6); yield* t.wait(0.35); yield* t.run(U, a.x - 21, a.y + 1, 240); t.grip(U, 'om', A); d.e.emit('omnhau', U, -1); yield* t.wait(0.4); aim(A, Math.PI); t.grip(A, 'om', U); yield* t.wait(0.6);
    yield* talk(t, [['ut', 'Anh có sao không?'], ['anh', 'Anh không sao. Rơm dày lắm, còn em?'], ['ut', 'Em cũng không sao.']]); yield* t.wait(0.3); t.let(U); t.let(A); t.pin(U, 20); t.pin(A, 20); t.backOff(); t.emote('hoi', [A, U], 1.4); yield* t.wait(0.9);
    yield* talk(t, [['anh', 'Đây là đâu vậy?'], ['ut', 'Em không biết. Tối quá, em không thấy gì hết.']]); yield* t.wait(0.3);
    // The one little light they have; whoever plays goes and looks for a bigger one.
    const hai = lead(t) === 'anh'; yield* t.say('anh', hai ? 'Cái bật lửa vẫn còn trong tay anh. Để anh tìm coi có đèn không.' : 'Cái bật lửa vẫn còn đây. Em cầm đi tìm đèn đi, anh đi sát sau lưng em.'); if (!hai) { aim(A, Math.PI); t.grip(A, 'cao', U); yield* t.wait(0.5); t.let(A); } d.e.emit('batlua', t.me, -1); h.set('lua'); yield* t.wait(0.4); t.let(U); t.let(A); h.apart = new Set(); t.lesson('xem');
    yield* THAP(t, h, 'kho', {goal: 'Tìm cây đèn trong bóng tối', why: 'Tối quá, không biết xung quanh có gì.'}); t.lesson(); h.clear('lua');
    // The torches of the room catch from it, one after the other: how large it is, and how old.
    const m = mouth(h, 'kho'), P = [A, U]; for (const p of P) t.pin(p, 40); t.v.look = {x: m.x, y: m.y + 60}; for (let k = 1; k <= 4; k++) { h.set('duoc' + k); d.e.emit('chamduoc', {x: m.x + [-186, 218, -314, 346][k - 1], y: m.y}, -1); yield* t.wait(0.42); } h.clear('toi'); t.emote('giat', P, 1.4); yield* t.wait(1.1);
    yield* t.say('ut', 'Có chữ khắc trên bia đá kìa anh Hai.'); wall(t, h, 'kho', 8.3); yield* t.wait(0.5); yield* t.say('bia', ...LUAT); yield* t.say('ut', 'Dưới cùng có người viết thêm bằng than.'); yield* t.say('vach', THEM); t.v.look = null; yield* t.wait(0.3);
    yield* talk(t, [['ut', 'Vậy là có người từng đi qua đây rồi.'], ['anh', 'Đèn tắt hết, bụi phủ dày như vậy, chắc cũng lâu lắm rồi.']]);
    // The way in opens. The one who called is still at it, and he is not alone in there.
    look(t, m, 0.6); h.set('mokho'); d.e.emit('mocuada', m, -1); yield* t.wait(1.2); yield* GO(t, h, {x: m.x, y: m.y - 200}); yield* t.say('ut', 'Anh nghe không? Người đó vẫn còn gõ, ở sâu trong kia.'); d.e.emit('gamxa', m, -1); t.emote('giat', P, 1.3); yield* t.wait(1.4); yield* t.say('anh', 'Còn có tiếng gầm nữa. Chưa chắc người gọi mình là người đâu Út.'); t.v.look = null;
    const k = yield* t.ask('toi', 'Đường ra duy nhất là đi qua chín gian. Tính sao bây giờ?', ['“Tìm người đang gọi trước đã.”', '“Tìm đường về nhà trước đã.”', '“Lỡ đó không phải là người thì sao?”']);
    yield* t.say('ban', ['Ừ. Mình trả lời người ta rồi thì phải tới.', 'Đường về cũng đi ngang chỗ đó. Vậy là gặp được người ta luôn.', 'Không phải người thì mình chạy. Còn là người thì họ đang chờ mình.'][k]);
    const heap = h.pt('kho', 6.5, 4.2); t.v.look = heap; h.set('chon'); yield* t.wait(0.5); yield* t.say('anh', 'Đi tay không thì không được. Đống đồ này chắc có món dùng được.'); t.v.look = null; h.apart = new Set(); t.let(A); t.let(U); t.also(CHI(t, h));
  }
  // What the tag of each says, and what the hand finds out. Nothing here is a joke about somebody: every one of them is the right thing for another hand.
  const MON = {
    lao: ['Thẻ ghi: “Ném được rất xa.” Trong này hẹp quá, xoay một cái là quẹt trúng tường.', 'keng'], khien: ['Thẻ ghi: “Che được cho cả người đi cạnh.” Nặng quá, mình nhấc không nổi.', 'uych'],
    kiem: ['Thẻ ghi: “Bén lắm, tập quen tay rồi hãy dùng.” Mình chưa cầm kiếm bao giờ.', 'xoet'], roi: ['Thẻ ghi: “Nó chỉ nghe một người.” Mình kéo dây mà nó không nhúc nhích.', 'cach'],
    vong: ['Thẻ ghi: “Ném đi thì tự bay về.” Suýt nữa nó trúng vào tay mình.', 'vuvu'], drone: ['Thẻ ghi: “Tôi tự ráp, còn bay tốt.” Nó kêu tít tít rồi đáp xuống. Mình không biết lái.', 'tittit']
  }, NOI = ['Món nào cũng có thẻ. Người ta để lại cho mình thật.', 'Không hợp tay thì đặt xuống, tìm món khác đi.', 'Chủ của mấy món này chắc đều ra được rồi nên mới để lại.'];
  function* THU(t, h, by, first) {
    const d = t.d, m = h.H.rooms.kho.things.filter(q => q.m && 'vk_' + q.m === q.id).sort((a, b) => gap({x: a.sx, y: a.sy}, by) - gap({x: b.sx, y: b.sy}, by))[0].m, [text, tone] = MON[m];
    t.grip(by, 'vk_' + m); d.e.emit('nhacvk', by, -1, m); yield* t.wait(0.5); d.e.emit('thuvk', by, -1, tone); if (m === 'khien') t.emote('im', by, 1.2); else if (m === 'vong') t.emote('giat', by, 1); t.pop(by, text); yield* t.wait(m === 'drone' ? 2.2 : 1.9); d.e.emit('datxuong', by, -1); t.let(by);
    if (first) { h.tried = (h.tried || 0) + 1; if (h.tried % 2) ban(t, NOI[(h.tried >> 1) % 3]); }
  }
  // After three of them, or a while, the other one has found something at the bottom of the heap.
  function* CHI(t, h) {
    for (let u = 0; u < 42 && (h.tried || 0) < 3; u += h.busy ? 0 : t.dt) { if (h.has('cosung')) return; yield; } yield* t.wait(1); if (h.has('cosung')) return;
    const w = other(lead(t)), b = one(t, w), say = () => t.bark(w, w === 'ut' ? 'Anh Hai ơi, lại đây coi! Dưới đáy đống này có hai khẩu súng.' : 'Út ơi, lại đây coi! Dưới đáy đống này có hai khẩu súng.');
    if (b?.bot) { h.apart.add(b); const q = h.pt('kho', 7.3, 5.6); while (h.busy) yield; yield* t.run(b, q.x, q.y, 200); aim(b, -Math.PI / 2); t.pin(b, 90); t.grip(b, 'cao'); } say(); for (let u = 0; !h.has('cosung'); u += h.busy ? 0 : t.dt) { if (u > 26) { u = 0; say(); } yield; }
  }
  // The two guns; and what the hands do with them. Two pale shapes roll out from under the heap first: whoever held these before did it every seven nights.
  function* SUNG(t, h, by) {
    const d = t.d, A = one(t, 'anh') || by, U = one(t, 'ut') || by, a = h.pt('kho', 6, 5.5), u = h.pt('kho', 7, 5.5), heap = h.pt('kho', 6.5, 4.6), P = [A, U].filter((p, k, l) => l.indexOf(p) === k); h.own = true; t.goal(''); for (const p of P) { t.let(p); h.apart.add(p); }
    t.also(t.run(U, u.x, u.y, 210)); yield* t.run(A, a.x, a.y, 210); yield* t.until(() => gap(U, u) < 4, 3); for (const p of P) { aim(p, -Math.PI / 2); t.pin(p, 60); } t.closeUp({x: heap.x, y: heap.y + 30}, 1.45); yield* t.wait(0.4);
    yield* talk(t, [['ut', 'Anh Hai, trên báng súng có khắc một trái bong bóng. Giống y súng ở quầy của ba má.'], ['anh', 'Hai khẩu luôn, một đỏ, một xanh. Có thẻ nữa kìa.'], ['the', 'Súng của tụi tôi, để đây cho ai cần. Hai khẩu đi chung một cặp, đừng tách ra.']]);
    for (const p of P) t.grip(p, 'keo', {kind: '', x: heap.x}); d.e.emit('keotu', heap, -1); h.set('lac'); yield* t.wait(0.75); d.e.emit('keotu', heap, -1); yield* t.wait(0.55); for (const p of P) t.let(p); h.set('cosung'); for (const p of P) { full(p); t.pin(p, 60); aim(p, -Math.PI / 2); } d.e.emit('nhatdo', by, -1, 'sung'); yield* t.wait(0.7); t.emote('giat', P, 1); d.e.emit('dongdo', heap, -1); yield* t.wait(0.65);
    // The heap comes down on them, and stops in mid-air: there is one key to press.
    h.set('biet', 'sap'); t.closeUp({x: heap.x, y: heap.y + 44}, 1.35); const was = new Set(), keys = () => { for (const p of P) if (!p.bot && t.keys?.[num(t, p)]?.skill) was.add(p); return real(t).length > 0 && real(t).every(p => was.has(p)); };
    d.e.emit('dungim', heap, -1); h.set('hinhbong'); t.lesson('lan', {big: true}); yield* t.still(keys, 9); t.lesson(); t.free();
    for (const p of P) rollTo(t, p, Math.PI / 2 + (p === A ? 0.42 : -0.42)); h.clear('sap', 'lac', 'hinhbong'); h.set('dosap'); d.e.emit('dosap', heap, -1); t.backOff(); yield* t.wait(0.62); for (const p of P) { t.pin(p, 40); aim(p, -Math.PI / 2); } t.emote('giat', P, 1.4); yield* t.wait(0.7);
    d.e.emit('nangluc', t.me, -1, 'lan'); yield* t.wait(3);
    yield* t.say('toi', (lead(t) === 'anh' ? 'Anh' : 'Em') + ' đâu có biết lăn. Tay vừa cầm súng là chân tự lăn.'); yield* talk(t, [['ut', 'Lúc nãy có hai cái bóng lăn ra trước tụi mình. Anh có thấy không?'], ['anh', 'Có. Mặt sau tấm thẻ còn một dòng nữa, để anh đọc.'], ['the', 'Vũ khí nhớ tay của người cầm nó trước. Chân tay có tự cử động thì cũng đừng sợ.']]); t.emote('im', P, 1.5); yield* t.wait(1);
    yield* t.say('anh', 'Vậy là chủ cũ của hai khẩu này né giỏi lắm. Đi thôi, mình đi tìm người gọi.');
    h.set('xongkho'); d.e.emit('cuada', mouth(h, 'kho'), -1); for (const p of P) { t.let(p); h.apart.delete(p); } h.own = false;
  }
  function* XUONG(t, h, by) { t.d.e.emit('buocxa', by, -1); yield* t.lids(1, 0.6); h.set('het'); yield* t.wait(0.3); yield* t.turn(1); }

  const land = id => { Places.MAKE[id] = () => Explore.board(id, id); Land.LANDS[id] = {name: 'Hầm Nhập Môn', theme: id, trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true}; }; land('nhatro'); land('nhapmon');
  S.nhapmon1 = function* (t, d) {
    begin(t); const h = new Explore.House(t, d, 'nhatro'); d.s.dg.flags = 3; h.apart = new Set();
    // Whoever comes back finds themselves where it matters: with the guns in the hand, at the heap, or at supper once more.
    if (h.has('xongkho')) { h.gather('kho', 6.5, 5.9); yield* t.wait(0.5); yield* t.lids(0, 0.9); }
    else if (h.has('trongkho')) { h.clear('cosung', 'biet', 'lac', 'sap', 'dosap', 'toi', 'dangroi', 'u_sung', 'hinhbong', 'lua'); h.set('chon', 'den_kho', 'nap_kho', 'mokho', 'duoc1', 'duoc2', 'duoc3', 'duoc4'); h.gather('kho', 6.5, 6.4); yield* t.wait(0.5); yield* t.lids(0, 0.9); yield* t.say('ban', 'Mình tìm một món cầm theo đi. Trong hầm có tiếng gầm.'); t.also(CHI(t, h)); }
    else { h.f.clear(); h.write(); h.gather('phong', 2.9, 3.1); h.busy++; yield* PHONG(t, h); h.busy--; }
    yield* h.run();
  };

  // ==== 4 · The nine rooms ================================================================================
  // One room, one thing: what is written there, the task, the lamp, what the light brings back, the door. Everybody is brought in and the way back
  // shuts; after a fall the same task begins again (n: how often it has been tried). SAU: what the two say to each other once the lamp burns.
  const NGA = ['Quái không dám lại gần chỗ có đèn. Mình nghỉ một chút rồi làm lại.', 'Thở một chút đi, rồi mình đi tiếp.', 'Từ từ thôi. Không ai bỏ ai lại hết.'];
  function* GIAN(t, h, id, run) {
    const d = t.d, R = h.H.rooms[id], x = id === 'ten' ? 1.6 : IN[id], late = d.heroes.filter(p => h.room(p) !== id); let n = h.has('vao_' + id) ? 1 : 0;
    h.up(); if (late.length) h.gather(id, x, R.h - 1.6, late); h.apart = new Set(); h.clear('nap_' + id, 'den_' + id); if (id === 'cuu') h.set('nap_cuu'); h.set('vao_' + id); d.s.dg.flags = 3; h.fell = false; h.own = true; t.goal(''); t.shush();
    h.nest = {room: id, x, y: R.h - 1.8, say: function* () { yield* t.say('ban', NGA[Math.min(2, (t.bag.bed = (t.bag.bed || 0) + 1) - 1)]); }}; d.camp = {...h.pt(id, x, R.h - 1.8)};
    for (; !(yield* run(t, h, n)); n++) { h.fell = false; d.s.dg.flags = 3; }
    t.lesson(); t.goal(''); t.v.look = null; for (const p of d.heroes) if (p.hop) t.let(p); h.apart = new Set(); h.up();
    if (id !== 'san') { if (!h.has('den_' + id)) yield* SANG(t, h, id); yield* t.wait(0.3); yield* SAU[id](t, h); }
    h.set('xong_' + id); d.e.emit('mocuada', mouth(h, id), -1); h.own = false;
  }
  // The party went down outside a proper fight (explore.js: fight): once more from the start of the task.
  function* fallen(t, h) { h.lock = ''; yield* h.bed('nga'); return false; }
  const SAU = {
    *bong(t) { yield* talk(t, [['anh', 'Ba cũng hay nói câu này với anh.'], ['ut', 'Chắc ai dạy bắn cũng nói vậy.']]); },
    *chuong(t, h) { yield* t.say('ut', 'Vậy là có hai vợ chồng từng ở đây.'); yield* GO(t, h, mouth(h, 'chuong')); yield* talk(t, [['ut', 'Có tiếng gõ nữa kìa. Giống y tiếng ở dưới sàn nhà mình.'], ['anh', 'Chưa chắc là người đâu. Em đi sát sau lưng anh.']]); },
    *ten(t) { yield* talk(t, [['ut', 'Giống hai cái bóng lúc nãy. Người ta lăn qua đây hoài nên súng cũng nhớ luôn.'], ['anh', 'Vậy hai khẩu này là của họ rồi.']]); },
    *quai(t, h) {
      const q = mouth(h, 'quai'); t.d.e.emit('goxa', q, -1); yield* t.wait(0.7); yield* t.say('tienggo', 'Có ai tới đó không? Làm ơn nhanh lên.'); yield* t.say('ut', 'Dạ, tụi con đang tới! Chú ráng chờ một chút.');
      yield* talk(t, [['anh', 'Em tin đó là người thật sao?'], ['ut', 'Người ta lo cho vợ mình mà anh Hai. Quái đâu có biết lo cho ai.']]);
    },
    *vach(t) { yield* t.say('ut', 'Quầy hội chợ gì vậy anh Hai?'); t.emote('im', sib(t), 1.4); yield* t.wait(1); yield* t.say('anh', 'Hội chợ nào mà không có quầy. Đi tiếp thôi Út.'); },
    *thung(t) { yield* t.say('ut', 'Anh Hai, chữ này giống chữ của má dưới tấm hình ở nhà.'); t.emote('im', one(t, 'anh'), 1.8); yield* t.wait(1.3); yield* talk(t, [['anh', 'Má mất mười hai năm rồi Út. Nét chữ giống nhau thôi.'], ['ut', 'Dạ.']]); },
    *cuu() {},
    *thi(t) { yield* t.say('ut', 'Y như câu anh Hai mới nói hồi nãy.'); t.emote('im', one(t, 'anh'), 1.6); yield* t.wait(1.3); yield* t.say('anh', 'Đi thôi, còn một gian nữa.'); }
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
        const far = this.far(), late = this.stage > 1, move = this.choose({dong: far < 230 ? 3 : 1, mo: far < 360 ? 3 : 1, da: 2, lao: 2.2, phan: late ? 2.4 : 0}); p.guise = 1 + ['dong', 'mo', 'da', 'lao', 'phan'].indexOf(move);
        if (move === 'dong') {   // both leaves slam, and the floor shakes round it
          yield* this.approach(120, {max: 2.2, los: false}); say('Nó sắp đập xuống, chạy ra xa đi!'); const t = late ? 0.78 : 0.95, m = this.mark({k: 'circle', x: p.x, y: p.y, r: 134, d: t}); yield* this.pose(ACT.wind, t, () => { m.x = p.x; m.y = p.y; });
          d.circle(this, p.x, p.y, 134, 13, 90); d.e.emit('dongcuada', p, this.slot); if (late) this.ring(8, 150, 6, 'manh', {rad: 6, life: 1.6}); yield* this.pose(ACT.strike, 0.32);
        } else if (move === 'mo') {   // a gust out of the dark behind it; while it stands open one can shoot right in
          say('Có gió thổi ra, né sang bên đi!'); const a = this.toward(), t = late ? 0.75 : 0.9; this.mark({k: 'cone', x: p.x, y: p.y, a, r: 340, w: 0.6, d: t}); yield* this.pose(ACT.wind, t, () => this.face(a, 9));
          for (const q of d.cone(this, p.x, p.y, a, 340, 0.6, 7, 0)) d.push(q, a, 150); d.e.emit('mocuada', p, this.slot); this.mouth = true; this.fed = false; p.act = ACT.strike; this.onOpen?.(); yield* this.pose(ACT.strike, 1.5); this.mouth = false;
        } else if (move === 'da') {   // rings of broken stone
          say('Coi chừng đá văng!'); yield* this.pose(ACT.wind, 0.7, () => this.face(this.toward(), 5)); const from = Math.random() * 6; for (let k = 0; k < (late ? 3 : 2); k++) { this.ring(10, 140, 6, 'manh', {rad: 6, life: 2.4}, from + k * 0.314); yield* this.pose(ACT.strike, 0.5); }
        } else if (move === 'lao') {   // straight across the room, into the wall
          say('Nó sắp lao tới, tránh đường đi!'); const a = yield* this.aim(late ? 0.8 : 1, 760, this.r, {wall: true}), wall = yield* this.dash(a, 470, 820, 13, {knock: 80}); if (wall) { d.e.emit('dap', p, this.slot); yield* this.stun(1.7); }
        } else { for (let k = 0; k < 3; k++) { yield* this.pose(ACT.wind, 0.34, () => this.face(this.toward(), 8)); this.shot(this.toward(), 300, 7, 'manh', {rad: 6, life: 2.6}); d.e.emit('nem', p, this.slot); yield* this.pose(ACT.strike, 0.14); } }
        p.guise = 0; yield* this.rest(late ? 0.65 : 0.9);
      }
    },
    *thachmonStage() { this.p.guise = 0; const d = this.d; if (d.t) { d.t.shush(); ban(d.t, this.stage < 3 ? 'Đèn bên trong yếu lắm rồi, nó đánh loạn lên kìa!' : 'Nó sắp quỳ xuống rồi, ráng thêm chút nữa!', 1.8); } d.e.emit('dongcuada', this.p, this.slot); yield* this.pose(ACT.stun, 0.8); }
  });

  // ---- 1. Wooden discs on ropes, painted like balloons: what they have shot at since they were little. Five hang still, then five swing.
  function blow(t, h, room, paths) {
    const d = t.d, R = h.H.rooms[room], alone = !real(t).length || t.auto; d.e.emit('habia', mouth(h, room), -1);
    return paths.map((flow, k) => { const q = flow(0), m = d.spawn('bongbong', q.x, R.Y0 + 26); if (m) { m.flow = flow; m.deaf = !alone; m.hot = alone; m.p.guise = k % 5; } return m; }).filter(Boolean);   // deaf: the machine's hero leaves them to whoever plays
  }
  function* BONG(t, h, n) {
    const d = t.d, at = (x, y) => h.pt('bong', x, y), P = real(t).length ? real(t) : d.heroes, b = sib(t);
    if (!n) { yield* t.wait(0.4); yield* doc(t, h, 'bong'); yield* t.say('ut', 'Phía dưới còn chữ mà bị sương che mất rồi.'); }
    { const q = h.pt('bong', 11.2, 0.75), me = t.me; t.goal('Kéo sợi dây bên phải'); t.why('Kéo dây thì bia gỗ mới hạ xuống.'); if (t.auto || me.bot) { yield* t.run(me, q.x, q.y + 8, 230); me.hop = null; } const by = (yield* t.use({id: 'day', x: q.x, y: q.y, r: 62, act: 'Kéo sợi dây', lit: 'daykeo'})).by || me; t.goal(''); t.grip(by, 'cao', {kind: '', x: q.x}); d.e.emit('keoday', q, -1); yield* t.wait(0.7); t.let(by); }
    const count = L => L.filter(m => !m.gone).length, shoot = (L, ...first) => { let left = L.length; return tries(t, () => { const k = count(L); if (k < left) { t.learnt(left - k); left = k; } return !k; }, [...first,
      function* () { const m = L.find(q => !q.gone); if (!b?.bot || !m) return; ban(t, b.tankId === 'red' ? 'Để anh bắn thử một tấm cho em coi.' : 'Để em bắn thử một tấm cho anh coi.'); yield* t.wait(0.6); for (let k = 0; k < 3 && !m.gone; k++) { yield* shootAt(t, b, angle(b, m.p)); yield* t.wait(0.9); } },
      function* () { ban(t, 'Dây mục hết rồi, mấy tấm còn lại tự rớt xuống kìa.'); for (const m of L) if (!m.gone) { d.e.emit('noibong', m.p, -1); d.remove(m); yield* t.wait(0.16); } }], {mark: () => count(L)}); };
    const five = function* (paths, goal, why) { t.v.look = {...at(7, 2.6)}; yield* t.wait(0.3); const L = blow(t, h, 'bong', paths); yield* t.wait(1.2); t.v.look = null; t.goal(goal); t.why(why); t.lesson('ban', {n: 5}); return L; };   // one sees them come down
    { const L = yield* five([[3, 3.3], [5, 2.6], [7, 3.5], [9, 2.6], [11, 3.3]].map(([x, y]) => { const q = at(x, y); return u => ({x: q.x, y: q.y + Math.sin(u * 2 + x) * 5}); }), 'Bắn trúng năm tấm bia gỗ', 'Vào sâu hơn là gặp quái thật. Tập cho quen tay đã.'); if (!n) t.bark('ut', 'Bia vẽ hình bong bóng. Giống quầy của nhà mình quá.', 2.6); yield* shoot(L, 'Lại gần thêm chút nữa rồi bắn. Đạn bay thẳng, gần thì dễ trúng.'); }
    t.lesson(); yield* t.wait(0.5); yield* t.say('ban', 'Súng này có năm viên, hết thì nó tự nạp. Lúc nào rảnh tay thì nạp sẵn đi.');
    if (P.some(p => p.mag && p.ammo < p.mag && !(p.reload > 0))) { t.goal('Nạp đạn'); t.why('Vào chỗ có quái mà súng còn một viên thì nguy hiểm lắm.'); t.lesson('nap', {n: 1}); yield* tries(t, () => P.some(p => p.reload > 0) || P.every(p => p.ammo >= (p.mag || 0)), [function* () { for (const p of P) t.e.startReload(p, num(t, p)); }], {every: 9}); t.learnt(); yield* t.wait(0.9); }
    ban(t, 'Còn năm tấm nữa. Mấy tấm này lắc qua lắc lại.', 2.2);
    yield* shoot(yield* five([0, 1, 2, 3, 4].map(k => { const q = at(3 + k * 2, 3 + (k % 2) * 1.2); return u => ({x: q.x + Math.sin(u * 0.62 + k * 1.3) * 120, y: q.y + Math.sin(u * 1.1 + k * 2) * 46}); }), 'Bắn trúng năm tấm bia đang lắc', 'Quái không đứng yên cho mình bắn đâu.'), 'Nhắm vào chỗ nó sắp lắc tới, đừng nhắm vào chỗ nó đang ở.');
    t.lesson(); yield* t.wait(0.4); return true;
  }

  // ---- 2. What only these two guns do: a shot comes back off a wall. By the first bell somebody has marked where to stand and where to aim; by the second one the mist hides it.
  function* CHUONG(t, h, n) {
    const d = t.d, B = BELL.map(q => h.pt('chuong', q.x, q.y)), foot = [h.pt('chuong', 5.75, 4.12), h.pt('chuong', 8.25, 4.12)], b = d.heroes.find(p => p.bot), rung = k => h.has('reng' + k); h.clear('reng0', 'reng1', 'phan1');
    // A bell rings when a shot reaches it; there is no straight way there.
    t.also((function* () { while (!h.has('xong_chuong')) { for (const o of t.s.bullets) if (!o.foe && o.owner >= 0 && o.owner < d.heroes.length) B.forEach((q, k) => { if (!rung(k) && Math.hypot(o.x - q.x, o.y - q.y) < 40) { h.set('reng' + k); d.e.emit('reng', q, -1); t.learnt(); } }); yield; } })());
    const show = k => function* () { if (!b) return; h.apart.add(b); const f = foot[k], s = b === t.me ? 0 : k ? -26 : 26; yield* t.run(b, f.x + s, f.y + (s ? 10 : 0), 220); for (let i = 0; i < 5 && !rung(k); i++) { const a = (242 + [0, 3, -3, 5, -5][i]) * Math.PI / 180; yield* shootAt(t, b, k ? Math.PI - a : a); yield* t.until(() => rung(k), 1.6); full(b); } b.hop = null; h.apart.delete(b); };
    const ring = k => function* () { if (rung(k)) return; d.e.emit('dap', B[k], -1); h.set('reng' + k); d.e.emit('reng', B[k], -1); ban(t, 'Có cục đá trên tường rớt trúng cái chuông rồi.'); yield; };
    if (!n) { yield* t.wait(0.4); yield* doc(t, h, 'chuong'); look(t, B[0], 0.7); yield* t.wait(0.5); yield* t.say('ban', 'Cái chuông treo sau bức vách, bắn thẳng thì không tới.'); t.v.look = null; }
    t.goal('Bắn đạn nảy cho trúng cái chuông'); t.why('Đạn đụng tường thì dội lại, tới được chỗ bắn thẳng không tới.'); t.lesson('nay', {n: 1}); if (t.auto || t.me.bot) yield* show(0)();
    yield* tries(t, () => rung(0) || rung(1), ['Đứng đúng lên dấu chân đã, rồi bắn vào dấu X. Đừng bắn vào vách.', show(0), ring(0)], {every: 20}); yield* t.wait(1.2); const k = rung(0) ? 1 : 0;
    if (!rung(k)) {
      look(t, B[k], 0.7); yield* t.wait(0.6); if (!n) yield* talk(t, k ? [['ut', 'Còn một cái nữa ở bên kia. Bên đó không thấy dấu nào hết.'], ['anh', 'Chắc sương che mất rồi. Mình tự tìm chỗ đứng đi.']] : [['ut', 'Còn cái chuông bên này nữa.']]); t.v.look = null; t.goal('Bắn trúng cái chuông thứ hai'); t.why('Tự tìm chỗ đứng và chỗ tường để đạn dội vào.'); t.lesson('nay2', {n: 1}); if (t.auto || t.me.bot) yield* show(k)();
      yield* tries(t, () => rung(k), ['Bên này giống hệt bên kia, chỉ lật ngược lại thôi.', function* () { if (!h.set('phan1')) return; d.e.emit('suongtan', B[1], -1); ban(t, 'Sương tan bớt rồi. Bên này cũng có dấu X kìa.'); yield; }, show(k), ring(k)], {every: 20});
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
    if (!n) { yield* t.wait(0.4); yield* doc(t, h, 'ten'); yield* t.say('anh', 'Đi bộ qua thì bị tên đẩy lại. Lăn xuyên qua đi.'); }
    t.goal('Lăn qua ba màn tên'); t.why('Lúc đang lăn thì tên không trúng được.'); t.lesson('lanqua', {n: 3}); for (const p of d.heroes) if (p.bot) t.also(cross(p, R.Y0 + (p === b ? 4.4 : 3.3) * T, t.auto || !real(t).length));
    const help = ['Đứng sát màn tên rồi mới lăn. Đứng xa quá thì chưa qua hết đã dừng.', function* () { if (!b?.bot) return; ahead = least() + 1; ban(t, b.tankId === 'red' ? 'Để anh lăn trước cho em coi.' : 'Để em lăn trước cho anh coi.'); }, function* () { ban(t, 'Tên ngừng rồi kìa, chắc máy bị kẹt. Đi qua lẹ lên!'); h.set('ngungten'); }];
    for (let got = 0; got < 3;) {
      yield* tries(t, () => least() > got, help, {every: 15}); h.clear('ngungten'); got = least(); if (got === 1) ban(t, 'Lăn xong chân mỏi lắm, chờ sáu giây mới lăn được nữa.');
      if (got < 2) t.learnt(); else if (got === 2) { ban(t, 'Lăn xong là súng đầy đạn lại. Vậy bắn hết đạn rồi hãy lăn.'); t.lesson('lannap', {n: 1}); } else t.learnt();
    }
    yield* t.until(() => !b?.bot || over(b) === 3, 6); h.set('ngungten'); yield* t.wait(0.5); t.lesson(); return true;
  }

  // ---- 4. The first real ones: they have crept in since the lamp went out.
  function* QUAI(t, h, n) {
    const d = t.d, q = h.pt('quai', 10.6, 3.4);
    if (!n) { yield* t.wait(0.4); yield* doc(t, h, 'quai'); look(t, q, 0.6); d.e.emit('lepbep', q, -1); yield* t.wait(0.8); yield* t.say('ut', 'Anh Hai ơi, trong góc có con gì nhúc nhích kìa.'); t.v.look = null; yield* t.say('anh', 'Cửa sau lưng đóng lại rồi. Phải đánh thôi, em đứng sát anh.'); }
    if (!(yield* h.fight('quai', [['nhot', 'nhot'], ['doi', 'doi', 'cung', 'nhot']], {text: 'Hạ hết quái trong gian này', why: 'Còn quái thì nắp đèn chưa mở.', each: k => k ? ban(t, 'Con cầm cung đứng bắn từ xa, hạ nó trước đi!') : t.bark('ut', 'Con gì tròn tròn mà biết nhảy kìa!')}))) return false;
    yield* t.wait(0.5); yield* t.say('ban', 'Lúc không trúng đòn thì giáp tự đầy lại. Máu thì không, nên phải biết né.'); return true;
  }

  // ---- 5. The red on the floor. The wooden man was carved for whoever comes new.
  function* VACH(t, h, n) {
    const d = t.d, c = h.pt('vach', 7, 3.7), m = d.spawn('mocnhan', c.x, c.y); if (!m) return true; m.hot = true; let hits = 0, all = 0; h.lock = 'vach'; h.write();
    const teach = () => { t.goal('Né ba đòn của Mộc Nhân'); t.why('Né được ba đòn thì nó choáng.'); t.lesson('ne', {n: 3}); };
    m.onMiss = () => { hits = 0; t.learnt(); }; m.onHit = () => { hits++; all++; if (hits === 3) ban(t, 'Đứng yên là trúng đòn. Thấy đỏ dưới chân thì bước ra liền.'); if (all >= 9) { all = 0; m.miss = 3; ban(t, 'Khớp gỗ của nó kẹt rồi kìa.'); } };
    let once = false; m.onDizzy = () => { t.lesson('ban'); t.goal('Bắn Mộc Nhân lúc nó choáng'); t.why('Lúc quái choáng thì trúng đòn đau hơn.'); if (!once) ban(t, 'Nó choáng rồi, bắn đi! Lúc này nó trúng đòn đau hơn nhiều.'); once = true; }; m.onUp = teach;
    yield* t.wait(0.6); if (!n) yield* doc(t, h, 'vach'); teach(); m.awake = true;
    // Whoever does not shoot at all is not kept here for ever.
    for (let u = 0; !m.gone && !h.fell; u += t.dt) { if (u > 75) { u = -999; ban(t, 'Nó cũ quá rồi, tự gãy luôn kìa.'); m.guarded = false; d.e.damage(m.slot, -1, 9999, {base: true, pierceArmor: true}); } yield; }
    if (h.fell) { if (!m.gone) d.remove(m); return yield* fallen(t, h); }
    h.lock = ''; d.s.marks = []; t.lesson(); t.goal(''); h.write(); d.heal(0.5); yield* t.wait(0.7); yield* t.say('ban', 'Con nào trước khi đánh cũng có vệt đỏ dưới đất. Nhìn đất nhiều hơn nhìn quái.'); return true;
  }

  // ---- 6. What stands about in a room fights too: a red barrel, spikes in the floor.
  const restock = (d, k) => { if (d.s.dg.gone[k] === '1') { d.s.dg.gone = d.s.dg.gone.slice(0, k) + '0' + d.s.dg.gone.slice(k + 1); Dungeon.sync(d.s); d.e.emit('roi', d.plan.props[k], -1); } };
  function* THUNG(t, h, n) {
    const d = t.d, R = h.H.rooms.thung, own = d.plan.props.map((p, k) => k).filter(k => { const p = d.plan.props[k]; return p.x > R.X0 && p.x < R.X1 && p.y > R.Y0 && p.y < R.Y1; }), c = h.pt('thung', 6.5, 3.5); for (const k of own) restock(d, k); yield* t.wait(0.3);
    // Asleep in a ring round the barrel; from the south one sees it between them.
    const L = [-2.2, -1.35, -0.5, 0.35, 2.75, -3.05].map(a => { const m = d.spawn('nhotcon', c.x + Math.cos(a) * 50, c.y + Math.sin(a) * 44); if (m) { m.ease(2); m.deaf = true; m.gen = (function* () { for (;;) { this.vx = this.vy = 0; this.p.act = ACT.idle; yield; } }).call(m); } return m; }).filter(Boolean), left = () => L.filter(m => !m.gone).length;
    let blown = 0; if (!n) { yield* doc(t, h, 'thung'); yield* t.say('ut', 'Chữ này khác mấy gian trước. Nét nghiêng, chắc là của người vợ.'); look(t, c, 0.6); yield* t.wait(0.6); yield* t.say('anh', 'Đám nhớt nằm ngủ quanh cái thùng đỏ kìa. Em đứng xa ra.'); t.v.look = null; }
    t.goal('Bắn nổ cái thùng đỏ giữa đám nhớt'); t.why('Một viên đạn vào thùng thì cả đám nhớt văng hết.'); t.lesson('thung', {n: 1}); const keg = own.find(k => gap({x: d.plan.props[k].x + 18, y: d.plan.props[k].y + 18}, c) < 40), boom = () => keg !== undefined && d.s.dg.gone[keg] === '1';
    const b = d.heroes.find(p => p.bot), light = function* () { if (!b) return; h.apart.add(b); const f = h.pt('thung', 6.5, 6.5); yield* t.run(b, f.x + (b === t.me ? 0 : 50), f.y, 220); for (let k = 0; k < 4 && !boom(); k++) { yield* shootAt(t, b, angle(b, c)); yield* t.wait(1.1); full(b); } b.hop = null; h.apart.delete(b); }; if (t.auto || t.me.bot) yield* light();
    yield* tries(t, () => h.fell || boom() && (blown ||= 1) || !left(), ['Cái thùng đỏ nằm giữa đám nhớt đó. Đứng dưới này bắn thẳng lên là trúng.', light, function* () { ban(t, 'Có con nhớt húc bể cái thùng rồi kìa!'); if (keg !== undefined) d.crush(c.x, c.y, 30); for (const m of L) if (!m.gone) d.e.damage(m.slot, -1, 999, {base: true, pierceArmor: true}); yield; }], {every: 16, mark: left}); if (h.fell) return yield* fallen(t, h);
    t.learnt(); yield* t.wait(1); if (left()) yield* t.until(() => !left() || h.fell, 14); for (const m of L) if (!m.gone) d.remove(m); if (h.fell) return yield* fallen(t, h); t.lesson();
    yield* t.say('ban', blown ? 'Một viên đạn mà văng hết cả đám. Còn mấy cái thùng nữa, để dành đi.' : 'Đánh từng con thì mệt lắm. Lần sau nhớ bắn cái thùng trước.'); for (const k of own) restock(d, k);
    if (!(yield* h.fight('thung', ['huc', 'nhot', 'nhot', 'nhotcon'], {text: 'Hạ hết quái, nhớ dùng thùng với chông', why: 'Dụ quái lại gần thùng đỏ rồi bắn, hoặc dụ nó chạy qua chông.', each: () => t.bark('anh', 'Con có sừng húc thẳng một đường. Dụ nó chạy qua chông đi!')}))) return false;
    yield* t.wait(0.4); return true;
  }

  // ---- 7. Whoever called. The lamp here was broken open long ago, a place to rest: he had read what to do, and had nothing to light it with.
  // The couple: where they are in each part. mat: she lies there and does not wake.
  const doi = (t, h, room, a, b, o = {}) => { for (const f of Object.values(h.doi || {})) t.gone(f); const p = h.pt(room, ...a), q = h.pt(room, ...b); return h.doi = {vinh: t.folk('vinh', p.x, p.y, {kind: 'vinh', name: 'Chú Vinh', speed: 120, ...o}), hien: t.folk('hien', q.x, q.y, {kind: 'hien', name: 'Cô Hiền', speed: 120, ...o})}; };
  function* CUU(t, h, n) {
    const d = t.d, me = t.me, mat = h.pt('cuu', 3.2, 6), F = doi(t, h, 'cuu', [4.35, 5.75], [3.2, 6]), V = F.vinh, I = F.hien; I.act = 'nam'; V.name = I.name = ''; V.act = 'so'; V.a = 0; h.clear('bepchay');
    yield* t.wait(0.3); look(t, V, 0.7); t.emote('giat', [me, sib(t)].filter(Boolean), 1.2); yield* t.wait(0.8); yield* t.say('nguoigoi', 'Ai đó? Đứng yên đó, đừng lại gần vợ tôi!'); yield* t.say('ut', 'Chú ơi, con là người trả lời chú lúc nãy. Tụi con tới rồi đây.'); V.act = 'dung'; yield* t.wait(0.7);
    yield* t.say('nguoigoi', 'Có người tới thật rồi. Tôi gõ từ tối qua tới giờ, nhà nào cũng im.'); V.name = 'Chú Vinh'; I.name = 'Cô Hiền'; V.a = Math.PI; yield* t.say('vinh', 'Chú tên Vinh, còn đây là vợ chú, tên Hiền. Cô nằm vậy từ tối qua, chú lay hoài mà không tỉnh.');
    V.a = 0; yield* doc(t, h, 'cuu'); yield* t.say('vinh', 'Chú có đọc được dòng chữ đó, mà chú không có lửa. Bỏ cô nằm đây để đi tìm thì chú không dám.'); yield* t.say('anh', 'Tụi con có bật lửa đây. Chú để tụi con thắp cho.');
    yield* THAP(t, h, 'cuu', {why: 'Có đèn thì sương tan, cô mới tỉnh lại được.'}); t.v.look = null;
    // The lesson of this room: somebody who lies there gets up when one stands beside them. It is the same for the two of them from here on.
    t.goal('Đứng sát bên Cô Hiền'); t.why('Có người đứng sát bên thì mới tỉnh lại được.'); t.lesson('cuu', {n: 1}); { const q = {x: mat.x, y: mat.y, r: 56, p: 0, secs: 2.4}, P = d.heroes, near = p => p.alive && gap(p, mat) < 56; if (t.auto || me.bot) { yield* t.run(me, mat.x + 40, mat.y + 4, 220); me.hop = null; } for (let u = 0; q.p < 1 && u < 60; u += t.dt) { const p = P.find(o => near(o) && !o.bot) || (t.auto || u > 40 ? P.find(near) : null); if (p && !t.hands.has(p) && !q.done) t.hands.set(p, q); if (q.done) break; if (Math.abs(u - 20) < t.dt) ban(t, 'Lại sát bên cô rồi đứng yên đó, chờ một chút.'); if (u > 40 && Math.abs(u - 40) < t.dt && sib(t)?.bot) yield* t.run(sib(t), mat.x + 38, mat.y + 4, 200); yield; } for (const [p, o] of t.hands) if (o === q) t.hands.delete(p); }
    t.learnt(); t.goal(''); I.act = 'ngoi'; I.a = 0; d.e.emit('tinhlai', mat, -1); V.to = {x: mat.x + 46, y: mat.y - 4}; look(t, mat, 0.6); yield* t.wait(1.1); V.a = Math.PI; t.lesson();
    yield* t.say('hien', 'Anh Vinh… Con Ngân đâu rồi?'); yield* t.say('vinh', 'Con ở nhà. Mình cũng sắp được về với con rồi.'); t.v.look = null; yield* talk(t, [['anh', 'Út, lỡ anh có gục thì em cũng đứng sát bên anh như vậy.'], ['ut', 'Dạ. Em mà gục thì anh cũng phải đứng đó, đừng có đi đâu.']]);
    // A fire, a loaf of bread for four, and what everybody has to tell.
    const table = h.pt('cuu', 6, 4.6), at = [h.pt('cuu', 4.42, 5.35), h.pt('cuu', 7.58, 5.35)], w = lead(t); t.goal('Nhóm lửa rồi ngồi nghỉ'); t.why('Nghỉ xong thì máu với giáp đầy lại.'); if (t.auto || me.bot) { yield* t.run(me, at[w === 'ut' ? 0 : 1].x, at[0].y, 220); me.hop = null; } const by = (yield* t.use({id: 'bep', x: table.x, y: table.y + 26, r: 112, act: 'Nhóm lửa', lit: 'bepda'})).by || me; t.goal(''); t.grip(by, 'cao', {kind: '', x: table.x}); d.e.emit('batlua', by, -1); yield* t.wait(0.4); h.set('bepchay'); yield* t.wait(0.4); t.let(by);
    for (const p of d.heroes) { const l = p.tankId === 'green'; h.apart.add(p); t.also(t.run(p, at[l ? 0 : 1].x, at[0].y, 200)); } I.act = 'dung'; const s1 = h.pt('cuu', 4.9, 3.62), s2 = h.pt('cuu', 7.1, 3.62); for (const [f, s] of [[I, s1], [V, s2]]) { f.line = null; f.to = {x: s.x, y: s.y}; }
    yield* t.wait(0.8); yield* t.until(() => d.heroes.every(p => !p.hop || gap(p, at[p.tankId === 'green' ? 0 : 1]) < 8) && !I.to && !V.to, 5); for (const [f, s, a] of [[I, s1, 0], [V, s2, Math.PI]]) Object.assign(f, {to: null, x: s.x, y: s.y, a, act: 'ngoi'}); const D = {ut: doll(t, h, 'ut', 'cuu', 4.42, 4.72, 'ngoi', 0, {seat: 1}), anh: doll(t, h, 'anh', 'cuu', 7.58, 4.72, 'ngoi', Math.PI, {seat: 1})};
    t.closeUp({x: table.x, y: table.y - 30}, 1.35); yield* t.wait(0.7); yield* t.say('vinh', 'Chú còn ổ bánh mì mua cho con bé mà chưa kịp đưa. Hai đứa ăn đi.'); d.e.emit('hupmi', table, -1); yield* t.wait(1);
    yield* talk(t, [['ut', 'Sao cô chú xuống đây được vậy?'], ['hien', 'Tối qua con bé đứng ngoài cửa hỏi ba má về chưa. Lúc đó cô lo bốc hàng, định lát nữa mới trả lời nó.'], ['vinh', 'Tự nhiên sương tràn vô nhà. Tỉnh dậy thì cô chú đã nằm ở đây rồi.'], ['ut', 'Lúc rơi xuống con thấy toàn cửa đóng. Chắc là mấy nhà chú đã gõ.']]);
    yield* t.say('ut', 'Trên vách hiện thêm chữ kìa.'); yield* t.say('vachma', ...CHU.cuu.duoi); yield* t.wait(0.4); yield* t.say('hien', 'Vậy là con bé còn phải gọi thêm một lần nữa.'); yield* t.say('vinh', 'Nó sẽ gọi. Tối nào nó cũng hỏi đúng câu đó.'); t.emote('im', Object.values(D), 1.4); yield* t.wait(1.2);
    yield* talk(t, [['ut', 'Anh Hai có sợ không?'], ['anh', 'Có chứ. Nhưng đi hai người thì đỡ hơn.'], ['ut', 'Hồi ba má đi, anh có nghe ba má nói gì không?']]); t.emote('im', D.anh, 2); yield* t.wait(1.7); yield* talk(t, [['anh', 'Có chuyện anh chưa kể cho em. Để về tới nhà rồi anh nói.'], ['ut', 'Dạ. Vậy mình ráng về.']]);
    d.heal(1); for (const p of d.heroes) { p.armor = p.maxArmor; full(p); } d.e.emit('anno', table, -1); yield* t.wait(0.6); t.backOff(); for (const k of ['ut', 'anh']) { const p = wakeUp(t, h, k); if (p) h.put(p, at[k === 'ut' ? 0 : 1].x, at[0].y); }
    yield* t.say('vinh', 'Hai đứa đi trước đi, cô còn yếu lắm. Chỗ này có đèn, quái không vào được đâu.'); yield* t.say('anh', 'Dạ. Mở xong mấy cửa còn lại thì tụi con gọi cô chú.'); return true;
  }

  // ---- 8. Nothing is written here that one could read. What was learnt has to come by itself.
  function* THI(t, h, n) {
    const d = t.d, R = h.H.rooms.thi; if (!n) { yield* t.wait(0.5); yield* t.say('ut', 'Gian này sương dày quá, không thấy có chữ nào hết.'); yield* t.say('anh', 'Vậy thì mình tự lo. Em đứng sát anh.'); } d.plan.props.forEach((p, k) => { if (p.x > R.X0 && p.x < R.X1 && p.y > R.Y0 && p.y < R.Y1) restock(d, k); });
    if (!(yield* h.fight('thi', [['nhot', 'nhot', 'cung'], ['doi', 'doi', 'huc', 'nhotcon'], ['nam', 'giap', 'cung', 'nhot']], {text: 'Hạ hết quái trong sương', why: 'Có ba đợt quái. Hạ hết thì nắp đèn mới mở.', each: k => t.goal('Quái trong sương: đợt ' + t.so(k + 1) + ' trong ba đợt')}))) return false;
    yield* t.wait(0.5); return true;
  }

  // ---- 9. The stone door with a lamp in it.
  const FALLS = t => t.bag.nga || 0, WAY = t => FALLS(t) > 2 ? 'tam' : FALLS(t) ? 'chin' : 'muoi';
  function* SAN(t, h, n) {
    const d = t.d, q = mouth(h, 'san'), R = h.H.rooms.san, me = t.me; h.clear('roituong', 'den_san', 'nap_san');
    if (!n) { yield* t.wait(0.4); yield* doc(t, h, 'san'); yield* talk(t, [['ut', 'Phần dưới sương che mất rồi, em không đọc được.'], ['anh', 'Quái sợ tối, đèn tắt lâu thì gặp ai cũng cắn. Chắc cánh cửa này cũng vậy.']]); }
    t.v.look = {x: q.x, y: q.y + 90}; d.e.emit('dadong', q, -1); yield* t.wait(1.2); t.emote('giat', d.heroes, 1); h.set('roituong'); d.e.emit('roituong', q, -1); yield* t.wait(0.5); const m = d.chief('thachmon', q.x, q.y + 86, {name: 'Thạch Môn', title: 'Cửa Đá Canh Cuối Hầm'}); if (!m) { h.clear('roituong'); h.set('den_san'); return true; } Object.assign(m, {hot: true, spare: true}); if (h.sanHp) m.p.hp = Math.round(m.p.maxHp * h.sanHp);
    h.lock = 'san'; h.write(); t.goal('Đánh cho Thạch Môn quỳ xuống'); t.why('Nó đứng yên thì mới thắp lại được ngọn đèn bên trong.'); let told = false; m.onOpen = () => { if (!told) { told = true; ban(t, 'Nó mở cửa ra rồi, bắn vào trong đi!'); } }; yield* t.wait(1.7); t.v.look = null; t.also((function* () { yield* t.wait(5); if (h.lock === 'san') t.why(''); })());   // then the reason is off the picture, the fight needs the room
    while (!m.yielded && !m.gone && !h.fell) { if (h.room(m.p) !== 'san') { m.p.x = Math.max(R.X0 + 70, Math.min(R.X1 - 70, m.p.x)); m.p.y = Math.max(R.Y0 + 70, Math.min(R.Y1 - 70, m.p.y)); } yield; }
    const gone = () => { if (!m.gone) d.remove(m); if (d.boss === m) d.boss = null; Object.assign(d.s.dg, {boss: -1, hint: null}); d.duel = null; };
    if (h.fell) { h.sanHp = Math.max(0.35, Math.min(0.7, m.p.hp / m.p.maxHp + 0.1)); gone(); h.clear('roituong'); return yield* fallen(t, h); }
    // It kneels, and keeps still while somebody reaches in and lights what has gone out. Then it knows what they are, and goes back to its place by itself.
    t.shush(); t.goal(''); h.lock = ''; h.write(); d.hush(); d.s.marks = []; h.up(); d.heal(1); d.s.dg.boss = -1; m.p.guise = 6; m.guarded = m.deaf = true; m.gen = (function* () { for (;;) { this.vx = this.vy = 0; this.p.act = ACT.idle; this.p.a = Math.PI / 2; yield; } }).call(m); d.e.emit('quyda', m.p, -1); look(t, m.p, 0.7); yield* t.wait(1.4); yield* t.say('ut', 'Nó quỳ xuống rồi. Ngọn đèn ở bên trong kìa, sắp tắt luôn rồi.'); t.v.look = null;
    { const p = m.p; if (t.auto || me.bot) { yield* t.run(me, p.x, p.y + 52, 230); me.hop = null; } t.goal('Thắp lại ngọn đèn trong người Thạch Môn'); t.why('Đèn sáng thì nó mới nhận ra mình là người.'); const by = (yield* t.use({id: 'den', x: p.x, y: p.y + 34, r: 84, act: 'Thắp đèn', lit: 'thachmon'})).by || me; t.goal(''); aim(by, angle(by, p)); t.grip(by, 'cao', {kind: '', x: p.x}); d.e.emit('batlua', by, -1); yield* t.wait(0.7); p.guise = 7; h.set('den_san'); d.e.emit('thapden', {x: p.x, y: p.y - 40}, -1); yield* t.wait(1.2); t.let(by); }
    t.emote('giat', d.heroes, 1); look(t, m.p, 0.6); yield* t.wait(1); m.gen = (function* () { const p = this.p, x = p.x, y = p.y; for (let u = 0; u < 2; u += this.dt) { const k = u / 2, e = k * k * (3 - 2 * k); p.x = x + (q.x - x) * e; p.y = y + (q.y + 34 - y) * e; p.act = ACT.move; p.a = Math.PI / 2; this.vx = this.vy = 0; yield; } p.away = true; for (;;) yield; }).call(m); yield* t.wait(2.1); gone(); h.clear('roituong'); d.e.emit('vaotuong', q, -1); t.v.look = {x: q.x, y: q.y + 80}; yield* t.wait(0.9); yield* doc(t, h, 'san', true); yield* talk(t, [['ut', 'Nó nhận ra mình rồi.'], ['anh', 'Ừ. Tội nó, đứng canh một mình hồi đó tới giờ.']]);
    // The two from the resting place have come after them, through nothing but lit rooms.
    const F = doi(t, h, 'san', [IN.san - 0.5, 10.2], [IN.san + 0.5, 10.4], {fade: 0}), a = h.pt('san', 7.4, 7.4), b = h.pt('san', 8.6, 7.6); t.also(t.walk(F.vinh, a.x, a.y, 130)); yield* t.walk(F.hien, b.x, b.y, 130); F.vinh.a = F.hien.a = -Math.PI / 2; yield* t.say('vinh', 'Cửa mở hết rồi nên cô chú đi theo tới đây. Hai đứa có sao không?'); yield* t.say('anh', 'Dạ, không sao. Qua cửa này là tới trạm rồi.');
    h.way = WAY(t); return true;
  }

  // ==== 5 · Out: the stop with the lamp, and the cart ======================================================
  // What is written on the post. Only one of the two readers knows whom it means, and he keeps it to himself (ward.js, wharf.js).
  const COT = [['Bảy đêm một lần, xong việc thì tụi tôi ngồi ở đây chờ xe.'], ['Nhà có hai đứa nhỏ. Đứa lớn lần nào cũng giả bộ ngủ để chờ tụi tôi về.']];
  // The cart and its driver move as one: q is the cart (trek-art.js: trekCart, plain), f sits on the board in front.
  function xeTu(t, x, y) { const d = t.d, q = d.thing('xe', x, y, {a: 0, go: 0, dist: 0, wheel: 1, open: 0, sound: '', plain: 1}), f = t.folk('chutu', x + 26, y - 13, {kind: 'chutu', name: '', act: 'ngoi', a: 0, straight: true, ride: 1}); return {q, f, place(X) { q.dist += Math.abs(X - q.x); q.x = X; f.x = X + 26; f.y = q.y - 13; }}; }
  function* TRAM(t, h) {
    const d = t.d, me = t.me, P = [one(t, 'anh'), one(t, 'ut')].filter(Boolean), R = h.H.rooms.tram, post = h.pt('tram', 8.5, 5.5); h.own = true; t.goal(''); h.up(); h.gather('tram', 8, 7.6); h.clear('den_tram', 'cuanha', 'doctram'); h.set('nap_tram', 'vao_tram'); d.camp = {...h.pt('tram', 8, 7.4)}; const F = doi(t, h, 'tram', [6.4, 7.9], [5.5, 8]); for (const f of [F.vinh, F.hien]) f.a = -Math.PI / 2;
    yield* t.wait(0.6); yield* t.say('ke', 'Bên kia cửa đá là một cái trạm nhỏ nằm giữa sương. Cây đèn của trạm cũng tắt.');
    yield* THAP(t, h, 'tram', {at: post, goal: 'Thắp cây đèn ở trạm', why: 'Có đèn thì xe mới thấy đường mà ghé lại.', lit: 'dentram'}); yield* t.wait(0.8);
    // Somebody calls from home. They have missed it once.
    const G = h.pt('tram', 13, 3.6); d.e.emit('goixa', G, -1); yield* t.wait(0.6); yield* t.say('bengan', 'Ba má về chưa?'); t.emote('giat', [F.vinh, F.hien], 1.4); yield* t.wait(0.9); F.hien.act = 'so'; yield* t.say('hien', 'Ba má về liền đây, Ngân ơi!'); yield* t.say('vinh', 'Ba nghe rồi con! Mở cửa cho ba má đi!');
    t.v.look = {x: (me.x + G.x) / 2, y: (me.y + G.y) / 2}; h.set('cuanha'); d.e.emit('cuanha', G, -1); F.hien.act = 'dung'; yield* t.wait(1.6); yield* t.say('ut', 'Cửa nhà cô chú kìa. Con bé mở cửa rồi.'); { const a = h.pt('tram', 11.4, 5.2), b = h.pt('tram', 10.4, 5.4); t.also(t.walk(F.vinh, a.x, a.y, 130)); yield* t.walk(F.hien, b.x, b.y, 130); F.vinh.a = F.hien.a = Math.PI; }
    yield* t.say('vinh', 'Hai đứa đi chung luôn đi. Nhà chú cách đó có mấy bước thôi.'); yield* t.say('anh', 'Dạ không được đâu chú. Chỉ có người được gọi mới qua cửa đó được.'); yield* t.say('hien', 'Vậy không có ai gọi hai đứa sao?'); t.emote('im', P, 1.6); yield* t.wait(1.2); yield* t.say('ut', 'Dạ, ở nhà không còn ai hết.'); yield* t.wait(0.5);
    yield* t.say('hien', 'Cô cảm ơn con. Cả đêm đó chỉ có mình con chịu trả lời.'); t.also((function* () { yield* t.walk(F.vinh, G.x - 6, G.y + 8, 110); t.gone(F.vinh, true); })()); yield* t.walk(F.hien, G.x + 6, G.y + 12, 110); F.hien.a = Math.PI / 2; yield* t.wait(0.7); t.gone(F.hien, true); yield* t.wait(0.8); h.doi = null; h.clear('cuanha'); d.e.emit('dongnha', G, -1); yield* t.wait(1.4); t.v.look = null;
    // Quiet. Then the last thing the two have written.
    yield* t.say('ut', 'Trên cột đèn có chữ kìa anh Hai.'); for (const p of P) h.apart.add(p); t.also(t.run(P[0], post.x + 26, post.y + 4, 180)); if (P[1]) yield* t.run(P[1], post.x - 26, post.y + 4, 180); yield* t.wait(0.3); for (const p of P) { aim(p, -Math.PI / 2); t.pin(p, 120); } t.closeUp({x: post.x, y: post.y - 40}, 1.5); yield* t.wait(0.5); yield* t.say('cot', ...COT[0]); yield* t.say('cotma', ...COT[1]); const A = one(t, 'anh'); t.emote('im', A, 2.6); yield* t.wait(2.4);
    yield* talk(t, [['ut', 'Nhà họ cũng có hai đứa nhỏ.'], ['anh', 'Ừ.']]); yield* t.wait(0.8); yield* talk(t, [['ut', 'Anh Hai sao vậy?'], ['anh', 'Không sao. Khói đèn bay vào mắt anh thôi.'], ['ut', 'Để em chép lại mấy dòng này. Về nhà em so với chữ dưới tấm hình.']]); t.backOff(); h.set('doctram');
    // A light in the mist, bells, a buffalo: somebody has seen the lamp burn.
    const y = R.Y0 + 1.75 * T, X = R.X0 + 7.6 * T, C = xeTu(t, R.X0 - 330, y); t.v.look = {x: X - 90, y: y + 96}; C.q.go = 1; P.forEach((p, k) => { t.let(p); t.also((function* () { yield* t.run(p, X - 6 - k * 56, R.Y0 + 4.05 * T, 170); aim(p, -Math.PI / 2); })()); }); d.e.emit('xetoi', {x: R.X0, y}, -1); for (let u = 0; u < 5; u += t.dt) { const k = Math.min(1, u / 5), e = 1 - (1 - k) ** 2; C.place(R.X0 - 330 + (X - R.X0 + 330) * e); if (Math.floor(u) !== Math.floor(u + t.dt)) d.e.emit('longcong', C.q, -1); yield; } C.q.go = 0; C.f.name = 'Chú Tư'; for (const p of P) { t.let(p); h.apart.delete(p); } h.apart = new Set(P); yield* t.wait(0.5);
    yield* t.say('chutu', 'Đèn trạm này tắt mười hai năm rồi. Tối nay tui thấy nó sáng nên mới dám ghé vô.'); yield* t.say('ut', 'Chú ơi, xe này đi đâu vậy chú?'); yield* t.say('chutu', 'Về Quán Trọ Miệng Hầm, chỗ của Hội Thợ Săn. Hai cô cậu tính đi đâu?'); yield* t.say('ut', 'Dạ, tụi con muốn về nhà.'); yield* t.say('chutu', 'Không có ai gọi thì phải đi bằng cổng của Hội. Cổng đó mấy hôm mới mở một lần.', 'Lên xe đi, tui chở về quán trọ mà chờ.'); t.v.look = null; h.apart = new Set();
    { const q = {x: C.q.x - 34, y: y + 62}; t.goal('Lên xe của Chú Tư'); t.why('Cổng về nhà nằm ở quán trọ của Hội.'); if (t.auto || me.bot) { yield* t.run(me, q.x, q.y, 220); me.hop = null; } yield* t.use({id: 'xe', x: q.x, y: q.y, r: 84, act: 'Lên xe', lit: 'xe'}); t.goal(''); }
    yield* t.lids(1, 0.7); t.gone(C.f); d.unthing(C.q); yield* t.wait(0.4); yield* DUONG(t, h);
  }
  // On the way there: nothing to do but to listen.
  function* DUONG(t, h) {
    const d = t.d, R = h.H.rooms.duong, c = h.pt('duong', 7.4, 4.9); h.apart = new Set(); h.gather('duong', 7, 5); const C = xeTu(t, c.x, c.y); C.f.name = ''; C.q.go = 1; const D = {ut: doll(t, h, 'ut', 'duong', 6.5, 4.5, 'ngoi', 0, {seat: 1, ride: 1}), anh: doll(t, h, 'anh', 'duong', 7.08, 4.5, 'ngoi', Math.PI, {seat: 1, ride: 1})}, at = [C.f, D.ut, D.anh].map(f => ({f, y: f.y}));
    let on = true; t.also((function* () { let u = 0; while (on) { u += t.dt; C.q.dist += t.dt * 92; const b = t.e.reduced ? 0 : Math.round(Math.abs(Math.sin(u * 5.2)) * 1.6); for (const o of at) o.f.y = o.y - b; if (Math.floor(u / 1.5) !== Math.floor((u + t.dt) / 1.5)) d.e.emit('longcong', C.q, -1); yield; } })());
    t.closeUp({x: c.x - 10, y: c.y - 16}, 1.3); yield* t.wait(0.3); yield* t.lids(0, 1.1); yield* t.wait(1.2);
    yield* t.say('chutu', 'Cứ kêu tui là chú Tư. Hồi trước ở trạm đó có hai người giữ đèn, tui chạy ngang là họ vẫy tay.'); yield* t.say('ut', 'Hai người đó giờ ở đâu rồi chú?'); yield* t.say('chutu', 'Tui không biết. Một bữa đèn tắt, rồi không ai thấy họ nữa.'); yield* t.wait(0.6);
    yield* t.say('chutu', 'Lạ cái là tui quên mất mặt họ rồi. Ở đây sương nhiều, người ta hay quên như vậy.'); t.emote('im', Object.values(D), 1.8); yield* t.wait(1.5); yield* talk(t, [['ut', 'Anh Hai, tới đó mình hỏi thử đi. Chắc có người còn nhớ.'], ['anh', 'Ừ. Tới nơi rồi mình hỏi.']]); yield* t.wait(0.8);
    h.set('thayquan'); yield* t.wait(1.6); yield* t.say('chutu', 'Thấy ánh đèn đằng trước không? Quán trọ đó.'); yield* t.wait(2.6); yield* t.lids(1, 1); on = false; h.way ||= WAY(t); for (const f of [C.f, D.ut, D.anh]) t.gone(f); h.dolls = {}; for (const p of d.heroes) p.away = false; d.unthing(C.q); h.set('het');
  }

  // The line of keys at the edge of the picture (app.js) names only what has been learnt so far.
  Opening.keys = (v, pad) => { if (v?.quest !== 'nhapmon') return null; if (pad) return ''; const f = new Set(String(v.x?.f || '').split(',')), k = v.x?.id === 'nhapmon'; if (!k && !f.has('ranh') && !f.has('trongkho')) return ''; return ['WASD để đi', 'E xem, mở', ...(k && f.has('xong_bong') ? ['Chuột bắn', 'R nạp đạn'] : []), ...(k && f.has('xong_ten') ? ['Q lăn né'] : [])].join(' · '); };

  S.nhapmon2 = function* (t, d) {
    begin(t); carry(t, 'hoc'); const h = new Explore.House(t, d, 'nhapmon'); d.s.dg.flags = 3; h.apart = new Set(); h.clear('ngungten', 'roituong', 'e_tram', 'cuanha', 'doctram');
    // How often somebody who plays has gone down: the hall hears of it.
    t.also((function* () { const was = new Map(); for (;;) { for (const p of real(t)) { if (p.down && !was.get(p)) t.bag.nga = (t.bag.nga || 0) + 1; was.set(p, !!p.down); } yield; } })());
    // Whoever comes back begins in the room they had not finished.
    const id = ROOMS.find(k => !h.has('xong_' + k)) || 'tram', R = h.H.rooms[id], x = id === 'ten' ? 1.6 : IN[id]; for (const p of d.heroes) { full(p); aim(p, -Math.PI / 2); } h.gather(id, x, R.h - 1.8); h.nest = {room: id, x, y: R.h - 1.8}; yield* t.wait(0.5); h.busy++; yield* t.lids(0, 0.9); h.busy--;
    yield* h.run(); t.close('Hai anh em thắp lại hết đèn trong Hầm Nhập Môn, rồi theo xe của Chú Tư về Quán Trọ Miệng Hầm. Cổng về nhà nằm ở đó.', h.way, true); d.finish('thang');
  };

  // ==== 6 · In the hall (app.js: welcome) =================================================================
  // The inn itself, no trip and no dungeon. Somebody was led out of that dungeon as a child, somebody remembers the guns, nobody the faces.
  Object.assign(Tale.WHO, {knight: {name: 'Hiệp Sĩ Khiên', pic: ['h', 'knight'], color: '#f2d27a'}, hunter: {name: 'Lao Thủ', pic: ['h', 'hunter'], color: '#8fe0d0'}});
  // What the two are called: the one who plays by the name they gave, the other by what they are at home.
  const TEN_HO = t => lead(t) === 'anh' ? ['anh', `Dạ, em tên ${Tale.called(t.me)}. Còn đây là em gái em.`] : ['ut', `Dạ, em tên ${Tale.called(t.me)}. Còn đây là anh của em.`];
  const SO = {muoi: 'Không gục lần nào. Lâu lắm rồi tôi mới được ghi một dòng như vậy.', chin: 'Có gục mà vẫn đi được tới cuối hầm. Vậy là giỏi lắm.', tam: 'Gục mấy lần mà không ai bỏ ai lại. Tôi ghi đúng như vậy vào sổ.'};
  S.don = function* (t) {
    begin(t); const C = globalThis.Camp, me = t.me, v = t.v, hai = lead(t) === 'anh', kid = hai ? 'green' : 'red'; v.lids = 1; v.look = null;
    const sib = t.folk(kid, C.DOOR + 34, 246, {sheet: 'h', kind: kid, a: Math.PI / 2, scale: C.TALL, name: '', straight: true}), at = (id, k = 0.55) => { const q = C.FOLK[id] || (id === 'rua' ? C.KEEPER : [C.JOBS[id].x, C.JOBS[id].y]); v.look = {x: me.x + (q[0] - me.x) * k, y: me.y + (q[1] - me.y) * k}; };
    const says = function* (id, ...l) { at(id); sib.a = Math.atan2((C.FOLK[id] || C.KEEPER)[1] - sib.y, (C.FOLK[id]?.[0] ?? C.JOBS[id]?.x ?? C.KEEPER[0]) - sib.x); yield* t.wait(0.45); yield* t.say(id === 'chu' ? 'bahai' : id, ...l); };
    yield* t.wait(0.5); yield* t.lids(0, 1.2); yield* t.wait(0.5);
    yield* t.say('ke', 'Quán trọ nằm ngay cạnh một miệng hầm lớn, bên trong có bếp lửa. Mọi người ngừng tay, quay lại nhìn hai anh em.'); yield* t.wait(0.4);
    yield* says('knight', 'Lại có người mới à?'); yield* says('chu', 'Lâu lắm rồi mới có người mới tới đấy. Hai đứa đói chưa, để tôi múc canh.');
    yield* says('hunter', 'Hai người ra từ Hầm Nhập Môn hả? Mười hai năm rồi tôi chưa thấy ai sống sót ra khỏi đó.', 'Hồi nhỏ tôi cũng rơi vào đó, lúc đèn còn sáng. Có hai người dắt tôi ra tận trạm.'); v.look = null; t.emote('giat', [me, sib], 1.3); yield* t.wait(0.7);
    yield* t.say('ut', 'Hai người đó là ai vậy anh?'); yield* says('hunter', 'Tôi không nhớ mặt. Chỉ nhớ hai khẩu súng, một đỏ, một xanh.'); v.look = null; t.emote('im', [me, sib], 1.6); yield* t.wait(1.2);
    yield* t.say('ut', 'Tụi em muốn về nhà. Chú Tư nói ở đây có cổng đi về bên kia.'); yield* says('man', 'Có, mà mấy hôm nữa cổng đó mới mở. Trong lúc chờ thì hai bạn ở lại đây, làm việc với Hội.', 'Lại bàn đi, tôi ghi tên cho.'); v.look = null;
    // Over to the desk, on one's own feet.
    t.goal('Lại bàn Cô Mận ghi tên'); t.also((function* () { yield* t.wait(0.5); yield* t.walk(sib, 548, 326, 130); yield* t.walk(sib, 440, 326, 130); sib.a = Math.PI; })()); const [mx, my] = [C.FOLK.man[0], 300]; yield* t.use({id: 'bang', x: mx, y: my, r: 62, name: 'Cô Mận · Tiếp Tân', act: 'Ghi tên'}); t.goal('');
    yield* t.until(() => Math.hypot(sib.x - 440, sib.y - 326) < 8, 3); sib.a = Math.PI; if (Math.hypot(me.x - mx, me.y - my) > 26) yield* t.run(me, mx, my, 170); me.a = -Math.PI / 2; me.aimAngle = -Math.PI / 2; yield* t.wait(0.3);
    yield* t.say('man', 'Hai bạn tên gì?'); yield* t.say(...TEN_HO(t)); yield* t.say('ut', 'Còn ở nhà thì kêu tụi em là Hai với Út.'); t.e.emit('giay', me, 0); yield* t.wait(0.6); yield* t.say('man', 'Ở nhà kêu sao thì tôi ghi vậy.', 'Chú Tư kể tôi nghe rồi. Đèn trong hầm sáng lại hết, vậy là từ nay có người rơi vào thì cũng ra được.', SO[t.past('nhapmon')] || SO.chin, 'Súng cũng để lên bàn đi, tôi ghi số luôn.');
    // Two old guns on the desk; and somebody at the stove has seen them before.
    t.grip(me, 'cao'); t.e.emit('datxuong', me, 0); v.bare = true; v.sung = 2; yield* t.wait(0.9);
    yield* says('chu', 'Hai cây này tôi nhớ. Có người ngồi gọt báng súng ở bàn bếp, mạt gỗ rơi đầy nồi canh của tôi.'); v.look = null; t.emote('giat', [me, sib], 1.3); yield* t.wait(0.5); yield* t.say('anh', 'Người đó giờ ở đâu vậy bà?'); yield* says('chu', 'Không biết. Hai người giữ đèn đó đi trả lời một tiếng gọi, rồi không về nữa.', 'Mà lạ, tôi nhớ nồi canh, lại không nhớ nổi mặt người ta.'); v.look = null; t.emote('im', [me, sib], 1.8); yield* t.wait(1.4); yield* t.say('ut', 'Anh Hai, em nghĩ là…'); yield* t.say('anh', 'Anh biết. Để từ từ rồi mình hỏi tiếp.');
    yield* t.say('man', 'Hội này chỉ làm một việc: có người gọi thì đi. Hai bạn nghe gọi mà trả lời, vậy là làm được việc rồi.', 'Từ giờ hai cây này là của hai bạn, cây của ai thì người đó cầm.'); v.sung = 0; t.e.emit('nhatdo', me, 0, 'sung'); if (me.mag) me.ammo = me.mag; t.let(me); v.bare = false; yield* t.wait(0.6);
    yield* says('knight', 'Mỗi món vũ khí nhớ một chiêu riêng. Khiên của tôi thì đỡ, súng của hai bạn thì lăn.'); v.look = null;
    yield* says('man', 'Sáng nào tôi cũng đọc việc trong ngày. Khi nào hai bạn sẵn sàng thì lại bàn tôi chọn.');
    // The other one finds a place of their own in the hall, and it is an inn like any other from here on.
    const home = C.JOBS[kid]; v.look = null; t.pop(me, hai ? 'Út đi đâu đó?' : 'Anh Hai đi đâu đó?', 1.6); for (const [x, y] of hai ? [[492, 380], [500, 500], [home.x, home.y - 12]] : [[290, 372], [214, 468], [home.x, home.y - 12]]) yield* t.walk(sib, x, y, 210); t.gone(sib);
  };
})();
