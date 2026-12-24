// Hội Thợ Săn: what happens on every story trip. One generator a trip: it reads from top
// to bottom like the story does. t: the teller (tale.js), d: the rules of the trip (trek.js, or the old
// dungeon.js). Rules of the house: a line is two short sentences at most; lines that stop the world only
// when nobody is fighting; one turn and one choice a trip, and the choice changes the last fight.
// Never write down how many people there are: {n} {N} {một|nhiều}, t.many, t.spread (tale.js). What ties the
// trips to each other (the red seal, the fog, the purple paper) is in prototypes/hoi-tho-san/truyen/the-gioi.md.
(() => {
  'use strict';
  const S = Tale.SCRIPTS, T = 64, TAU = Math.PI * 2;
  const rand = n => Math.floor(Math.random() * n), roll = (lo, hi) => lo + Math.random() * (hi - lo), pick = l => l[rand(l.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const px = (x, y) => ({x: (x + 0.5) * T, y: (y + 0.5) * T});

  Object.assign(Tale.prototype, {
    lead() { return () => this.me?.alive ? this.me : this.heroes().find(h => h.alive) || this.me; },
    near(p, r) { return this.heroes().some(h => h.alive && gap(h, p) < r); },
    *arrive(p, r = 150) { yield* this.until(() => this.near(p, r)); },
    *clear(...waves) { yield* this.until(() => waves.every(w => this.d.done(w))); },
    *fight(list, at, o) { const w = this.d.wave(list, at, o); yield* this.clear(w); yield* this.wait(0.5); return w; },
    // Count the ones left in the goal line while a wave is on.
    *count(text, w, ...marks) { while (!this.d.done(w)) { this.goal(text + ' · còn ' + this.d.leftOf(w), ...marks); yield; } yield* this.wait(0.5); },
    prize() { this.d.heal(0.35); },
    // Home: the arch opens and the last words are put down.
    home(at, text, way) { this.goal('Xong việc! Bước vào cổng để về Hội', at); this.end(text, way); this.d.openGate(at); }
  });
  // Windlasses: the crank turns with the work. The place to stand is beside the crank, and a party that is
  // larger than the row of windlasses shares them out (place m works at windlass m % how many there are).
  const winches = (d, places, o = {}) => {
    const list = places.map(q => d.thing('toi', q.x, q.y, {turn: 0, ...o}));
    return {at: d.t.spread(list.map(q => d.inside(q.x + 44, q.y + 10, 16)), {wide: 58}), turn: (w, by) => { list.forEach((q, n) => { if (by < 0 || w.list.some((o, m) => o.on && m % list.length === n)) q.turn = Math.max(0, q.turn + Math.sign(by) * d.t.dt * 4.2); }); if (by > 0 && (d.creak = (d.creak || 0) + d.t.dt) > 0.32) { d.creak = 0; d.e.emit('dap', list[0], -1); } }, off: () => list.forEach(q => d.unthing(q))};
  };
  const leave = (d, f) => { f.follow = null; d.t.v.folk = d.t.v.folk.filter(o => o !== f); };
  // Somebody big from the monster sheets, standing about as a person.
  const beast = (t, kind, x, y, o = {}) => t.folk(kind, x, y, {sheet: 'q', kind, ...o});

  // ==== Xứ Nhớt · B ===================================================================================
  S.nhot = function* (t, d) {
    const P = d.pt, be = t.folk('be', d.camp.x + 54, d.camp.y + 10, {sheet: 't', kind: 'nhotcon', name: 'Bé Nhớt', near: 62, speed: 132, scale: 1.1, follow: t.lead()});
    const teeth = d.bite(be, {dmg: 7, range: 250, every: 1});
    let fed = 0, opened = 0;
    d.fuse = true;
    d.onFell = m => { if (m && /^nhot/.test(m.kind)) d.thing('giot', m.p.x + roll(-12, 12), m.p.y + roll(-4, 12)); };
    t.also((function* () {   // he eats what they leave, and grows
      for (;;) {
        const g = d.things('giot').filter(q => gap(q, be) < 280).sort((a, b) => gap(a, be) - gap(b, be))[0];
        if (g && !teeth.on) {
          be.to = {x: g.x, y: g.y}; be.pace = 200;
          if (gap(g, be) < 28) {
            d.unthing(g); be.to = null; be.jump = 0.3; fed++;
            be.scale = Math.min(2.2, 1.1 + fed * 0.045); teeth.dmg = 7 + fed * 0.8; teeth.reach = 46 + fed;
            d.e.emit('an', be, -1);
            if (fed === 1) t.bark('be', 'Giọt nào rớt ra em ăn được. Ăn vào là em lớn thêm.');
            if (fed === 14) t.bark('be', 'Em lớn rồi. Để em đi trước cho.');
          }
        }
        yield;
      }
    })());

    const freed = (at, n) => { for (let k = 0; k < n; k++) { const f = t.folk('dan', at.x + roll(-20, 20), at.y + roll(-8, 16), {sheet: 't', kind: 'nhotcon', speed: 120, wing: true}); t.also((function* () { f.jump = 0.5; yield* t.wait(0.5 + k * 0.15); const a = roll(0, TAU); yield* t.walk(f, f.x + Math.cos(a) * 240, f.y + Math.sin(a) * 160); f.jump = 0.4; yield* t.wait(0.4); t.gone(f); })()); } };
    const jars = ['hu0', 'hu1', 'hu2', 'hu3'].map((name, k) => {
      const at = P[name], q = d.thing('hu', at.x, at.y, {full: 1, look: k});
      d.live(k < 2 ? ['nhot', 'nhot', 'thobat'] : ['thobat', 'nhot', 'nhot', 'nam'], {x: at.x, y: at.y + 60}, 1);
      const spot = t.put({x: at.x, y: at.y + 30, act: 'Phá hũ', secs: 1.1, main: k < 2, r: 74, run: function* () {
        q.full = 0; q.t = 0; opened++;
        d.e.emit('vohu', at, -1); freed(at, 3); d.heal(0.4);
        if (opened === 1) { yield* t.say('cunhan', 'Cảm ơn. Ở trong đó thêm vài bữa là tui thành mứt.', 'Có đám người đeo tạp dề, cầm vợt, đi bắt từng đứa về nấu.'); yield* t.look('nhan', 'toi', 'Trên nắp hũ dán sẵn nhãn giao hàng. Con dấu tròn, màu đỏ: PHỦ BÁ HỘ.'); }
        else if (opened === 2) yield* t.say('cunhan', 'Mấy đứa chưa bị bắt thì khỏi tìm.', 'Vua nuốt hết rồi. Tui thấy tận mắt.');
        else if (opened === 3) { yield* t.say('cunhan', 'Tui kêu trong hũ này ba mùa, không ai trả lời.'); yield* t.purple('Đáy hũ đọng một miếng giấy tím. Kêu ba mùa không ai trả lời, tiếng kêu đọng lại thành thứ này.'); }
        else { d.coins(at, 14); t.bark('cunhan', 'Hũ cuối cùng rồi. Cảm ơn nhiều lắm!'); }
      }});
      return {at, q, spot};
    });

    yield* t.wait(0.5);
    yield* t.say('be', 'Tới nhà em rồi.', 'Mọi bữa ở đây ồn lắm. Sao hôm nay không thấy ai?');
    t.goal('Tìm xem cả xóm nhớt đi đâu hết · 0/2 hũ', jars[0].spot, jars[1].spot);
    yield* t.until(() => opened >= 1);
    t.goal('Còn một hũ nữa ở bên này sông · 1/2', ...jars.slice(0, 2).map(j => j.spot).filter(q => !q.done));
    yield* t.until(() => jars[0].spot.done && jars[1].spot.done && opened >= 2);
    yield* t.wait(0.3);
    yield* t.say('be', 'Mẹ em không làm vậy đâu.', 'Cung của mẹ ở bên kia sông mứt. Để em gọi nấm dậy.');
    d.rest(d.rooms[3], 'Thung Lũng Nảy');
    for (const [a, b] of [['pa0', 'pa1'], ['pa1', 'pa0'], ['pb0', 'pb1'], ['pb1', 'pb0']]) d.pad(P[a], P[b], {high: 170});
    d.e.emit('mocong2', P.pa0, -1, 'NẤM NẢY ĐÃ THỨC');
    t.goal('Qua Thung Lũng Nảy, nhảy nấm bay qua sông', P.pa0, P.pb0);
    const mid = d.rooms[3];
    yield* t.until(() => t.heroes().some(h => h.alive && h.x > mid.x - 330 && h.x < mid.x + 420));
    t.bark('be', 'Coi chừng! Nhớt đứng sát nhau là dính lại thành con lớn!');
    const w = d.wave(['nhot', 'nhot', 'nhot', 'nhot', 'thobat', 'nhot', 'thobat'], [P.gia, {x: mid.x + 120, y: mid.y + 180}], {hi: 220, gap: 0.35});
    yield* t.count('Tách chúng ra, đừng để gộp', w);
    t.prize();
    t.goal('Nhảy nấm bay qua sông mứt', P.pa0, P.pb0);
    const over = h => h.alive && !h.hop && h.x / T >= 60 + Math.round(Math.sin(Math.floor(h.y / T) * 0.42) * 1.3);
    yield* t.until(() => t.heroes().some(over));
    d.rest(t.heroes().find(over), 'Bên kia sông');
    t.bark('be', 'Qua được rồi! Cung của mẹ ở phía trước.');
    t.note('Còn 2 hũ mứt ở hai đầu Rừng Kẹo và Kho Mứt');
    t.goal('Tới Cung Vua Nhớt', P.cua);
    yield* t.arrive(P.cua, 150);
    d.rest(P.cua, 'Cửa Cung');
    yield* t.say('be', 'Mẹ đang giận thì không nghe ai hết. Thấy ai cầm vũ khí mẹ cũng tưởng thợ bắt nhớt.', 'Em cũng muốn theo {bạn|mấy bạn} về Hội. Ở đó không ai bị đem đi nấu.');
    const k = yield* t.ask('be', 'Em nên đi với ai?', [{t: 'Dắt Bé Nhớt về với mẹ', s: 'Đi trước, để nó gọi mẹ'}, {t: 'Cho Bé Nhớt theo về Hội', s: 'Vua Nhớt sẽ không chịu'}]);
    const throne = P.ngai, court = d.rooms[6];
    if (k === 0) {
      const me = beast(t, 'vua', throne.x, throne.y, {scale: 1.62, name: 'Vua Nhớt', speed: 150, wing: true});
      t.goal('Dắt Bé Nhớt tới trước ngai', throne);
      yield* t.arrive(throne, 300);
      yield* t.say('menhot', 'Lại thêm {một kẻ|một đám} tới bắt dân ta à?');
      be.to = {x: throne.x - 70, y: throne.y + 60}; be.pace = 260; yield* t.wait(0.9); be.follow = me; me.jump = 0.4;
      yield* t.say('be', 'Mẹ! Con đây!');
      yield* t.say('menhot', 'Con đi đâu mấy bữa nay? Mẹ tìm khắp xứ.', 'Thợ bắt nhớt tới tận cửa, mẹ phải nuốt cả xóm vào bụng để giấu.');
      yield* t.say('mut', 'Cảm ơn đã dẫn đường. Phủ đặt một trăm hũ cho lính ăn khỏi nhớ nhà, ta mới nấu được chín chục.');
      yield* t.seal('mut', 'Đóng cửa lại! Sổng một con là thiếu một hũ!'); d.onWipe = () => t.bark('be', 'Em mở được cửa rồi! Vô lại giúp mẹ em với!');
      const m = d.chief('lo', P.trong.x, P.trong.y, {name: 'Lão Nấu Mứt', title: 'Nấu thuê cho Phủ Bá Hộ'}, 0.7);
      t.goal('Cùng hai mẹ con Vua Nhớt hạ Lão Nấu Mứt');
      t.also((function* () {   // the queen comes down on him whenever she has got her breath back
        yield* t.wait(5);
        while (!m.gone) {
          if (!m.up) {
            me.to = {x: m.p.x, y: m.p.y - 6}; me.pace = Math.max(200, gap(me, m.p) / 0.75); me.jump = me.leap = 0.8;
            yield* t.until(() => !me.to, 1.2);
            if (!m.gone && gap(me, m.p) < 150) { d.e.damage(m.slot, -1, 70, {base: true}); d.crack(m, 15); d.e.emit('dap', m.p, m.slot); if (rand(3) === 0) t.bark('menhot', pick(['Nằm xuống!', 'Dám nấu dân ta!', 'Đừng đụng tới con ta!'])); }
          }
          yield* t.wait(roll(5, 7.5));
        }
      })());
      yield* t.until(() => m.gone); d.unlock(); d.onWipe = null;
      yield* t.wait(1.6);
      yield* t.say('menhot', 'Ra hết đi. Không còn ai bắt nữa.');
      freed(throne, 9);
      yield* t.wait(0.8);
      yield* t.say('be', 'Em ở lại với mẹ.', 'Cuối tuần em qua Hội chơi được không? Em không ngồi lên sổ nữa.');
      t.home({x: court.x - 60, y: court.y + 130}, 'Cả xóm chui ra khỏi bụng Vua Nhớt, ai về nhà nấy. Cuối tuần đó Bé Nhớt qua Hội chơi, lần này ngồi trên ghế.', 'tra');
    } else {
      t.goal('Đưa Bé Nhớt đi chào mẹ', throne);
      yield* t.arrive(throne, 330);
      yield* t.say('menhot', 'Buông con ta ra!');
      yield* t.seal('menhot', 'Chưa trả con thì không ai được ra!'); d.onWipe = () => t.bark('menhot', 'Đi về đi. Để con ta lại.');
      const m = d.chief('vua', throne.x, throne.y, null, 0.72);
      m.spare = true;
      t.goal('Vua Nhớt không chịu nghe. Đánh cho bà dừng lại');
      t.also((function* () { yield* t.wait(9); if (!m.yielded) t.bark('be', 'Mẹ, con tự muốn đi! Không ai bắt con hết!'); yield* t.wait(16); if (!m.yielded) t.bark('be', 'Đừng đánh nữa! Nghe con nói đã!'); })());
      yield* t.until(() => m.yielded || m.gone); d.unlock(); d.onWipe = null;
      yield* t.wait(0.8);
      const at = {x: m.p.x, y: m.p.y}; d.remove(m); const me = beast(t, 'vua', at.x, at.y, {scale: 1.62, name: 'Vua Nhớt'});
      yield* t.say('be', 'Con đi rồi con về thăm. Con lớn rồi mà mẹ.');
      yield* t.say('menhot', 'Hồi sáng con còn nằm lọt trong tay mẹ.', 'Muốn đi thì đi. Chủ nhật nào mẹ cũng sang thăm, nhớ chừa chỗ rộng cho mẹ.');
      me.act = 'vui';
      t.home({x: court.x - 60, y: court.y + 130}, 'Bé Nhớt về ở Hội. Lão Nấu Mứt thấy Vua Nhớt đi lại ngoài đường thì bỏ nồi chạy mất. Chủ nhật nào bà cũng ghé Hội, lần nào cũng kẹt cửa.', 'giu');
    }
  };

  // ==== Đường Ra Bến Đá · B ==============================================================================
  S.xe = function* (t, d) {
    const P = d.pt, R = d.plan.roads, at0 = R.main[0];
    const xe = d.thing('xe', at0.x + 90, at0.y + 20, {a: 0, go: 0, dist: 0, wheel: 1, open: 0, sound: 'ngay'});
    const w = d.protect('xe', 'Xe Trâu', xe.x, xe.y, 420, {r: 46, hard: true});
    t.bar('XE TRÂU', () => w.hp / w.max, '#ffcf40');
    const sit = () => { w.x = xe.x; w.y = xe.y; };
    w.lost = () => { if (d.setback('Xe đổ rồi. Chú Tư ngồi bên đường, cái thùng thì mất.')) { w.hp = Math.round(w.max * 0.7); w.alive = true; t.bark('chutu', 'Dựng lại được rồi. Thêm lần nữa là gãy trục, hết đi.'); } };
    t.also((function* () { for (;;) { yield* t.wait(roll(9, 14)); if (xe.sound === 'ngay' && !d.mobs.some(m => !m.calm)) t.bark('thung', pick(['Khò… khò…', 'Khò… nghé… khò…', 'Chép chép.']), 1.8); } })());
    // The buffalo walks while somebody is by and nothing is after it.
    const drive = function* (path, r = 420) {
      let alone = 0;
      for (const q of path) for (;;) {
        const g = gap(xe, q); if (g < 9) break;
        const foe = d.mobs.some(m => !m.calm && !m.yielded && gap(m.p, xe) < r), by = t.near(xe, 340);
        xe.go = !foe && by ? 1 : 0;
        if (xe.go) { const a = Math.atan2(q.y - xe.y, q.x - xe.x), v = Math.min(g, 82 * t.dt); xe.x += Math.cos(a) * v; xe.y += Math.sin(a) * v; xe.a = a; xe.dist += v; alone = 0; }
        else if (!by && !foe && (alone += t.dt) > 5) { alone = -6; t.bark('chutu', 'Chờ xe với! Không có ai đi cạnh là con trâu đứng luôn.'); }
        sit(); yield;
      }
      xe.go = 0;
    };
    const mark = {get x() { return xe.x; }, get y() { return xe.y; }, guard: 150}, walk = text => t.goal(text, mark);
    const round = (n = 4, r = 340) => Array.from({length: n}, (_, k) => d.closest({x: xe.x + Math.cos(k / n * TAU + 0.6) * r, y: xe.y + Math.sin(k / n * TAU + 0.6) * r * 0.75}) || xe);

    yield* t.wait(0.5);
    yield* t.say('chutu', 'Tui là Tư, chở hàng đường dài. Thùng này là đồ khô.');
    yield* t.say('thung', 'Khò… khò…');
    yield* t.say('chutu', 'Giấy ghi đồ khô thì tui nói đồ khô. Đi thôi, trời sắp tối.');
    walk('Đi cạnh xe trâu tới Bến Đá'); t.note('Xe dừng khi không có ai ở gần, hoặc khi có quái');
    const tree = d.thing('cay', P.cay.x + 40, P.cay.y, {cut: 0});
    yield* drive([...R.main.slice(1, 2), {x: P.cay.x - 90, y: P.cay.y + 10}]);
    yield* t.say('cuop', 'Đứng lại! Cây này tụi tao đốn. Muốn qua thì trả tiền.');
    yield* t.say('chutu', 'Tui chở đồ khô, lấy đâu ra tiền.');
    yield* t.say('cuop', 'Vậy để cái thùng lại!');
    let v = d.wave(['cuop', 'cuop', 'cuopna', 'cuop', 'cuopna'], [{x: P.cay.x + 200, y: P.cay.y - 60}, {x: P.cay.x + 160, y: P.cay.y + 120}], {hi: 110, prey: null});
    yield* t.count('Giữ xe, dẹp đám cướp', v);
    t.prize();
    d.rest({x: xe.x - 40, y: xe.y + 70}, 'Dốc Cây Đổ');
    t.goal('Kéo cây sang một bên', tree); t.bark('chutu', 'Chúng chạy rồi, mà cây còn nằm đó. Kéo qua một bên giùm tui.');
    yield* t.use({x: tree.x, y: tree.y + 10, act: 'Kéo cây', secs: 1.8, r: 92, run: function* () { tree.cut = 1; d.e.emit('dap', tree, -1); yield; }});
    walk('Đi cạnh xe trâu tới Ngã Ba'); t.bark('chutu', 'Đường trống rồi, đi tiếp. Tới ngã ba tui hỏi ý {cậu|mấy cậu}.');
    yield* drive([...R.main.slice(3)]);
    const road = yield* t.ask('chutu', 'Ngã ba rồi. Đường rừng gần mà tối. Đường sông thoáng mà phải đi vòng. {Cậu|Mấy cậu} chọn đường nào?', [{t: 'Đường rừng', s: 'Gần, tối, có nhện'}, {t: 'Đường bờ sông', s: 'Xa hơn, cướp bắn ná từ xa'}]);
    d.rest({x: xe.x, y: xe.y + 70}, 'Ngã Ba');
    if (road === 0) {
      walk('Băng qua Rừng Tối');
      yield* drive(R.wood.slice(1, 3));
      t.bark('chutu', 'Tơ giăng ngang đường, trâu không chịu đi!');
      v = d.wave(['nhen', 'nhen', 'doi', 'doi', 'nhen'], round(3), {hi: 60}); yield* t.count('Dọn ổ nhện quanh xe', v);
      t.prize(); d.coins(xe, 8); walk('Băng qua Rừng Tối');
      yield* drive(R.wood.slice(3, 5));
      v = d.wave(['cuop', 'cuop', 'doi', 'doi', 'cuop'], round(4), {hi: 60}); yield* t.count('Cướp nhảy từ trên cây xuống!', v);
      walk('Ra khỏi Rừng Tối'); yield* drive(R.wood.slice(5));
    } else {
      walk('Men theo bờ sông');
      yield* drive(R.river.slice(1, 3));
      v = d.wave(['cuopna', 'cuopna', 'cuop', 'cuopna'], [{x: xe.x + 300, y: xe.y - 150}, {x: xe.x - 60, y: xe.y - 260}], {hi: 90}); yield* t.count('Chúng bắn từ xa! Áp sát', v);
      t.prize(); d.heal(1); t.bark('chutu', 'Nghỉ một chút, uống miếng nước rồi đi tiếp.'); walk('Men theo bờ sông');
      yield* drive(R.river.slice(3, 5));
      v = d.wave(['cuopna', 'cuop', 'cuopna', 'cuop', 'cuopna'], round(4, 380), {hi: 60}); yield* t.count('Bị vây hai đầu, giữ xe!', v);
      walk('Men theo bờ sông'); yield* drive(R.river.slice(5));
    }
    t.prize();
    // The wheel.
    xe.wheel = 0; d.e.emit('gaybanh', xe, -1); d.rest({x: xe.x, y: xe.y + 80}, 'Quán Nước Bỏ Hoang');
    const chu = t.folk('chutu', xe.x + 20, xe.y + 44, {name: 'Chú Tư'});
    xe.sound = 'khoc';
    yield* t.say('chutu', 'Gãy bánh rồi. Để tui sửa, {cậu|mấy cậu} giữ chung quanh giùm!');
    yield* t.say('thung', 'Hu… hu…');
    yield* t.say('chutu', 'Ừ, tui cũng nghe. Để sửa bánh xong rồi tính.');
    let fix = 0; const bar = t.bar('SỬA BÁNH', () => fix, '#8df2ff');
    t.goal('Giữ xe trong lúc Chú Tư sửa bánh', mark);
    const waves = [];
    for (let s = 0, n = 0; fix < 1; s += t.dt) {
      const hit = d.mobs.some(m => !m.calm && gap(m.p, chu) < 96);
      if (!hit) fix = Math.min(1, fix + t.dt / 26); chu.act = hit ? 'so' : 'lam';
      if (s > n * 8.5 && n < 4 && fix < 0.86) { waves.push(d.wave([['cuop', 'cuop', 'cuopna'], ['cuop', 'cuopna', 'cuopna'], ['cuop', 'cuop', 'cuop'], ['cuop', 'cuopna', 'cuop']][n], round(4, 400), {hi: 50, prey: rand(2) ? () => w : null})); n++; }
      if (rand(900) === 0) t.bark('thung', pick(['Nghé… nghé…', 'Hu hu…']), 1.6);
      yield;
    }
    t.unbar(bar); yield* t.clear(...waves);
    leave(d, chu); xe.wheel = 1; t.prize();
    yield* t.wait(0.4);
    yield* t.say('thung', 'Nghé… hu hu…');
    yield* t.say('chutu', 'Nó khóc từ nãy tới giờ. Mà người gửi dặn không được mở.');
    yield* t.look('bienlai', 'chutu', 'Giấy giao hàng đây, dấu đỏ của Phủ Bá Hộ. Trễ là đền, mở cũng đền.', 'Tui chở hàng hai chục năm, chưa mở thùng của ai. {Cậu|Mấy cậu} quyết đi, tui nghe theo.');
    const k = yield* t.ask('chutu', 'Mở, hay không mở?', [{t: 'Mở thùng', s: 'Người gửi đang chờ ở bến'}, {t: 'Giao đúng hẹn', s: 'Hàng của người ta'}]);
    const khach = t.folk('xam', P.khach.x, P.khach.y, {kind: 'aoxam', name: 'Ông Khách Áo Xám'});
    const bottom = () => t.put({x: xe.x, y: xe.y + 16, act: 'Xem đáy thùng', r: 90, run: function* () { yield* t.purple('Dưới lớp rơm có miếng giấy tím bị nhai mất một góc. Nó khóc cả chặng đường mà không ai trả lời.'); }});
    if (k === 0) {
      xe.open = 1; xe.sound = ''; d.e.emit('vohu', xe, -1);
      const con = t.folk('nghecon', xe.x + 50, xe.y + 40, {sheet: 't', kind: 'nghecon', name: 'Nghê Con', follow: t.lead(), near: 58, speed: 150, scale: 1.25});
      d.bite(con, {dmg: 15, every: 0.95, range: 300, speed: 230});
      yield* t.say('nghecon', 'Nghé!');
      yield* t.say('chutu', 'Con nghê. Hèn gì người ta dặn không được mở.', 'Hồi xưa cổng làng nào cũng có nghê ngồi. Nghê đi hết rồi, sương mới vào tới trong nhà.', 'Mẹ nó chắc đang đi tìm. Ra bến nói cho rõ với ông khách.');
      walk('Ra Bến Đá, trả lời ông khách');
      yield* drive(R.last.slice(1, 3));
      d.rest({x: xe.x, y: xe.y + 70}, 'Trước Bến Đá');
      yield* drive(R.last.slice(3));
      yield* t.say('xam', 'Tôi đã dặn là đừng mở.', 'Phủ gom hết nghê canh cổng, trả bằng vàng. Biết vậy là đủ rồi. Bắt nó lại!');
      khach.to = {x: P.khach.x + 120, y: P.khach.y - 60};
      yield* t.seal('xam', 'Khoá cổng bến! Con nghê không được ra khỏi đây!'); d.onWipe = reopened;
      t.goal('Đánh tan bọn buôn thú');
      const boss = d.wave(['cuop', 'cuopna', 'cuop', 'cuop', 'cuopna', 'cuop'], round(4, 330), {hi: 60});
      yield* t.wait(5);
      const cai = d.wave(['cuop', 'cuopna', 'cuop', 'cuopna'], round(4, 330), {hi: 60, leader: 'day'});
      yield* t.count('Đánh tan bọn buôn thú', {left: 0, mobs: []}); yield* t.clear(boss);
      t.bark('nghecon', 'Grừ… Nghé!');
      yield* t.clear(cai);
      const last = d.wave(['cuop', 'cuop', 'cuopna'], round(3, 330), {hi: 60, leader: 'nhanh'});
      yield* t.count('Toán cuối cùng', last);
      d.unlock(); d.onWipe = null; khach.act = 'so'; const me = beast(t, 'nghe', P.ben.x - 520, P.ben.y - 120, {scale: 1.62, name: 'Nghê Mẹ', speed: 170, wing: true});
      d.e.emit('gam', me, -1); me.to = {x: xe.x - 130, y: xe.y - 60}; con.follow = me; con.near = 70;
      yield* t.until(() => !me.to, 6);
      yield* t.say('xam', 'Đừng lại gần! Hàng đó tôi không lấy nữa!'); khach.to = {x: P.khach.x + 300, y: P.khach.y + 160}; khach.pace = 300;
      yield* t.say('nghe', 'Nghê Mẹ dụi đầu vào con, ngửi từ đầu tới đuôi.'); yield* t.say('chutu', 'Dấu chân sau xe từ sáng tới giờ là của nó.'); bottom();
      t.home({x: P.ben.x - 60, y: P.ben.y + 150}, 'Nghê Mẹ dắt con đi, tới đầu dốc thì quay lại nhìn {bạn|từng người một}. Chú Tư không được đồng nào, còn phải tự bỏ tiền thay bánh xe. Chú nói chuyến này lời.', 'mo');
    } else {
      walk('Giao thùng ở Bến Đá');
      yield* drive(R.last.slice(1, 3));
      d.rest({x: xe.x, y: xe.y + 70}, 'Trước Bến Đá');
      yield* drive(R.last.slice(3));
      yield* t.say('xam', 'Đúng hẹn. Tốt lắm. Tiền đây, đừng hỏi gì.');
      yield* t.say('thung', 'Nghé! Nghé!');
      d.e.emit('gam', {x: xe.x - 500, y: xe.y}, -1);
      yield* t.say('chutu', 'Có tiếng gầm. Nó đi theo xe từ sáng tới giờ. Trong thùng là con của nó!');
      khach.to = {x: P.khach.x + 230, y: P.khach.y + 160}; khach.pace = 320;
      w.safe = true; yield* t.seal('xam', 'Khoá cổng bến! Đừng cho nó vào!'); d.onWipe = reopened;
      yield* t.wait(1.4); t.bark('chutu', 'Nó nhảy qua cổng rồi! Giờ mình bị nhốt chung với nó!');
      const m = d.chief('nghe', P.ben.x - 480, P.ben.y - 80, {name: 'Nghê Mẹ', title: 'Đi theo tiếng khóc'}, 0.66);
      m.spare = true;
      t.goal('Nghê Mẹ nổi giận. Đánh cho nó dừng lại để trả con');
      t.also((function* () { yield* t.wait(12); if (!m.yielded) t.bark('chutu', 'Khoá thùng kẹt rồi! Giữ nó một chút!'); })());
      yield* t.until(() => m.yielded || m.gone); d.unlock(); d.onWipe = null;
      const at = {x: m.p.x, y: m.p.y}; d.remove(m); const me = beast(t, 'nghe', at.x, at.y, {scale: 1.62, name: 'Nghê Mẹ', speed: 150, wing: true});
      xe.open = 1; xe.sound = ''; d.e.emit('vohu', xe, -1);
      const con = t.folk('nghecon', xe.x + 40, xe.y + 40, {sheet: 't', kind: 'nghecon', name: 'Nghê Con', follow: me, near: 74, speed: 170, scale: 1.25});
      yield* t.wait(1.2);
      yield* t.say('nghecon', 'Nghé!'); con.act = 'vui';
      yield* t.say('chutu', 'Con đây. Lúc nhận hàng tui không biết là nó.', 'Hồi xưa cổng làng nào cũng có nghê ngồi. Người ta gom hết đi, hèn gì sương vào tới trong nhà.', 'Tiền này tui trả lại ông khách. Tui không lấy.'); bottom();
      t.home({x: P.ben.x - 60, y: P.ben.y + 150}, 'Chú Tư trả lại tiền, nhận về một vết cào trên nóc xe. Chú nói vậy là rẻ.', 'giao');
    }
    function reopened() { t.bark('chutu', 'Tui gỡ được then cổng rồi. Đỡ đau thì vô lại phụ tui!'); }
  };

  // ==== Tàu Hải Âu · A ====================================================================================
  // A light one: the party is the escort of a ship with a cake on it. "He who gets it will come for it himself."
  S.tau = function* (t, d) {
    const P = d.pt, cuop = d.plan.ships[1], ship = cuop;
    d.s.dg.hunt.dark = 0.93; ship.on = false; ship.ox = 700; ship.oy = -620;
    const bacu = t.folk('bacu', P.bacu.x, P.bacu.y, {name: 'Bà Cụ Đan Len', act: 'lam'}), am = t.folk('cauam', P.cauam.x, P.cauam.y, {name: 'Cậu Ấm'}), nhac = t.folk('nhac', P.nhac.x, P.nhac.y, {kind: 'nhaccong', name: 'Nhạc Công', act: 'lam'}), pho = t.folk('pho', P.kem.x + 86, P.kem.y + 4, {kind: 'thuypho', name: 'Thuyền Phó', a: Math.PI});
    d.thing('gio', P.gio.x, P.gio.y);
    const guns = [P.phao0, P.phao1].map(p => d.thing('phao', p.x, p.y, {jolt: 0, load: 1}));
    yield* t.wait(0.4);
    // The cake. Twelve strawberries: the Mate counts them, and so does everybody who bumps into it.
    const DAU = 12, kem = d.thing('kem', P.kem.x, P.kem.y, {n: DAU, s: 0}), mam = d.protect('kem', 'Bánh Kem', P.kem.x, P.kem.y - 6, 1150 / (1 + 0.35 * (d.party - 1)), {r: 44, hard: true, safe: true});
    let ate = 0, told = DAU; const biters = [];   // whoever could not wait
    const thieves = m => (m.n ??= sweet++) % 3 === 1 ? mam : null; let sweet = 0;   // one pirate in three has a sweet tooth
    mam.lost = () => { kem.s = 2; kem.n = 0; mam.name = 'Bánh Kem (xẹp)'; t.bark('thuytruong', 'Cái bánh! …Xẹp rồi. Thôi, vẫn ăn được.'); };
    t.also((function* () { for (;;) { if (mam.alive) { kem.n = Math.max(1, Math.ceil(DAU * mam.hp / mam.max) - ate); kem.s = kem.n < 7 ? 1 : 0; mam.name = 'Bánh Kem · ' + kem.n + ' dâu'; } if (kem.n <= told - 3 && !mam.safe && kem.n) { told = kem.n; t.bark('thuytruong', pick(['Còn ' + kem.n + ' trái dâu! Ai đứng gần thì giữ cái bánh giùm!', 'Còn ' + kem.n + ' trái! Đừng để tụi nó lại gần cái bàn!'])); } yield; } })());
    t.v.look = {x: kem.x + 10, y: kem.y}; yield* t.wait(0.5);
    yield* t.say('thuytruong', 'Đội hộ tống {n} người, tôi ghi rồi. Ba chuyến trước đều gặp cướp, ba cái bánh nát hết.', 'Khách biết chạy, cái bánh thì không. Người đặt chỉ dặn: “Người nhận sẽ tự tới lấy.”'); t.v.look = null;
    let met = 0, map = false, card = false;
    const same = function* () { if (map && card) yield* t.say('toi', 'Bản đồ ký C.N., trên bánh cũng C.N. Hai món này là của một người.'); };
    const talk = (f, lines) => t.put({x: f.x, y: f.y + 22, act: 'Nói chuyện', r: 80, main: true, run: function* () { f.act = 'dung'; for (const [who, text, pic] of lines) if (pic) yield* t.look(pic, who, text); else yield* t.say(who, text); f.act = f.kind === 'cauam' ? 'dung' : 'lam'; if (f === am) { map = true; yield* same(); } met++; }});
    const spots = [
      talk(bacu, [['bacu', 'Ngồi xuống đây con. Bà đan cái khăn này mười năm rồi, chưa xong.'], ['bacu', 'Hồi trẻ bà cũng đi biển. Giờ chuyến nào bà cũng mua vé, để chờ một đứa.']]),
      talk(am, [['cauam', 'Coi chừng cái áo, tôi mới may. Mà {cậu|có ai} biết đọc bản đồ không?'], ['cauam', 'Tôi mua ngoài chợ có ba đồng. Góc này ký C.N., chắc là tên chủ cũ.', 'bando'], ['toi', 'Góc kia đóng dấu đỏ của Phủ Bá Hộ. Đồ xiết nợ nên mới bán rẻ.', 'bando']]),
      talk(nhac, [['nhac', 'Chuyến thứ tư tôi đánh đàn trên tàu này. Ba chuyến kia, cướp lên không lấy vàng.'], ['nhac', 'Chúng chỉ hỏi một câu: “Ai giữ tấm bản đồ?”']]),
      t.put({x: kem.x - 24, y: kem.y + 42, act: 'Xem cái bánh', r: 70, main: true, run: function* () { yield* t.say('thuytruong', 'Mười hai trái dâu, tôi đếm rồi. Tới nơi tôi đếm lại.'); yield* t.say('toi', 'Tấm thiệp ghi đúng hai chữ: C.N.'); card = true; yield* same(); met++;
        if (d.boarded) return;
        // One strawberry each, and he remembers a face.
        const sin = t.put({x: kem.x - 24, y: kem.y + 42, act: 'Ăn vụng một trái dâu', secs: 0.7, r: 70, stay: true, run: function* (q) { const who = q.by; if (biters.includes(who)) { t.bark('thuytruong', 'Ăn rồi còn quay lại à? Tôi nhớ mặt rồi.'); return; } biters.push(who); ate = biters.length; d.heal(0.2); t.bark('thuytruong', t.So(DAU - ate) + (ate > 1 ? '. Lại mất một trái nữa rồi.' : '? Mới mất một trái. Ai vừa đứng đây?')); yield; }}); yield* t.until(() => d.boarded || ate >= Math.min(5, t.many)); t.drop(sin); }})];
    while (met < 4) { t.goal('Dạo một vòng boong tàu · ' + met + '/4', ...spots.filter(q => !q.done)); yield; }
    yield* t.wait(2.2); d.boarded = true;
    // Out of the dark.
    d.e.emit('phaono', {x: P.noc.x, y: P.noc.y - 300}, -1); ship.on = true;
    t.bark('thuytruong', 'Pháo! Cướp biển! Khách vào trong hết!');
    for (const f of [am, nhac, pho]) { f.to = {x: P.pho.x + 130 + rand(40), y: P.pho.y + 60}; f.pace = 260; }
    const sail = (function* () { for (let k = 0; k < 1; k += t.dt / 7) { const e = 1 - (1 - k) ** 3; ship.ox = 700 * (1 - e); ship.oy = -620 * (1 - e); yield; } ship.ox = ship.oy = 0; d.e.emit('dap', P.giua, -1); })();
    t.also(sail);
    t.goal('Né đạn pháo!');
    for (let k = 0; k < 9; k++) { const h = pick(d.standing().length ? d.standing() : d.heroes), q = k % 2 ? {x: h.x + roll(-40, 40), y: h.y + roll(-30, 30)} : px(roll(28, 62), roll(27, 36)); d.shell(q.x, q.y, 72, 1.35, 15); if (k % 3 === 0) d.e.emit('phaono', {x: q.x, y: 14 * T}, -1); yield* t.wait(0.75); }
    for (const f of [am, nhac, pho]) f.hide = true;
    t.bark('noc', 'Nghe đây! Trả đồ của tao thì tao cho tàu đi!'); mam.safe = false;
    let w = d.wave(['haitac', 'haitac', 'haisung', 'haitac', 'haitac'], [P.do0, P.do1, P.do2], {hi: 80, gap: 0.4, prey: thieves});
    t.also((function* () { yield* t.wait(3); t.bark('haitac', 'Đại ca! Trên này có bánh kem!'); yield* t.wait(3.2); t.bark('noc', 'Kệ cái bánh! Tìm tấm bản đồ!'); })());
    yield* t.count('Cướp đu dây sang! Giữ boong và cái bánh', w, mam);
    t.prize(); d.rest(P.giua, 'Boong Tàu');
    // The guns.
    let hits = 0; const need = 4 + Math.ceil(Math.max(0, t.many - 4) / 2);   // more hands, a tougher hull
    t.bar('TÀU CƯỚP', () => 1 - hits / need, '#ff6a4a');
    t.bark('thuytruong', 'Có hai khẩu pháo ở mạn trên! Nạp đạn, bắn trả đi!');
    const lay = guns.map(g => t.put({x: g.x, y: g.y + 44, act: 'Nạp và bắn pháo', secs: 1.3, r: 66, stay: true, main: true, live: true, run: function* (q) {
      q.off = true; q.p = 0; g.jolt = 0.4; g.load = 0; hits++; ship.hurt = 0.5; d.e.emit('phaono', {x: g.x, y: g.y - 30}, 0); d.e.emit('boom', {x: Math.min(53 * T, g.x + roll(-60, 60)), y: 17 * T}, -1, '');
      yield* t.wait(7); g.load = 1; if (hits < need) q.off = false;
    }}));
    const crew = [];
    for (let s = 0, n = 0; hits < need; s += t.dt) {
      t.goal('Bắn pháo vào tàu cướp · ' + hits + '/' + need, ...lay.filter(q => !q.off));
      if (s > n * 8 && crew.reduce((a, c) => a + d.leftOf(c), 0) < 5) { n++; crew.push(d.wave(pick([['haitac', 'haisung'], ['haitac', 'haipao', 'haitac'], ['haisung', 'haitac', 'haitac']]), [P.do0, P.do1, P.do2, P.do3], {hi: 90, prey: thieves})); if (n % 2) { const h = pick(d.standing().length ? d.standing() : d.heroes); d.shell(h.x, h.y, 72, 1.4, 15); } }
      yield;
    }
    lay.forEach(q => t.drop(q)); t.v.bars = [];
    ship.broken = 1; t.goal('Dọn sạch boong'); yield* t.clear(...crew);
    mam.safe = true; t.prize(); yield* t.wait(0.4);
    yield* t.say('thuytruong', 'Cột buồm gãy rồi, chúng hết chạy. Hạ ván, qua bên đó hỏi cho rõ.', t.many > 2 ? 'Ván treo bằng hai cái tời. {N} người chia hai bên, quay một lượt, lệch nhau là ván rớt xuống biển.' : 'Ván treo bằng hai cái tời. Mỗi người một cái, quay một lượt, lệch nhau là ván rớt xuống biển.');
    const toi = winches(d, [{x: P.van0.x + 150, y: P.van0.y + 92}, {x: P.van1.x + 150, y: P.van1.y + 92}]);
    yield* t.together('Quay hai cái tời, hạ ván', toi.at, {secs: 1.8, note: t.many > 2 ? 'Chia nhau đứng hai bên tời' : 'Mỗi người một tời', each: (w, by) => { toi.turn(w, by); ship.planks = Math.max(0.01, w.p); }});
    ship.planks = 1; d.plan.planks.forEach(k => d.unbolt(k)); d.e.emit('dap', P.van0, -1); d.e.emit('dap', P.van1, -1);
    // Whoever holds that deck can pull the planks in; the Captain of ours lays them again.
    t.also((function* () { for (;;) { ship.planks = Math.max(0, Math.min(1, ship.planks + (d.ring.on ? -1 : 1) * t.dt / 0.7)); yield; } })());
    t.goal('Chạy qua ván, lên tàu cướp', P.sang0, P.sang1); t.bark('thuytruong', 'Ván bắc xong rồi. Qua đi, tôi ở lại giữ bánh.');
    yield* t.until(() => t.heroes().some(h => h.alive && h.y < 18.4 * T));
    d.rest({x: P.sang0.x, y: P.sang0.y - 20}, 'Tàu Cá Nóc');
    w = d.wave(['haitac', 'haisung', 'haitac', 'haipao', 'haitac', 'haisung'], [P.cotco, {x: P.noc.x - 160, y: P.noc.y + 120}], {hi: 130, gap: 0.3, leader: 'nhanh'});
    yield* t.count('Dọn boong tàu cướp', w); t.prize();
    // The turn.
    const noc = t.folk('noc', P.noc.x, P.noc.y, {name: 'Thuyền Trưởng Cá Nóc', big: 1});
    bacu.x = P.sang1.x; bacu.y = P.sang1.y + 90; bacu.follow = null; bacu.to = {x: P.noc.x - 90, y: P.noc.y + 70}; bacu.pace = 130; bacu.act = 'di';
    t.goal('Đối mặt Cá Nóc', noc); yield* t.arrive(noc, 230);
    yield* t.say('noc', 'Khoan. Tao không cần vàng. Tấm bản đồ đó vẽ đường về quê tao, mẹ tao vẽ.', 'Tao nợ Phủ Bá Hộ tiền đóng tàu. Họ xiết luôn tấm bản đồ, đem ra chợ bán ba đồng.');
    yield* t.say('bacu', 'Nó nói thật đó {con|mấy đứa}. Hồi xưa nó rửa boong trên tàu của bà.', 'Bà từng làm thuyền trưởng, người ta gọi là Kim Đan. Giờ tay run, chỉ còn đan khăn được.');
    // The cake comes over the plank.
    d.unward(mam); pho.hide = false; pho.x = P.sang0.x - 40; pho.y = P.sang0.y + 40; pho.a = 0; pho.to = {x: P.noc.x - 250, y: P.noc.y + 74}; pho.pace = 300; pho.act = 'di';
    const push = {go: true}; t.also((function* () { while (push.go) { kem.x = pho.x + 74; kem.y = pho.y + 6; if (!pho.to) push.go = false; yield; } })());
    t.bark('thuytruong', 'Tránh đường! Đưa bánh lên trước!'); t.v.look = {x: P.noc.x - 90, y: P.noc.y}; yield* t.until(() => !push.go, 6); push.go = false;
    yield* t.say('toi', '“Người nhận sẽ tự tới lấy.” …C.N. là Cá Nóc.'); kem.lit = 1;
    yield* t.say('bacu', 'Mừng sinh nhật con. Bánh trễ nửa tháng, tại lần nào con cũng bắn trước khi bà kịp nói.');
    yield* t.say('noc', kem.s === 2 ? 'Cái này của tao à? Sao nó xẹp vậy?' : kem.n > 8 ? 'Cái này của tao à? …Ba cái trước đứa nào làm nát vậy?' : 'Cái này của tao à? Sao mất gần hết dâu rồi?');
    yield* t.say('thuytruong', kem.s === 2 || kem.n > 8 ? 'Lính của ông.' : 'Lính của ông ăn.'); t.v.look = null;
    const k = yield* t.ask('bacu', '{Con|Mấy đứa} tính sao với thằng Nóc?', [{t: 'Trả bản đồ cho hắn', s: 'Đổi lại: hắn trả hết đồ đã cướp'}, {t: 'Bắt hắn', s: 'Hắn sẽ phồng lên đánh tới cùng'}]);
    if (k === 0) {
      yield* t.say('noc', '{Mày|Tụi bay} đưa thật à? Trước giờ tao toàn phải giật.');
      yield* t.say('phonhi', 'Cầm được bản đồ là đòi về quê, bỏ anh em! Từ giờ tàu này của tao!');
      yield* t.seal('phonhi', 'Rút ván! Tấm bản đồ không được rời tàu này!'); d.onWipe = again;
      d.bite(noc, {dmg: 26, every: 1.3, range: 420, reach: 60, speed: 120});
      const boss = d.chief('phonhi', P.cotco.x - 60, P.cotco.y - 60, null, 1); w = d.wave(['haitac', 'haitac', 'haisung', 'haipao'], [P.cotco], {hi: 180});
      t.goal('Cá Nóc về phe mình. Hạ Phó Nhì!');
      t.also((function* () { while (!boss.gone) { yield* t.wait(roll(7, 11)); if (!boss.gone) t.bark('noc', pick(['Nghề đi biển của mày là tao dạy!', 'Đứa nào còn theo tao thì buông kiếm!', 'Tránh xa cái bánh ra!'])); } })());
      yield* t.until(() => boss.gone); t.goal('Dọn nốt đám làm phản'); yield* t.clear(w); d.unlock(); d.onWipe = null;
      yield* t.wait(0.8);
      yield* t.say('noc', 'Đồ cướp ở dưới khoang, lấy hết đi. Ăn xong cái bánh tao về nhà.');
      yield* t.say('bacu', 'Về tới thì viết thư cho bà. Chữ xấu cũng được.');
      yield* finish('Cá Nóc trả hết đồ, chỉ xin giữ tấm bản đồ và cái mâm bánh. Hắn về quê mở quán cá, tháng nào cũng gửi cho bà cụ một lá thư.', 'tra');
    } else {
      yield* t.say('noc', 'Biết ngay mà. Đứa nào nghe xong cũng gật đầu rồi rút kiếm!');
      yield* t.seal('noc', 'Rút ván lên! Bản đồ chưa trả thì không ai được về!'); d.onWipe = again;
      t.gone(noc); const m = d.chief('noc', P.noc.x, P.noc.y, null, 1); m.spare = true;
      bacu.to = {x: P.sang1.x, y: P.sang1.y}; bacu.pace = 160;
      t.goal('Hạ Cá Nóc. Dụ hắn lăn vào cột buồm cho xì hơi');
      yield* t.until(() => m.yielded || m.gone); d.unlock(); d.onWipe = null;
      const at = {x: m.p.x, y: m.p.y}; d.remove(m); const f = t.folk('noc', at.x, at.y, {name: 'Thuyền Trưởng Cá Nóc', big: 1, act: 'so'});
      bacu.to = {x: at.x - 60, y: at.y + 34}; bacu.pace = 300; yield* t.until(() => !bacu.to, 5); f.tied = 1;
      yield* t.say('bacu', 'Đứng yên. Bà đan xong cái khăn rồi, dài vừa đủ cột con.');
      yield* t.say('noc', 'Khăn này bà đan cho con à? …Con ăn miếng bánh rồi con đi.');
      yield* finish('Bà cụ cột Cá Nóc bằng cái khăn mười năm mới đan xong. Hắn ăn hết miếng bánh, khai hết, rồi xin bà mỗi tuần một cuộn len.', 'bat');
    }
    function again() { t.bark('thuytruong', 'Vớt được ' + (t.many > 1 ? 'đủ ' + t.so(t.many) + ' người' : 'bạn') + ' rồi. Ván hạ lại rồi đó, đỡ đau thì qua.'); }
    function* finish(text, way) {
      t.v.look = {x: kem.x, y: kem.y - 10}; yield* t.wait(0.5);
      yield* t.say('thuytruong', kem.n === DAU ? 'Để tôi đếm. …Mười hai. Đủ mười hai trái. Bốn chuyến rồi mới được một lần.' : kem.n ? 'Để tôi đếm. …' + kem.n + ' trái. Thiếu ' + (DAU - kem.n) + '.' + (ate ? ' Mép ' + (ate > 1 ? t.so(ate) + ' đứa' : t.many > 1 ? biters[0].name : 'bạn') + ' còn dính kem.' : '') : 'Không còn trái dâu nào. Ít ra cũng có người ăn.');
      t.earn(kem.n ? 'Bánh kem còn ' + kem.n + ' trái dâu' : 'Bánh xẹp, vẫn có người ăn hết', Math.max(1, kem.n)); t.v.look = null;
      for (const f of [am, nhac]) { f.hide = false; f.to = {x: P.giua.x + rand(300) - 150, y: P.giua.y + 40 + rand(80)}; }
      nhac.act = 'lam';
      t.put({x: P.gio.x, y: P.gio.y, act: 'Xem giỏ len', r: 66, run: function* () { yield* t.purple('Giữa mấy cuộn len có một mảnh thư tím. Mười năm bà viết cho Cá Nóc mà không lá nào được trả lời.'); }});
      t.home({x: P.giua.x + 210, y: P.giua.y + 60}, text, way);
    }
  };

  // ==== Làng Dưới · A ======================================================================================
  S.lang = function* (t, d) {
    const P = d.pt, dg = d.s.dg, open = (x, y) => d.free((x + 0.5) * T, (y + 0.5) * T);
    dg.hunt.dark = 0.3;
    // How wide the way is where a fence would stand.
    const span = (x, y, dx, dy) => { let a = 0, b = 0; while (a < 8 && open(x - dx * (a + 1), y - dy * (a + 1))) a++; while (b < 8 && open(x + dx * (b + 1), y + dy * (b + 1))) b++; return {x: (x + dx * (b - a) / 2 + 0.5) * T, y: (y + dy * (b - a) / 2 + 0.5) * T, long: (a + b + 1) * T}; };
    const west = span(31, 24, 0, 1), east = span(65, 24, 0, 1), north = span(48, 11, 1, 0);
    const gates = [{id: 'tay', name: 'Cổng Tây', at: west, out: P.ra0, wide: 34, tall: west.long, trap: P.bay0}, {id: 'dong', name: 'Cổng Đông', at: east, out: P.ra1, wide: 34, tall: east.long, trap: P.bay1}, {id: 'bac', name: 'Cổng Bắc', at: north, out: P.ra2, wide: north.long, tall: 34, trap: P.bay2}];
    const truong = t.folk('truonglang', P.truong.x, P.truong.y, {name: 'Trưởng Làng'}), ti = t.folk('beti', P.beti.x, P.beti.y, {name: 'Bé Tí'});
    const dinh = d.protect('dinh', 'Nhà Chung', P.dinh.x, P.dinh.y - 64, 620, {r: 92});
    dinh.lost = () => { if (d.setback('Nhà chung sập. Cả làng ngồi ngoài sương tới sáng.')) { dinh.hp = Math.round(dinh.max * 0.6); dinh.alive = true; t.bark('truonglang', 'Chống lại được cột cái rồi! Giữ thêm chút nữa!'); } };
    t.bar('NHÀ CHUNG', () => dinh.hp / dinh.max, '#ffcf40');
    let wood = 0, step = 1; const show = () => { t.v.wood = wood; }; show();
    const piles = ['go0', 'go1', 'go2', 'go3', 'go4', 'go5'].map(n => {
      const q = d.thing('go', P[n].x, P[n].y, {n: 2 + (t.many > 4)});
      q.spot = t.put({x: q.x, y: q.y + 14, act: 'Ôm gỗ', secs: 0.7, r: 60, main: true, stay: true, run: function* (s) { wood += q.n; q.n = 0; s.off = true; s.p = 0; show(); d.e.emit('go', q, 0, '+' + (2 + (t.many > 4)) + ' GỖ'); yield; }});
      return q;
    });
    const fences = {}, jobs = [];
    for (const g of gates) {
      const line = d.thing('rao', g.at.x, g.at.y, {long: g.at.long, side: g.wide > g.tall, up: 0});
      const spot = t.put({x: g.at.x, y: g.at.y, act: 'Dựng rào ' + g.name + ' (3 gỗ)', secs: 1, r: 84, stay: true, main: false, run: function* (s) {
        s.p = 0;
        if (wood < 3) { d.e.emit('go', s, 0, 'THIẾU GỖ'); return; }
        wood -= 3; show(); const f = fences[g.id];
        if (f?.alive) { f.hp = f.max = f.max + 140; line.up = 2; }
        else { if (f) d.unward(f); const n = fences[g.id] = d.protect('rao', 'Rào ' + g.name, g.at.x, g.at.y, 230, {wide: g.wide, tall: g.tall, r: 30, gate: g.id}); n.lost = () => { line.up = 0; t.bark('truonglang', g.name + ' vỡ rồi!'); }; line.up = 1; line.w = n; }
        d.e.emit('dap', s, 0); yield;
      }});
      const pit = t.put({x: g.trap.x, y: g.trap.y, act: 'Gài bẫy (2 gỗ)', secs: 0.8, r: 58, stay: true, main: false, run: function* (s) {
        s.p = 0; if (wood < 2) { d.e.emit('go', s, 0, 'THIẾU GỖ'); return; }
        wood -= 2; show(); d.traps.push({x: g.trap.x, y: g.trap.y, off: 0, back: 7}); s.off = true; d.e.emit('sapbay', s, -1); yield;
      }});
      jobs.push(spot, pit);
    }
    const bots = () => { if (!(t.auto || t.me.bot)) return; for (const q of piles) q.spot.main = q.n > 0; for (const g of [0, 2, 4]) jobs[g].main = wood >= 3 && !fences[gates[g / 2].id]?.alive; };
    yield* t.wait(0.4);
    yield* t.say('truonglang', 'Đêm nào thú rừng cũng chạy ngang làng. Húc đổ rào, húc đổ nhà, rồi chạy tiếp.', 'Rào này vay tiền Phủ Bá Hộ mà dựng. Đổ bốn lần, nợ bốn lần.');
    yield* t.say('beti', 'Đêm nào con cũng nghe tụi nó khóc. Con nói mà không ai tin.');
    yield* t.say('truonglang', 'Cột cái nhà chung bị húc xiêu hồi hôm. {Cậu ra cái tời|Chia nhau đứng hai bên tời}, quay cho nó thẳng lại đã.');
    const toi = winches(d, [{x: P.dinh.x - 244, y: P.dinh.y + 26}, {x: P.dinh.x + 196, y: P.dinh.y + 26}]);
    yield* t.together('Dựng thẳng cột cái Nhà Chung', toi.at, {secs: 1.6, note: t.many > 2 ? 'Chia nhau đứng hai bên tời' : 'Mỗi người một tời', each: toi.turn});
    dinh.max += 160; dinh.hp = dinh.max; d.e.emit('dap', P.dinh, -1); d.e.emit('go', {x: P.dinh.x, y: P.dinh.y - 60}, 0, 'NHÀ CHUNG CHẮC HƠN'); toi.off();
    yield* t.say('truonglang', 'Cột đứng được rồi. Giờ gom gỗ đi, trời sắp tối.', 'Mỗi cái rào ba khúc, mỗi cái bẫy hai khúc. Dựng xong thì đánh kẻng.');
    let go = false; const gong = t.put({x: P.truong.x + 60, y: P.truong.y + 6, act: 'Đánh kẻng cho đêm xuống luôn', secs: 0.8, r: 56, run: function* () { go = true; yield; }}); d.thing('keng', P.truong.x + 60, P.truong.y - 14);
    let left = 80; const sun = t.bar('TRỜI CÒN SÁNG', () => left / 80, '#ffe27a');
    while (left > 0 && !go) {
      left -= t.dt; dg.hunt.dark = 0.3 + 0.5 * (1 - left / 80); bots();
      const have = piles.filter(q => q.n > 0);
      t.goal(have.length ? 'Gom gỗ, dựng rào ở ba cổng · gỗ ' + wood : wood >= 2 ? 'Hết gỗ để gom. Dựng rào hay gài bẫy · gỗ ' + wood : 'Xong rồi thì đánh kẻng', ...(wood >= 3 ? gates.filter(g => !fences[g.id]?.alive).map(g => g.at) : have.slice(0, 2)));
      if (t.auto && !have.length && wood < 3) go = true;
      yield;
    }
    t.drop(gong); t.unbar(sun);
    const pause = on => { for (const q of [...jobs, ...piles.map(p => p.spot)]) { if (on && q.off === false) q.hold = 1; q.shut = !on; } };
    const night = function* (k, text, lists) {
      d.e.emit('dem', P.dinh, -1, text);
      const ws = lists.map(([g, list]) => { const gate = gates.find(q => q.id === g); return d.wave(list, gate.out, {hi: 150, gap: 0.8, prey: () => fences[g]?.alive ? fences[g] : dinh}); });
      while (!ws.every(w => d.done(w))) { t.goal(text + ' · còn ' + ws.reduce((n, w) => n + d.leftOf(w), 0), ...lists.map(([g]) => gates.find(q => q.id === g).at)); yield; }
      t.prize(); yield* t.wait(0.6);
    };
    const breather = function* (secs) { step++; for (const q of piles) if (rand(2)) { q.n = 2 + (t.many > 4); q.spot.off = false; } for (let s = secs; s > 0; s -= t.dt) { bots(); t.goal('Vá rào! Đợt sau tới trong ' + Math.ceil(s) + ' giây · gỗ ' + wood, ...piles.filter(q => q.n > 0).slice(0, 2)); yield; } };
    while (dg.hunt.dark < 1) { dg.hunt.dark = Math.min(1, dg.hunt.dark + t.dt * 0.25); yield; }
    d.rest(d.rooms[0], 'Sân Đình');
    t.bark('truonglang', 'Tối rồi. Nghe tiếng chân chưa? Chúng tới cổng Tây trước!');
    yield* night(1, 'Chúng tới từ phía Tây', [['tay', ['huc', 'huc', 'doi', 'huc', 'doi']]]);
    yield* breather(14);
    t.bark('truonglang', 'Lần này cả cổng Đông lẫn cổng Bắc!');
    yield* night(2, 'Hai cổng cùng lúc!', [['dong', ['huc', 'huc', 'giap', 'huc']], ['bac', ['nhen', 'nhen', 'doi', 'doi']]]);
    yield* t.say('beti', 'Có con lớn lắm đi phía sau. Tụi nhỏ không phá làng đâu, tụi nó đang chạy trốn!');
    yield* t.say('truonglang', 'Trốn cái gì thì cũng chạy qua làng này. Mở cổng ra là mất nhà.');
    const k = yield* t.ask('beti', 'Mở cổng cho tụi nó chạy qua đi! Con chắc mà!', [{t: 'Mở hai cổng', s: 'Rào Đông, rào Tây hạ xuống hết'}, {t: 'Đóng chặt, giữ làng', s: 'Cái gì tới thì đánh cái đó'}]);
    if (k === 0) {
      jobs.forEach(q => t.drop(q)); yield* t.together('Mở cổng Tây và cổng Đông cùng một lúc', t.spread([d.inside(west.x + 84, west.y, 20), d.inside(east.x - 84, east.y, 20)], {wide: 74}), {secs: 0.9, r: 62, note: 'Chia nhau: người cổng Tây, người cổng Đông'});
      for (const g of ['tay', 'dong']) { const f = fences[g]; if (f) { f.alive = false; d.unward(f); } } for (const q of d.things('rao')) if (!q.side) q.up = 0;
      dinh.safe = true; t.goal('Đứng nép vào, để chúng chạy qua'); t.bark('beti', 'Đứng nép vô đi, đừng chắn đường tụi nó!'); d.e.emit('gam', P.ra0, -1);
      for (let n = 0; n < 12; n++) { const f = beast(t, pick(['huc', 'huc', 'nhen', 'giap', 'doi']), P.ra0.x - 40, P.ra0.y + roll(-120, 120), {speed: 260, wing: true, y0: 0}); t.also((function* () { yield* t.walk(f, 25 * T, 24 * T + roll(-90, 90), 300); yield* t.walk(f, 47 * T, 30.5 * T + roll(-60, 90), 300); yield* t.walk(f, P.ra1.x, P.ra1.y + roll(-100, 100), 300); t.gone(f); })()); yield* t.wait(0.32); }
      yield* t.wait(3.4);
      yield* t.say('beti', 'Không con nào húc nhà hết!');
      yield* t.say('truonglang', 'Vậy chúng chạy trốn cái gì?');
      d.e.emit('dem', P.ra0, -1, 'CÓ LỬA TRONG RỪNG');
      const fire = Array.from({length: 7}, (_, n) => d.thing('lua', P.ra0.x - 120 + (n % 4) * 90, P.ra0.y - 150 + Math.floor(n / 4) * 260 + roll(-30, 30)));
      yield* t.say('cuop', 'Rừng này chủ tụi tao mua rồi. Đốt cho trống đất, thú chạy đâu kệ thú!');
      const w = d.wave(['cuop', 'cuop', 'cuopna', 'haipao', 'cuop', 'cuopna'], P.ra0, {hi: 150, gap: 0.5, prey: null, each: m => { if (m.kind === 'haipao') m.p.alias = {name: 'Kẻ Đốt Rừng'}; }});
      const me = beast(t, 'huc', P.ra1.x, P.ra1.y, {scale: 3, name: 'Bọ Húc Chúa', speed: 210, wing: true}); me.to = {x: 40 * T, y: 24 * T}; me.pace = 330;
      d.bite(me, {dmg: 44, every: 1.7, range: 620, reach: 74, speed: 250}); d.e.emit('gam', me, -1); t.bark('beti', 'Con lớn quay lại kìa! Con của nó còn ở trong này!');
      yield* t.count('Đuổi bọn đốt rừng', w, P.tay); t.prize();
      const w2 = d.wave(['cuop', 'cuopna', 'haipao', 'cuop', 'haipao', 'cuop', 'cuopna'], P.ra0, {hi: 150, gap: 0.45, leader: 'day', prey: null});
      yield* t.count('Đuổi bọn đốt rừng', w2, P.tay);
      for (const q of fire) d.unthing(q);
      yield* morning();
      yield* torch();
      const con = beast(t, 'huc', P.dinh.x, P.dinh.y + 20, {scale: 0.8, name: 'Bọ Húc Con', speed: 150}); con.to = {x: me.x + 70, y: me.y + 40};
      yield* t.say('beti', 'Con của nó bị phỏng chân, con giấu trong nhà mấy bữa nay. Nó quay lại để đón con.'); yield* t.say('thurung', 'Ụt ịt!');
      hang(); t.home(px(48, 31), 'Sáng ra hai mẹ con Bọ Húc còn ngủ giữa sân đình, không ai đuổi. Trưởng Làng cất kỹ cây đuốc có khắc dấu Phủ Bá Hộ.', 'mo');
    } else {
      yield* breather(12);
      yield* night(3, 'Cả ba cổng!', [['tay', ['huc', 'giap', 'huc']], ['dong', ['huc', 'nhen', 'huc']], ['bac', ['doi', 'doi', 'nhen']]]);
      d.e.emit('gam', P.ra0, -1);
      yield* t.say('truonglang', 'Nền nhà rung. Con này lớn hơn mấy con trước.', 'Nó vô tới nhà chung là sập. Ra bìa rừng chặn nó, tôi kêu người chặn đường phía sau.');
      for (const q of jobs) q.main = false;   // nobody stays behind to mend a fence
      t.goal('Ra Rìa Rừng Tây, chặn nó ở ngoài làng', P.ra0); yield* t.until(() => t.heroes().some(h => h.alive && d.within(h)));
      yield* t.seal('truonglang', 'Đẩy xe ra chặn đường! Không cho nó vô làng!'); d.onWipe = () => t.bark('truonglang', 'Kéo được mấy người về rồi. Nó chưa đi đâu, đỡ đau thì ra lại.'.replace('mấy người', t.many > 1 ? 'mấy người' : 'cậu'));
      const m = d.chief('hucchua', P.ra0.x - 420, P.ra0.y, null, 1); m.spare = true;
      t.goal('Bọ Húc Chúa! Dụ nó húc vào đá, vào bẫy');
      t.also((function* () { yield* t.wait(15); if (!m.yielded) t.bark('beti', 'Đừng đánh nó mạnh quá! Nó đang tìm cái gì đó!'); })());
      yield* t.until(() => m.yielded || m.gone); d.unlock(); d.onWipe = null;
      const at = {x: m.p.x, y: m.p.y}; d.remove(m); beast(t, 'huc', at.x, at.y, {scale: 3, name: 'Bọ Húc Chúa'});
      const con = beast(t, 'huc', P.ngoaicong.x + 40, P.ngoaicong.y + 30, {scale: 0.8, name: 'Bọ Húc Con', speed: 210}); ti.x = P.ngoaicong.x; ti.y = P.ngoaicong.y; ti.pace = 210; ti.follow = null;
      ti.to = {x: at.x + 90, y: at.y + 50}; con.to = {x: at.x + 60, y: at.y + 40}; yield* t.wait(1.6);
      yield* t.say('beti', 'Con xin lỗi. Nó tìm con này. Con thấy bị phỏng chân nên giấu trong nhà.');
      yield* t.until(() => !con.to, 9);
      yield* t.say('thurung', 'Ụt ịt!');
      yield* t.say('truonglang', 'Vậy là đêm nào nó cũng chạy ngang làng để tìm con.');
      yield* morning(); yield* torch(); hang();
      t.home(px(48, 31), 'Bọ Húc Chúa dắt con về rừng. Làng không dựng lại rào phía Tây nữa. Bé Tí bị phạt quét sân đình một tháng, không cãi câu nào.', 'dong');
    }
    // Whichever way the night went: what the beasts were running from, and who gains by it.
    function* torch() { yield* t.look('duoc', 'truonglang', k === 0 ? 'Cán đuốc này khắc dấu Phủ Bá Hộ. Họ đốt rừng, thú chạy, rào đổ, rồi họ cho làng vay tiền dựng rào.' : 'Sừng nó còn vướng khúc đuốc, cán khắc dấu Phủ Bá Hộ. Họ đốt rừng, rào đổ, rồi họ cho làng vay tiền dựng rào.'); if (t.past('phu')) yield* t.say('ban', 'Sổ nợ của phủ không còn nữa bác. Mấy cái rào này khỏi trả.'); }
    function* morning() { t.goal('Trời sáng rồi'); while (dg.hunt.dark > 0.3) { dg.hunt.dark = Math.max(0.3, dg.hunt.dark - t.dt * 0.4); yield; } d.heal(1); }
    function hang() { d.thing('giaytim', P.bac.x + 60, P.bac.y); t.put({x: P.bac.x + 60, y: P.bac.y + 20, act: 'Gỡ mảnh giấy trên cổng Bắc', r: 74, run: function* () { yield* t.purple('Đêm nào Bé Tí cũng nói “tụi nó khóc” mà không ai trả lời. Sáng ra trên cổng dính mảnh giấy tím này.'); }}); }
  };

  // ==== Phủ Bá Hộ · S =======================================================================================
  Tale.WHO.sono = {name: 'Cuốn Sổ Nợ', pic: ['x', 'giay'], color: '#ff9a7a'};
  const LEDGER = {
    lang: ['sono', '“Làng Dưới: đốt rừng, thú chạy, rào đổ, cho vay dựng rào. Làm lại.” Hai chữ “làm lại” được gạch chân.'],
    xe: ['sono', '“Khách áo xám: gom nghê canh cổng, giao Bến Đá. Cổng nào hết nghê thì sương vào.”'],
    tau: ['sono', '“Cá Nóc, nợ: tiền đóng tàu. Xiết: một tấm bản đồ đường về quê. Bán được ba đồng.”'],
    lo: ['sono', '“Thợ Lò già, nợ: một cái lò. Trả bằng: bốn sợi xích. Ghi chú: ông ta cười lúc giao hàng.”'],
    nhot: ['sono', '“Lão Nấu Mứt: một trăm hũ, giao cửa sau. Cho lính ăn mỗi bữa, để đừng đứa nào nhớ nhà.”']
  };
  S.phu = function* (t, d) {
    const P = d.pt, dg = d.s.dg, beats = d.plan.beats, locks = d.plan.locks;
    dg.hunt.dark = 1; d.stealth = true; const flags0 = dg.flags;
    const posts = [[0, 1], [1, 0], [3, 2], [4, 0], [5, 2], [6, 0], [7, 1], [9, 1], [10, 2], [11, 0]];
    for (const [n, from] of posts) d.guard(beats[n], from);
    // Everybody down: they think it is over, and go back to their rounds. A new try is a quiet one.
    d.onWipe = () => {
      if (d.over) { if (so.burn) t.bark('linh', 'Tụi tôi mở cổng cho rồi. Vào lại đi, còn mỗi ông Đội Trưởng.'); else t.bark('baho', 'Cuốn sổ còn trong tay {nó|chúng nó}! Mở cổng, lôi vào đây!'); return; }
      for (const m of [...d.mobs]) if (!m.calm) d.remove(m);
      d.later = []; d.waiting = []; for (const w of d.waves || []) w.left = 0;
      for (const [n, from] of posts) if (!d.mobs.some(m => m.round === beats[n]) && gap(beats[n][from], d.camp) > 420 && d.mobs.length < 9) d.guard(beats[n], from);
      d.alarmed = false; d.stealth = true; calls = 0; t.note('Lính tưởng xong chuyện, lại đi tuần. Lần này đi nhẹ hơn');
    };
    let calls = 0;
    d.thing('khoa', P.khoa.x, P.khoa.y); const so = d.thing('so', P.so.x, P.so.y), gold = d.thing('vang', P.vang.x, P.vang.y), pot = d.thing('lo', P.lo.x, P.lo.y, {lit: 0});
    const gate = [d.thing('cua', P.cua0.x, P.cua0.y - 50, {shut: 1}), d.thing('cua', P.cua1.x, P.cua1.y - 50, {shut: 1})];
    d.onAlarm = () => {
      d.e.emit('dem', P.doi, -1, 'BỊ PHÁT HIỆN! CẢ PHỦ THỨC'); t.bark('linh', 'Có trộm! Có trộm!'); t.note('Bị thấy rồi. Lính sẽ kéo tới tiếp, đi cho nhanh!');
      t.also((function* () { for (; calls < 1 + Math.min(2, d.party) && !d.over; calls++) { yield* t.wait(calls ? 16 : 7); if (d.over || !d.alarmed) return; const h = d.standing()[0]; if (h) d.wave(d.party > 1 ? ['linh', 'linh', 'linh'] : ['linh', 'linh'], h, {lo: 330, hi: 520, gap: 0.3}); } })());
    };
    yield* t.wait(0.4);
    yield* t.say('toi', 'Phủ Bá Hộ đây rồi. Tường cao, lính cầm đèn đi khắp sân. Có người đứng nép sau cửa, nói vọng ra.');
    yield* t.say('nho', 'Vào đi, cửa sau tôi không khoá. Cuốn sổ ở phòng sách, chìa treo trong nhà lính.', 'Đừng để ánh đèn chạm vào người. Đừng đánh thức ai.');
    if (t.many > 1) t.bark('ban', '{N} người đi hàng một, giữ khoảng cách. Đừng ai chạy.');
    t.goal('Lẻn vào Nhà Lính, lấy chìa khoá', P.khoa); t.note('Đứng trong bụi thì lính khó thấy. Đánh từ phía sau là hạ ngay, không ai nghe');
    yield* t.use({x: P.khoa.x, y: P.khoa.y + 16, act: 'Lấy chìa khoá', secs: 0.8, r: 64, run: function* () { d.unthing(d.things('khoa')[0]); d.e.emit('go', P.khoa, 0, 'CHÌA KHOÁ'); yield; }});
    d.rest(P.khoa, 'Nhà Lính');
    const unlock = (k, act, main) => ({x: P['cua' + k].x, y: P['cua' + k].y, act, secs: 1, r: 70, main, run: function* () { d.unbolt(locks[k]); gate[k].shut = 0; d.e.emit('mocua', gate[k], 0); yield; }});
    t.put({...unlock(1, 'Mở khoá Kho Vàng', false)});
    t.put({x: P.vang.x, y: P.vang.y + 30, act: 'Nhìn vào rương vàng', r: 76, run: function* () {
      const k = yield* t.ask('toi', 'Vàng của cả vùng nằm đây, trả hai ba lần cho cùng một món nợ. Bốc một túi thì chuông treo dưới rương sẽ kêu.', [{t: 'Lấy một túi', s: '+40 Đồng Cổ, cả phủ thức dậy'}, {t: 'Để yên đó', s: 'Lấy cuốn sổ thôi'}]);
      if (k === 0) { gold.took = 1; t.earn('Túi vàng của Bá Hộ', 40); d.e.emit('go', P.vang, 0, 'TÚI VÀNG'); if (d.alarmed) d.wave(['linh', 'linh', 'linh', 'linh'], P.cua1, {hi: 120}); else d.alarm(null); }
    }});
    // The study: a key and four chains, one on each pillar of the great hall.
    const cot = winches(d, [[33, 24.5], [46, 24.5], [33, 29.5], [46, 29.5]].map(([x, y]) => ({x: x * T + 20, y: y * T})), {chain: 1});
    // A lock with a meaning: the old smith (the hunt `lo`) made it so that one man alone can never open it.
    t.bark('nho', 'Phòng sách còn bốn then sắt, xích treo ở bốn cột Đại Sảnh. Cả bốn sợi cùng kéo thì then mới lên.', 6);
    yield* t.together('Kéo bốn sợi xích ở Đại Sảnh', cot.at, {secs: 1.4, note: t.many > 4 ? 'Chia nhau bốn cột. Lính đi qua rồi hãy kéo' : 'Mỗi người một cột. Lính đi qua rồi hãy kéo', each: cot.turn});
    yield* unlock(0, '', true).run(); d.e.emit('go', P.cua0, 0, 'THEN CỬA ĐÃ LÊN');
    t.bark('toi', 'Mắt xích đóng dấu xưởng rèn của Hội. Ông thợ già cố ý làm vậy: một mình ông chủ thì mở không nổi.', 5.5);
    t.goal('Lấy cuốn sổ nợ', P.so);
    yield* t.use({x: P.so.x, y: P.so.y + 26, act: 'Lấy cuốn sổ', secs: 1.4, r: 72});
    so.took = 1; d.rest({x: P.so.x, y: P.so.y + 60}, 'Phòng Sách');
    yield* t.look('sono', 'sono', '“Mận, nợ: một con mèo chạy lạc vào vườn phủ. Phạt: mười năm.”', '“Lính cổng Tây, nợ: một bữa cơm. Phạt: gác tới già.” Trang nào cũng có tên lính.');
    yield* t.look('sono', 'toi', 'Cột “Đã trả” có người ghi, rồi bị gạch hết. Sương xuống một đêm là không ai nhớ mình đã trả.');
    yield* t.say('sono', 'Trang này viết ngược: phủ trả. “Phi công chuyến 07: mỗi tháng một túi bạc, để đừng nhớ gì.”');
    if (t.past('dao')) yield* t.say('ban', 'Chuyến 07. Mình từng ngồi trên đó.');
    // The book knows what the party has been through: a line for each of the last things it saw of the red seal.
    for (const id of ['lang', 'xe', 'tau', 'lo', 'nhot'].filter((id, n) => t.past(id) || !n && !['xe', 'tau', 'lo', 'nhot'].some(o => t.past(o))).slice(0, 2)) yield* t.say(...LEDGER[id]);
    const peek = yield* t.ask('toi', 'Còn trang cuối bị dán lại.', [{t: 'Bóc trang cuối ra xem', s: 'Tốn thêm vài giây'}, {t: 'Cất sổ, đi ngay', s: ''}]);
    if (peek === 0) { yield* t.purple('Trang cuối là đơn xin về ăn cơm của một người lính. Không ai trả lời, giấy đã hoá tím.'); }
    yield* t.say('nho', 'Lính quay lại cửa sau rồi. Ra bằng cổng trước, băng qua sân.');
    t.goal('Mang sổ ra Sân Trước', P.lo);
    yield* t.arrive(P.lo, 260);
    // The yard.
    const ho = t.folk('baho', P.lo.x + 150, P.lo.y - 30, {name: 'Bá Hộ'}); d.stealth = false; d.over = true;
    const quiet = !d.alarmed && d.s.dg.flags >= flags0; for (const m of [...d.mobs]) d.remove(m); d.eyes.length = 0; d.waiting = []; d.later = []; d.waves = []; d.s.marks = [];
    const row = Array.from({length: 8}, (_, n) => t.folk('linh', P.lo.x + Math.cos(n / 8 * TAU + 0.2) * 250, P.lo.y + Math.sin(n / 8 * TAU + 0.2) * 118, {sheet: 'm', kind: 'linh', a: n / 8 * TAU + 0.2 + Math.PI, name: ''}));
    pot.lit = 1; d.e.emit('dem', P.lo, -1, 'CẢ SÂN SÁNG ĐÈN');
    yield* t.seal('baho', 'Đóng cổng! Không cho đứa nào ra khỏi sân!');
    yield* t.say('baho', 'Đứng lại! Cuốn đó là của ta. Cả vùng này nợ ta, ghi hết trong đó!');
    const k = yield* t.ask('toi', 'Lính vây kín sân. Lò than cháy ngay trước mặt. Cuốn sổ còn ở trong tay mình.', [{t: 'Ném sổ vào lò', s: 'Đốt trước mặt lính'}, {t: 'Ôm sổ xông ra cổng', s: 'Về Hội trả lại cho từng người'}]);
    if (k === 0) {
      so.burn = pot.lit = 2; d.e.emit('boom', P.lo, -1, ''); yield* t.wait(0.9);
      yield* t.say('linh', 'Tên tôi cũng ở trong đó.');
      yield* t.say('linh', 'Cháy rồi thì tôi hết nợ. Vậy tôi về nhà ăn cơm được chưa?');
      row.forEach((f, n) => { f.act = 'vui'; if (n < 3) d.bite(f, {dmg: 13, every: 1.2, range: 420, reach: 60, speed: 170}); });
      yield* t.say('baho', 'Đội Trưởng! Bắt {nó|chúng nó}! Ta trả ngươi gấp đôi!');
      const m = d.chief('truong', P.lo.x + 260, P.lo.y - 40, {name: 'Đội Trưởng Gác', title: 'Người duy nhất có lương'}, 1.25);
      t.goal('Hạ Đội Trưởng Gác. Lính cũ đứng về phe {bạn|mấy bạn}');
      yield* t.until(() => m.gone); d.unlock(); ho.act = 'so';
      yield* t.wait(0.6); yield* t.say('baho', 'Không có sổ thì làm sao ta biết ai nợ ta?'); yield* t.say('linh', 'Không ai nợ ông hết. Tụi tôi về ăn cơm đây.');
      done('Cả vùng ngủ dậy không còn nợ ai. Mười ba người lính về nhà ăn cơm. Con mèo của Cô Mận được đi lại tự do.', 'dot');
    } else {
      yield* t.say('baho', 'Bắt {nó|chúng nó} lại! Đứa nào để thoát, ta cộng thêm mười năm!');
      row.forEach(f => t.gone(f));
      let w = d.wave(['linh', 'linh', 'linh', 'linh', 'linh'], P.lo, {lo: 170, hi: 260, gap: 0.12});
      const m = d.chief('truong', P.ra.x - 190, P.ra.y - 30, {name: 'Đội Trưởng Gác', title: 'Chặn ngay cổng'}, 1.1);
      t.goal('Hạ Đội Trưởng, lấy chìa mở cổng'); yield* t.wait(8); const w2 = d.wave(['linh', 'linh', 'linh'], P.lo, {lo: 120, hi: 300}); yield* t.until(() => m.gone);
      t.goal('Dọn nốt lính canh'); yield* t.clear(w, w2); d.unlock(); ho.act = 'so';
      yield* t.say('baho', 'Trả đây! {Ngươi|Các ngươi} muốn bao nhiêu? Ta cho vay!');
      done('Cuốn sổ nằm trên bàn Cô Mận. Mỗi ngày một người tới, tự tay xé trang của mình. Người xé đầu tiên là Cô Mận.', 'mang');
    }
    function done(text, way) { if (quiet) t.earn('Không ai thấy {bạn|mấy bạn}', 25); t.home({x: P.ra.x - 60, y: P.ra.y}, text, way); }
  };

  // ==== Bên Kia Gương · Bí mật =================================================================================
  // Who had called, by the trip its purple piece came from.
  const CALLS = {nhot: 'tiếng kêu trong hũ mứt', kinh: 'cái tên gọi xuống giếng', tau: 'thư bà cụ gửi Cá Nóc', ham: 'lời hứa của người thợ săn đầu tiên', dao: 'lá “Cứu chúng tôi”', xe: 'tiếng khóc trong thùng', lang: 'câu Bé Tí nói mà không ai tin', phu: 'lá đơn xin về ăn cơm'};
  S.guong = function* (t, d) {
    const P = d.pt, mine = () => t.me.tankId; d.s.dg.hunt.dark = 0.82;
    const man = t.folk('manx', P.man.x, P.man.y, {kind: 'man', shade: true, name: 'Mận Bên Kia'});
    d.thing('hoi', P.sanh.x, P.sanh.y); d.thing('guong', P.guong.x, P.guong.y, {crack: 0});
    yield* t.wait(0.5);
    yield* t.look('thutim', 'thu', 'Ba mảnh giấy khép lại thành một tờ nhiệm vụ. Dưới cùng có một dòng nhỏ.', '“Nếu có ai đọc được, làm ơn trả lời.”');
    yield* t.say('toi', 'Đây là đâu? Bước qua cổng mà vẫn thấy đường về Hội, chỉ có điều cái gì cũng ngược.', 'Tờ giấy ký tên Mận. Vậy đi vào Hội bên này, tìm người viết hỏi cho rõ.');
    t.goal('Đi theo lối mòn ngược', P.bai);
    yield* t.arrive(P.bai, 330);
    t.bark('nho', 'Bóng đánh giống hệt người. Chiêu nào {bạn|mấy bạn} cũng biết rồi.');
    let w = d.wave(['bong', 'bong'], P.bai, {lo: 60, hi: 190, hero: ['blade', 'hunter']});
    yield* t.count('Bóng của Song Kiếm và Lao Thủ', w); t.prize(); d.rest(P.bai, 'Bãi Bóng');
    t.goal('Vào Hội ở bên kia', P.sanh); yield* t.arrive(P.sanh, 190); d.rest(P.sanh, 'Hội Bên Kia');
    yield* t.say('manx', 'Chào mừng tới Hội. Nhiệm vụ của ngày hôm nay là…', '{Bạn|Mấy bạn} nghe được tôi à?');
    yield* t.say('manx', 'Ngày nào tôi cũng đọc, đọc cho phòng trống. Bảy ngàn ngày rồi.', 'Thư gửi đi mà không ai trả lời thì rơi xuống đây, hoá tím. Lá nào tôi cũng đọc.', 'Dồn nhiều quá thì nó dâng lên bên đó, thành sương. Sương tới đâu, người ta quên tới đó.');
    // The three the party brought: who had called, and that somebody has answered since.
    { const l = [...t.pieces, 'nhot', 'tau', 'phu'].filter((id, n, a) => CALLS[id] && a.indexOf(id) === n).slice(0, 3).map(id => CALLS[id]);
      yield* t.look('thutim', 'manx', 'Ba mảnh này tôi nhớ: ' + l[0] + ', ' + l[1] + ', và ' + l[2] + '.', 'Có người trả lời rồi, nên giấy mới rời khỏi đây được. Tôi viết nhờ lên mặt sau, ở đây không có giấy khác.'); }
    const own = [...new Set([...t.party.map(p => p.tankId), 'blade', 'hunter', 'green', 'red'])].slice(0, Math.max(4, t.many));
    const jobs = [{t: 'Cấp B · Bóng gõ khiên', s: 'Hiệp Sĩ và Kỹ Sư', list: ['knight', 'engineer']}, {t: 'Cấp A · Bóng giật dây', s: 'Rối Sư, Vòng Đao', list: ['puppeteer', 'chakram']}, {t: 'Cấp S · Bóng của chính mình', s: t.So(own.length) + ' bóng, bóng nào cũng lì gấp đôi', list: own}];
    for (let n = 0; n < 2; n++) {
      const k = yield* t.ask('manx', n ? 'Còn hai việc. {Bạn|Mấy bạn} chọn thêm một việc nữa.' : 'Vậy {bạn|mấy bạn} chọn một việc đi. Trước giờ tôi đọc xong chưa có ai chọn.', jobs.map(j => ({t: j.t, s: j.s}))), [job] = jobs.splice(k, 1);
      // Your own: one for each, no more, and each as stubborn as two.
      w = d.wave(job.list.map(() => 'bong'), P.sanh, {lo: 110, hi: 260, hero: job.list, gap: 0.5, ...(job.list === own ? {exact: true, each: m => { m.p.hp = m.p.maxHp = Math.round(m.p.maxHp * 1.9); }} : {})});
      yield* t.count(job.t, w); d.heal(0.6);
      if (!n) yield* t.say('manx', 'Xong một việc. Để tôi đóng dấu. Con dấu này trước giờ chưa dùng lần nào.');
      else { d.e.emit('goi', P.sanh, -1); yield* t.say('manx', 'Tiếng chuông đó, đêm nào cũng có, từ dưới sâu vọng lên. Người ở dưới báo là còn thức.'); if (t.past('ham')) yield* t.say('ban', t.past('ham') === 'day' ? 'Là người thợ săn đầu tiên của Hội. Người đó hứa đi một ngày thôi.' : 'Vậy là dưới đáy hầm có người thật. Mình chưa xuống tới đó.'); }
    }
    d.rest(P.sanh, 'Hội Bên Kia');
    yield* t.say('manx', 'Ngoài sân có tấm gương, muốn về phải đi qua đó.', 'Bóng của {bạn|mấy bạn} đang đứng chặn. Bóng của ai thì người đó phải tự gặp.');
    const k = yield* t.ask('manx', 'Hội bên đó có đông người không?', [{t: 'Đông lắm. Đi với {tôi|tụi tôi}', s: 'Dắt cô ấy qua gương, phải che cho cô'}, {t: '{Tôi|Tụi tôi} sẽ quay lại nghe cô đọc', s: 'Cô ở lại, đọc tên cái bóng cho nó yếu đi'}]);
    if (k === 0) { yield* t.say('manx', 'Tôi muốn đi lắm. Nhưng còn mấy lá thư này, ai đọc?'); yield* t.say('toi', 'Bên đó có một cô Mận nữa. Hai người chia nhau đọc, lá nào tới cũng trả lời.'); }
    else yield* t.say('manx', 'Vậy tôi đọc tiếp. Mai {bạn|mấy bạn} tới lúc nào cũng được, tôi ở đây.');
    yield* t.say('manx', 'Cửa ra sân không có khoá. Bóng của mỗi người đứng chờ sẵn bên kia.', 'Đứng vào dấu chân, nhìn thẳng vào nó. Đủ mọi người thì cửa mở.');
    // One pair of footprints for everybody, and across the gate one shadow for each.
    const many = Math.max(4, t.many), four = t.spread([[58.4, 21.9], [59.4, 23.7], [59.4, 25.6], [58.4, 27.4]].map(([x, y]) => d.inside(x * T, y * T, 18)), {wide: 78}).sort((a, b) => a.y - b.y), wing = n => n - (many - 1) / 2, twins = four.map((q, n) => t.folk('bong' + n, 64.1 * T - Math.abs(wing(n)) * 64 / many + (many > 5 && n % 2 ? 46 : 0), (24.64 + wing(n) * 3.44 / many) * T, {sheet: 'h', kind: t.heroes()[n % t.heroes().length].tankId, shade: true, a: Math.PI, name: ''}));
    yield* t.together('Đứng đối mặt với bóng của mình', four, {secs: 1.6, look: 'da', note: 'Mỗi người một dấu chân', each: w => w.list.forEach((q, n) => { if (q.on) { twins[n].kind = q.on.tankId; twins[n].act = 'lam'; } else twins[n].act = 'dung'; })});
    d.unbolt(d.plan.locks[0]); d.e.emit('mocua', P.cong, 0); d.rest(P.cong, 'Trước Gương');
    twins.forEach((f, n) => t.also((function* () { yield* t.walk(f, P.guong.x + wing(n) * 160 / many, P.guong.y + 40, 190); t.gone(f); })()));
    let safe = null;
    if (k === 0) {
      Object.assign(man, {follow: t.lead(), near: 70, speed: 150}); safe = d.protect('man', 'Mận Bên Kia', man.x, man.y, 260, {r: 20});
      t.bar('MẬN BÊN KIA', () => safe.hp / safe.max, '#d9b8ff'); t.also((function* () { while (safe) { safe.x = man.x; safe.y = man.y; yield; } })());
      safe.lost = () => { if (d.setback('Cái bóng kéo cô ấy về lại cái bàn cũ.')) { safe.hp = safe.max; safe.alive = true; t.bark('manx', 'Tôi không sao. Đi tiếp đi.'); } };
    }
    t.goal('Ra Mặt Gương', P.san); t.bark('manx', 'Cửa mở rồi. Gương ở cuối sân, bóng đứng ngay trước gương.'); yield* t.arrive(P.san, 330);
    if (t.many > 1) yield* t.say('ban', '{N} cái bóng nhập lại làm một rồi.');
    yield* t.say('bong', '{Tôi|Tụi tôi} đi sau lưng {bạn từ lúc bạn|mấy bạn từ lúc mấy bạn} mới biết đi.', '{Bạn đi đâu tôi|Mấy bạn đi đâu tụi tôi} đi đó. Chưa ai hỏi {tôi|tụi tôi} muốn đi đâu.');
    yield* t.seal('bong', 'Gương khép lại rồi. Gặp {tôi|tụi tôi} xong mới về được.'); d.onWipe = () => t.bark('manx', 'Đứng dậy được không? Gương còn mở, {bóng của bạn|cái bóng} vẫn đứng đó chờ.');
    // It wears the face of everybody in turn (trek.js: bongchu), and fights the way that face does.
    const m = d.chief('bongchu', P.guong.x - 60, P.guong.y + 90, null, 1); m.p.hero = mine(); m.faces = t.party.map(p => p.tankId); m.spare = true;
    if (t.many > 1) t.note('Nó mang mặt ai thì đánh y như người đó');
    t.goal(k ? 'Đánh bại {bóng của bạn|cái bóng chung}. Mỗi lần Mận đọc tên nó là nó khựng lại' : 'Đánh bại {bóng của bạn|cái bóng chung}, che cho Mận');
    if (k) t.also((function* () { while (!m.yielded && !m.gone) { yield* t.wait(roll(9, 12)); if (m.yielded || m.gone) return; t.bark('manx', pick(['Nhiệm vụ của ngày hôm nay. Người nhận: Bóng.', 'Bóng, cấp S. Có người chọn bạn rồi.', 'Tôi đọc tên bạn đây. Bóng!'])); yield* t.wait(0.8); if (!m.gone) { d.crack(m, 30, true); d.e.damage(m.slot, -1, 30, {base: true}); } } })());
    yield* t.until(() => m.yielded || m.gone); d.unlock(); d.onWipe = null;
    const at = {x: m.p.x, y: m.p.y}, hero = m.p.hero || mine(); d.remove(m); d.things('guong')[0].crack = 1; const bong = t.folk('bong', at.x, at.y, {sheet: 'h', kind: hero, shade: true, name: 'Bóng Của Bạn'}); safe = null; t.v.bars = [];
    t.note(''); yield* t.wait(0.8);
    yield* t.say('bong', 'Lần đầu có người đọc tên {tôi|tụi tôi}.', '{Bạn|Mấy bạn} về đi. {Tôi|Tụi tôi} không chặn nữa.');
    if (k === 0) {
      yield* t.say('manx', 'Tôi nghe bên đó có tiếng người nói chuyện. Đi thôi.');
      t.home({x: P.san.x, y: P.san.y + 60}, 'Hội giờ có hai Cô Mận, thư tới lúc nào cũng có người đọc. Con mèo không phân biệt được hai cô, nên ngày nào cũng ăn cơm hai lần.', 'dem');
    } else {
      bong.to = {x: P.cong.x + 60, y: P.cong.y}; bong.pace = 90;
      yield* t.say('manx', 'Mai {bạn|mấy bạn} tới, tôi soạn việc sẵn. Bóng ngồi đây đi, tôi đọc tiếp.');
      t.home({x: P.san.x, y: P.san.y + 60}, '{Bạn|Mấy bạn} để lại cây đèn trên bàn. Từ hôm đó, đêm khuya trong gương của Hội có tiếng đọc nhiệm vụ, và có người trả lời.', 'o');
    }
  };

  // ==== Xuống Tận Đáy · S · the old Hầm Ngục, three floors ========================================================
  const DIARY = [
    ['Ngày 1. Ai cũng nói dưới này có vàng. Mới tầng đầu đã có xương biết đi.', 'Ngày 2. Bọn quái không đi lên. Cửa mở toang mà không con nào ra.'],
    ['Ngày 9. Con nào cũng đứng quay lưng ra cửa, mặt nhìn xuống dưới. Chúng canh cho thứ ở dưới khỏi lên.', 'Ngày 12. Tay đau, chữ xấu. Cụ Rùa, con hứa đi một ngày mà chưa về được.'],
    ['Ngày 40. Ông tướng già ở tầng đáy ngàn năm chưa ngủ. Đêm nay tôi gác thay cho ông nghỉ.', ['Ngày cuối. Thứ ở dưới không phải quái. Là những tiếng gọi không ai trả lời, dồn lại một chỗ.', 'Con không bị kẹt. Con ở lại, trả lời từng tiếng một. Cụ đừng cho ai xuống tìm con.']]
  ];
  S.ham = function* (t, d) {
    const s = d.s, stop = ['', 'Lên đây thôi. Mang về hai trang nhật ký.', 'Lên đây thôi. Mang về bốn trang nhật ký.'];
    let read = 0;
    const page = function* (at, text, extra) { d.e.emit('mocong2', at, -1, 'TRANG NHẬT KÝ'); t.goal('Nhặt trang nhật ký', at); let got = false; const q = t.put({x: at.x, y: at.y, act: 'Đọc trang nhật ký', r: 84, main: true, page: true, run: function* () { yield* t.say('nhatky', ...[text].flat()); read++; got = true; if (extra) yield* t.purple('Giữa hai trang kẹp một mảnh giấy tím: “Cụ Rùa, cụ có nghe con không?” Chưa ai trả lời.'); }}); const f = d.floor; yield* t.until(() => got || d.floor !== f || s.phase === 'end'); t.drop(q); t.goal(''); };
    yield* t.wait(0.4);
    yield* t.say('rua', 'Người thợ săn đầu tiên của Hội xuống đây, hứa đi một ngày. Thấy cuốn nhật ký của nó thì đem về cho ta.', 'Phòng nào khoá cửa là trong đó có quái, dọn xong cửa mới mở.');
    for (let floor = 1; floor <= 3; floor++) {
      yield* t.until(() => d.floor === floor && s.phase === 'play');
      if (floor === 2) t.bark('rua', 'Tầng hai ẩm lắm, nấm mọc khắp nơi. Đừng ở lâu.');
      if (floor === 3) t.bark('rua', 'Tầng đáy rồi. Từ đây đi khẽ thôi.');
      // The first page: in the first big room they clean.
      let room = null; yield* t.until(() => { if (d.fight) return false; room = d.rooms.find(r => r.n === s.dg.room && r.n > 0 && r.k === 'fight' && r.state === 'done'); return room || s.dg.stairs || d.floor !== floor; });
      if (room) yield* page((q => ({x: q.x + 30, y: q.y + 4}))(d.standing()[0] || d.heroes[0]), DIARY[floor - 1][0], false);
      yield* t.until(() => s.dg.stairs || s.phase === 'end' || d.win > 0 || d.floor !== floor);
      if (floor < 3 && s.dg.stairs) {
        const st = s.dg.stairs, at = {x: st.x + 74, y: st.y + 22}; let hold = true;
        t.also((function* () { while (hold) { st.p = 0; yield; } })());   // nobody goes down before it is decided
        yield* page(at, DIARY[floor - 1][1], floor === 2);
        yield* t.until(() => t.near(st, 170));
        const k = yield* t.ask('rua', floor === 1 ? 'Xuống nữa không con? Gió dưới đó nghe như có người gọi.' : 'Còn một tầng. Từ đây xuống thì ta không nghe con gọi được đâu.', [{t: 'Xuống tầng ' + (floor + 1), s: floor === 1 ? 'Thưởng nhiều hơn, gục thì mất phần thêm' : 'Đọc hết cuốn nhật ký'}, {t: 'Lên, mang về bấy nhiêu thôi', s: 'Nhận ' + (floor === 1 ? 'một phần ba' : 'hai phần ba') + ' thưởng'}]);
        if (k === 1) { hold = false; t.v.part = floor / 3; t.end(stop[floor] + (floor === 1 ? ' Cụ Rùa đọc xong, gấp lại rất kỹ, rồi hỏi: “Còn nữa không?”' : ' Cụ Rùa đọc tới chữ “con hứa” thì ngừng, lau kính.'), 'len'); d.finish('thang'); return; }
        hold = false; t.goal('Bước xuống cầu thang', st);
      }
    }
    if (s.phase === 'end') return;
    // Under everything: the last page, before the match closes itself.
    if (d.win > 0) d.win = 60;
    const h = d.standing()[0] || d.heroes[0];
    yield* t.wait(1.2);
    yield* page({x: h.x + 30, y: h.y + 6}, DIARY[2][1], false);
    yield* t.say('rua', 'Chiều nào ta cũng cúi xuống giếng gọi tên nó. Vậy là nó có nghe.', '{Con|Mấy đứa} đem được chữ của nó về cho ta. Cảm ơn {con|mấy đứa}.');
    if (t.past('tuong') === 'chuong') yield* t.say('rua', 'Vậy tiếng chuông ngoài cửa hầm mỗi đêm là của nó. Nó báo là còn thức.');
    t.end('Đọc trọn cuốn nhật ký. Người thợ săn đầu tiên không bị kẹt, họ ở lại gác. Từ đó tối nào Cụ Rùa cũng đặt thêm một cái chén trên bàn.', 'day');
    if (s.phase !== 'end') d.finish('thang');
  };
})();
