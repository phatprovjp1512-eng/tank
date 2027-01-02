// Hội Thợ Săn: Chạy Bo in parties of four. A party jumps together, keeps together,
// and calls a fallen mate back with a flare while somebody still stands. Rules and bots only:
// the engine asks here (engine.party), tales.js tells the story, render.js and app.js show it.
(() => {
  'use strict';
  const RULES = {flares: 2, back: 8, shield: 2, alt: 0.6, pass: 2};
  const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

  class Squads {
    constructor(engine) {
      this.e = engine; this.s = engine.state;
      this.names = [...new Set(this.s.players.map(p => p.team).filter(Boolean))];
      this.flares = Object.fromEntries(this.names.map(t => [t, RULES.flares]));
      this.first = Object.fromEntries(this.names.map(t => [t, this.of(t).find(p => !p.bot) || this.of(t)[0]]));   // jumps first
      this.fell = {};        // team: the place it took
      this.up = this.s.players.map(() => true); this.wait = this.s.players.map(() => 0); this.at = {}; this.jumped = {}; this.orders = new Map();
      this.hear = 800;       // how far the machine-played ones know about a foe they cannot see
      this.kin = new Set();  // teams that leave ours alone, and we them (the story: those we shook awake)
      this.called = '';      // the loudspeaker reads out where this team is: everybody comes
      this.v = this.s.party = {flares: RULES.flares, left: this.names.length, all: this.names.length, back: 0, mine: '', place: 0, wait: []};
    }
    of(team) { return this.s.players.filter(p => p.team === team); }
    truce(a, b) { return this.kin.size > 0 && a !== b && (this.kin.has(a) && b === this.v.mine || this.kin.has(b) && a === this.v.mine); }
    left() { return new Set(this.s.players.filter(p => p.alive && p.team).map(p => p.team)).size; }
    place(team) { return this.of(team).some(p => p.alive) ? this.left() : this.fell[team] || this.left() + 1; }
    // Who the others keep to: the person playing, else the first one standing.
    lead(team) { let first = null; for (const p of this.s.players) { if (p.team !== team || !p.alive) continue; if (!p.bot) return p; first ??= p; } return first; }

    step(dt) {
      const s = this.s, me = this.e.tale?.me;
      s.players.forEach((p, i) => {
        if (p.alive) { this.up[i] = true; this.wait[i] = 0; return; }
        const mate = p.team && this.lead(p.team);
        if (this.up[i]) {
          this.up[i] = false;
          if (mate && this.flares[p.team] > 0) { this.flares[p.team]--; this.wait[i] = RULES.back; this.e.emit('phaohieu', mate, s.players.indexOf(mate)); }
        }
        if (!mate) { this.wait[i] = 0; if (p.team) this.fell[p.team] ??= this.left() + 1; return; }   // nobody left to fire it
        if (this.wait[i] > 0 && (this.wait[i] -= dt) <= 0) this.back(p, i, mate);
      });
      Object.assign(this.v, {flares: this.flares[me?.team] ?? 0, left: this.left(), mine: me?.team || '', place: me?.team ? this.place(me.team) : 0, wait: s.players.map((p, i) => me && p.team === me.team && !p.alive ? Math.max(0, this.wait[i]) : 0), back: me && !me.alive ? Math.max(0, this.wait[s.players.indexOf(me)]) : 0});
    }
    // Down from the sky beside a mate, canopy open, with a moment of cover.
    back(p, i, mate) {
      const e = this.e, a = Math.random() * Math.PI * 2, m = 40;
      e.revive(p, i, {x: Math.max(m, Math.min(e.worldW - m, mate.x + Math.cos(a) * 90)), y: Math.max(m, Math.min(e.worldH - m, mate.y + Math.sin(a) * 90))}, 0);
      Object.assign(p, {air: 'chute', alt: RULES.alt, vx: 0, vy: 0});
      this.up[i] = true; this.wait[i] = 0; this.cover = this.cover || new Map(); this.cover.set(p, true);
      if (e.brains?.[i]) Object.assign(e.brains[i], {drop: null, waypoint: null, post: null, goal: null, foe: null});
    }
    // Every party comes down in its own corner: of eight places, the one furthest from the others.
    places(pick) {
      const taken = [];
      for (const t of this.names) {
        const p = this.first[t], b = this.e.brains[this.s.players.indexOf(p)];
        if (!p.bot || !b) continue;
        let best = null, far = -1;
        for (let k = 0; k < 8; k++) { const q = pick(), g = taken.length ? Math.min(...taken.map(o => gap(o, q))) : 1; if (g > far) { far = g; best = q; } }
        taken.push(best); b.drop = best;
      }
    }
    landed(p) { if (this.cover?.delete(p)) p.invuln = RULES.shield; }

    // ---- What the machine-played ones do. In the sky: after the first one, then beside them.
    sky(p, i) {
      const lead = this.first[p.team];
      if (!p.team || lead === p && p.air === 'plane') return null;
      const plane = this.s.plane;
      if (p.air === 'plane') {
        if (lead.air === 'plane') return {};
        const at = this.jumped[p.team] ??= plane?.t ?? 0, k = this.of(p.team).indexOf(p);
        return {jump: !plane || plane.t >= at + 0.16 * k};
      }
      const mate = this.lead(p.team);
      if (!mate || mate === p) return null;
      const g = this.at[i] ??= {x: 0, y: 0}, a = i * 2.4;
      g.x = mate.x + Math.cos(a) * 84; g.y = mate.y + Math.sin(a) * 84;
      if (gap(p, g) < 14 + Math.hypot(p.vx || 0, p.vy || 0) * 0.4) return {};
      const to = Math.atan2(g.y - p.y, g.x - p.x);
      return {moveA: to, a: to};
    }
    // On the ground, with nobody in sight: where to go instead of roaming alone. hold: stand still there.
    wish(p, i, foe, distance) {
      if (!p.team) return null;
      const g = this.at[i] ??= {x: p.x, y: p.y}, order = this.orders.get(p), lead = this.lead(p.team);
      g.hold = false; g.pace = 0;
      if (order) { g.x = order.x; g.y = order.y; g.pace = 1; return g; }
      if (!lead || lead === p) {
        const q = this.called && this.called !== p.team && this.lead(this.called);
        if (!q) return null;
        g.x = q.x; g.y = q.y; return g;
      }
      const far = gap(p, lead);
      if (foe && distance < 560 ** 2 && far < 560) return null;      // close enough to join the fight
      g.x = lead.x; g.y = lead.y; g.hold = far < 96 + i % 3 * 34; g.pace = far > 420 ? 1.2 : far > 220 ? 1 : 0;
      // Shoulder to shoulder: give way, or whoever leads is shut in by a friend standing in the gap.
      if (far < 42) { const a = far > 1 ? Math.atan2(p.y - lead.y, p.x - lead.x) : i * 2.4; g.x = p.x + Math.cos(a) * 70; g.y = p.y + Math.sin(a) * 70; g.hold = false; }
      return g;
    }
  }
  globalThis.Squads = Object.assign(Squads, {RULES});
})();
