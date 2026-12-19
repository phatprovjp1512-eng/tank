// Only the host steps the simulation. Everything needed to draw a frame is in state.
// Supports both classic compact maps (15x9) and huge Battle Royale mazes (e.g. 31x21)
// with up to 12 players, 3-heart lives, Blue Q 5s shield, and a shrinking battle-royale safe zone.
(() => {
  'use strict';
  const TILE = 64;
  const RADIUS = 17, SHOT_RADIUS = 4, SHOT_SPEED = 295, TURN = 3.65;
  const DURATION = {shield: 10, speed: 8, triple: 8, rapid: 6, ghost: 4, laser: 0, seeker: 0};
  const POWERS = Object.keys(DURATION);
  // Instant pickups work on contact and never take the power slot. They stay on the
  // map when they would do nothing (full health / full armor), so nobody wastes one.
  const INSTANT = {medkit: 40, armor: Infinity, heart: 1};
  const ITEM_TYPES = [...POWERS, ...Object.keys(INSTANT)];
  // With a magazine gun, Liên Thanh fires this fast and uses no ammo while it lasts.
  const RAPID_GUN = {delay: 0.3, life: 2};
  const HEART_GRACE = 2.5;  // seconds of invulnerability after losing a heart (heart mode)
  const oneShot = power => power === 'laser' || power === 'seeker';
  const rand = n => Math.floor(Math.random() * n);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const heading = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
  const d2 = (p, q) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
  const cellAt = (p, cols, rows) =>
    clamp(Math.floor(p.x / TILE), 0, cols - 1) + clamp(Math.floor(p.y / TILE), 0, rows - 1) * cols;
  const center = (i, cols) => ({x: (i % cols + 0.5) * TILE, y: (Math.floor(i / cols) + 0.5) * TILE});

  const GRID_BUCKET = 256;
  function indexWalls(walls, worldW, worldH) {
    const gw = Math.max(1, Math.ceil(worldW / GRID_BUCKET));
    const gh = Math.max(1, Math.ceil(worldH / GRID_BUCKET));
    const buckets = Array.from({length: gw * gh}, () => []);
    const pad = RADIUS + 8;
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      const x0 = clamp(Math.floor((w.x - pad) / GRID_BUCKET), 0, gw - 1);
      const x1 = clamp(Math.floor((w.x + w.w + pad) / GRID_BUCKET), 0, gw - 1);
      const y0 = clamp(Math.floor((w.y - pad) / GRID_BUCKET), 0, gh - 1);
      const y1 = clamp(Math.floor((w.y + w.h + pad) / GRID_BUCKET), 0, gh - 1);
      for (let y = y0; y <= y1; y++) {
        const row = y * gw;
        for (let x = x0; x <= x1; x++) buckets[row + x].push(i);
      }
    }
    const grid = {gw, gh, buckets, seen: new Uint32Array(walls.length), stamp: 0};
    Object.defineProperty(walls, '_grid', {value: grid, enumerable: false, configurable: true});
    return walls;
  }

  function wallsFromGrid(cols, rows, h, v) {
    const width = cols * TILE, height = rows * TILE;
    const walls = [
      {x: 0, y: 0, w: width, h: 12}, {x: 0, y: height - 12, w: width, h: 12},
      {x: 0, y: 12, w: 12, h: height - 24}, {x: width - 12, y: 12, w: 12, h: height - 24}
    ];
    for (const horizontal of [true, false]) {
      const bits = horizontal ? h : v;
      const stride = horizontal ? 1 : cols + 1;
      for (let line = 1; line < (horizontal ? rows : cols); line++) {
        let i = 0;
        const base = horizontal ? line * cols : line;
        while (i < (horizontal ? cols : rows)) {
          if (!bits[base + i * stride]) { i++; continue; }
          const from = i++;
          while (i < (horizontal ? cols : rows) && bits[base + i * stride]) i++;
          const offset = line * TILE - 8;
          const a = Math.max(12, from * TILE - 8);
          const b = Math.min((horizontal ? width : height) - 12, i * TILE + 8);
          walls.push(horizontal ? {x: a, y: offset, w: b - a, h: 16} : {x: offset, y: a, w: 16, h: b - a});
        }
      }
    }
    return indexWalls(walls, width, height);
  }

  function buildLinks(cols, rows, h, v) {
    const cells = cols * rows;
    const links = Array.from({length: cells}, () => []);
    for (let i = 0; i < cells; i++) {
      const x = i % cols, y = Math.floor(i / cols), adjacent = links[i];
      if (x && !v[i + y]) adjacent.push(i - 1);
      if (x < cols - 1 && !v[i + y + 1]) adjacent.push(i + 1);
      if (y && !h[i]) adjacent.push(i - cols);
      if (y < rows - 1 && !h[i + cols]) adjacent.push(i + cols);
    }
    return links;
  }

  // O(N) braided mega-maze generator for 10-minute super-wide Battle Royale maps (e.g. 65x45 = 2,925 cells).
  // Guaranteed 100% connected via randomized spanning tree + open combat plazas + tactical loops.
  function megaMaze(cols, rows) {
    const cells = cols * rows;
    const h = new Uint8Array(cols * (rows + 1)).fill(1);
    const v = new Uint8Array((cols + 1) * rows).fill(1);
    const visited = new Uint8Array(cells);
    const stack = [rand(cells)];
    visited[stack[0]] = 1;

    while (stack.length) {
      const cur = stack[stack.length - 1];
      const cx = cur % cols, cy = Math.floor(cur / cols);
      const nexts = [];
      if (cx > 0 && !visited[cur - 1]) nexts.push([cur - 1, 0, cur + cy]);
      if (cx < cols - 1 && !visited[cur + 1]) nexts.push([cur + 1, 0, cur + cy + 1]);
      if (cy > 0 && !visited[cur - cols]) nexts.push([cur - cols, 1, cur]);
      if (cy < rows - 1 && !visited[cur + cols]) nexts.push([cur + cols, 1, cur + cols]);
      if (!nexts.length) { stack.pop(); continue; }
      const pick = nexts[rand(nexts.length)];
      if (pick[1]) h[pick[2]] = 0; else v[pick[2]] = 0;
      visited[pick[0]] = 1;
      stack.push(pick[0]);
    }

    // Carve open fortress courtyards/plazas across the huge map for tense Battle Royale firefights.
    const plazas = Math.max(8, Math.round(cells / 260));
    for (let p = 0; p < plazas; p++) {
      const rw = 3 + rand(3), rh = 3 + rand(3);
      const rx = 2 + rand(Math.max(1, cols - rw - 4));
      const ry = 2 + rand(Math.max(1, rows - rh - 4));
      for (let y = ry; y < ry + rh; y++) {
        for (let x = rx; x < rx + rw; x++) {
          const i = x + y * cols;
          if (x < rx + rw - 1) v[i + y + 1] = 0;
          if (y < ry + rh - 1) h[i + cols] = 0;
        }
      }
    }

    // Braid the maze: remove ~48% of internal walls so players can flank and outrun the Blue Zone.
    for (let y = 1; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (h[y * cols + x] && Math.random() < 0.48) h[y * cols + x] = 0;
      }
    }
    for (let y = 0; y < rows; y++) {
      for (let x = 1; x < cols; x++) {
        if (v[y * (cols + 1) + x] && Math.random() < 0.48) v[y * (cols + 1) + x] = 0;
      }
    }

    // Eliminate almost all dead ends so chasing/running from the storm feels fluid.
    for (let i = 0; i < cells; i++) {
      const x = i % cols, y = Math.floor(i / cols);
      const closed = [];
      let open = 0;
      if (x) { if (v[i + y]) closed.push([0, i + y]); else open++; }
      if (x < cols - 1) { if (v[i + y + 1]) closed.push([0, i + y + 1]); else open++; }
      if (y) { if (h[i]) closed.push([1, i]); else open++; }
      if (y < rows - 1) { if (h[i + cols]) closed.push([1, i + cols]); else open++; }
      if (open < 2 && closed.length && Math.random() < 0.85) {
        const pick = closed[rand(closed.length)];
        if (pick[0]) h[pick[1]] = 0; else v[pick[1]] = 0;
      }
    }

    return {walls: wallsFromGrid(cols, rows, h, v), links: buildLinks(cols, rows, h, v)};
  }

  // Open courtyard training room for Test Nhân Vật: wide central space for 8-dir running & leaps,
  // plus 4 short cover walls so players can also test wall-stuck javelins and ricochets.
  function testArena(cols, rows) {
    const h = new Uint8Array(cols * (rows + 1));
    const v = new Uint8Array((cols + 1) * rows);
    for (let x = 0; x < cols; x++) { h[x] = 1; h[rows * cols + x] = 1; }
    for (let y = 0; y < rows; y++) { v[y * (cols + 1)] = 1; v[y * (cols + 1) + cols] = 1; }
    // Four symmetrical short cover pillars leaving the center completely wide open
    const midY = Math.floor(rows / 2);
    if (cols >= 11 && rows >= 7) {
      h[2 * cols + 3] = 1; h[2 * cols + 4] = 1;
      h[(rows - 2) * cols + (cols - 4)] = 1; h[(rows - 2) * cols + (cols - 5)] = 1;
      v[midY * (cols + 1) + 4] = 1;
      v[midY * (cols + 1) + (cols - 4)] = 1;
    }
    return {walls: wallsFromGrid(cols, rows, h, v), links: buildLinks(cols, rows, h, v)};
  }

  // Walls are symmetric under a half-turn on compact/medium maps; mega-maps use O(N) braided generator.
  function maze(cols, rows) {
    if (cols * rows > 750) return megaMaze(cols, rows);
    const cells = cols * rows;
    const h = new Uint8Array(cols * (rows + 1));
    const v = new Uint8Array((cols + 1) * rows);
    const links = Array.from({length: cells}, () => []);
    const maxTips = cols <= 15 && rows <= 9 ? 5 : Math.max(10, Math.round(cells * 0.055));

    function connected() {
      let tips = 0;
      for (let i = 0; i < cells; i++) {
        const x = i % cols, y = Math.floor(i / cols), adjacent = links[i];
        adjacent.length = 0;
        if (x && !v[i + y]) adjacent.push(i - 1);
        if (x < cols - 1 && !v[i + y + 1]) adjacent.push(i + 1);
        if (y && !h[i]) adjacent.push(i - cols);
        if (y < rows - 1 && !h[i + cols]) adjacent.push(i + cols);
        if (adjacent.length < 2 && ++tips > maxTips) return false;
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
        const index = horizontal ? line * cols + i : i * (cols + 1) + line;
        indexes.push(index, bits.length - 1 - index);
      }
      if (indexes.some(i => bits[i])) return;
      for (const k of indexes) bits[k] = 1;
      if (connected()) count += length * 2;
      else for (const k of indexes) bits[k] = 0;
    }

    if (cols === 15 && rows === 9) {
      add(true, 3 + rand(2), 0, 2 + rand(2));
      add(false, 4 + rand(3), 0, 2 + rand(2));
    }
    const targetDensity = cols === 15 && rows === 9
      ? 54 + rand(11)
      : Math.round(cells * 0.34) + rand(Math.round(cells * 0.06));
    const maxTries = cols === 15 && rows === 9 ? 180 : cells * 2;
    const maxLen = cols > 15 ? 4 : 3;

    for (let t = 0; count < targetDensity && t < maxTries; t++) {
      const horizontal = Math.random() < 0.5;
      const length = 1 + rand(maxLen);
      const line = 1 + rand((horizontal ? rows : cols) - 1);
      const start = rand((horizontal ? cols : rows) - length + 1);
      if (cols === 15 && rows === 9) {
        if (!horizontal && (line === 2 || line === 13) &&
            ((start <= 1 && start + length > 1) || (start <= 7 && start + length > 7))) continue;
        if (horizontal && (line === 2 || line === 7) &&
            ((start <= 1 && start + length > 1) || (start <= 13 && start + length > 13))) continue;
      }
      add(horizontal, line, start, length);
    }
    connected();
    return {walls: wallsFromGrid(cols, rows, h, v), links};
  }

  // Segment vs. rectangles, accelerated by spatial wall grid when present.
  function trace(walls, p, dx, dy, radius) {
    let fraction = 1, flipX = false, flipY = false;
    const ix = 1 / (dx || 1e-10), iy = 1 / (dy || 1e-10);
    const check = w => {
      const x1 = (w.x - radius - p.x) * ix, x2 = (w.x + w.w + radius - p.x) * ix;
      const y1 = (w.y - radius - p.y) * iy, y2 = (w.y + w.h + radius - p.y) * iy;
      const x = Math.min(x1, x2), y = Math.min(y1, y2);
      const entry = Math.max(x, y), exit = Math.min(Math.max(x1, x2), Math.max(y1, y2));
      if (entry > fraction || entry > exit || exit < 0) return;
      if (entry < fraction) flipX = flipY = false;
      fraction = Math.max(0, entry);
      if (x >= y) flipX = true;
      if (y >= x) flipY = true;
    };
    const grid = walls._grid;
    if (grid && walls.length > 48) {
      const minX = Math.min(p.x, p.x + dx) - radius, maxX = Math.max(p.x, p.x + dx) + radius;
      const minY = Math.min(p.y, p.y + dy) - radius, maxY = Math.max(p.y, p.y + dy) + radius;
      const gx0 = clamp(Math.floor(minX / GRID_BUCKET), 0, grid.gw - 1);
      const gx1 = clamp(Math.floor(maxX / GRID_BUCKET), 0, grid.gw - 1);
      const gy0 = clamp(Math.floor(minY / GRID_BUCKET), 0, grid.gh - 1);
      const gy1 = clamp(Math.floor(maxY / GRID_BUCKET), 0, grid.gh - 1);
      const stamp = ++grid.stamp;
      const seen = grid.seen;
      for (let gy = gy0; gy <= gy1; gy++) {
        const row = gy * grid.gw;
        for (let gx = gx0; gx <= gx1; gx++) {
          const list = grid.buckets[row + gx];
          for (let k = 0; k < list.length; k++) {
            const idx = list[k];
            if (seen[idx] === stamp) continue;
            seen[idx] = stamp;
            check(walls[idx]);
          }
        }
      }
      return {fraction, flipX, flipY};
    }
    for (let i = 0; i < walls.length; i++) check(walls[i]);
    return {fraction, flipX, flipY};
  }

  function separateFromWalls(p, walls) {
    const grid = walls._grid;
    if (grid && walls.length > 48) {
      const gx = clamp(Math.floor(p.x / GRID_BUCKET), 0, grid.gw - 1);
      const gy = clamp(Math.floor(p.y / GRID_BUCKET), 0, grid.gh - 1);
      const list = grid.buckets[gy * grid.gw + gx];
      for (let k = 0; k < list.length; k++) {
        const wall = walls[list[k]];
        const dx = p.x - clamp(p.x, wall.x, wall.x + wall.w);
        const dy = p.y - clamp(p.y, wall.y, wall.y + wall.h);
        const dd = dx * dx + dy * dy;
        if (dd >= RADIUS ** 2 || !dd) continue;
        const correction = RADIUS / Math.sqrt(dd) - 1;
        p.x += dx * correction;
        p.y += dy * correction;
      }
      return;
    }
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

  // Breadth-first route, smoothed to the furthest waypoint reachable in a straight line.
  function waypoint(engine, p, destination, clearance = RADIUS + 2) {
    const {cols, rows} = engine;
    const start = cellAt(p, cols, rows), goal = cellAt(destination, cols, rows);
    if (start === goal) return destination;
    const previous = new Int16Array(cols * rows).fill(-1);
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
      const q = center(k, cols);
      if (trace(engine.state.walls, p, q.x - p.x, q.y - p.y, clearance).fraction === 1) return q;
    }
    return center(start, cols);
  }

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
    for (let j = owner ? 2 : 1; j < points.length; j++) {
      const q = points[j - 1];
      const dx = points[j].x - q.x, dy = points[j].y - q.y;
      const t = clamp(((p.x - q.x) * dx + (p.y - q.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      if ((p.x - q.x - dx * t) ** 2 + (p.y - q.y - dy * t) ** 2 <= (RADIUS + 2) ** 2) return true;
    }
    return false;
  }

  function think(engine, i, dt) {
    const {players, bullets, items, walls, time, zone} = engine.state;
    const p = players[i], brain = engine.brains[i];
    brain.delay -= dt;
    brain.route -= dt;
    brain.load -= dt;
    if (brain.delay > 0) return brain.action;
    brain.delay = 0.10 + Math.random() * 0.075;

    let foe, distance = Infinity, visible = false;
    for (const q of players) {
      if (!q.alive || q === p) continue;
      if (p.team && p.team === q.team) continue;
      const range = d2(p, q);
      const clear = q.power !== 'ghost' && range < 540 ** 2 &&
        trace(walls, p, q.x - p.x, q.y - p.y, SHOT_RADIUS + 2).fraction === 1;
      if ((clear && !visible) || (clear === visible && range < distance)) {
        foe = q;
        distance = range;
        visible = clear;
      }
    }

    const action = {};
    // Nobody in sight and the magazine is running low: swap in a fresh one now.
    if (!visible && p.mag && p.ammo <= 2 && !p.reload) action.reload = true;

    const outOfZone = zone && Math.hypot(p.x - zone.x, p.y - zone.y) > Math.max(48, zone.r - 56);
    // Low armor and nobody in sight: hold still for a moment so armor regen can refill it,
    // instead of walking straight into the next fight. Seen foes are still fought.
    const canRegen = !!statsOf(p.tankId).armorRegen && p.maxArmor > 0;
    if (canRegen && !visible && p.armor < p.maxArmor * 0.3 && !brain.resting && engine.clock - (brain.restClock || -99) > 12) {
      brain.resting = true; brain.restClock = engine.clock;
    }
    if (brain.resting && (visible || p.armor >= p.maxArmor * 0.8 || engine.clock - brain.restClock > 6)) brain.resting = false;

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
      // A blinking foe (just lost a heart) cannot be hit yet: wait instead of wasting rounds.
      if (brain.load <= 0 && !p.cooldown && !(p.reload > 0) && !(foe.invuln > 0.6)) {
        action.fire = true;
        if (p.power === 'laser') {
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
      if (outOfZone) action.moveA = Math.atan2(zone.nextY - p.y, zone.nextX - p.x);
      else if (distance < 140 ** 2) action.moveA = direction + Math.PI;
      else if (distance > 290 ** 2) action.moveA = direction;
      else if (brain.load > 0.75) action.moveA = direction + brain.side * Math.PI / 2;
    } else if (brain.resting && !outOfZone) {
      // Hidden and hurt: wait for armor to come back instead of walking into the next fight.
      brain.waypoint = null;
    } else if (foe || outOfZone) {
      if (engine.clock - brain.lastSeen > 0.9) brain.foe = null;
      let destination = outOfZone ? {x: zone.nextX, y: zone.nextY} : foe;
      if (!outOfZone) {
        let best = Math.min(distance, 290 ** 2);
        for (const item of items) {
          // Health and armor when hurt; a power only when the slot is empty.
          const wanted = item.type in INSTANT ? engine.canTake(p, item.type) &&
            (item.type === 'armor' ? p.armor < p.maxArmor * 0.5 : p.hp < p.maxHp * 0.7) : !p.power;
          if (!wanted || d2(p, item) >= best) continue;
          if (trace(walls, p, item.x - p.x, item.y - p.y, RADIUS).fraction < 1) continue;
          destination = item;
          best = d2(p, item);
        }
      }
      if (brain.route <= 0 || !brain.waypoint || d2(p, brain.waypoint) < 4 ** 2 || brain.goal !== destination) {
        brain.waypoint = waypoint(engine, p, destination);
        brain.goal = destination;
        brain.route = engine.cols > 35 ? 1.85 : 1.15;
      }
      const q = brain.waypoint;
      action.moveA = Math.atan2(q.y - p.y, q.x - p.x);
      action.to = q;
    }
    if (foe && p.power === 'seeker' && !p.cooldown) {
      action.a = Math.atan2(foe.y - p.y, foe.x - p.x);
      action.fire = true;
      brain.load = 3.2;
    }
    for (const b of bullets) {
      if ((b.owner === i && !b.bounces) || p.power === 'shield' || p.power === 'ghost' || p.skillTime > 0) continue;
      if (p.team && players[b.owner]?.team === p.team) continue;
      const x = p.x - b.x, y = p.y - b.y;
      const speed = Math.hypot(b.vx, b.vy) || SHOT_SPEED;
      const along = (x * b.vx + y * b.vy) / speed;
      const side = (x * b.vy - y * b.vx) / speed;
      if (along < 0 || along > 100 || Math.abs(side) > 24 || Math.random() > 0.50) continue;
      delete action.to;
      action.moveA = Math.atan2(b.vy, b.vx) + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
      // A bullet about to land: Lăn Né sideways when it is ready (not every time, bots miss too).
      if (SKILLS[p.tankId] && !p.skillCd && along < 70 && Math.random() < 0.6) {
        const reach = ROLL.speed * ROLL.time * 0.7;  // a roll into a nearby wall would stop short
        if (trace(walls, p, Math.cos(action.moveA) * reach, Math.sin(action.moveA) * reach, RADIUS).fraction === 1) action.skill = true;
      }
      break;
    }
    action.pace = !engine.unlimited && time > engine.roundTime - 7 && !visible ? 0.52 : 0.80;
    brain.action = action;
    return action;
  }

  // Spread up to 12 players far apart across any giant or mega maze using farthest-point selection.
  function pickSpawns(cols, rows, count, round) {
    if (cols === 15 && rows === 9 && count <= 4) {
      const starts = [16, 118, 28, 106];
      const mirror = (round - 1) % 4;
      const out = [];
      for (let i = 0; i < count; i++) {
        let index = starts[i ^ mirror];
        if (count === 3) {
          index = [108, 116, 22][(i + round - 1) % 3];
          if (round % 2 === 0) index = cols * rows - 1 - index;
        }
        out.push(index);
      }
      return out;
    }
    const stride = cols * rows > 1000 ? 2 : 1;
    const candidates = [];
    for (let y = 1; y < rows - 1; y += stride) {
      for (let x = 1; x < cols - 1; x += stride) {
        candidates.push(x + y * cols);
      }
    }
    const picked = [candidates[(round * 37 + rand(candidates.length)) % candidates.length]];
    while (picked.length < count) {
      let best = candidates[0], bestDist = -1;
      for (const cell of candidates) {
        if (picked.includes(cell)) continue;
        const p = center(cell, cols);
        let minD = Infinity;
        for (const chosen of picked) {
          const dist = d2(p, center(chosen, cols));
          if (dist < minD) minD = dist;
        }
        if (minD > bestDist) { bestDist = minD; best = cell; }
      }
      picked.push(best);
    }
    return picked;
  }

  // Default hero for a roster entry without tankId, by its color slot.
  const TANK_BY_COLOR = ['green', 'red', 'green', 'red'];
  // Guns per character: a magazine that is swapped whole.
  //   mag     rounds in a full magazine
  //   delay   seconds between two shots
  //   reload  seconds to swap in a new magazine, the same however many rounds were used;
  //           starts by itself when the magazine runs dry, or early with the reload input
  //           (R) while rounds remain; no shooting until it is done
  //   life    seconds a bullet keeps flying before it fades
  //   bounces how many times a bullet bounces off walls; 0 = it breaks on the first wall
  //   speed   bullet speed in px/s
  // Nam and Nữ are the same hero in two looks, so their rows must stay identical. Later
  // characters get their own way to attack (a javelin, a spell book...): give each its own
  // row, plus any new field it needs. Characters without an entry keep the classic gun.
  const WEAPONS = {
    red: {mag: 5, delay: 1, reload: 4, life: 6, bounces: 6, speed: SHOT_SPEED},   // Nam Súng Lục
    green: {mag: 5, delay: 1, reload: 4, life: 6, bounces: 6, speed: SHOT_SPEED}, // Nữ Tiểu Liên
    hunter: {
      type: 'javelin', mag: 0, delay: 0.30, reload: 0, life: 1.8, bounces: 0,
      speed: 350, maxSpeed: 560, chargeTime: 0.72, minDamage: 24, maxDamage: 56
    }  // Lao Thủ
  };
  // Survival stats per character, the single place to balance heroes.
  //   hp      max health; the hero dies at 0
  //   armor   max armor; soaks bullet damage before health does
  //   damage  health/armor removed by each of this hero's bullets
  //   armorRegen  optional {delay, rate}: after `delay` seconds out of combat (no shot
  //               fired, no hit taken from or dealt to a player), armor refills at
  //               `rate` points per second; any fight stops it again (off when omitted)
  // Add new characters here as they ship; unknown ids fall back to DEFAULT_STATS.
  const DEFAULT_STATS = {hp: 100, armor: 50, damage: 25};
  const CHARACTERS = {
    red: {hp: 100, armor: 50, damage: 25, armorRegen: {delay: 4, rate: 10}},     // Nam Súng Lục
    green: {hp: 100, armor: 50, damage: 25, armorRegen: {delay: 4, rate: 10}},   // Nữ Tiểu Liên
    hunter: {hp: 100, armor: 50, damage: 28, armorRegen: {delay: 4, rate: 10}}   // Lao Thủ
  };
  const statsOf = tankId => CHARACTERS[tankId] || DEFAULT_STATS;
  // Q skills per character (design doc). Lăn Né, shared by Nam and Nữ: a 0.55s roll (~176px)
  // in the move direction (aim direction when standing still). Bullets fly through the
  // roller, the gun comes back full (bullets already flying stop counting toward the
  // in-flight limit), the direction is locked once started, running into a wall stops the
  // roll on the spot, and the gun is blocked for 0.2s after the roll ends.
  // Thiên Thương Giáng (Lao Thủ): crouch windup (0.14s) -> airborne leap arc (0.56s) ->
  // ground slam AoE impact -> 0.32s pull-out recovery.
  const ROLL = {time: 0.55, speed: 320, cooldown: 10, fireDelay: 0.2};
  const LEAP = {time: 1.02, windup: 0.14, airTime: 0.56, speed: 295, maxZ: 54, cooldown: 7, radius: 78, damage: 48};
  const SKILLS = {red: 'roll', green: 'roll', hunter: 'leap'};
  const ZONE_DAMAGE = 15;  // per storm tick, ignores armor
  const CHEST_HEAL = 30;   // health restored by opening an Explore chest

  class Engine {
    // `lives` is kept for old callers: passing 1 turns on one-hit kills, like opts.oneHitKill.
    // Any other value is ignored; health and armor come from CHARACTERS.
    constructor(roster, target = 5, lives = 0, opts = {}) {
      this.oneHitKill = opts.oneHitKill === true || lives === 1;
      this.cols = Math.max(9, Number.isInteger(opts.cols) ? opts.cols : 15);
      this.rows = Math.max(7, Number.isInteger(opts.rows) ? opts.rows : 9);
      this.worldW = this.cols * TILE;
      this.worldH = this.rows * TILE;
      this.useZone = Boolean(opts.zone);
      this.gameMode = opts.mode || (this.useZone ? 'royale' : 'quick');
      this.chestGoal = Number.isInteger(opts.chests) ? opts.chests : (this.gameMode === 'explore' ? 5 : 0);
      this.speedMul = Number.isFinite(opts.speedMul) ? opts.speedMul : 1;
      // Random map pickups are off by default; pass opts.maxItems > 0 to turn them back on.
      this.maxItems = Number.isInteger(opts.maxItems) ? Math.max(0, opts.maxItems) : 0;
      // opts.items picks which pickups can spawn; opts.itemEvery = [min, max] seconds between spawns.
      const pool = Array.isArray(opts.items) ? opts.items.filter(type => ITEM_TYPES.includes(type)) : [];
      this.itemPool = pool.length ? [...new Set(pool)] : POWERS;
      const every = opts.itemEvery;
      this.itemEvery = Array.isArray(every) && every.length === 2 && every.every(Number.isFinite) &&
        every[0] > 0 && every[1] >= every[0] ? [every[0], every[1]] : null;
      // opts.hearts > 0 (Quick mode): every hero has that many hearts instead of health and
      // armor, any hit costs one heart, and losing one gives HEART_GRACE seconds of blinking
      // invulnerability during which shots fly through.
      this.hearts = Number.isInteger(opts.hearts) && opts.hearts > 0 ? Math.min(9, opts.hearts) : 0;
      this.roundTime = Number.isFinite(opts.roundTime) ? opts.roundTime : (opts.mode === 'quick' || opts.mode === 'test' ? 0 : (this.cols > 15 ? 120 : 55));
      this.unlimited = this.roundTime <= 0;

      this.state = {
        mode: this.gameMode,
        unlimited: this.unlimited,
        hearts: this.hearts,
        worldW: this.worldW, worldH: this.worldH,
        cols: this.cols, rows: this.rows,
        chestGoal: this.chestGoal, chestsOpened: 0, chests: [],
        stuckJavelins: [],
        players: roster.map(({name, bot, color, tankId, team}, i) => {
          const ci = Number.isInteger(color) && color >= 0 && color < 4 ? color : (i % 4);
          const id = typeof tankId === 'string' && tankId ? tankId : (TANK_BY_COLOR[ci] || 'green');
          const stats = statsOf(id);
          const gun = WEAPONS[id];
          return {
            name, bot: !!bot, score: 0, kills: 0, color: ci, tankId: id,
            team: typeof team === 'string' ? team : '',
            hp: this.hearts || stats.hp, maxHp: this.hearts || stats.hp,
            armor: this.hearts ? 0 : stats.armor, maxArmor: this.hearts ? 0 : stats.armor,
            skillTime: 0, skillCd: 0, invuln: 0, calm: 0, regen: false,
            ammo: gun ? gun.mag : 0, mag: gun ? gun.mag : 0, reload: 0,
            charge: 0, throwTime: 0, leapZ: 0
          };
        }),
        round: 0, target, events: []
      };
      this.serial = 0;
      this.clock = 0;
      this.newRound();
    }

    initZone() {
      if (!this.useZone) return undefined;
      const cx = this.worldW / 2, cy = this.worldH / 2;
      const mega = this.roundTime >= 300;
      const startR = Math.hypot(cx, cy) * (mega ? 1.04 : 1.06);
      const nextR = Math.min(this.worldW, this.worldH) * (mega ? 0.52 : 0.44);
      const nextX = clamp(cx + (Math.random() - 0.5) * this.worldW * 0.28, nextR * 0.65, this.worldW - nextR * 0.65);
      const nextY = clamp(cy + (Math.random() - 0.5) * this.worldH * 0.28, nextR * 0.65, this.worldH - nextR * 0.65);
      return {x: cx, y: cy, r: startR, nextX, nextY, nextR, wait: mega ? 35 : 10, shrinking: false, stage: 1};
    }

    advanceZone(dt) {
      const z = this.state.zone;
      if (!z) return;
      const mega = this.roundTime >= 300;
      if (!z.shrinking) {
        z.wait -= dt;
        if (z.wait <= 0) z.shrinking = true;
      } else {
        const shrinkDur = mega ? 42 : 14;
        const shrinkRate = Math.max(mega ? 16 : 26, (z.r - z.nextR) / shrinkDur);
        const stepR = Math.min(z.r - z.nextR, shrinkRate * dt);
        if (z.r - z.nextR > 1) {
          const t = stepR / Math.max(1, z.r - z.nextR);
          z.x += (z.nextX - z.x) * t;
          z.y += (z.nextY - z.y) * t;
          z.r -= stepR;
        } else {
          z.x = z.nextX; z.y = z.nextY; z.r = z.nextR;
          z.shrinking = false;
          z.stage++;
          z.wait = mega ? Math.max(18, 30 - z.stage * 2) : 10;
          const minR = mega ? 95 : 130;
          if (z.r > minR + 15) {
            const nextR = Math.max(minR, z.r * (mega ? 0.64 : 0.6));
            const drift = Math.max(0, z.r - nextR) * 0.65;
            const ang = Math.random() * Math.PI * 2;
            z.nextX = clamp(z.x + Math.cos(ang) * drift, 140, this.worldW - 140);
            z.nextY = clamp(z.y + Math.sin(ang) * drift, 140, this.worldH - 140);
            z.nextR = nextR;
          }
        }
      }
      const tickInterval = mega ? Math.max(1.8, 3.4 - z.stage * 0.25) : 2.6;
      this.state.players.forEach((p, i) => {
        if (!p.alive) return;
        const outside = Math.hypot(p.x - z.x, p.y - z.y) > z.r;
        if (outside) {
          this.zoneTimers[i] = (this.zoneTimers[i] || 0) + dt;
          if (this.zoneTimers[i] >= tickInterval) {
            this.zoneTimers[i] = 0;
            this.damage(i, -1, ZONE_DAMAGE, {pierceArmor: true});
          }
        } else {
          this.zoneTimers[i] = 0;
        }
      });
    }

    placeChests(avoidCells) {
      if (!this.chestGoal) return [];
      const picked = [...avoidCells];
      const candidates = [];
      for (let y = 1; y < this.rows - 1; y++) {
        for (let x = 1; x < this.cols - 1; x++) candidates.push(x + y * this.cols);
      }
      const chests = [];
      for (let k = 0; k < this.chestGoal; k++) {
        let best = candidates[0], bestDist = -1;
        for (const cell of candidates) {
          if (picked.includes(cell)) continue;
          const p = center(cell, this.cols);
          let minD = Infinity;
          for (const chosen of picked) {
            const dist = d2(p, center(chosen, this.cols));
            if (dist < minD) minD = dist;
          }
          if (minD > bestDist) { bestDist = minD; best = cell; }
        }
        picked.push(best);
        chests.push({id: ++this.serial, ...center(best, this.cols), opened: false});
      }
      return chests;
    }

    newRound() {
      const s = this.state;
      const isTest = this.gameMode === 'test';
      const next = isTest ? testArena(this.cols, this.rows) : maze(this.cols, this.rows);
      this.links = next.links;
      Object.assign(s, {
        walls: next.walls, items: [], bullets: [], events: [], beams: [], missiles: [],
        stuckJavelins: [],
        chests: [], chestsOpened: 0,
        phase: isTest ? 'play' : 'countdown', time: isTest ? 0 : 3,
        round: s.round + 1, winner: -1,
        zone: this.initZone()
      });
      this.expiry = [];
      this.itemDelay = this.itemEvery ? this.nextItemDelay() * 0.7 :
        this.useZone ? 1.5 : (this.gameMode === 'explore' ? 2.5 : 3 + Math.random() * 3);
      this.settle = 0.06;
      this.brains = [];
      this.fireHeld = [];
      this.waitRelease = [];
      this.zoneTimers = s.players.map(() => 0);

      const midX = Math.floor(this.cols / 2), midY = Math.floor(this.rows / 2);
      const testCells = [
        midX - 2 + midY * this.cols,
        midX + 3 + (midY - 1) * this.cols,
        midX + 3 + (midY + 1) * this.cols,
        midX - 3 + (midY - 2) * this.cols
      ];
      const spawns = isTest ? s.players.map((_, i) => testCells[i % testCells.length]) : pickSpawns(this.cols, this.rows, s.players.length, s.round);
      const midCell = midX + midY * this.cols;
      const midPt = center(midCell, this.cols);
      s.players.forEach((p, i) => {
        const index = spawns[i];
        const start = center(index, this.cols);
        const facing = this.links[index]
          .map(c => center(c, this.cols))
          .sort((a, b) => d2(a, midPt) - d2(b, midPt))[0];
        const a = isTest ? (i === 0 ? 0 : Math.PI) : Math.atan2(facing.y - start.y, facing.x - start.x);
        Object.assign(p, start, {
          a, body: a, alive: true, hp: p.maxHp, armor: p.maxArmor, calm: 0, regen: false,
          power: '', powerTime: 0, cooldown: 0,
          skillTime: 0, skillCd: 0, invuln: 0, ammo: p.mag, reload: 0,
          charge: 0, throwTime: 0, leapZ: 0, respawnAt: 0,
          spawnX: start.x, spawnY: start.y
        });
        delete p.rollA; delete p.leapA; delete p.leapHit;
        this.brains.push({delay: 0, action: {}, load: 0, route: 0, side: rand(2) ? 1 : -1});
      });
      if (this.chestGoal > 0) {
        const heroSpawns = spawns.filter((_, i) => !s.players[i].bot || s.players[i].team === 'hero');
        s.chests = this.placeChests(heroSpawns.length ? heroSpawns : [spawns[0]]);
      }
      this.lastPower = null;
    }

    // Live hero swap inside Test Nhân Vật mode without restarting the arena.
    switchHero(i, tankId) {
      const p = this.state.players[i];
      if (!p) return false;
      const stats = statsOf(tankId);
      const gun = WEAPONS[tankId];
      p.tankId = tankId;
      p.maxHp = this.hearts || stats.hp;
      p.hp = p.maxHp;
      p.maxArmor = this.hearts ? 0 : stats.armor;
      p.armor = p.maxArmor;
      p.mag = gun ? gun.mag : 0;
      p.ammo = p.mag;
      p.reload = 0;
      p.cooldown = 0;
      p.skillTime = 0;
      p.skillCd = 0;
      p.charge = 0;
      p.throwTime = 0;
      p.leapZ = 0;
      delete p.rollA; delete p.leapA; delete p.leapHit;
      this.emit('pickup', p, i);
      return true;
    }

    emit(type, point, player, item) {
      const event = {id: ++this.serial, type, x: point.x, y: point.y, player};
      if (item) event.item = item;
      this.state.events.push(event);
      this.expiry.push(this.clock + 0.28);
    }

    nextItemDelay() {
      const [low, high] = this.itemEvery;
      return low + Math.random() * (high - low);
    }

    // Whether walking over this item does anything for p right now.
    canTake(p, type) {
      if (type === 'medkit' || type === 'heart') return p.hp < p.maxHp;
      if (type === 'armor') return p.armor < p.maxArmor;
      return true;
    }

    takeItem(p, i, type) {
      if (type in INSTANT) {
        if (type === 'medkit' || type === 'heart') p.hp = Math.min(p.maxHp, p.hp + INSTANT[type]);
        else p.armor = Math.min(p.maxArmor, p.armor + INSTANT.armor);
        this.emit('pickup', p, i, type);
        return;
      }
      p.power = type;
      p.powerTime = DURATION[type];
      // A fresh magazine comes with Liên Thanh so it starts firing at once.
      if (type === 'rapid' && p.mag) { p.ammo = p.mag; p.reload = 0; }
      this.waitRelease[i] = oneShot(type) && this.fireHeld[i];
      this.emit('pickup', p, i, type);
    }

    placeItem() {
      const {players, items, zone} = this.state;
      if (items.length >= this.maxItems) return;
      let chosen = null;
      const total = this.cols * this.rows;
      if (total > 750) {
        for (let tries = 0; tries < 60; tries++) {
          const q = center(rand(total), this.cols);
          if (zone && Math.hypot(q.x - zone.x, q.y - zone.y) > zone.r * 0.96) continue;
          if (items.every(item => d2(item, q) > 160 ** 2) &&
              players.every(p => !p.alive || d2(p, q) > 95 ** 2)) {
            chosen = q;
            break;
          }
        }
      } else {
        const spots = [];
        for (let i = 0; i < total; i++) {
          const q = center(i, this.cols);
          if (items.every(item => d2(item, q) > 130 ** 2) &&
              players.every(p => !p.alive || d2(p, q) > 85 ** 2)) spots.push(q);
        }
        if (spots.length) chosen = spots[rand(spots.length)];
      }
      if (!chosen) return;
      const used = new Set(items.map(item => item.type));
      let pool = this.itemPool.filter(type => !used.has(type));
      if (!pool.length) pool = this.itemPool.filter(type => type !== this.lastPower);
      if (!pool.length) pool = this.itemPool;
      const type = pool[rand(pool.length)];
      this.lastPower = type;
      items.push({...chosen, type});
    }

    static preview(p, walls) {
      return laserPath(p, walls, 220, 3);
    }

    static movePlayer(p, input, dt, walls, speedMul = 1) {
      if (p.powerTime > 0) {
        p.powerTime = Math.max(0, p.powerTime - dt);
        if (!p.powerTime) p.power = '';
      }
      p.cooldown = Math.max(0, p.cooldown - dt);
      if (p.throwTime > 0) p.throwTime = Math.max(0, p.throwTime - dt);

      if (p.skillTime > 0 && Number.isFinite(p.leapA)) {
        // Thiên Thương Giáng (Lao Thủ): crouch windup -> airborne parabolic leap -> ground slam -> 0.3s recovery.
        const step = Math.min(dt, p.skillTime);
        p.skillTime = Math.max(0, p.skillTime - dt);
        const elapsed = LEAP.time - p.skillTime;
        p.body = p.leapA;
        p.a = p.leapA;
        if (elapsed >= LEAP.windup && elapsed <= LEAP.windup + LEAP.airTime) {
          const airProg = Math.max(0, Math.min(1, (elapsed - LEAP.windup) / LEAP.airTime));
          p.leapZ = Math.sin(airProg * Math.PI) * LEAP.maxZ;
          p.x += Math.cos(p.leapA) * LEAP.speed * speedMul * step;
          p.y += Math.sin(p.leapA) * LEAP.speed * speedMul * step;
          separateFromWalls(p, walls);
        } else {
          p.leapZ = 0;
        }
        if (p.skillTime <= 0) {
          p.leapZ = 0;
          delete p.leapA;
          delete p.leapHit;
        }
        return;
      }
      p.leapZ = 0;

      if (p.skillTime > 0 && Number.isFinite(p.rollA)) {
        // Lăn Né: locked direction, ignores move input, still aims; a wall stops it dead.
        const step = Math.min(dt, p.skillTime);
        p.skillTime = Math.max(0, p.skillTime - dt);
        p.body = p.rollA;
        const x = p.x + Math.cos(p.rollA) * ROLL.speed * speedMul * step;
        const y = p.y + Math.sin(p.rollA) * ROLL.speed * speedMul * step;
        p.x = x; p.y = y;
        separateFromWalls(p, walls);
        if (Math.abs(p.x - x) + Math.abs(p.y - y) > 1e-6) {
          // Hit a wall: stay pressed against it, end the roll, start the 0.2s gun delay now.
          p.skillTime = 0;
          p.rollHit = true;
          p.cooldown = Math.min(p.cooldown, ROLL.fireDelay);
        }
        if (Number.isFinite(input.a)) p.a = heading(input.a);
        return;
      }
      let vx = 0, vy = 0;
      if (Number.isFinite(input.moveA)) {
        vx = Math.cos(input.moveA);
        vy = Math.sin(input.moveA);
      } else {
        vx = Number(Boolean(input.right)) - Number(Boolean(input.left));
        vy = Number(Boolean(input.down)) - Number(Boolean(input.up));
        const length = Math.hypot(vx, vy);
        if (length) { vx /= length; vy /= length; }
      }
      const chargeSlow = p.charge > 0 ? 0.58 : 1;
      const speed = (p.power === 'speed' ? 190 : 131) * (input.pace || 1) * speedMul * chargeSlow;
      if (vx || vy) {
        p.body = Math.atan2(vy, vx);
        let dx = vx * speed * dt, dy = vy * speed * dt;
        if (input.to) {
          const step = Math.hypot(dx, dy), gap = Math.hypot(input.to.x - p.x, input.to.y - p.y);
          if (step > gap) { dx *= gap / step; dy *= gap / step; }
        }
        p.x += dx;
        p.y += dy;
        separateFromWalls(p, walls);
      }
      if (Number.isFinite(input.a)) p.a = heading(input.a);
      else if (Number.isFinite(input.turn)) p.a = heading(p.a + input.turn * TURN * dt);
      else if (vx || vy) p.a = p.body;
    }

    // Every hit goes through here so skills can hook one place later.
    // amount defaults to the attacker's bullet damage (DEFAULT_STATS without an attacker).
    // opts.pierceArmor skips armor (storm damage).
    damage(i, attacker = -1, amount, opts = {}) {
      const p = this.state.players[i];
      if (!p.alive || p.power === 'ghost') return false;
      if (p.skillTime > 0 && attacker >= 0 && (Number.isFinite(p.rollA) || (p.leapZ || 0) > 4)) return false;  // Lăn Né & airborne Thiên Thương Giáng dodge shots
      if (attacker >= 0 && attacker !== i) {
        const atk = this.state.players[attacker];
        if (atk?.team && p.team && atk.team === p.team) return false;
        if (atk) this.engage(atk);  // landing a hit keeps the shooter in combat
      }
      if (attacker >= 0) this.engage(p);  // so does being hit by a player (storm ticks do not count)
      if (p.invuln > 0) return false;
      if (p.power === 'shield') {
        this.emit('shield', p, i);
        p.power = '';
        p.powerTime = 0;
        return true;
      }
      if (!Number.isFinite(amount)) amount = statsOf(this.state.players[attacker]?.tankId).damage;
      if (this.hearts) amount = 1;  // heart mode: any hit costs exactly one heart
      if (this.oneHitKill) amount = Infinity;
      if (!opts.pierceArmor && p.armor > 0 && Number.isFinite(amount)) {
        const soaked = Math.min(p.armor, amount);
        p.armor -= soaked;
        amount -= soaked;
      }
      p.hp = Math.max(0, Number.isFinite(amount) ? Math.round(p.hp - amount) : 0);
      if (p.hp > 0) {
        p.invuln = this.hearts ? HEART_GRACE : 0.35;
        this.emit('hit', p, i);
        return true;
      }
      p.alive = false;
      p.power = '';
      p.powerTime = 0;
      p.skillTime = 0;
      p.charge = 0;
      p.leapZ = 0;
      if (this.gameMode === 'test' && p.bot) p.respawnAt = this.clock + 2.2;
      if (attacker >= 0 && attacker !== i && this.state.players[attacker]) {
        this.state.players[attacker].kills = (this.state.players[attacker].kills || 0) + 1;
      }
      this.emit('explode', p, i);
      return true;
    }

    // Out-of-combat timer: armor regen waits until calm reaches the character's delay.
    engage(p) {
      p.calm = 0;
      p.regen = false;
    }

    // Magazine swap: fixed time whatever is left; only when the magazine is not full.
    startReload(p, i) {
      const gun = WEAPONS[p.tankId];
      if (!gun || !gun.mag || !p.alive || p.reload > 0 || p.ammo >= gun.mag) return false;
      p.reload = gun.reload;
      this.emit('reload', p, i);
      return true;
    }

    // Q skill entry point: every character skill starts here.
    useSkill(p, i, input = {}) {
      const kind = SKILLS[p.tankId];
      if (!kind || p.skillCd > 0 || p.skillTime > 0) return false;
      let a = p.a;
      if (Number.isFinite(input.moveA)) a = input.moveA;
      else {
        const vx = Number(Boolean(input.right)) - Number(Boolean(input.left));
        const vy = Number(Boolean(input.down)) - Number(Boolean(input.up));
        if (vx || vy) a = Math.atan2(vy, vx);
      }
      const isTest = this.gameMode === 'test';
      if (kind === 'leap') {
        p.leapA = heading(a);
        p.a = p.leapA;
        p.leapHit = false;
        p.leapZ = 0;
        p.charge = 0;
        p.throwTime = 0;
        p.skillTime = LEAP.time;
        p.skillCd = isTest ? 2.4 : LEAP.cooldown;
        p.cooldown = Math.max(p.cooldown, LEAP.time);
        this.emit('skill', p, i);
        return true;
      }
      if (kind !== 'roll') return false;
      p.rollA = heading(a);
      p.skillTime = ROLL.time;
      p.skillCd = isTest ? 2.4 : ROLL.cooldown;
      p.cooldown = Math.max(p.cooldown, ROLL.time + ROLL.fireDelay);
      if (p.mag) { p.ammo = p.mag; p.reload = 0; }  // gun comes back full
      this.emit('skill', p, i);
      return true;
    }

    // Lao Thủ javelin launch (hold-to-charge -> release to throw; quick tap = normal javelin, full charge = faster/stronger + wind streak)
    throwJavelin(p, i, charge = 0) {
      if (p.cooldown > 0 || p.skillTime > 0) return;
      const gun = WEAPONS.hunter;
      const power = Math.max(0, Math.min(1, charge));
      const full = power >= 0.85;
      this.engage(p);
      const speed = gun.speed + (gun.maxSpeed - gun.speed) * power;
      const dmg = Math.round(gun.minDamage + (gun.maxDamage - gun.minDamage) * power);
      const muzzle = {x: p.x + 20 * Math.cos(p.a), y: p.y + 20 * Math.sin(p.a)};
      const spread = p.power === 'triple';
      for (const offset of spread ? [0, -0.18, 0.18] : [0]) {
        const a = p.a + offset;
        this.state.bullets.push({
          id: ++this.serial,
          x: p.x + 12 * Math.cos(a),
          y: p.y + 12 * Math.sin(a),
          owner: i,
          age: 0,
          bounces: 0,
          maxBounces: 0,
          life: full ? gun.life * 1.25 : gun.life,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          kind: 'javelin',
          charged: full,
          damage: dmg
        });
      }
      p.charge = 0;
      p.throwTime = 0.28;
      p.cooldown = gun.delay;
      this.emit('shoot', muzzle, i);
    }

    shoot(p, i) {
      if (p.cooldown > 0) return;
      this.engage(p);
      const gun = WEAPONS[p.tankId];
      if (gun?.type === 'javelin') {
        this.throwJavelin(p, i, p.charge || 0);
        return;
      }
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
            if (intersectsBeam(points, q, i === j)) this.damage(j, i);
          });
        }
        return;
      }
      const spread = p.power === 'triple', rapid = p.power === 'rapid';
      if (gun && gun.mag && !rapid) {
        if (p.reload > 0) return;  // swapping the magazine: no shot until it is done
        if (p.ammo <= 0) { this.startReload(p, i); return; }
      } else if (!gun && bullets.filter(b => b.owner === i).length >= (rapid ? 14 : 4)) return;
      p.cooldown = gun ? (rapid ? RAPID_GUN.delay : gun.delay) :
        (spread ? 0.58 : rapid ? 0.12 : 0.36) / Math.max(1, this.speedMul * 0.92);
      const speed = gun ? gun.speed : SHOT_SPEED;
      for (const offset of spread ? [0, -0.21, 0.21] : [0]) {
        const a = p.a + offset;
        const shot = {
          id: ++this.serial, x: p.x, y: p.y, owner: i, age: 0, bounces: 0,
          vx: Math.cos(a) * speed, vy: Math.sin(a) * speed
        };
        if (gun) shot.maxBounces = gun.bounces;
        if (rapid) shot.rapid = true;
        if (gun) shot.life = rapid ? RAPID_GUN.life : gun.life;
        bullets.push(shot);
      }
      this.emit('shoot', muzzle, i);
      if (gun && gun.mag && !rapid && --p.ammo <= 0) this.startReload(p, i);
    }

    advanceMissile(m, dt) {
      const {players, walls} = this.state;
      m.age += dt;
      if (m.age >= 15 - 1e-8) return false;
      const armed = m.age >= 5 - 1e-8;
      const ownerTeam = players[m.owner]?.team || '';
      if (armed) {
        if (!players[m.target]?.alive) {
          m.target = -1;
          let nearest = Infinity;
          players.forEach((p, i) => {
            if (ownerTeam && p.team === ownerTeam) return;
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
          if (ownerTeam && players[i].team === ownerTeam) continue;
          if (d2(m, players[i]) <= (RADIUS + 6) ** 2 && this.damage(i, m.owner)) return false;
        }
      }
      return true;
    }

    advanceShot(b, dt) {
      const {walls, players} = this.state;
      b.age += dt;
      if (b.age > (b.life || (b.rapid ? 1.65 : 3.8))) return false;
      const dx = b.vx * dt, dy = b.vy * dt;
      const hit = trace(walls, b, dx, dy, SHOT_RADIUS);
      b.x += dx * hit.fraction;
      b.y += dy * hit.fraction;
      if (hit.flipX || hit.flipY) {
        this.emit('bounce', b, b.owner);
        if (b.kind === 'javelin') {
          const list = this.state.stuckJavelins || (this.state.stuckJavelins = []);
          list.push({id: ++this.serial, x: b.x, y: b.y, a: Math.atan2(b.vy, b.vx), ttl: 5.5});
          if (list.length > 24) list.shift();
          return false;
        }
        if (++b.bounces > (b.maxBounces ?? 6)) return false;  // a straight shot breaks on the wall
        if (hit.flipX) { b.vx *= -1; b.x += Math.sign(b.vx) * 0.001; }
        if (hit.flipY) { b.vy *= -1; b.y += Math.sign(b.vy) * 0.001; }
      }
      const ownerTeam = players[b.owner]?.team || '';
      for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!p.alive || (i === b.owner && (!b.bounces || b.age < 0.16))) continue;
        if (ownerTeam && p.team === ownerTeam && i !== b.owner) continue;
        if (d2(b, p) <= (RADIUS + SHOT_RADIUS) ** 2 && this.damage(i, b.owner, b.damage)) return false;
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
      if (s.stuckJavelins?.length) {
        s.stuckJavelins = s.stuckJavelins.filter(j => (j.ttl -= dt) > 0);
      }
      if (s.phase === 'play' && this.unlimited) {
        s.time += dt;
      } else {
        s.time = Math.max(0, s.time - dt);
      }
      if (s.phase !== 'play') {
        if (s.time <= 1e-8) {
          if (s.phase === 'countdown') {
            s.phase = 'play';
            s.time = this.unlimited ? 0 : this.roundTime;
            if (this.useZone) {
              const initialLoot = this.roundTime >= 300 ? Math.min(18, this.maxItems) : Math.min(5, this.maxItems);
              for (let k = 0; k < initialLoot; k++) this.placeItem();
            } else if (this.gameMode === 'explore') {
              for (let k = 0; k < Math.min(6, this.maxItems); k++) this.placeItem();
            }
          } else if (s.phase === 'round') this.newRound();
        }
        return;
      }

      this.advanceZone(dt);
      this.itemDelay -= dt;
      if (this.maxItems > 0 && this.itemDelay <= 0) {
        this.placeItem();
        this.itemDelay = this.itemEvery ? this.nextItemDelay() : this.useZone ? (this.roundTime >= 300 ? 4 + Math.random() * 2.5 : 2.5 + Math.random() * 2) :
          this.gameMode === 'explore' ? 5 + Math.random() * 3 :
          this.speedMul > 1 ? 2.8 + Math.random() * 2.2 : 5 + Math.random() * 3;
      }
      const isTest = this.gameMode === 'test';
      const controls = s.players.map((p, i) => {
        if (!p.bot || !p.alive) return inputs[i] || {};
        if (isTest) {
          // Training dummies pace gently and face the player without firing lethal shots
          const hero = s.players[0];
          const a = hero ? Math.atan2(hero.y - p.y, hero.x - p.x) : p.a;
          const sway = Math.sin(this.clock * 1.4 + i * 2.1);
          return i === 2 ? {a, moveA: sway >= 0 ? Math.PI / 2 : -Math.PI / 2, pace: 0.42} : {a};
        }
        return think(this, i, dt);
      });
      s.players.forEach((p, i) => {
        if (isTest && p.bot && !p.alive && p.respawnAt > 0 && this.clock >= p.respawnAt) {
          p.alive = true;
          p.hp = p.maxHp;
          p.armor = p.maxArmor;
          p.x = p.spawnX ?? p.x;
          p.y = p.spawnY ?? p.y;
          p.invuln = 0.4;
          p.respawnAt = 0;
          this.emit('pickup', p, i);
        }
        if (p.skillCd > 0) p.skillCd = Math.max(0, p.skillCd - dt);
        if (p.alive && controls[i].skill) this.useSkill(p, i, controls[i]);
        if (p.alive && controls[i].reload) this.startReload(p, i);
        if (p.reload > 0) {
          p.reload = Math.max(0, p.reload - dt);
          if (!p.reload) { p.ammo = p.mag; this.emit('reloaded', p, i); }
        }
        if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
        const regen = statsOf(p.tankId).armorRegen;
        if (p.alive) p.calm = Math.min(60, (p.calm || 0) + dt);
        p.regen = !!(p.alive && regen && p.armor < p.maxArmor && p.calm >= regen.delay);
        if (p.regen) p.armor = Math.min(p.maxArmor, p.armor + regen.rate * dt);
        if (p.alive) Engine.movePlayer(p, controls[i], dt, s.walls, this.speedMul);
        // Thiên Thương Giáng (Lao Thủ) ground slam AoE trigger right upon landing!
        if (p.alive && Number.isFinite(p.leapA) && !p.leapHit && (LEAP.time - p.skillTime) >= LEAP.windup + LEAP.airTime) {
          p.leapHit = true;
          this.emit('slam', p, i);
          s.players.forEach((q, j) => {
            if (j === i || !q.alive) return;
            if (p.team && q.team && p.team === q.team) return;
            if (d2(p, q) <= LEAP.radius * LEAP.radius) this.damage(j, i, LEAP.damage);
          });
        }
        if (p.rollHit) { delete p.rollHit; this.emit('bounce', p, i); }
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
        const pick = s.items.findIndex(item => d2(item, p) <= 30 ** 2 && this.canTake(p, item.type));
        if (pick !== -1) this.takeItem(p, i, s.items.splice(pick, 1)[0].type);
        // Explore mode: heroes open golden Treasure Chests for a heal + progress (no power gift).
        if (s.chests.length && p.team !== 'mob') {
          for (const chest of s.chests) {
            if (!chest.opened && d2(chest, p) <= 34 ** 2) {
              chest.opened = true;
              s.chestsOpened++;
              p.hp = Math.min(p.maxHp, p.hp + CHEST_HEAL);
              this.emit('chest', chest, i);
            }
          }
        }
      }
      s.players.forEach((p, i) => {
        const held = !!controls[i].fire;
        this.fireHeld[i] = held;
        if (!held) this.waitRelease[i] = false;
        const gun = WEAPONS[p.tankId];
        if (gun?.type === 'javelin') {
          if (!p.alive || p.skillTime > 0) { p.charge = 0; return; }
          if (held && !this.waitRelease[i] && p.cooldown <= 0) {
            p.charge = Math.min(1, (p.charge || 0) + dt / gun.chargeTime);
          } else if (!held && p.charge > 0) {
            this.throwJavelin(p, i, p.charge);
          }
          return;
        }
        if (p.alive && held && !this.waitRelease[i]) this.shoot(p, i);
      });
      s.missiles = s.missiles.filter(m => this.advanceMissile(m, dt));
      s.bullets = s.bullets.filter(b => this.advanceShot(b, dt));

      if (isTest) return;

      if (this.gameMode === 'explore') {
        const heroes = s.players.filter(p => p.team === 'hero' || (!p.team && !p.bot));
        const heroesAlive = heroes.filter(p => p.alive);
        const mobsDown = s.players.filter(p => p.team === 'mob' && p.alive).length === 0;
        const allChests = this.chestGoal > 0 && s.chestsOpened >= this.chestGoal;
        const heroVictory = heroesAlive.length > 0 && (allChests || mobsDown);
        const heroDefeat = heroesAlive.length === 0 || (!this.unlimited && s.time <= 1e-8);
        if (heroVictory || heroDefeat) this.settle -= dt;
        if (this.settle <= 0 || heroDefeat) {
          if (heroVictory) {
            heroes.forEach(h => h.score++);
            const lead = heroes[0];
            s.winner = s.players.indexOf(lead);
            s.phase = lead.score >= s.target ? 'end' : 'round';
          } else {
            const mobIdx = s.players.findIndex(p => p.team === 'mob');
            if (mobIdx >= 0) { s.players[mobIdx].score++; s.winner = mobIdx; }
            s.phase = mobIdx >= 0 && s.players[mobIdx].score >= s.target ? 'end' : 'round';
          }
          s.time = s.phase === 'end' ? 0 : 2.6;
        }
        return;
      }

      const survivors = s.players.filter(p => p.alive);
      if (survivors.length <= 1) this.settle -= dt;
      if ((!this.unlimited && s.time <= 1e-8) || this.settle <= 0 || !survivors.length) {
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
      let remaining = Math.min(dtSeconds, 0.25);
      while (remaining > 1e-9 && this.state.phase !== 'end') {
        const dt = Math.min(remaining, 1 / 90);
        this.tick(dt, inputs);
        remaining -= dt;
      }
    }
  }

  Engine.WEAPONS = WEAPONS;
  Engine.CHARACTERS = CHARACTERS;
  Engine.statsOf = statsOf;
  Engine.SKILLS = SKILLS;
  Engine.ROLL = ROLL;
  Engine.LEAP = LEAP;
  Engine.ITEMS = {duration: DURATION, instant: INSTANT, rapidGun: RAPID_GUN};
  Engine.HEART_GRACE = HEART_GRACE;
  if (typeof window !== 'undefined') window.Engine = Engine;
  if (typeof global !== 'undefined') global.Engine = Engine;
})();
