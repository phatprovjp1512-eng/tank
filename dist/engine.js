// Only the host steps the simulation. Everything needed to draw a frame is in state.
(() => {
  'use strict';
  const COLS = 15, ROWS = 9, TILE = 64, WIDTH = COLS * TILE, HEIGHT = ROWS * TILE;
  const RADIUS = 17, SHOT_RADIUS = 4, SHOT_SPEED = 285, TURN = 3.65;
  const DURATION = {shield: 10, speed: 8, triple: 8, rapid: 6, ghost: 4, laser: 0, seeker: 0};
  const POWERS = Object.keys(DURATION);
  const oneShot = power => power === 'laser' || power === 'seeker';
  const rand = n => Math.floor(Math.random() * n);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const heading = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
  const d2 = (p, q) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
  const cellAt = p => Math.floor(p.x / TILE) + Math.floor(p.y / TILE) * COLS;
  const center = i => ({x: (i % COLS + 0.5) * TILE, y: (Math.floor(i / COLS) + 0.5) * TILE});

  // Walls are symmetric under a half-turn. Reject each candidate pair if it
  // disconnects any floor tile or creates too many narrow dead ends.
  function maze() {
    const cells = COLS * ROWS;
    const h = new Uint8Array(COLS * (ROWS + 1));
    const v = new Uint8Array((COLS + 1) * ROWS);
    const links = Array.from({length: cells}, () => []);
    function connected() {
      let tips = 0;
      for (let i = 0; i < cells; i++) {
        const x = i % COLS, y = Math.floor(i / COLS), adjacent = links[i];
        adjacent.length = 0;
        if (x && !v[i + y]) adjacent.push(i - 1);
        if (x < COLS - 1 && !v[i + y + 1]) adjacent.push(i + 1);
        if (y && !h[i]) adjacent.push(i - COLS);
        if (y < ROWS - 1 && !h[i + COLS]) adjacent.push(i + COLS);
        if (adjacent.length < 2 && ++tips > 5) return false;
      }
      const seen = new Uint8Array(cells), queue = [0];
      seen[0] = 1;
      for (let n = 0; n < queue.length; n++) {
        for (const k of links[queue[n]]) {
          if (seen[k]) continue;
          seen[k] = 1;
          queue.push(k);
        }
      }
      return queue.length === cells;
    }

    let count = 0;
    function add(horizontal, line, start, length) {
      const bits = horizontal ? h : v;
      const indexes = [];
      for (let i = start; i < start + length; i++) {
        const index = horizontal ? line * COLS + i : i * (COLS + 1) + line;
        indexes.push(index, bits.length - 1 - index);
      }
      if (indexes.some(i => bits[i])) return;
      for (const k of indexes) bits[k] = 1;
      if (connected()) count += length * 2;
      else for (const k of indexes) bits[k] = 0;
    }
    // Break up direct lines between the starting positions.
    add(true, 3 + rand(2), 0, 2 + rand(2));
    add(false, 4 + rand(3), 0, 2 + rand(2));
    const density = 54 + rand(11);
    for (let t = 0; count < density && t < 180; t++) {
      const horizontal = Math.random() < 0.5;
      const length = 1 + rand(3);
      const line = 1 + rand((horizontal ? ROWS : COLS) - 1);
      const start = rand((horizontal ? COLS : ROWS) - length + 1);
      // Keep the first step from each spawn towards the middle open.
      if (!horizontal && (line === 2 || line === 13) &&
          ((start <= 1 && start + length > 1) || (start <= 7 && start + length > 7))) continue;
      if (horizontal && (line === 2 || line === 7) &&
          ((start <= 1 && start + length > 1) || (start <= 13 && start + length > 13))) continue;
      add(horizontal, line, start, length);
    }
    connected();
    const walls = [
      {x: 0, y: 0, w: WIDTH, h: 12}, {x: 0, y: HEIGHT - 12, w: WIDTH, h: 12},
      {x: 0, y: 12, w: 12, h: HEIGHT - 24}, {x: WIDTH - 12, y: 12, w: 12, h: HEIGHT - 24}
    ];
    for (const horizontal of [true, false]) {
      const bits = horizontal ? h : v;
      const stride = horizontal ? 1 : COLS + 1;
      for (let line = 1; line < (horizontal ? ROWS : COLS); line++) {
        let i = 0;
        const base = horizontal ? line * COLS : line;
        while (i < (horizontal ? COLS : ROWS)) {
          if (!bits[base + i * stride]) { i++; continue; }
          const from = i++;
          while (i < (horizontal ? COLS : ROWS) && bits[base + i * stride]) i++;
          const offset = line * TILE - 8;
          const a = Math.max(12, from * TILE - 8);
          const b = Math.min((horizontal ? WIDTH : HEIGHT) - 12, i * TILE + 8);
          walls.push(horizontal ? {x: a, y: offset, w: b - a, h: 16} : {x: offset, y: a, w: 16, h: b - a});
        }
      }
    }
    return {walls, links};
  }

  // Segment vs. rectangles, expanded for either a tank or projectile.
  // A simultaneous hit on both axes counts as one corner ricochet.
  function trace(walls, p, dx, dy, radius) {
    let fraction = 1, flipX = false, flipY = false;
    const ix = 1 / (dx || 1e-10), iy = 1 / (dy || 1e-10);
    for (const w of walls) {
      const x1 = (w.x - radius - p.x) * ix, x2 = (w.x + w.w + radius - p.x) * ix;
      const y1 = (w.y - radius - p.y) * iy, y2 = (w.y + w.h + radius - p.y) * iy;
      const x = Math.min(x1, x2), y = Math.min(y1, y2);
      const entry = Math.max(x, y), exit = Math.min(Math.max(x1, x2), Math.max(y1, y2));
      if (entry > fraction || entry > exit || exit < 0) continue;
      if (entry < fraction) flipX = flipY = false;
      fraction = Math.max(0, entry);
      if (x >= y) flipX = true;
      if (y >= x) flipY = true;
    }
    return {fraction, flipX, flipY};
  }

  function separateFromWalls(p, walls) {
    for (const wall of walls) {
      const dx = p.x - clamp(p.x, wall.x, wall.x + wall.w);
      const dy = p.y - clamp(p.y, wall.y, wall.y + wall.h);
      const dd = dx * dx + dy * dy;
      if (dd >= RADIUS ** 2 || !dd) continue;
      const correction = RADIUS / Math.sqrt(dd) - 1;
      p.x += dx * correction;
      p.y += dy * correction;
    }
  }

  // Breadth-first route, smoothed to the furthest waypoint the tank can reach
  // in a straight line. Steering to tile centers keeps bots out of corners.
  function waypoint(engine, p, destination, clearance = RADIUS + 2) {
    const start = cellAt(p), goal = cellAt(destination);
    if (start === goal) return destination;
    const previous = new Int16Array(COLS * ROWS).fill(-1);
    previous[start] = start;
    const queue = [start];
    for (let i = 0; i < queue.length && previous[goal] < 0; i++) {
      for (const next of engine.links[queue[i]]) {
        if (previous[next] !== -1) continue;
        previous[next] = queue[i];
        queue.push(next);
      }
    }
    for (let k = goal; k >= 0 && k !== start; k = previous[k]) {
      const q = center(k);
      if (trace(engine.state.walls, p, q.x - p.x, q.y - p.y, clearance).fraction === 1) return q;
    }
    return center(start);
  }

  // The short reticle preview and full beam share the same wall intersections.
  function laserPath(p, walls, distance = 3400, bounces = 18) {
    const points = [{x: p.x, y: p.y}];
    const cursor = {x: p.x, y: p.y};
    let dx = Math.cos(p.a), dy = Math.sin(p.a);
    for (let n = 0; n <= bounces && distance > 0.01; n++) {
      const hit = trace(walls, cursor, dx * distance, dy * distance, 2);
      const travel = hit.fraction * distance;
      cursor.x += dx * travel;
      cursor.y += dy * travel;
      points.push({...cursor});
      if (!hit.flipX && !hit.flipY) break;
      if (hit.flipX) dx *= -1;
      if (hit.flipY) dy *= -1;
      cursor.x += dx * 0.001;
      cursor.y += dy * 0.001;
      distance -= travel + 0.001;
    }
    return points;
  }

  function intersectsBeam(points, p, owner) {
    // Ignore the muzzle segment for the shooter only. Reflections can hit them.
    for (let j = owner ? 2 : 1; j < points.length; j++) {
      const q = points[j - 1];
      const dx = points[j].x - q.x, dy = points[j].y - q.y;
      const t = clamp(((p.x - q.x) * dx + (p.y - q.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      if ((p.x - q.x - dx * t) ** 2 + (p.y - q.y - dy * t) ** 2 <= (RADIUS + 2) ** 2) return true;
    }
    return false;
  }

  function think(engine, i, dt) {
    const {players, bullets, items, walls, time} = engine.state;
    const p = players[i], brain = engine.brains[i];
    brain.delay -= dt;
    brain.route -= dt;
    brain.load -= dt;
    if (brain.delay > 0) return brain.action;
    brain.delay = 0.10 + Math.random() * 0.075;
    let foe, distance = Infinity, visible = false;
    for (const q of players) {
      if (!q.alive || q === p) continue;
      const range = d2(p, q);
      const clear = q.power !== 'ghost' && range < 510 ** 2 &&
        trace(walls, p, q.x - p.x, q.y - p.y, SHOT_RADIUS + 2).fraction === 1;
      if ((clear && !visible) || (clear === visible && range < distance)) {
        foe = q;
        distance = range;
        visible = clear;
      }
    }
    const action = {};
    if (foe && visible) {
      brain.route = 0;
      brain.lastSeen = engine.clock;
      if (brain.foe !== foe) {
        brain.load = Math.max(brain.load, 0.7 + Math.random() * 0.9);
        brain.foe = foe;
        brain.error = Math.random() * 0.36 - 0.18;
      }
      const direction = Math.atan2(foe.y - p.y, foe.x - p.x);
      action.a = direction + brain.error;
      if (brain.load <= 0 && !p.cooldown) {
        action.fire = true;
        if (p.power === 'laser') {
          // Avoid a guaranteed self-hit from firing squarely into a wall.
          action.fire = false;
          for (const offset of [0, 0.04, -0.04, 0.09, -0.09, 0.15, -0.15]) {
            action.a = direction + offset;
            const points = laserPath({...p, a: action.a}, walls);
            if (!intersectsBeam(points, p, true) && intersectsBeam(points, foe, false)) {
              action.fire = true;
              break;
            }
          }
        }
        brain.load = p.power === 'rapid' ? 0.18 : 0.85 + Math.random() * 0.85;
        brain.error = Math.random() * 0.30 - 0.15;
      }
      if (distance < 140 ** 2) action.moveA = direction + Math.PI;
      else if (distance > 290 ** 2) action.moveA = direction;
      else if (brain.load > 0.75) action.moveA = direction + brain.side * Math.PI / 2;
    } else if (foe) {
      if (engine.clock - brain.lastSeen > 0.9) brain.foe = null;
      let destination = foe;
      if (!p.power) {
        let best = Math.min(distance, 250 ** 2);
        for (const item of items) {
          if (d2(p, item) >= best) continue;
          if (trace(walls, p, item.x - p.x, item.y - p.y, RADIUS).fraction < 1) continue;
          destination = item;
          best = d2(p, item);
        }
      }
      if (brain.route <= 0 || d2(p, brain.waypoint) < 4 ** 2 || brain.goal !== destination) {
        brain.waypoint = waypoint(engine, p, destination);
        brain.goal = destination;
        brain.route = 1.15;
      }
      const q = brain.waypoint;
      action.moveA = Math.atan2(q.y - p.y, q.x - p.x);
      action.to = q;
    }
    // A seeker works around corners. Launch it early enough for its lock-on.
    if (foe && p.power === 'seeker' && !p.cooldown) {
      action.a = Math.atan2(foe.y - p.y, foe.x - p.x);
      action.fire = true;
      brain.load = 3.2;
    }
    // Occasionally dodge an approaching shot, including our own ricochets.
    for (const b of bullets) {
      if ((b.owner === i && !b.bounces) || p.power === 'shield' || p.power === 'ghost') continue;
      const x = p.x - b.x, y = p.y - b.y;
      const along = (x * b.vx + y * b.vy) / SHOT_SPEED;
      const side = (x * b.vy - y * b.vx) / SHOT_SPEED;
      if (along < 0 || along > 100 || Math.abs(side) > 24 || Math.random() > 0.50) continue;
      delete action.to;
      action.moveA = Math.atan2(b.vy, b.vx) + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
      break;
    }
    action.pace = time > 48 && !visible ? 0.52 : 0.79;
    brain.action = action;
    return action;
  }

  const TANK_BY_COLOR = ['green', 'red', 'blue', 'boss'];
  const Q_SHIELD_DURATION = 5;
  const Q_SHIELD_COOLDOWN = 12;

  class Engine {
    constructor(roster, target = 5, maxHp = 3) {
      const lives = Math.max(1, Number.isInteger(maxHp) ? maxHp : 3);
      this.state = {
        players: roster.map(({name, bot, color, tankId, maxHp: pLives}, i) => {
          const ci = Number.isInteger(color) && color >= 0 && color < 4 ? color : i;
          const hp = Math.max(1, Number.isInteger(pLives) ? pLives : lives);
          return {
            name, bot: !!bot, score: 0, color: ci,
            tankId: typeof tankId === 'string' && tankId ? tankId : (TANK_BY_COLOR[ci] || 'green'),
            hp, maxHp: hp, skillTime: 0, skillCd: 0, invuln: 0
          };
        }),
        round: 0, target, events: []
      };
      this.serial = 0;
      this.clock = 0;
      this.newRound();
    }

    newRound() {
      const s = this.state;
      const next = maze();
      this.links = next.links;
      Object.assign(s, {
        walls: next.walls, items: [], bullets: [], events: [], beams: [], missiles: [],
        phase: 'countdown', time: 3, round: s.round + 1, winner: -1
      });
      this.expiry = [];
      this.itemDelay = 3 + Math.random() * 3;
      this.settle = 0.06;
      this.brains = [];
      this.fireHeld = [];
      this.waitRelease = [];
      const starts = [16, 118, 28, 106];
      // Rotate seats between rounds, keeping the first two spawns opposite.
      const mirror = (s.round - 1) % 4;
      s.players.forEach((p, i) => {
        let index = starts[i ^ mirror];
        if (s.players.length === 3) {
          index = [108, 116, 22][(i + s.round - 1) % 3];
          if (s.round % 2 === 0) index = COLS * ROWS - 1 - index;
        }
        const start = center(index);
        const facing = this.links[index].map(center).sort((p, q) => d2(p, center(67)) - d2(q, center(67)))[0];
        const a = Math.atan2(facing.y - start.y, facing.x - start.x);
        Object.assign(p, start, {
          a, body: a, alive: true, hp: p.maxHp,
          power: '', powerTime: 0, cooldown: 0,
          skillTime: 0, skillCd: 0, invuln: 0
        });
        this.brains.push({delay: 0, action: {}, load: 0, route: 0, side: rand(2) ? 1 : -1});
      });
      this.lastPower = null;
    }

    emit(type, point, player) {
      this.state.events.push({id: ++this.serial, type, x: point.x, y: point.y, player});
      this.expiry.push(this.clock + 0.28);
    }

    placeItem() {
      const {players, items} = this.state;
      if (items.length >= 3) return;
      const spots = [];
      for (let i = 0; i < COLS * ROWS; i++) {
        const q = center(i);
        if (players.some(p => p.alive && d2(p, q) < 110 ** 2) || items.some(item => d2(q, item) < 145 ** 2)) continue;
        spots.push(q);
      }
      const nearby = spots.filter(q => players.some(p => p.alive && d2(p, q) < 280 ** 2 &&
        trace(this.state.walls, p, q.x - p.x, q.y - p.y, 6).fraction === 1));
      const choices = nearby.length ? nearby : spots;
      if (!choices.length) return;
      const types = POWERS.filter(t => t !== this.lastPower && !items.some(item => item.type === t));
      this.lastPower = types[rand(types.length)];
      items.push({...choices[rand(choices.length)], type: this.lastPower});
    }

    static preview(p, walls) {
      return laserPath(p, walls, 220, 3);
    }

    // This exact movement function is shared with the predicting client.
    static movePlayer(p, input, dt, walls) {
      const x = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const y = (input.down ? 1 : 0) - (input.up ? 1 : 0);
      const moving = Number.isFinite(input.moveA) || x || y;
      if (moving) p.body = Number.isFinite(input.moveA) ? input.moveA : Math.atan2(y, x);
      if (Number.isFinite(input.a)) p.a = input.a;
      else if (Number.isFinite(input.turn)) p.a = heading(p.a + clamp(input.turn, -1, 1) * TURN * dt);
      else if (moving) p.a = p.body;
      if (moving) {
        const speed = (p.power === 'speed' ? 190 : 131) * (p.bot ? input.pace ?? 1 : 1);
        let travel = speed * dt;
        if (p.bot && input.to) travel = Math.min(travel, Math.sqrt(d2(p, input.to)));
        const dx = Math.cos(p.body), dy = Math.sin(p.body);
        for (; travel > 0; travel -= 5) {
          p.x += Math.min(5, travel) * dx;
          p.y += Math.min(5, travel) * dy;
          separateFromWalls(p, walls);
        }
      }
      p.cooldown = Math.max(0, (p.cooldown || 0) - dt);
      p.powerTime = Math.max(0, (p.powerTime || 0) - dt);
      if (!p.powerTime && !oneShot(p.power)) p.power = '';
      return p;
    }

    damage(i) {
      const p = this.state.players[i];
      if (!p.alive || p.power === 'ghost') return false;
      // Blue tank Q skill creates a 5-second energy barrier that blocks all hits until expiry.
      if (p.skillTime > 0) {
        this.emit('shield', p, i);
        return true;
      }
      if (p.invuln > 0) return false;
      if (p.power === 'shield') {
        this.emit('shield', p, i);
        p.power = '';
        p.powerTime = 0;
        return true;
      }
      p.hp = Math.max(0, (p.hp ?? 1) - 1);
      if (p.hp > 0) {
        p.invuln = 0.35;
        this.emit('hit', p, i);
        return true;
      }
      p.alive = false;
      p.power = '';
      p.powerTime = 0;
      p.skillTime = 0;
      this.emit('explode', p, i);
      return true;
    }

    shoot(p, i) {
      if (p.cooldown > 0) return;
      const {bullets, beams, missiles, walls, players} = this.state;
      const muzzle = {x: p.x + 23 * Math.cos(p.a), y: p.y + 23 * Math.sin(p.a)};
      if (oneShot(p.power)) {
        const power = p.power;
        p.power = '';
        p.powerTime = 0;
        p.cooldown = 0.48;
        this.emit(power, muzzle, i);
        if (power === 'seeker') {
          missiles.push({id: ++this.serial, x: p.x, y: p.y, a: p.a, owner: i, age: 0, target: -1});
        } else {
          const points = laserPath(p, walls);
          beams.push({points, owner: i, ttl: 0.32});
          players.forEach((q, j) => {
            if (intersectsBeam(points, q, i === j)) this.damage(j);
          });
        }
        return;
      }
      const spread = p.power === 'triple', rapid = p.power === 'rapid';
      if (bullets.filter(b => b.owner === i).length >= (rapid ? 14 : 4)) return;
      p.cooldown = spread ? 0.58 : rapid ? 0.12 : 0.36;
      for (const offset of spread ? [0, -0.21, 0.21] : [0]) {
        const a = p.a + offset;
        const shot = {
          id: ++this.serial, x: p.x, y: p.y, owner: i, age: 0, bounces: 0,
          vx: Math.cos(a) * SHOT_SPEED, vy: Math.sin(a) * SHOT_SPEED
        };
        if (rapid) shot.rapid = true;
        bullets.push(shot);
      }
      this.emit('shoot', muzzle, i);
    }

    advanceMissile(m, dt) {
      const {players, walls} = this.state;
      m.age += dt;
      if (m.age >= 15 - 1e-8) return false;
      // Free flight is harmless. At five seconds the nearest live tank,
      // including the shooter, becomes the target for the remaining flight.
      const armed = m.age >= 5 - 1e-8;
      if (armed) {
        if (!players[m.target]?.alive) {
          m.target = -1;
          let nearest = Infinity;
          players.forEach((p, i) => {
            const distance = d2(m, p);
            if (p.alive && distance < nearest) {
              nearest = distance;
              m.target = i;
            }
          });
          if (m.target < 0) return false;
          this.emit('lock', m, m.target);
        }
        const target = players[m.target];
        const clear = trace(walls, m, target.x - m.x, target.y - m.y, 6).fraction === 1;
        const q = clear ? target : waypoint(this, m, target, 6);
        m.a = Math.atan2(q.y - m.y, q.x - m.x);
      }
      const speed = armed ? 149 : 188;
      const dx = speed * dt * Math.cos(m.a), dy = speed * dt * Math.sin(m.a);
      const hit = trace(walls, m, dx, dy, 6);
      m.x += dx * hit.fraction;
      m.y += dy * hit.fraction;
      if (hit.flipX || hit.flipY) {
        if (hit.flipX) m.x -= Math.sign(dx) * 0.001;
        if (hit.flipY) m.y -= Math.sign(dy) * 0.001;
        m.a = Math.atan2(hit.flipY ? -dy : dy, hit.flipX ? -dx : dx);
        this.emit('bounce', m, m.owner);
      }
      if (armed) {
        for (let i = 0; i < players.length; i++) {
          if (d2(m, players[i]) <= (RADIUS + 6) ** 2 && this.damage(i)) return false;
        }
      }
      return true;
    }

    advanceShot(b, dt) {
      const {walls, players} = this.state;
      b.age += dt;
      if (b.age > (b.rapid ? 1.65 : 3.8)) return false;
      const dx = b.vx * dt, dy = b.vy * dt;
      const hit = trace(walls, b, dx, dy, SHOT_RADIUS);
      b.x += dx * hit.fraction;
      b.y += dy * hit.fraction;
      if (hit.flipX || hit.flipY) {
        this.emit('bounce', b, b.owner);
        if (++b.bounces > 6) return false;
        if (hit.flipX) { b.vx *= -1; b.x += Math.sign(b.vx) * 0.001; }
        if (hit.flipY) { b.vy *= -1; b.y += Math.sign(b.vy) * 0.001; }
      }
      for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!p.alive || (i === b.owner && (!b.bounces || b.age < 0.16))) continue;
        if (d2(b, p) <= (RADIUS + SHOT_RADIUS) ** 2 && this.damage(i)) return false;
      }
      return true;
    }

    tick(dt, inputs) {
      const s = this.state;
      this.clock += dt;
      while (this.expiry[0] <= this.clock) {
        s.events.shift();
        this.expiry.shift();
      }
      s.beams = s.beams.filter(b => (b.ttl -= dt) > 0);
      s.time = Math.max(0, s.time - dt);
      if (s.phase !== 'play') {
        if (s.time <= 1e-8) {
          if (s.phase === 'countdown') { s.phase = 'play'; s.time = 55; }
          else if (s.phase === 'round') this.newRound();
        }
        return;
      }

      this.itemDelay -= dt;
      if (this.itemDelay <= 0) { this.placeItem(); this.itemDelay = 5 + Math.random() * 3; }
      const controls = s.players.map((p, i) => p.bot && p.alive ? think(this, i, dt) : (inputs[i] || {}));
      s.players.forEach((p, i) => {
        if (p.skillTime > 0) p.skillTime = Math.max(0, p.skillTime - dt);
        if (p.skillCd > 0) p.skillCd = Math.max(0, p.skillCd - dt);
        if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
        if (p.alive) Engine.movePlayer(p, controls[i], dt, s.walls);
        if (p.alive && controls[i].skill && p.skillCd <= 0 && (p.tankId === 'blue' || p.color === 2)) {
          p.skillTime = Q_SHIELD_DURATION;
          p.skillCd = Q_SHIELD_COOLDOWN;
          this.emit('skill', p, i);
        }
      });
      for (let i = 0; i < s.players.length; i++) {
        const p = s.players[i];
        if (!p.alive) continue;
        for (let j = i + 1; j < s.players.length; j++) {
          const q = s.players[j];
          if (!q.alive || d2(p, q) >= (2 * RADIUS) ** 2) continue;
          const dx = q.x - p.x, dy = q.y - p.y;
          const correction = RADIUS / (Math.hypot(dx, dy) || 1) - 0.5;
          p.x -= dx * correction; p.y -= dy * correction;
          q.x += dx * correction; q.y += dy * correction;
          separateFromWalls(p, s.walls);
          separateFromWalls(q, s.walls);
        }
        const pick = s.items.findIndex(item => d2(item, p) <= 30 ** 2);
        if (pick !== -1) {
          p.power = s.items.splice(pick, 1)[0].type;
          p.powerTime = DURATION[p.power];
          // Holding down fire while collecting a single-use item must not waste it.
          this.waitRelease[i] = oneShot(p.power) && this.fireHeld[i];
          this.emit('pickup', p, i);
        }
      }
      s.players.forEach((p, i) => {
        this.fireHeld[i] = !!controls[i].fire;
        if (!this.fireHeld[i]) this.waitRelease[i] = false;
        if (p.alive && this.fireHeld[i] && !this.waitRelease[i]) this.shoot(p, i);
      });
      s.missiles = s.missiles.filter(m => this.advanceMissile(m, dt));
      s.bullets = s.bullets.filter(b => this.advanceShot(b, dt));
      const survivors = s.players.filter(p => p.alive);
      if (survivors.length <= 1) this.settle -= dt;
      if (s.time <= 1e-8 || this.settle <= 0 || !survivors.length) {
        const winner = survivors.length === 1 && survivors[0];
        if (winner) {
          winner.score++;
          s.winner = s.players.indexOf(winner);
        }
        s.phase = winner && winner.score >= s.target ? 'end' : 'round';
        s.time = s.phase === 'end' ? 0 : 2.4;
      }
    }

    step(dtSeconds, inputs = []) {
      if (!Number.isFinite(dtSeconds) || dtSeconds <= 0) return;
      // Subdivide large frames so shots cannot skip through a tank.
      let remaining = Math.min(dtSeconds, 0.25);
      while (remaining > 1e-9 && this.state.phase !== 'end') {
        const dt = Math.min(remaining, 1 / 90);
        this.tick(dt, inputs);
        remaining -= dt;
      }
    }
  }

  globalThis.Engine = Engine;
})();
