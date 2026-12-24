// Hội Thợ Săn: "Chuyến Bay 07", a story in four parts. On the board it is a free holiday. The whole
// book, what is true and which clue pays off where: prototypes/hoi-tho-san/truyen/chuyen-bay-07.md.
// Here: its clues, who speaks, the three grounds (the island is the one of Chạy Bo), the Inspector's
// brain, and one script a part. No screen in here: flight-art.js draws it.
//
// The numbers. Twenty seats, five parties, a boat with four places, five trips: always, whoever plays. The
// party is n of the twenty (four to eight), the others are 20 - n: so many beds, cups, cases and tickets,
// so many asleep in the plane, so many carried home before the last places, which are the party's own.
// More than four: not even winning brings all of them home, and the loudspeaker says so (`over`).
//
//   1 nhakhach  Phòng Số 4   a room without a window, a corridor without a way out, somebody counts the beds
//   2 maybay    Chuyến 07    twenty seats, twenty-one counted, 18:06 is coming
//   3 dao       Bốn Chỗ      five parties, one boat, and a loudspeaker that wants a fight
//   4 thaploa   Tháp Loa     whose voice it is, and who was one too many
(() => {
  'use strict';
  const T = 64, TAU = Math.PI * 2, S = Tale.SCRIPTS, {MOBS, ACT, Mob} = Dungeon;
  const rand = n => Math.floor(Math.random() * n), roll = (lo, hi) => lo + Math.random() * (hi - lo), pick = l => l[rand(l.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), turn = a => Math.atan2(Math.sin(a), Math.cos(a));
  const px = (x, y) => ({x: (x + 0.5) * T, y: (y + 0.5) * T});

  // ---- The clues, in the order somebody curious would meet them. means: what it tells, for the notebook and the
  // corner of the screen; never more than one has seen by then. `where` is all the slip says of a missed one.
  Saga.CLUES.dao = [
    {id: 've', name: 'Dòng chữ tay trên vé', means: 'Có người viết “Đi chơi vui vẻ nhé”. Ô “Tới nơi” thì chưa ai bấm.', where: 'Trong túi áo'},
    {id: 'khan', name: 'Khăn ấm mùi hoa sữa', means: 'Ngửi xong là nhẹ đầu, buồn ngủ.', where: 'Phòng số 4'},
    {id: 'tranh', name: 'Cửa sổ vẽ bằng sáp màu', means: 'Phòng không có cửa sổ thật. Tranh vẽ thuyền chở bốn người, trên bờ còn đông.', where: 'Phòng số 4'},
    {id: 'so', name: 'Bảy dòng trong sổ, cùng một ngày', means: 'Đã có nhiều người ở phòng này trước mình. Ai cũng ghi ngày 7 tháng 7.', where: 'Phòng số 4'},
    {id: 'anh', name: 'Tấm ảnh bị bấm lỗ', means: 'Có người cao lêu nghêu khiêng một cái thùng lên máy bay.', where: 'Trên tường phòng số 4'},
    {id: 'the', name: 'Thẻ hành lý ố vàng', means: 'Tên mình có ở đây từ lâu, dù mình mới tới.', where: 'Chỗ để vali'},
    {id: 'luat', name: 'Bốn dòng viết thêm', means: 'Chuông kêu thì về ghế. Khoang hàng khoá bằng giờ trên mọi đồng hồ.', where: 'Túi ghế trên máy bay'},
    {id: 'nhatky', name: 'Nhật ký bay dừng ở 18:06', means: 'Phi công thật nhảy dù từ 17:30. Không ai lái máy bay này.', where: 'Buồng lái'},
    {id: 'thung', name: 'Cái thùng đã nổ từ lâu', means: 'Nó nổ lúc 18:06. Ngày cứ lặp lại nên nó cứ nổ lại.', where: 'Khoang hàng'},
    {id: 'hopdong', name: 'Hợp đồng ngày 30 tháng 6', means: 'Máy bay rơi thì hãng bay được tiền. Họ muốn nó rơi.', where: 'Khoang hàng'},
    {id: 'xac', name: 'Xác máy bay có cây mọc', means: 'Chính là chiếc mình vừa nhảy ra. Nó rơi từ nhiều năm trước.', where: 'Đâu đó trên đảo'},
    {id: 'ghe12', name: 'Nhật ký của khách ghế 12', means: 'Thuyền quay lại được nhiều chuyến. Không cần giành bốn chỗ.', where: 'Một cái trại trên đảo'},
    {id: 'bang', name: 'Giọng nói trong cuộn băng', means: 'Câu “bốn chỗ” trên loa là băng thu sẵn, không phải người đang nói.', where: 'Chỗ nào có loa'}
  ];

  Object.assign(Tale.WHO, {
    ve: {name: 'Tấm Vé', pic: ['x', 'giay'], color: '#ffe27a'}, phieu: {name: 'Phiếu Góp Ý', pic: ['x', 'giay'], color: '#9ff0a8'}, nhiemvu: {name: 'Tờ Nhiệm Vụ', pic: ['x', 'thu'], color: '#d9b8ff'},
    loaphong: {name: 'Loa Nhà Khách', pic: ['x', 'loa'], color: '#ffd9a0'}, loamay: {name: 'Loa Trong Khoang', pic: ['x', 'loa'], color: '#a8e4ff'}, loadao: {name: 'Cái Loa', pic: ['x', 'loa'], color: '#ff9a7a'}, loasoat: {name: 'Người Soát Vé, Qua Loa', pic: ['m', 'soatve'], shade: true, color: '#cfd6ff'},
    soatve: {name: 'Người Soát Vé', pic: ['m', 'soatve'], color: '#cfd6ff'}, dep: {name: 'Tiếng Dép Ngoài Hành Lang', pic: ['m', 'soatve'], shade: true, color: '#b9a8e8'},
    sao: {name: 'Sáo', pic: ['f', 'sao'], color: '#8fe3d0'}, saodai: {name: 'Sáo', pic: ['f', 'saodai'], color: '#8fe3d0'}, bodam: {name: 'Tiếng Trong Bộ Đàm', pic: ['f', 'sao'], shade: true, color: '#8fe3d0'},
    bena: {name: 'Bé Na, Ghế 9', pic: ['f', 'bena'], color: '#ffb3c8'}, khach: {name: 'Khách Vừa Tỉnh', pic: ['f', 'khacha'], color: '#ffe9b8'}, ghe12: {name: 'Khách Ghế 12 Viết', pic: ['x', 'giay'], color: '#f6eccb'},
    okhoa: {name: 'Ổ Khoá Số', pic: ['x', 'thung'], color: '#cfd6e4'}
  });

  // ==== The grounds =====================================================================================
  // Along the north wall of the corridor, in cells: the other rooms (number, where), the lamps, what hangs under the ceiling.
  const HALL = {x0: 46, x1: 91, y0: 15, y1: 19, doors: [[5, 49.4], [3, 57.4], [2, 65.4], [1, 73.4]], lamps: [47.2, 53.4, 61.4, 69.4, 77.4, 82.2, 87.2], exit: 84.8, staff: 89.4, speakers: [55.4, 71.4, 86.2], sirens: [51.2, 59.4, 67.4, 75.4, 83, 88]};
  const MAKE = {
    // One room, north wall painted by flight-art.js: a door, a picture where a window should be, four beds,
    // and room for four folding ones. Behind the door a corridor of forty-five steps: four more doors, a
    // trolley or two in the way, and at its far end something that looks like a way out.
    nhakhach() {
      const b = new Places.Board();
      b.rect(41, 21, 54, 27, 'f'); b.rect(45, 24, 50, 26, 'c');
      b.rect(46, 15, 90, 18, 'f'); b.rect(52, 19, 52, 20, 'f');
      b.block(61, 15, 1, 1, 'h', 3); b.block(69, 18, 1, 1, 'h', 3); b.block(78, 15, 1, 1, 'h', 3);
      b.room('Phòng Số 4', 'start', 47.5, 25, 6, 2);
      b.block(47, 24, 2, 1, 'h', 8); b.block(50, 27, 3, 1, 'h', 8); b.block(41, 27, 1, 1, 'h', 12); b.block(54, 27, 1, 1, 'h', 12); b.block(41, 24, 1, 1, 'h', 12);
      const at = (name, x, y) => { b.points[name] = {x: x * T, y: y * T}; };
      at('tuong', 48, 21); [42.1, 43.7, 46.9, 48.5].forEach((x, k) => at('giuong' + k, x, 22.05)); [[43.9, 25.7], [45.5, 25.7], [54.25, 23.2], [54.25, 25.2]].forEach(([x, y], k) => at('giuong' + (k + 4), x, y));
      at('cuaso', 45.3, 21.7); at('anh', 50.4, 21.6); at('cua', 52.5, 21.7); at('ban', 48, 25.9); at('khan', 42.6, 24.7); at('vali', 51.5, 26.7); at('cay', 54.5, 27.6); at('cay2', 41.5, 27.6); at('tra', 52.5, 22.6);
      at('ngoai', 52.5, 17.4); HALL.doors.forEach(([n, x]) => at('phong' + n, x, 15.7)); at('thoat', HALL.exit, 15.8); at('nhanvien', HALL.staff, 15.8); at('xe0', 61.5, 15.9); at('xe1', 69.5, 18.9); at('xe2', 78.5, 15.9);
      const then = b.door(52, 19, 1, 2), m = b.finish({name: 'Nhà Khách Mây Lành', theme: 'nhakhach', land: 'nhakhach', view: [39, 12, 93, 30]});
      m.plan.doors[then].bare = true; m.plan.locks = [then]; return m;
    },
    // The plane from above, nose to the right: cargo, ten rows of two seats, the cockpit.
    maybay() {
      const b = new Places.Board();
      b.rect(22, 22, 28, 26, '.'); b.rect(29, 24, 30, 24, '.'); b.rect(31, 22, 61, 26, '.'); b.rect(31, 24, 61, 24, 'c'); b.rect(62, 24, 63, 24, '.'); b.rect(64, 22, 68, 26, '.');
      b.room('Khoang Khách', 'start', 58, 24, 3, 2).room('Khoang Hàng', 'glade', 25, 24, 3, 2).room('Buồng Lái', 'glade', 66, 24, 2, 2).room('Đuôi Khoang', 'glade', 36, 24, 5, 2);
      // Seat n: one row forward is three cells to the right. The first four belong to the party and can be
      // sat on; 5 to 8 are taken away like a door for a party that is larger (S.dao2).
      const own = [];
      for (let n = 1; n <= 20; n++) { const c = (n - 1) >> 1, x = 60 - 3 * c, y = n % 2 ? 22 : 26; if (n > 8) b.block(x, y, 1, 1, 'h', 6); else if (n > 4) own.push([x, y]); b.points['ghe' + n] = px(x, y); }
      b.point('than', 46, 22); b.point('cuahang', 31.2, 24).point('buonglai', 65.6, 24).point('thung', 25, 24).point('can0', 31, 22.7).point('can1', 32.4, 22.7).point('cua', 31.7, 23.2);
      b.block(24, 24, 2, 1, 'h', 6); b.block(22, 22, 1, 1, 'h', 6); b.block(22, 26, 2, 1, 'h', 6); b.block(27, 22, 2, 1, 'h', 6); b.block(67, 22, 1, 5, 'h', 4);
      const d = b.door(29, 24, 2, 1), seats = own.map(([x, y]) => b.door(x, y, 1, 1)), m = b.finish({name: 'Chuyến Bay 07', theme: 'maybay', land: 'maybay', view: [20, 19, 71, 29]});
      for (const k of seats) m.plan.doors[k].bare = true;
      m.plan.locks = [d]; m.plan.seats = seats; return m;
    },
    // A beach with one boat, a path under the wires, and the yard at the foot of the tower.
    thaploa() {
      const b = new Places.Board(), way = [[14, 32], [22, 31], [30, 27], [38, 28], [46, 25], [56, 24], [68, 24]];
      b.blob(15, 31, 8, 6); b.blob(34, 27, 6, 4.4); b.blob(68, 25, 11.6, 8.2, '.', 0.06);
      const line = b.road(way, 3, 'r'); b.smooth(3); for (const [x, y] of line) b.hold(x, y, 1);
      b.rect(55, 12, 56, 38, 'v'); b.rect(55, 23, 56, 26, 'r'); const san = [b.gateOf([56, 23, 1, 4], 'thaploa')];   // one way into the yard: past the ticket barrier
      for (const [x, y, rx, ry] of [[10, 37.8, 11, 3.9], [25, 36, 5, 3], [30, 33, 4, 2], [45, 31, 5, 2.4], [7, 28, 2.4, 5]]) b.blob(x, y, rx, ry, 'w', 0.08, '.v');
      b.shore('s'); b.hold(68, 25, 7); b.hold(13, 31.6, 2.3);
      b.room('Bến Thuyền', 'start', 14, 31, 6, 4).room('Đường Dây Loa', 'glade', 36, 27, 7, 4).room('Chân Tháp', 'lair', 68, 25, 11, 8);
      b.block(66, 17, 4, 2, 'h', 6);
      b.block(59, 21, 1, 1, 'h', 6); b.block(77, 21, 1, 1, 'h', 6); b.block(60, 29, 2, 1, 'h', 6); b.block(74, 30, 4, 1, 'h', 6);   // crates, cases, four seats out of a plane: along the edge, the middle is for the fight
      b.point('ben', 13, 33).point('thuyen', 13, 36).point('sao', 16, 31).point('duong', 35, 27).point('san', 68, 26).point('thap', 68, 18).point('may', 71.5, 19.6).point('mic', 64.6, 19.6).point('cong', 51.6, 24.6);
      b.point('cot0', 22, 28.6).point('cot1', 32, 24.6).point('cot2', 43, 22.8).point('cot3', 53, 21.4);
      b.bushes(9); b.rocks(7);
      const m = b.finish({name: 'Tháp Loa', theme: 'thaploa', land: 'thaploa', view: [2, 14, 82, 41]});
      m.plan.ring = {doors: san, at: b.points.san, out: b.points.cong, name: 'Chân Tháp', look: 'thaploa'};
      return m;
    }
  };
  const NAMES = {nhakhach: 'Nhà Khách Mây Lành', maybay: 'Chuyến Bay 07', thaploa: 'Tháp Loa'};
  for (const id of Object.keys(MAKE)) { Places.MAKE[id] = MAKE[id]; Land.LANDS[id] = {name: NAMES[id], theme: id, trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true}; }

  // ==== Whoever is not a person ===========================================================================
  Object.assign(MOBS, {
    cuongve: {name: 'Cuống Vé', hp: 40, r: 14, speed: 138, touch: 7, gold: 1, cost: 1, mass: 1.2, fly: true},
    soatve: {name: 'Người Soát Vé', title: 'Quy định là quy định', hp: 1160, r: 26, speed: 92, touch: 10, gold: 40, mass: 0, big: 2}
  });
  for (const k of ['cuongve', 'soatve']) if (!Dungeon.KINDS.includes(k)) Dungeon.KINDS.push(k);

  Object.assign(Mob.prototype, {
    // A swirl of punched tickets: hovers at a distance, folds itself into a dart, flies straight.
    *cuongve() {
      for (;;) {
        yield* this.kite(130, 220, roll(0.5, 1.1));
        if (!this.sees() || !(yield* this.token())) continue;
        const a = yield* this.aim(0.62, 260, 12, {wall: true});
        this.d.e.emit('vung', this.p, this.slot);
        yield* this.dash(a, 520, 260, 11, {knock: 24, width: 8});
        this.free(); yield* this.rest(0.7);
      }
    },
    // "Where is your place?" is the one thing he asks, in four ways. Between two rounds he covers his ears
    // and nothing touches him, until somebody says at the microphone what is true (S.dao4).
    *soatve() {
      const p = this.p, d = this.d;
      yield* this.intro(1.8);
      for (;;) {
        const move = this.stage > 2 && !this.told ? 'ghe' : this.swear('ghe') || this.choose({ghe: 3, soat: 3, cuong: 2.6, dem: this.stage > 1 ? 2.8 : 1.4, den: this.stage > 1 ? 2.2 : 0});
        if (move === 'ghe') yield* this.seats();
        else if (move === 'soat') {
          for (let k = 0, n = 1 + this.stage; k < n; k++) {
            const a = yield* this.aim(k ? 0.42 : 0.7, 720, this.r + 6, {wall: true});
            d.e.emit('huc', p, this.slot);
            const x = p.x, y = p.y; yield* this.dash(a, 620, 720, 20, {knock: 80, breaks: true});
            // A line of holes stays behind: one breath later they snap shut.
            const g = Math.hypot(p.x - x, p.y - y);
            for (let u = 60; u < g; u += 92) { const q = {x: x + Math.cos(a) * u, y: y + Math.sin(a) * u}; d.lob(this, q.x, q.y, 40, 0.7 + u / 1400, 12); }
            d.e.emit('bamlo', p, this.slot);
          }
        } else if (move === 'cuong') yield* this.fanBack();
        else if (move === 'dem') yield* this.countOut();
        else yield* this.lantern();
        yield* this.rest(this.angry ? 0.55 : 0.85);
      }
    },
    // Numbered places on the floor, one for everybody. When he snaps the punch, whoever has none of their
    // own is punched. Once he has been told that the boat comes back (stage 3) there are half as many, and
    // the way out is what the party has just said to him: sit for a moment, get up, let the next one sit.
    *seats() {
      const p = this.p, d = this.d, v = d.v, up = d.standing(), r0 = roll(0, TAU), few = this.stage > 2, n = few ? Math.max(1, Math.ceil(up.length / 2)) : Math.max(2, up.length), secs = few ? 3.6 : 2.6;
      const sat = d.sat = few ? new Map() : null;
      d.shout('soatve', few ? pick(['Ghế có hạn. Ai dư thì đứng.', 'Hết chỗ. Mời quý khách dư ra ngoài.']) : pick(['Mời quý khách ngồi đúng ghế.', 'Mỗi vé một chỗ.', 'Chỗ của quý khách ở đâu?']));
      if (few && !this.told) { this.told = true; d.t?.bark('sao', 'Ngồi một nhịp rồi nhường cho người khác! Vẫn còn lượt sau!', 3.4); }
      const c = d.pt.san, list = Array.from({length: n}, (_, k) => { const a = r0 + k / n * TAU; return d.inside(c.x + Math.cos(a) * (n > 2 ? 210 : 170), c.y + Math.sin(a) * 150, 24); });
      const w = v ? v.plates = {list: list.map(q => ({x: q.x, y: q.y, on: null})), p: 0, n: 0, need: n, r: 44, look: 'ghe'} : null;
      d.e.emit('goi', p, this.slot);
      yield* this.pose(ACT.wind, secs, k => {
        if (w) { d.t.stand(w); w.p = k; }
        if (w && sat) for (const {on} of w.list) if (on) { const was = sat.get(on) || 0; sat.set(on, was + this.dt); if (was < Trek.SIT && was + this.dt >= Trek.SIT) d.e.emit('dubam', on, d.heroes.indexOf(on), 'ĐÃ NGỒI'); }
      });
      if (w && v.plates === w) v.plates = null;
      d.e.emit('bamlo', p, this.slot);
      if (sat) this.shared = true;
      if (sat && d.standing().every(h => sat.get(h) >= Trek.SIT)) d.crack(this, 16, true);   // nobody was one too many
      for (const h of d.standing()) { if (sat?.get(h) >= Trek.SIT) continue; const at = list.filter(q => gap(q, h) < 50), two = at.length && d.standing().some(o => o !== h && gap(o, at[0]) < 50); if (!at.length || two) { d.strike(h, this, 19, {knock: 60, a: Math.atan2(h.y - p.y, h.x - p.x)}); d.e.emit('dubam', h, d.heroes.indexOf(h), two ? 'DƯ MỘT!' : 'SAI CHỖ!'); } }
      d.sat = null; yield* this.pose(ACT.strike, 0.4);
    },
    // Tickets fan out, stop in the air, and come home.
    *fanBack() {
      const p = this.p, d = this.d;
      for (let k = 0; k < 1 + (this.stage > 2); k++) {
        yield* this.pose(ACT.wind, k ? 0.4 : 0.6, () => this.face(this.toward()));
        const a = p.a, n = 5 + this.stage * 2, wide = 1.5, far = 330, out = [];
        for (let i = 0; i < n; i++) { const b = a + (i / (n - 1) - 0.5) * wide, g = Math.min(far, d.reach(p, b, far, 6)); this.shot(b, 330, 11, 've', {rad: 8, life: g / 330}); out.push({x: p.x + Math.cos(b) * (g + 14), y: p.y + Math.sin(b) * (g + 14), t: g / 330}); }
        d.e.emit('ban', p, this.slot);
        for (const q of out) d.later.push({t: q.t + 0.35, run: () => { if (this.gone || this.deaf) return; const b = Math.atan2(p.y - q.y, p.x - q.x); d.shot(this, q.x, q.y, b, 360, 11 * this.power, 've', 8, gap(p, q) / 360); }});
        yield* this.pose(ACT.strike, 0.3); yield* this.wait(0.5);
      }
    },
    // He stands in the middle and counts to four; every number falls on a quarter of the yard. One he leaves out.
    *countOut() {
      const p = this.p, d = this.d, c = d.pt.san, skip = rand(4), r0 = pick([0, Math.PI / 4]), beat = this.stage > 2 ? 0.55 : 0.68;
      yield* this.leap(c.x, c.y, 0.7);
      d.circle(this, p.x, p.y, 90, 14, 80); d.e.emit('dap', p, this.slot);
      d.shout('soatve', ['…hai, ba, bốn.', 'Một… ba, bốn.', 'Một, hai… bốn.', 'Một, hai, ba…'][skip]);
      const all = [0, 1, 2, 3].filter(k => k !== skip);
      all.forEach((k, i) => this.mark({k: 'cone', x: p.x, y: p.y, a: r0 + k * Math.PI / 2, r: 460, w: Math.PI / 4 - 0.04, d: 0.95 + i * beat}));
      for (let i = 0; i < all.length; i++) {
        yield* this.pose(i ? ACT.strike : ACT.wind, i ? beat : 0.95);
        d.cone(this, p.x, p.y, r0 + all[i] * Math.PI / 2, 460, Math.PI / 4 - 0.04, 18, 40); d.e.emit('dap', p, this.slot);
      }
      yield* this.pose(ACT.strike, 0.25);
    },
    // Lights out. Only his lamp is left; whoever it rests on, he comes to.
    *lantern() {
      const p = this.p, d = this.d, h0 = d.s.dg.hunt.dark, e = {x: p.x, y: p.y, a: p.a, r: 420, w: 0.34, rays: Array(11).fill(420), doubt: 0};
      d.shout('soatve', pick(['Tắt đèn. Kiểm tra vé.', 'Ai còn thức?'])); d.e.emit('tatden', p, this.slot); d.s.dg.hunt.dark = 1; d.eyes.push(e);
      const out = () => { d.s.dg.hunt.dark = h0; const k = d.eyes.indexOf(e); if (k >= 0) d.eyes.splice(k, 1); this.lampOut = null; };
      this.lampOut = out;
      for (let k = 0; k < 2 + (this.stage > 2); k++) {
        let on = null, side = pick([1, -1]), a0 = this.toward() - side * 1.3; e.doubt = 0;
        for (let s = 0; s < 2.2 && !on; s += this.dt) {
          p.act = ACT.wind; p.at = 0.3; this.vx = this.vy = 0; this.face(a0 + side * s * 1.25); Object.assign(e, {x: p.x, y: p.y, a: p.a});
          for (let i = 0; i < 11; i++) e.rays[i] = d.reach(e, e.a + (i / 10 - 0.5) * 2 * e.w, e.r, 4);
          on = d.standing().find(h => gap(h, p) < e.r && Math.abs(turn(Math.atan2(h.y - p.y, h.x - p.x) - p.a)) < e.w && d.clear(p, h, 4)) || null;
          yield;
        }
        if (!on) continue;
        e.doubt = 1; d.e.emit('dubam', on, d.heroes.indexOf(on), 'THẤY RỒI');
        const v = d.speedOf(on), q = d.inside(on.x + v.x * 0.3, on.y + v.y * 0.3, this.r); this.mark({k: 'circle', x: q.x, y: q.y, r: 96, d: 0.75});
        yield* this.leap(q.x, q.y, 0.75); d.circle(this, p.x, p.y, 96, 21, 90); d.e.emit('dap', p, this.slot); yield* this.pose(ACT.strike, 0.35);
      }
      out();
    },
    // A round is over: he covers his ears. The script opens them again (deaf = false).
    *soatveStage() {
      const p = this.p, d = this.d;
      yield* this.leap(d.pt.san.x, d.pt.san.y, 0.7);
      this.deaf = true; this.guarded = true; d.hush();
      while (this.deaf) { p.act = ACT.stun; p.at = 0.5; this.vx = this.vy = 0; yield; }
      this.guarded = false; d.crack(this, 45, true); yield* this.stun(2.2);
    }
  });

  // Whatever cuts him short puts the lights back on.
  const {drop} = Mob.prototype; Mob.prototype.drop = function () { drop.call(this); this.lampOut?.(); if (this.kind === 'soatve' && this.d.v?.plates?.look === 'ghe') { this.d.v.plates = null; this.d.sat = null; } };
  // "Everybody to their own seat": the machine-played ones leave the nearest one to whoever plays.
  const {dodge} = Trek.prototype;
  Trek.prototype.dodge = function (p, i, h) {
    const w = this.v?.plates?.look === 'ghe' ? this.v.plates : null, q = w && this.seat(p, i);
    if (w && this.rose(p)) { const o = w.list.find(o => gap(o, p) < w.r + 26); if (o) return {moveA: Math.atan2(p.y - o.y || 1, p.x - o.x), pace: 1}; }   // up, and out of the way
    if (!q) return dodge.call(this, p, i, h);
    return gap(p, q) < 12 ? {moveA: undefined, pace: 0} : {moveA: this.way(h.seatWay ??= {p, r: 17, wayTime: 0}, q) ?? Math.atan2(q.y - p.y, q.x - p.x), pace: 1};
  };
  // His paper: one more kind of shot.
  if (!Dungeon.STYLES.includes('ve')) Dungeon.STYLES.push('ve');

  // ==== What the parts share =============================================================================
  const lay = (d, h, q) => { h.x = q.x; h.y = q.y; h.dash = null; d.hero[d.heroes.indexOf(h)].prev = null; if (h.puppet) { h.puppet.x = q.x; h.puppet.y = q.y; } };
  // Whoever plays, on their feet. Nobody at all plays: everybody (tests).
  const real = d => { const l = d.heroes.filter(h => h.alive && !h.down), p = l.filter(h => !h.bot); return p.length ? p : l; };
  // The Inspector's lamp in the hands of a person of the story: a cone that somebody can stand in.
  const lampOf = (d, f, r = 270, w = 0.46) => { const e = {x: f.x, y: f.y, a: f.a, r, w, rays: Array(11).fill(r), doubt: 0}; d.eyes.push(e); return e; };
  const shine = (d, e, f) => { e.x = f.x; e.y = f.y; e.a = f.a; for (let k = 0; k < 11; k++) e.rays[k] = d.reach(e, e.a + (k / 10 - 0.5) * 2 * e.w, e.r, 4); };
  const lit = (d, e, h) => { const g = gap(h, e); return g < e.r && Math.abs(turn(Math.atan2(h.y - e.y, h.x - e.x) - e.a)) < e.w + 0.04 && d.clear(e, h, 4); };
  const dim = (d, e) => { const k = d.eyes.indexOf(e); if (k >= 0) d.eyes.splice(k, 1); };

  // ---- Beds. A bed is furniture: nobody stands on the blanket. While `open`, whoever comes to a free one lies
  // down in it, and pushing a direction for a moment gets them up again (the key they came with has to be let go
  // first). thing.in: who lies there (counted from 1), thing.hide: the blanket is over the head.
  // Nobody is in it from one picture to the next: they hop in and out (hop). In the dark, behind closed eyes, they just are there.
  const BED = {w: 50, up: 56, down: 58, stay: 0.32};
  // A small jump of somebody who is not fighting: no dust, nobody hurt (trek.js: stepPads).
  const hop = (h, to, secs = 0.32, high = 20) => { h.dash = null; h.hop = {t: 0, d: secs, x0: h.x, y0: h.y, x1: to.x, y1: to.y, high, lift: 0, soft: 1}; if (h.puppet) { h.puppet.x = to.x; h.puppet.y = to.y; } };
  function bunks(t, d, spots) {
    const all = spots.map((q, k) => ({x: q.x, y: q.y, by: null, thing: d.thing('giuong', q.x, q.y, {n: k, in: 0, hide: 0})})), rest = new Set(), push = new Map(), out = new Set();
    const over = (q, h) => Math.abs(h.x - q.x) < BED.w && h.y > q.y - BED.up && h.y < q.y + BED.down, bed = h => all.find(q => q.by === h), foot = q => { const far = {x: q.x, y: q.y + BED.down + 17}; return d.free(far.x, far.y) ? far : {x: q.x, y: q.y + BED.down + 1}; };   // a step away from the blanket
    const clear = q => d.free(q.x, q.y) && !all.some(o => over(o, q));
    const B = {all, open: false, tied: false, got: 0,
      lie(h, q, now = false) { q.by = h; rest.delete(h); push.set(h, 0); h.a = Math.PI / 2; if (now) { h.hop = null; lay(d, h, q); this.under(h, q); } else hop(h, q); },
      under(h, q) { q.thing.in = d.heroes.indexOf(h) + 1; d.e.emit('namxuong', q, d.heroes.indexOf(h)); },
      rise(h, at = null) { const q = bed(h); if (!q) return; q.by = null; q.thing.in = q.thing.hide = 0; out.add(h); lay(d, h, q); hop(h, at || foot(q), 0.36, 24); d.e.emit('ngoiday', q, d.heroes.indexOf(h)); },
      tuck(list = d.heroes) { for (const h of list) if (!bed(h)) { const q = all.find(o => !o.by); if (q) this.lie(h, q, true); } },     // everybody into a bed, wherever they are
      up() { for (const h of d.heroes) this.rise(h); },
      hide(on) { for (const q of all) q.thing.hide = q.by && on ? 1 : 0; },
      in(h) { return !!bed(h); },
      // The places as the rest of the game knows them: who has none yet gets an arrow, a bot its own.
      plates(w) { w.n = 0; const up = d.heroes.filter(h => h.alive && !h.down); w.list.forEach((o, k) => { o.on = all[k].by; if (o.on) w.n++; }); w.need = up.length; return w.n >= w.need; }
    };
    const step = (h, i) => {
      if (!h.alive || h.down) { const q = bed(h); if (q) { q.by = null; q.thing.in = 0; } return; }
      const q = bed(h), w = t.v.plates;
      if (q && h.hop) return;   // still on the way in
      if (q && !q.thing.in) { B.under(h, q); lay(d, h, q); return; }   // landed: whether the key is still down is seen from the next step on
      if (q) {
        const g = gap(h, q), dx = h.x - q.x, dy = h.y - q.y; if (!h.bot) d.e.waitRelease[i] = true; h.skillCd = Math.max(h.skillCd || 0, 0.2);   // nobody shoots, rolls or jumps from under a blanket
        if (!B.tied) {
          if (g > 40) { q.by = null; q.thing.in = q.thing.hide = 0; out.add(h); return; }
          if (g < 0.6) { rest.add(h); push.set(h, 0); } else if (rest.has(h)) push.set(h, push.get(h) + t.dt);
          if (push.get(h) > BED.stay) { const side = Math.abs(dx) > Math.abs(dy) ? {x: q.x + Math.sign(dx) * (BED.w + 1), y: q.y} : dy < 0 ? {x: q.x, y: q.y - BED.up - 1} : foot(q); B.got++; B.rise(h, clear(side) ? side : foot(q)); return; }
        }
        lay(d, h, q); h.a = Math.PI / 2; return;
      }
      const on = !h.air && !h.hop && all.find(o => over(o, h)); if (!on) { out.delete(h); return; }
      const mine = h.bot && w?.look === 'giuong' ? w.list.indexOf(d.seat(h, i)) : all.indexOf(on);
      if (B.open && !on.by && !out.has(h) && mine === all.indexOf(on)) { B.lie(h, on); return; }
      // Round it, not over it. One who walks by machine is helped along the edge.
      const ways = [{x: on.x - BED.w, y: h.y}, {x: on.x + BED.w, y: h.y}, {x: h.x, y: on.y - BED.up}, {x: h.x, y: on.y + BED.down}].filter(clear).sort((a, b) => gap(a, h) - gap(b, h)), to = ways[0] || foot(on);
      if (h.bot) { const flat = to.y !== h.y, k = 150 * t.dt, ends = flat ? [{x: on.x - BED.w - 1, y: to.y}, {x: on.x + BED.w + 1, y: to.y}] : [{x: to.x, y: on.y + BED.down + 1}, {x: to.x, y: on.y - BED.up - 1}], e = ends.filter(clear).sort((a, b) => gap(a, h) - gap(b, h))[0]; if (e) { if (flat) to.x += clamp(e.x - to.x, -k, k); else to.y += clamp(e.y - to.y, -k, k); } }
      h.x = to.x; h.y = to.y;
    };
    t.also((function* () { for (;;) { d.heroes.forEach(step); yield; } })());
    return B;
  }
  // Panic: the machine-played ones run about like everybody else would (d.scared: the two ends of where they run).
  // And in the room they go to bed the way one does in the dark: along the foot of the beds, then up to their own.
  const {follow} = Trek.prototype, LANE = 23.2 * T;
  Trek.prototype.follow = function (p, i, h) {
    const w = this.scared, q = !w && this.v?.plates?.look === 'giuong' && p.y > 20.8 * T ? this.seat(p, i) : null;
    if (q && gap(p, q) > 12) {
      const dx = q.x - p.x, off = Math.abs(dx) > 26, at = !off ? q : q.x > 53.5 * T ? (Math.abs(p.y - q.y) > 16 && p.x < 53.3 * T ? {x: 52.8 * T, y: q.y} : q) : Math.abs(p.y - LANE) > 14 ? {x: p.x + Math.sign(dx) * Math.min(Math.abs(dx), 0.8 * Math.abs(LANE - p.y)), y: LANE} : {x: q.x, y: LANE};
      return {moveA: Math.atan2(at.y - p.y, at.x - p.x), pace: 1, fire: false};
    }
    if (!w) return follow.call(this, p, i, h);
    if (!h.fear || (h.fear.t -= 1 / 60) <= 0 || !this.free(p.x + Math.cos(h.fear.a) * 40, p.y + Math.sin(h.fear.a) * 40)) { const far = p.x < w[0] ? 0 : p.x > w[1] ? Math.PI : null; h.fear = {t: roll(0.25, 0.6), a: far === null ? Math.random() * TAU : far + roll(-0.6, 0.6)}; }
    return {moveA: h.fear.a, pace: 1, fire: false};
  };

  // ==== 1 · Phòng Số 4 ===============================================================================
  S.dao1 = function* (t, d) {
    const P = d.pt, bag = t.bag, again = bag.lan || 0, n = t.many, over = Math.max(0, n - 4), spots = Array.from({length: Math.max(4, n)}, (_, k) => P['giuong' + k]), lock = d.plan.locks[0];
    // hall: the corridor can be seen; tat: how many of its lamps are out, from the far end; im: nobody snores any more; red: the alarm; sec: what is left of it; nv: the staff door.
    const room = d.thing('phong', P.tuong.x, P.tuong.y, {open: 0, night: 0, eye: 0, anh: 1, hall: 0, tat: 0, im: 0, red: 0, sec: 0, nv: 0, so: 0, ngay: over < 4 ? 1 : 0}), plant = d.thing('chaucay', P.cay.x, P.cay.y, {heo: 0}); d.thing('chaucay', P.cay2.x, P.cay2.y, {heo: 0});
    const B = bunks(t, d, spots); d.thing('bantiep', P.ban.x, P.ban.y - 26); d.thing('khaykhan', P.khan.x - 70, P.khan.y + 6); d.thing('vali', P.vali.x, P.vali.y + 60, {n: spots.length});
    [0, 1, 2].forEach(k => d.thing('xeday', P['xe' + k].x, P['xe' + k].y, {look: k % 2}));
    d.s.dg.hunt.dark = 0.2; B.tuck(); B.tied = true;   // nobody walks with their eyes shut

    yield* t.wait(1.4); d.e.emit('chuong', P.cua, -1);
    yield* t.say('loaphong', 'Kính chào quý khách. Bây giờ là bảy giờ sáng.', 'Chúc quý khách đi chơi vui vẻ nhé.');
    yield* t.wake();
    yield* t.say('toi', 'Đây là đâu? Vừa bước qua cổng mà giờ đang nằm trên giường. Mình ngủ từ lúc nào?');
    B.tied = false; B.up(); yield* t.wait(0.7);
    yield* t.say('ban', 'Chắc là nhà khách ghi trong tờ nhiệm vụ. Việc đầu tiên là ngủ một đêm ở đây mà.');
    yield* t.say('ban', over > 0 ? 'Phòng bốn giường, kê thêm ' + t.so(over) + ' giường xếp. Vừa đủ {n} người. Có người đếm trước rồi.' : 'Bốn giường, đúng bốn người. Họ biết trước mình đi mấy người.');
    yield* t.look('ve', 'toi', 'Trong túi áo có tấm vé. Ai đó viết tay: “Đi chơi vui vẻ nhé.”', 'Góc vé có một ô tròn ghi “Tới nơi”. Ô đó chưa ai bấm.'); t.find('ve');
    yield* t.say('phieu', 'Mời quý khách ghi ba mục góp ý trước khi ra ngắm biển.');
    yield* t.say('ban', 'Tờ nhiệm vụ cũng dặn ghi phiếu góp ý. Ghi đủ ba mục là xong việc, được về.');

    // Three nice things, each with something wrong in it.
    let ticks = 0; const forms = [];
    const form = (at, act, run) => forms.push(t.put({...at, act, main: true, r: 66, run: function* () { yield* run(); ticks++; goal(); }}));
    const goal = () => t.goal('Ghi Phiếu Góp Ý · ' + ticks + '/3 mục', ...forms.filter(q => !q.done));
    form(P.khan, 'Cầm khăn ấm', function* () {
      yield* t.look('khan', 'phieu', 'Mục 1. Khăn có đủ ấm không ạ?');
      yield* t.look('khan', 'toi', 'Khăn còn bốc khói, thơm mùi hoa sữa. Ngửi xong thấy nhẹ cả đầu.', 'Mùa này hoa sữa đâu có nở.'); t.find('khan');
    });
    form(P.cuaso, 'Ngắm biển qua cửa sổ', function* () {
      yield* t.look('tranh', 'phieu', 'Mục 2. Cảnh biển có đẹp không ạ?');
      yield* t.look('tranh', 'toi', 'Biển xanh, nắng vàng. Sóng đứng yên.', 'Đây là tranh sáp màu dán lên tường gạch. Phòng này không có cửa sổ.', 'Trong tranh có chiếc thuyền chở bốn người. Trên bờ còn đông lắm, ai cũng giơ tay.'); t.find('tranh');
    });
    form(P.ban, 'Ký vào sổ khách', function* () {
      yield* t.look('so', 'phieu', 'Mục 3. Mời quý khách ký tên vào sổ.');
      yield* t.look('so', 'toi', 'Bảy dòng, bảy nét chữ khác nhau. Dòng nào cũng ghi ngày 7 tháng 7.', 'Trang bên đã có sẵn tên: ' + t.names() + '. Mực khô từ lâu rồi.'); t.find('so');
      if (again) yield* t.look('so', 'toi', 'Dòng cuối cùng, chữ này là chữ mình. Vậy là mình tới đây rồi, mà không nhớ.');
    });
    goal(); t.why('Tờ nhiệm vụ ghi: đủ ba mục là xong việc, được về'); t.note('Lại gần mũi tên vàng rồi bấm để xem');
    yield* t.until(() => ticks === 3);
    t.note(''); t.goal('');
    yield* t.say('ban', 'Đủ ba mục rồi. Mục nào cũng có chỗ sai, nộp phiếu rồi về cho lẹ.');
    yield* t.look('phieu', 'phieu', 'Cảm ơn quý khách. Mời lật mặt sau.');
    d.e.emit('lat', t.me, -1);
    yield* t.look('phieusau', 'nho', 'Đọc được dòng này thì trà sắp tới. Đừng uống trà.');
    yield* t.look('phieusau', 'toi', again ? 'Nét chữ này cũng là chữ mình. Vậy là mình tự dặn mình.' : 'Chữ viết tay, viết vội. Có người từng ở phòng này và dặn lại người tới sau.');
    room.night = 1; d.s.dg.hunt.dark = 0.66; d.e.emit('tatden', P.cua, -1); yield* t.wait(0.8);
    yield* t.say('toi', 'Đèn trong phòng tắt hết. Nắng ở cửa sổ vẫn y nguyên.');
    yield* t.say('ban', 'Không ở đây chờ trà nữa. Ra ngoài tìm người hỏi cho rõ.');

    // The door, the hole in it, and what looks back.
    t.goal('Ra khỏi phòng này', P.cua); t.why('Có người dặn đừng uống trà. Ra ngoài hỏi cho rõ');
    yield* t.use({...P.cua, act: 'Mở cửa', secs: 0.8, r: 70}); d.e.emit('khoacua', P.cua, -1);
    yield* t.say('toi', 'Cửa không mở. Then cài ở bên ngoài, có người nhốt mình.', 'Trên cửa có một lỗ tròn, vừa bằng lỗ bấm vé. Nhìn qua đó thử.');
    yield* t.look('hanhlang', 'toi', 'Hành lang dài. Cuối hành lang có một ngọn đèn đung đưa, không thấy ai cầm.');
    room.eye = 1; d.e.emit('nhinlai', P.cua, -1);
    yield* t.look('mat', 'toi', 'Có một con mắt ghé vào lỗ, nhìn lại.');
    yield* t.say('dep', 'Lát nữa tôi quay lại điểm danh.');
    room.eye = 0; d.e.emit('dep', P.cua, -1);
    yield* t.say('ban', 'Người đó cài then nhốt mình. Phải ra khỏi đây trước khi người đó quay lại.');

    // A minute alone with the room. The picture hangs on a wire, and the bolt is within reach of a wire.
    let seen = 0; const left = [];
    const search = () => t.goal('Tìm thứ gì đó mở được cửa · ' + seen + '/2', ...left.filter(q => !q.done));
    left.push(t.put({...P.vali, act: 'Xem thẻ hành lý', main: true, r: 66, run: function* () {
      yield* t.look('the', 'toi', '{N} cái vali lạ hoắc, treo thẻ ghi tên tụi mình. Ngày bay: 7 tháng 7.', 'Giấy ố vàng, chạm vào là rụng. Tên mình nằm ở đây lâu lắm rồi.'); t.find('the'); seen++; search();
    }}), t.put({...P.anh, act: 'Gỡ tấm ảnh', main: true, r: 60, run: function* () {
      room.anh = 0;
      yield* t.look('anh', 'toi', 'Ảnh chụp chung trước máy bay. Hai mươi người khách, mặt ai cũng bị bấm một lỗ tròn.', 'Hai người còn nguyên mặt. Một người đeo tai nghe, nép sát mép ảnh.', 'Người kia cao lêu nghêu, quay lưng lại, đang khiêng một cái thùng.', 'Không thấy phi công đâu. Chắc là người cầm máy ảnh.'); t.find('anh');
      yield* t.say('ban', 'Ảnh treo bằng một sợi thép dài. Sợi này đút lọt lỗ cửa.'); seen++; search();
    }}));
    search(); t.why('Then cài ở bên ngoài, mà người đó sắp quay lại');
    yield* t.until(() => seen === 2 && !t.held);
    t.goal('Luồn sợi thép qua lỗ cửa', P.cua); t.why('Móc được cái then bên ngoài là cửa mở');
    yield* t.use({...P.cua, act: 'Kéo then cửa', secs: 1.6, r: 70});
    d.e.emit('mocua', P.cua, -1); room.open = room.hall = 1; d.unbolt(lock); yield* t.wait(0.7);

    // The corridor. It is long, somebody snores behind every door, and nobody wakes.
    yield* t.say('ban', 'Ngọn đèn đi rồi, hành lang không có ai. Đằng kia có bảng LỐI RA, đi mau.');
    t.goal('Tới chỗ bảng LỐI RA', P.thoat); t.why('Chỗ này nhốt khách trong phòng. Ra được cửa là về'); let far = 0;
    const knocks = HALL.doors.map(([k]) => t.put({...P['phong' + k], act: 'Gõ cửa phòng ' + k, r: 54, run: function* () {
      d.e.emit('gocua', P['phong' + k], -1); yield* t.wait(0.9);
      yield* t.say('toi', k === 5 && over >= 4 ? 'Phòng này trống. Bốn cái giường đã khiêng qua phòng mình.' : far++ ? 'Phòng này cũng ngáy đều đều, gọi không ai trả lời.' : 'Bên trong có người ngáy. Mùi hoa sữa bay ra từ khe cửa.');
    }}));
    t.also((function* () { yield* t.until(() => real(d).some(h => h.x > 60 * T)); if (!room.so) t.bark('ban', 'Phòng nào cũng ngáy. Không lẽ cả nhà khách còn ngủ?'); })());
    yield* t.use({...P.thoat, act: 'Đẩy cửa', secs: 0.8, r: 74}); knocks.forEach(q => t.drop(q)); t.shush();
    d.e.emit('giay', P.thoat, -1);
    yield* t.look('cuave', 'toi', 'Cửa làm bằng giấy vẽ. Cái tay nắm cũng tô bằng sáp vàng.', 'Góc cửa có ký tên: Na. Sau tờ giấy là gạch, khác màu hẳn với tường.');
    yield* t.say('ban', 'Chỗ này hồi trước là cửa thật, có người xây bịt lại. Họ không muốn khách ra ngoài.');

    // And there, as far from the beds as one can be, the slip in the pocket stops being green.
    t.goal(''); t.note(''); d.e.emit('nong', t.me, -1);
    yield* t.look('viec0', 'toi', 'Tờ nhiệm vụ trong túi nóng ran, cầm muốn phỏng tay.');
    d.e.emit('chaygiay', t.me, -1, 1); yield* t.look('viec1', 'toi', 'Con dấu B đang chảy ra. Chữ trên giấy cháy dần.');
    d.e.emit('chaygiay', t.me, -1, 2); yield* t.look('viec2', 'ban', 'Nó hoá tím rồi! Đây là nhiệm vụ cấp B mà!');
    d.e.emit('chaygiay', t.me, -1, 3); yield* t.look('viec3', 'nhiemvu', 'BÍ MẬT. Việc thật: về được tới nhà.');
    t.reveal(); room.so = 1; d.scared = [79 * T, 88 * T];
    // Everybody at once.
    const cries = ['CẤP B MÀ!', 'SAO LẠI TÍM?', 'ĐỌC LẠI COI!', 'BÍ MẬT HẢ?', 'MÌNH MUỐN VỀ!', 'AI NHẬN VIỆC NÀY?', 'KHÔNG PHẢI CẤP B!', 'CỬA ĐÂU RỒI?'], cry = function* (n, gapped) { for (let k = 0; k < n; k++) { const h = d.heroes[(k * 3 + 1) % d.heroes.length] || t.me; if (h.alive) d.e.emit('het', h, d.heroes.indexOf(h), cries[k % cries.length]); yield* t.wait(gapped); } };
    t.also(cry(8, 0.42)); yield* t.wait(3.8); d.scared = null; yield* t.wait(0.3);
    // They have run about; now they stand still and say what it means, before anything else happens.
    yield* t.say('ban', 'Giấy tím là cấp Bí Mật, khó hơn cả cấp S. Cô Mận đọc rõ ràng là cấp B mà.');
    yield* t.say('toi', 'Vậy “nghỉ mát miễn phí” là nói dối để dụ người tới. Việc thật chỉ có một câu: về được tới nhà.');
    yield* t.say('ban', 'Ghi vậy tức là ai tới đây cũng chưa chắc về được.'); yield* t.wait(0.6);
    // The lamps go out towards them, one after the other. Then it is quiet, and that is worse.
    for (let k = 1; k <= HALL.lamps.length; k++) { room.tat = k; d.e.emit('dentat', {x: HALL.lamps[HALL.lamps.length - k] * T, y: 15 * T}, -1); yield* t.wait(0.5 - k * 0.02); }
    t.shush(); room.im = 1; d.e.emit('imlang', t.me, -1); yield* t.wait(1.5);
    yield* t.say('ban', 'Đèn tắt dần từ đằng kia tới đây. Mấy phòng cũng hết ngáy rồi.'); yield* t.wait(0.7);

    // The alarm. First the world stops and it is said who comes, what for, and what one can do about it. Only then the seconds run.
    room.red = 1; d.e.emit('baodong', P.thoat, -1); yield* t.wait(1.2);
    yield* t.say('loaphong', 'Phòng bốn có khách rời giường. Hai mươi giây nữa, chúng tôi điểm danh từng giường.');
    yield* t.say('toi', 'Phòng bốn là phòng mình. Họ biết mình trốn ra rồi.');
    yield* t.say('ban', 'Phía này là tường gạch, hết đường. Chạy về phòng, chui vào chăn giả ngủ. Mau lên!');
    // Back to bed, all the way, before he has counted.
    let secs = 22 + over * 0.5; const w = t.v.plates = {list: spots.map(q => ({x: q.x, y: q.y, on: null})), p: 0, n: 0, need: n, r: 46, look: 'giuong'}; B.open = true; room.sec = secs; t.shush();
    t.why('Chui vào chăn giả ngủ, trước khi có người tới điểm danh'); t.note('Chạy vào giường trống là tự nằm xuống');
    let man = null, lamp = null; const safe = d.heroes.map(() => 0), rang = {}, once = (k, run) => { if (!rang[k]) { rang[k] = 1; run(); } };
    const hunted = () => real(d).filter(h => !B.in(h) && h.y < 21 * T).sort((a, b) => gap(a, man) - gap(b, man));
    const punch = h => {
      const k = d.heroes.indexOf(h); if (safe[k] > t.clock) return; safe[k] = t.clock + 2.6;
      d.e.emit('bamlo', h, k); d.e.emit('dubam', h, k, 'BẤM LỖ'); h.hp = Math.max(1, h.hp - h.maxHp * 0.1); h.invuln = Math.max(h.invuln || 0, 0.8);
      once('punch', () => t.bark('soatve', 'Quý khách rời giường. Bấm một lỗ.', 2));
    };
    for (let s = 0, siren = 0, done = 0; secs > 0; s += t.dt) {
      const all = B.plates(w); t.goal('VỀ GIƯỜNG NGAY! · ' + w.n + '/' + w.need + ' người', ...w.list.filter(q => !q.on));
      secs -= t.dt; done = all ? done + t.dt : 0; if (done > 0.7) break; room.sec = Math.max(0, Math.ceil(secs));
      if ((siren -= t.dt) <= 0) { siren = 1.9; d.e.emit('coi', t.me, -1); }
      if (s > 1.7 && !man) {     // the one door that was real
        room.nv = 1; d.e.emit('cuabat', P.nhanvien, -1); man = t.folk('soatve', P.nhanvien.x, P.nhanvien.y + 14, {sheet: 'q', kind: 'soatve', name: '', speed: 150, big: true, fade: 0}); man.a = Math.PI; lamp = lampOf(d, man, 250, 0.42);
      }
      if (s > 2.2) once('den', () => t.bark('toi', 'Có người cầm đèn đi ra! Đừng để ánh đèn chiếu trúng!', 2.8));
      if (s > 5.6) once('walk', () => t.bark('soatve', 'Xin quý khách đừng chạy trong hành lang.', 2.6));
      if (secs < 10) once('ten', () => t.bark('loaphong', 'Mười giây nữa điểm danh phòng bốn.', 2.2));
      if (man) {                 // he never runs, and he is never far behind
        const h = hunted()[0], g = h ? gap(h, man) : 0, to = h && h.y < 19.2 * T ? h : P.ngoai; man.to = {x: to.x, y: clamp(to.y, 15.8 * T, 18.2 * T)}; man.pace = clamp(120 + (g - 150) * 0.45, 105, 235);
        if (gap(man, man.to) < 26) man.to = null;
        shine(d, lamp, man); lamp.doubt = 0; if (h && lit(d, lamp, h)) punch(h);
      }
      yield;
    }
    // Whoever did not make it is brought back. The door shuts, the red goes out, and the lamp comes to the hole.
    const late = !B.plates(w) && real(d).some(h => !B.in(h) && !(h.bot && h.y > 20.8 * T)); let awake = late; room.sec = 0; t.shush();
    if (late) { t.goal(''); yield* t.lids(1, 0.18); } B.tuck(); B.plates(w); if (late) yield* t.wait(0.5);
    if (man) { t.gone(man); dim(d, lamp); } room.red = room.open = room.hall = room.nv = 0; d.unbolt(lock, true); d.e.emit('sapcua', P.cua, -1);
    B.hide(true); t.goal('Nằm yên. Đừng nhúc nhích'); t.why('Ông ấy đang rọi đèn qua lỗ cửa, soi từng giường'); t.note('Thả hết phím đi ra');
    if (late) { yield* t.lids(0, 0.5); t.bark('dep', 'Có khách đi lạc. Tôi đưa về giường rồi.', 2.4); }
    yield* t.wait(late ? 2.2 : 1.3); room.eye = 2; d.e.emit('soiden', P.cua, -1); const got = B.got; let beat = 0;
    for (let s = 0, whole = 4.6 + over * 0.45; s < whole; s += t.dt) {
      room.a = s / whole; if (!B.plates(w) || B.got > got) awake = true; if ((beat -= t.dt) <= 0) { beat = 0.9; d.e.emit('timdap', t.me, -1); }
      if (s < 2.4 && s + t.dt >= 2.4) { t.shush(); t.bark('dep', awake ? 'Phòng bốn… còn thức.' : 'Phòng bốn. Ngủ ngoan.'); } yield;
    }
    t.v.plates = null; room.eye = 0; B.open = false; B.hide(false); bag.nghi = awake ? 1 : 0;
    t.goal(''); t.note(''); yield* t.wait(1); B.up(); yield* t.wait(0.7);
    yield* t.say('ban', awake ? 'Ông ấy biết mình còn thức rồi. Cửa cài lại, lần này có thêm ổ khoá.' : 'Ông ấy đi rồi. Cửa cài lại, lần này có thêm ổ khoá.', 'Sợi thép rớt ngoài hành lang rồi. Giờ chỉ còn cách chờ người ta mở cửa.');

    // The tea.
    const tea = d.thing('tra', P.tra.x, P.tra.y, {n: spots.length}); d.e.emit('daytra', P.tra, -1);
    yield* t.say('dep', awake ? 'Khách khó ngủ thì uống trà vào.' : 'Trà của quý khách đây. Uống lúc còn nóng.');
    t.goal('Xem khay trà đẩy qua khe cửa', P.tra); t.why('Mặt sau phiếu dặn trà sắp tới. Đúng là có trà thật');
    yield* t.use({x: P.tra.x, y: P.tra.y + 24, act: 'Bưng khay trà', r: 66}); d.unthing(tea);
    const k = yield* t.ask('toi', '{N} tách trà còn bốc khói. Mặt sau phiếu dặn: đừng uống.', [{t: 'Đổ vào chậu cây', s: 'Tin lời dặn'}, {t: 'Uống một ngụm', s: 'Chưa biết ai viết lời dặn đó'}]);
    bag.tinh = k === 0 ? 1 : 0;
    if (k === 0) { plant.heo = 1; d.e.emit('heo', plant, -1); yield* t.wait(0.9); yield* t.say('toi', 'Cái cây rũ xuống ngay. May là chưa uống.'); }
    else { d.e.emit('uong', t.me, -1); yield* t.wait(0.9); yield* t.say('toi', 'Trà ngọt. Uống xong lưỡi tê dần.'); }
    yield* t.wait(1.1);
    yield* t.say('toi', k === 0 ? 'Không uống mà chân mình vẫn mềm ra.' : 'Chân mình mềm ra rồi.');
    yield* t.look('khan', 'toi', k === 0 ? 'Không phải tại trà. Lúc ngửi cái khăn thơm hoa sữa là đầu đã nhẹ rồi.' : 'Lúc ngửi cái khăn thơm hoa sữa là đầu đã nhẹ rồi. Trà chỉ là thêm vào.');

    // Between two blinks: the door opens, and he counts.
    t.goal('Đừng ngủ'); t.why('Cái khăn thơm làm mình buồn ngủ'); yield* t.lids(0.62, 1); yield* t.lids(1, 0.5);
    B.tuck(); B.tied = true; room.open = 1; t.goal(''); d.e.emit('mocua', P.cua, -1);
    man = t.folk('soatve', P.cua.x, P.cua.y + 20, {sheet: 'q', kind: 'soatve', name: '', speed: 150, big: true}); lamp = lampOf(d, man, 170, 0.5); let there = true;   // behind closed eyes
    t.also((function* () { while (there) { shine(d, lamp, man); yield; } })());
    yield* t.wait(0.7); yield* t.lids(0.3, 1.1);
    const round = [6, 7, 3, 2, 5, 4, 1, 0].filter(k => k < spots.length);   // from the door to the far wall
    for (let k = 1; k <= round.length; k++) {
      const q = spots[round[k - 1]], end = k === round.length, wall = q.x > 53.5 * T; yield* t.walk(man, wall ? q.x - 74 : q.x + 48, wall ? q.y + 20 : q.y + 98, 130 + 10 * n); man.a = wall ? -0.3 : -Math.PI / 2;
      t.bark('soatve', !end ? t.So(k) + '.' : over > 0 ? '{N}. Đủ {n} vé.' : 'Bốn. Đủ phòng bốn.', end ? 2.4 : 0.8); d.e.emit('bamlo', man, -1); yield* t.wait(end ? 1.6 : 2.2 / n);
    }
    yield* t.say('soatve', 'Quý khách của chuyến 07. Xe đang chờ.');
    yield* t.sleep(0.8); there = false; dim(d, lamp);
    yield* t.turn(1);
  };
  Trek.HALL = HALL;

  // Who sleeps in seats 5 to 20, unless the party is there: nine faces (assets/art-src/dang/ghe.py: GUESTS), and who gets up is who sat there. 9 is Bé Na with Grandmother beside her, 12 has a cold.
  const ASLEEP = [1, 2, 7, 3, 5, 4, 8, 10, 9, 2, 3, 1, 8, 7, 1, 9], WAKES = {1: 'khachd', 2: 'khacha', 3: 'khachb', 4: 'bacu', 5: 'bena', 7: 'khache', 8: 'khachc', 9: 'khachf', 10: 'khachg'};
  // ==== 2 · Chuyến 07 ================================================================================
  S.dao2 = function* (t, d) {
    const P = d.pt, bag = t.bag, n = Math.max(4, t.many), rest = 20 - n, mine = Array.from({length: n}, (_, k) => P['ghe' + (k + 1)]), lock = d.plan.locks[0];
    d.plan.seats.slice(0, n - 4).forEach(k => d.unbolt(k));
    const cabin = d.thing('than', P.than.x, P.than.y, {open: 0, dark: 0, shake: 0, red: 0}), crate = d.thing('thungno', P.thung.x - 32, P.thung.y + 26, {hot: 0}), bulk = d.thing('vach', 30 * T, 24.5 * T, {shut: 1});
    const seats = Array.from({length: 20}, (_, k) => d.thing('ghe', P['ghe' + (k + 1)].x, P['ghe' + (k + 1)].y, {n: k + 1, own: k < n ? 1 : 0, who: k < n ? 0 : ASLEEP[k - 4]}));
    d.thing('buonglai', 66.5 * T, 22 * T); const pilot = t.folk('phicong', 66.5 * T + 14, 22 * T + 71, {name: 'Phi Công', act: 'ngoi', look: 'ben'}); pilot.a = 0;   // in the chair before the only wheel, a mask over the eyes
    for (const [x, y, look] of [[22.5, 22.9, 0], [23, 26.9, 1], [28, 22.9, 2]]) d.thing('kienhang', x * T, y * T, {look});
    d.s.dg.hunt.dark = 0.5;

    let shut = true; t.also((function* () { while (shut) { d.heroes.forEach((h, k) => lay(d, h, mine[k])); yield; } })());
    // The time: eight seconds are a minute on every watch, and none pass while somebody talks. In the last stretch it is 18:05 all along.
    let run = false, all = bag.tinh ? 280 : 240, left = all, last = false, woke = 0, laps = 0; const awake = new Set();
    const face = () => { const m = last ? 1 : Math.max(1, Math.ceil(left / 8)), at = 18 * 60 + 6 - m; return Math.floor(at / 60) + ':' + String(at % 60).padStart(2, '0'); };
    const watch = t.bar('17:36', () => left / all, '#ffb45a');
    const lose = secs => { left = Math.max(run ? 4 : 0, left - secs); };

    // Somebody out of their seat in his light: punched, and put back.
    const safe = d.heroes.map(() => 0), seated = h => !!h.hop || mine.some(q => gap(q, h) < 46);
    const punch = h => {
      const k = d.heroes.indexOf(h); if (safe[k] > t.clock) return; safe[k] = t.clock + 3;
      d.e.emit('bamlo', h, k); d.e.emit('dubam', h, k, 'BẤM LỖ'); h.hp = Math.max(1, h.hp - h.maxHp * 0.22); h.invuln = Math.max(h.invuln || 0, 1); hop(h, mine[k], 0.5, 54);   // tossed back into the seat it belongs to
      t.bark('soatve', pick(['Quý khách rời ghế. Bấm một lỗ.', 'Mời quý khách về đúng ghế.', 'Vé này sắp hết chỗ bấm rồi.'])); lose(10);
    };
    let man = null, lamp = null, blind = true;
    t.also((function* () { for (;;) { if (man) { shine(d, lamp, man); if (!blind && !t.v.lids) for (const h of real(d)) if (!seated(h) && lit(d, lamp, h)) punch(h); lamp.doubt = 0; } yield; } })());
    const enter = (x, r = 280) => { man = t.folk('soatve', x, P.than.y + 2 * T, {sheet: 'q', kind: 'soatve', name: '', speed: 150, big: true, fade: 0}); lamp = lampOf(d, man, r, 0.42); return man; };
    const away = () => { if (man) t.gone(man, true); if (lamp) dim(d, lamp); man = lamp = null; cabin.dark = 0; };
    const ring = () => { cabin.dark = 1; d.e.emit('chuongbay', P.than, -1); }, calm = 'Chuông kêu là ông ấy tới: về ghế, hoặc nấp sau lưng ghế';

    // 18:06. It happens again, and one wakes in the same seat.
    let blown = false;
    const again = function* () {
      run = false; blown = true; laps++; bag.lap = Math.min(99, (bag.lap || 0) + 1); away(); t.shush();
      for (let k = 0; k < 5; k++) d.e.emit('boom', {x: (26 + k * 9) * T, y: P.than.y + (1 + k % 3) * T}, -1, '');
      d.e.emit('no07', P.thung, -1); cabin.shake = 1; yield* t.wait(0.35); yield* t.lids(1, 0.12);
      shut = true; t.also((function* () { while (shut) { d.heroes.forEach((h, k) => lay(d, h, mine[k])); yield; } })());
      d.heal(1); cabin.shake = 0; all = left = last ? 65 + laps * 10 : 176; yield* t.wait(1);
      d.e.emit('chuong', P.than, -1); yield* t.say('loamay', laps > 1 ? 'Kính chào quý khách. Lại là quý khách.' : 'Kính chào quý khách. Chuyến bay 07 xin phép được bay lại.');
      yield* t.wake(0.45); if (laps < 2) { yield* t.say('toi', 'Máy bay vừa nổ tung, vậy mà mình lại ngồi ở ghế cũ. Đồng hồ cũng quay ngược lại rồi.'); yield* t.say('ban', 'Chuyện gì mình cũng còn nhớ. Lần này biết trước rồi, làm cho kịp giờ.'); } else t.bark('toi', 'Lại quay về ghế. Đồ đã tìm thấy thì khỏi tìm lại.');
      shut = false; run = true; blown = false;
    };
    t.also((function* () { for (;;) { watch.name = 'Đồng hồ ' + face() + (last ? ' · chạy!' : ' · tới 18:06'); if (run) { left -= t.dt; if (left <= 0) yield* again(); } yield; } })());

    // Where is this, and where was I just now; then who else is here; then how we came; then what now. In that order, like anybody who wakes in a strange place.
    yield* t.wait(1.2); d.e.emit('gio', P.than, -1); yield* t.wake(bag.tinh ? 0.7 : 1);
    yield* t.say('toi', 'Mình đang ở đâu vậy? Nãy mình còn nằm trong phòng số bốn mà.', 'Ghế nệm, cửa sổ tròn, sàn rung đều đều. Đây là trong máy bay.');
    yield* t.say('toi', 'Mọi người cũng ở đây hết sao?');
    yield* t.say('ban', bag.tinh ? 'Đủ {n} người. Lúc nãy mình lơ mơ thấy có người bế từng đứa ra xe.' : 'Đủ {n} người. Uống trà xong là mình không nhớ gì nữa, tỉnh dậy đã ngồi đây.');
    yield* t.say('toi', 'Người đếm giường có nói “Xe đang chờ”. Xe là chiếc máy bay này.', 'Loa nhà khách gọi dậy lúc bảy giờ sáng, mà đồng hồ ở đây ghi ' + face() + '. Mình ngủ cả ngày rồi.');
    d.e.emit('chuong', P.than, -1);
    yield* t.say('loamay', 'Kính chào quý khách đang có mặt trên chuyến bay 07.', 'Chúng ta sẽ tới nơi lúc 18 giờ 06 phút.');
    yield* t.say('toi', 'Tới nơi là tới đâu? Muốn hỏi mà khách phía sau ai cũng ngủ, mắt bịt kín.');
    yield* t.say('ban', 'Túi ghế trước mặt có tấm thẻ an toàn. Lấy ra đọc thử.');
    shut = false;

    // The card in the seat pocket: the rules of this place, by somebody who had time to learn them.
    t.goal('Xem túi ghế trước mặt', ...mine); t.why('Không có ai để hỏi. Thử đọc xem đây là chỗ nào');
    const card = {act: 'Lấy thẻ an toàn', main: true, r: 58}; let read = false;
    const cards = mine.map(q => t.put({...q, ...card, run: function* () {
      if (read) return; read = true; cards.forEach(o => t.drop(o));
      yield* t.look('luat', 'phieu', 'Thẻ an toàn. Dù để dưới ghế, mỗi ghế một cái.');
      yield* t.look('luat', 'toi', 'Mặt sau có bốn dòng viết thêm bằng bút bi.');
      yield* t.look('luat', 'ghe12', '1. Chuông kêu thì về đúng ghế. Không kịp thì nấp sau lưng ghế người khác.', '2. Đèn của ông ấy chỉ tìm ai rời ghế. 3. Đừng gọi tên ai đang ngủ: lay vai thôi.', '4. Khoang hàng khoá bằng cái giờ mà đồng hồ nào cũng chỉ.'); t.find('luat');
    }}));
    yield* t.until(() => t.knows('luat') && !t.held);
    yield* t.say('ban', bag.lan ? 'Bốn dòng này mình từng đọc rồi. Lần đó đầu cũng nhức như vầy.' : 'Lại có người dặn mình bằng chữ viết tay. “Ông ấy” là ai?');
    yield* t.say('toi', 'Chắc là người cầm đèn đi đếm giường. Ông ấy cũng ở trên máy bay này.');

    // The first count. Everybody sits, he comes out of the dark, and he is one too many.
    yield* t.wait(0.8); ring(); yield* t.wait(1.1);
    yield* t.say('loamay', 'Xin quý khách ngồi yên tại ghế. Chúng tôi soát vé.');
    yield* t.say('ban', 'Chuông kêu rồi. Tấm thẻ dặn sao thì làm vậy: về đúng ghế của mình, ngồi yên.');
    t.why('Đèn của ông ấy chỉ tìm ai rời ghế'); t.note('Ghế trống nào có mũi tên vàng thì ngồi vào');
    const w = t.v.plates = {list: mine.map(q => ({x: q.x, y: q.y, on: null})), p: 0, n: 0, need: n, r: 46, look: 'ghengoi'};
    for (let s = 10; s > 0; s -= t.dt) { if (t.stand(w)) s = Math.min(s, 0.8); t.goal('Về ghế! · ' + w.n + '/' + w.need + ' người', ...w.list.filter(q => !q.on)); yield; }
    enter(31.6 * T, 300); blind = false; t.goal('Ngồi yên cho tới khi ông ấy đi qua'); t.why('Đèn của ông ấy chỉ tìm ai rời ghế'); t.note('');
    const says = [[36, 'Một. Hai. Ba.'], [47, 'Mười một. Mười hai.'], [52, 'Mười bảy. Mười tám.'], [57, 'Mười chín. Hai mươi.']]; let said = 0;   // he comes from the tail and goes to the front
    man.to = {x: 60.5 * T, y: man.y}; man.pace = 230;
    while (man.to) { t.stand(w); if (said < says.length && man.x > says[said][0] * T) t.bark('soatve', says[said++][1], 1.4); yield; }
    yield* t.wait(0.6); t.bark('soatve', 'Hai mươi mốt.', 2); yield* t.wait(2.3);
    man.a = Math.PI; t.bark('soatve', 'Dư một.', 2.2); yield* t.wait(2.4);
    man.to = {x: 40 * T, y: man.y}; man.pace = 300; yield* t.until(() => !man || !man.to || man.x < 46 * T); away(); t.v.plates = null; blind = true;
    yield* t.say('toi', 'Tụi mình {n}, khách ngủ ' + t.so(rest) + '. Hai mươi ghế, đủ hai mươi người.', 'Ông ấy đếm ra hai mươi mốt. Vậy người dư ngồi ở đâu?');
    yield* t.say('ban', 'Chưa biết. Loa nói 18:06 là tới nơi, giờ là ' + face() + '. Lên buồng lái hỏi phi công xem tới đâu đã.');

    // Then the cabin is theirs between two rounds of his. One thing at a time is asked of them; whoever goes to the tail first may.
    run = true;
    t.also((function* () {   // his rounds
      const rest = bag.nghi ? 17 : 24;
      for (let k = 0; ; k++) {
        yield* t.until(() => run); yield* t.wait(laps > 1 ? rest + 8 : rest); if (!run || last) { if (last) return; continue; }
        ring(); t.bark('loamay', 'Soát vé. Mời quý khách về ghế.', 2.6); if (!k) t.bark('ban', 'Ông ấy sắp tới đó, về ghế đi!', 2.4); t.note('Ông ấy tới! Về ghế, hoặc nấp sau lưng ghế'); yield* t.wait(4.8); if (!run || last) { cabin.dark = 0; continue; }
        const fore = k % 2 === 0, from = fore ? 33 : 60, to = fore ? 60.5 : 32; enter(from * T); man.a = fore ? 0 : Math.PI; blind = false; man.to = {x: to * T, y: man.y}; man.pace = bag.nghi ? 235 : 200;
        yield* t.until(() => !man || !man.to); yield* t.wait(0.4); blind = true; away(); if (!last) t.note(calm);
      }
    })());
    const marks = [], codes = ['21:04', '18:06', '07:00']; let opened = false;   // a wrong number is not offered twice
    const goal = () => {
      if (last) return; const free = marks.filter(q => !q.done && !q.off), hold = opened || t.knows('nhatky');
      t.goal(opened ? 'Vào khoang hàng xem cái thùng' : hold ? 'Mở khoang hàng ở đuôi máy bay' : 'Lên buồng lái hỏi phi công', ...(hold ? free.filter(q => q.x < 32 * T) : free.filter(q => q.x > 60 * T)));
      t.why(opened ? 'Có thứ gì mà họ phải khoá kỹ như vậy' : hold ? 'Cả máy bay chỉ có chỗ đó khoá. Thẻ an toàn có ghi cách mở' : 'Phải biết 18:06 là tới đâu');
    };
    t.note(calm);
    marks.push(t.put({x: P.buonglai.x, y: P.buonglai.y, act: 'Hỏi phi công', main: true, r: 80, run: function* () {
      yield* t.say('phicong', 'Quý khách nhìn bên trái sẽ thấy biển.', 'Quý khách nhìn bên trái sẽ thấy biển.');
      yield* t.say('toi', 'Bên trái chỉ có vách sắt. Trong tay áo ông ấy lòi ra cọng rơm.');
      yield* t.look('bunhin', 'toi', 'Bù nhìn. Găng tay buộc vào vô lăng. Trong ngực có cái máy đang quay băng.', 'Không có ai lái chiếc máy bay này hết.');
      yield* t.look('nhatky', 'toi', 'Tờ giấy dán: “17:30. Khoá tay lái. Tôi xuống trước.” Phi công thật nhảy dù rồi.', 'Còn nhật ký bay thì có ai đó chép thay. Ngày nào cũng tới 18:06 là hết.'); t.find('nhatky');
      yield* t.say('ban', 'Loa nói 18:06 tới nơi. Sổ này nói 18:06 là hết. Lúc đó xảy ra chuyện gì?');
      if (!opened) yield* t.say('toi', t.knows('anh') ? 'Trong ảnh có người khiêng một cái thùng lên máy bay này. Thùng thì phải nằm ở khoang hàng.' : 'Cả máy bay chỉ có khoang hàng là khoá. Mở ra xem.'); goal();
    }}));
    t.put({x: P.ghe7.x, y: P.ghe7.y + 70, act: 'Xem đồng hồ của khách ngủ', r: 58, run: function* () { yield* t.say('toi', 'Kim đứng im ở 18:06. Khách bên cạnh cũng vậy. Ai cũng vậy.'); }});
    const pad = marks[marks.push(t.put({...P.cuahang, act: 'Bấm khoá số', main: true, stay: true, r: 76, run: function* () {
      if (opened) return;
      const k = yield* t.ask('okhoa', 'Bốn ô số. Khoang hàng khoá bằng cái giờ mà đồng hồ nào cũng chỉ.', codes.map(q => ({t: q, s: q === '07:00' ? 'Loa nhà khách gọi dậy giờ này' : q === '18:06' && t.knows('nhatky') ? 'Nhật ký bay dừng ở giờ này' : ''})));
      if (codes[k] !== '18:06') { codes.splice(k, 1); d.e.emit('khoacua', P.cuahang, -1); t.bark('loamay', 'Có khách bấm nhầm số. Xin đợi nhân viên soát vé.'); lose(12); return; }
      opened = true; t.drop(pad); d.unbolt(lock); bulk.shut = 0; d.e.emit('mocua', P.cuahang, -1); goal();
      marks.push(t.put({x: P.thung.x - 32, y: P.thung.y + 70, act: 'Lại gần cái thùng', main: true, r: 80, run: function* () {
        yield* t.look('thung', 'toi', 'Cái thùng trong tấm ảnh. Không có tiếng tích tắc nào.', 'Vỏ nó cháy đen, gỉ đã ăn vào tận ruột.', 'Nó đã nổ, từ lâu lắm rồi.'); t.find('thung');
        yield* t.say('ban', 'Nổ rồi thì sao máy bay này còn bay?');
        yield* t.say('toi', laps ? 'Hồi nãy nó cũng nổ, rồi mình lại ngồi ở ghế. Vậy là ngày nào nó cũng nổ lại.' : t.knows('nhatky') ? 'Nhật ký ngày nào cũng hết lúc 18:06. Vậy là ngày nào nó cũng nổ lại.' : 'Sổ khách ghi bảy lần ngày 7 tháng 7. Vậy là ngày đó cứ lặp lại, và nó cứ nổ lại.');
        yield* t.look('hopdong', 'toi', 'Kẹp dưới đáy: hợp đồng bảo hiểm máy bay, ký ngày 30 tháng 6.', '“Máy bay rơi thì được bồi thường. Trên máy bay phải có khách.” Đóng dấu Phủ Bá Hộ.'); t.find('hopdong');
        yield* t.say('toi', 'Vậy là họ muốn chiếc máy bay này rơi. Nhốt khách trong phòng là để không ai thấy cái thùng.');
        yield* t.say('ban', 'Còn một phút là 18:06! Dưới ghế có dù. Lay khách dậy, mở cửa sau rồi nhảy!');
        last = true; crate.hot = 1;
      }})); goal();
    }})) - 1];
    goal();
    yield* t.until(() => last && !t.held);

    // One minute: two levers by the back door, and everybody else who does not know. Two pull, the others of the party wake people.
    away(); left = all = 60; ring(); cabin.dark = cabin.red = 1; d.e.emit('no07', P.thung, -1, 1); yield* t.wait(0.9);   // 1: only heard
    const share = 'Hai người gạt cần, ' + (n > 4 ? 'mấy người còn lại' : 'hai người kia') + ' lay khách dậy'; t.shush();
    yield* t.say('loamay', 'Bây giờ là 18 giờ 05. Quý khách sắp tới nơi.');
    yield* t.say('ban', 'Chia nhau ra! ' + share + '.'); t.note(share); run = true;
    t.also((function* () {   // he is in no hurry
      yield* t.wait(9);
      for (;;) { if (!blown && run) { t.bark('soatve', 'Quý khách chưa tới nơi. Mời ngồi.'); enter(60.5 * T, 250); man.a = Math.PI; blind = false; man.to = {x: 42 * T, y: man.y}; man.pace = 105; yield* t.until(() => !man || !man.to || blown); if (man && !blown) { man.to = {x: 60 * T, y: man.y}; man.pace = 160; yield* t.until(() => !man || !man.to || blown); } blind = true; away(); cabin.dark = 1; } yield* t.wait(7); }
    })());
    const tell = (who, text) => { t.calls = t.calls.filter(q => q.own); t.bark(who, text); t.calls.at(-1).own = true; };   // these two are heard first, whatever else is called out
    for (let c = n >> 1; c < 10; c++) {
      const pair = [2 * c, 2 * c + 1].filter(k => k >= n).map(k => seats[k]), x = pair[0].x;
      t.put({x, y: P.than.y + 2 * T, act: 'Lay khách dậy', secs: 0.8, crew: 2.4, r: 58, run: function* () {
        d.e.emit('laydong', {x, y: P.than.y + 2 * T}, -1); const na = pair.some(q => q.n === 9), cold = pair.some(q => q.n === 12);
        for (const q of pair) { awake.add(q.n); woke++; const kind = WAKES[q.who] || 'khacha', f = t.folk(kind === 'bena' ? 'bena' : 'khach', q.x, q.y + (q.n % 2 ? 40 : -40), {kind, speed: kind === 'bacu' ? 160 : 190, wing: true}); q.who = 0; t.also((function* () { f.jump = 0.35; yield* t.wait(0.4); yield* t.walk(f, f.x, P.than.y + 2 * T, 190); yield* t.walk(f, P.cua.x + roll(-30, 60), P.cua.y + roll(0, 30), 230); })()); }
        if (na) { bag.na = 1; tell('bena', 'Ngoại ơi dậy! Sắp tới biển rồi, biển thật đó ngoại!'); } else if (cold) tell('khach', 'Hắt xì! Bốn dòng trên thẻ là tôi viết. Bạn đọc rồi thì tốt.'); else if (!t.calls.length) t.bark('khach', pick(['Tới nơi chưa?', 'Tôi mơ thấy máy bay cháy.', 'Cảm ơn. Tôi nhớ mặt bạn rồi.', 'Ai bịt mắt tôi vậy?']));
      }});
    }
    t.why('Cái thùng nổ lúc 18:06. Phải nhảy dù trước lúc đó');
    yield* t.together('Gạt hai cần cửa sau', [P.can0, P.can1], {secs: 2.6, r: 50, look: 'can', note: share});
    run = false; cabin.open = 1; cabin.dark = 0; d.e.emit('cuabay', P.cua, -1); away(); t.unbar(watch); bag.ban = Math.min(4, Math.floor(awake.size / rest * 4)); t.v.spots = []; { const own = t.calls.filter(q => q.own); t.shush(); t.calls.push(...own); }
    if (awake.size) t.bark('toi', awake.size >= rest ? 'Dậy hết rồi! Không sót một ai!' : t.So(awake.size) + ' người đã tỉnh. Số còn lại không kịp gọi nữa.'); else t.bark('toi', 'Không kịp gọi ai hết. Nhảy thôi!');
    t.goal('Đeo dù, ra mép cửa', P.cua); t.why('Dưới kia là biển, có một hòn đảo');   // the jump itself is the first thing of the next part
    yield* t.use({...P.cua, act: 'Đeo dù, ra mép cửa', r: 74}); d.e.emit('gio', P.cua, -1, 1);
    yield* t.lids(1, 0.45); yield* t.turn(2);
  };

  // ==== 3 · Bốn Chỗ ==================================================================================
  // The island of Chạy Bo with five parties. Nobody has to win: two of three places are enough to understand it.
  S.dao3 = function* (t) {
    const s = t.s, e = t.e, me = t.me, bag = t.bag, n = t.many, over4 = n - 4, P = e.party = new Squads(e), mine = me.team, loops = bag.loops || 0, kin = Math.min(4, bag.ban || 0);
    const up = () => P.of(mine).some(p => p.alive), over = () => s.phase === 'end' || !up(), speak = (who, ...l) => l.forEach(x => t.bark(who, x));
    P.flares[mine] = Squads.RULES.flares + Math.min(2, loops); P.kin = new Set(P.names.filter(n => n !== mine).slice(0, kin)); P.v.mine = mine;
    // The match closes itself when one party is left, or the clock runs out: still standing is good enough.
    t.closing = () => { if (!t.v.onto) { bag.loops = up() ? 0 : Math.min(9, loops + 1); t.v.onto = up() ? 4 : 3; } };

    // Three places near the middle of the fog, apart from each other, on open ground.
    const z = s.zone || {nextX: e.worldW / 2, nextY: e.worldH / 2, nextR: 1600}, spots = [], dry = q => s.terrain[Math.floor(q.x / T) + Math.floor(q.y / T) * e.cols] !== 'w';
    const open = (q, r) => q.x > 300 && q.y > 300 && q.x < e.worldW - 300 && q.y < e.worldH - 300 && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, -r * 0.7]].every(([a, b]) => dry({x: q.x + a, y: q.y + b})) && !s.walls.some(w => q.x > w.x - r && q.x < w.x + w.w + r && q.y > w.y - r && q.y < w.y + w.h + r);
    for (let k = 0; k < 3; k++) {
      const a0 = k * TAU / 3 + (s.round || 0); let best = null;
      for (let n = 0; n < 160 && !best; n++) { const a = a0 + roll(-0.7, 0.7), g = Math.min(z.nextR * 0.62, 1500) * roll(0.45, 1), q = {x: z.nextX + Math.cos(a) * g, y: z.nextY + Math.sin(a) * g}; if (open(q, n < 90 ? 150 : 84)) best = q; }
      spots.push(best || {x: clamp(z.nextX + Math.cos(a0) * 500, 200, e.worldW - 200), y: clamp(z.nextY + Math.sin(a0) * 500, 200, e.worldH - 200)});
    }
    const [wreck, camp, pole] = spots; ['xac', 'trai', 'cotloa'].forEach((k, n) => t.v.things.push({k, x: Math.round(spots[n].x), y: Math.round(spots[n].y), t: 0, big: 1}));
    t.also((function* () { for (;;) { for (const q of t.v.things) q.t += t.dt; yield; } })());

    // The eyes stay shut until there is a plane to be in: nobody sees a yard where one waits for a match to begin.
    yield* t.until(() => me.air === 'plane' || s.phase === 'play' && !me.away);
    if (me.air === 'plane') yield* t.wait(0.5); yield* t.lids(0, 0.8);   // the picture catches up: the plane, who is in it, the island
    if (!loops) {   // from the edge of the door, where the last part stopped: what is below, and why everybody comes along
      yield* t.say('toi', 'Đứng ở mép cửa, gió giật muốn văng ra ngoài. Dưới kia là biển, giữa biển có một hòn đảo.');
      yield* t.say('ban', kin > 3 ? 'Khách tỉnh hết rồi, ai cũng đeo dù. Cả máy bay cùng nhảy.' : 'Gió lùa vào, khách còn ngủ cũng giật mình tỉnh. Ai cũng vớ lấy dù dưới ghế.');
    }
    t.goal('Nhảy! Trước khi tới 18:06', ...spots); t.why('Cái thùng sắp nổ. Đáp xuống đảo rồi tính tiếp'); speak('toi', loops ? 'Lại cánh cửa này. Trên tay áo có chữ mình tự viết: “Đừng bắn. Tìm cái loa.”' : 'Tới lượt mình rồi. Nhảy sát nhau, đừng để lạc!');
    if (kin && !loops) speak('khach', kin > 3 ? 'Bạn là người lay tôi dậy! Cả bốn nhóm tụi tôi nhớ mặt bạn!' : 'Bạn là người lay tôi dậy! Xuống dưới, nhóm tôi không bắn bạn đâu!');
    t.also((function* () {   // the plane does what it always does
      yield* t.until(() => s.plane || s.phase === 'play' && !me.air); const plane = s.plane; if (!plane) return;
      yield* t.until(() => !s.plane || s.plane.t >= plane.close && !s.players.some(p => p.air === 'plane'));
      e.emit('no07', {x: clamp(plane.x, 0, e.worldW), y: clamp(plane.y, 0, e.worldH)}, -1); s.plane = null;
    })());
    yield* t.until(() => !me.air && me.alive || over());
    // The sentence everybody on this island believes. It is not called out over a fight: the whole island stands still for it.
    if (!over()) {
      t.shush(); e.emit('chuong', me, -1);
      yield* t.say('loadao', 'Bây giờ là 18 giờ 06 phút. Kính chào quý khách đã xuống đảo.', 'Thuyền về có bốn chỗ. Đội cuối cùng được lên. Đi chơi vui vẻ nhé.');
      if (over4 > 0) yield* t.say('loasoat', 'Đội {n} người. Thuyền bốn chỗ. Dư ' + t.so(over4) + '.');
      if (!loops) {
        if (over4 > 0) yield* t.say('ban', 'Vậy thắng hết cả đảo thì đội mình vẫn phải bỏ lại ' + t.so(over4) + ' người.'); else yield* t.say('ban', 'Bốn chỗ, đúng bốn người mình. Thắng là về được hết.');
        yield* t.say('toi', 'Đội nào cũng vừa nghe y như mình. Vậy là đội nào cũng sắp bắn.', '“Đi chơi vui vẻ nhé.” Câu này ghi trên vé của mình mà. Ai đang nói trong loa vậy?');
        yield* t.say('ban', 'Vậy khoan bắn. Đi coi đảo này có gì, rồi tìm cho ra người nói.');
      }
    }

    let found = 0, sao = null, asked = false; const left = [];
    const goal = () => { t.goal('Tìm xem đảo này giấu chuyện gì · ' + found + '/2', ...left.filter(q => !q.done)); t.why('Biết ai đang nói trong loa thì không đội nào phải bắn đội nào'); };
    const place = (at, act, id, run) => left.push(t.put({x: at.x, y: at.y + 66, act, secs: 1, main: true, r: 96, run: function* () { yield* run(); if (id) t.find(id); found++; for (const p of P.of(mine)) p.invuln = Math.max(p.invuln || 0, 2.5); if (found < 2) goal(); }}));
    place(wreck, 'Xem xác máy bay', 'xac', function* () {
      yield* t.look('xac', 'toi', 'Một chiếc máy bay cháy, cây mọc xuyên qua thân. Phải nằm đây nhiều năm rồi.', 'Số hiệu trên đuôi: 07.');
      yield* t.look('xac', 'toi', 'Ghế số 1 còn vướng cái bịt mắt. Dây thun vẫn còn ấm.', 'Đây là chiếc mình vừa nhảy ra. Nó rơi xuống đây từ nhiều năm trước rồi.');
    });
    place(camp, 'Lục cái trại', 'ghe12', function* () {
      yield* t.look('ghe12', 'toi', 'Một cuốn vở gói trong giấy dầu. Nét chữ này giống bốn dòng trên thẻ an toàn.');
      yield* t.look('ghe12', 'ghe12', 'Hôm đó tôi nghẹt mũi, khăn thơm mấy cũng không ngửi thấy. Nhờ vậy tôi tỉnh.', 'Tôi gọi được mọi người dậy. Hai mươi người, không ai chết. Rồi cái loa đếm chỗ trên thuyền.', 'Thuyền chở bốn người đi, rồi thuyền trôi về, trống không. Nó đi được nhiều chuyến mà!', 'Tôi nói với cả năm đội. Đội nào cũng gật. Rồi đội nào cũng sợ đội kia lên trước.', 'Qua một đêm là ai cũng quên hết, chỉ có chữ là còn. Nên tôi viết.');
      yield* t.say('ban', 'Thuyền quay lại được thì đâu cần giành bốn chỗ. Phải nói cho cả đảo biết.');
    });
    place(pole, 'Áp tai vào cột loa', 'bang', function* () {
      yield* t.look('cotloa', 'loadao', 'Đội cuối cùng được lên. Đi chơi vui vẻ nhé. …Rẹt. Đội cuối cùng được lên.');
      yield* t.look('cotloa', 'toi', 'Lần nào cũng rè đúng chỗ đó, hụt hơi đúng chỗ đó. Đây là băng thu sẵn.', '“Đi chơi vui vẻ nhé.” Đúng từng chữ như dòng viết tay trên vé.', 'Vậy người thu cuộn băng này biết ai gửi vé cho mình.');
    });
    goal(); t.note('Hai trong ba chỗ là đủ. Không cần hạ ai cả');
    // The party's machine-played ones follow whoever plays; if nobody does, this is where they are going.
    t.also((function* () { for (; !over(); yield* t.wait(0.5)) { const q = left.filter(o => !o.done).sort((a, b) => gap(a, me) - gap(b, me))[0]; if (q) P.orders.set(me, q); else P.orders.delete(me); } })());
    t.also((function* () { for (; !over(); yield* t.wait(0.25)) { t.v.left = P.left(); if (t.v.goal && found < 2 && !t.held) goal(); } })());

    // Sáo comes out once somebody has begun to ask the right questions.
    t.also((function* () {
      yield* t.until(() => found >= 1 && !t.held || over()); if (over()) return;
      speak('bodam', 'Alo. Đừng bắn. Tôi không có súng, cũng không có vé.'); yield* t.wait(3.2); if (over()) return;
      const h = P.lead(mine) || me, a = roll(0, TAU); sao = t.folk('sao', clamp(h.x + Math.cos(a) * 420, 60, e.worldW - 60), clamp(h.y + Math.sin(a) * 420, 60, e.worldH - 60), {name: 'Sáo', near: 70, speed: 160, follow: () => P.lead(mine)});
      yield* t.until(() => { const q = P.lead(mine); return over() || q && gap(q, sao) < 130; }, 12); if (over() || found >= 2) return;
      if (t.knows('anh')) yield* t.say('toi', 'Đeo tai nghe to sụ. Là người nép ở mép tấm ảnh trong phòng số bốn.');
      const k = yield* t.ask('sao', 'Tôi là Sáo. Tôi biết đường tới chỗ phát loa. Cho tôi đi cùng được không?', [{t: 'Đi cùng tụi tôi', s: 'Đội thành ' + t.so(n + 1) + ' người, cái loa sẽ đếm'}, {t: 'Bạn đi trước dẫn đường đi', s: 'Đội vẫn {n} người, đảo yên hơn'}]);
      asked = true; bag.sao = k === 0 ? 1 : 0;
      if (k === 0) { speak('sao', t.knows('anh') ? 'Ừ, người trong tấm ảnh là tôi. Lâu lắm rồi không ai cho tôi đi cùng.' : 'Cảm ơn. Lâu lắm rồi không ai cho tôi đi cùng.'); speak('loasoat', 'Đội {n} người mà có ' + t.so(n + 1) + ' cái bóng. Dư một. Mời các đội ghé xem.'); P.called = mine; yield* t.wait(32); P.called = ''; }
      else { speak('sao', 'Ừ. Vậy tôi ra bến thuyền trước, chờ bạn ở đó.'); sao.follow = null; const q = P.lead(mine) || me, b = Math.atan2(sao.y - q.y, sao.x - q.x) || 1; sao.wing = true; yield* t.walk(sao, clamp(sao.x + Math.cos(b) * 900, 60, e.worldW - 60), clamp(sao.y + Math.sin(b) * 900, 60, e.worldH - 60), 260); t.gone(sao); }
    })());
    t.also((function* () { yield* t.until(() => P.v.flares < 1 || over()); if (!over()) speak('toi', 'Hết pháo hiệu rồi. Đứng sát nhau vào.'); })());

    const quiet = () => { const l = new Set(s.players.filter(p => p.alive && p.team).map(p => p.team)); return kin > 0 && [...l].every(n => n === mine || P.kin.has(n)) && kin < 4; };
    yield* t.until(() => found >= 2 && !t.held || over() || P.left() <= 2 || quiet());
    yield* t.until(() => !t.held);
    if (s.phase === 'end') return;
    if (!up()) {   // the fog has them: the day starts over at the open door, a little kinder
      bag.loops = Math.min(9, loops + 1); t.goal(''); yield* t.lids(1, 1.1);
      yield* t.say('nhiemvu', 'Sương khép lại. Ai gục trên đảo thì ngủ. Ngủ thì sáng mai lại là khách của chuyến 07.');
      yield* t.turn(2);
    }
    bag.loops = 0; P.called = ''; P.kin = new Set(P.names); t.also((function* () { for (;; yield) for (const p of P.of(mine)) p.invuln = Math.max(p.invuln || 0, 1); })());   // nobody shoots at an ending
    t.goal('');
    if (found < 2) yield* t.say('toi', 'Đảo im rồi. Còn mỗi cái loa là vẫn nói.');
    if (sao && !t.v.folk.includes(sao)) sao = null;
    // In person, or over the radio from where they went ahead to; and never without having said who they are.
    const ahead = asked && !sao, who = ahead ? 'bodam' : 'sao';
    if (!asked) yield* t.say('sao', 'Đừng bắn. Tôi là Sáo, tôi trông cái đài trên đảo này.');
    yield* t.say(who, found >= 2 ? (ahead ? 'Alo, Sáo đây. ' : '') + 'Bạn thấy đủ rồi đó.' + (ahead ? '' : ' Trời sắp tối, sương sắp khép.') : 'Chiều nào cũng kết thúc như vầy. Trời tối là sương khép lại.');
    yield* t.say('toi', 'Tụi mình muốn gặp người nói trong loa.');
    yield* t.say(who, 'Dây loa nào cũng chạy về một cái tháp ở gần bến thuyền. ' + (ahead ? 'Đi theo dây, tôi chờ ở bến.' : 'Đi theo tôi.'));
    yield* t.lids(1, 1); yield* t.turn(3);
  };

  // ==== 4 · Tháp Loa =================================================================================
  // What has to be said into the microphone, one round after another. The first answer is the true one;
  // proof: the clue that says so. A wrong one is struck off the list, so nobody can be stuck here.
  const TRUTHS = [
    {ask: 'Ông soát vé cho chuyến bay này. Vậy vì sao có chuyến bay này?', proof: 'hopdong', by: 'Hợp đồng ngày 30 tháng 6, bù nhìn ở ghế lái',
      say: ['Để rơi. Có người mua bảo hiểm từ ngày 30 tháng 6', 'Để đưa khách đi nghỉ mát', 'Vì phi công ngủ quên'], then: ['Người ta dặn tôi khiêng cái thùng. Bấm vé cho đủ hai mươi. Chép nhật ký mỗi ngày.', 'Họ không nói trong thùng có gì.', 'Nhưng quy định vẫn là quy định. Loa phải chạy.']},
    {ask: 'Hai mươi người trên đảo. Vì sao phải giành nhau bốn chỗ?', proof: 'ghe12', by: 'Nhật ký ghế 12, bức tranh sáp màu',
      say: ['Không phải giành. Thuyền quay lại được, năm chuyến là đủ', 'Vì chỉ đội mạnh nhất mới xứng đáng', 'Vì đảo hết đồ ăn rồi'], then: ['Năm chuyến… Năm lần bốn là hai mươi.', 'Họ dặn tôi canh đúng bốn chỗ. Ít người về thì ít người kể.', 'Rồi họ quên luôn cả tôi. Nhưng chưa đếm đủ thì tôi chưa được nghỉ.']},
    {ask: 'Hai mươi cái ghế đều có người. Ông đếm ra hai mươi mốt. Ai là người dư?', proof: 'anh', by: 'Tấm ảnh, và câu đếm trên máy bay',
      say: ['Là ông. Ông đếm luôn cả mình', 'Là Sáo, người không có vé', 'Là {n} đứa tụi tôi'], then: []}
  ];
  S.dao4 = function* (t, d) {
    const P = d.pt, bag = t.bag, n4 = Math.max(4, t.many), over = n4 - 4, hunt = d.s.dg.hunt, boat = d.thing('thuyen', P.thuyen.x, P.thuyen.y, {who: '', cases: false}), tower = d.thing('thap', P.thap.x, P.thap.y + 60, {lit: 1}), tape = d.thing('mayghi', P.may.x, P.may.y + 6, {on: 1}); d.thing('micro', P.mic.x, P.mic.y - 14, {on: 0}); d.thing('caubien', P.ben.x, P.ben.y + 62);
    d.thing('kienhang', 59.5 * T, 21.9 * T, {look: 1}); d.thing('kienhang', 77.5 * T, 21.9 * T, {look: 0}); d.thing('vali', 61 * T, 29.9 * T, {n: 4}); for (let k = 0; k < 4; k++) d.thing('ghe', (74.5 + k) * T, 30.5 * T, {n: k + 1, own: 0, who: 0});
    const poles = [0, 1, 2, 3].map(k => d.thing('cotloa', P['cot' + k].x, P['cot' + k].y, {on: 1})); hunt.dark = 0.9;
    const sao = t.folk('sao', P.sao.x, P.sao.y, {name: 'Sáo', near: 76, speed: 150}), loud = (...l) => l.forEach(x => t.bark('loasoat', x));
    // First they are shown what the place is made of: the tower, the boat, and who waits between them.
    t.v.look = {x: P.thap.x, y: P.thap.y - 40}; yield* t.wait(1); yield* t.lids(0, 1.2); yield* t.wait(0.5);
    yield* t.say('toi', 'Đi theo dây loa tới tối mịt mới ra tới bến. Trên đồi kia là cái tháp, loa quay ra bốn phía.');
    yield* t.lids(1, 0.35); t.v.look = {x: P.thuyen.x, y: P.thuyen.y - 70}; yield* t.wait(0.3); yield* t.lids(0, 0.5);
    yield* t.say('ban', 'Còn đây là chiếc thuyền. Đếm đúng bốn chỗ ngồi.'); t.v.look = null; yield* t.wait(0.7);
    t.goal('Nói chuyện với Sáo', sao); t.why('Chỉ có Sáo biết ai đang nói trong loa'); yield* t.wait(0.5); sao.a = Math.atan2(t.me.y - sao.y, t.me.x - sao.x); d.e.emit('chuong', P.sao, -1);
    yield* t.say('loadao', 'Thuyền về có bốn chỗ. Đội cuối cùng được lên. Đi chơi vui vẻ nhé.');
    yield* t.say('toi', 'Loa nói tới đâu, Sáo nhép miệng theo tới đó. Giọng trong cuộn băng là của Sáo!'); t.find('bang');
    // One question at a time, and each answer raises the next one.
    yield* t.say('sao', 'Ừ, là giọng tôi. Năm đó tôi mười chín, trông cái đài này một mình.');
    yield* t.say('ban', 'Vậy ai bảo bạn đọc câu đó?');
    yield* t.say('sao', 'Ông phi công. Chiều đó ông ta đi bộ tới đây, một mình, dù còn vác trên vai.', 'Ông ta đưa tờ giấy, dặn thấy dù bung thì đọc y nguyên. Rồi lấy một chiếc thuyền đi mất.', 'Tôi đọc, tưởng mình đang cứu người. Dưới bãi họ bắn nhau giành bốn chỗ.');
    yield* t.say('toi', 'Chuyện đó lâu rồi mà. Sao hôm nay người ta còn bắn nhau?');
    yield* t.look('ve', 'sao', 'Vì ngày hôm đó chưa hết. Không vé nào được bấm ô “Tới nơi”, nên sáng ra lại là 7 tháng 7.', 'Bảy năm rồi, sáng nào cũng vậy.');
    yield* t.say('ban', 'Nhưng tụi mình đâu phải khách của năm đó. Sao tụi mình có vé?');
    yield* t.look('ve', 'sao', 'Người mời {n} bạn tới đây là tôi. Có thuyền vào bờ là tôi gửi theo một phong bì, có vé ở trong.', 'Lá thư đầu tôi ghi “Cứu chúng tôi”, không ai tới. Sau đó tôi ghi “Nghỉ mát miễn phí”, năm nào cũng có người tới.');
    yield* t.say('toi', 'Vậy những người tới trước đâu rồi?');
    yield* t.say('sao', 'Họ lên thuyền về, ra khỏi sương là quên hết. Vé của họ rơi lại trên thuyền, tôi gom gửi cho người khác.', 'Lần này tôi gom được đúng {n} tấm. Nên tới đây có đúng {n} người.', bag.lan ? 'Bạn cũng vậy. Tôi nhớ mặt bạn, bạn thì không nhớ tôi.' : 'Tôi chưa từng có vé, nên tôi không quên được gì.');
    yield* t.say('ban', 'Thuyền quay lại được mà. Sao bạn không nói cho mọi người biết?');
    yield* t.say('sao', 'Tôi xuống bãi nói từng đội rồi. Họ gật, mà qua một đêm là quên sạch.', 'Nói vào micro thì dưới bãi chỉ nghe cuộn băng. Ngày hôm đó không nghe được ai không có vé.');
    const k = yield* t.ask('sao', over ? 'Thuyền ở ngay kia. Bốn chỗ, mà bạn có {n} người. Bốn người về liền bây giờ? Hay cả đội lên tháp với tôi?' : 'Thuyền ở ngay kia, vừa đúng bốn chỗ. Bốn bạn về được ngay bây giờ. Hay là lên tháp với tôi, nói cho cả đảo nghe?',
      [{t: 'Lên tháp, nói lại cho đúng', s: 'Người Soát Vé đang canh ở đó'}, over ? {t: 'Bốn người lên thuyền', s: t.So(over) + ' người trong đội phải ở lại'} : {t: 'Lên thuyền về nhà', s: 'Đủ bốn chỗ. Những người khác ở lại'}]);

    if (k === 1) {   // the short way home
      t.goal('Lên thuyền', P.ben); yield* t.say('sao', over ? 'Ừ. Vậy ai đi, ai ở? Tôi không chọn giùm được đâu.' : 'Ừ. Ai cũng chọn vậy. Tôi không trách đâu.');
      const man = t.folk('soatve', P.ben.x + 96, P.ben.y - 6, {sheet: 'q', kind: 'soatve', name: 'Người Soát Vé', big: true}); man.a = Math.PI;
      yield* t.together('Bước xuống thuyền', [[-1, 0], [0, 0], [1, 0], [0, -1]].map(([a, b]) => ({x: P.ben.x + a * 62, y: P.ben.y + 10 + b * 60})), {secs: 1.6, look: 'ghe'});
      const seat = [...d.heroes].filter(h => h.alive).sort((a, b) => gap(a, P.ben) - gap(b, P.ben)).slice(0, 4);   // whoever stood there; the others watch it go
      d.e.emit('bamlo', man, -1); yield* t.say('soatve', 'Một. Hai. Ba. Bốn. Đủ bốn.', over ? 'Dư ' + t.so(over) + '. Mời quý khách dư về lại nhà khách. Mai có chuyến.' : 'Đi chơi vui vẻ nhé.');
      boat.who = seat.map(h => '@' + h.tankId).join(); for (const h of over ? seat : d.heroes) h.away = true;
      if (over) { const x0 = P.thuyen.x; for (let u = 0; u < 1; u += t.dt / 1.6) { boat.x = x0 - u * u * 620; yield; } yield* t.say('ban', 'Không ai trên thuyền vẫy tay lại.'); }
      yield* t.lids(1, 2); t.gone(man);
      if (over) yield* t.say('nhiemvu', 'Hôm sau, chiếc thuyền quay lại chở nốt ' + t.so(over) + ' người kia. Thuyền quay lại được mà.', 'Nhưng lúc đó không còn ai nhớ, nên không ai nhận ra.');
      yield* t.say('nhiemvu', 'Ra khỏi sương, có người hỏi: đi nghỉ vui không? Không ai trả lời được. Không ai nhớ gì.');
      t.close((over ? 'Thuyền cập bến hai lần, chở về {n} người quên sạch mọi chuyện.' : 'Thuyền cập bến với bốn người quên sạch mọi chuyện.') + ' Trên bàn Cô Mận có một phong bì mới, bên trong là {n} tấm vé. Nét chữ trên vé nhìn quen quen. Việc này vẫn chưa xong.', 'bon', false);
      d.finish('thang'); return;
    }

    // Up the path, under the wires. The tickets of seven years are lying about there.
    sao.follow = t.lead(); yield* t.say('sao', 'Vậy để tôi dẫn đường. Tới tháp thì mình tắt cuộn băng, rồi bạn nói vào micro.', 'Bạn có vé, nên cả đảo sẽ nghe được bạn.');
    t.goal('Theo dây loa lên tháp', P.duong); t.why('Tắt cuộn băng rồi nói cho cả đảo biết: thuyền quay lại được'); loud('Quý khách đi nhầm đường. Thuyền ở hướng ngược lại.');
    yield* t.arrive(P.duong, 210); loud('Mời quý khách quay lại.'); t.bark('sao', 'Ông ấy thả vé cũ ra cản đường mình. Xé đi!'); d.e.emit('goi', P.duong, -1);
    t.why('Người Soát Vé thả vé cũ ra để cản đường lên tháp');
    yield* t.count('Xé hết đám vé cũ', d.wave(['cuongve', 'cuongve', 'cuongve', 'cuongve', 'cuongve'], P.duong, {lo: 120, hi: 260, gap: 0.25}), P.duong); t.prize(); d.rest(P.duong, 'Đường Dây Loa'); yield* t.wait(0.8);
    // Who it is they will meet up there, before they meet him.
    yield* t.say('sao', 'Vé của bảy năm đó. Tấm nào cũng có người từng cầm.');
    yield* t.say('toi', 'Đếm giường cũng ông ấy, soát vé trên máy bay cũng ông ấy. Rốt cuộc ông ấy là ai?');
    yield* t.say('sao', 'Người của hãng bay. Họ dặn ông ấy đếm đủ hai mươi vé, rồi canh đúng bốn chỗ trên thuyền.', 'Nhà khách, máy bay, bến thuyền, ngày nào ông ấy cũng làm đủ. Hãng bay quên ông ấy ở đây lâu rồi.');
    t.goal('Tới chân tháp', P.cong); t.why('Tắt cuộn băng rồi nói cho cả đảo biết: thuyền quay lại được'); yield* t.arrive(P.cong, 190); d.rest(P.cong, 'Chân Tháp');
    t.v.look = {x: P.thap.x, y: P.thap.y - 70}; loud('Đây là đài phát thanh. Ai không có phận sự, mời về ghế.'); yield* t.wait(1.8); t.v.look = null; t.why('Vé cũ bay kín sân, chưa tới gần cái máy được');
    yield* t.count('Dọn sân tháp', d.wave(['cuongve', 'cuongve', 'cuongve', 'cuongve', 'cuongve', 'cuongve'], P.san, {lo: 60, hi: 300, gap: 0.2}), P.san); t.prize();
    t.goal('Tắt cuộn băng', P.may); t.why('Nó nói đè lên hết. Tắt nó thì dưới bãi mới nghe được mình'); t.bark('sao', 'Cái máy phát băng kia kìa. Tắt nó thì họ mới nghe được mình nói.');
    yield* t.use({x: P.may.x, y: P.may.y + 34, act: 'Tắt cuộn băng', secs: 1.6, r: 72}); tape.on = 0; for (const q of poles) q.on = 0; d.e.emit('tatbang', P.may, -1);
    yield* t.wait(1.3); yield* t.say('sao', 'Bảy năm rồi tôi mới nghe được tiếng sóng.', 'Giờ dưới bãi nghe được micro rồi. Bạn nói cho họ biết đi.');
    sao.follow = null; t.also(t.walk(sao, P.mic.x - 50, P.mic.y + 4, 170));
    yield* t.say('dep', 'Ai tắt loa của hành khách?');
    yield* t.say('sao', 'Ông ấy tới bật lại cuộn băng. Giữ chân ông ấy, đừng cho tới gần cái máy!', 'Ông ấy kẻ vòng có số trên sàn thì mỗi người đứng vào một vòng. Ai không có chỗ là bị bấm.');

    // Three rounds. What ends each of them is a sentence, not a bullet.
    yield* t.seal('soatve', 'Cửa đã đóng. Mời quý khách ổn định chỗ ngồi.');
    const boss = d.chief('soatve', P.san.x, P.san.y - 90); boss.spare = true; let n = 0;
    // However hard he is hit: a round ends at its line, and only a sentence opens the next one.
    // And he does not fall before the party has once shared too few seats: what they told him, done.
    t.also((function* () { while (!boss.gone && !boss.yielded && !(n >= 2 && boss.shared)) { boss.p.hp = Math.max(boss.p.hp, Math.ceil(boss.p.maxHp * [0.655, 0.322, 0.12][Math.min(n, 2)])); yield; } })());
    const mic = d.things('micro')[0]; hunt.dark = 0.8; t.goal('Chặn Người Soát Vé'); t.why('Ông ấy mà bật lại cuộn băng thì không ai nghe được mình'); t.note('Vòng có số trên sàn là ghế: mỗi người một ghế');
    d.onWipe = () => { if (t.v.plates?.look === 'ghe') t.v.plates = null; t.bark('sao', 'Tôi nâng được thanh chắn rồi. Vào lại đi, tôi giữ micro!'); };
    const speech = function* () {
      const q = TRUTHS[n], list = q.say.map((text, i) => ({t: text, s: i ? '' : t.knows(q.proof) ? 'Bằng chứng: ' + q.by : '', i})); mic.on = 1;
      if (Math.random() < 0.5) list.push(list.shift()); else list.splice(1, 0, list.shift());   // the true one is never first
      for (;;) {
        const at = {x: P.mic.x, y: P.mic.y + 24}; t.goal('Tới micro, nói một điều có thật', P.mic); t.why('Ông ấy bịt tai rồi, súng đạn không ăn thua. Chỉ sợ nghe sự thật'); t.note('');
        yield* t.use({...at, act: 'Nói vào micro', r: 78});
        const k = yield* t.ask('sao', q.ask, list.map(({t: text, s}) => ({t: text, s})));
        if (list[k].i === 0) break;
        list.splice(k, 1); d.e.emit('khoacua', P.mic, -1); t.bark('soatve', pick(['Sai quy định.', 'Không có trong sổ.', 'Mời quý khách nói lại.'])); t.why('Câu đó không đúng. Xé vé xong thì quay lại micro, chọn câu khác'); yield* t.count('Xé đám vé bay ra', d.wave(['cuongve', 'cuongve'], P.mic, {lo: 90, hi: 200}));
      }
      mic.on = 0; d.e.emit('loi', P.mic, -1); n++;
      if (q.then.length) yield* t.say('soatve', ...q.then);
    };
    while (n < 2) {
      yield* t.until(() => boss.deaf || boss.yielded || boss.gone); if (!boss.deaf) break;
      if (n === 0) { yield* t.say('soatve', 'Quy định là quy định!', 'Tôi không nghe. Tôi chỉ đếm.'); yield* t.say('sao', 'Ông ấy không sợ đau, ông ấy sợ nghe. Tới micro, nói điều gì có thật đi!'); } else t.bark('soatve', 'Tôi không nghe!');
      yield* speech(); t.v.note = ''; boss.deaf = false; t.bark('sao', n === 1 ? 'Ngoài bãi bớt súng rồi!' : 'Ngoài bãi im hẳn rồi. Họ đang nghe bạn nói.'); d.heal(0.4); t.goal(n === 1 ? 'Đánh tiếp cho tới khi ông ấy chịu nghe' : 'Đánh thêm một hồi nữa'); t.why(n === 1 ? 'Ông ấy khựng lại rồi. Còn hai điều nữa phải nói cho ông ấy nghe' : 'Còn một điều cuối cùng phải nói cho ông ấy nghe'); t.note(n === 1 ? 'Vòng có số là ghế: mỗi người một ghế' : 'Ghế ít hơn người: ngồi một nhịp rồi nhường cho bạn');
    }
    yield* t.until(() => boss.yielded || boss.gone);
    while (n < 3) yield* speech();
    d.unlock(); d.onWipe = null;
    // He kneels in the middle of the yard and counts from the beginning.
    const at = boss.gone ? P.san : {x: boss.p.x, y: boss.p.y}; if (!boss.gone) { d.boss = null; d.s.dg.boss = -1; d.remove(boss); } d.mobs.filter(m => !m.gone).forEach(m => d.remove(m)); d.hush(); d.s.marks = []; t.goal(''); t.note('');
    const man = t.folk('soatve', at.x, at.y, {sheet: 'q', kind: 'soatve', name: 'Người Soát Vé', act: 'so', big: true, speed: 90});
    t.v.look = {x: man.x, y: man.y + 70}; yield* t.wait(1.1);   // everybody looks at him, and he is not behind the words
    yield* t.say('soatve', 'Một. Hai. Ba…', '…Mười chín. Hai mươi.', 'Hai mươi mốt. …Là tôi.', 'Tôi soát vé cả đời. Chưa ai đưa vé cho tôi bao giờ.'); t.v.look = null;
    t.goal('Đưa vé của mình cho ông ấy', man); t.why('Ông ấy soát vé cả đời mà chưa có vé nào. Có vé thì ông ấy cũng được về');
    yield* t.use({x: man.x, y: man.y + 34, act: 'Đưa tấm vé', r: 84}); d.e.emit('duave', man, -1);
    yield* t.look('vetrao', 'soatve', 'Vé này còn một ô chưa bấm. “Tới nơi.”', 'Bảy năm rồi, tôi chưa được bấm ô đó cho ai hết.');
    yield* t.say('sao', 'Vậy lần này ông bấm đi. Mọi người lên thuyền về, tới bờ thì ông bấm.');
    yield* t.say('soatve', 'Được. Mời quý khách ra bến. Ai cũng có chỗ.'); man.act = 'dung';

    // The fog lifts. One boat, five trips: everybody else, then the places of whoever plays (their cases sit there); and a sixth.
    for (let u = hunt.dark; u > 0.12; u -= t.dt * 0.42) { hunt.dark = u; yield; }
    hunt.dark = 0; d.e.emit('suongtan', P.san, -1); t.v.look = {x: P.mic.x + 60, y: P.mic.y + 90}; yield* t.wait(0.9);
    yield* t.say('sao', 'A lô. Tôi là Sáo. Lần này không ai viết sẵn cho tôi đọc.', 'Thuyền có bốn chỗ. Thuyền quay lại năm lần. Không ai phải đánh ai hết. Ra bến đi, ai cũng về.');
    // They stand in rows of four before the pier, everybody who was on the plane; whoever goes on board is who sits in the boat.
    const rest = 20 - n4, spot = (i, row) => [P.ben.x - 78 + i * 52, P.ben.y - 66 - row * 46], line = [...'edba', '', '', ...'cgfabdcgef'].map(q => 'khach' + q); line[4] = 'bena'; line[5] = 'bacu';
    const crowd = line.slice(0, rest).map((kind, i) => t.folk('khach', ...spot(i % 4, i >> 2), {kind, name: kind === 'bena' ? 'Bé Na' : kind === 'bacu' ? 'Bà Ngoại' : '', a: Math.PI / 2, speed: 150, wing: true}));
    const step = () => crowd.forEach((f, i) => { const [x, y] = spot(i % 4, i >> 2); f.to = i < 4 ? {x, y: P.ben.y + 18} : {x, y: y + 46}; });   // the first row onto the pier, the others up by one
    t.v.look = {x: P.ben.x + 60, y: P.ben.y + 150}; yield* t.wait(1.4);
    // The lamp of the other job (tales-light.js: pho): it has gone round for this plane every night for seven years.
    yield* t.say('sao', 'Sương mỏng rồi. Đằng xa có ngọn đèn cứ quét đều đều. Nhắm nó mà chèo là tới bờ.');
    if (t.past('pho')) yield* t.say('toi', 'Đèn của ông Sáu ở Mũi Gió. Đêm nào ông cũng chừa một vòng cho chuyến 07.');
    yield* t.say('bena', 'Con vẽ một cái cửa ở nhà khách mà mở không được. Thuyền này là thuyền thật hả?');   // the painted door of the guesthouse
    let cased = false; step();
    for (let trip = 1; trip <= 5; trip++) {
      const home = Math.min(rest, trip * 4), on = Math.max(0, home - (trip - 1) * 4);   // so many people in it, a case on every other place
      while (crowd.slice(0, 4).some(f => f.to)) yield; yield* t.wait(0.3);
      const four = crowd.splice(0, 4); four.forEach(f => t.gone(f)); boat.who = four.map(f => f.kind).join(); boat.cases = on < 4; t.why('Thuyền có bốn chỗ, nhưng quay lại được nhiều chuyến'); t.goal('Chuyến thứ ' + ['nhất', 'hai', 'ba', 'tư', 'năm'][trip - 1] + ' · ' + (on ? home + '/' + rest + ' người đã về' : 'chỗ của {n} bạn'));
      if (on < 4 && !cased) { cased = true; t.bark('sao', '{N} bạn về bằng cổng được, nên tôi chất {n} cái vali lên chỗ của {n} bạn rồi đó.', 2.8); }
      if (trip === 2) t.bark('bena', bag.na ? 'Biển thật kìa ngoại! Có sóng nữa!' : 'Biển có sóng thật hả ngoại?', 2.6);
      const x0 = P.thuyen.x, slow = trip === 1 || trip === 5 ? 1.25 : 1; yield* t.wait(0.7); for (let u = 0; u < 1; u += t.dt / (2 * slow)) { boat.x = x0 - u * u * 620; yield; } boat.who = ''; boat.cases = false; step(); for (let u = 1; u > 0; u -= t.dt / (1.5 * slow)) { boat.x = x0 - u * u * 620; yield; } boat.x = x0; d.e.emit('sup', {x: x0, y: P.thuyen.y}, -1);
    }
    t.goal(''); t.v.look = {x: sao.x, y: sao.y + 25}; yield* t.wait(0.9);   // everybody looks at Sáo
    sao.kind = 'saodai'; sao.a = Math.PI / 2; d.e.emit('lonlen', sao, -1); yield* t.wait(1.1);
    yield* t.say('saodai', 'Tóc tôi dài ra rồi. Họ có vé nên suốt bảy năm chỉ sống có một ngày.', 'Tôi không có vé, nên tôi hai mươi sáu tuổi rồi.', 'Chuyến thứ sáu chỉ có một khách. Để tôi chở ông ấy về.');
    yield* t.look('tranhthu', 'saodai', 'Bé Na gửi mấy bạn bức tranh. Con bé nói giờ nhìn được biển thật rồi.', 'Sau tranh có kẹp mảnh giấy tím. Không phải của con bé, cũng không phải của tôi.'); t.shard(); t.earn('Đưa đủ hai mươi mốt người về', 30); t.v.look = null;
    tower.lit = 0;
    t.close(bag.na ? 'Năm chuyến thuyền, không ai phải giành. Bé Na ngồi mũi thuyền cạnh bà ngoại, thò tay xuống nước suốt dọc đường. Chuyến thứ sáu chở một người soát vé. Tới bờ, ông bấm cho từng người, rồi bấm ô cuối cùng trên vé mình: Tới nơi.' : 'Năm chuyến thuyền, không ai phải giành. Chuyến thứ sáu chở một người soát vé, tay cầm chiếc vé đầu tiên trong đời. Tới bờ, ông bấm cho từng người, rồi bấm ô cuối cùng trên vé mình: Tới nơi.', 'that', true);
    t.goal('Xong việc! Bước vào cổng để về Hội', P.san); d.openGate({x: P.san.x + 150, y: P.san.y + 20});
  };
})();
