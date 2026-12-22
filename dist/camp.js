// Quán Trọ Miệng Hầm: the inn you walk around in before a run. Where everything stands, what blocks
// your way, what can be used from where, and what the people say. No screen and no storage in here:
// app.js opens the panels, camp-art.js draws. See .claude/skills/tank-rush-camp/SKILL.md.
(() => {
  'use strict';
  const COLS = 24, ROWS = 14, T = 64, W = COLS * T, H = ROWS * T, WALL = 136;
  const {DEFS} = globalThis.DungeonBosses, {TIERS} = globalThis.DungeonTalents;

  // ---- What stands in the hall: [picture, x, y of its foot, w and h of the block on the floor] ------
  // `hung`: on the back wall, behind everybody. `decor`: only there once it is bought.
  const THINGS = [
    ['cuaso', 292, 106, 0, 0, {hung: true}], ['cuaso', 1400, 106, 0, 0, {hung: true}],
    ['cot', 446, 150, 34, 22], ['cot', 1062, 150, 34, 22],
    // kitchen
    ['bepnau', 150, 232, 130, 66], ['thung', 300, 196, 92, 40], ['quay', 160, 352, 214, 26], ['ban', 372, 356, 112, 24], ['ghe', 336, 392, 24, 10], ['ghe', 410, 392, 24, 10],
    // workshop
    ['sach', 1124, 192, 80, 34], ['giavk', 1228, 192, 90, 34], ['loren', 1402, 236, 128, 70], ['de', 1290, 326, 36, 20],
    // the way down
    ['cua', 768, 206, 0, 0], ['duoc', 620, 232, 26, 14], ['duoc', 916, 232, 26, 14], ['bang', 536, 196, 108, 40], ['viec', 1000, 196, 80, 40],
    ['lua', 768, 494, 78, 32],
    // animals
    ['rao', 48, 516, 64, 12], ['rao', 112, 516, 64, 12], ['rao', 176, 516, 64, 12], ['rao', 240, 516, 64, 12], ['chuong', 96, 606, 62, 34], ['rom', 214, 640, 0, 0, {flat: true}],
    // trophies
    ...['vua', 'cua', 'tuongquan', 'lo', 'nhenchua', 'nghe'].map((id, k) => ['be', 1236 + k % 3 * 116, k < 3 ? 566 : 678, 60, 24, {boss: id}]),
    ['cumrua', 1352, 826, 138, 36], ['dautruong', 206, 838, 0, 0], ['thung', 60, 860, 90, 36],
    // bought from Cụ Rùa
    ['tham', 768, 482, 0, 0, {decor: 'tham', flat: true}],
    ['hoa', 480, 246, 26, 12, {decor: 'hoa'}], ['hoa', 1052, 246, 26, 12, {decor: 'hoa'}], ['hoa', 44, 466, 26, 12, {decor: 'hoa'}], ['hoa', 1492, 466, 26, 12, {decor: 'hoa'}],
    ['tranh', 390, 108, 0, 0, {decor: 'tranh', hung: true}], ['cau', 634, 128, 0, 0, {decor: 'cau', hung: true}], ['cauphai', 902, 128, 0, 0, {decor: 'cau', hung: true}],
    ['trong', 446, 640, 48, 20, {decor: 'trong'}], ['ca', 1106, 366, 68, 24, {decor: 'ca'}], ['lan', 1080, 640, 60, 20, {decor: 'lan'}]
  ];
  // Blocks that are not under one of the things: the back wall, the arch, the poles of the banner.
  const BLOCKS = [[0, 0, W, WALL], [0, 0, 14, H], [W - 14, 0, 14, H], [0, H - 14, W, 14], [648, WALL, 54, 70], [834, WALL, 54, 70], [702, WALL, 132, 34], [137, 828, 12, 12], [265, 828, 12, 12]];
  // The people, the fire with the heroes round it, the straw men (the last one runs on a rail).
  const FOLK = {chu: [668, 292], bep: [160, 314], tho: [1344, 322], thu: [284, 600], khach: [372, 330]};
  const FIRE = {x: 768, y: 482, rx: 246, ry: 116}, START = [768, 320], DUMMIES = [[640, 770], [768, 752], [896, 770]];
  const PEN = {x0: 60, y0: 556, x1: 330, y1: 716}, YARD = {x: 556, y: 690, w: 424, h: 172};
  const ROOMS = {bep: {x: 14, y: WALL, w: 446, h: 314, name: 'BẾP'}, tho: {x: 1072, y: WALL, w: 450, h: 270, name: 'XƯỞNG'}, thu: {x: 14, y: 500, w: 336, h: 232, name: 'CHUỒNG THÚ'}};
  const HEROES = globalThis.Journey.HEROES;
  // Where hero k waits by the fire. Nobody stands on the four ways in.
  const seat = k => { const a = (22.5 + k * 45) * Math.PI / 180; return {x: Math.round(FIRE.x + FIRE.rx * Math.cos(a)), y: Math.round(FIRE.y + FIRE.ry * Math.sin(a))}; };

  function map(kit) {
    const walls = BLOCKS.map(([x, y, w, h]) => ({x, y, w, h}));
    const have = globalThis.Camp.decor;
    for (const [, x, y, w, h, o] of THINGS) if (w && (!o?.decor || have.includes(o.decor))) walls.push({x: x - w / 2, y: y - h, w, h});
    kit.indexWalls(walls, W, H);
    const open = new Uint8Array(COLS * (ROWS + 1)), side = new Uint8Array((COLS + 1) * ROWS);
    return {walls, links: kit.buildLinks(COLS, ROWS, open, side), terrain: '.'.repeat(COLS * ROWS), theme: 'camp', portals: [], landmarks: [], name: 'Quán Trọ Miệng Hầm',
      spots: {at: [START, ...DUMMIES].map(([x, y]) => ({x, y}))}};
  }

  // ---- What can be used, and from where -----------------------------------------------------------
  // {id, x, y, r, name, act}: `act` is the word on the button. `closed`: somebody is still missing.
  function spots(j, hero) {
    const back = id => j.folk.includes(id), list = [
      {id: 'cua', x: 768, y: 226, r: 74, name: 'Cửa Hầm', act: 'Xuống hầm'},
      {id: 'bang', x: 536, y: 222, r: 58, name: 'Bảng Truy Nã', act: 'Xem trùm'},
      {id: 'viec', x: 1000, y: 222, r: 58, name: 'Việc Đang Treo', act: 'Xem việc'},
      {id: 'chu', x: FOLK.chu[0], y: FOLK.chu[1], r: 58, name: 'Bà Hai Chủ Quán', act: 'Nói chuyện'},
      {id: 'bep', x: 160, y: 380, r: 76, name: back('bep') ? 'Bác Bếp Mập' : 'Bếp nguội', act: back('bep') ? 'Gọi món' : 'Ngó vào', closed: !back('bep')},
      {id: 'tho', x: 1300, y: 356, r: 72, name: back('tho') ? 'Cô Thợ Rèn' : 'Lò tắt', act: back('tho') ? 'Vào xưởng' : 'Ngó vào', closed: !back('tho')},
      {id: 'thu', x: FOLK.thu[0], y: FOLK.thu[1] + 14, r: 64, name: back('thu') ? 'Thằng Bé Chăn Thú' : 'Chuồng trống', act: back('thu') ? 'Xem thú' : 'Ngó vào', closed: !back('thu')},
      {id: 'rua', x: 1352, y: 846, r: 76, name: 'Quầy Cụ Rùa', act: 'Mua đồ'},
      {id: 'dau', x: 206, y: 832, r: 72, name: 'Cổng Đấu Trường', act: 'Chế độ khác'}
    ];
    if (j.decor.includes('trong')) list.push({id: 'trong', x: 446, y: 650, r: 52, name: 'Trống Cơm', act: 'Gõ'});
    if (j.decor.includes('ca')) list.push({id: 'ca', x: 1106, y: 376, r: 52, name: 'Bể Cá Vàng', act: 'Cho ăn'});
    if (j.decor.includes('lan')) list.push({id: 'lan', x: 1080, y: 650, r: 52, name: 'Đầu Lân', act: 'Múa'});
    if (guest(j)) list.push({id: 'khach', x: FOLK.khach[0], y: 372, r: 44, name: 'Người Lạc Đường', act: 'Nói chuyện'});
    for (const [, x, y, , , o] of THINGS) if (o?.boss) list.push({id: 'be', boss: o.boss, x, y: y + 12, r: 46, name: j.met[o.boss]?.won ? DEFS[o.boss].name : 'Bệ còn trống', act: 'Xem'});
    HEROES.forEach((id, k) => { if (id !== hero) { const p = seat(k); list.push({id: 'doi', hero: id, x: p.x, y: p.y, r: 46, name: '', act: 'Đổi sang'}); } });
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
      ['c-chao', () => true, 'Chào mừng tới quán! Cái cửa đá kia dẫn xuống hầm. Xuống đi, tôi giữ ghế cho.'],
      ['c-nguoi', j => j.runs > 0 && !j.folk.length, 'Người làm của tôi kẹt cả dưới đó. Gặp cái lồng nào thì phá giúp tôi.'],
      ['c-thua', j => j.runs > 0 && !j.wins, 'Gục à? Ai xuống lần đầu cũng thế. Đồng Cổ nhặt được vẫn là của cậu.'],
      ['c-bep', j => j.folk.includes('bep'), 'Bếp đỏ lửa lại rồi! Ăn gì trước khi đi cũng được, món nào cũng có giá của nó.'],
      ['c-tho', j => j.folk.includes('tho'), 'Nghe tiếng búa chưa? Cô Thợ Rèn về rồi đấy. Đem Đồng Cổ cho cổ.'],
      ['c-thu', j => j.folk.includes('thu'), 'Thằng nhỏ về là quán có thêm lông mèo. Thôi, cũng vui.'],
      ['c-du', j => guest(j), 'Đủ người cả rồi! Bữa nay quán mời. Mời nước lọc thôi.'],
      ['c-trum', j => Object.values(j.met).some(m => m.won), 'Trùm hạ rồi thì tượng nó đứng bên phải nhà. Mỗi huy chương là một chấm vàng trên bệ.'],
      ['c-thang', j => j.wins > 0, 'Đi hết ba tầng rồi về ăn cơm như không! Từ nay chọn được Bậc ở cửa hầm.'],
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
    rua: ['Mua cái đèn lồng đi. Quán tối quá, ta đếm tiền không rõ.', 'Chậm mà chắc. Ta tám trăm tuổi rồi.']
  };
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
    if (!j.runs) return 'cua';
    if (j.folk.includes('tho') && j.dong >= 20 && !j.open.length) return 'tho';
    if (j.folk.includes('bep') && !j.told.includes('b-ve')) return 'bep';
    if (j.folk.includes('thu') && !j.told.includes('u-ve')) return 'thu';
    if (j.dong >= 15 && !j.decor.length && j.runs > 1) return 'rua';
    return '';
  }

  globalThis.Camp = {COLS, ROWS, W, H, WALL, THINGS, FOLK, FIRE, START, DUMMIES, PEN, YARD, ROOMS, HEROES, seat, map, spots, near, guest, say, waiting, guide, MISSING, decor: []};
})();
