// Hội Thợ Săn: the rules of a story trip. The ground, the monsters that live there
// and the comebacks are those of a hunt (hunt.js); what happens is written in tales.js and run by
// tale.js. New here: things to protect, waves at a place, guards who see, pads that throw you,
// friends who bite, and the people who are not monsters: pirates, robbers, guards, shadows.
(() => {
  'use strict';
  const T = 64, HERO = 17, TAU = Math.PI * 2, {MOBS, ACT, RULES, Mob} = Dungeon, {COLS, ROWS} = Dungeon;
  const rand = n => Math.floor(Math.random() * n), roll = (lo, hi) => lo + Math.random() * (hi - lo), pick = l => l[rand(l.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), turn = a => Math.atan2(Math.sin(a), Math.cos(a));

  // ---- Who you meet out there --------------------------------------------------------------------
  Object.assign(MOBS, {
    nhotto: {name: 'Nhớt Gộp', hp: 128, r: 28, speed: 0, touch: 13, gold: 3, cost: 3, mass: 0.25},
    haitac: {name: 'Hải Tặc', hp: 58, r: 16, speed: 104, touch: 6, gold: 1, cost: 1.3, mass: 0.8},
    haisung: {name: 'Hải Tặc Hỏa Mai', hp: 44, r: 16, speed: 76, touch: 5, gold: 2, cost: 1.4, mass: 0.9},
    haipao: {name: 'Hải Tặc Thuốc Nổ', hp: 46, r: 17, speed: 88, touch: 5, gold: 2, cost: 1.5, mass: 0.9},
    cuop: {name: 'Cướp Đường', hp: 60, r: 16, speed: 110, touch: 6, gold: 1, cost: 1.3, mass: 0.8},
    cuopna: {name: 'Cướp Bắn Ná', hp: 42, r: 15, speed: 84, touch: 5, gold: 1, cost: 1.2, mass: 1},
    phonhi: {name: 'Phó Nhì Mắt Chột', title: 'Muốn làm thuyền trưởng từ lâu', hp: 640, r: 24, speed: 104, touch: 9, gold: 16, mass: 0.05, big: 1},
    thobat: {name: 'Thợ Bắt Nhớt', hp: 62, r: 16, speed: 92, touch: 5, gold: 1, cost: 1.4, mass: 0.8},
    linh: {name: 'Lính Gác', hp: 66, r: 16, speed: 108, touch: 5, gold: 1, cost: 1.4, mass: 0.8},
    bong: {name: 'Bóng', hp: 118, r: 17, speed: 122, touch: 7, gold: 2, cost: 2.4, mass: 0.6},
    noc: {name: 'Thuyền Trưởng Cá Nóc', title: 'Bụng phồng, tính nóng', hp: 1180, r: 34, speed: 82, touch: 12, gold: 40, mass: 0, big: 2},
    hucchua: {name: 'Bọ Húc Chúa', title: 'Mẹ của cả đàn', hp: 1320, r: 46, speed: 70, touch: 14, gold: 40, mass: 0, big: 2},
    bongchu: {name: 'Bóng Của Bạn', title: 'Biết hết chiêu của bạn', hp: 980, r: 20, speed: 132, touch: 10, gold: 40, mass: 0, big: 2}
  });

  for (const k of Object.keys(MOBS)) if (!Dungeon.KINDS.includes(k)) Dungeon.KINDS.push(k);   // their numbers on the wire

  // ---- What one walks round -----------------------------------------------------------------------
  // The things a story puts on the ground (d.thing) have a picture and no weight: here is the foot of each that
  // stands, in px from its point: x, y, w, h (dungeon.js makes walls of them). What lies flat, hangs, is picked up
  // or swims is not in the list. Measured with do-vat.cjs of skill tank-rush-props.
  const STANDS = Object.assign(Dungeon.STANDS, {
    hu: [-20, -10, 40, 22], phao: [-27, -14, 54, 34], gio: [-22, -16, 44, 22], keng: [-33, -10, 66, 14], guong: [-60, -16, 120, 30],
    go: q => q.n > 0 ? [-36, -18, 72, 20] : null, cay: q => q.cut ? null : [[-46, -40, 58, 62], [-22, 18, 60, 88]],
    so: [-39, -26, 78, 32], vang: [-37, -24, 74, 34], lo: [-44, -12, 88, 26],
    lancan: [[-230, -98, 460, 10], [-230, 88, 460, 10]], gieng: [-94, -66, 122, 44], cayda: [-132, -66, 216, 46], mieu: [-102, -62, 136, 34], thuyenup: [-104, -62, 208, 40], banda: [-35, -10, 70, 34],
    bepthan: [-28, -56, 56, 34], den: [-60, -84, 122, 50], chuong: [-155, -62, 244, 42], dongrom: [-92, -66, 136, 46], traunam: [-114, -80, 158, 58],
    bantiep: [-62, -72, 122, 44], khaykhan: [-28, -24, 58, 34], vali: [-92, -30, 184, 44], tuao: [-46, -46, 92, 44], tulanh: [-25, -40, 44, 36], giogiat: [-27, -34, 54, 32], xeday: [-36, -32, 72, 34],
    kienhang: [-36, -38, 72, 40], mayghi: [-65, -50, 130, 56], micro: [-65, -50, 130, 58], cotloa: [-14, -12, 28, 18], thap: [-122, -86, 243, 66],
    xac: [-150, -62, 300, 64], trai: [-100, -46, 208, 52], thungvk: [-42, -24, 78, 28]
  });

  // ---- Brains --------------------------------------------------------------------------------------
  const {target, far, sees} = Mob.prototype;
  Object.assign(Mob.prototype, {
    // `prey`: something to break instead of somebody to fight, unless a hero is at its throat.
    ward() { return this.prey ? typeof this.prey === 'function' ? this.prey(this) : this.d.wardFor(this) : null; },
    target() {
      const w = this.ward(), h = target.call(this), p = this.p;
      if (!w || !w.alive || h && gap(h, p) < (this.def.big ? 210 : 150)) return h;
      if (!w.wide) return w;
      // Something long: go for the bit of it in front of you.
      const q = this.bit ??= {ward: true, r: 30, alive: true};
      q.x = clamp(p.x, w.x - w.wide / 2 + 20, w.x + w.wide / 2 - 20); q.y = clamp(p.y, w.y - w.tall / 2 + 20, w.y + w.tall / 2 - 20);
      if (w.wide < 60) q.x = w.x; if (w.tall < 60) q.y = w.y;
      return q;
    },
    far() { const t = this.target(); return t ? gap(this.p, t) - (t.ward ? t.r - HERO : 0) : 1e9; },
    sees() {
      const t = this.target();
      if (!t?.ward) return sees.call(this);
      return this.d.reach(this.p, Math.atan2(t.y - this.p.y, t.x - this.p.x), gap(this.p, t), 5) > gap(this.p, t) - t.r - 14;
    },
    *nhotto() {
      const p = this.p, d = this.d;
      for (;;) {
        yield* this.pose(ACT.wind, 0.45);
        const t = this.target(), a = this.way() ?? 0, g = Math.min(150, t ? this.far() : 0), q = d.inside(p.x + Math.cos(a) * g, p.y + Math.sin(a) * g, this.r);
        this.face(a);
        this.mark({k: 'circle', x: q.x, y: q.y, r: 74, d: 0.6});
        yield* this.leap(q.x, q.y, 0.6);
        d.circle(this, p.x, p.y, 74, 15, 60);
        d.e.emit('dap', p, this.slot);
        if (Math.random() < 0.4) this.ring(7, 130, 8, 'nhot', {rad: 6, life: 1.4});
        yield* this.rest(roll(0.7, 1.1));
      }
    },
    *haitac() {
      for (;;) {
        yield* this.approach(66, {max: 4});
        if (this.far() > 80 || !(yield* this.token())) continue;
        const p = this.p;
        for (let k = 0; k < 2; k++) {
          const m = this.mark({k: 'cone', x: p.x, y: p.y, a: this.toward(), r: 76, w: 0.85, d: k ? 0.3 : 0.48});
          yield* this.pose(ACT.wind, k ? 0.3 : 0.48, q => { if (q < 0.5) this.face(this.toward()); m.a = p.a; m.x = p.x; m.y = p.y; });
          this.d.cone(this, p.x, p.y, p.a, 76, 0.85, 12, 26);
          this.d.e.emit('vung', p, this.slot);
          yield* this.pose(ACT.strike, 0.16);
        }
        this.free();
        yield* this.kite(120, 200, roll(0.6, 1.1));
      }
    },
    *haisung() {
      for (;;) {
        yield* this.kite(210, 340, roll(0.9, 1.6));
        if (!this.sees()) { yield* this.approach(320, {max: 1.6}); continue; }
        if (!(yield* this.token())) continue;
        const a = yield* this.aim(0.85, 520, 6, {wall: true});
        this.shot(a, 620, 18, 'manh', {rad: 5, life: 1.1, out: 22});
        this.d.e.emit('ban', this.p, this.slot);
        yield* this.pose(ACT.strike, 0.3);
        this.free();
        yield* this.rest(0.9);   // it takes a while to load
      }
    },
    *haipao() {
      for (;;) {
        yield* this.kite(160, 260, roll(0.7, 1.3));
        const t = this.target();
        if (!t || this.far() > 380 || !(yield* this.token())) continue;
        yield* this.pose(ACT.wind, 0.45, () => this.face(this.toward()));
        const v = this.d.speedOf(t), x = t.x + v.x * 0.4, y = t.y + v.y * 0.4;
        this.d.lob(this, x, y, 70, 1.05, 18, () => this.d.e.emit('boom', {x, y}, -1, ''));
        yield* this.pose(ACT.strike, 0.25);
        this.free();
        yield* this.rest(0.8);
      }
    },
    // The net: slow to swing, wide, and you walk as in glue afterwards. From afar he throws an empty jar.
    *thobat() {
      for (;;) {
        yield* this.approach(96, {max: 3});
        const g = this.far(), p = this.p;
        if (g < 120 && (yield* this.token())) {
          const m = this.mark({k: 'cone', x: p.x, y: p.y, a: this.toward(), r: 104, w: 0.75, d: 0.6});
          yield* this.pose(ACT.wind, 0.6, q => { if (q < 0.5) this.face(this.toward()); m.a = p.a; m.x = p.x; m.y = p.y; });
          for (const h of this.d.cone(this, p.x, p.y, p.a, 104, 0.75, 9, 0) || []) h.slowTime = Math.max(h.slowTime || 0, 1.6);
          this.d.e.emit('vung', p, this.slot); yield* this.pose(ACT.strike, 0.25); this.free(); yield* this.rest(0.5);
        } else if (g < 420 && this.sees() && (yield* this.token())) {
          yield* this.pose(ACT.wind, 0.45, () => this.face(this.toward()));
          const t = this.target(); if (t) this.d.lob(this, t.x, t.y, 52, 0.85, 12);
          yield* this.pose(ACT.strike, 0.2); this.free();
        }
        yield* this.kite(110, 220, roll(0.6, 1.2));
      }
    },
    // The mate with one eye: everything the crew can do, one after another.
    *phonhi() {
      yield* this.intro(1.0);
      const p = this.p, d = this.d;
      for (;;) {
        const move = this.choose({chem: this.far() < 260 ? 3 : 1, ban: 2.4, no: 2, goi: d.mobs.length < 5 ? 1.4 : 0});
        if (move === 'chem') {
          yield* this.approach(88, {max: 2.4});
          for (let k = 0; k < 3; k++) {
            const m = this.mark({k: 'cone', x: p.x, y: p.y, a: this.toward(), r: 108, w: 0.85, d: k ? 0.32 : 0.52});
            yield* this.pose(ACT.wind, k ? 0.32 : 0.52, q => { if (q < 0.6) this.face(this.toward()); m.a = p.a; m.x = p.x; m.y = p.y; });
            d.cone(this, p.x, p.y, p.a, 108, 0.85, 15, 40); d.e.emit('vung', p, this.slot); yield* this.pose(ACT.strike, 0.14);
          }
        } else if (move === 'ban') { for (let k = 0; k < 3; k++) { const a = yield* this.aim(k ? 0.3 : 0.6, 560, 7, {wall: true}); this.shot(a, 600, 15, 'manh', {rad: 6, life: 1.2, out: 26}); d.e.emit('ban', p, this.slot); yield* this.pose(ACT.strike, 0.12); } }
        else if (move === 'no') { yield* this.pose(ACT.wind, 0.5); for (let k = 0; k < 4; k++) { const t = this.target(); if (!t) break; const at = {x: t.x + roll(-90, 90), y: t.y + roll(-70, 70)}; d.lob(this, at.x, at.y, 62, 1, 15, () => d.e.emit('boom', at, -1, '')); yield* this.wait(0.14); } yield* this.pose(ACT.strike, 0.3); }
        else { yield* this.pose(ACT.wind, 0.5); this.call('haitac', 2); }
        yield* this.rest(0.7);
      }
    },
    *cuop() {
      for (;;) {
        yield* this.approach(150, {max: 3});
        if (this.far() > 190 || !this.sees() || !(yield* this.token())) continue;
        const a = yield* this.aim(0.42, 165, 18);
        yield* this.dash(a, 470, 150, 14, {knock: 34});
        this.d.e.emit('vung', this.p, this.slot);
        this.free();
        yield* this.rest(0.35);
        yield* this.kite(130, 220, roll(0.5, 1));
      }
    },
    *cuopna() {
      for (;;) {
        yield* this.kite(190, 300, roll(0.7, 1.4));
        if (!this.sees()) { yield* this.approach(280, {max: 1.6}); continue; }
        if (!(yield* this.token())) continue;
        yield* this.pose(ACT.wind, 0.5, () => this.face(this.toward()));
        for (let k = 0; k < 3; k++) { this.shot(this.toward() + (k - 1) * 0.12, 300, 9, 'manh', {rad: 5, life: 1.5}); this.d.e.emit('ban', this.p, this.slot); yield* this.pose(ACT.strike, 0.14); }
        this.free();
      }
    },
    *linh() {
      for (;;) {
        yield* this.approach(140);
        if (!(yield* this.token())) { yield* this.kite(120, 190, 0.5); continue; }
        const p = this.p, a = yield* this.aim(0.5, 158, 18);
        this.d.lane(this, p.x, p.y, a, 158, 18, 16, 40);
        this.d.e.emit('dam', p, this.slot);
        yield* this.pose(ACT.strike, 0.26);
        this.free();
        yield* this.kite(120, 210, roll(0.5, 1));
      }
    },
    // A guard on his round: from post to post, a look about at each.
    *beat() {
      const p = this.p, d = this.d, way = this.round || [{x: p.x, y: p.y}];
      let k = this.from || 0;
      for (;;) {
        const q = way[k % way.length];
        for (let s = 0; s < 14 && gap(p, q) > 12; s += this.dt) {
          if (this.doubt > 0.12) { this.vx = this.vy = 0; p.act = ACT.idle; const h = this.heard || this.tgt; if (h) this.face(Math.atan2(h.y - p.y, h.x - p.x), 2.4); yield; continue; }
          const a = d.way(this, q); p.act = ACT.move; this.go(a, 62); this.face(a, 3.4); yield;
        }
        this.vx = this.vy = 0;
        const from = p.a;
        if (way.length > 1) for (let s = 0; s < 1.7; s += this.dt) { p.act = ACT.idle; this.face(from + Math.sin(s / 1.7 * Math.PI * 2) * 0.85, 2.6); yield; }
        else for (let s = 0; s < 4; s += this.dt) { p.act = ACT.idle; this.face(from + Math.sin(s / 4 * TAU) * 0.7, 1.6); yield; }
        k++;
      }
    },
    // A shadow fights the way its hero does, and shows it first.
    *bong() { for (;;) { yield* this.kite(this.wants(), this.wants() + 110, roll(0.6, 1.2)); if (!(yield* this.token())) continue; yield* this.trick(this.p.hero, 1); this.free(); yield* this.rest(roll(0.4, 0.8)); } },
    wants() { return {blade: 70, knight: 70, chakram: 130, puppeteer: 140}[this.p.hero] || 210; },
    *trick(id, hard) {
      const p = this.p, d = this.d;
      if (id === 'blade') for (let k = 0; k < 2 + hard; k++) { const a = yield* this.aim(k ? 0.26 : 0.42, 210, 17); yield* this.dash(a, 640, 190, 13, {knock: 10}); d.e.emit('vung', p, this.slot); }
      else if (id === 'knight') {
        yield* this.approach(100, {max: 2});
        const m = this.mark({k: 'cone', x: p.x, y: p.y, a: p.a, r: 118, w: 1, d: 0.62});
        yield* this.pose(ACT.wind, 0.62, k => { if (k < 0.6) this.face(this.toward()); m.a = p.a; m.x = p.x; m.y = p.y; });
        d.cone(this, p.x, p.y, p.a, 118, 1, 19, 90); d.e.emit('dap', p, this.slot); yield* this.pose(ACT.strike, 0.3);
      } else if (id === 'hunter') {
        const a = yield* this.aim(0.8, 620, 12, {wall: true});
        this.fan(a, hard > 1 ? 3 : 1, 0.34, 640, 20, 'giao', {rad: 7, life: 1.2}); d.e.emit('ban', p, this.slot); yield* this.pose(ACT.strike, 0.3);
      } else if (id === 'engineer') {
        yield* this.pose(ACT.wind, 0.35);
        for (let k = 0; k < 2 + hard; k++) { const t = this.target(); if (!t) break; const v = d.speedOf(t); d.lob(this, t.x + v.x * 0.3, t.y + v.y * 0.3, 62, 0.95, 16, () => d.e.emit('boom', {x: t.x, y: t.y}, -1, '')); yield* this.pose(ACT.strike, 0.32); }
      } else if (id === 'puppeteer') {
        yield* this.pose(ACT.wind, 0.45, () => this.face(this.toward()));
        for (let k = 0; k < 1 + hard; k++) { this.fan(this.toward(), 5, 0.9, 270, 10, 'manh', {rad: 5, life: 1.6}); d.e.emit('ban', p, this.slot); yield* this.pose(ACT.strike, 0.3); }
      } else if (id === 'chakram') {
        yield* this.pose(ACT.wind, 0.5, () => this.face(this.toward()));
        this.ring(8 + 4 * (hard - 1), 210, 10, 'xuong', {rad: 8, life: 1.7}, this.toward()); yield* this.pose(ACT.strike, 0.3);
      } else {
        const a = yield* this.aim(0.5, 420, 7, {wall: true});
        for (let k = 0; k < 4 + hard; k++) { this.shot(a + roll(-0.1, 0.1), 430, 9, 'ten', {rad: 4, life: 1.3, out: 24}); d.e.emit('ban', p, this.slot); yield* this.pose(ACT.strike, 0.09); }
      }
    },
    // Your own shadow: it goes through the tricks of everybody you met, yours most of all. A party has one
    // between them (faces: a hero for each): it wears the next one's face every time, and fights like that one.
    *bongchu() {
      const p = this.p, d = this.d, faces = this.faces?.length ? this.faces : [p.hero]; let mine = p.hero, turn = 0;
      yield* this.intro(1.6);
      for (;;) {
        const move = this.swear('minh') || this.choose({minh: 5, muon: 3, soi: 2.2, goi: this.stage > 1 && d.mobs.length < 3 ? 2 : 0});
        if (move === 'minh') { const next = faces[turn++ % faces.length]; if (next !== mine) { mine = p.hero = next; d.e.emit('goi', p, this.slot); yield* this.pose(ACT.wind, 0.4); } yield* this.kite(this.wants(), this.wants() + 90, 0.5); yield* this.trick(mine, 1 + (this.stage > 1 ? 1 : 0)); }
        else if (move === 'muon') { p.hero = pick(['blade', 'hunter', 'engineer', 'chakram', 'knight', 'red', 'puppeteer'].filter(id => !faces.includes(id)).concat(faces.length > 1 ? faces.filter(id => id !== mine) : [])) || mine; d.e.emit('goi', p, this.slot); yield* this.pose(ACT.wind, 0.5); yield* this.trick(p.hero, 2); p.hero = mine; }
        else if (move === 'soi') {
          // It stands where you will be: your own steps, mirrored across the middle.
          const c = d.pt.san || p;
          for (let k = 0; k < 3; k++) { const t = this.target(); if (!t) break; const q = d.inside(2 * c.x - t.x, 2 * c.y - t.y, this.r); this.mark({k: 'circle', x: q.x, y: q.y, r: 66, d: 0.6}); yield* this.leap(q.x, q.y, 0.6); d.circle(this, p.x, p.y, 66, 16, 50); this.ring(10, 180, 9, 'bong', {rad: 9, life: 1.9}); yield* this.rest(0.35); }
        } else { yield* this.pose(ACT.wind, 0.6); const m = d.spawn('bong', p.x + 60, p.y + 20); if (m) { m.p.hero = pick(['green', 'red', 'puppeteer', 'hunter']); m.hot = true; } d.e.emit('goi', p, this.slot); }
        yield* this.rest(this.angry ? 0.4 : 0.7);
      }
    },
    // The puffer: he swells when he is angry. Swollen he bounces and cannot be cut; run him into a mast and the air goes out.
    *noc() {
      const p = this.p, d = this.d;
      yield* this.intro(1.8);
      for (;;) {
        const move = this.swear('phong') || this.choose({phong: 3, chem: this.far() < 220 ? 3.4 : 1.2, sung: 2.6, phao: 2, goi: this.stage > 1 && d.mobs.length < 4 ? 1.4 : 0});
        if (move === 'phong') {
          d.shout?.('noc', pick(['Dẹp ra!', 'Tao lăn tới đây!', 'Xuống khỏi tàu của tao!']));
          yield* this.pose(ACT.wind, 0.8); p.mode = 1; this.guarded = true;
          for (let k = 0, n = 2 + this.stage; k < n; k++) {
            const a = yield* this.aim(k ? 0.4 : 0.6, 900, this.r + 6, {wall: true});
            d.e.emit('huc', p, this.slot);
            const wall = yield* this.dash(a, 540, 900, 20, {knock: 90, breaks: true});
            if (wall) { d.e.emit('dap', p, this.slot); this.ring(6 + this.stage * 2, 170, 9, 'xuong', {rad: 6, life: 1.6}); if (k === n - 1) { p.mode = 0; this.guarded = false; d.crack(this, 38, true); yield* this.stun(2); } }
          }
          p.mode = 0; this.guarded = false;
        } else if (move === 'chem') {
          yield* this.approach(120, {max: 2});
          for (let k = 0; k < 2 + (this.stage > 1); k++) {
            const m = this.mark({k: 'cone', x: p.x, y: p.y, a: this.toward(), r: 136, w: 0.9, d: k ? 0.4 : 0.6});
            yield* this.pose(ACT.wind, k ? 0.4 : 0.6, q => { if (q < 0.6) this.face(this.toward()); m.a = p.a; m.x = p.x; m.y = p.y; });
            d.cone(this, p.x, p.y, p.a, 136, 0.9, 20, 70); d.e.emit('vung', p, this.slot); yield* this.pose(ACT.strike, 0.2);
          }
        } else if (move === 'sung') {
          for (let k = 0; k < 2 + this.stage; k++) { const a = yield* this.aim(k ? 0.34 : 0.6, 560, 8, {wall: true}); this.fan(a, 3, 0.36, 420, 11, 'manh', {rad: 6, life: 1.4}); d.e.emit('ban', p, this.slot); }
          yield* this.pose(ACT.strike, 0.3);
        } else if (move === 'phao') {
          yield* this.pose(ACT.wind, 0.5); d.e.emit('goi', p, this.slot);
          for (let k = 0; k < 5 + this.stage * 2; k++) { const h = k % 2 ? null : pick(d.standing()), q = h ? {x: h.x + roll(-30, 30), y: h.y + roll(-30, 30)} : d.somewhere(); d.lob(this, q.x, q.y, 66, 1.1, 18, () => d.e.emit('boom', q, -1, '')); yield* this.wait(0.16); }
          yield* this.pose(ACT.strike, 0.4);
        } else { yield* this.pose(ACT.wind, 0.6); this.call('haitac', 2); }
        yield* this.rest(this.angry ? 0.5 : 0.8);
      }
    },
    // A mother twice the size of a cart. She runs; walls, traps and fences stop her.
    *hucchua() {
      const p = this.p, d = this.d;
      yield* this.intro(1.8);
      for (;;) {
        const move = this.swear('dam') || this.choose({huc: 4, dam: 2.6, hat: this.far() < 190 ? 3 : 0.4});
        if (move === 'huc') {
          for (let k = 0, n = 1 + this.stage; k < n; k++) {
            const a = yield* this.aim(k ? 0.6 : 0.95, 1100, this.r + 4, {wall: true});
            d.e.emit('huc', p, this.slot);
            const wall = yield* this.dash(a, 600, 1000, 24, {knock: 120, breaks: true});
            d.e.emit('dap', p, this.slot);
            if (wall) { d.crack(this, 34, true); this.ring(9, 160, 9, 'manh', {rad: 7, life: 1.8, out: 46}); if (k === n - 1) yield* this.stun(1.9); }
          }
        } else if (move === 'dam') {
          for (let k = 0; k < 3; k++) { const m = this.mark({k: 'circle', x: p.x, y: p.y, r: 120 + k * 34, d: 0.7}); yield* this.pose(ACT.wind, 0.7, () => { m.x = p.x; m.y = p.y; }); d.circle(this, p.x, p.y, 120 + k * 34, 18, 90); d.e.emit('dap', p, this.slot); yield* this.pose(ACT.strike, 0.18); }
        } else {
          const m = this.mark({k: 'cone', x: p.x, y: p.y, a: this.toward(), r: 170, w: 0.95, d: 0.7});
          yield* this.pose(ACT.wind, 0.7, q => { if (q < 0.6) this.face(this.toward()); m.a = p.a; m.x = p.x; m.y = p.y; });
          d.cone(this, p.x, p.y, p.a, 170, 0.95, 22, 160); d.e.emit('dap', p, this.slot); yield* this.pose(ACT.strike, 0.3);
        }
        yield* this.rest(this.angry ? 0.5 : 0.85);
      }
    }
  });

  // From a point to the edge of a thing to protect: 0 inside it.
  const edge = (w, x, y) => w.wide ? Math.hypot(Math.max(0, Math.abs(x - w.x) - w.wide / 2), Math.max(0, Math.abs(y - w.y) - w.tall / 2)) : Math.max(0, Math.hypot(w.x - x, w.y - y) - w.r);

  // ---- The trip --------------------------------------------------------------------------------------
  class Trek extends Hunt {
    constructor(engine) { super(engine); this.hunting = false; this.story = true; }
    draw() { return Land.make(this.quest.land); }
    begin(plan) {
      const s = this.s;
      this.blocked = null; this.ring = null; this.noise = this.heroes.map(() => 0);
      Object.assign(this, {packs: [], traps: [], tracks: [], spots: [], wards: [], pads: [], eyes: [], bites: [], boss: null, stealth: false, alarmed: false, seenAt: 0});
      Dungeon.prototype.begin.call(this, plan);
      const dg = s.dg;
      this.fight = {n: -1, k: 'land', x0: 0, y0: 0, x1: COLS - 1, y1: ROWS - 1, doors: []};
      this.tokens = 2 + this.party;
      for (const r of this.rooms) { r.x = (r.x + 0.5) * T; r.y = (r.y + 0.5) * T; }
      this.camp = this.rooms.find(r => r.k === 'start');
      this.pt = plan.at;
      this.ghost = {slot: -1, power: 1, r: 20, gone: false, leader: '', def: {}, p: {x: 0, y: 0}};   // whoever fires from off the board
      dg.hunt = {quest: this.quest.id, boss: '', trek: true, clue: 0, known: false, met: false, dark: 0, task: '', where: '', place: '', x: 0, y: 0, tracks: this.tracks, traps: this.traps, spots: this.spots, camp: null, lair: null, sneaks: 0, returns: dg.flags, ring: null};
      dg.trek = {things: [], wards: this.wards, pads: this.pads, eyes: this.eyes, ships: [], rest: {x: this.camp.x, y: this.camp.y}};
      dg.shut = '1'.repeat(plan.doors.length);
      if (plan.ring && !plan.ring.told) this.bolt(plan.ring.doors, false);   // the arena stands open until its fight; every other door is the story's (told)
      this.arm(plan.ring); Dungeon.sync(s);
      dg.room = 0; dg.seen = this.rooms.map((r, n) => n ? '0' : '3').join('');
    }
    get v() { return this.t?.v; }
    shout(who, text) { this.t?.bark(who, text); }

    // ---- The ground
    gather(dt) { const all = super.gather(dt); this.t?.note(all ? '' : this.ring.text); return all; }
    lock() {
      if (!super.lock()) return false;
      // Whoever walks behind somebody comes in with them.
      for (const f of this.v?.folk || []) if (f.follow && !this.within(f)) { const q = this.openNear(this.closest(this.ring.door), 0, 110) || this.closest(this.ring.door); f.x = q.x; f.y = q.y; }
      return true;
    }
    unlock() { if (this.ring?.text) this.t?.note(''); super.unlock(); }
    // Change the letters of some cells: a ship arrives, a plank falls.
    relay(list, ch) { const t = [...this.s.terrain]; for (const i of list) t[i] = ch; this.s.terrain = t.join(''); this.blocked = null; }
    unbolt(k, shut = false) { const dg = this.s.dg, l = [...dg.shut]; l[k] = shut ? '1' : '0'; dg.shut = l.join(''); Dungeon.sync(this.s); this.blocked = null; }
    inside(x, y, r) {
      const q = super.inside(x, y, r);
      if (r !== HERO + 1) for (const w of this.wards) if (w.alive && w.wide) {   // fences stop monsters, not you
        const hw = w.wide / 2 + r, hh = w.tall / 2 + r, dx = q.x - w.x, dy = q.y - w.y;
        if (Math.abs(dx) < hw && Math.abs(dy) < hh) { if (hw - Math.abs(dx) < hh - Math.abs(dy)) q.x = w.x + Math.sign(dx || 1) * hw; else q.y = w.y + Math.sign(dy || 1) * hh; }
      }
      return q;
    }
    // Things only the picture and the script know about.
    thing(k, x, y, o = {}) { const q = {k, x, y, t: 0, ...o}; this.s.dg.trek.things.push(q); return q; }
    unthing(q) { this.s.dg.trek.things = this.s.dg.trek.things.filter(o => o !== q); }
    rest(at, name = '') { this.camp = {...at, name}; this.s.dg.trek.rest = {x: at.x, y: at.y}; this.shoutOnce = name; this.e.emit('nghi', at, -1, name); }
    heal(share = 1) { for (const p of this.heroes) if (p.alive) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * share); }

    // ---- Something to keep whole
    protect(id, name, x, y, hp, o = {}) {
      const n = 1 + 0.35 * (this.party - 1), w = {ward: true, id, name, x, y, r: 40, hp: hp * n, max: hp * n, alive: true, hurt: 0, ...o};
      this.wards.push(w); return w;
    }
    unward(w) { const k = this.wards.indexOf(w); if (k >= 0) this.wards.splice(k, 1); }
    wardFor(m) { let best = null, far = 1e9; for (const w of this.wards) { if (!w.alive || w.safe) continue; const g = gap(w, m.p) - w.r; if (g < far) { far = g; best = w; } } return best; }
    dent(w, n) {
      if (!w.alive || w.safe) return;
      w.hp -= n; w.hurt = 0.25;
      if (this.clock > (w.cry || 0)) { w.cry = this.clock + 0.35; this.e.emit('vaxe', w, -1); }
      if (w.hp <= 0) { w.hp = 0; w.alive = false; this.e.emit('thung', w, -1); this.e.emit('vamat', w, -1, w.id); w.lost?.(); }
    }
    wardsHit(test, amount) { for (const w of this.wards) if (w.alive && test(w)) this.dent(w, amount); }
    circle(m, x, y, r, amount, knock) { this.wardsHit(w => edge(w, x, y) < r - 6, amount * m.power); return super.circle(m, x, y, r, amount, knock); }
    lane(m, x, y, a, length, half, amount, knock) {
      const c = Math.cos(a), s = Math.sin(a);
      this.wardsHit(w => { for (let u = 0; u <= length; u += 24) if (edge(w, x + c * u, y + s * u) < half) return true; return false; }, amount * m.power);
      return super.lane(m, x, y, a, length, half, amount, knock);
    }
    cone(m, x, y, a, r, arc, amount, knock) {
      this.wardsHit(w => edge(w, x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5) < r * 0.5, amount * m.power);
      return super.cone(m, x, y, a, r, arc, amount, knock);
    }
    stepWards(dt) {
      const b = this.s.bullets;
      for (const w of this.wards) {
        w.hurt = Math.max(0, w.hurt - dt);
        if (w.hard) for (const h of this.heroes) if (h.alive && !h.air && !h.hop) {
          if (w.hull) { this.aside(h, w, dt); continue; }
          const g = gap(h, w); if (g < w.r + 10) this.push(h, Math.atan2(h.y - w.y, h.x - w.x) || 0.1, w.r + 10 - g);
        }
        if (!w.alive) continue;
        for (let k = b.length - 1; k >= 0; k--) if (b[k].foe && edge(w, b[k].x, b[k].y) < 4) { this.dent(w, b[k].dmg); b.splice(k, 1); }
        for (const m of this.mobs) {
          if (m.up || m.calm || m.gone) continue;
          const need = m.r + w.r * 0.85, g = gap(m.p, w);
          if (w.wide ? edge(w, m.p.x, m.p.y) > m.r + 6 : g > need) continue;
          if (m.bump <= 0 && (m.def.touch || m.charging)) { m.bump = 0.6; this.dent(w, (m.charging ? 16 : m.def.touch * 0.8) * m.power); }
          if (!w.wide && !m.def.big) { const a = Math.atan2(m.p.y - w.y, m.p.x - w.x), k = (need - g) * Math.min(1, dt * 12); m.p.x += Math.cos(a) * k; m.p.y += Math.sin(a) * k; }
        }
      }
    }

    // A thing that moves and is longer than it is wide (hull: px from its point): out of it by the nearest side. One who walks by machine is helped along to the corner.
    aside(h, w, dt) {
      const [x, y, W, H] = w.hull, l = h.x - (w.x + x - HERO), r = w.x + x + W + HERO - h.x, u = h.y - (w.y + y - HERO), b = w.y + y + H + HERO - h.y; if (l <= 0 || r <= 0 || u <= 0 || b <= 0) return;
      const m = Math.min(l, r, u, b), flat = m === u || m === b; this.push(h, m === l ? Math.PI : m === r ? 0 : m === u ? -Math.PI / 2 : Math.PI / 2, m);
      if (h.bot) this.push(h, flat ? l < r ? Math.PI : 0 : u < b ? -Math.PI / 2 : Math.PI / 2, 130 * dt);
    }

    // ---- Waves: a ring on the ground, then somebody stands in it
    // at: where (one or many). o: {lo, hi, prey, leader, gap, each, exact: just these, however many the party is}
    wave(list, at, o = {}) {
      const out = {left: 0, mobs: []}, where = [at].flat();
      (this.waves ??= []).push(out);
      // Friends bring more of them: twice as many for four, up to three times for eight. Never more than a screen can hold.
      const n = o.exact ? 1 : this.party, more = n > 1 ? list.filter((_, k) => k % 2 < n - 1 && k % 3 < n - 1) : [], crowd = n > 4 ? list.filter((_, k) => k % 4 < n - 4) : [];
      [...list, ...more, ...crowd].slice(0, Math.max(list.length, 20)).forEach((kind, k) => {
        const c = where[k % where.length]; out.left++;
        this.later.push({t: k * (o.gap ?? 0.12), run: () => {
          // On ground the party can walk to: never behind a door that is still locked.
          const home = this.piece(this.standing()[0] || this.heroes[0]); let q = null;
          for (let n = 0; n < 10 && !q; n++) { const w = this.openNear(c, o.lo ?? 0, o.hi ?? 120); if (!w) break; if (n > 8 || !home || this.piece(w) === home || this.pads.length) q = w; }
          q ||= this.closest(c) || c;
          this.mark({k: 'spawn', x: q.x, y: q.y, r: MOBS[kind].r + 8, d: RULES.spawn});
          this.later.push({t: RULES.spawn, run: () => {
            out.left--;
            const m = this.spawn(kind, q.x, q.y, k === 0 && o.leader ? o.leader : '');
            if (!m) return;
            m.hot = true; m.prey = o.prey || null; out.mobs.push(m);
            if (this.ring?.again) this.lurk(m);   // the party is still outside
            if (o.hero) m.p.hero = o.hero[k % o.hero.length];
            o.each?.(m, k);
          }});
        }});
      });
      return out;
    }
    done(w) { return w.left <= 0 && w.mobs.every(m => m.gone); }
    leftOf(w) { return w.left + w.mobs.filter(m => !m.gone).length; }
    // A named fighter with a bar and a curtain. alias: {name, title}.
    chief(kind, x, y, alias = null, hp = 1) {
      const m = this.spawn(kind, x, y); if (!m) return null;
      m.hot = true; m.p.alias = alias; m.p.hp = m.p.maxHp = Math.round(m.p.maxHp * hp);
      const def = MOBS[kind], big = def.big === 2;
      if (big) { this.boss = m; this.s.dg.boss = m.slot; this.s.dg.poise = 100; this.s.dg.stage = 1; this.duel ||= {start: this.clock, falls: 0, hits: 0}; }
      this.s.dg.intro = {t: big ? 1.9 : 1.6, name: alias?.name || def.name, title: alias?.title || def.title || '', k: kind, alias};
      this.e.emit('boss', m.p, -1);
      if (this.ring?.again) this.lurk(m);
      return m;
    }
    spawn(kind, x, y, leader = '') { const m = super.spawn(kind, x, y, leader); if (m) { m.p.alias = null; m.p.hero = ''; m.hot = !!this.boss && !this.boss.gone; m.prey = null; m.spare = m.yielded = m.deaf = false; } return m; }
    forget(m) { if (m.hot || m.def.big) { m.bored = 0; return; } super.forget(m); }
    // Monsters that live here: {kinds, x, y, how}
    live(kinds, at, how = 1, o = {}) { const p = {x: at.x, y: at.y, how, left: [...kinds], leader: '', live: false, done: false, home: at, ...o}; this.packs.push(p); return p; }

    things(k) { return this.s.dg.trek.things.filter(q => q.k === k); }
    // What had to be kept is lost: one more try while the party has a flag, otherwise home.
    setback(text) {
      const dg = this.s.dg;
      if (dg.flags <= 0) { this.fail(text); return false; }
      dg.flags--; dg.hunt.returns = dg.flags; this.hush(); this.s.marks = [];
      for (const m of [...this.mobs]) if (!m.calm && m.def.big !== 2) this.remove(m);
      this.later = []; for (const w of this.waves || []) w.left = 0; this.heal(1); this.e.emit('hutmot', this.heroes[0], 0, text);
      return true;
    }
    // Two slimes that touch become one.
    stepFuse(dt) {
      const l = this.mobs.filter(m => m.kind === 'nhot' && !m.up && !m.calm && !((m.shy || 0) > this.clock));
      for (const m of l) {
        const n = l.find(q => q !== m && !q.gone && !m.gone && gap(q.p, m.p) < m.r + q.r + 12);
        m.near = n ? (m.near || 0) + dt : 0;
        if (m.near < 0.9 || !n) continue;
        const x = (m.p.x + n.p.x) / 2, y = (m.p.y + n.p.y) / 2, share = (m.p.hp / m.p.maxHp + n.p.hp / n.p.maxHp) / 2, hot = m.hot || n.hot;
        this.remove(m); this.remove(n);
        const big = this.spawn('nhotto', x, y);
        if (big) { big.hot = hot; big.p.hp = Math.max(1, Math.round(big.p.maxHp * share)); this.e.emit('gop', big.p, big.slot); }
        return;
      }
    }
    // Not to be seen (in a cupboard, gone with the boat) or belted in: no shot and no skill, and a button that is still down afterwards has to be let go first.
    noHands(p, i) { if (!p.bot) this.e.waitRelease[i] = true; p.charge = 0; p.skillCd = Math.max(p.skillCd || 0, 0.2); }
    // ---- Every tick
    step(dt, inputs) {
      super.step(dt, inputs);
      if (this.s.phase !== 'play') return;
      this.heroes.forEach((p, i) => { if (p.away) this.noHands(p, i); });
      if (this.fuse) this.stepFuse(dt);
      // When nobody is fighting, a fallen friend gets up without help, only slower.
      if (!this.mobs.some(m => m.hot && !m.calm && !m.yielded)) this.heroes.forEach((p, i) => { if (p.down && this.standing().length && (p.help += dt * 0.3 + dt / 7) >= 1) this.getUp(p, i, 0.4); });
      this.stepPads(dt); this.stepWards(dt); this.stepBites(dt);
      for (const q of this.s.dg.trek.things) q.t += dt;
    }
    stepMobs(dt) {
      // A guard shut in behind a lock cannot take part: he goes back to his round.
      if (this.plan.beats) { const home = this.piece(this.standing()[0] || this.heroes[0]); for (const m of this.mobs) { if (!m.round || m.up || m.gone) continue; m.shut = !!home && !!this.piece(m.p) && this.piece(m.p) !== home; if (m.shut && !m.calm) { m.ease(1); m.hot = false; m.doubt = 0; m.p.act = ACT.idle; m.gen = m.beat(); if (this.stealth && !this.eyes.some(e => e.m === m)) this.eyes.push({m, x: m.p.x, y: m.p.y, a: 0, r: 250, w: 0.5, rays: [], doubt: 0}); } } }
      if (this.stealth) this.watch(dt); else this.sense(dt);
      Dungeon.prototype.stepMobs.call(this, dt);
      for (const t of this.traps) {
        if (t.off > 0) { t.off = Math.max(0, t.off - dt); continue; }
        const m = this.mobs.find(q => !q.calm && !q.up && !q.def.fly && gap(q.p, t) < 40 + (q.def.big ? q.r * 0.5 : 0));
        if (!m) continue;
        t.off = t.back || Hunt.HUNT.trapBack; this.e.emit('sapbay', t, m.slot);
        if (m.def.big === 2) { this.crack(m, 40, true); m.drop(); if (!m.broken && m.poise > 0) m.gen = (function* () { this.vx = this.vy = 0; yield* this.stun(2.4); yield* this[this.kind](); }).call(m); }
        else { m.p.recover = 2.4; this.e.damage(m.slot, -1, 45, {base: true}); }
      }
    }
    sense(dt) { const b = this.s.dg.boss; super.sense(dt); if (!this.boss) this.s.dg.boss = -1; else if (!this.boss.gone) this.s.dg.boss = this.boss.slot; else this.s.dg.boss = b === this.boss.slot ? -1 : b; }
    // Pads: step on one and it throws you to the other.
    stepPads(dt) {
      this.heroes.forEach((p, i) => {
        const h = p.hop;
        if (h) {
          h.t += dt; const k = Math.min(1, h.t / h.d);
          p.x = h.x0 + (h.x1 - h.x0) * k; p.y = h.y0 + (h.y1 - h.y0) * k; h.lift = Math.sin(k * Math.PI) * h.high; if (!h.soft) p.invuln = Math.max(p.invuln, 0.1);   // soft: into a bed, onto a seat
          this.hero[i].prev = null;
          if (k >= 1) { p.hop = null; if (!h.soft) { this.e.emit('dapdat', p, i); this.circleMobs(p.x, p.y, 70, 12, i); } }
          return;
        }
        if (!p.alive || p.air || p.dash) return;
        const q = this.pads.find(o => !o.off && gap(o, p) < 30);
        if (!q) { p.padded = false; return; }
        if (p.padded) return;
        p.hop = {t: 0, d: q.d || 0.85, x0: p.x, y0: p.y, x1: q.tx, y1: q.ty, high: q.high || 150, lift: 0}; p.padded = true; q.jolt = 0.5;
        this.e.emit('nay', q, i);
        if (p.puppet) { p.puppet.x = q.tx; p.puppet.y = q.ty; }
      });
      for (const q of this.pads) q.jolt = Math.max(0, (q.jolt || 0) - dt);
    }
    pad(from, to, o = {}) { this.pads.push({x: from.x, y: from.y, tx: to.x, ty: to.y, jolt: 0, ...o}); }
    circleMobs(x, y, r, amount, by) { for (const m of [...this.mobs]) if (!m.up && Math.hypot(m.p.x - x, m.p.y - y) < r + m.r * 0.6) this.e.damage(m.slot, by, amount, {auto: true}); }

    // ---- Friends who bite: a person of the story (tale.folk) that helps in a fight
    bite(f, o = {}) { const b = {f, dmg: 12, every: 1.1, reach: 46, range: 300, t: 0, crack: 0, ...o}; this.bites.push(b); return b; }
    stepBites(dt) {
      for (const b of this.bites) {
        const f = b.f; b.t -= dt;
        const m = this.mobs.filter(q => !q.calm && !q.up && gap(q.p, f) < b.range).sort((p, q) => gap(p.p, f) - gap(q.p, f))[0];
        b.on = m;
        if (!m) { if (f.prey) { f.prey = null; f.to = null; } continue; }
        const g = gap(m.p, f) - m.r;
        if (g > b.reach) { const a = this.way(f.legs ??= {p: f, r: 12, wayTime: 0}, m.p); f.prey = m; f.to = {x: f.x + Math.cos(a) * 60, y: f.y + Math.sin(a) * 60}; f.pace = b.speed || 170; }
        else { f.to = null; if (b.t <= 0) { b.t = b.every; f.jump = 0.35; f.a = Math.atan2(m.p.y - f.y, m.p.x - f.x); this.e.damage(m.slot, -1, b.dmg * (1 + 0.3 * (this.party - 1)), {base: true}); if (b.crack) this.crack(m, b.crack); this.e.emit('ngoam', m.p, m.slot); } }
      }
      for (const f of this.v?.folk || []) if (f.jump > 0) f.jump = Math.max(0, f.jump - dt);
    }

    // ---- Eyes: guards who look one way, and get surer the longer they look
    guard(round, from = 0, kind = 'linh') { const at = round[from % round.length], m = this.spawn(kind, at.x, at.y); if (!m) return null; m.round = round; m.from = from; m.doubt = 0; m.ease(1); m.p.act = ACT.idle; m.gen = m.beat(); m.pack = {}; this.eyes.push({m, x: at.x, y: at.y, a: 0, r: 250, w: 0.5, rays: [], doubt: 0}); return m; }
    watch(dt) {
      // With a player in the party the guards only look for the player: nobody loses a quiet trip to a clumsy bot.
      const real = this.heroes.some(h => !h.bot), up = this.standing().filter(h => !real || !h.bot);
      this.alert = 0;
      for (const e of this.eyes) {
        const m = e.m, p = m.p;
        if (m.gone || !m.calm) { e.off = true; continue; }
        Object.assign(e, {x: p.x, y: p.y, a: p.a, r: 250});
        // How far the light reaches, along eleven rays (not all of them every tick).
        const k = e.n = ((e.n || 0) + 1) % 11, a = p.a + (k / 10 - 0.5) * 2 * e.w; e.rays[k] = this.reach(p, a, e.r, 4);
        let sure = 0;
        for (const h of m.shut ? [] : up) {
          const g = gap(h, p), i = this.heroes.indexOf(h), dark = this.s.terrain[Math.floor(h.x / T) + Math.floor(h.y / T) * COLS] === 'b';
          const seen = g < (dark ? 60 : e.r) && Math.abs(turn(Math.atan2(h.y - p.y, h.x - p.x) - p.a)) < e.w + 0.06 && this.clear(p, h, 4), loud = !dark && this.clock - this.noise[i] < 0.3 && g < 260;
          if (seen || g < 40 && !dark) { sure = Math.max(sure, g < 90 ? 3.2 : 1.9 - g / e.r); m.tgt = h; m.heard = {x: h.x, y: h.y}; }
          else if (loud) { sure = Math.max(sure, 0.5); m.heard = {x: h.x, y: h.y}; }
        }
        m.doubt = clamp(m.doubt + (sure ? sure * dt * 1.25 : -dt * 0.45), 0, 1); e.doubt = m.doubt; this.alert = Math.max(this.alert, m.doubt);
        if (m.doubt >= 1) this.alarm(m);
      }
      for (let k = this.eyes.length - 1; k >= 0; k--) if (this.eyes[k].off) this.eyes.splice(k, 1);
      // Down without a sound: nobody else notices, unless he lies in somebody's light.
      if (this.mobs.some(m => !m.calm && !m.hot)) this.alarm(this.mobs.find(m => !m.calm && !m.hot));
    }
    alarm(m) {
      if (this.alarmed) return;
      this.alarmed = true; this.seenAt = this.clock; this.stealth = false;
      this.e.emit('baodong', m?.p || this.heroes[0], -1);
      const home = this.piece(this.standing()[0] || this.heroes[0]);   // one shut in behind a locked door sleeps through it
      for (const q of this.mobs) if (q.calm && gap(q.p, m?.p || this.heroes[0]) < 900 && (!home || this.piece(q.p) === home || q === m)) { q.ease(0); q.hot = true; q.gen = (function* () { yield* this.pose(ACT.idle, roll(0.2, 0.6), () => this.face(this.toward())); yield* this[this.kind](); }).call(q); }
      this.eyes.length = 0;
      this.onAlarm?.(m);
    }

    // ---- Blows
    incoming(p, i, attacker, amount, opts) {
      const m = i >= this.first ? this.mobs.find(q => q.slot === i) : null, calm = m?.calm;
      if (m?.yielded) return false;
      let left = super.incoming(p, i, attacker, amount, opts);
      // A guard who has not seen you: one blow from the dark is enough.
      if (this.stealth && m && calm && left !== false && attacker >= 0 && attacker < this.first && !opts.dot) { left = Math.max(left, p.hp + 1); this.quiet = (this.quiet || 0) + 1; m.silent = true; }
      if (m?.spare && left !== false && left >= p.hp - 1) {
        m.yielded = true; m.drop(); m.free(); this.hush(); if (!m.mild) this.e.emit('haboss', p, i);
        m.gen = (function* () { for (;;) { this.vx = this.vy = 0; this.p.act = ACT.stun; yield; } }).call(m);
        for (const q of [...this.mobs]) if (q !== m && !q.calm) this.e.damage(q.slot, -1, 99999, {base: true, pierceArmor: true});
        return p.hp > 1 ? p.hp - 1 : false;
      }
      return left;
    }
    landed(p, i, attacker, dealt, opts) { const m = this.mobs.find(q => q.slot === i); if (m?.silent && !p.alive) return; super.landed(p, i, attacker, dealt, opts); }
    fell(p, i, attacker) {
      const m = i >= this.first ? this.mobs.find(q => q.slot === i) : null;
      super.fell(p, i, attacker);
      if (m?.kind === 'nhotto') for (let q = 0; q < 2; q++) { const n = this.spawn('nhot', p.x + (q ? 26 : -26), p.y + 6); if (n) { n.hot = m.hot; n.prey = m.prey; n.shy = this.clock + 6; } }
      this.onFell?.(m, p, attacker);
    }
    bossDown(m) {
      const s = this.s, dg = s.dg;
      dg.boss = -1; dg.hint = null; this.duel = null; if (this.boss === m) this.boss = null;
      this.hush(); s.marks = []; this.e.emit('haboss', m.p, m.slot);
      this.loot(m.p, 1); this.loot(m.p, 1); this.coins(m.p, 24); m.beaten = true; this.sweep = 1;
    }
    stepRooms(dt) {
      const s = this.s, dg = s.dg, up = this.standing();
      this.stepRing(dt);
      for (const p of up) {
        if (p.hop) continue;
        if ((p.air === 'down' || p.air === 'drillDown') && !this.free(p.leapX, p.leapY)) { const q = this.closest({x: p.leapX, y: p.leapY}); if (q) { p.leapX = q.x; p.leapY = q.y; } }
        else if (!p.air && !this.free(p.x, p.y)) { const ch = s.terrain[Math.floor(p.x / T) + Math.floor(p.y / T) * COLS]; if (ch === 'v' || this.plan.dry && this.plan.dry.includes(ch)) { const q = this.closest(p); if (q) { p.x = q.x; p.y = q.y; } } }
      }
      // The name under the little map: the nearest place, so it never keeps one that was left.
      if (up[0]) { let best = 1e9; const p = up[0]; this.rooms.forEach((r, n) => { const f = Math.max(Math.abs(p.x - r.x) / (r.x1 - r.x0), Math.abs(p.y - r.y) / (r.y1 - r.y0)); if (f < best) { best = f; dg.room = n; } }); }
      for (const p of up) this.rooms.forEach((r, n) => {
        if (Math.abs(p.x - r.x) > (r.x1 - r.x0) * T * 0.5 || Math.abs(p.y - r.y) > (r.y1 - r.y0) * T * 0.5) return;
        if (!r.visited) { r.visited = true; dg.cleared++; dg.seen = this.rooms.map(q => q.visited ? '3' : '0').join(''); this.e.emit('timra', {x: r.x, y: r.y}, -1, r.name); }
      });
      dg.hunt.task = this.task();
    }
    task() { return this.ring?.text || this.v?.goal || ''; }
    shell(x, y, r = 70, t = 1.3, amount = 16) { this.ghost.power = this.anger; this.lob(this.ghost, x, y, r, t, amount, () => this.e.emit('boom', {x, y}, -1, '')); }
    openGate(at) { const q = this.inside(at.x, at.y, 40); this.s.dg.stairs = {x: q.x, y: q.y, p: 0}; this.e.emit('mocong2', q, -1); }
    fail(text) { if (this.s.dg.result) return; this.t?.end(text, 'thua'); this.finish('thua'); }
    heard(type, at, i) { if (this.stealth && i >= 0 && i < this.first && ['shoot', 'boom', 'slam', 'blast', 'drillSlam', 'cleave', 'spin', 'wave'].includes(type)) this.noise[i] = this.clock; else if (!this.stealth) { super.heard(type, at, i); return; } Dungeon.prototype.heard.call(this, type, at, i); }
    stepFall(dt) { const n = this.s.dg.flags; super.stepFall(dt); if (this.s.dg.flags < n && !this.s.dg.result) this.onWipe?.(); }
    // Which piece of ground a point is on: a river cuts a land in two.
    piece(q) {
      const b = this.cells();
      if (this.pieceOf !== b) {
        this.pieceOf = b; const l = this.pieces = new Int16Array(b.length); let n = 0;
        for (let i = 0; i < b.length; i++) if (!b[i] && !l[i]) { l[i] = ++n; const f = [i]; for (const c of f) for (const d of [1, -1, COLS, -COLS]) if (!b[c + d] && !l[c + d] && this.joins(c, d)) { l[c + d] = n; f.push(c + d); } }
      }
      return this.pieces[Math.floor(q.x / T) + Math.floor(q.y / T) * COLS] || 0;
    }
    // Its own place when something takes several people. One is left for everybody who plays: the nearest, or the one they stand on.
    seat(p, i) {
      const w = this.v?.plates; if (!w || this.rose(p)) return null;
      const kept = []; w.mine ??= [];
      this.heroes.forEach((h, k) => {
        if (!h.alive || h.bot || this.rose(h)) { w.mine[k] = null; return; }
        const left = w.list.filter(q => !kept.includes(q)).sort((a, b) => gap(a, h) - gap(b, h)), by = left[0], old = w.mine[k]; if (!by) { w.mine[k] = null; return; }
        if (!left.includes(old) || gap(old, h) > gap(by, h) + 110 || by.on === h) w.mine[k] = by;
        kept.push(w.mine[k]);
      });
      w.who = (w.who || []).map((k, n) => k !== null && k !== undefined && this.heroes[k]?.alive && this.heroes[k].bot && !this.rose(this.heroes[k]) && !kept.includes(w.list[n]) ? k : null);
      let n = w.who.indexOf(i);
      if (n < 0) { n = w.list.map((q, k) => k).filter(k => (w.who[k] ?? null) === null && !kept.includes(w.list[k])).sort((a, b) => gap(w.list[a], p) - gap(w.list[b], p))[0] ?? -1; if (n >= 0) w.who[n] = i; }
      return n >= 0 ? w.list[n] : null;
    }
    // Fewer places than people: whoever has sat for a moment (`sat`: seconds, by hero) gets up for the next one.
    rose(h) { return this.sat?.get(h) >= Trek.SIT; }
    follow(p, i, h) {
      const people = this.heroes.filter(q => q.alive && !q.bot), lead = people[i % (people.length || 1)], down = this.heroes.find(q => q.down), seat = !down && this.seat(p, i);
      if (!seat && lead && !lead.air && !lead.hop && gap(lead, p) > 1300) { const q = this.openNear(lead, 60, 150) || lead; p.x = q.x; p.y = q.y; this.hero[i].prev = null; if (p.puppet) { p.puppet.x = q.x; p.puppet.y = q.y; } }
      let goal = down || seat, near = down ? 30 : 9;
      const jobs = !goal && this.v ? this.v.spots.filter(q => q.crew && !q.off && gap(q, p) < 1500) : [];   // work for everybody: each to another one
      if (jobs.length) { const mine = this.heroes.filter(o => o.bot && o !== p).map(o => this.hero[this.heroes.indexOf(o)].goal), of = jobs.filter(q => !mine.includes(q)); goal = (of.length ? of : jobs).sort((a, b) => gap(a, p) - gap(b, p))[0]; near = 24; }
      if (!goal && lead) { goal = lead; near = 92 + 26 * i; }
      if (!goal) { goal = this.errand(p); near = 8; }
      if (goal && this.pads.length && this.piece(p) && this.piece(goal) && this.piece(goal) !== this.piece(p)) {
        const q = this.pads.filter(o => !o.off && this.piece(o) === this.piece(p)).sort((a, b) => gap(a, p) - gap(b, p))[0]; if (q) { goal = q; near = 4; }
      }
      if (!goal || gap(p, goal) < near) return {moveA: undefined, pace: 0, fire: false};
      if (h.goal !== goal || !h.wp || gap(p, h.wp) < 10 || (h.route = (h.route || 0) - 0.1) <= 0) { h.goal = goal; h.wp = this.leg(p, goal); h.route = 0.8; }
      return {moveA: Math.atan2(h.wp.y - p.y, h.wp.x - p.x), pace: 1, fire: false};
    }
    // The next stretch of the way there. The engine's own search knows walls and no furniture: it led straight through
    // a seat of the plane, and whoever stood between two rows stayed there for good. This one goes round what stands about.
    leg(p, goal) {
      const r = 20, C = COLS, mid = c => ({x: (c % C + 0.5) * T, y: (Math.floor(c / C) + 0.5) * T}); if (gap(p, goal) < 900 && this.clear(p, goal, r)) return goal;
      const f = this.fieldTo(goal), round = c => [c + 1, c - 1, c + C, c - C]; let c = Math.floor(p.x / T) + Math.floor(p.y / T) * C, best = null;
      if (!(f[c] < 999)) { const k = [...round(c), c + C + 1, c + C - 1, c - C + 1, c - C - 1].filter(k => f[k] < 999).sort((a, b) => gap(mid(a), p) - gap(mid(b), p))[0]; if (k === undefined) return this.nook(p, f) || Engine.kit.waypoint(this.e, p, goal); best = mid(k); c = k; }
      for (let n = 0; n < 24 && f[c] > 0; n++) { c = round(c).reduce((a, b) => f[b] < f[a] ? b : a, c); const q = mid(c); if (!this.clear(p, q, r)) break; best = q; }
      return best || mid(c);
    }
    // What a party without a player walks to: whatever the story points at.
    errand(p) {
      if (this.s.dg.stairs) return this.s.dg.stairs;
      if (this.ring?.again) return this.ring.at;
      const v = this.v; if (!v) return null;
      const foe = this.mobs.filter(m => m.hot && !m.calm && !m.yielded && !m.deaf).sort((a, b) => gap(a.p, p) - gap(b.p, p))[0];
      if (foe && gap(foe.p, p) < 1600) return foe.p;
      const stay = v.marks.find(q => q.guard && gap(q, p) < q.guard);
      if (stay) return null;
      const main = v.spots.filter(q => q.main && !q.off).sort((a, b) => gap(a, p) - gap(b, p))[0];
      return main || v.marks.filter(q => q.alive !== false).sort((a, b) => gap(a, p) - gap(b, p))[0] || null;
    }
  }
  Trek.SIT = 0.4;
  globalThis.Trek = Object.assign(Trek, {STANDS});
})();
