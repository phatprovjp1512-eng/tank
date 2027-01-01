// Hội Thợ Săn: the rules of one hunt in an open land. Monsters live there: they
// sleep, stroll in packs, notice you by sight and noise and give up when you are gone. The boss
// is the quarry: its tracks lead to the place it lives in, and that is where it is fought. As soon as it
// has noticed somebody the way in shuts (lock), and nobody leaves before one side is down.
// Built on the fight rules of dungeon.js (Mob, bosses).
(() => {
  'use strict';
  const T = 64, HERO = 17, TAU = Math.PI * 2, {MOBS, ACT, RULES, LEADERS, Mob} = Dungeon, {STANCE} = globalThis.DungeonBosses;
  const rand = n => Math.floor(Math.random() * n), roll = (lo, hi) => lo + Math.random() * (hi - lo), pick = l => l[rand(l.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const COLS = Dungeon.COLS, ROWS = Dungeon.ROWS, cellOf = p => Math.floor(p.x / T) + Math.floor(p.y / T) * COLS;
  // sight/noise in px; dark: seconds until night; clues: how many signs give the quarry away; late: how long
  // the first ones in an arena wait for somebody who is still on the way.
  const HUNT = {sight: 250, sleepy: 105, noise: 330, wake: 900, rest: 1350, bored: 780, dark: 420, clues: 3, trapHold: 3.4, trapBack: 45, returns: 2, bossHp: 1.35, late: 8};
  const LOUD = new Set(['shoot', 'cut', 'spin', 'slash', 'cleave', 'excalibur', 'slam', 'drillSlam', 'blast', 'droneDown', 'puppetSlash', 'wave', 'boom', 'throw', 'ringThrow', 'leap', 'dash']);

  // What the board can offer: quests.js.
  const QUESTS = globalThis.Quests.LIST;

  // ---- Monsters that have a life of their own --------------------------------------------------
  // p.mood (for the picture; engine.js has its own p.calm): 0 fighting, 1 minding its business, 2 asleep, 3 eating.
  Object.assign(Mob.prototype, {
    ease(how) { this.calm = this.p.mood = how; },
    *wild() {
      const p = this.p, d = this.d;
      for (;;) {
        if (this.calm === 2 || !this.def.speed && this.kind === 'o') { yield* this.rest(1); continue; }
        yield* this.rest(roll(0.8, 3));
        const q = d.openNear(this.home || p, 40, 170);
        if (!q) continue;
        if (!this.def.speed) {   // the hopping kind
          for (let k = 0; k < 3 && gap(p, q) > 30; k++) {
            const a = d.way(this, q); this.face(a); p.act = ACT.air;
            for (let s = 0; s < 0.42; s += this.dt) { p.at = s / 0.42; this.go(a, 105); yield; }
            this.vx = this.vy = 0; p.at = 1; p.act = ACT.idle; yield* this.rest(roll(0.3, 0.8));
          }
        } else for (let s = 0; s < 3.5 && gap(p, q) > 16; s += this.dt) { const a = d.way(this, q); p.act = ACT.move; this.go(a, this.def.speed * 0.42); this.face(a); yield; }
        this.vx = this.vy = 0;
      }
    },
    // Somebody was seen, heard or felt. `hard`: it was a blow.
    rouse(hard = false) {
      if (!this.calm) return;
      const d = this.d, was = this.calm;
      this.ease(0); this.bored = 0;
      if (this.def.big === 2 || this.lurk) { d.found(this, hard, was); return; }
      this.gen = (function* () { this.vx = this.vy = 0; yield* this.pose(ACT.idle, hard ? 0.2 : 0.42, () => this.face(this.toward())); yield* this[this.def.brain || this.kind](); }).call(this);
      d.e.emit('giatminh', this.p, this.slot);
      for (const m of d.mobs) if (m !== this && m.calm && m.def.big !== 2 && gap(m.p, this.p) < (m.pack === this.pack ? 420 : 130)) d.later.push({t: roll(0.1, 0.35), run: () => { if (!m.gone) m.rouse(); }});
    },
    // Walk along the trails of the land to a point, a long way if need be.
    *travel(to, speed, act = ACT.move, each = null) {
      const p = this.p, d = this.d;
      let line = d.route(p, to), k = 0, still = 0;
      while (k < line.length) {
        const x = p.x, y = p.y;
        while (k < line.length - 1 && gap(p, line[k]) < 46) k++;
        if (gap(p, line[line.length - 1]) < 34) break;
        const a = Math.atan2(line[k].y - p.y, line[k].x - p.x);
        p.act = act; this.go(a, speed); this.face(p.a + clamp(Math.atan2(Math.sin(a - p.a), Math.cos(a - p.a)), -5 * this.dt, 5 * this.dt));
        if (each?.()) break;
        yield;
        still = gap(p, {x, y}) < speed * this.dt * 0.3 ? still + this.dt : 0;
        if (still > 0.7) { still = 0; line = d.route(p, to); k = 0; if (line.length && gap(p, line[0]) < 150) { p.x = line[0].x; p.y = line[0].y; } }
      }
      this.vx = this.vy = 0;
    },
    // Before the fight the quarry stays at home: it sleeps, gets up for a bite, lies down again. After dark it
    // is awake for good.
    *den() {
      const p = this.p, d = this.d, late = () => d.s.dg.hunt.dark >= 1;
      for (;;) {
        if (!late()) {
          this.ease(2); d.at(d.lair, 'ngu');
          for (let s = 0, n = roll(20, 30); s < n && !late(); s += this.dt) { this.vx = this.vy = 0; p.act = ACT.stun; p.at = 0; yield; }
        }
        this.ease(1); d.at(d.lair, late() ? 'thuc' : 'an');
        const q = d.openNear(d.ring.at, 90, 300);
        if (q && d.within(q)) yield* this.travel(q, 70);
        this.ease(late() ? 1 : 3);
        for (let s = 0, n = roll(9, 14); s < n; s += this.dt) { this.vx = this.vy = 0; p.act = s % 2.4 < 1.6 ? ACT.idle : ACT.wind; p.at = 0.2; if (s % 5 < this.dt) this.face(Math.random() * TAU); yield; }
      }
    },
    // Everybody has fallen and the way in is open again: it stands where it was and waits for them.
    *waits() { const p = this.p; for (;;) { this.vx = this.vy = 0; p.act = ACT.idle; const a = this.toward(); this.face(a, 2); yield; } }
  });

  class Hunt extends Dungeon {
    constructor(engine) {
      super(engine);
      this.hunting = true;
      this.quest = {...(globalThis.Quests.at(engine.trip?.quest, engine.trip?.part) || QUESTS[0])};
      this.s.target = 1;
      this.s.dg.flags = HUNT.returns;
      const solo = this.s.players.filter(p => p.team === 'hero').length < 2;   // nobody to help you up: softer, and one more flag
      if (solo) this.s.dg.flags = HUNT.returns + 1;
      this.tough *= (1 + 0.18 * (this.quest.star - 1)) * (solo ? 0.78 : 1); this.anger *= (1 + 0.1 * (this.quest.star - 1)) * (solo ? 0.75 : 1); this.fierce = this.anger;
    }
    draw() { const m = Land.make(this.quest.land, this.quest.boss); m.plan.boss = this.quest.boss; return m; }
    begin(plan) {
      this.blocked = null; this.ring = null; this.noise = this.heroes.map(() => 0);
      this.packs = []; this.traps = []; this.tracks = []; this.spots = [];
      super.begin(plan);
      const s = this.s, dg = s.dg, look = Land.LANDS[plan.land];
      this.fight = {n: -1, k: 'land', x0: 0, y0: 0, x1: COLS - 1, y1: ROWS - 1, doors: []};
      this.tokens = 2 + this.party;
      for (const r of this.rooms) { r.x *= T; r.y *= T; r.x += T / 2; r.y += T / 2; }
      this.camp = this.rooms.find(r => r.k === 'start'); this.lair = this.rooms.find(r => r.k === 'lair'); this.lake = this.rooms.find(r => r.k === 'lake');
      dg.hunt = {quest: this.quest.id, boss: plan.boss, clue: 0, known: false, met: false, dark: 0, task: '', where: 'di', place: '', x: 0, y: 0, tracks: this.tracks, traps: this.traps, spots: this.spots, camp: {x: this.camp.x, y: this.camp.y}, lair: {x: this.lair.x, y: this.lair.y}, gate: {x: this.camp.x, y: this.camp.y - 150}, returns: HUNT.returns, sneaks: 0, ring: null};
      this.arm(plan.ring);
      this.settle(look);
      dg.room = this.rooms.indexOf(this.camp);
      dg.seen = this.rooms.map(r => r.visited ? '3' : '0').join('');
      this.strollers(look);
      this.placeBoss();
      this.trace();
    }
    // Who lives where.
    settle(look) {
      const many = 1 + 0.5 * (this.party - 1), pack = (r, list, how, x = r.x, y = r.y, leader = '') => { const q = this.openNear({x, y}, 0, 130) || {x, y}, p = {x: q.x, y: q.y, how, left: list, leader, live: false, done: false, home: r}; this.packs.push(p); return p; };
      const crowd = () => { const base = pick(look.packs), out = [...base]; for (let k = 1.5; k < many + 0.01; k += 0.5) out.push(pick(base)); return out.slice(0, 7); };
      for (const r of this.rooms) {
        if (r.k === 'start') continue;
        if (r.k === 'lair') {   // nobody else in there, but whoever hunted it before has left traps
          for (let k = 0; k < (this.party > 4 ? 3 : 2); k++) { const q = this.openNear(this.ring.at, 130, 400); if (q && this.within(q) && this.traps.every(t => gap(t, q) > 200)) this.traps.push({x: q.x, y: q.y, off: 0}); }
          continue;
        }
        const wide = (r.x1 - r.x0) * T * 0.3, tall = (r.y1 - r.y0) * T * 0.3;
        if (r.job === 'o') {
          const nest = pack(r, ['o'], 1); nest.job = r;
          pack(r, crowd(), 1, r.x + roll(-wide, wide), r.y + roll(-tall, tall));
        } else if (r.job === 'ruong') {
          const q = this.openNear(r, 0, 90) || r;
          this.s.chests.push({id: ++this.e.serial, x: q.x, y: q.y, opened: false, k: 'kho'});
          pack(r, [pick(look.mobs.filter(k => MOBS[k].hp > 45)), ...crowd().slice(0, 2)], 2, q.x, q.y + 60, pick(LEADERS.slice(1)));
        } else if (r.job === 'cu') {
          const q = this.openNear(r, 0, 80) || r;
          this.spots.push({k: 'cu', x: q.x, y: q.y, p: 0, done: false});
          pack(r, crowd(), 1, r.x + wide, r.y); pack(r, crowd(), 1, r.x - wide, r.y);
        } else {
          pack(r, crowd(), rand(3) ? 1 : 2, r.x + roll(-wide, wide), r.y + roll(-tall, tall));
        }
        // Somebody is always about on the way between two places.
        if (r.job === 'bay' || r.k === 'lake') { const q = this.openNear(r, 90, 230); if (q) this.traps.push({x: q.x, y: q.y, off: 0}); }
        if (r.job === 'dau') { const q = this.openNear(r, 0, 150); if (q) this.spots.push({k: 'dau', x: q.x, y: q.y, p: 0, done: false}); }
      }
    }
    strollers(look) {
      for (const [a, b] of this.plan.trails) {
        const p = this.rooms[a], q = this.rooms[b], at = {x: (p.x + q.x) / 2, y: (p.y + q.y) / 2};
        if (p === this.lair || q === this.lair || gap(p, q) < 900 || gap(at, this.camp) < 620 || Math.random() < 0.35 || this.packs.some(o => gap(o, at) < 420)) continue;
        const spot = this.closest(at); if (!spot) continue;
        const kind = pick(pick(look.packs));
        this.packs.push({x: spot.x, y: spot.y, how: 1, left: MOBS[kind].hp > 45 ? [kind] : [kind, kind], leader: '', live: false, done: false, home: p});
      }
    }
    placeBoss() {
      const at = this.ring.at, m = this.spawn(this.quest.boss, at.x, at.y);
      m.p.hp = m.p.maxHp = Math.round(m.p.maxHp * HUNT.bossHp);
      this.boss = m; this.s.dg.boss = -1; m.pack = {}; m.ease(2); m.p.act = ACT.stun; m.gen = m.den();
    }
    // Where it has walked since yesterday: from two glades to its own door, the prints fresher the nearer they
    // are to it, and with gaps, as on any ground.
    trace() {
      const from = this.rooms.filter(r => r.k !== 'start' && r.k !== 'lair').sort((a, b) => gap(a, this.camp) - gap(b, this.camp)), out = this.ring.out;
      const lines = [from[0], from.find(r => gap(r, from[0]) > 1500 && gap(r, out) > 1200)].filter(Boolean).map(r => this.route(r, out)), all = lines.reduce((n, l) => n + l.length, 0), off = all > 170 ? 7 : 5;
      for (const l of lines) l.forEach((q, k) => {
        if (k % (7 + off) >= 7 || !l[k + 1] || this.tracks.length >= 110) return;
        this.tracks.push([Math.round(q.x + roll(-7, 7)), Math.round(q.y + roll(-7, 7)), Math.atan2(l[k + 1].y - q.y, l[k + 1].x - q.x), k > l.length * 0.6 ? 9999 : -70 + 70 * k / l.length, 0, 0]);
      });
    }
    spawn(kind, x, y, leader = '') {
      const m = super.spawn(kind, x, y, leader);
      if (m) { m.calm = m.p.mood = 0; m.bored = 0; if (m.def.big === 2) this.s.dg.boss = -1; }
      return m;
    }

    // ---- The arena: the one closed place where a boss is fought. Its doors stand open until the fight begins;
    // then they shut and whoever is outside is brought in. While it is on, every cell outside counts as solid
    // (cells), so nothing walks, leaps, lands or appears out there. What the doors are and why they shut is told
    // by each place: plan.ring (land.js, places.js), tales.js, hunts.js.
    //   doors: numbers in plan.doors; at: the middle; out: in front of the door, where a beaten party wakes up.
    arm(o) {
      this.ring = null; if (!o) return;
      const b = this.cells().slice(), r = {...o, on: false, again: false, wait: 0, text: '', cells: new Uint8Array(b.length), x0: COLS, y0: ROWS, x1: 0, y1: 0};
      for (const k of o.doors) this.under(this.plan.doors[k], i => { b[i] = 1; });
      const c0 = this.closest(o.at), list = [cellOf(c0)]; r.cells[list[0]] = 1;
      for (const c of list) {
        const x = c % COLS, y = Math.floor(c / COLS);
        r.x0 = Math.min(r.x0, x); r.x1 = Math.max(r.x1, x); r.y0 = Math.min(r.y0, y); r.y1 = Math.max(r.y1, y);
        for (const d of [1, -1, COLS, -COLS]) if (b[c + d] !== 1 && !r.cells[c + d]) { r.cells[c + d] = 1; list.push(c + d); }
      }
      const d = this.plan.doors[o.doors[0]]; r.door = {x: d.x + d.w / 2, y: d.y + d.h / 2}; r.look = o.look || d.k || '';
      this.ring = r;
    }
    under(d, f) { for (let y = Math.floor(d.y / T); y < (d.y + d.h) / T; y++) for (let x = Math.floor(d.x / T); x < (d.x + d.w) / T; x++) f(x + y * COLS); }
    within(p) { return !!this.ring?.cells[cellOf(p)]; }
    bolt(list, shut) { const dg = this.s.dg, l = [...dg.shut]; for (const k of list) l[k] = shut ? '1' : '0'; dg.shut = l.join(''); Dungeon.sync(this.s); }
    // Is everybody in who is coming? The first one inside waits for the rest, but not for ever.
    gather(dt) {
      const r = this.ring, all = this.heroes.filter(h => h.alive && !h.away), inn = all.filter(h => this.within(h)), late = all.filter(h => !inn.includes(h));
      r.wait = inn.length ? r.wait + dt : 0;
      r.text = inn.length && late.length && r.wait > 0.4 ? 'Chờ cho đủ người: ' + inn.length + '/' + all.length : '';
      return inn.length > 0 && r.wait > (!late.length ? 0.35 : late.some(h => !h.bot) ? HUNT.late : 1.6);
    }
    lock() {
      if (!this.ring || this.ring.on) return false;
      this.arm(this.ring);   // the ground may have changed since: a ship has come, a gate is open
      const r = this.ring, dg = this.s.dg;
      r.on = true;
      this.land = this.fight; this.fight = {n: -2, k: 'land', x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1, doors: []};
      this.bolt(r.doors, true); dg.hunt.ring = [r.x0, r.y0, r.x1, r.y1];
      this.camp = {x: r.out.x, y: r.out.y}; if (dg.trek) dg.trek.rest = {x: r.out.x, y: r.out.y};
      // A pack of the land that is left outside goes back to sleep; whoever was already fighting comes along.
      for (const q of this.packs) if (q.live) {
        const all = this.mobs.filter(m => m.pack === q), out = all.filter(m => !this.within(m.p));
        if (all.length && out.length === all.length) { q.left = all.map(m => m.kind); q.live = false; }
        out.forEach(m => this.remove(m));
      }
      for (const m of [...this.mobs]) if (!this.within(m.p) && !m.up && (!m.calm || m.lurk)) { const q = this.closest(r.door); m.p.x = q.x; m.p.y = q.y; }
      this.heroes.forEach((p, i) => { if (!p.away && !p.air && !p.hop && !this.within(p)) this.fetch(p, i); });
      this.e.emit('khoasan', r.door, -1, r.look);
      return true;
    }
    unlock() {
      const r = this.ring; if (!r) return;
      r.again = false; r.text = ''; if (!r.on) return;
      r.on = false; this.fight = this.land; this.bolt(r.doors, false); this.s.dg.hunt.ring = null;
      this.e.emit('mosan', r.door, -1, r.look);
    }
    // Somebody outside a shut arena: in, by the door, and safe for a moment.
    fetch(p, i) {
      const at = this.closest(this.ring.door), q = this.openNear(at, 0, 120) || at;
      this.e.emit('keo', p, i);
      p.x = q.x; p.y = q.y; p.shadowTime = 0; this.hero[i].prev = null; p.invuln = Math.max(p.invuln, 1.2);
      if (p.puppet) { p.puppet.x = q.x; p.puppet.y = q.y; }
    }
    // Everybody fell: the way in opens, whoever won goes back to the middle and waits there for the next try.
    reopen() {
      const r = this.ring; this.unlock(); r.again = true;
      for (const m of this.mobs) if (!m.calm && !m.yielded) this.lurk(m);
    }
    lurk(m) {
      if (m.deaf) return;   // it is waiting for the story, not for them
      const at = m.def.big ? this.ring.at : this.openNear(this.ring.at, 90, 230) || this.ring.at, q = this.closest(at) || at;
      m.drop(); m.free();
      Object.assign(m, {lurk: true, bored: 0, vx: 0, vy: 0, up: false, cap: undefined, charging: false, dazed: false, broken: false, guarded: false, parry: false, mouth: false, stone: 0});
      if (m.def.big === 2) m.p.mode = m.bare ? 1 : 0;
      m.p.x = q.x; m.p.y = q.y; m.ease(1); m.gen = m.waits();
    }
    // They are back: shut again, and everybody who waited gets going.
    resume(hard = null) {
      this.lock(); this.ring.again = false;
      for (const m of this.mobs) if (m.lurk) {
        m.lurk = false; m.ease(0);
        m.gen = (function* () { this.vx = this.vy = 0; yield* this.pose(ACT.idle, this === hard ? 0.2 : 0.5, () => this.face(this.toward())); yield* this[this.def.brain || this.kind](); }).call(m);
      }
      if (this.boss && !this.boss.gone) { this.s.dg.boss = this.boss.slot; this.e.emit('gam', this.boss.p, this.boss.slot); if (!this.story) this.at(this.lair, 'danh'); }
    }
    stepRing(dt) {
      if (this.ring?.again && this.gather(dt)) this.resume();
      if (!this.ring?.on) return;
      this.heroes.forEach((p, i) => { if (!p.away && !p.air && !p.hop && !p.dash && !this.within(p)) this.fetch(p, i); });
    }

    // ---- The ground: no room, but the cells round whoever asks
    cells() {
      const s = this.s, dg = s.dg, key = dg.gone + '|' + dg.shut + (this.ring?.on ? '!' : '');
      if (this.blocked && this.blockedKey === key && this.drawn === s.terrain) return this.blocked;
      const b = this.blocked = new Uint8Array(COLS * ROWS), t = s.terrain, dry = this.plan.dry || '';
      this.blockedKey = key; this.drawn = t; this.roomyKey = null;
      for (let i = 0; i < b.length; i++) if (t[i] === 'v' || dry.includes(t[i])) b[i] = 1;
      // What is drawn by hand ('h') takes the squares nobody can stand in the middle of, and bars the way between two squares it lies across.
      const cut = this.cut = new Uint8Array(COLS * ROWS), G = 15;   // 1: no way to the square on the right, 2: none to the one below
      for (const w of s.walls) if ((w.k === 'h' || w.k === 't') && w.x > 0) {
        const x0 = w.x - G, y0 = w.y - G, x1 = w.x + w.w + G, y1 = w.y + w.h + G;
        for (let y = Math.max(0, Math.floor(y0 / T) - 1); y <= Math.min(ROWS - 1, Math.floor(y1 / T)); y++) for (let x = Math.max(0, Math.floor(x0 / T) - 1); x <= Math.min(COLS - 1, Math.floor(x1 / T)); x++) {
          const mx = (x + 0.5) * T, my = (y + 0.5) * T, i = x + y * COLS, inX = mx > x0 && mx < x1, inY = my > y0 && my < y1;
          if (inX && inY) b[i] = 1; if (inY && mx < x1 && mx + T > x0) cut[i] |= 1; if (inX && my < y1 && my + T > y0) cut[i] |= 2;
        }
      }
      for (const w of s.walls) if ((w.k === 'b' || w.k === 'p') && w.x > 0) for (let y = Math.floor(w.y / T); y <= Math.floor((w.y + w.h - 1) / T); y++) for (let x = Math.floor(w.x / T); x <= Math.floor((w.x + w.w - 1) / T); x++) b[x + y * COLS] = Math.max(b[x + y * COLS], w.k === 'p' ? 2 : 1);
      this.plan.doors.forEach((d, k) => { if (dg.shut[k] === '1') this.under(d, i => { b[i] = 1; }); });
      if (this.ring?.on) for (let i = 0; i < b.length; i++) if (!this.ring.cells[i]) b[i] = 1;
      this.field.clear();
      return b;
    }
    // May one step from a square to the one beside it (d: 1, -1, COLS, -COLS)?
    joins(c, d) { const q = this.cut; return !(d === 1 ? q[c] & 1 : d === -1 ? q[c - 1] & 1 : d === COLS ? q[c] & 2 : q[c - COLS] & 2); }
    free(x, y) { const cx = Math.floor(x / T), cy = Math.floor(y / T); return cx > 0 && cy > 0 && cx < COLS && cy < ROWS && !this.cells()[cx + cy * COLS]; }
    solids() { return []; }
    inside(x, y, r) {
      const q = {x: clamp(x, T, (COLS - 1) * T), y: clamp(y, T, (ROWS - 1) * T)};
      Engine.kit.separateFromWalls(q, this.s.walls, r);
      if (!this.free(q.x, q.y)) { const c = this.closest(q); if (c && gap(c, q) > r * 0.4) return c; }
      return q;
    }
    // The middle of the nearest open cell.
    closest(p) {
      const cx = clamp(Math.floor(p.x / T), 0, COLS - 1), cy = clamp(Math.floor(p.y / T), 0, ROWS - 1), b = this.cells();
      for (let r = 0; r < 12; r++) { let best = null, far = 1e9; for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) { if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) !== r || x < 1 || y < 1 || x >= COLS - 1 || y >= ROWS - 1 || b[x + y * COLS]) continue; const q = {x: (x + 0.5) * T, y: (y + 0.5) * T}, d = gap(q, p); if (d < far) { far = d; best = q; } } if (best) return best; }
      return null;
    }
    landing(x, y) { return this.inside(x, y, HERO + 1); }
    openNear(p, lo, hi) {
      for (let n = 0; n < 24; n++) { const a = Math.random() * TAU, d = roll(lo, hi), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (this.free(x, y) && !this.wet({x, y})) return {x: (Math.floor(x / T) + 0.5) * T + roll(-12, 12), y: (Math.floor(y / T) + 0.5) * T + roll(-12, 12)}; }
      return null;
    }
    freeCells() { const c = this.closest(this.anchor()); return c ? [c] : []; }
    anchor() { return this.boss && !this.boss.gone && !this.boss.calm ? this.boss.p : this.standing()[0] || this.heroes[0]; }
    somewhere(near = null, lo = 0, hi = 0) {
      const from = near || this.anchor();
      let best = null, score = -Infinity;
      for (let n = 0; n < 16; n++) {
        const q = this.openNear(from, near ? lo : 60, near ? hi : 400);
        if (!q) continue;
        const g = Math.min(...this.heroes.map(h => h.alive ? gap(h, q) : 999)), v = (g < 90 ? -300 : 0) + Math.min(g, 260) * 0.3 + Math.random() * 60 - (this.clear(from, q, 6) ? 0 : 120);
        if (v > score) { score = v; best = q; }
      }
      return best || this.closest(from) || {x: from.x, y: from.y};
    }
    middle() {
      if (this.ring?.on) return this.inside(this.ring.at.x, this.ring.at.y, 46);
      const p = this.anchor(), r = this.rooms.reduce((a, b) => gap(b, p) < gap(a, p) ? b : a);
      return gap(r, p) < 420 ? this.inside(r.x, r.y, 46) : this.closest(p) || p;
    }
    // Steps to a point from the cells round it, walking round rocks.
    fieldTo(t) {
      const cx = clamp(Math.floor(t.x / T), 1, COLS - 2), cy = clamp(Math.floor(t.y / T), 1, ROWS - 2), key = cx + cy * COLS, b = this.cells();
      let f = this.field.get(key);
      if (f) return f;
      if (this.field.size > 50) this.field.clear();
      f = new Int16Array(COLS * ROWS).fill(999); f[key] = 0;
      const queue = [key];
      for (let n = 0; n < queue.length; n++) {
        const c = queue[n];
        if (f[c] > (this.s.tale ? 80 : 26)) break;   // halls and walls: the way round can be long
        for (const d of [1, -1, COLS, -COLS]) { const k = c + d; if (k < 0 || k >= f.length || b[k] || f[k] !== 999 || !this.joins(c, d) && !b[c]) continue; f[k] = f[c] + 1; queue.push(k); }
      }
      this.field.set(key, f);
      return f;
    }
    way(m, t) {
      const p = m.p;
      if (this.clock >= (m.wayTime || 0)) { m.wayTime = this.clock + 0.14; m.straight = gap(p, t) < 900 && this.clear(p, t, m.r * 0.92); }
      if (m.straight) return Math.atan2(t.y - p.y, t.x - p.x);
      const f = this.fieldTo(t), cx = Math.floor(p.x / T), cy = Math.floor(p.y / T), at = (x, y) => x < 0 || y < 0 || x >= COLS || y >= ROWS ? 999 : f[x + y * COLS];
      let best = null, low = at(cx, cy) === 999 ? 1000 : at(cx, cy) + 0.5;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy || dx && dy && (at(cx + dx, cy) === 999 || at(cx, cy + dy) === 999)) continue;
        if (at(cx, cy) < 999 && (dx && !this.joins(cx + cy * COLS, dx) || dy && !this.joins(cx + cy * COLS, dy * COLS) || dx && dy && (!this.joins(cx + dx + cy * COLS, dy * COLS) || !this.joins(cx + (cy + dy) * COLS, dx)))) continue;
        const v = at(cx + dx, cy + dy) + (dx && dy ? 0.4 : 0);
        if (v < low && at(cx + dx, cy + dy) < 999) { low = v; best = [cx + dx, cy + dy]; }
      }
      if (!best && at(cx, cy) === 999) { const q = this.nook(p, f); if (q) return Math.atan2(q.y - p.y, q.x - p.x); }
      return best ? Math.atan2((best[1] + 0.5) * T - p.y, (best[0] + 0.5) * T - p.x) : Math.atan2(t.y - p.y, t.x - p.x);
    }
    // Behind crates: this square is taken by what stands in it, and so are the ones beside it, yet there is a gap to walk out by, straight or
    // round a corner. Felt out in small steps up to the first square that is on the way (f); gives the next point to walk to, or null.
    nook(p, f) {
      const G = 8, kept = this.nooks ??= new WeakMap(), was = kept.get(p); if (was && this.clock - was.t < 0.4 && this.clock >= was.t && was.f === f) return was.q;
      const ways = [{x: p.x, y: p.y, from: -1}], seen = new Set(['0,0']); let q = null;
      for (let n = 0; n < ways.length && n < 700 && !q; n++) {
        const o = ways[n], i = Math.round((o.x - p.x) / G), j = Math.round((o.y - p.y) / G);
        if (f[Math.floor(o.x / T) + Math.floor(o.y / T) * COLS] < 999) { const line = []; for (let k = n; k >= 0; k = ways[k].from) line.push(ways[k]); q = line.find(z => this.clear(p, z, 16)) || line[Math.max(0, line.length - 2)]; q = {x: q.x, y: q.y}; break; }
        for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const key = (i + u) + ',' + (j + v), z = {x: p.x + (i + u) * G, y: p.y + (j + v) * G, from: n}; if (!seen.has(key)) { seen.add(key); if (this.clear(o, z, 17)) ways.push(z); } }
      }
      kept.set(p, {t: this.clock, f, q}); return q;
    }
    // A long walk for something big: cells with room on every side, corners cut.
    route(from, to) {
      const b = this.cells(), roomy = this.roomyKey === b ? this.roomy : null;
      let open = roomy;
      if (!open) {
        open = this.roomy = new Uint8Array(COLS * ROWS); this.roomyKey = b;
        for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) { let ok = 1; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (b[x + i + (y + j) * COLS] === 1) ok = 0; open[x + y * COLS] = ok; }
      }
      const snap = p => { let best = -1, far = 1e9; for (let i = 0; i < open.length; i++) if (open[i]) { const d = Math.hypot((i % COLS + 0.5) * T - p.x, (Math.floor(i / COLS) + 0.5) * T - p.y); if (d < far) { far = d; best = i; } } return best; };
      const a = snap(from), z = snap(to), back = new Int32Array(COLS * ROWS).fill(-1), queue = [z];
      if (a < 0 || z < 0) return [];
      back[z] = z;
      for (let n = 0; n < queue.length && back[a] < 0; n++) for (const d of [1, -1, COLS, -COLS, COLS + 1, COLS - 1, 1 - COLS, -1 - COLS]) { const k = queue[n] + d; if (open[k] && back[k] < 0) { back[k] = queue[n]; queue.push(k); } }
      if (back[a] < 0) return [];
      const out = [];
      for (let c = a; ; c = back[c]) { out.push({x: (c % COLS + 0.5) * T, y: (Math.floor(c / COLS) + 0.5) * T}); if (c === z) break; }
      return out;
    }
    volley(m, across, odd, t, amount) {   // spears over the ground round him, not over the whole land
      if (this.ring?.on) { super.volley(m, across, odd, t, amount); return; }
      const p = m.p, half = 420;
      for (let k = -4; k <= 4; k++) {
        if ((k & 1) !== (odd ? 1 : 0)) continue;
        const c = k * 96, lane = across ? {x: p.x - half, y: p.y + c, a: 0, l: half * 2} : {x: p.x + c, y: p.y - half, a: Math.PI / 2, l: half * 2};
        this.mark({k: 'spear', ...lane, r: 40, d: t, by: m});
        this.later.push({t, run: () => this.lane(m, lane.x, lane.y, lane.a, lane.l, 40, amount, 0)});
      }
      this.later.push({t, run: () => this.e.emit('dam', p, m.slot)});
    }
    restock(kind) {
      const at = this.boss?.p; if (!at) return;
      this.plan.props.forEach((p, k) => {
        if (p.k !== kind || this.s.dg.gone[k] !== '1' || Math.hypot(p.x - at.x, p.y - at.y) > 700) return;
        const mid = {x: p.x + p.w / 2, y: p.y + p.h / 2};
        this.mark({k: 'spawn', x: mid.x, y: mid.y, r: 26, d: 1.1});
        this.later.push({t: 1.1, run: () => { if (this.heroes.some(h => h.alive && gap(h, mid) < 46) || this.mobs.some(m => gap(m.p, mid) < m.r + 30)) return; const dg = this.s.dg; dg.gone = dg.gone.slice(0, k) + '0' + dg.gone.slice(k + 1); Dungeon.sync(this.s); this.e.emit('roi', mid, -1); }});
      });
    }
    nearest(p, range = Infinity, seen = false) {
      let best = null, far = range;
      for (const m of this.mobs) { const g = gap(p, m.p) - m.r; if (!m.up && !m.guarded && !m.calm && g < far && (!seen || this.clear(p, m.p, 5))) { far = g; best = m; } }
      return best;
    }
    look() {}

    // ---- Every tick
    stepMobs(dt) {
      this.sense(dt);
      super.stepMobs(dt);
      const m = this.boss;
      if (m && !m.gone) this.follow2(m, dt);
    }
    // Who sees whom, who gives up, who is far enough away to be forgotten for now.
    sense(dt) {
      const up = this.standing(), dg = this.s.dg;
      if ((this.senseAt = (this.senseAt || 0) - dt) > 0) return;
      this.senseAt = 0.15;
      for (const m of [...this.mobs]) {
        const p = m.p, big = m.def.big === 2;
        if (this.ring?.on && !this.within(p)) continue;   // the other side of a shut door
        let near = 1e9;
        for (const h of up) {
          const g = gap(h, p), i = this.heroes.indexOf(h), loud = this.clock - this.noise[i] < 0.4;
          near = Math.min(near, g);
          if (!m.calm || m.lurk || h.air || big && this.ring && !this.within(h)) continue;   // a fight for the arena does not begin in its doorway
          let sight = m.calm === 2 ? HUNT.sleepy : m.calm === 3 ? HUNT.sight * 0.62 : HUNT.sight * (big ? 1.1 : 1);
          if (h.hidden || this.s.terrain[Math.floor(h.x / T) + Math.floor(h.y / T) * COLS] === 'b') sight *= 0.42;
          if (loud) sight = Math.max(sight, m.calm === 2 ? HUNT.noise * 0.6 : HUNT.noise * (big ? 0.8 : 1));
          if (g < sight + m.r && (g < 70 || loud || this.clear(p, h, 5))) { m.tgt = h; m.retarget = this.clock + 1; m.rouse(); break; }
        }
        if (!m.calm && !m.up && !m.broken && !m.guarded && !this.ring?.on) {
          m.bored = near > HUNT.bored + (big ? 160 : 0) ? (m.bored || 0) + 0.15 : 0;
          if (m.bored > (big ? 5 : 3)) this.forget(m);
        }
      }
      if (!this.ring?.on) for (const q of this.packs) {
        if (q.done) continue;
        const near = Math.min(1e9, ...up.map(h => gap(h, q)));
        if (!q.live && near < HUNT.wake && this.mobs.length + q.left.length < Dungeon.MOB_SLOTS - 3) this.wakePack(q);
        else if (q.live && near > HUNT.rest) {
          const all = this.mobs.filter(m => m.pack === q);
          if (all.length && all.every(m => m.calm)) { q.left = all.map(m => m.kind); q.live = false; all.forEach(m => this.remove(m)); }
        }
      }
      // The bar of the quarry is up only while it fights somebody.
      const b = this.boss;
      dg.boss = b && !b.gone && !b.calm ? b.slot : -1;
    }
    wakePack(q) {
      q.live = true;
      q.left.forEach((kind, k) => {
        const at = this.openNear(q, 0, 40 + 22 * q.left.length) || q, m = this.spawn(kind, at.x, at.y, k ? '' : q.leader);
        if (!m) return;
        m.pack = q; m.home = {x: at.x, y: at.y}; m.p.act = ACT.idle; m.p.a = Math.random() * TAU;
        m.ease(q.how); m.gen = m.wild();
      });
    }
    forget(m) {
      m.bored = 0; m.drop(); m.free();
      Object.assign(m, {vx: 0, vy: 0, charging: false, dazed: false, guarded: false, parry: false, mouth: false, stone: 0});
      if (m.def.big === 2) { m.p.mode = m.bare ? 1 : 0; if (this.ring) { m.p.x = this.ring.at.x; m.p.y = this.ring.at.y; } m.ease(1); m.gen = m.den(); this.e.emit('mathoi', m.p, m.slot); }
      else { m.ease(1); m.gen = m.wild(); }
    }
    // ---- The quarry
    at(place, what) { const h = this.s.dg.hunt; h.where = what; h.place = place.name || ''; }
    // First contact, or found again.
    found(m, hard, was) {
      if (m.lurk) { this.resume(m); return; }
      const dg = this.s.dg, h = dg.hunt;
      this.at(this.rooms.reduce((a, b) => gap(b, m.p) < gap(a, m.p) ? b : a), 'danh');
      h.known = true; h.clue = HUNT.clues; dg.boss = m.slot; m.p.mode = m.bare ? 1 : 0;
      if (!this.duel) this.duel = {start: this.clock, falls: this.stats.reduce((n, q) => n + q.falls, 0), hits: 0};
      const first = !h.met;
      h.met = true; m.met = true;
      this.lock();
      if (first) { dg.intro = {t: 1.9, name: m.def.name, title: m.def.title, k: m.kind}; this.e.emit('boss', m.p, -1); }
      m.gen = (function* () {
        this.vx = this.vy = 0; this.up = false; this.cap = undefined;
        if (hard) { this.d.crack(this, was === 2 ? 45 : 30, true); yield* this.stun(was === 2 ? 1.6 : 1.1); }
        else { this.guarded = first; yield* this.pose(ACT.wind, first ? 1.2 : 0.5, () => this.face(this.toward())); this.guarded = false; this.d.e.emit('gam', this.p, this.slot); }
        yield* this[this.kind]();
      }).call(m);
    }
    // Traps, and the place on the map.
    follow2(m, dt) {
      const p = m.p, h = this.s.dg.hunt;
      h.x = Math.round(p.x); h.y = Math.round(p.y);
      if (!m.up) for (const t of this.traps) {
        if (t.off > 0) { t.off = Math.max(0, t.off - dt); continue; }
        if (m.calm || m.broken || m.guarded || Math.hypot(t.x - p.x, t.y - p.y) >= 44 + m.r * 0.4) continue;
        t.off = HUNT.trapBack;
        this.e.emit('sapbay', t, m.slot);
        m.drop(); this.crack(m, 55, true);
        if (!m.gone && m.poise > 0) { m.vx = m.vy = 0; m.gen = (function* () { yield* this.stun(HUNT.trapHold); yield* this[this.kind](); }).call(m); }
      }
      for (const t of this.traps) if (!t.off) for (const q of this.mobs) if (q !== m && !q.calm && !q.up && !q.def.fly && !(q.p.recover > 0) && Math.hypot(t.x - q.p.x, t.y - q.p.y) < 40) q.p.recover = 2.2;
    }
    crackHint() {}

    // ---- Instead of rooms: what a hero finds
    stepRooms(dt) {
      const s = this.s, dg = s.dg, h = dg.hunt, up = this.standing(), was = Math.floor(h.dark);
      h.dark = Math.min(1.3, this.total / HUNT.dark);
      if (!was && h.dark >= 1) { this.fierce = this.anger * 1.12; this.e.emit('dem', this.heroes[0], -1); }
      this.stepRing(dt);
      // The hills are hollow for engine.js (only their edge is a wall), so a dive over that edge would end inside one.
      for (const p of up) {
        if ((p.air === 'down' || p.air === 'drillDown') && !this.free(p.leapX, p.leapY)) { const q = this.closest({x: p.leapX, y: p.leapY}); if (q) { p.leapX = q.x; p.leapY = q.y; } }
        else if (!p.air && !this.free(p.x, p.y) && s.terrain[Math.floor(p.x / T) + Math.floor(p.y / T) * COLS] === 'v') { const q = this.closest(p); if (q) { p.x = q.x; p.y = q.y; } }
      }
      for (const p of up) {
        for (const r of this.rooms) if (!r.visited && Math.abs(p.x - r.x) < (r.x1 - r.x0) * T * 0.42 && Math.abs(p.y - r.y) < (r.y1 - r.y0) * T * 0.46) {
          r.visited = true; dg.cleared++; dg.seen = this.rooms.map(q => q.visited ? '3' : '0').join('');
          this.e.emit('timra', {x: r.x, y: r.y}, -1, r.name);
        }
        const here = this.rooms.findIndex(r => Math.abs(p.x - r.x) < (r.x1 - r.x0) * T * 0.5 && Math.abs(p.y - r.y) < (r.y1 - r.y0) * T * 0.5);
        if (here >= 0 && p === up[0]) dg.room = here;
        // Tracks: a new line of them (not more of the same) is a sign.
        for (const t of this.tracks) if (!t[5] && Math.hypot(t[0] - p.x, t[1] - p.y) < 70 && this.boss && gap(this.boss.p, p) > 260) {
          const fresh = !this.tracks.some(o => o[5] && Math.hypot(o[0] - t[0], o[1] - t[1]) < 620);
          for (const o of this.tracks) if (Math.hypot(o[0] - t[0], o[1] - t[1]) < 230) o[5] = 1;
          if (fresh) this.sign({x: t[0], y: t[1]}, this.heroes.indexOf(p));
        }
      }
      for (const q of this.spots) {
        if (q.done) continue;
        const i = this.heroes.findIndex(p => p.alive && gap(p, q) < (q.k === 'cu' ? 58 : 64));
        if (i < 0) { q.p = Math.max(0, q.p - dt); continue; }
        if (q.k === 'dau') { q.done = true; this.sign(q, i); continue; }
        if (this.mobs.some(m => !m.calm && gap(m.p, q) < 330)) continue;   // not while they are at your throat
        if ((q.p += dt / 1.6) < 1) continue;
        q.done = true; h.known = true; h.clue = HUNT.clues;
        this.heroes.forEach(p => { if (p.alive) { p.hp = p.maxHp; p.armor = p.maxArmor; } });
        this.e.emit('cuunguoi2', q, i);
      }
      h.task = this.task();
      if (!this.boss) return;
    }
    sign(at, i) {
      const h = this.s.dg.hunt;
      if (h.known) return;
      h.clue++;
      if (h.clue >= HUNT.clues) h.known = true;
      this.e.emit('dauvet', at, i, h.known ? 'du' : h.clue + '/' + HUNT.clues);
    }
    task() {
      const h = this.s.dg.hunt, name = MOBS[h.boss].name;
      if (this.s.dg.stairs) return 'Xong việc! Bước vào cổng để về Hội';
      if (!h.known) return 'Lần theo dấu ' + name + ' · ' + h.clue + '/' + HUNT.clues;
      if (h.where === 'danh') return 'Hạ ' + name + ' · dụ nó giẫm bẫy, đâm vào đá';
      if (this.ring.text) return this.ring.text;
      const all = this.standing(), inn = all.filter(p => this.within(p)).length;
      if (inn && inn < all.length) return 'Vào đủ người rồi hẵng đánh · ' + inn + '/' + all.length;
      if (h.where === 'cho') return name + ' vẫn ở trong đó. Đủ sức thì vào lại';
      return name + {ngu: ' đang ngủ ở ', an: ' đang ăn ở ', thuc: ' còn thức, ở '}[h.where] + h.place + (h.where === 'thuc' ? '' : '. Lại gần thật khẽ');
    }

    // ---- Blows
    incoming(p, i, attacker, amount, opts) {
      const m = i >= this.first ? this.mobs.find(q => q.slot === i) : null;
      const calm = m?.calm, left = super.incoming(p, i, attacker, amount, opts);
      if (left === false || !m || !calm || m.lurk || attacker < 0 || attacker >= this.first || opts.dot) return left;
      this.s.dg.hunt.sneaks++;
      m.surprised = true;
      this.e.emit('lenlut', p, i);
      return left * (calm === 2 ? 3 : 2);
    }
    landed(p, i, attacker, dealt, opts) {
      const m = i >= this.first ? this.mobs.find(q => q.slot === i) : null;
      if (m && m.calm) { if (attacker >= 0 && attacker < this.first) { m.tgt = this.s.players[attacker]; m.retarget = this.clock + 1.5; } m.rouse(true); }
      super.landed(p, i, attacker, dealt, opts);
    }
    stance(m, dt) {
      if (m.calm) { this.s.dg.poise = clamp(Math.round(m.poise), 0, 100); return; }
      super.stance(m, dt);
    }
    fell(p, i, attacker) {
      const m = i >= this.first ? this.mobs.find(q => q.slot === i) : null, q = m?.pack;
      super.fell(p, i, attacker);
      if (!m || !q || q === this.boss?.pack || !q.live || q.done) return;
      if (this.mobs.some(o => o.pack === q)) return;
      q.done = true;
      if (m.kind === 'o') { this.s.chests.push({id: ++this.e.serial, x: p.x, y: p.y + 8, opened: false, k: 'kho'}); this.e.emit('phao', p, i); }
      else { this.coins(p, 4); if (Math.random() < 0.35) this.loot(p, 1); }
    }
    bossDown(m) {
      const s = this.s, dg = s.dg;
      dg.boss = -1; dg.hint = null;
      this.judge(m);
      for (const q of [...this.mobs]) if (!q.calm) this.e.damage(q.slot, -1, 99999, {base: true, pierceArmor: true});
      this.hush(); s.marks = [];
      this.e.emit('haboss', m.p, m.slot);
      const at = this.inside(m.p.x, m.p.y + 10, 40);
      this.later.push({t: 1.4, run: () => { this.unlock(); dg.stairs = {x: at.x, y: at.y, p: 0}; this.e.emit('mocong2', at, -1); }});
      this.loot(m.p, 1); this.loot(m.p, 1); this.coins(m.p, 24);
      this.sweep = 1;
    }
    stepLoot(dt) { const f = this.fight; this.fight = null; super.stepLoot(dt); this.fight = f; }
    stepShop() {}
    stepStairs(dt) {
      const s = this.s, st = s.dg.stairs;
      if (!st) return;
      const near = this.standing().filter(h => gap(h, st) < 74).length;
      if (!near) { st.p = Math.max(0, st.p - dt); return; }
      st.p = Math.min(1, st.p + dt / (near === this.standing().length ? 1 : 4));
      if (st.p >= 1) { s.dg.hunt.task = ''; this.finish('thang'); }
    }
    stepFall(dt) {
      const dg = this.s.dg, flags = dg.flags;
      super.stepFall(dt);
      if (dg.flags >= flags || dg.result) return;
      // Everybody wakes up in the camp, or in front of the arena they fell in; the quarry got its breath back.
      const ring = !!this.ring?.on; if (ring) this.reopen();
      dg.hunt.returns = dg.flags;
      this.heroes.forEach((p, i) => { const q = this.inside(this.camp.x + (i % 4 - 1) * 46, this.camp.y + (ring ? 0 : 40) + Math.floor(i / 4) * 44, HERO); p.x = q.x; p.y = q.y; this.hero[i].prev = null; if (p.puppet) { p.puppet.x = q.x; p.puppet.y = q.y; } });
      if (ring) { if (!this.story) this.at(this.lair, 'cho'); } else for (const m of [...this.mobs]) if (!m.calm) this.forget(m);
      const b = this.boss;
      if (b && !b.gone) { b.p.hp = Math.min(b.p.maxHp * (b.stage === 3 ? 0.33 : b.stage === 2 ? 0.66 : 1), b.p.hp + b.p.maxHp * 0.1) | 0; }
      this.hush(); this.s.marks = [];
      this.e.emit('vetrai', this.camp, -1, ring ? 'cua' : '');
    }
    heard(type, at, i) {
      if (i >= 0 && i < this.first && LOUD.has(type)) this.noise[i] = this.clock;
      super.heard(type, at, i);
    }

    // ---- Friends run by the computer: they follow, they do not wake anything, they join a fight
    ally(i, dt, think) {
      const p = this.s.players[i], calm = this.mobs.filter(m => m.calm).map(m => m.p), lead = this.heroes.find(q => q.alive && !q.bot);
      const awake = this.mobs.some(m => !m.deaf && !m.yielded && !m.calm && gap(m.p, p) < 620), f = this.fight;
      if (!awake || lead && gap(lead, p) > 900) this.fight = null;
      for (const q of calm) q.alive = false;
      const act = super.ally(i, dt, think);
      for (const q of calm) q.alive = true;
      if (!this.fight) act.fire = act.skill = false;
      this.fight = f;
      return act;
    }
    // A party without a player (tests): nests, chests, whoever is caught, then the quarry.
    errand(p) {
      const s = this.s, h = s.dg.hunt;
      if (s.dg.stairs) return s.dg.stairs;
      // Once set on a chest they go all the way: the road there may lead past the edge of "near enough".
      if (!this.after || this.after.opened || !s.chests.includes(this.after)) this.after = s.chests.find(c => !c.opened && gap(c, p) < 1500);
      if (this.after) return this.after;
      if (h.known && (this.packs.filter(q => q.done).length >= 3 || h.met)) {
        if (this.boss.calm && !this.boss.lurk && gap(this.boss.p, p) < 200) this.boss.rouse(true);
        return this.boss.p;
      }
      const jobs = [...this.spots.filter(q => !q.done), ...this.packs.filter(q => !q.done && q.job)].sort((a, b) => gap(a, p) - gap(b, p));
      const near = this.mobs.filter(m => m.kind === 'o' && gap(m.p, p) < 260)[0];
      if (near?.calm) near.rouse(true);
      return jobs[0] || this.boss.p;
    }
  }
  globalThis.Hunt = Object.assign(Hunt, {QUESTS, HUNT});
})();
