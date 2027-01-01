// "Hầm Nhập Môn": how the two of them fight in the opening, and nowhere else (school.js). The numbers are the owner's own (prototypes/hoi-tho-san/truyen/
// ham-nhap-mon.md): Nam is played, Út is a companion with a mind of her own. Nothing here changes the heroes of the main game: every number hangs on the
// two players of this one trip (p.gun, p.roll, p.mend) or on this one place (d.rules, d.weigh, d.mate).
//
//   gun     five shots, 0.3 s apart; red loads in 0.8 s and shows two cells of the way back off steel, green in 1.2 s and five
//   roll    Lướt: three cells in 0.2 s, ready again 3 s after the key; passes arrows, blows and warnings, no wall
//   unit    one shot of Nam's takes one unit of a beast's health, one of Út's 0.4
//   steel   only plates of steel throw a shot back, once; wood and stone keep it
(() => {
  'use strict';
  const T = 64, UNIT = 10, TAU = Math.PI * 2, gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), turn = a => Math.atan2(Math.sin(a), Math.cos(a));
  const PACE = 256, ROLL = {time: 0.2, speed: 960, cooldown: 3, fireDelay: 0.04, rebound: 0, flat: true, stop: true}, REACH = ROLL.time * ROLL.speed;
  const GUN = {do: {name: 'Súng gỗ đỏ', reload: 0.8, sight: 128}, xanh: {name: 'Súng gỗ xanh', reload: 1.2, sight: 320}};
  const gunFor = (k, mate) => ({mag: 5, delay: mate ? 0.8 : 0.3, reload: GUN[k].reload, life: 3, bounces: mate ? 0 : 1, speed: 470, mau: k, sight: GUN[k].sight});
  const RULES = {spike: {hero: 10, mob: 2 * UNIT}, fuse: {t: 0.6, r: 2 * T, hero: 20, mob: 4 * UNIT}}, BEAT = {cycle: 3.8, warn: 2, up: 2.8};

  // ---- What throws a shot back
  const steelOf = H => { const l = []; for (const r of Object.values(H.rooms)) for (const q of r.things) { const K = Explore.KINDS[q.k]; if (K?.thep) l.push([r.X0 + q.cx * T, r.Y0 + q.cy * T, K.w * T, K.h * T]); } return l; };
  const onSteel = (l, q, pad = 7) => l.some(([x, y, w, h]) => q.x > x - pad && q.x < x + w + pad && q.y > y - pad && q.y < y + h + pad);
  // A counter one stands behind: shots go over it. What is left of the walls for them, worked out once.
  const DA = new WeakMap(), thua = (walls, low) => { let l = DA.get(walls); if (!l || l.low !== low.length) { l = walls.filter(w => !low.some(([x, y]) => Math.abs(w.x - x) < 2 && Math.abs(w.y - y) < 2)); l.low = low.length; DA.set(walls, l); } return l; };
  // The way a shot of this gun would take: to the first wall, and off steel as far as the gun shows it.
  function path(s, p, steel, sight = p.gun?.sight || 128) {
    const walls = s.tale?.qua?.length ? thua(s.walls, s.tale.qua) : s.walls, a = {x: p.x + 23 * Math.cos(p.a), y: p.y + 23 * Math.sin(p.a)}, dx = Math.cos(p.a), dy = Math.sin(p.a), hit = Engine.kit.trace(walls, a, dx * 1500, dy * 1500, 4), b = {x: a.x + dx * 1500 * hit.fraction, y: a.y + dy * 1500 * hit.fraction}, out = {a, b, c: null, gone: false};
    if (!hit.flipX && !hit.flipY || !onSteel(steel, b)) return out; const ex = hit.flipX ? -dx : dx, ey = hit.flipY ? -dy : dy, f = {x: b.x + ex * 0.5, y: b.y + ey * 0.5}, far = Engine.kit.trace(walls, f, ex * sight, ey * sight, 4); out.c = {x: f.x + ex * sight * far.fraction, y: f.y + ey * sight * far.fraction}; return out;
  }
  // Where a dash would come down.
  const land = (s, p, a) => { const f = Engine.kit.trace(s.walls, p, Math.cos(a) * REACH, Math.sin(a) * REACH, 17).fraction; return {x: p.x + Math.cos(a) * REACH * f, y: p.y + Math.sin(a) * REACH * f, short: f < 0.98}; };

  // ---- Whether a point lies in a warning
  function inside(m, q, pad) {
    const dx = q.x - m.x, dy = q.y - m.y; if (m.k === 'lane' || m.k === 'spear') { const u = dx * Math.cos(m.a) + dy * Math.sin(m.a), v = dy * Math.cos(m.a) - dx * Math.sin(m.a); return u > -pad && u < m.l + pad && Math.abs(v) < m.r + pad; }
    const g = Math.hypot(dx, dy); return m.k === 'cone' ? g < m.r + pad && Math.abs(turn(Math.atan2(dy, dx) - m.a)) < m.w + pad / Math.max(60, g) : g < m.r + pad;
  }

  // ---- Út. She keeps herself out of the way, follows the way he has gone, and shoots only at what already goes for him. No door, no lamp, no bell
  // ever waits for her; `off` takes her out of it altogether (the test: everything can be done without her).
  class Mate {
    constructor(t, p) { this.t = t; this.d = t.d; this.p = p; this.i = t.s.players.indexOf(p); this.trail = []; this.daze = 0; this.next = 0; this.out = {moveA: undefined, pace: 0, fire: false}; this.quiet = false; this.off = false; this.was = {x: p.x, y: p.y}; this.held = 0; }
    get lead() { return this.t.me; }
    forget() { this.trail = []; this.goal = null; this.wp = null; this.stuck = 0; }
    hit() { if (this.daze > 0) return; this.daze = 1.5; this.t.emote('giat', this.p, 1.1); this.d.e.emit('trungten', this.p, this.i); }
    act(dt) {
      const p = this.p, L = this.lead, tail = this.trail[this.trail.length - 1]; this.daze = Math.max(0, this.daze - dt); this.wait = Math.max(0, (this.wait || 0) - dt);
      if (L && L !== p && !(L.skillTime > 0) && !L.away && (!tail || gap(tail, L) > T / 2) && !this.d.wetAt?.(L)) { this.trail.push({x: L.x, y: L.y}); if (this.trail.length > 60) this.trail.shift(); }
      if (this.off || this.daze > 0 || !L || L === p) return {moveA: undefined, pace: 0, fire: false, a: p.a};
      if (p.skillTime > 0) return this.out;
      if ((this.next -= dt) <= 0) { this.next = 0.1; this.out = this.think(); } return this.out;
    }
    marks() { return this.d.s.marks.filter(m => m.k !== 'spawn' && m.k !== 'puff' && m.t >= 0.18 && !m.off && !m.wall); }
    // How soon something reaches the place q, if she stands there; Infinity: never.
    danger(q, M, B) {
      let soon = Infinity; for (const m of M) if (inside(m, q, 19)) soon = Math.min(soon, m.d - m.t);
      for (const b of B) { const rx = q.x - b.x, ry = q.y - b.y, v = Math.hypot(b.vx, b.vy) || 1, u = (rx * b.vx + ry * b.vy) / v; if (u > -6 && u < 330 && Math.abs(ry * b.vx - rx * b.vy) / v < b.rad + 15) soon = Math.min(soon, u / v); }
      if (this.spiked(q, 0.4)) soon = Math.min(soon, 0.35); return soon;
    }
    spiked(q, ahead = 0) { const x = Math.floor(q.x / T), y = Math.floor(q.y / T), s = this.d.s; return this.d.plan.spikes.some(([a, b]) => a === x && b === y) && (Dungeon.spikePhase(s.time, s.dg.beat) > 0 || Dungeon.spikePhase(s.time + ahead, s.dg.beat) > 0); }
    think() {
      const d = this.d, s = d.s, p = this.p, L = this.lead, M = this.marks(), B = s.bullets.filter(b => b.foe && b.age > 0.18), now = this.danger(p, M, B), stay = {moveA: undefined, pace: 0, fire: false, a: p.a};
      if (now < Infinity) {   // out of it: aside on foot, else a dash of her own, else as far off as she gets
        let best = null; const free = (a, r) => Engine.kit.trace(s.walls, p, Math.cos(a) * r, Math.sin(a) * r, 17).fraction > 0.99, away = M.length ? Math.atan2(p.y - M[0].y, p.x - M[0].x) : 0;
        for (const r of [20, 40, 64, 92, 124]) { if (r / PACE + 0.1 > now) break; for (let k = 0; k < 12 && !best; k++) { const a = away + (k % 2 ? 1 : -1) * Math.PI / 2 + (k >> 1) * (k % 2 ? 1 : -1) * Math.PI / 6, q = {x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r}; if (free(a, r) && this.danger(q, M, B) === Infinity) best = a; } if (best !== null) return {...stay, moveA: best, pace: 1}; }
        if (!(p.skillCd > 0) && now < 0.62) for (let k = 0; k < 8; k++) { const a = away + k * Math.PI / 4, q = land(s, p, a); if (!q.short && !this.spiked(q, 0.4) && this.danger(q, M, []) === Infinity) { this.t.e.useSkill(p, this.i, {skillA: a, moveA: a}); return {...stay, moveA: a, pace: 1}; } }
        return {...stay, moveA: away, pace: 1};
      }
      const far = gap(p, L), foe = !this.quiet && far < 4 * T && !(this.wait > 0) ? this.pick() : null, a = foe ? Math.atan2(foe.p.y - p.y, foe.p.x - p.x) : p.a, out = {...stay, a, fire: !!foe};
      // After him, on the way he went.
      if (far < 2.5 * T && (far > 1.1 * T || !this.moving)) { this.moving = false; if (far < 0.8 * T && !foe) { const b = Math.atan2(p.y - L.y, p.x - L.x), q = {x: p.x + Math.cos(b) * 24, y: p.y + Math.sin(b) * 24}; if (this.danger(q, M, B) === Infinity) return {...out, moveA: b, pace: 0.5}; } return out; }
      if (far < 1.9 * T) { this.moving = false; return out; } this.moving = true; if (far > 4 * T) out.fire = false;
      while (this.trail.length > 1 && (gap(this.trail[0], p) < 26 || gap(this.trail[0], L) < 1.5 * T || this.trail.length > 2 && gap(this.trail[1], p) < gap(this.trail[0], p))) this.trail.shift();
      let to = this.trail[0] || L; if (!d.clear(p, to, 16)) to = d.leg(p, gap(to, p) > 6 ? to : L) || L;
      if (gap(this.was, p) > T / 2) { this.was = {x: p.x, y: p.y}; this.held = 0; } else if ((this.held += 0.1) > 1) { to = d.leg(p, L) || L; if (this.held > 1.6) this.trail = []; }
      const b = Math.atan2(to.y - p.y, to.x - p.x), q = {x: p.x + Math.cos(b) * 30, y: p.y + Math.sin(b) * 30}; if (this.danger(q, M, B) < 0.5 || this.barred?.(p, q)) return {...out, moveA: undefined, pace: 0}; return {...out, moveA: b, pace: 1};
    }
    // Only what is already in the fight: whatever goes for him first, then what he has hit last.
    pick() {
      const d = this.d, p = this.p, L = this.lead, l = d.mobs.filter(m => m.hot && !m.gone && !m.up && !m.guarded && !m.def.toy && !m.def.big && m.met && gap(m.p, p) < 7 * T && d.clear(p, m.p, 5)); if (!l.length) return null;
      return l.sort((a, b) => (b === this.last ? 60 : 0) - (a === this.last ? 60 : 0) + gap(a.p, L) - gap(b.p, L))[0];
    }
  }

  // ---- One trip's worth of all this
  // gear: what the two carry. nam: 'do' | 'xanh' | '' (nothing yet); lướt: whether the marks are on their hands.
  function gear(t, nam = t.bag.sung || '', luot = true) {
    const d = t.d, A = t.me, U = d.heroes.find(p => p !== A); for (const p of d.heroes) {
      const mate = p === U, k = nam && (mate ? nam === 'do' ? 'xanh' : 'do' : nam); p.swift = PACE / (131 * (Engine.statsOf(p.tankId).move || 1) * (t.e.speedMul || 1)); p.maxHp = 120; p.hp = Math.min(p.hp, 120); p.maxArmor = 30; p.armor = Math.min(p.armor, 30); p.mend = {delay: 4, rate: 10}; p.roll = luot ? ROLL : undefined;
      if (k) { p.gun = gunFor(k, mate); p.mag = 5; p.ammo = Math.min(5, p.ammo ?? 5); }
    }
    t.v.sung = nam; return U;
  }
  function begin(t, h, nam, luot) {
    const d = t.d, s = d.s, U = gear(t, nam, luot), steel = steelOf(h.H), M = U ? new Mate(t, U) : null, lit = new Set(); const low = []; for (const r of Object.values(h.H.rooms)) for (const q of r.things) if (Explore.KINDS[q.k]?.thap) low.push([r.X0 + q.cx * T, r.Y0 + q.cy * T]);   // what one stands behind and shoots over
    t.v.qua = low; d.shotWalls = low.length ? thua(s.walls, low) : null; d.rules = RULES; s.dg.beat = BEAT; t.v.thep = steel; d.mate = M; t.duo = {mate: M, steel, onHurt: null, onBeast: null}; if (t.bag.motminh && M) M.off = true;
    d.soaks = b => !b.foe && (b.owner === M?.i || !onSteel(steel, b)) && (d.e.emit('ghim', b, b.owner), true);
    // What a blow takes: the sum is always the owner's, whatever the floor or the party.
    d.weigh = (p, i, by, amount, o) => {
      if (i < d.first) { if (M && p === M.p) { if (!o.dot) M.hit(); return false; } if (h.safe) return false; t.duo.onHurt?.(p, amount); return amount; }
      const m = d.mobs.find(q => q.slot === i); if (!m) return false; const mate = by === M?.i; if (by >= 0 && by < d.first) { if (mate && (m.def.toy || m.def.big || m.guarded)) return false; const own = t.duo.onBeast?.(m, by, o); if (own !== undefined) return own; if (m.up || m.guarded) return false; if (!mate && M) M.last = m; m.met = true; return UNIT * (mate ? 0.4 : 1); }
      return m.guarded && by >= 0 ? false : amount;
    };
    // A red barrel: a ring for 0.6 s, then it goes; a pillar between keeps one safe.
    d.slowFuse = k => {
      if (lit.has(k)) return true; const q = d.plan.props[k], F = RULES.fuse, mid = {x: q.x + q.w / 2, y: q.y + q.h / 2}; lit.add(k); d.mark({k: 'circle', x: mid.x, y: mid.y, r: F.r, d: F.t}); d.e.emit('ngoino', mid, -1);
      const seen = o => !(d.plan.solid || []).some(([x, y, w, hh]) => crosses(mid, o, x, y, w, hh)); d.later.push({t: F.t, run: () => { lit.delete(k); if (s.dg.gone[k] === '1') return; d.smash(k, -1, true); d.e.emit('boom', mid, -1, 'thung'); d.heroes.forEach((p, i) => { if (p.alive && !p.away && gap(p, mid) < F.r + 6 && !(p.skillTime > 0) && seen(p)) d.e.damage(i, -1, F.hero); }); for (const m of [...d.mobs]) if (!m.def.toy && gap(m.p, mid) < F.r + m.r * 0.5 && seen(m.p)) { m.met = true; d.e.damage(m.slot, -1, F.mob, {base: true}); } d.plan.props.forEach((o, n) => { if (n !== k && s.dg.gone[n] !== '1' && o.k !== 'barrel' && gap({x: o.x + o.w / 2, y: o.y + o.h / 2}, mid) < F.r * 0.8) d.smash(n); }); }}); return true;
    };
    return M;
  }
  // Whether the line from a to b runs through a box.
  function crosses(a, b, x, y, w, h) { let lo = 0, hi = 1; const dx = b.x - a.x, dy = b.y - a.y; for (const [p, q] of [[-dx, a.x - x], [dx, x + w - a.x], [-dy, a.y - y], [dy, y + h - a.y]]) { if (!p) { if (q < 0) return false; continue; } const r = q / p; if (p < 0) lo = Math.max(lo, r); else hi = Math.min(hi, r); if (lo > hi) return false; } return true; }

  // ---- The beasts of this place, each with the beat the owner has set. They only ever go for him.
  const {Mob, MOBS, ACT} = Dungeon, LIFE = {nhot: 2, cung: 3, huc: 6};
  const BRAIN = {
    // A ring closes for a second round the place he stands on; then it jumps there, wherever he is by now.
    *nhot() {
      const p = this.p, d = this.d; for (;;) {
        yield* this.approach(230, {max: 3, los: false, speed: 78}); yield* this.rest(0.35 + Math.random() * 0.3); const q = this.target(); if (!q) { yield* this.rest(0.4); continue; } this.met = true;
        const g = gap(p, q), k = Math.min(1, 250 / (g || 1)), at = {x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k}, m = this.mark({k: 'circle', ...at, r: 40, d: 1}); yield* this.pose(ACT.wind, 1, () => this.face(Math.atan2(at.y - p.y, at.x - p.x), 9)); if (!d.free(at.x, at.y)) { const o = d.closest(at); if (o) Object.assign(at, o); }
        yield* this.leap(at.x, at.y, 0.3); d.circle(this, at.x, at.y, 40, 10, 30); d.e.emit('nhotdap', at, this.slot); this.jumps = (this.jumps || 0) + 1; yield* this.rest(0.9);
      }
    },
    // Draws for 1.2 s, sends one arrow straight, and is empty for two.
    *cung() {
      const p = this.p, d = this.d; for (;;) {
        if (!this.post) yield* this.kite(210, 380, 0.7); else yield* this.rest(0.5); if (!this.target()) { yield* this.rest(0.4); continue; } if (!this.sees()) { if (!this.post) yield* this.approach(330, {max: 1.2}); else yield* this.rest(0.4); continue; } this.met = true; d.e.emit('keocung', p, this.slot);
        const a = yield* this.aim(1.2, 620, 6, {wall: true}); this.shot(a, 430, 15, 'ten', {rad: 5, life: 2.4}); d.e.emit('ban', p, this.slot); yield* this.pose(ACT.strike, 0.22); yield* this.rest(2);
      }
    },
    // The lane locks 1.2 s before it runs, and it runs the whole way.
    *huc() {
      const p = this.p, d = this.d; yield* this.rest(this.late || 0); for (;;) {
        yield* this.approach(330, {max: 2.4, los: false}); const q = this.target(); if (!q) { yield* this.rest(0.4); continue; } this.met = true; const a = this.toward(), len = d.reach(p, a, 620, this.r * 0.8) + this.r; this.mark({k: 'lane', x: p.x, y: p.y, a, l: len, r: this.r + 4, d: 1.2}); d.e.emit('caochan', p, this.slot); yield* this.pose(ACT.wind, 1.2, () => this.face(a, 12));
        d.e.emit('huc', p, this.slot); const wall = yield* this.dash(a, 520, len, 20, {knock: 60}); if (wall) yield* this.stun(1.3); yield* this.rest(1);
      }
    }
  };
  function beast(t, kind, x, y, o = {}) { const d = t.d, m = d.spawn(kind, x, y); if (!m) return null; m.p.hp = m.p.maxHp = LIFE[kind] * UNIT; Object.defineProperty(m, 'power', {value: 1}); m.hot = true; Object.assign(m, o); const own = m.target; m.target = function () { const L = t.me; return L?.alive && !L.away ? (this.tgt = L) : own.call(this); }; m.def = {...m.def, touch: 0, gold: 0}; const brain = BRAIN[kind]; m.gen = (function* () { yield* this.pose(ACT.rise, 0.35); yield* brain.call(this); }).call(m); return m; }

  globalThis.Duo = {begin, gear, beast, path, land, onSteel, Mate, UNIT, GUN, ROLL, REACH, PACE, BEAT, RULES};
})();
