// Quán Trọ Miệng Hầm: the inn you walk around in before a run. Where everything stands, what blocks
// your way, what can be used from where, and what the people say. No screen and no storage in here:
// app.js opens the panels, camp-art.js draws. See .claude/skills/tank-rush-camp/SKILL.md.
(() => {
  'use strict';
  // Small on purpose: about two screens each way, something to look at in every one of them.
  const COLS = 18, ROWS = 11, T = 64, W = COLS * T, H = ROWS * T, WALL = 136, DOOR = 576;
  const {DEFS} = globalThis.DungeonBosses, {TIERS} = globalThis.DungeonTalents;
  // Heroes are painted 42 px high for the big maps. At home they are as tall as the people here.
  const TALL = 4 / 3;

  // ---- What stands in the hall: [picture, x, y of its foot, w and h of the block on the floor] ------
  // `hung`: on the back wall, behind everybody. `decor`: only there once it is bought.
  const THINGS = [
    ['cuaso', 936, 104, 0, 0, {hung: true}],
    ['cot', 292, 150, 34, 22], ['cot', 866, 150, 34, 22],
    // kitchen, and the table in front of it
    ['bepnau', 98, 228, 130, 66], ['sach', 226, 194, 84, 34], ['quay', 128, 332, 214, 26], ['ban', 158, 442, 112, 24], ['ghe', 82, 446, 24, 10], ['ghe', 234, 446, 24, 10],
    // workshop
    ['giavk', 936, 192, 90, 34], ['loren', 1060, 238, 128, 70], ['de', 950, 322, 36, 20], ['banmay', 1064, 398, 112, 24],
    // the way down
    ['cua', DOOR, 206, 0, 0], ['duoc', 436, 230, 26, 14], ['duoc', 716, 230, 26, 14], ['bang', 362, 196, 108, 40], ['banle', 366, 264, 124, 68], ['ke', 150, 118, 0, 0, {hung: true}], ['viec', 798, 196, 80, 40],
    ['lua', DOOR, 446, 78, 32], ['ghedai', DOOR, 562, 124, 16], ['golao', 736, 448, 50, 18], ['cocgo', 846, 674, 34, 16],
    // animals, and the puppet show they watch
    ['rao', 46, 512, 64, 12], ['rao', 110, 512, 64, 12], ['rao', 174, 512, 64, 12], ['chuong', 66, 596, 62, 34], ['rom', 150, 664, 0, 0, {flat: true}],
    ['sankhau', 336, 540, 100, 22],
    // trophies
    ...['vua', 'cua', 'tuongquan', 'lo', 'nhenchua', 'nghe'].map((id, k) => ['be', 936 + k % 3 * 82, k < 3 ? 530 : 632, 60, 24, {boss: id}]),
    ['cumrua', 806, 568, 138, 36], ['dautruong', 346, 690, 0, 0],
    // bought from Cụ Rùa
    ['tham', DOOR, 446, 0, 0, {decor: 'tham', flat: true}],
    ['hoa', 284, 246, 22, 12, {decor: 'hoa'}], ['hoa', 850, 236, 26, 12, {decor: 'hoa'}], ['hoa', 38, 470, 26, 12, {decor: 'hoa'}], ['hoa', 1118, 446, 26, 12, {decor: 'hoa'}],
    ['tranh', 798, 94, 0, 0, {decor: 'tranh', hung: true}], ['cau', DOOR - 134, 128, 0, 0, {decor: 'cau', hung: true}], ['cauphai', DOOR + 134, 128, 0, 0, {decor: 'cau', hung: true}],
    ['trong', 338, 398, 48, 20, {decor: 'trong'}], ['ca', 838, 434, 68, 24, {decor: 'ca'}], ['lan', 448, 566, 60, 20, {decor: 'lan'}]
  ];
  // Blocks that are not under one of the things: the back wall, the arch, the poles of the banner.
  const BLOCKS = [[0, 0, W, WALL], [0, 0, 14, H], [W - 14, 0, 14, H], [0, H - 14, W, 14], [DOOR - 120, WALL, 54, 70], [DOOR + 66, WALL, 54, 70], [DOOR - 66, WALL, 132, 34], [277, 680, 12, 12], [405, 680, 12, 12]];
  // The people, the fire, the straw men (the middle one runs on a rail).
  const FOLK = {man: [366, 236], chu: [484, 292], bep: [140, 296], tho: [1004, 318], thu: [222, 588], khach: [126, 414]}, KEEPER = [806, 492];
  const FIRE = {x: DOOR, y: 434}, START = [DOOR, 300], DUMMIES = [[470, 644], [DOOR, 634], [682, 644]];
  const PEN = {x0: 44, y0: 556, x1: 236, y1: 676}, YARD = {x: 424, y: 600, w: 304, h: 90}, TROPHIES = {x: 890, y: 456, w: 248, h: 206};
  const ROOMS = {bep: {x: 14, y: WALL, w: 282, h: 222, name: 'BẾP'}, tho: {x: 884, y: WALL, w: 254, h: 276, name: 'XƯỞNG'}, thu: {x: 14, y: 500, w: 246, h: 190, name: 'CHUỒNG THÚ'}};
  // Everybody has a corner and something to do there (campWorker in camp-art.js). x, y: the feet;
  // `use`: where you stand to talk; `job`: the words under the name. Empty while you are that hero.
  const JOBS = {
    knight: {x: 664, y: 284, job: 'gác cửa hầm'},
    red: {x: 192, y: 416, use: [186, 474], job: 'lau súng'},
    green: {x: 548, y: 552, use: [546, 588], job: 'sưởi lửa'},
    chakram: {x: 436, y: 440, job: 'tung hứng vòng'},
    hunter: {x: 690, y: 432, job: 'đẽo lao'},
    blade: {x: 790, y: 670, job: 'tập chém'},
    engineer: {x: 1064, y: 366, use: [1064, 430], job: 'sửa drone'},
    puppeteer: {x: 258, y: 540, job: 'diễn rối'}
  }, HEROES = Object.keys(JOBS);
  // Before you are anybody the hall is only looked at: tap a hero, and that one steps out to here.
  const out = id => JOBS[id].use || [JOBS[id].x, JOBS[id].y - 16];
  // Before the gate: your own place first, then one for everybody who comes along (Quests.PARTY). A trip
  // needs as many people here as its rank says (Quests.RANKS need); the back rows show when they are wanted.
  const PADS = [[DOOR, 240], [DOOR - 50, 264], [DOOR + 50, 264], [DOOR, 294], [DOOR - 48, 316], [DOOR + 48, 316], [DOOR, 342], [DOOR, 386]];
  const ORDER = [...HEROES].sort((a, b) => JOBS[a].x - JOBS[b].x);   // from left to right, for the arrow keys
  // Whose feet are nearest to a point of the floor somebody has tapped. slack: how far off a finger may be.
  function heroAt(x, y, slack = 8) {
    let best = '', min = 1;
    for (const id of HEROES) { const p = JOBS[id], d = Math.max(Math.abs(x - p.x) / (24 + slack), Math.abs(y - p.y + 28) / (36 + slack)); if (d < min) { min = d; best = id; } }
    return best;
  }

  function map(kit) {
    const walls = BLOCKS.map(([x, y, w, h]) => ({x, y, w, h}));
    const have = globalThis.Camp.decor;
    for (const [, x, y, w, h, o] of THINGS) if (w && (!o?.decor || have.includes(o.decor))) walls.push({x: x - w / 2, y: y - h, w, h});
    kit.indexWalls(walls, W, H);
    const open = new Uint8Array(COLS * (ROWS + 1)), side = new Uint8Array((COLS + 1) * ROWS);
    return {walls, links: kit.buildLinks(COLS, ROWS, open, side), terrain: '.'.repeat(COLS * ROWS), theme: 'camp', portals: [], landmarks: [], name: 'Hội Thợ Săn',
      spots: {at: [START, ...DUMMIES].map(([x, y]) => ({x, y}))}};
  }

  // ---- What can be used, and from where -----------------------------------------------------------
  // {id, x, y, r, name, act}: `act` is the word on the button. `closed`: somebody is still missing.
  // crew: who is coming along, [{id, pad, back}]; `back` is on the way home to the corner.
  function spots(j, hero, crew = []) {
    const come = crew.filter(q => !q.back), short = j.quest ? Quests.needOf(j.quest) - 1 - come.length : 0;
    const back = id => j.folk.includes(id), list = [
      {id: 'cua', x: DOOR, y: 226, r: 66, name: 'Cổng Dịch Chuyển', act: !j.quest ? 'Cổng chưa mở' : short > 0 ? 'Còn thiếu ' + short + ' người' : 'Bước qua ' + Quests.RANKS[Quests.get(j.quest).rank].word},
      {id: 'bang', x: 366, y: 300, r: 60, name: 'Cô Mận · Tiếp Tân', act: 'Nghe việc hôm nay'},
      {id: 'chu', x: FOLK.chu[0], y: FOLK.chu[1], r: 54, name: 'Bà Hai Chủ Quán', act: 'Nói chuyện'},
      {id: 'bep', x: 128, y: 358, r: 72, name: back('bep') ? 'Bác Bếp Mập' : 'Bếp nguội', act: back('bep') ? 'Gọi món' : 'Ngó vào', closed: !back('bep')},
      {id: 'tho', x: 978, y: 350, r: 60, name: back('tho') ? 'Cô Thợ Rèn' : 'Lò tắt', act: back('tho') ? 'Vào xưởng' : 'Ngó vào', closed: !back('tho')},
      {id: 'thu', x: FOLK.thu[0], y: FOLK.thu[1] + 10, r: 56, name: back('thu') ? 'Thằng Bé Chăn Thú' : 'Chuồng trống', act: back('thu') ? 'Xem thú' : 'Ngó vào', closed: !back('thu')},
      {id: 'rua', x: 806, y: 584, r: 56, name: 'Quầy Cụ Rùa', act: 'Mua đồ'},
      {id: 'viec', x: 798, y: 226, r: 46, name: 'Việc Đang Treo', act: 'Xem ba việc'},
      {id: 'dau', x: 346, y: 664, r: 62, name: 'Cổng Đấu Trường', act: 'Chế độ khác'}
    ];
    if (j.decor.includes('trong')) list.push({id: 'trong', x: 338, y: 408, r: 46, name: 'Trống Cơm', act: 'Gõ'});
    if (j.decor.includes('ca')) list.push({id: 'ca', x: 838, y: 444, r: 48, name: 'Bể Cá Vàng', act: 'Cho ăn'});
    if (j.decor.includes('lan')) list.push({id: 'lan', x: 448, y: 574, r: 46, name: 'Đầu Lân', act: 'Múa'});
    if (guest(j)) list.push({id: 'khach', x: 126, y: 474, r: 36, name: 'Người Lạc Đường', act: 'Nói chuyện'});
    for (const [, x, y, , , o] of THINGS) if (o?.boss) list.push({id: 'be', boss: o.boss, x, y: y + 12, r: 42, name: j.met[o.boss]?.won ? DEFS[o.boss].name : 'Bệ còn trống', act: 'Xem'});
    for (const id of HEROES) if (id !== hero) {
      const p = JOBS[id], [x, y] = p.use || [p.x, p.y - 6], q = crew.find(o => o.id === id), room = j.quest && come.length < Quests.PARTY - 1;
      if (!q) list.push({id: 'ban', hero: id, x, y, r: p.use ? 38 : 44, name: '', act: room ? 'Rủ đi cùng' : 'Nói chuyện', ask: room});
      else if (q.there && !q.back) list.push({id: 'ban', hero: id, x: PADS[q.pad][0], y: PADS[q.pad][1], r: 34, name: '', act: 'Cho về chỗ', crew: true});
    }
    return list;
  }
  // The one you stand closest to, counted in shares of its reach. null: nothing here.
  function near(list, x, y) {
    let best = null, min = 1;
    for (const s of list) { const d = Math.hypot(s.x - x, (s.y - y) * 1.15) / s.r; if (d < min) { min = d; best = s; } }
    return best;
  }
  // The lost traveller moves in once the three who work here are home.
  const guest = j => ['bep', 'tho', 'thu'].every(id => j.folk.includes(id));

  // ---- What they say ----------------------------------------------------------------------------
  // First what is new (each once: its id goes to j.told), then small talk in turn.
  const lostTo = j => Object.keys(j.met).find(k => !j.met[k].won && DEFS[k]);
  const NEWS = {
    chu: [
      ['c-chao', () => true, 'Chào mừng tới Hội Thợ Săn! Cô Mận ở bàn kia đọc việc trong ngày. Nhận việc nào, cổng đổi màu theo việc đó.'],
      ['c-nguoi', j => j.runs > 0 && !j.folk.length, 'Người của Hội đi săn mà chưa về. Thấy ai bị nhốt trong cũi thì cứu giúp tôi.'],
      ['c-thua', j => j.runs > 0 && !j.wins, 'Gục à? Ai xuống lần đầu cũng thế. Đồng Cổ nhặt được vẫn là của cậu.'],
      ['c-bep', j => j.folk.includes('bep'), 'Bếp đỏ lửa lại rồi! Ăn gì trước khi đi cũng được, món nào cũng có giá của nó.'],
      ['c-tho', j => j.folk.includes('tho'), 'Nghe tiếng búa chưa? Cô Thợ Rèn về rồi đấy. Đem Đồng Cổ cho cổ.'],
      ['c-thu', j => j.folk.includes('thu'), 'Thằng nhỏ về là quán có thêm lông mèo. Thôi, cũng vui.'],
      ['c-du', j => guest(j), 'Đủ người cả rồi! Bữa nay quán mời. Mời nước lọc thôi.'],
      ['c-trum', j => Object.values(j.met).some(m => m.won), 'Trùm hạ rồi thì tượng nó đứng bên phải nhà. Mỗi huy chương là một chấm vàng trên bệ.'],
      ['c-thang', j => j.wins > 0, 'Hạ được rồi mà về ăn cơm như không! Bảng còn việc khó hơn đấy.'],
      ['c-bac3', j => j.tier >= 3, 'Từ Bậc 3, trùm nó thuộc bài. Cậu cũng phải thuộc bài nó.'],
      ['c-bac8', j => j.tier >= 8, 'Bậc 8. Tôi mở quán bốn mươi năm, đếm được một bàn tay.']
    ],
    bep: [['b-ve', () => true, 'Cảm ơn nha! Ngồi trong lồng ba tuần, tôi nghĩ ra được cả thực đơn.'], ['b-gia', j => j.runs > 3, 'Món nào ngon cũng có cái giá. Ớt của tôi đánh đau hơn, mà người thì mỏng đi.']],
    tho: [['t-ve', () => true, 'Lò còn ấm này. Đưa tôi Đồng Cổ, tôi rèn thứ mới. Nó sẽ rơi ra dưới hầm, không phải trong tay cậu ngay đâu.'], ['t-hop', j => j.open.length > 1, 'Đừng lấy món mạnh nhất. Lấy món hợp với món đang cầm.']],
    thu: [['u-ve', () => true, 'Anh ơi, mấy con này theo em từ dưới đó lên. Anh nuôi một con không? Nó không đánh nhau được đâu.'], ['u-con', j => j.pets.length > 0, 'Nó quý anh lắm. Nó quý ai cho nó ăn.']],
    khach: [['k-ve', () => true, 'Tôi cầm bản đồ này mười hai năm mới biết là cầm ngược.']],
    rua: [['r-ve', () => true, 'Ta bán đồ dưới hầm, cũng bán đồ trên này. Trên này không phải chạy.']]
  };
  const TALK = {
    chu: ['Ghế nào cũng ngồi được, trừ ghế của con mèo.', 'Đi đông vui hơn. Ai gục thì đứng cạnh kéo dậy.', 'Vệt đỏ dưới đất là chỗ sắp ăn đòn. Bước ra là xong.', 'Trùm có thanh Thế màu vàng dưới thanh máu. Vỡ Thế là nó nằm, cứ thế mà đánh.',
      'Đánh lẻ tẻ thì Thế nó hồi. Dồn một lúc mới vỡ.', 'Bàn thờ dưới hầm cho đồ tốt, mà lấy lại thứ khác. Đọc kỹ rồi hẵng đứng vào.', 'Hai Tài Lẻ hợp nhau thì thẻ có viền sáng. Để ý cái đó.'],
    bep: ['Trà đặc thì Q hồi nhanh, mà áo giáp để ở nhà.', 'Bụng đói cũng xuống được. Đói quen rồi thì thôi.', 'Bánh mì kẹp xu: ăn xong nhớ nhả xu ra.'],
    tho: ['Bi Sắt đi với Nặng Đòn: quái văng như bi-a.', 'Thuốc Nổ với Dầu Hỏa. Đứng xa ra là được.', 'Di vật của trùm chỉ rơi một lần mỗi chuyến. Chọn cho kỹ.'],
    thu: ['Con vịt đi hàng một. Có mỗi nó cũng đi hàng một.', 'Con cóc kêu là mai mưa. Dưới hầm thì mưa gì.', 'Hạ Vua Nhớt vài lần, có con nhớt nhỏ nó đi theo đấy.'],
    khach: ['Cho hỏi đường ra chợ?', 'Ở đây có cơm, tôi không lạc nữa. Tôi ở lại.'],
    rua: ['Mua cái đèn lồng đi. Quán tối quá, ta đếm tiền không rõ.', 'Chậm mà chắc. Ta tám trăm tuổi rồi.'],
    // The heroes who stay behind: one line on how they fight, the others are just them.
    red: ['Hết đạn thì lăn một vòng. Lăn xong súng đầy lại, khỏi nạp.', 'Cô tóc bím ngồi kia bắn y hệt tôi. Cổ thì nói ngược lại.', 'Súng sạch, trà nóng. Còn thiếu mỗi con trùm.'],
    green: ['Đạn bay tới thì lăn xuyên qua nó, đừng quay lưng chạy.', 'Anh ngồi bàn trà bắn giống tôi lắm. Ảnh học tôi chứ ai.', 'Ngồi đây ấm. Dưới hầm lạnh, nhớ mang áo.'],
    hunter: ['Gồng cho đủ rồi hãy thả, lao mới bay xa. Vội là nó cắm ngay trước mặt.', 'Mỗi chuyến ba cây. Cây thứ tư này để khoe.', 'Q bay lên, nhìn cho kỹ, rồi Q nữa mới đâm xuống.'],
    engineer: ['Lúc tôi lái drone là tôi đứng yên đấy. Đứng che cho tôi với.', 'Đừng sờ vào nó. Nó mới học bay hôm qua.', 'Nổ là tính năng, không phải lỗi.'],
    blade: ['Nhát thứ ba xoay một vòng, đạn bay tới cũng rơi.', 'Cái cọc này là cái thứ mười một trong tháng.', 'Đánh sau lưng đau hơn. Không hèn, chỉ là nhanh.'],
    puppeteer: ['Chưa có rối thì tôi né. Có rối rồi thì tới lượt tụi nó né.', 'Suỵt, đang diễn. Khán giả bữa nay hơi ít.', 'Dây rối thôi mà. Đừng nhìn lên trần, không có gì trên đó đâu.'],
    knight: ['Giơ khiên hứng đạn đi. Hứng càng nhiều, lúc nổ càng to.', 'Cửa này tôi gác. Vào thì dễ, ra mới khó.', 'Hai nhát đầu là chào hỏi. Nhát thứ ba mới là chuyện chính.'],
    chakram: ['Ba vòng xoay quanh người thì đạn không vào được. Đừng đứng chờ hết giờ, bấm Q ném luôn.', 'Ném đi thì nó tự về. Người thì tôi không dám chắc.', 'Vết xước trên sàn hả? Có từ trước rồi.']
  };
  // Asked to come along, and sent back to the corner.
  const JOIN = {
    knight: 'Cửa để đó, có ai trộm đâu. Tôi đi trước, đứng sau lưng tôi.', red: 'Súng vừa lau xong. Đi thôi.', green: 'Đi chứ! Ngồi sưởi hoài cũng chán. Tôi bắn giỏi hơn anh kia nha.',
    chakram: 'Đi. Nhớ cúi đầu lúc vòng bay về.', hunter: 'Ba cây lao, đủ rồi. Cây thứ tư để ở nhà.', blade: 'Cái cọc này sống thêm được một ngày. Đi.',
    engineer: 'Chờ tôi gắn pin… Xong! Drone nó cũng đòi theo.', puppeteer: 'Con rối gật đầu rồi, vậy là tôi đi.'
  }, STAY = ['Vậy tôi về chỗ. Cần thì gọi.', 'Ủa, đổi ý hả? Thôi, về làm tiếp việc dở.', 'Được. Chuyến sau nhớ rủ.'];
  const MISSING = {bep: 'Bếp lạnh tanh, nồi úp từ lâu. Bác Bếp còn kẹt đâu đó dưới hầm.', tho: 'Búa nằm yên trên đe. Cô Thợ Rèn chưa về.', thu: 'Rơm còn mới, mà không có con nào. Thằng Bé Chăn Thú đi tìm chúng rồi mất hút.'};
  // {text, id}: id is '' for small talk. `turn` picks the small talk.
  function say(j, who, turn = 0) {
    if (MISSING[who] && !j.folk.includes(who)) return {text: MISSING[who], id: ''};
    const fresh = (NEWS[who] || []).find(([id, ok]) => !j.told.includes(id) && ok(j));
    if (fresh) return {text: fresh[2], id: fresh[0]};
    const all = [...(TALK[who] || [])], foe = lostTo(j);
    if (who === 'chu' && foe) all.unshift(DEFS[foe].name + ' đánh cậu bầm dập hả? ' + DEFS[foe].tip);
    if (who === 'chu' && j.lvl > 0) all.push('Bậc ' + j.lvl + ': ' + TIERS[j.lvl].text.toLowerCase() + '. Vẫn đi à?');
    return {text: all[turn % all.length], id: ''};
  }
  // Somebody has something new to tell: a mark over the head.
  const waiting = (j, who) => !(MISSING[who] && !j.folk.includes(who)) && (NEWS[who] || []).some(([id, ok]) => !j.told.includes(id) && ok(j));

  // The one thing to do next, for somebody who has just walked in. '' when there is nothing to teach.
  function guide(j) {
    if (!j.quest) return 'bang';
    if (!j.runs) return 'cua';
    if (j.folk.includes('tho') && j.dong >= 20 && !j.open.length) return 'tho';
    if (j.folk.includes('bep') && !j.told.includes('b-ve')) return 'bep';
    if (j.folk.includes('thu') && !j.told.includes('u-ve')) return 'thu';
    if (j.dong >= 15 && !j.decor.length && j.runs > 1) return 'rua';
    return '';
  }

  globalThis.Camp = {COLS, ROWS, W, H, WALL, DOOR, PADS, JOIN, STAY, TALL, THINGS, FOLK, KEEPER, FIRE, START, DUMMIES, PEN, YARD, TROPHIES, ROOMS, JOBS, HEROES, ORDER, out, heroAt, map, spots, near, guest, say, waiting, guide, MISSING, decor: []};
})();
