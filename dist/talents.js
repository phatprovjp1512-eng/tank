// Hầm Ngục: what a hero can carry in a run. Talents (Tài Lẻ) for everybody, three of each hero's
// own, two relics from each boss, the meals eaten before a run and the rules of the harder levels
// (Bậc). dungeon.js owns the run and calls the hooks at the bottom; nothing here draws.
// A talent is one rule. Every rule reads the run through `d` (Dungeon) and changes only monsters,
// the hero who has it and the party's purse. See .claude/skills/tank-rush-depth/SKILL.md.
(() => {
  'use strict';
  const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const TAU = Math.PI * 2;

  // max: how many times a hero can take it. party: only with friends around. kit: only these heroes.
  // boss: a relic, offered after that boss falls. cost: opened at the workshop of the inn first.
  const TALENTS = {
    manh: {name: 'Tay To', text: 'Sát thương +25%', max: 3},
    nhanh: {name: 'Tay Nhanh', text: 'Đánh và nạp đạn nhanh hơn 20%', max: 2},
    mau: {name: 'Trâu Bò', text: '+40 máu tối đa, hồi ngay 40', max: 3},
    giap: {name: 'Áo Dày', text: '+30 giáp tối đa', max: 2},
    chay: {name: 'Giày Êm', text: 'Chạy nhanh hơn 12%', max: 2},
    chieu: {name: 'Đầu Nảy Số', text: 'Q hồi nhanh hơn 35%', max: 2},
    hut: {name: 'Đồ Tể', text: 'Hạ một quái hồi 5 máu', max: 2},
    chi: {name: 'Mắt Tinh', text: '20% cơ hội đánh đau gấp đôi', max: 2},
    no: {name: 'Thuốc Nổ', text: 'Quái bạn hạ sẽ nổ, trúng quái đứng gần', max: 1},
    gai: {name: 'Áo Gai', text: 'Bị đánh thì quái quanh bạn cũng đau', max: 1},
    doc: {name: 'Tẩm Độc', text: 'Đòn trúng làm quái mất máu thêm 3 giây', max: 1},
    nang: {name: 'Nặng Đòn', text: 'Đòn trúng đẩy lùi và làm chậm quái', max: 1},
    xu: {name: 'Tay Buôn', text: 'Quái bạn hạ rơi gấp đôi xu', max: 1},
    phi: {name: 'Phi Dao', text: 'Tự phóng dao vào quái gần nhất', max: 2},
    lai: {name: 'Lì Đòn', text: 'Gục thì tự đứng dậy, một lần mỗi tầng', max: 1},
    khien: {name: 'Khiên Gỗ', text: 'Bắt đầu đánh nhau có khiên chặn một đòn', max: 1},
    bi: {name: 'Bi Sắt', text: 'Một viên bi sắt xoay quanh người', max: 3},
    lieu: {name: 'Liều Mạng', text: 'Dưới 40% máu thì sát thương +50%', max: 1},
    ne: {name: 'Né Khéo', text: '15% cơ hội né đòn', max: 2},
    cuu: {name: 'Bạn Tốt', text: 'Cứu bạn nhanh gấp đôi, bạn dậy khỏe hơn', max: 1, party: true},

    // Opened one by one at the workshop. More ways to play, not a stronger start.
    hoi: {name: 'Đánh Hội Đồng', text: 'Quái choáng, chậm hay trúng độc: đau +40%', max: 1, cost: 20},
    dich: {name: 'Lây Độc', text: 'Quái trúng độc chết thì lây cho con gần', max: 1, cost: 20},
    gian: {name: 'Nổi Khùng', text: 'Bị đánh trúng: 4 giây sát thương +40%', max: 1, cost: 25},
    dau: {name: 'Dầu Hỏa', text: 'Mọi vụ nổ của bạn để lại lửa 3 giây', max: 1, cost: 30},
    loc: {name: 'Túi Nặng', text: 'Cứ 20 xu trong túi: sát thương +8%', max: 1, cost: 30},
    say: {name: 'Say Máu', text: 'Hạ 6 quái thì Q hồi ngay', max: 1, cost: 35},
    doi: {name: 'Đổi Máu', text: 'Q tốn 8 máu nhưng hồi nhanh gấp đôi', max: 1, cost: 35},
    gom: {name: 'Biết Tuốt', text: 'Mỗi Tài Lẻ đang có: sát thương +3%', max: 1, cost: 40},

    // Nam Súng Lục and Nữ Tiểu Liên: bouncing shots and the roll.
    lan: {name: 'Lăn Để Bom', text: 'Lăn né để lại một quả bom', max: 1, kit: ['red', 'green']},
    nay: {name: 'Bắn Bi-a', text: 'Đạn nảy tường rồi mới trúng: đau gấp đôi', max: 1, kit: ['red', 'green']},
    vien: {name: 'Viên Cuối', text: 'Viên cuối băng đạn nổ lan', max: 1, kit: ['red', 'green']},
    // Lao Thủ: spear, thrown spear, the plunge from the sky.
    chan: {name: 'Dậm Đất', text: 'Cú đâm từ trời làm choáng quái quanh đó', max: 1, kit: ['hunter']},
    san: {name: 'Kẻ Săn', text: 'Quái dưới 35% máu: đau gấp đôi', max: 1, kit: ['hunter']},
    lao: {name: 'Mưa Lao', text: 'Lao gồng đầy trúng quái gọi thêm 3 mũi rơi', max: 1, kit: ['hunter']},
    // Kỹ Sư Drone: plasma balls and the drone.
    che: {name: 'Drone Tự Chế', text: 'Drone nổ to hơn và để lại lửa', max: 1, kit: ['engineer']},
    sac: {name: 'Sạc Dự Phòng', text: 'Drone còn bay thì giáp cả đội tự hồi', max: 1, kit: ['engineer']},
    tia: {name: 'Quá Tải', text: 'Cứ 4 phát trúng thì giật điện 3 quái gần', max: 1, kit: ['engineer']},
    // Sát Thủ Song Kiếm: three cuts, the dash and the way back.
    loc3: {name: 'Gió Lốc', text: 'Nhát thứ ba chém rộng gấp đôi', max: 1, kit: ['blade']},
    bong: {name: 'Bóng Có Dao', text: 'Quay về bóng thì chém một vòng quanh đó', max: 1, kit: ['blade']},
    lanh: {name: 'Máu Lạnh', text: 'Đâm lén hồi 5 máu và bớt 1 giây Q', max: 1, kit: ['blade']},
    // Rối Sư: dagger, needle and the puppet.
    kim: {name: 'Rối Ngậm Kim', text: 'Rối chém thì phun thêm 3 kim', max: 1, kit: ['puppeteer']},
    dai: {name: 'Dây Dai', text: 'Rối đỡ đạn: đạn bay gần rối rơi xuống', max: 1, kit: ['puppeteer']},
    khoan: {name: 'Khoan Hai Lần', text: 'Mũi khoan giáng xong thì giáng thêm lần nữa', max: 1, kit: ['puppeteer']},
    // Hiệp Sĩ Khiên: two waves, the great cleave, the shield.
    nut: {name: 'Nứt Đất', text: 'Nhát thứ ba nổ thành một hàng dọc', max: 1, kit: ['knight']},
    gop: {name: 'Khiên Gom Giáp', text: 'Khiên chặn mỗi đòn hồi 6 giáp', max: 1, kit: ['knight']},
    hiep: {name: 'Che Cho Bạn', text: 'Sập khiên: cả đội gần đó có khiên gỗ', max: 1, kit: ['knight']},
    // Chiến Binh Vòng Đao: rings that fly out and back.
    them: {name: 'Đao Thứ Ba', text: 'Có thêm một vòng đao để ném', max: 1, kit: ['chakram']},
    ve: {name: 'Đường Về', text: 'Vòng đao bay về thì đau gấp đôi', max: 1, kit: ['chakram']},
    quay: {name: 'Quay Không Nghỉ', text: 'Vòng đao quanh người thêm 2 giây', max: 1, kit: ['chakram']},

    // Relics: offered once, right after the boss falls.
    vet: {name: 'Vệt Nhớt', text: 'Chạy để lại nhớt: quái giẫm vào chậm và đau', max: 1, boss: 'vua'},
    bung: {name: 'Bụng Không Đáy', text: 'Ăn tim: +8 máu tối đa, nhiều nhất 6 lần', max: 1, boss: 'vua'},
    bua: {name: 'Búa Đỏ', text: 'Cứ 4 đòn trúng thì đòn sau nổ lửa', max: 1, boss: 'lo'},
    than: {name: 'Giày Than', text: 'Dùng Q để lại một vòng lửa 3 giây', max: 1, boss: 'lo'},
    mai: {name: 'Mảnh Mai Cua', text: 'Còn giáp thì sát thương +35%', max: 1, boss: 'cua'},
    rinh: {name: 'Càng Rình', text: 'Đứng yên 1 giây: đòn kế đau gấp ba', max: 1, boss: 'cua'},
    to: {name: 'Tơ Dính', text: 'Đòn trúng trói chân quái, 4 giây một lần', max: 1, boss: 'nhenchua'},
    mat: {name: 'Tám Mắt', text: 'Né sát xong 4 giây đánh đau +60%', max: 1, boss: 'nhenchua'}
  };
  const IDS = Object.keys(TALENTS);

  // Two that do more together than apart. The card tells you when you hold the other half.
  const PAIRS = [
    ['doc', 'dich', 'Dịch Bệnh'], ['doc', 'hoi', 'Đánh Kẻ Yếu'], ['nang', 'hoi', 'Giữ Mà Đánh'], ['to', 'hoi', 'Mắc Lưới'], ['chan', 'hoi', 'Dậm Rồi Đâm'],
    ['no', 'dau', 'Cháy Lan'], ['lan', 'dau', 'Lăn Qua Lửa'], ['che', 'dau', 'Xưởng Cháy'], ['vien', 'dau', 'Đạn Lửa'],
    ['gai', 'gian', 'Đánh Đi'], ['lieu', 'gian', 'Chó Cùng'], ['lieu', 'doi', 'Đốt Máu'], ['hut', 'doi', 'Vay Rồi Trả'],
    ['xu', 'loc', 'Nhà Giàu'], ['say', 'chieu', 'Không Kịp Nguội'], ['say', 'than', 'Lửa Nối Lửa'], ['mai', 'giap', 'Mình Đồng'], ['mai', 'gop', 'Khiên Cua'], ['mai', 'sac', 'Pin Đầy'],
    ['rinh', 'nay', 'Phát Để Đời'], ['rinh', 'lao', 'Lao Tất Sát'], ['mat', 'chi', 'Nhìn Thấu'], ['nhanh', 'bua', 'Rèn Liên Tay'], ['them', 've', 'Ba Đường Về'], ['quay', 'chieu', 'Chong Chóng']
  ];
  const partners = (id, perks) => PAIRS.filter(([a, b]) => a === id && perks.includes(b) || b === id && perks.includes(a)).map(q => ({with: q[0] === id ? q[1] : q[0], name: q[2]}));

  // ---- Before the run: one meal, always with a price --------------------------------------------
  const MEALS = {
    khong: {name: 'Bụng Đói', good: 'Không được gì', bad: 'Không mất gì'},
    xoi: {name: 'Xôi Gấc', good: '+35 máu tối đa', bad: 'Chạy chậm hơn 8%', need: 'bep'},
    ot: {name: 'Ớt Chỉ Thiên', good: 'Sát thương +20%', bad: 'Máu tối đa −20%', need: 'bep'},
    tra: {name: 'Trà Đặc', good: 'Q hồi nhanh hơn 30%', bad: 'Không có giáp', need: 'bep', cost: 25},
    banh: {name: 'Bánh Mì Kẹp Xu', good: 'Bắt đầu với 25 xu', bad: 'Hàng xén bán đắt hơn 25%', need: 'bep', cost: 25},
    chao: {name: 'Cháo Loãng', good: 'Phòng sạch hồi máu gấp đôi', bad: 'Tim trên đường hồi một nửa', need: 'bep', cost: 30},
    lau: {name: 'Lẩu Thập Cẩm', good: 'Thêm một Tài Lẻ lúc đầu', bad: 'Quái khỏe hơn 12%', need: 'bep', cost: 45}
  };

  // ---- Levels (Bậc): each one adds a rule to all the ones before it -----------------------------
  const TIERS = [
    {name: 'Bậc 0', text: 'Hầm như mọi ngày'},
    {name: 'Quái Khỏe', text: 'Quái nhiều máu hơn 15% và đánh đau hơn 10%'},
    {name: 'Đầu Đàn', text: 'Phòng đánh nào cũng có một con Đầu Đàn'},
    {name: 'Trùm Thuộc Bài', text: 'Trùm dùng đòn của giai đoạn hai ngay từ đầu'},
    {name: 'Đói', text: 'Phòng sạch chỉ hồi một nửa máu'},
    {name: 'Cờ Rách', text: 'Vào hầm không có Cờ Hồi Sinh'},
    {name: 'Vững Như Đá', text: 'Trùm khó vỡ Thế hơn và đứng dậy sớm hơn'},
    {name: 'Đuốc Tàn', text: 'Hầm tối hẳn, mỗi đợt quái đông hơn 20%'},
    {name: 'Vua Trở Về', text: 'Trùm cuối gọi tinh anh ở giai đoạn ba'}
  ];

  // ---- Hooks ------------------------------------------------------------------------------------
  // How much more a blow of hero h does to monster m. `opts` comes from the engine (shot, from...).
  function factor(d, h, i, m, opts) {
    const has = id => h.perks.includes(id), me = d.hero[i], p = m.p;
    let k = 1 + 0.25 * d.count(h, 'manh');
    if (h.hp < h.maxHp * 0.4 && has('lieu')) k *= 1.5;
    if (has('hoi') && (m.dazed || p.recover > 0 || p.slowTime > 0 || p.poisonTime > 0)) k *= 1.4;
    if (has('gian') && me.rage > d.clock) k *= 1.4;
    if (has('loc')) k *= 1 + 0.08 * Math.min(6, Math.floor(d.s.dg.coins / 20));
    if (has('gom')) k *= 1 + 0.03 * h.perks.length;
    if (has('mai') && h.armor > 0) k *= 1.35;
    if (has('mat') && me.eyes > d.clock) k *= 1.6;
    if (has('san') && p.hp < p.maxHp * 0.35) k *= 2;
    if (opts.auto) return k;
    if (has('nay') && opts.shot?.bounces > 0) k *= 2;
    if (has('ve') && opts.from && opts.from.out === false) k *= 2;
    if (has('rinh') && me.still >= 1) { k *= 3; me.still = 0; me.big = true; }
    return k;
  }
  // A blow landed on m (alive or not). Never called for a talent's own damage.
  function struck(d, h, i, m, opts) {
    const has = id => h.perks.includes(id), me = d.hero[i], p = m.p;
    if (me.big) { me.big = false; d.puff('co', p, 40, i); }
    if (has('vien') && opts.shot?.last) { opts.shot.last = false; d.burst(p.x, p.y, 74, 20, i, 'lua'); }
    if (has('lao') && opts.shot?.charged) for (let k = 0; k < 3; k++) {
      const a = k / 3 * TAU + d.clock, at = {x: p.x + Math.cos(a) * 34, y: p.y + Math.sin(a) * 34};
      d.later.push({t: 0.28 + k * 0.12, run: () => d.burst(at.x, at.y, 40, 15, i, 'lao')});
    }
    if (has('tia') && (me.zap = (me.zap || 0) + 1) >= 4) {
      me.zap = 0;
      const near = d.mobs.filter(q => q !== m && !q.up && gap(q.p, p) < 170 + q.r).sort((a, b) => gap(a.p, p) - gap(b.p, p)).slice(0, 3);
      for (const q of [m, ...near]) if (!q.gone) { if (q !== m) d.link(p, q.p, i); d.hurt(q, i, 13); }
      d.puff('dien', p, 34, i);
    }
    if (has('bua') && (me.anvil = (me.anvil || 0) + 1) >= 5) { me.anvil = 0; d.burst(p.x, p.y, 78, 26, i, 'lua'); }
    if (has('to') && !m.def.big && d.clock >= (m.web || 0)) { m.web = d.clock + 4; p.recover = Math.max(p.recover || 0, 0.8); d.puff('to', p, 26, i); }
  }
  // Hero i brought monster m down.
  function killed(d, h, i, m) {
    const has = id => h.perks.includes(id), me = d.hero[i], p = m.p;
    if (has('dich') && p.poisonTime > 0) for (const q of d.mobs) if (!q.up && gap(q.p, p) < 130 + q.r) { q.p.poisonTime = 3; q.p.poisonTick = 0.5; q.p.poisonBy = i; d.puff('doc', q.p, 22, i); }
    if (has('say') && ++me.blood >= 6) { me.blood = 0; if (h.skillCd > 0) { h.skillCd = 0; d.e.emit('qday', h, i); } }
  }
  // The engine said something happened to hero i at `at` (see Engine#emit).
  const HEARD = {
    skill(d, p, i) { if (p.perks.includes('lan')) { const at = {x: p.x, y: p.y}; d.e.emit('datbom', at, i); d.later.push({t: 0.55, run: () => d.burst(at.x, at.y, 92, 34, i, 'lua')}); } },
    shoot(d, p, i) { if (p.perks.includes('vien') && p.ammo === 1) { const b = d.s.bullets[d.s.bullets.length - 1]; if (b?.owner === i) b.last = true; } },
    slam(d, p, i) { if (p.perks.includes('chan')) { d.daze(p, 130, 1.2, i); d.puff('bui', p, 120, i); } },
    droneDown(d, p, i, at) { if (p.perks.includes('che')) { d.burst(at.x, at.y, 112, 26, i, 'lua'); d.fire(at.x, at.y, 62, 3, i); } },
    spin(d, p, i) { if (p.perks.includes('loc3')) d.burst(p.x, p.y, 112, 20, i, 'chem'); },
    blinkIn(d, p, i) { if (p.perks.includes('bong')) d.burst(p.x, p.y, 96, 38, i, 'chem'); },
    backstab(d, p, i) { if (p.perks.includes('lanh')) { p.hp = Math.min(p.maxHp, p.hp + 5); p.skillCd = Math.max(0, p.skillCd - 1); } },
    puppetSlash(d, p, i, at) {
      const me = d.hero[i];
      if (!p.perks.includes('kim') || d.clock < (me.needle || 0)) return;
      me.needle = d.clock + 0.55;
      for (const o of [-0.24, 0, 0.24]) d.s.bullets.push({id: ++d.e.serial, x: at.x, y: at.y, vx: Math.cos(p.a + o) * 430, vy: Math.sin(p.a + o) * 430, owner: i, age: 0, bounces: 0, maxBounces: 0, dmg: 9, life: 0.7, knife: true, auto: true});
    },
    drillSlam(d, p, i) { if (p.perks.includes('khoan')) { const at = {x: p.x, y: p.y}; d.later.push({t: 0.45, run: () => d.burst(at.x, at.y, 100, 32, i, 'dat')}); } },
    excalibur(d, p, i) {
      if (!p.perks.includes('nut')) return;
      const a = p.a, x = p.x, y = p.y;
      for (let k = 0; k < 4; k++) d.later.push({t: 0.1 + k * 0.09, run: () => d.burst(x + Math.cos(a) * (80 + k * 66), y + Math.sin(a) * (80 + k * 66), 50, 17, i, 'dat')});
    },
    block(d, p, i) { if (p.perks.includes('gop')) p.armor = Math.min(p.maxArmor, p.armor + 6); },
    wave(d, p, i) {
      if (!p.perks.includes('hiep')) return;
      for (const h of d.heroes) if (h.alive && !h.power && gap(h, p) < 240) { h.power = 'shield'; h.powerTime = 8; }
    },
    orbit(d, p) { if (p.perks.includes('quay')) p.orbit += 2; }
  };
  // Q of any kind started.
  const Q = new Set(['skill', 'leap', 'drone', 'dash', 'puppet', 'guard', 'orbit']);
  function heard(d, type, at, i) {
    const p = d.s.players[i];
    if (!p || !p.perks?.length) return;
    if (Q.has(type) && !(type === 'dash' && !(p.dashLeft > 0))) {   // the second dash is the same Q
      if (p.perks.includes('than')) d.fire(p.x, p.y, 78, 3, i);
      if (p.perks.includes('doi') && p.hp > 9) p.hp -= 8;
    }
    // A shield blocks at the shot, not at the knight: at that moment `i` is still the knight.
    HEARD[type]?.(d, p, i, at);
  }
  // Every tick of hero i while it stands.
  function tick(d, p, i, me, dt) {
    if (!p.perks.length) return;
    const has = id => p.perks.includes(id), speed = Math.hypot(me.vx, me.vy);
    me.still = speed < 12 ? Math.min(1, (me.still || 0) + dt) : 0;
    if (has('vet') && speed > 60 && d.mobs.length && d.clock >= (me.trail || 0)) { me.trail = d.clock + 0.34; d.slick(p.x, p.y + 6, 30, 2.1, i); }
    if (has('sac') && d.s.missiles.some(m => m.drone && m.owner === i) && (me.volt = (me.volt || 0) + dt * 6) >= 1) {
      me.volt -= 1;
      for (const q of d.heroes) if (q.alive) q.armor = Math.min(q.maxArmor, q.armor + 1);
    }
    if (has('dai') && p.puppet) {
      const m = p.puppet, before = d.s.bullets.length;
      d.s.bullets = d.s.bullets.filter(b => !b.foe || Math.hypot(b.x - m.x, b.y - m.y) > 40);
      if (d.s.bullets.length < before) d.e.emit('orbitBlock', m, i);
    }
  }

  globalThis.DungeonTalents = {TALENTS, IDS, PAIRS, partners, MEALS, TIERS, factor, struck, killed, heard, tick};
})();
