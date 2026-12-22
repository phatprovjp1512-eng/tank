// Hầm Ngục: the bosses, two for every floor. Each fight asks one question, and the boss's Stance
// (thanh Thế) breaks fast for those who answer it: feed it a barrel, walk it into the water, make
// it run into a wall, cut its threads, keep your hands still, or hit it many times. A broken boss
// lies open and every hero's Q is ready. Three stages, at two thirds and one third of its health.
//
// The brains are generators run by Mob (dungeon.js): `this` is the monster, `this.d` the run.
// Loaded before dungeon.js, which merges DEFS, LAYOUT and BRAINS into its own tables.
// See .claude/skills/tank-rush-boss/SKILL.md before adding a move.
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const rand = n => Math.floor(Math.random() * n);
  const roll = (lo, hi) => lo + Math.random() * (hi - lo);
  const pick = list => list[rand(list.length)];
  const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
  const ACT = {idle: 0, move: 1, wind: 2, strike: 3, stun: 4, air: 5, rise: 6};

  // Stance: 100 at the start. `hits`: share of its health whose loss alone breaks it. `down`: how
  // long it lies open. `back`: how fast the stance comes back when nobody hits it (after 3 s).
  // `par`: seconds for the medal "Nhanh Tay", for one hero and for each one more.
  const STANCE = {hits: 0.3, down: 4.2, back: 6, near: 8, par: [58, 6]};
  const STAGES = [2 / 3, 1 / 3];

  const DEFS = {
    vua: {name: 'Vua Nhớt', title: 'Kẻ Nuốt Cả Kho Lương', room: 'Kho Lương Ngập Nhớt', hp: 1450, r: 46, speed: 40, touch: 16, gold: 40, mass: 0, big: 2,
      tip: 'Khi nó há miệng hút, bắn vào họng hoặc dụ nó nuốt thùng nổ.'},
    lo: {name: 'Lão Thợ Rèn', title: 'Lò Lửa Chưa Từng Tắt', room: 'Lò Rèn Ngầm', hp: 1700, r: 42, speed: 70, touch: 16, gold: 40, mass: 0, big: 2,
      tip: 'Lão đỏ rực thì dụ lão đạp xuống vũng nước. Để lâu là lão nổ lò.'},
    cua: {name: 'Cua Pha Lê', title: 'Chúa Hang Nước', room: 'Hồ Pha Lê', hp: 1500, r: 48, speed: 64, touch: 16, gold: 50, mass: 0, big: 2, shell: 0.6,
      tip: 'Né cho nó đâm đầu vào tường. Vỡ Thế một lần là vỡ luôn mai.'},
    nhenchua: {name: 'Bà Chúa Tơ', title: 'Dệt Lưới Khắp Hang', room: 'Sảnh Tơ', hp: 1350, r: 42, speed: 96, touch: 15, gold: 50, mass: 0, big: 2,
      tip: 'Lúc bà ta treo mình trên trần, phá hết chốt tơ dưới đất để kéo rơi xuống.'},
    tuongquan: {name: 'Tướng Quân Mộ', title: 'Người Canh Giấc Ngàn Năm', room: 'Mộ Tướng Quân', hp: 1700, r: 34, speed: 92, touch: 16, gold: 80, mass: 0, big: 2,
      tip: 'Hắn thủ thế thì ngừng đánh. Né sát mũi giáo làm hắn mất Thế gấp đôi.'},
    nghe: {name: 'Nghê Đá', title: 'Con Vật Ngủ Quên Trước Cửa Mộ', room: 'Sân Nghê', hp: 1600, r: 44, speed: 84, touch: 16, gold: 80, mass: 0, big: 2,
      tip: 'Nó hóa đá thì nhát nào cũng như nhau: đánh thật nhiều nhát để đập vỡ.'},
    // Not bosses, but only they use them: the thread a spider hangs by.
    moc: {name: 'Chốt Tơ', hp: 40, r: 17, speed: 0, touch: 0, gold: 0, cost: 9, mass: 0, brain: 'moc'}
  };

  // ---- Their rooms: functions of the size in cells, like LAYOUTS in dungeon.js
  const four = (w, h, list) => list.flatMap(([x, y, a = 1, b = 1]) => [[x, y, a, b], [w - x - a, y, a, b], [x, h - y - b, a, b], [w - x - a, h - y - b, a, b]]);
  const blob = (w, h, cx, cy, rx, ry) => {
    const out = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) out.push([x, y]);
    return out;
  };
  const LAYOUT = {
    vua: (w, h) => ({block: four(w, h, [[4, 3]]), barrel: four(w, h, [[1, 1], [7, 1]])}),
    lo: (w, h) => ({pool: [...blob(w, h, 5, (h - 1) / 2, 1.7, 1.6), ...blob(w, h, w - 6, (h - 1) / 2, 1.7, 1.6)], block: four(w, h, [[3, 2]]), crate: four(w, h, [[1, 1]])}),
    cua: (w, h) => ({block: four(w, h, [[5, 3]]), pool: blob(w, h, (w - 1) / 2, (h - 1) / 2, 2.6, 1.6), crate: four(w, h, [[1, 1]])}),
    nhenchua: (w, h) => ({block: four(w, h, [[4, 2], [2, 4]]), crate: four(w, h, [[1, 1], [8, 1]])}),
    tuongquan: (w, h) => ({block: four(w, h, [[4, 2]]), crate: four(w, h, [[1, 1], [2, 1]])}),
    nghe: (w, h) => ({block: four(w, h, [[5, 2], [3, 5]]).slice(0, 6), crate: four(w, h, [[1, 1]])})
  };

  // What the bar says the first times a boss does the thing it can be beaten by.
  const HINTS = {
    mieng: 'Há miệng hút! Bắn vào họng, hoặc dụ nó nuốt thùng nổ',
    nong: 'Lão đỏ rực! Dụ lão đạp xuống vũng nước',
    tuong: 'Né cho nó đâm đầu vào tường',
    moc: 'Phá hết chốt tơ để kéo bà ta rơi xuống',
    thu: 'Hắn thủ thế: ngừng đánh, chờ hắn hạ giáo',
    da: 'Hóa đá: đánh thật nhiều nhát, nhát nào cũng như nhau',
    nesat: 'Né sát làm trùm mất Thế và Q hồi nhanh hơn'
  };
  // Medals of a boss, as bits.
  const DEEDS = [
    {id: 'ha', name: 'Đã Hạ', text: 'Hạ trùm'},
    {id: 'nhanh', name: 'Nhanh Tay', text: 'Hạ trùm trước khi hết giờ'},
    {id: 'lanh', name: 'Đứng Vững', text: 'Không ai gục trong trận trùm'},
    {id: 'bai', name: 'Đúng Bài', text: 'Ba lần dùng đúng điểm yếu của nó'},
    {id: 'kheo', name: 'Chân Khéo', text: 'Mỗi người trúng không quá ba đòn'}
  ];

  // ---- Brains ------------------------------------------------------------------------------------
  const BRAINS = {
    // Its stance is gone: it drops, open to everything, and gets up angry.
    *fallen() {
      const p = this.p, d = this.d;
      this.breaks = (this.breaks || 0) + 1;
      d.hush();
      this.dazed = this.broken = true;
      d.e.emit('vothe', p, this.slot);
      d.opened(this);
      if (this.kind === 'cua' && !this.bare) { this.bare = true; d.e.emit('vomai', p, this.slot); }
      p.mode = this.bare ? 1 : 0;
      yield* this.pose(ACT.stun, STANCE.down * (d.rule(6) ? 0.72 : 1));
      this.dazed = this.broken = false;
      this.poise = this.firm; this.sworn = true; this.heat = 0;
    },
    // Two thirds and one third: a roar that clears the air, and the room changes with it.
    *change() {
      const p = this.p, d = this.d;
      this.stage = this.due; this.angry = true; this.wild = this.stage === 3;
      d.s.dg.stage = this.stage;
      p.mode = this.bare ? 1 : 0; this.guarded = true; this.poise = this.firm;
      d.e.emit('gam', p, this.slot);
      d.hush();
      for (const h of d.heroes) if (h.alive && gap(h, p) < 200) d.push(h, Math.atan2(h.y - p.y, h.x - p.x), 110);
      yield* this.pose(ACT.stun, 0.45);
      yield* this.pose(ACT.wind, 0.75);
      const more = this[this.kind + 'Stage'];
      if (more) yield* more.call(this, this.stage);
      if (this.wild && d.rule(8) && d.floor === 3) this.call('truong', 1);
      this.guarded = false;
    },
    *moc() { for (;;) yield* this.rest(1); },

    // ---- Vua Nhớt: a jump you run from, a spray you slip through, a mouth you can feed.
    *vua() {
      const p = this.p, d = this.d;
      yield* this.intro(2.6);
      for (;;) {
        const move = this.swear('hut') || this.choose({nhay: 3, phun: 3, hut: 2.4, goi: d.mobs.length < 4 ? 1.2 : 0, xoay: this.angry ? 2.4 : 0});
        if (move === 'nhay') {
          for (let k = 0; k < (this.angry ? 4 : 3); k++) {
            const t = this.target(); if (!t) break;
            yield* this.pose(ACT.wind, k ? 0.28 : 0.5);
            const m = this.mark({k: 'circle', x: t.x, y: t.y, r: 96, d: 0.8});
            const x0 = p.x, y0 = p.y;
            this.up = true; p.act = ACT.air;
            for (let s = 0; s < 0.8; s += this.dt) {
              const q = s / 0.8;
              if (q < 0.6 && t.alive) { const to = d.inside(t.x, t.y, this.r); m.x += (to.x - m.x) * Math.min(1, this.dt * 9); m.y += (to.y - m.y) * Math.min(1, this.dt * 9); }
              p.at = q; p.x = x0 + (m.x - x0) * q; p.y = y0 + (m.y - y0) * q; this.vx = this.vy = 0;
              yield;
            }
            this.up = false; p.x = m.x; p.y = m.y;
            d.crush(p.x, p.y, 90);
            d.circle(this, p.x, p.y, 96, 24, 90);
            d.e.emit('dap', p, this.slot);
            this.ring(this.angry ? 12 : 10, 140, 11, 'nhot', {rad: 7, life: 3.2, out: 40});
            if (this.angry) d.mark({k: 'goo', x: p.x, y: p.y, r: 88, d: 7});
            yield* this.pose(ACT.strike, 0.3);
          }
          yield* this.stun(0.9);
        } else if (move === 'phun') {
          for (let k = 0; k < (this.angry ? 4 : 3); k++) {
            yield* this.pose(ACT.wind, k ? 0.38 : 0.62, () => this.face(this.toward()));
            this.fan(this.toward(), k % 2 ? 8 : 7, 1.35, 178, 11, 'nhot', {rad: 7, life: 4, out: 36});
            d.e.emit('phun', p, this.slot);
          }
          yield* this.pose(ACT.strike, 0.4);
        } else if (move === 'hut') yield* this.hut();
        else if (move === 'xoay') {
          yield* this.pose(ACT.wind, 0.8);
          p.act = ACT.strike;
          for (let s = 0, next = 0, a = Math.random() * TAU, way = this.side; s < 3; s += this.dt) {
            p.at = (s * 1.5) % 1;
            if (s >= next) { next += this.wild ? 0.1 : 0.12; a += 0.27 * way; for (let k = 0; k < 3; k++) this.shot(a + k / 3 * TAU, 152, 10, 'nhot', {rad: 6, life: 4, out: 36}); }
            if (s > 1.5 && way === this.side) way = -this.side;
            this.vx = this.vy = 0;
            yield;
          }
        } else { yield* this.pose(ACT.wind, 0.7); this.call('nhotcon', 2 + d.party); }
        yield* this.approach(150, {max: this.angry ? 0.5 : 1});
        yield* this.rest(this.wild ? 0.4 : this.angry ? 0.55 : 0.85);
      }
    },
    // The big breath: pulls heroes, crates and barrels into its mouth. A barrel goes off inside.
    *hut() {
      const p = this.p, d = this.d, far = 380, half = 0.6, pulled = new Map(), bitten = new Map();
      d.hint('mieng');
      const m = this.mark({k: 'hut', x: p.x, y: p.y, a: this.toward(), r: far, w: half, d: 3.1});
      yield* this.pose(ACT.wind, 0.85, k => { this.face(k < 0.6 ? this.toward() : p.a); m.a = p.a; });
      d.e.emit('hut', p, this.slot);
      this.mouth = true; p.mode = 1; p.act = ACT.strike;
      let ate = false;
      const inside = q => { const g = gap(q, p); return g < far && Math.abs(turn(Math.atan2(q.y - p.y, q.x - p.x) - p.a)) < half + (g < 90 ? 0.4 : 0); };
      for (let s = 0; s < 2.2 && !ate; s += this.dt) {
        p.at = (s * 1.6) % 1; this.vx = this.vy = 0;
        this.face(this.toward(), 0.5); m.a = p.a;
        for (const h of d.heroes) {
          if (!h.alive || h.air || h.skillTime > 0 || !inside(h)) continue;
          const g = gap(h, p);
          d.push(h, Math.atan2(p.y - h.y, p.x - h.x), 150 * (1 - g / 620) * this.dt);
          if (g < this.r + 26 && d.clock >= (bitten.get(h) || 0)) { bitten.set(h, d.clock + 0.9); d.strike(h, this, 22, {knock: 190, a: Math.atan2(h.y - p.y, h.x - p.x)}); }
        }
        d.plan.props.forEach((o, k) => {
          const q = {x: o.x + o.w / 2, y: o.y + o.h / 2};
          if (d.s.dg.gone[k] === '1' || !inside(q) || gap(q, p) > 330) return;
          pulled.set(k, (pulled.get(k) || 0) + this.dt);
          if (pulled.get(k) < 0.5) return;
          d.swallow(k, p);
          if (o.k === 'barrel') ate = true;
        });
        yield;
      }
      this.mouth = false; p.mode = 0; this.drop();
      if (ate) {
        yield* this.pose(ACT.wind, 0.35);
        d.e.emit('boom', p, this.slot, 'thung');
        d.crack(this, 62, true);
        d.e.damage(this.slot, -1, p.maxHp * 0.05, {base: true, pierceArmor: true});
        yield* this.stun(1.1);
      } else yield* this.rest(0.35);
    },
    *vuaStage(stage) {
      this.d.restock('barrel');
      if (stage === 3) this.call('nhotcon', 3 + this.d.party);
      yield;
    },

    // ---- Lão Thợ Rèn: pumps his furnace until he glows. Hot he is faster and leaves fire, and
    // one step into the quenching pool cracks him. Left alone, the furnace blows.
    *lo() {
      const p = this.p, d = this.d;
      yield* this.intro(2.6);
      for (;;) {
        if (this.heat < 0) yield* this.blow();
        const hot = this.heat > 0, move = this.swear('quat') || this.choose({bua: 3, nem: 2.2, lao: hot ? 3.4 : 1.4, quat: hot ? 0 : 3});
        if (move === 'bua') {
          yield* this.approach(270, {max: 2, speed: this.def.speed * (hot ? 1.3 : 1)});
          for (let k = 0; k < (this.stage || 1); k++) {
            const a = yield* this.aim(k ? 0.5 : 0.85, 470, 30, {wall: true}), l = d.reach(p, a, 470, 12);
            this.split(a, l);
            if (this.wild) for (const o of [-0.75, 0.75]) {
              const b = a + o, n = d.reach(p, b, 400, 12);
              this.mark({k: 'lane', x: p.x, y: p.y, a: b, l: n, r: 26, d: 0.5});
              d.later.push({t: 0.5, run: () => { if (!this.gone) this.split(b, n); }});
            }
            yield* this.pose(ACT.strike, 0.4);
          }
          yield* this.rest(0.5);
        } else if (move === 'nem') {
          const n = 4 + d.party + (this.angry ? 2 : 0);
          for (let k = 0; k < n; k++) {
            const h = pick(d.standing()) || p, v = d.heroes.includes(h) ? d.speedOf(h) : {x: 0, y: 0};
            const q = d.inside(h.x + v.x * 0.4 + roll(-50, 50), h.y + v.y * 0.4 + roll(-50, 50), 12), burn = this.heat > 0;
            this.face(Math.atan2(q.y - p.y, q.x - p.x));
            d.lob(this, q.x, q.y, 54, 1.0, 16, burn ? () => d.burn(q.x, q.y, 44, 2.8, this) : null, 'roi');
            yield* this.pose(k % 2 ? ACT.strike : ACT.wind, 0.2);
          }
        } else if (move === 'lao') {
          for (let k = 0; k < (this.wild ? 2 : 1); k++) {
            const a = yield* this.aim(k ? 0.55 : 0.8, 1100, this.r + 2, {wall: true});
            d.e.emit('huc', p, this.slot);
            yield* this.dash(a, 500, 1000, 24, {knock: 90, breaks: true});
            d.e.emit('dap', p, this.slot);
          }
          yield* this.stun(0.7);
        } else {
          for (let k = 0; k < 3; k++) {
            yield* this.pose(ACT.wind, 0.5);
            this.ring(8 + k * 2, 130, 10, 'lua', {rad: 6, life: 2.6, out: 34});
            yield* this.pose(ACT.strike, 0.12);
          }
          this.heat = 13; p.mode = 1;
          d.hint('nong');
        }
        yield* this.rest(this.heat > 0 ? 0.4 : 0.75);
      }
    },
    split(a, l) {   // the hammer opens the ground along a line; glowing, it stays on fire
      const p = this.p, d = this.d;
      d.lane(this, p.x, p.y, a, l, 30, 24, 60);
      d.crush(p.x + Math.cos(a) * l * 0.5, p.y + Math.sin(a) * l * 0.5, 40);
      for (let u = 66; u < l; u += 74) { const q = {x: p.x + Math.cos(a) * u, y: p.y + Math.sin(a) * u}; if (this.heat > 0) d.burn(q.x, q.y, 36, 2.6, this); d.e.emit('nutdat', q, this.slot); }
      d.e.emit('dap', {x: p.x + Math.cos(a) * 46, y: p.y + Math.sin(a) * 46}, this.slot);
    },
    *quench() {
      const p = this.p, d = this.d;
      this.heat = 0; p.mode = 0;
      d.e.emit('xiu', p, this.slot);
      d.crack(this, 62, true);
      yield* this.stun(1.4);
    },
    *blow() {
      const p = this.p, d = this.d, m = this.mark({k: 'circle', x: p.x, y: p.y, r: 215, d: 1.5});
      p.mode = 1;
      yield* this.pose(ACT.wind, 1.5, () => { m.x = p.x; m.y = p.y; });
      d.e.emit('boom', p, this.slot, 'thung');
      d.circle(this, p.x, p.y, 215, 30, 130);
      this.ring(16, 165, 11, 'lua', {rad: 6, life: 3, out: 40});
      this.heat = 0; p.mode = 0;
      yield* this.pose(ACT.stun, 0.9);
    },
    *loStage(stage) {
      this.heat = 14; this.p.mode = 1;
      this.d.hint('nong');
      if (stage === 3) this.ring(18, 150, 11, 'lua', {rad: 6, life: 3.2, out: 40});
      yield;
    },

    // ---- Cua Pha Lê: a shell that only opens when it runs into a wall. Make it miss.
    *cua() {
      const p = this.p, d = this.d;
      yield* this.intro(2.6);
      for (;;) {
        const move = this.swear('mua') || this.choose({xong: 4, kep: this.far() < 190 ? 3 : 0.4, mua: 2.2, bong: 2});
        if (move === 'xong') {
          d.hint('tuong');
          yield* this.kite(170, 420, 0.5);
          for (let k = 0, n = this.wild ? 3 : this.angry ? 2 : 1; k < n; k++) {
            const a = yield* this.aim(k ? 0.6 : 0.95, 1400, this.r + 4, {wall: true});
            d.e.emit('huc', p, this.slot);
            const wall = yield* this.dash(a, this.bare ? 690 : 620, 1300, 26, {knock: 120, breaks: true});
            d.e.emit('dap', p, this.slot);
            if (this.angry) this.ring(10, 160, 11, 'manh', {rad: 7, life: 2.6, out: 40});
            if (wall) d.crack(this, n > 1 ? 26 : 44, true);
            if (k + 1 < n) yield* this.rest(0.25);
            else if (wall) yield* this.stun(1.8);
          }
        } else if (move === 'kep') {
          yield* this.approach(130, {max: 2});
          for (let k = 0; k < (this.wild ? 3 : 2); k++) {
            const m = this.mark({k: 'cone', x: p.x, y: p.y, a: this.toward(), r: 150, w: 0.85, d: k ? 0.42 : 0.65});
            yield* this.pose(ACT.wind, k ? 0.42 : 0.65, q => { if (q < 0.6) { this.face(this.toward()); m.a = p.a; } m.x = p.x; m.y = p.y; });
            d.cone(this, p.x, p.y, p.a, 150, 0.85, 22, 90);
            d.e.emit('vung', p, this.slot);
            yield* this.pose(ACT.strike, 0.22);
          }
        } else if (move === 'mua') {
          yield* this.pose(ACT.wind, 0.6);
          d.e.emit('dap', p, this.slot);
          const n = 7 + d.party * 2 + (this.angry ? 4 : 0);
          for (let k = 0; k < n; k++) {
            const h = k % 3 ? null : pick(d.standing()), q = h ? {x: h.x + roll(-24, 24), y: h.y + roll(-24, 24)} : d.somewhere();
            const burst = this.angry && k % 2 ? () => { for (let j = 0; j < 4; j++) d.shot(this, q.x, q.y, j * Math.PI / 2, 130, 9 * this.power, 'manh', 5, 1.1); } : null;
            d.lob(this, q.x, q.y, 54, 1.0, 17, burst, 'roi');
            yield* this.wait(0.13);
          }
          yield* this.pose(ACT.strike, 0.5);
        } else {
          yield* this.pose(ACT.wind, 0.6, () => this.face(this.toward()));
          for (let k = 0; k < (this.angry ? 4 : 3); k++) {
            this.fan(this.toward() + (k % 2 ? 0.16 : 0), 6, 1.5, 108, 12, 'bong', {rad: 12, life: 5.5, out: 44});
            d.e.emit('phun', p, this.slot);
            yield* this.pose(ACT.strike, 0.42);
          }
        }
        yield* this.rest(this.angry ? 0.45 : 0.75);
      }
    },

    // ---- Bà Chúa Tơ: quick legs, slow webs. She hangs from the ceiling by threads you can cut.
    *nhenchua() {
      const p = this.p, d = this.d;
      yield* this.intro(2.6);
      for (;;) {
        const move = this.swear('treo') || this.choose({dam: 3, luoi: 2.4, vo: 3, treo: 2.2, goi: this.angry && d.mobs.length < 3 ? 1.6 : 0});
        if (move === 'dam') {
          yield* this.approach(170, {max: 2.2});
          for (let k = 0; k < (this.angry ? 6 : 4); k++) {
            const t = this.target(); if (!t) break;
            const v = d.speedOf(t);
            this.face(this.toward());
            d.lob(this, t.x + v.x * 0.25, t.y + v.y * 0.25, 46, 0.66, 15, null, 'dam');
            yield* this.pose(k % 2 ? ACT.strike : ACT.wind, 0.3);
          }
          yield* this.rest(0.5);
        } else if (move === 'luoi') {
          yield* this.pose(ACT.wind, 0.55, () => this.face(this.toward()));
          this.fan(this.toward(), this.angry ? 7 : 5, 1.2, 225, 7, 'to', {rad: 9, life: 2.6, out: 34});
          d.e.emit('phun', p, this.slot);
          for (let k = 0; k < 3 + (this.stage || 1); k++) {
            const h = k ? null : this.target(), q = h || d.somewhere();
            d.lob(this, q.x, q.y, 60, 0.95, 6, () => d.mark({k: 'luoi', x: q.x, y: q.y, r: 62, d: 9}), 'roi');
          }
          yield* this.pose(ACT.strike, 0.4);
          yield* this.kite(150, 280, 0.6);
        } else if (move === 'vo') {
          for (let k = 0; k < (this.stage || 1); k++) {
            const t = this.target(); if (!t) break;
            const v = d.speedOf(t), q = d.inside(t.x + v.x * 0.35, t.y + v.y * 0.35, this.r);
            this.mark({k: 'circle', x: q.x, y: q.y, r: 100, d: k ? 0.72 : 0.95});
            this.face(Math.atan2(q.y - p.y, q.x - p.x));
            yield* this.pose(ACT.wind, k ? 0.3 : 0.5);
            yield* this.leap(q.x, q.y, 0.42);
            d.crush(q.x, q.y, 80);
            d.circle(this, q.x, q.y, 100, 23, 80);
            d.e.emit('dap', p, this.slot);
            yield* this.pose(ACT.strike, 0.25);
          }
          yield* this.stun(0.8);
        } else if (move === 'treo') yield* this.treo();
        else { yield* this.pose(ACT.wind, 0.6); this.call('nhen', 1 + (d.party > 2)); }
        yield* this.kite(140, 260, this.angry ? 0.4 : 0.8);
      }
    },
    *treo() {
      const p = this.p, d = this.d, mid = d.middle();
      d.hint('moc');
      yield* this.pose(ACT.wind, 0.5);
      yield* this.leap(mid.x, mid.y, 0.55);
      this.up = true; p.act = ACT.air; p.at = 0.5; p.mode = 1;
      const threads = [], n = 3 + (d.party > 2), from = Math.random() * TAU;
      for (let k = 0; k < n; k++) {
        const a = from + k / n * TAU, q = d.inside(mid.x + Math.cos(a) * roll(250, 330), mid.y + Math.sin(a) * roll(170, 230), 26), t = d.spawn('moc', q.x, q.y);
        if (t) { t.p.hp = t.p.maxHp = Math.round(t.p.maxHp * (1 + 0.15 * (this.stage || 1))); threads.push(t); }
      }
      d.e.emit('cheo', p, this.slot);
      let next = 0.9, cut = false;
      for (let s = 0; s < 10; s += this.dt) {
        this.vx = this.vy = 0; p.at = 0.5; p.act = ACT.air;
        if (!threads.some(t => !t.gone)) { cut = threads.length > 0; break; }
        if (s >= next) {
          next += this.wild ? 0.42 : this.angry ? 0.52 : 0.65;
          const h = pick(d.standing());
          if (h) { const v = d.speedOf(h); d.lob(this, h.x + v.x * 0.4, h.y + v.y * 0.4, 50, 0.95, 16, null, 'roi'); }
        }
        yield;
      }
      for (const t of threads) if (!t.gone) d.remove(t);
      if (cut) {
        for (let s = 0; s < 0.3; s += this.dt) { p.at = 0.5 + s / 0.3 * 0.5; yield; }
        this.up = false; p.mode = 0; p.act = ACT.stun;
        d.e.emit('dap', p, this.slot); d.e.emit('dut', p, this.slot);
        d.crack(this, 70, true);
        yield* this.stun(1.4);
      } else {
        const m = this.mark({k: 'circle', x: p.x, y: p.y, r: 170, d: 1});
        for (let s = 0; s < 1; s += this.dt) { p.at = 0.5 + s * 0.5; yield; }
        m.t = m.d; this.up = false; p.mode = 0;
        d.circle(this, p.x, p.y, 170, 27, 120);
        d.crush(p.x, p.y, 120);
        d.e.emit('dap', p, this.slot);
        this.ring(12, 150, 9, 'to', {rad: 8, life: 2.4, out: 40});
        yield* this.pose(ACT.strike, 0.4);
      }
    },
    *nhenchuaStage(stage) {
      const d = this.d;
      for (let k = 0; k < 2 + stage; k++) { const q = d.somewhere(); d.mark({k: 'luoi', x: q.x, y: q.y, r: 66, d: 14}); }
      this.call('nhen', stage === 3 ? 2 : 1);
      yield;
    },

    // ---- Tướng Quân Mộ: a duel. Lunges you slip past, and a guard you must leave alone.
    *tuongquan() {
      const p = this.p, d = this.d;
      yield* this.intro(2.8);
      for (;;) {
        const move = this.swear('dam') || this.choose({dam: 4, thu: 3, mua: 2.4, quat: 2, xoay: this.angry ? 2.2 : 0.8});
        if (move === 'dam') {
          yield* this.approach(260, {max: 2});
          for (let k = 0; k < (this.wild ? 5 : this.angry ? 4 : 3); k++) {
            const a = yield* this.aim(k ? 0.4 : 0.62, 330, 28, {wall: true});
            d.e.emit('vung', p, this.slot);
            yield* this.dash(a, 760, 300, 23, {knock: 50, width: 8, breaks: true});
          }
          if (this.wild) d.volley(this, !!rand(2), 0, 0.95, 20);
          yield* this.stun(1.3);
        } else if (move === 'thu') yield* this.thu();
        else if (move === 'mua') {
          // Spears out of the walls: every other lane, then the ones between.
          yield* this.pose(ACT.wind, 0.55);
          const across = rand(2);
          for (let k = 0; k < (this.angry ? 4 : 2); k++) {
            d.volley(this, this.angry && k > 1 ? !across : !!across, k % 2, 0.95, 21);
            yield* this.pose(ACT.strike, this.angry ? 0.8 : 1.05);
          }
        } else if (move === 'quat') {
          for (let k = 0; k < (this.angry ? 5 : 4); k++) {
            yield* this.pose(ACT.wind, k ? 0.3 : 0.55, () => this.face(this.toward()));
            this.fan(this.toward(), k % 2 ? 6 : 5, 1.15, 205, 12, 'xuong', {rad: 7, life: 4, out: 26});
            d.e.emit('phun', p, this.slot);
          }
          yield* this.pose(ACT.strike, 0.35);
        } else {
          const mid = d.middle();
          yield* this.pose(ACT.wind, 0.3);
          yield* this.leap(mid.x, mid.y, 0.5);
          d.e.emit('dap', p, this.slot);
          yield* this.pose(ACT.wind, 0.6);
          p.act = ACT.strike;
          const arms = this.angry ? 5 : 4;
          for (let s = 0, next = 0, a = Math.random() * TAU; s < 3.6; s += this.dt) {
            const way = this.angry && s > 1.8 ? -1 : 1;
            a += way * 0.78 * this.dt; p.at = (s * 2) % 1; this.face(a);
            if (s >= next) { next += 0.15; for (let k = 0; k < arms; k++) this.shot(a + k / arms * TAU, 190, 11, 'giao', {rad: 5, life: 4, out: 30}); }
            this.vx = this.vy = 0;
            yield;
          }
          yield* this.stun(1);
        }
        yield* this.kite(150, 280, this.angry ? 0.4 : 0.8);
      }
    },
    // On guard: whoever strikes him gets the spear back. Left alone he lowers it, off balance.
    *thu() {
      const p = this.p, d = this.d;
      d.hint('thu');
      yield* this.pose(ACT.wind, 0.35, () => this.face(this.toward()));
      this.parry = true; this.provoked = null; p.mode = 1;
      d.e.emit('thu', p, this.slot);
      for (let s = 0; s < 1.9 && !this.provoked; s += this.dt) { p.act = ACT.wind; p.at = 1; this.vx = this.vy = 0; this.face(this.toward(), 3); yield; }
      this.parry = false; p.mode = 0;
      if (this.provoked) {
        this.tgt = this.provoked; this.retarget = d.clock + 2;
        for (let k = 0; k < (this.wild ? 2 : 1); k++) {
          const a = yield* this.aim(0.46, 430, 30, {wall: true});
          d.e.emit('vung', p, this.slot);
          yield* this.dash(a, 880, 400, 27, {knock: 70, width: 8, breaks: true});
        }
        yield* this.rest(0.4);
      } else {
        d.crack(this, 48, true);
        yield* this.stun(1.2);
      }
    },
    *tuongquanStage() { this.call('giao', 1 + Math.ceil(this.d.party / 2)); yield; },

    // ---- Nghê Đá: a stone guardian. It pounces, rolls, and turns back to stone to heal.
    *nghe() {
      const p = this.p, d = this.d;
      yield* this.intro(2.8);
      for (;;) {
        const move = this.swear('hoada') || this.choose({vo: 3.4, gam: 2.2, lan: 3, hoada: 2});
        if (move === 'vo') {
          for (let k = 0; k < 1 + (this.stage || 1); k++) {
            const t = this.target(); if (!t) break;
            const q = d.inside(t.x, t.y, this.r);
            this.mark({k: 'circle', x: q.x, y: q.y, r: 108, d: k ? 0.8 : 1.0});
            this.face(Math.atan2(q.y - p.y, q.x - p.x));
            yield* this.pose(ACT.wind, k ? 0.32 : 0.52);
            yield* this.leap(q.x, q.y, 0.48);
            d.crush(q.x, q.y, 96);
            d.circle(this, q.x, q.y, 108, 25, 90);
            d.e.emit('dap', p, this.slot);
            // Rocks fly out in clumps: step between them.
            const from = Math.random() * TAU;
            for (let j = 0; j < (this.angry ? 6 : 5); j++) for (const o of [-0.13, 0.13]) this.shot(from + j / (this.angry ? 6 : 5) * TAU + o, 165, 11, 'manh', {rad: 7, life: 2.8, out: 40});
            yield* this.pose(ACT.strike, 0.28);
          }
          yield* this.stun(0.7);
        } else if (move === 'gam') {
          yield* this.approach(210, {max: 1.6});
          const m = this.mark({k: 'cone', x: p.x, y: p.y, a: this.toward(), r: 270, w: 0.6, d: 0.8});
          yield* this.pose(ACT.wind, 0.8, k => { if (k < 0.6) this.face(this.toward()); m.a = p.a; });
          d.e.emit('gam', p, this.slot);
          d.cone(this, p.x, p.y, p.a, 270, 0.6, 16, 170);
          yield* this.pose(ACT.strike, 0.5);
          for (let k = 0; k < 3 + d.party + (this.angry ? 3 : 0); k++) { const h = k % 2 ? null : pick(d.standing()), q = h ? {x: h.x + roll(-30, 30), y: h.y + roll(-30, 30)} : d.somewhere(); d.lob(this, q.x, q.y, 52, 1.0, 16, null, 'roi'); yield* this.wait(0.12); }
        } else if (move === 'lan') {
          for (let k = 0; k < 2 + (this.stage || 1); k++) {
            const a = yield* this.aim(k ? 0.5 : 0.85, 1300, this.r + 2, {wall: true});
            d.e.emit('huc', p, this.slot);
            yield* this.dash(a, 640, 1200, 24, {knock: 100, breaks: true});
            d.e.emit('dap', p, this.slot);
            if (this.wild) this.ring(8, 170, 10, 'manh', {rad: 6, life: 2, out: 40});
          }
          yield* this.stun(1.2);
        } else yield* this.hoada();
        yield* this.approach(170, {max: this.angry ? 0.5 : 0.9});
        yield* this.rest(this.angry ? 0.35 : 0.6);
      }
    },
    *hoada() {
      const p = this.p, d = this.d, time = 5.6;
      d.hint('da');
      yield* this.pose(ACT.wind, 0.6);
      const all = this.stoneAll = Math.round(6 + 4.5 * (d.party - 1) + this.stage);
      this.stone = all; p.mode = 1;
      d.e.emit('hoada', p, this.slot);
      let m = null;
      for (let s = 0; s < time && this.stone > 0; s += this.dt) {
        p.act = ACT.wind; p.at = 1 - this.stone / all; this.vx = this.vy = 0;
        if (!m && s > time - 1.3) m = this.mark({k: 'circle', x: p.x, y: p.y, r: 235, d: 1.3});
        yield;
      }
      const cracked = this.stone <= 0;
      this.stone = 0; p.mode = 0;
      if (cracked) {
        this.drop();
        d.e.emit('voda', p, this.slot);
        d.crack(this, 70, true);
        yield* this.stun(1.4);
      } else {
        d.e.emit('voda', p, this.slot); d.e.emit('dap', p, this.slot);
        d.circle(this, p.x, p.y, 235, 28, 140);
        this.ring(20, 180, 11, 'manh', {rad: 7, life: 3, out: 44});
        p.hp = Math.min(p.maxHp * (this.stage === 3 ? 1 / 3 : this.stage === 2 ? 2 / 3 : 1), p.hp + p.maxHp * 0.06) | 0;
        yield* this.pose(ACT.strike, 0.5);
      }
    },
    *ngheStage(stage) { if (stage === 3) this.call('tuong', 1); yield; }
  };

  globalThis.DungeonBosses = {STANCE, STAGES, DEFS, LAYOUT, HINTS, DEEDS, BRAINS, FLOORS: [['vua', 'lo'], ['cua', 'nhenchua'], ['tuongquan', 'nghe']]};
})();
