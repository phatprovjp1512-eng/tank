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

  // Unit move direction from an input: moveA (touch stick, bots) or the WASD/arrow keys.
  function moveVector(input) {
    if (Number.isFinite(input.moveA)) return [Math.cos(input.moveA), Math.sin(input.moveA)];
    let vx = Number(Boolean(input.right)) - Number(Boolean(input.left));
    let vy = Number(Boolean(input.down)) - Number(Boolean(input.up));
    const length = Math.hypot(vx, vy);
    if (length) { vx /= length; vy /= length; }
    return [vx, vy];
  }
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

  // Walls are symmetric under a half-turn on compact/medium maps; mega-maps use O(N) braided generator.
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

  // ---------------------------------------------------------------------------------------------
  // Map layouts, one per mode. A map is still a grid of 64 px cells with thin walls on the cell
  // edges, so bots path on cells, every cell can be reached and bullets bounce the same way. On
  // top of that every cell has a terrain letter (state.terrain, one letter per cell, row by row):
  //   .  the theme's own ground  g grass  d dirt  r road or lane  s sand  f wooden floor (indoors)
  //   t  stone tiles             c carpet x bridge over water
  //   b  bush: whoever stands in it is hidden from foes further than BUSH.sight, until they
  //      shoot, use a skill or get hit (then seen for BUSH.reveal seconds)
  //   w  shallow water: walking through it is slower (WATER.slow); bullets fly over it
  // Landmarks name the places of a map ({name, x, y, r} in px) for the big map and for the
  // "you are entering" banner.
  const TERRAIN = '.gdrsftcxbw';
  const BUSH = {sight: 120, reveal: 1.2};
  // Cổng dịch chuyển (teleport gates, always in pairs): a hero whose centre comes within `enter`
  // px of a gate steps out of its partner; a bullet within `shot` px flies on out of the partner,
  // same speed and direction. Nobody (no bullet) goes back in before getting `leave` px away from
  // the gate it came out of, and a hero waits `cooldown` s between two trips. Heroes in the air
  // (leap, sky dive) or in a dash fly over.
  const PORTAL = {enter: 16, shot: 12, leave: 40, cooldown: 0.5, max: 8};
  const WATER = {slow: 0.62};

  function grid(cols, rows, fill = '.') {
    return {cols, rows, h: new Uint8Array(cols * (rows + 1)), v: new Uint8Array((cols + 1) * rows),
      t: new Array(cols * rows).fill(fill), base: fill, marks: [], spots: {}, name: ''};
  }
  // Wall on the top edge of cell (x, y) / on its left edge (the border is always a wall).
  function wallTop(g, x, y, on = 1) { if (x >= 0 && x < g.cols && y > 0 && y < g.rows) g.h[y * g.cols + x] = on; }
  function wallLeft(g, x, y, on = 1) { if (y >= 0 && y < g.rows && x > 0 && x < g.cols) g.v[y * (g.cols + 1) + x] = on; }
  // Along grid line y from vertex x0 to vertex x1, or along grid line x from vertex y0 to y1.
  function lineH(g, y, x0, x1, on = 1) { for (let x = Math.min(x0, x1); x < Math.max(x0, x1); x++) wallTop(g, x, y, on); }
  function lineV(g, x, y0, y1, on = 1) { for (let y = Math.min(y0, y1); y < Math.max(y0, y1); y++) wallLeft(g, x, y, on); }
  // Walls all around cells x0..x1, y0..y1 (inclusive), and no walls inside.
  function walled(g, x0, y0, x1, y1) {
    open(g, x0, y0, x1, y1);
    lineH(g, y0, x0, x1 + 1); lineH(g, y1 + 1, x0, x1 + 1);
    lineV(g, x0, y0, y1 + 1); lineV(g, x1 + 1, y0, y1 + 1);
  }
  function open(g, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (x > x0) wallLeft(g, x, y, 0);
      if (y > y0) wallTop(g, x, y, 0);
    }
  }
  // Opens one side ('n', 's', 'w', 'e') of cell (x, y).
  function doorway(g, x, y, side) {
    if (side === 'n') wallTop(g, x, y, 0);
    else if (side === 's') wallTop(g, x, y + 1, 0);
    else if (side === 'w') wallLeft(g, x, y, 0);
    else wallLeft(g, x + 1, y, 0);
  }
  const cellOk = (g, x, y) => x >= 0 && y >= 0 && x < g.cols && y < g.rows;
  function paint(g, x0, y0, x1, y1, ch) {
    for (let y = Math.max(0, y0); y <= Math.min(g.rows - 1, y1); y++) {
      for (let x = Math.max(0, x0); x <= Math.min(g.cols - 1, x1); x++) g.t[x + y * g.cols] = ch;
    }
  }
  const ground = (g, x, y) => cellOk(g, x, y) ? g.t[x + y * g.cols] : '';
  function mark(g, name, x, y, r = 3) {
    g.marks.push({name, x: Math.round((x + 0.5) * TILE), y: Math.round((y + 0.5) * TILE), r: Math.round(r * TILE)});
  }

  // A layout drawn as text at double resolution: cells at odd rows and columns, '-' a wall on a
  // horizontal grid line, '|' on a vertical one, anything at even/even a corner. Cell letters are
  // terrain letters (space means the theme ground). Placed with its top-left at cell (ox, oy).
  function stamp(g, lines, ox = 0, oy = 0) {
    lines.forEach((line, L) => {
      for (let C = 0; C < line.length; C++) {
        const ch = line[C];
        if (L % 2 && C % 2) {
          const x = ox + (C - 1) / 2, y = oy + (L - 1) / 2;
          if (cellOk(g, x, y)) g.t[x + y * g.cols] = TERRAIN.includes(ch) && ch !== ' ' ? ch : '.';
        } else if (L % 2 === 0 && C % 2) {
          if (ch === '-') wallTop(g, ox + (C - 1) / 2, oy + L / 2);
        } else if (L % 2 && C % 2 === 0) {
          if (ch === '|') wallLeft(g, ox + C / 2, oy + (L - 1) / 2);
        }
      }
    });
  }

  // Mirror copies. 'x': left-right, 'y': top-bottom, 'point': half a turn. Walls are joined
  // (a wall on either side stays), terrain is copied from the side that differs from the ground.
  // Landmarks are not copied: name each place after mirroring.
  function mirror(g, how) {
    const {cols, rows, base} = g;
    const cellPair = (x, y) => how === 'x' ? [cols - 1 - x, y] : how === 'y' ? [x, rows - 1 - y] : [cols - 1 - x, rows - 1 - y];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const [mx, my] = cellPair(x, y), a = x + y * cols, b = mx + my * cols;
      if (a >= b) continue;
      if (g.t[a] === base && g.t[b] !== base) g.t[a] = g.t[b];
      else if (g.t[a] !== base) g.t[b] = g.t[a];
    }
    // Wall on the top of (x, y) mirrors to the top/bottom of the mirrored cell.
    for (let y = 1; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (!g.h[y * cols + x]) continue;
      const mx = how === 'y' ? x : cols - 1 - x, my = how === 'x' ? y : rows - y;
      g.h[my * cols + mx] = 1;
    }
    for (let y = 0; y < rows; y++) for (let x = 1; x < cols; x++) {
      if (!g.v[y * (cols + 1) + x]) continue;
      const mx = how === 'y' ? x : cols - x, my = how === 'x' ? y : rows - 1 - y;
      g.v[my * (cols + 1) + mx] = 1;
    }
  }

  // Knocks down walls until every cell can be reached: each time a random wall between a reached
  // cell and one that is not, and its mirror images too when the map is symmetric (how: 'x', 'y',
  // 'point' or 'xy' for both axes).
  function connect(g, how = '') {
    const {cols, rows} = g, cells = cols * rows;
    for (let guard = 0; guard < cells; guard++) {
      const links = buildLinks(cols, rows, g.h, g.v);
      const seen = new Uint8Array(cells), queue = [g.start ?? Math.floor(cells / 2)];
      seen[queue[0]] = 1;
      for (let n = 0; n < queue.length; n++) for (const k of links[queue[n]]) if (!seen[k]) { seen[k] = 1; queue.push(k); }
      if (queue.length === cells) return;
      const options = [];
      for (let i = 0; i < cells; i++) {
        if (!seen[i]) continue;
        const x = i % cols, y = Math.floor(i / cols);
        if (x > 0 && !seen[i - 1]) options.push(['v', y * (cols + 1) + x]);
        if (x < cols - 1 && !seen[i + 1]) options.push(['v', y * (cols + 1) + x + 1]);
        if (y > 0 && !seen[i - cols]) options.push(['h', i]);
        if (y < rows - 1 && !seen[i + cols]) options.push(['h', i + cols]);
      }
      if (!options.length) return;
      const [kind, index] = options[rand(options.length)];
      (kind === 'h' ? g.h : g.v)[index] = 0;
      if (how) {
        const pair = mirrorEdge(g, kind, index, how);
        for (const [k, j] of pair) (k === 'h' ? g.h : g.v)[j] = 0;
      }
    }
  }
  function mirrorEdge(g, kind, index, how) {
    const {cols, rows} = g, out = [];
    const ways = how === 'xy' ? ['x', 'y', 'point'] : [how];
    for (const w of ways) {
      if (kind === 'h') {
        const x = index % cols, y = Math.floor(index / cols);
        const mx = w === 'y' ? x : cols - 1 - x, my = w === 'x' ? y : rows - y;
        out.push(['h', my * cols + mx]);
      } else {
        const x = index % (cols + 1), y = Math.floor(index / (cols + 1));
        const mx = w === 'y' ? x : cols - x, my = w === 'x' ? y : rows - 1 - y;
        out.push(['v', my * (cols + 1) + mx]);
      }
    }
    return out;
  }

  // A pair of teleport gates between cells (ax, ay) and (bx, by) (see PORTAL).
  function gate(g, ax, ay, bx, by) {
    if (cellOk(g, ax, ay) && cellOk(g, bx, by) && (g.portals ||= []).length < PORTAL.max) {
      g.portals.push([ax + ay * g.cols, bx + by * g.cols]);
    }
  }

  function finish(g, how = '') {
    connect(g, how);
    return {walls: wallsFromGrid(g.cols, g.rows, g.h, g.v), links: buildLinks(g.cols, g.rows, g.h, g.v),
      terrain: g.t.join(''), landmarks: g.marks.slice(0, 48).map(({name, x, y, r}) => ({name, x, y, r})),
      name: g.name, spots: g.spots, portals: g.portals || [], theme: g.theme || ''};
  }

  // Đấu Đội: three lanes like a team battle arena. The top-left quarter is drawn here and copied
  // to the other three, so both teams and both side lanes are the same. Bases at the left and
  // right edges (x 0-1 and 19-20, rows 3-7), a lane along the top, the middle and the bottom, a
  // jungle with bushes between them, and a river down the middle column crossed by three bridges.
  const TEAM_QUARTER = [
    '+-+-+-+-+-+-+-+-+-+-+-',
    '|r r r r r r r r r r x',
    '+ + +-+-+ +-+-+-+ +-+ ',
    '|r r|. b b . . . b b w',
    '+ + + + + + + + + + + ',
    '|r r|. . .|. . . . .|w',
    '+ + + + + + +-+-+ + + ',
    '|t t|. . b|. . . . .|w',
    '+ + + + + + + + + + + ',
    '|t t . . b b b . . . w',
    '+ + + +-+-+-+ +-+-+ + ',
    '|t t r r r r r r r r x'
  ];
  // More Đấu Đội maps, one picked for each match: a walled keep in the middle with a bush at its
  // heart, and a swamp with plank bridges over slow water. Bases stay open at the two edges.
  const TEAM_LAYOUTS = [
    {name: 'Thung Lũng Ba Đường', quarter: TEAM_QUARTER, marks: (g, mid, lane, cols, rows) => {
      for (const x of [mid - 5, mid + 5]) {
        mark(g, 'Đường Trên', x, 0, 4);
        mark(g, 'Đường Giữa', x, lane, 3);
        mark(g, 'Đường Dưới', x, rows - 1, 4);
      }
      for (const y of [2, rows - 3]) {
        mark(g, 'Rừng Xanh', 5, y, 2.5);
        mark(g, 'Rừng Đỏ', cols - 6, y, 2.5);
      }
      mark(g, 'Cầu Giữa', mid, lane, 1.2);
      mark(g, 'Sông', mid, 2, 1.5);
      mark(g, 'Sông', mid, rows - 3, 1.5);
    }},
    {name: 'Pháo Đài Giữa', quarter: [
      '+-+-+-+-+-+-+-+-+-+-+-',
      '|r r r r r r r r r r r',
      '+ + +-+-+-+ + +-+-+ + ',
      '|r r . b b . .|. b b .',
      '+ + + + + +-+ + + + + ',
      '|r r|. b . . .|. . . .',
      '+ + + + + + + + +-+-+ ',
      '|t t . . .|. . .|t t t',
      '+ + +-+-+ + + + + + + ',
      '|t t . . b b . .|t t t',
      '+ + + + +-+-+ + + +-+ ',
      '|t t r r r r r r t t|b'
    ], marks: (g, mid, lane, cols, rows) => {
      mark(g, 'Pháo Đài', mid, lane, 2.5);
      for (const x of [mid - 5, mid + 5]) {
        mark(g, 'Đường Trên', x, 0, 4);
        mark(g, 'Đường Dưới', x, rows - 1, 4);
      }
      mark(g, 'Đường Giữa', mid - 6, lane, 2);
      mark(g, 'Đường Giữa', mid + 6, lane, 2);
      for (const y of [1, rows - 2]) {
        mark(g, 'Bụi Rậm', 4, y, 1.5);
        mark(g, 'Bụi Rậm', cols - 5, y, 1.5);
      }
    }},
    {name: 'Đầm Lầy Sương', quarter: [
      '+-+-+-+-+-+-+-+-+-+-+-',
      '|r r r r . .|b b . . .',
      '+ + +-+-+ + + + +-+-+ ',
      '|r r . . . . w w b w x',
      '+ + + + + + + + + + + ',
      '|r r|. b . w w w w w x',
      '+ + + + + + + + + + + ',
      '|t t . b . w b w w w x',
      '+ + + +-+ + +-+-+ + + ',
      '|t t . . . w x x x x x',
      '+ + + + + + + + + + + ',
      '|t t r r x x x w|w w x'
    ], marks: (g, mid, lane, cols, rows) => {
      mark(g, 'Cầu Gỗ', mid, lane, 2);
      for (const [x, y] of [[mid - 4, 3], [mid + 4, 3], [mid - 4, rows - 4], [mid + 4, rows - 4]]) mark(g, 'Đảo Nhỏ', x, y, 1);
      for (const x of [mid - 5, mid + 5]) {
        mark(g, 'Đường Trên', x, 0, 4);
        mark(g, 'Đường Dưới', x, rows - 1, 4);
      }
      mark(g, 'Đầm Lầy', mid - 3, 1, 2);
      mark(g, 'Đầm Lầy', mid + 3, rows - 2, 2);
    }},
    // A space station: the reactor in the middle shuts the middle lane; a pair of gates goes
    // through it, and one more pair on each side swaps the top lane for the bottom one.
    {name: 'Trạm Không Gian', theme: 'space', gates: [[5, 1, 5, 9], [15, 1, 15, 9], [8, 5, 12, 5]], quarter: [
      '+-+-+-+-+-+-+-+-+-+-+-',
      '|r r r r r r r r r r r',
      '+ + + +-+-+ + +-+-+-+ ',
      '|r r . . . t . .|. . .',
      '+ + + + + + + + + + + ',
      '|r r|. b b . . . . . .',
      '+ + + + + + +-+-+ + + ',
      '|t t . . . . . .|. . .',
      '+ + + + + + + + + +-+ ',
      '|t t . b . . . . .|t t',
      '+ + + + +-+-+ + + + + ',
      '|t t r r r r r r t|t b'
    ], marks: (g, mid, lane, cols, rows) => {
      mark(g, 'Lò Phản Ứng', mid, lane, 2);
      for (const x of [mid - 5, mid + 5]) {
        mark(g, 'Hành Lang Trên', x, 0, 4);
        mark(g, 'Hành Lang Dưới', x, rows - 1, 4);
      }
      for (const x of [5, cols - 6]) mark(g, 'Cổng Đổi Đường', x, lane, 1);
      mark(g, 'Khoang Xanh', 3, lane, 1.5);
      mark(g, 'Khoang Đỏ', cols - 4, lane, 1.5);
    }}
  ];
  let lastTeamLayout = -1;
  function teamMap(cols, rows, kind) {
    if (!Number.isInteger(kind)) {
      kind = rand(TEAM_LAYOUTS.length);
      if (kind === lastTeamLayout) kind = (kind + 1 + rand(TEAM_LAYOUTS.length - 1)) % TEAM_LAYOUTS.length;
    }
    lastTeamLayout = kind;
    const look = TEAM_LAYOUTS[kind % TEAM_LAYOUTS.length], g = grid(cols, rows);
    stamp(g, look.quarter);
    mirror(g, 'x');
    mirror(g, 'y');
    g.name = look.name;
    g.theme = look.theme || '';
    look.marks(g, Math.floor(cols / 2), Math.floor(rows / 2), cols, rows);
    for (const [ax, ay, bx, by] of look.gates || []) gate(g, ax, ay, bx, by);
    return finish(g, 'xy');
  }

  // Bắn Nhau Nhanh: small arenas drawn by hand for bouncing bullets, one quarter each (copied to
  // all four), plus the random maze now and then. Spawns stay at the four corners (pickSpawns).
  const QUICK_LAYOUTS = [
    {name: 'Pháo Đài', quarter: [
      '+-+-+-+-+-+-+-+-',
      '|. . . . .|. . .',
      '+ + +-+-+ + + + ',
      '|. . .|. . .|. .',
      '+ + + + +-+ + + ',
      '|. .|. . . . . .',
      '+-+ + + + + +-+ ',
      '|. . .|b . .|t t',
      '+ + +-+ + + + + ',
      '|. . . . b . t t'
    ]},
    {name: 'Ngã Tư', quarter: [
      '+-+-+-+-+-+-+-+-',
      '|. . . . . .|. .',
      '+ + + +-+ +-+ + ',
      '|. . .|t t t|. .',
      '+ + + + + + + +-',
      '|. . .|t b t|. .',
      '+ +-+ +-+-+-+ + ',
      '|. . . . . . . c',
      '+-+ + + + + + + ',
      '|. . . . . . c c'
    ]},
    {name: 'Hai Bờ Sông', quarter: [
      '+-+-+-+-+-+-+-+-',
      '|. . . .|. . . w',
      '+ + +-+ + + + + ',
      '|. . . . .|. . x',
      '+ +-+ + + +-+ + ',
      '|. .|. . . . b|w',
      '+ + + +-+-+ + + ',
      '|. .|. . . .|. w',
      '+ +-+ + +-+ + + ',
      '|. . . b . . . x'
    ]},
    {name: 'Ba Hành Lang', quarter: [
      '+-+-+-+-+-+-+-+-',
      '|. . . . .|. . .',
      '+ + + + +-+ + + ',
      '|. . .|. . .|. .',
      '+ + + + + + + + ',
      '|. . . .|. . . .',
      '+ +-+-+ +-+-+-+-',
      '|. . . .|. . . .',
      '+ + + + + + + + ',
      '|. . b . .|. b t'
    ]},
    {name: 'Lô Cốt', quarter: [
      '+-+-+-+-+-+-+-+-',
      '|. . . . . . .|.',
      '+ + +-+ + +-+ + ',
      '|. . .|. .|. . .',
      '+ + + + + + + + ',
      '|. . . b . . . .',
      '+ + +-+ + +-+ + ',
      '|. . .|. .|. . .',
      '+-+ + + + + + +-',
      '|. . . .|. . . t'
    ]},
    // Gates (see PORTAL), given as [ax, ay, bx, by] over the whole 15x9 map, in mirrored pairs.
    {name: 'Trạm Dịch Chuyển', gates: [[3, 3, 11, 5], [11, 3, 3, 5]], quarter: [
      '+-+-+-+-+-+-+-+-',
      '|. . . . . .|. .',
      '+ + +-+-+ + + + ',
      '|. . . . . . . .',
      '+ + + + +-+-+ + ',
      '|. .|. . . . . .',
      '+ + + + + + +-+ ',
      '|. .|. t . .|t t',
      '+ + + + + + + + ',
      '|. . . . . .|t b'
    ]},
    {name: 'Phế Tích Hai Cổng', theme: 'ruins', gates: [[1, 3, 13, 3], [1, 5, 13, 5]], quarter: [
      '+-+-+-+-+-+-+-+-',
      '|. . . .|. . . .',
      '+ + + + + +-+ + ',
      '|. . . . . . b .',
      '+ +-+ + +-+ + + ',
      '|. . .|. . . . .',
      '+ + + + + + +-+-',
      '|g t|. . b . . .',
      '+ + + +-+ + + + ',
      '|g . . . . . . .'
    ]},
    {name: 'Mê Cung Gương'}
  ];
  // A maze dug in one quarter and copied to the other three: as tight as the random maze, but
  // fair from every corner.
  function mirrorMaze(cols, rows) {
    const g = grid(cols, rows), qx = Math.floor((cols - 1) / 2), qy = Math.floor((rows - 1) / 2);
    for (let y = 0; y <= qy; y++) for (let x = 0; x <= qx; x++) {
      if (x) wallLeft(g, x, y, 1);
      if (y) wallTop(g, x, y, 1);
    }
    const seen = new Set([0]), stack = [[0, 0]];
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy])
        .filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx <= qx && ny <= qy && !seen.has(nx + ',' + ny));
      if (!next.length) { stack.pop(); continue; }
      const [nx, ny] = next[rand(next.length)];
      if (nx !== x) wallLeft(g, Math.max(x, nx), y, 0); else wallTop(g, x, Math.max(y, ny), 0);
      seen.add(nx + ',' + ny);
      stack.push([nx, ny]);
    }
    // Thin it out to the random maze's density: loops everywhere, no long dead ends.
    const edges = [];
    for (let y = 0; y <= qy; y++) for (let x = 0; x <= qx; x++) {
      if (x && g.v[y * (cols + 1) + x]) edges.push(['v', x, y]);
      if (y && g.h[y * cols + x]) edges.push(['h', x, y]);
    }
    edges.sort(() => Math.random() - 0.5);
    const keep = 13 + rand(3);
    for (const [kind, x, y] of edges.slice(keep)) (kind === 'v' ? wallLeft : wallTop)(g, x, y, 0);
    // The corner spawn stays roomy.
    wallLeft(g, 1, 1, 0); wallLeft(g, 2, 1, 0); wallTop(g, 1, 1, 0); wallTop(g, 1, 2, 0);
    mirror(g, 'x');
    mirror(g, 'y');
    g.name = 'Mê Cung Gương';
    return finish(g, 'xy');
  }
  function quickMap(cols, rows, pick) {
    if (cols !== 15 || rows !== 9 || pick >= QUICK_LAYOUTS.length) {
      const m = maze(cols, rows);
      return {...m, terrain: '.'.repeat(cols * rows), landmarks: [], name: 'Mê Cung Ngẫu Nhiên', spots: {}};
    }
    const layout = QUICK_LAYOUTS[pick];
    if (!layout.quarter) return mirrorMaze(cols, rows);
    const g = grid(cols, rows);
    stamp(g, layout.quarter);
    mirror(g, 'x');
    mirror(g, 'y');
    g.name = layout.name;
    g.theme = layout.theme || '';
    for (const [ax, ay, bx, by] of layout.gates || []) gate(g, ax, ay, bx, by);
    return finish(g, 'xy');
  }


  // Hỗn Chiến: a desert arena for a free-for-all. One quarter is built at random and copied to
  // the other three, so no spawn is better than another. Three looks: a colosseum with a tiled
  // centre and ruins, an oasis with ponds, and a thorn field thick with shrubs.
  const ARENA_KINDS = [
    {name: 'Đấu Trường Cát', centre: 'plaza', pieces: 5, bushes: 2, ponds: 0},
    {name: 'Ốc Đảo', centre: 'pond', pieces: 4, bushes: 2, ponds: 1},
    {name: 'Rừng Gai', centre: 'grove', pieces: 3, bushes: 5, ponds: 0},
    // With teleport gates: old stone ruins whose corner gates lead to the opposite corner, and a
    // space station whose reactor sits in the middle with gates across from edge to edge.
    {name: 'Phế Tích Cổng Đá', centre: 'plaza', pieces: 5, bushes: 3, ponds: 0, theme: 'ruins', gates: 'corners'},
    {name: 'Trạm Năng Lượng', centre: 'core', pieces: 4, bushes: 1, ponds: 0, theme: 'space', gates: 'edges'}
  ];
  function arenaMap(cols, rows, kind = ARENA_KINDS[rand(ARENA_KINDS.length)]) {
    const g = grid(cols, rows), cx = (cols - 1) / 2, cy = (rows - 1) / 2;
    const qx = Math.floor(cx), qy = Math.floor(cy);  // quarter: x 0..qx, y 0..qy (centre lines included)
    const used = new Set();
    const take = (x, y) => used.add(x + ',' + y);
    const free = (x0, y0, x1, y1) => {
      for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (used.has(x + ',' + y)) return false;
      return x0 >= 1 && y0 >= 1 && x1 <= qx - 1 && y1 <= qy - 1;
    };
    // Centre: tiles in a rough circle, then the centre feature.
    for (let y = 0; y <= qy; y++) for (let x = 0; x <= qx; x++) {
      const d = Math.hypot((x - cx) / 1.25, y - cy);
      if (d < 3.2) { paint(g, x, y, x, y, kind.centre === 'grove' ? 'g' : 't'); take(x, y); }
    }
    // Gate cells stay clear of cover (they are added after the mirror).
    const gateCells = kind.gates === 'corners' ? [[2, 2]] : kind.gates === 'edges' ? [[qx, 1], [1, qy]] : [];
    for (const [x, y] of gateCells) { paint(g, x, y, x, y, 't'); take(x, y); }
    if (kind.centre === 'core') {
      // The reactor: walls round the middle 3x3 with a door in each side, a bush at its heart.
      lineH(g, qy - 1, qx - 1, qx);
      lineV(g, qx - 1, qy - 1, qy);
      paint(g, qx, qy, qx, qy, 'b');
    } else if (kind.centre === 'plaza') {
      // Four broken pillars around the middle.
      lineH(g, qy - 1, qx - 2, qx - 1);
      lineV(g, qx - 2, qy - 1, qy);
    } else if (kind.centre === 'pond') {
      paint(g, qx - 1, qy - 1, qx, qy, 'w');
      paint(g, qx, qy, qx, qy, 't');
    } else {
      paint(g, qx - 2, qy - 1, qx - 1, qy - 1, 'b');
      paint(g, qx, qy - 2, qx, qy - 2, 'b');
    }
    // Cover pieces in the quarter.
    const shapes = ['I', 'I', 'L', 'U', 'T'];
    for (let n = 0, tries = 0; n < kind.pieces + Math.floor(cols / 12) && tries < 80; tries++) {
      const shape = shapes[rand(shapes.length)];
      const x = 1 + rand(Math.max(1, qx - 3)), y = 1 + rand(Math.max(1, qy - 2));
      if (shape === 'I') {
        const horizontal = rand(2), len = 2 + rand(2);
        const x1 = horizontal ? x + len - 1 : x, y1 = horizontal ? y : y + len - 1;
        if (!free(x, y, x1, y1)) continue;
        if (horizontal) lineH(g, y, x, x + len); else lineV(g, x, y, y + len);
        for (let k = 0; k < len; k++) take(horizontal ? x + k : x, horizontal ? y : y + k);
      } else if (shape === 'L') {
        if (!free(x, y, x + 1, y + 1)) continue;
        lineH(g, y, x, x + 2); lineV(g, rand(2) ? x : x + 2, y, y + 2);
        take(x, y); take(x + 1, y); take(x, y + 1); take(x + 1, y + 1);
      } else if (shape === 'U') {
        // A small ruin: walls on three sides of a 2x2 block, a pillar of sand inside.
        if (!free(x, y, x + 1, y + 1)) continue;
        walled(g, x, y, x + 1, y + 1);
        doorway(g, x + rand(2), y + 1, 's');
        doorway(g, rand(2) ? x : x + 1, y, 'n');
        paint(g, x, y, x + 1, y + 1, 't');
        for (let k = 0; k < 4; k++) take(x + k % 2, y + (k >> 1));
      } else {
        if (!free(x, y, x + 2, y + 1)) continue;
        lineH(g, y + 1, x, x + 3); lineV(g, x + 1, y + 1, y + 2);
        for (let k = 0; k < 3; k++) take(x + k, y + 1);
      }
      n++;
    }
    // Shrub patches and ponds where nothing stands yet.
    for (let n = 0, tries = 0; n < kind.bushes + 1 && tries < 60; tries++) {
      const x = 1 + rand(Math.max(1, qx - 2)), y = 1 + rand(Math.max(1, qy - 1));
      if (used.has(x + ',' + y)) continue;
      const w = 1 + rand(2), h = 1 + rand(2);
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
        if (xx < qx && yy < qy && !used.has(xx + ',' + yy)) { paint(g, xx, yy, xx, yy, 'b'); take(xx, yy); }
      }
      n++;
    }
    for (let n = 0, tries = 0; n < kind.ponds && tries < 60; tries++) {
      const x = 1 + rand(Math.max(1, qx - 3)), y = 1 + rand(Math.max(1, qy - 2));
      if (!free(x, y, x + 1, y)) continue;
      paint(g, x, y, x + 1, y, 'w');
      take(x, y); take(x + 1, y);
      n++;
    }
    // A sand road around the centre and dunes of dirt here and there.
    for (let y = 0; y <= qy; y++) for (let x = 0; x <= qx; x++) {
      const d = Math.hypot((x - cx) / 1.25, y - cy);
      if (d >= 3.2 && d < 4.1 && ground(g, x, y) === '.') paint(g, x, y, x, y, 'r');
    }
    mirror(g, 'x');
    mirror(g, 'y');
    g.name = kind.name;
    g.theme = kind.theme || '';
    mark(g, kind.centre === 'pond' ? 'Hồ Giữa' : kind.centre === 'grove' ? 'Lùm Cây' : kind.centre === 'core' ? 'Lò Phản Ứng' : 'Sân Giữa', qx, qy, 3);
    const far = (x, y) => [cols - 1 - x, rows - 1 - y];
    if (kind.gates === 'corners') {
      gate(g, 2, 2, ...far(2, 2));
      gate(g, cols - 3, 2, ...far(cols - 3, 2));
    } else if (kind.gates === 'edges') {
      gate(g, qx, 1, ...far(qx, 1));
      gate(g, 1, qy, ...far(1, qy));
    }
    return finish(g, 'xy');
  }

  // Thám Hiểm: a dungeon of rooms joined by corridors, the rest dug out as narrow catacombs.
  // Heroes start together in the entrance hall; the treasure lies in the rooms furthest from it
  // and the guards wait in the rooms.
  // Floor 1 a castle dungeon, floor 2 a cave of glowing mushrooms and pools, floor 3 an old
  // tomb of tiled halls and carpets. hall/treasure/floors: terrain of those rooms; pools: rooms
  // flooded; fungus: one bush per that many cells in the catacombs.
  const DUNGEON_FLOORS = [
    {name: 'Hầm Ngục', hall: 't', treasure: 'c', floors: ['f', 'c'], pools: 1, pool: 'Hồ Ngầm', fungus: 60,
      rooms: ['Phòng Lính Gác', 'Kho Vũ Khí', 'Thư Viện Cổ', 'Nhà Nguyện', 'Phòng Tra Khảo', 'Hầm Rượu', 'Xưởng Rèn']},
    {name: 'Hang Nấm', hall: 't', treasure: 'c', floors: ['d'], pools: 3, pool: 'Suối Ngầm', fungus: 24, cave: true,
      rooms: ['Vườn Nấm', 'Ổ Nhện', 'Hang Dơi', 'Mỏ Pha Lê', 'Hang Gió', 'Trại Thợ Mỏ']},
    {name: 'Lăng Mộ Cổ', hall: 't', treasure: 'c', floors: ['t'], pools: 0, pool: '', fungus: 120, pillars: true,
      rooms: ['Phòng Ngai', 'Điện Thờ', 'Hầm Quan Tài', 'Sảnh Tượng', 'Phòng Bích Họa', 'Mộ Tướng Quân']}
  ];
  function dungeonMap(cols, rows, floor = 1) {
    const g = grid(cols, rows);
    g.h.fill(1); g.v.fill(1);
    const rooms = [], inRoom = new Int16Array(cols * rows).fill(-1);
    const target = Math.max(6, Math.round(cols * rows / 52));
    for (let tries = 0; tries < 400 && rooms.length < target; tries++) {
      const w = 3 + rand(cols > 20 ? 4 : 3), h = 3 + rand(rows > 14 ? 3 : 2);
      const x0 = 1 + rand(cols - w - 1), y0 = 1 + rand(rows - h - 1);
      const gap = tries < 200 ? 2 : 1;  // well apart first, then squeeze a few more in
      if (rooms.some(r => x0 <= r.x1 + gap && x0 + w - 1 >= r.x0 - gap && y0 <= r.y1 + gap && y0 + h - 1 >= r.y0 - gap)) continue;
      const room = {x0, y0, x1: x0 + w - 1, y1: y0 + h - 1, cx: x0 + Math.floor(w / 2), cy: y0 + Math.floor(h / 2)};
      rooms.push(room);
      open(g, room.x0, room.y0, room.x1, room.y1);
      for (let y = room.y0; y <= room.y1; y++) for (let x = room.x0; x <= room.x1; x++) inRoom[x + y * cols] = rooms.length - 1;
    }
    const dug = new Uint8Array(cols * rows);
    rooms.forEach(r => { for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) dug[x + y * cols] = 1; });
    // Knock out the wall between two neighbouring cells.
    const join = (a, b) => {
      const ax = a % cols, ay = Math.floor(a / cols), bx = b % cols, by = Math.floor(b / cols);
      if (ay === by) wallLeft(g, Math.max(ax, bx), ay, 0); else wallTop(g, ax, Math.max(ay, by), 0);
    };
    const corridor = (r, s) => {
      let x = r.cx, y = r.cy;
      const flip = rand(2);
      const steps = [];
      const goX = () => { while (x !== s.cx) { const nx = x + Math.sign(s.cx - x); steps.push([x, y, nx, y]); x = nx; } };
      const goY = () => { while (y !== s.cy) { const ny = y + Math.sign(s.cy - y); steps.push([x, y, x, ny]); y = ny; } };
      if (flip) { goX(); goY(); } else { goY(); goX(); }
      for (const [x0, y0, x1, y1] of steps) {
        join(x0 + y0 * cols, x1 + y1 * cols);
        dug[x1 + y1 * cols] = 1;
      }
    };
    // Rooms joined like a tree (closest first), plus a few loops.
    const linked = [0], left = rooms.map((_, k) => k).slice(1);
    while (left.length) {
      let best = null, bestD = Infinity;
      for (const a of linked) for (const b of left) {
        const d = Math.abs(rooms[a].cx - rooms[b].cx) + Math.abs(rooms[a].cy - rooms[b].cy);
        if (d < bestD) { bestD = d; best = [a, b]; }
      }
      corridor(rooms[best[0]], rooms[best[1]]);
      linked.push(best[1]);
      left.splice(left.indexOf(best[1]), 1);
    }
    for (let k = 0; k < 2 + rand(2) && rooms.length > 3; k++) corridor(rooms[rand(rooms.length)], rooms[rand(rooms.length)]);
    // Catacombs: every cell nobody dug yet becomes part of a winding passage.
    for (let start = 0; start < cols * rows; start++) {
      if (dug[start]) continue;
      const stack = [start];
      dug[start] = 1;
      let joined = false;
      while (stack.length) {
        const cur = stack[stack.length - 1], x = cur % cols, y = Math.floor(cur / cols);
        const next = [];
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
          const n = nx + ny * cols;
          if (!dug[n]) next.push(n);
          else if (!joined && inRoom[n] < 0 && !rand(3)) { join(cur, n); joined = true; }
        }
        if (!next.length) { stack.pop(); continue; }
        const pick = next[rand(next.length)];
        join(cur, pick);
        dug[pick] = 1;
        stack.push(pick);
      }
    }
    // Fewer dead ends in the catacombs.
    for (let i = 0; i < cols * rows; i++) {
      if (inRoom[i] >= 0) continue;
      const x = i % cols, y = Math.floor(i / cols);
      const links = buildLinks(cols, rows, g.h, g.v)[i];
      if (links.length > 1 || rand(3) === 0) continue;
      const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => x + dx >= 0 && y + dy >= 0 && x + dx < cols && y + dy < rows &&
        !links.includes(x + dx + (y + dy) * cols));
      if (opts.length) { const [dx, dy] = opts[rand(opts.length)]; join(i, x + dx + (y + dy) * cols); }
    }
    // Rooms get their jobs: the entrance hall is the room closest to a corner, the treasure
    // rooms are the ones furthest from it.
    const corner = [[0, 0], [cols - 1, 0], [0, rows - 1], [cols - 1, rows - 1]][rand(4)];
    const byCorner = rooms.map((r, k) => k).sort((a, b) =>
      Math.hypot(rooms[a].cx - corner[0], rooms[a].cy - corner[1]) - Math.hypot(rooms[b].cx - corner[0], rooms[b].cy - corner[1]));
    const hall = rooms[byCorner[0]];
    const far = rooms.map((r, k) => k).filter(k => rooms[k] !== hall)
      .sort((a, b) => Math.hypot(rooms[b].cx - hall.cx, rooms[b].cy - hall.cy) - Math.hypot(rooms[a].cx - hall.cx, rooms[a].cy - hall.cy));
    // Each floor of a run looks and plays a little differently (DUNGEON_FLOORS).
    const look = DUNGEON_FLOORS[(floor - 1) % DUNGEON_FLOORS.length];
    paint(g, hall.x0, hall.y0, hall.x1, hall.y1, look.hall);
    mark(g, 'Sảnh Vào', hall.cx, hall.cy, Math.max(2, (hall.x1 - hall.x0) / 2 + 1));
    const names = [...look.rooms].sort(() => Math.random() - 0.5);
    const treasure = far.slice(0, Math.min(3, far.length));
    let pools = 0;
    far.forEach((k, n) => {
      const r = rooms[k], radius = Math.max(2, (r.x1 - r.x0) / 2 + 1);
      if (treasure.includes(k)) {
        paint(g, r.x0, r.y0, r.x1, r.y1, look.treasure);
        mark(g, 'Kho Báu', r.cx, r.cy, radius);
      } else if (pools < look.pools && r.x1 - r.x0 >= 3 && r.y1 - r.y0 >= 2) {
        pools++;
        paint(g, r.x0, r.y0, r.x1, r.y1, look.floors[0]);
        // A pond with a ragged shore, never touching the room's walls.
        const rx = (r.x1 - r.x0) / 2, ry = (r.y1 - r.y0) / 2, mx = (r.x0 + r.x1) / 2, my = (r.y0 + r.y1) / 2;
        for (let y = r.y0 + 1; y < r.y1; y++) for (let x = r.x0 + 1; x < r.x1; x++) {
          if (((x - mx) / rx) ** 2 + ((y - my) / ry) ** 2 < 0.75 + Math.random() * 0.35) g.t[x + y * cols] = 'w';
        }
        if (!g.t.slice(0).some((c, i) => c === 'w' && inRoom[i] === k)) g.t[r.cx + r.cy * cols] = 'w';
        mark(g, look.pool, r.cx, r.cy, radius);
      } else {
        paint(g, r.x0, r.y0, r.x1, r.y1, look.floors[n % look.floors.length]);
        // A throne room gets a carpet down the middle and pillars either side.
        if (look.pillars && r.x1 - r.x0 >= 3 && r.y1 - r.y0 >= 2) {
          paint(g, r.x0, r.cy, r.x1, r.cy, 'c');
          lineV(g, r.x0 + 1, r.y0, r.y0 + 1); lineV(g, r.x1, r.y0, r.y0 + 1);
          lineV(g, r.x0 + 1, r.y1, r.y1 + 1); lineV(g, r.x1, r.y1, r.y1 + 1);
        }
        mark(g, names[n % names.length], r.cx, r.cy, radius);
      }
    });
    if (look.cave) for (let i = 0; i < cols * rows; i++) if (g.t[i] === '.') g.t[i] = 'd';
    // Glowing fungus in a few catacomb nooks: places to hide.
    for (let k = 0, tries = 0; k < Math.round(cols * rows / look.fungus) && tries < 400; tries++) {
      const i = rand(cols * rows);
      if (inRoom[i] >= 0 || !'.d'.includes(g.t[i])) continue;
      g.t[i] = 'b';
      k++;
    }
    const cellsOf = r => { const out = []; for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) if (g.t[x + y * cols] !== 'w') out.push(x + y * cols); return out; };
    const centres = far.map(k => rooms[k].cx + rooms[k].cy * cols).filter(i => g.t[i] !== 'w');
    const awayFromHall = i => Math.min(...cellsOf(hall).map(h => Math.hypot(i % cols - h % cols, Math.floor(i / cols) - Math.floor(h / cols)))) > 6;
    const guardCells = far.flatMap(k => cellsOf(rooms[k])).filter(awayFromHall);
    g.spots = {
      hero: cellsOf(hall),
      // Guards keep away from the entrance at first: only room cells well away from the hall.
      mob: guardCells.length >= 4 ? guardCells : far.flatMap(k => cellsOf(rooms[k])),
      // Treasure in the rooms: their centres when there are enough rooms, else any room cell.
      chest: centres.length >= 6 ? centres : far.flatMap(k => cellsOf(rooms[k]))
    };
    g.name = look.name + ' · Tầng ' + floor;
    g.start = hall.cx + hall.cy * cols;
    return finish(g);
  }

  // Chạy Bo Sinh Tồn: open country like a battle royale island. A river with bridges, named
  // villages of houses around a square, farms with fences, woods full of bushes, a walled castle
  // near the middle, dirt roads between them and low walls scattered over the fields. A big map
  // (more than 6000 cells, the 129x89 island) has more of everything, two towns, a lake and an
  // airfield (Sân Bay): its fenced apron is the waiting yard before the plane takes off
  // (spots.yard, see LOBBY).
  const VILLAGE_NAMES = ['Làng Chài', 'Phố Cổ', 'Chợ Phiên', 'Xóm Núi', 'Bến Đò', 'Trạm Gác', 'Làng Gốm', 'Đồi Gió',
    'Xóm Mới', 'Làng Hoa', 'Thôn Đá', 'Làng Rèn', 'Xóm Đèn', 'Làng Tre', 'Thôn Mây', 'Xóm Cát'];
  const TOWN_NAMES = ['Thị Trấn Đông', 'Thị Trấn Tây'];
  const WOOD_NAMES = ['Rừng Thông', 'Rừng Tre', 'Rừng Sồi', 'Rừng Phong', 'Rừng Tràm', 'Rừng Già'];
  const FARM_NAMES = ['Nông Trại', 'Trại Lúa', 'Vườn Cam', 'Trại Ngô', 'Đồng Mía', 'Vườn Chè'];
  const RUIN_NAMES = ['Phế Tích', 'Tháp Đổ', 'Đền Cũ', 'Thành Đổ'];
  function royaleMap(cols, rows) {
    const g = grid(cols, rows);
    const cell = (x, y) => x + y * cols;
    const at = (x, y) => ground(g, x, y);
    const set = (x, y, ch) => { if (cellOk(g, x, y)) g.t[cell(x, y)] = ch; };
    // The sea around the island: a ragged ring of shallow water, then a sandy beach. A big island
    // has deeper bays and rounded corners.
    const huge = cols * rows > 6000;
    const waves = [0, 1, 2].map(() => [Math.random() * 6.3, 3 + rand(7)]);
    const shore = k => (huge ? 2.6 : 1.6) + waves.reduce((sum, [phase, f]) => sum + Math.sin(k * f / 18 + phase) * (huge ? 1 : 0.55), 0);
    const R = huge ? 10 : 0;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const ex = Math.min(x, cols - 1 - x), ey = Math.min(y, rows - 1 - y);
      const d = ex < R && ey < R ? R - Math.hypot(R - ex, R - ey) : Math.min(ex, ey);
      const k = d === y || d === rows - 1 - y ? x + (y ? 300 : 0) : y + (x ? 600 : 900);
      const edge = shore(k);
      if (d < edge - 0.6) set(x, y, 'w');
      else if (d < edge + 1) set(x, y, 's');
    }
    // River from the top edge to the bottom one, two cells wide, with sandy banks.
    let rx = Math.floor(cols * (0.3 + Math.random() * 0.15));
    if (rand(2)) rx = cols - 3 - rx;
    const riverAt = [];
    for (let y = 0; y < rows; y++) {
      if (y && !rand(3)) rx = clamp(rx + (rand(2) ? 1 : -1), 6, cols - 8);
      riverAt.push(rx);
      set(rx - 1, y, 's'); set(rx + 2, y, 's');
      set(rx, y, 'w'); set(rx + 1, y, 'w');
      if (y && riverAt[y - 1] !== rx) { set(riverAt[y - 1], y, 'w'); set(riverAt[y - 1] + 1, y, 'w'); }
    }
    for (let y = 0; y < rows; y++) for (const x of [riverAt[y] - 1, riverAt[y] + 2]) if (at(x, y) !== 'w') set(x, y, 's');
    mark(g, 'Sông Lớn', riverAt[Math.floor(rows / 2)], Math.floor(rows / 2), 3);
    const wet = (x, y) => at(x, y) === 'w';
    const big = cols * rows > 6000, scale = Math.max(1, cols * rows / 2925);
    // Places, spread out and away from the river (a place's own r keeps others further off).
    const places = [];
    const edgeGap = big ? 9 : 4;
    const fits = (x, y, gap) => x > edgeGap && y > edgeGap && x < cols - 1 - edgeGap && y < rows - 1 - edgeGap &&
      Math.abs(x - riverAt[y] - 0.5) > 6 && places.every(p => Math.hypot(p.x - x, p.y - y) > gap + (p.r || 0));
    const riverMid = riverAt[Math.floor(rows / 2)];
    places.push({x: clamp(riverMid + (riverMid > cols / 2 ? -10 : 11), 8, cols - 9), y: Math.floor(rows / 2), kind: 'castle'});
    if (big) {
      // Sân Bay: a 16x9 fenced apron near an edge, clear of the river.
      const aw = 16, ah = 9, spots = [];
      for (const x0 of [11, Math.floor((cols - aw) / 2), cols - 11 - aw]) for (const y0 of [9, Math.floor((rows - ah) / 2), rows - 9 - ah]) {
        if (x0 !== 11 && x0 !== cols - 11 - aw && y0 !== 9 && y0 !== rows - 9 - ah) continue;  // not the middle
        let ok = true;
        for (let y = y0 - 1; y <= y0 + ah && ok; y++) {
          const r = riverAt[clamp(y, 0, rows - 1)];
          if (x0 - 1 <= r + 3 && x0 + aw >= r - 2) ok = false;
        }
        if (ok && Math.hypot(x0 + aw / 2 - places[0].x, y0 + ah / 2 - places[0].y) > 16) spots.push([x0, y0]);
      }
      if (spots.length) {
        const [x0, y0] = spots[rand(spots.length)];
        places.push({x: x0 + 8, y: y0 + 4, kind: 'airfield', r: 6, x0, y0, x1: x0 + aw - 1, y1: y0 + ah - 1});
      }
    }
    const kinds = big
      ? ['town', 'town', ...Array(Math.round(4 * scale)).fill('village'), ...Array(Math.round(1.5 * scale)).fill('farm'),
        ...Array(Math.round(1.5 * scale)).fill('wood'), ...Array(Math.round(scale)).fill('ruins')]
      : ['village', 'village', 'village', 'village', 'farm', 'farm', 'wood', 'wood', 'village', 'ruins'];
    for (let k = 0, tries = 0; k < kinds.length && tries < 800 * scale; tries++) {
      const x = 5 + rand(cols - 10), y = 5 + rand(rows - 10);
      if (!fits(x, y, kinds[k] === 'wood' ? 11 : kinds[k] === 'town' ? 16 : 13)) continue;
      places.push({x, y, kind: kinds[k], r: kinds[k] === 'town' ? 3 : 0});
      k++;
    }
    const townNames = [...TOWN_NAMES];
    const villageNames = [...VILLAGE_NAMES].sort(() => Math.random() - 0.5);
    const woodNames = [...WOOD_NAMES].sort(() => Math.random() - 0.5);
    let vi = 0, wi = 0, fi = 0, ri = 0;
    const house = (x0, y0, w, h) => {
      if (x0 < 1 || y0 < 1 || x0 + w >= cols - 1 || y0 + h >= rows - 1) return false;
      for (let y = y0 - 1; y <= y0 + h; y++) for (let x = x0 - 1; x <= x0 + w; x++) if ('wfx'.includes(at(x, y))) return false;
      walled(g, x0, y0, x0 + w - 1, y0 + h - 1);
      paint(g, x0, y0, x0 + w - 1, y0 + h - 1, 'f');
      // One or two doors, never in a corner wall shared with nothing.
      const doors = 1 + rand(2);
      for (let d = 0; d < doors; d++) {
        const side = ['n', 's', 'w', 'e'][rand(4)];
        if (side === 'n' || side === 's') doorway(g, x0 + 1 + rand(Math.max(1, w - 2)), side === 'n' ? y0 : y0 + h - 1, side);
        else doorway(g, side === 'w' ? x0 : x0 + w - 1, y0 + 1 + rand(Math.max(1, h - 2)), side);
      }
      if (w >= 4 && h >= 3 && rand(2)) lineV(g, x0 + 2, y0, y0 + h - 1);  // an inner wall: two rooms
      return true;
    };
    for (const p of places) {
      if (p.kind === 'castle') {
        // Outer wall 11x9 with a gate on each side, a tiled yard and a keep in the middle.
        const x0 = p.x - 5, y0 = p.y - 4, x1 = p.x + 5, y1 = p.y + 4;
        walled(g, x0, y0, x1, y1);
        paint(g, x0, y0, x1, y1, 't');
        for (const [x, y, s] of [[p.x, y0, 'n'], [p.x - 1, y0, 'n'], [p.x, y1, 's'], [p.x + 1, y1, 's'], [x0, p.y, 'w'], [x0, p.y + 1, 'w'], [x1, p.y, 'e'], [x1, p.y - 1, 'e']]) doorway(g, x, y, s);
        walled(g, p.x - 1, p.y - 1, p.x + 1, p.y + 1);
        doorway(g, p.x, p.y - 1, 'n'); doorway(g, p.x, p.y + 1, 's');
        paint(g, p.x - 1, p.y - 1, p.x + 1, p.y + 1, 'f');
        // Corner towers: short walls inside each corner.
        lineH(g, y0 + 2, x0 + 1, x0 + 3); lineH(g, y0 + 2, x1 - 2, x1);
        lineH(g, y1 - 1, x0 + 1, x0 + 3); lineH(g, y1 - 1, x1 - 2, x1);
        paint(g, x0 - 1, y0 - 1, x1 + 1, y0 - 1, 'r'); paint(g, x0 - 1, y1 + 1, x1 + 1, y1 + 1, 'r');
        paint(g, x0 - 1, y0, x0 - 1, y1, 'r'); paint(g, x1 + 1, y0, x1 + 1, y1, 'r');
        mark(g, 'Thành Cổ', p.x, p.y, 7);
      } else if (p.kind === 'airfield') {
        // Fence with two gaps a side, a dirt runway, a hangar with a wide door, a control tower
        // and crates on the apron.
        const {x0, y0, x1, y1} = p;
        walled(g, x0, y0, x1, y1);
        paint(g, x0, y0, x1, y1, 't');
        paint(g, x0, y0 + 5, x1, y0 + 6, 'r');
        for (const [x, y, side] of [[x0 + 7, y0, 'n'], [x0 + 8, y0, 'n'], [x0 + 3, y1, 's'], [x1 - 3, y1, 's'],
          [x0, y0 + 2, 'w'], [x0, y0 + 6, 'w'], [x1, y0 + 2, 'e'], [x1, y0 + 6, 'e']]) doorway(g, x, y, side);
        lineH(g, y0 + 1, x0 + 1, x0 + 6); lineH(g, y0 + 4, x0 + 1, x0 + 6);
        lineV(g, x0 + 1, y0 + 1, y0 + 4); lineV(g, x0 + 6, y0 + 1, y0 + 4);
        wallTop(g, x0 + 3, y0 + 4, 0); wallTop(g, x0 + 4, y0 + 4, 0);
        paint(g, x0 + 1, y0 + 1, x0 + 5, y0 + 3, 'f');
        lineH(g, y0 + 1, x1 - 2, x1); lineH(g, y0 + 3, x1 - 2, x1);
        lineV(g, x1 - 2, y0 + 1, y0 + 3); lineV(g, x1, y0 + 1, y0 + 3);
        wallTop(g, x1 - 2, y0 + 3, 0);
        paint(g, x1 - 2, y0 + 1, x1 - 1, y0 + 2, 'f');
        lineH(g, y0 + 3, x0 + 9, x0 + 11); lineV(g, x0 + 12, y0 + 7, y0 + 9);
        paint(g, x0 - 1, y0 - 1, x1 + 1, y0 - 1, 'r'); paint(g, x0 - 1, y1 + 1, x1 + 1, y1 + 1, 'r');
        g.spots.yard = {x0, y0, x1, y1};
        mark(g, 'Sân Bay', p.x, p.y, 9);
      } else if (p.kind === 'town') {
        // A bigger village: long crossing streets, a tiled square with a well, up to 8 houses.
        paint(g, p.x - 9, p.y, p.x + 9, p.y, 'r'); paint(g, p.x, p.y - 7, p.x, p.y + 7, 'r');
        paint(g, p.x - 2, p.y - 2, p.x + 2, p.y + 2, 't');
        set(p.x, p.y, 'w');
        const spots = [[-8, -5], [-4, -5], [2, -5], [6, -5], [-8, 2], [-4, 3], [2, 3], [6, 2], [-9, -2], [6, -2]]
          .sort(() => Math.random() - 0.5);
        let built = 0;
        for (const [dx, dy] of spots) {
          if (built >= 8) break;
          if (house(p.x + dx, p.y + dy, 3 + rand(2), 2 + rand(2))) built++;
        }
        mark(g, townNames.shift() || villageNames[vi++ % villageNames.length], p.x, p.y, 9);
      } else if (p.kind === 'village') {
        paint(g, p.x - 6, p.y, p.x + 6, p.y, 'r'); paint(g, p.x, p.y - 5, p.x, p.y + 5, 'r');
        paint(g, p.x - 1, p.y - 1, p.x + 1, p.y + 1, 't');
        const spots = [[-5, -4], [2, -4], [-5, 2], [2, 2], [-6, -1], [4, -1]].sort(() => Math.random() - 0.5);
        let built = 0;
        for (const [dx, dy] of spots) {
          if (built >= 4) break;
          if (house(p.x + dx, p.y + dy, 3 + rand(2), 2 + rand(2))) built++;
        }
        if (rand(2)) set(p.x, p.y, 'w');  // a well in the square
        mark(g, villageNames[vi++ % villageNames.length], p.x, p.y, 6);
      } else if (p.kind === 'farm') {
        for (const [dx, dy] of [[-5, -3], [1, -3], [-5, 1]]) {
          const x0 = p.x + dx, y0 = p.y + dy;
          let dry = true;
          for (let y = y0; y < y0 + 3; y++) for (let x = x0; x < x0 + 4; x++) if (!cellOk(g, x, y) || wet(x, y)) dry = false;
          if (!dry) continue;
          paint(g, x0, y0, x0 + 3, y0 + 2, 'd');
          lineH(g, y0, x0, x0 + 4); lineH(g, y0 + 3, x0, x0 + 4);  // fences top and bottom, open sides
          wallTop(g, x0 + 1 + rand(2), y0, 0);
        }
        house(p.x + 1, p.y + 1, 4, 3);
        mark(g, FARM_NAMES[fi++ % FARM_NAMES.length], p.x, p.y, 6);
      } else if (p.kind === 'wood') {
        const [ww, wh] = big ? [15, 11] : [11, 9];
        for (let k = 0; k < (big ? 52 : 26); k++) {
          const x = p.x + rand(ww) - (ww >> 1), y = p.y + rand(wh) - (wh >> 1);
          if (cellOk(g, x, y) && at(x, y) === '.') set(x, y, 'b');
        }
        for (let k = 0; k < (big ? 10 : 6); k++) {
          const x = p.x + rand(ww) - (ww >> 1), y = p.y + rand(wh) - (wh >> 1);
          if (rand(2)) lineH(g, y, x, x + 1 + rand(2)); else lineV(g, x, y, y + 1 + rand(2));
        }
        mark(g, woodNames[wi++ % woodNames.length], p.x, p.y, 6);
      } else {
        // Ruins: broken stone walls around a tiled floor.
        paint(g, p.x - 3, p.y - 2, p.x + 3, p.y + 2, 't');
        walled(g, p.x - 3, p.y - 2, p.x + 3, p.y + 2);
        for (let k = 0; k < 7; k++) {
          const side = rand(4);
          if (side < 2) wallTop(g, p.x - 3 + rand(7), side ? p.y - 2 : p.y + 3, 0);
          else wallLeft(g, side === 2 ? p.x - 3 : p.x + 4, p.y - 2 + rand(5), 0);
        }
        lineV(g, p.x, p.y - 1, p.y + 1);
        mark(g, RUIN_NAMES[ri++ % RUIN_NAMES.length], p.x, p.y, 5);
      }
    }
    // Dirt roads between places (closest first); crossing the river makes a bridge.
    const road = (a, b) => {
      let x = a.x, y = a.y;
      const first = rand(2);
      const lay = () => {
        if (wet(x, y)) set(x, y, 'x');
        else if ('.bs'.includes(at(x, y))) set(x, y, 'r');
      };
      const goX = () => { while (x !== b.x) { x += Math.sign(b.x - x); lay(); } };
      const goY = () => { while (y !== b.y) { y += Math.sign(b.y - y); lay(); } };
      if (first) { goX(); goY(); } else { goY(); goX(); }
    };
    const linked = [places[0]], left = places.slice(1);
    while (left.length) {
      let best = null, bestD = Infinity;
      for (const a of linked) for (const b of left) {
        const d = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
        if (d < bestD) { bestD = d; best = [a, b]; }
      }
      road(best[0], best[1]);
      linked.push(best[1]);
      left.splice(left.indexOf(best[1]), 1);
    }
    // Extra bridges so the river is never more than ~12 rows from a crossing.
    for (let y = 4; y < rows - 2; y += 10 + rand(4)) {
      let near = false;
      for (let k = -4; k <= 4; k++) if (at(riverAt[clamp(y + k, 0, rows - 1)], clamp(y + k, 0, rows - 1)) === 'x') near = true;
      if (near) continue;
      for (let x = riverAt[y] - 1; x <= riverAt[y] + 2; x++) set(x, y, wet(x, y) ? 'x' : 'r');
    }
    // A pond in the fields, ringed with reeds (bushes), and a wooden pier out to sea from the
    // village nearest the coast. A big map also gets a lake with a bushy island and a jetty.
    const ponds = big ? [['Hồ Lớn', 5, 3], ['Hồ Sen', 2, 1], ['Đầm Lau', 2, 1]] : [['Hồ Sen', 2, 1]];
    for (const [name, rx0, ry0] of ponds) for (let tries = 0; tries < 600; tries++) {
      const rx = rx0 + rand(2), ry = ry0 + rand(2);
      const x = rx + 6 + rand(cols - 12 - 2 * rx), y = ry + 6 + rand(rows - 12 - 2 * ry);
      if (Math.abs(x - riverAt[y]) < rx + 5 || places.some(p => Math.hypot(p.x - x, p.y - y) < 9 + (p.r || 0) + (rx > 3 ? 3 : 0))) continue;
      let dry = true;
      for (let yy = y - ry - 1; yy <= y + ry + 1; yy++) for (let xx = x - rx - 1; xx <= x + rx + 1; xx++) if (at(xx, yy) !== '.') dry = false;
      if (!dry) continue;
      for (let yy = y - ry - 1; yy <= y + ry + 1; yy++) for (let xx = x - rx - 1; xx <= x + rx + 1; xx++) {
        const d = ((xx - x) / (rx + 0.5)) ** 2 + ((yy - y) / (ry + 0.5)) ** 2;
        if (d < 1) set(xx, yy, 'w');
        else if (d < 1.9 && !rand(2)) set(xx, yy, 'b');
      }
      if (rx > 3) {
        // The lake's island (bushes on sand) and a jetty from the west shore to it.
        paint(g, x - 1, y - 1, x + 1, y + 1, 's');
        set(x, y, 'b'); set(x + 1, y, 'b'); set(x, y - 1, 'b');
        for (let xx = x - rx - 1; xx < x - 1; xx++) if (wet(xx, y)) set(xx, y, 'x');
      }
      mark(g, name, x, y, rx + 2);
      break;
    }
    const villages = places.filter(p => p.kind === 'village');
    if (villages.length) {
      const edge = p => Math.min(p.x, p.y, cols - 1 - p.x, rows - 1 - p.y);
      const v = villages.reduce((a, b) => edge(a) <= edge(b) ? a : b);
      const [dx, dy] = edge(v) === v.x ? [-1, 0] : edge(v) === cols - 1 - v.x ? [1, 0] : edge(v) === v.y ? [0, -1] : [0, 1];
      let x = v.x, y = v.y, wetSteps = 0;
      while (cellOk(g, x + dx, y + dy) && wetSteps < 3) {
        x += dx; y += dy;
        if (wet(x, y)) { set(x, y, 'x'); wetSteps++; }
        else if ('.bs'.includes(at(x, y))) set(x, y, 'r');
      }
      if (wetSteps) mark(g, 'Bến Tàu', x, y, 3);
    }
    // Field cover: low walls and bush patches over the open grass.
    const openField = (x, y) => cellOk(g, x, y) && at(x, y) === '.' &&
      places.every(p => Math.hypot(p.x - x, p.y - y) > (p.kind === 'castle' ? 8 : p.kind === 'airfield' ? 11 : p.kind === 'town' ? 10 : 6));
    for (let k = 0, tries = 0; k < Math.round(cols * rows / 26) && tries < 3000; tries++) {
      const x = 1 + rand(cols - 2), y = 1 + rand(rows - 2);
      if (!openField(x, y)) continue;
      const len = 1 + rand(3);
      if (rand(2)) { if ([...Array(len)].every((_, j) => openField(x + j, y))) lineH(g, y, x, x + len); }
      else if ([...Array(len)].every((_, j) => openField(x, y + j))) lineV(g, x, y, y + len);
      k++;
    }
    for (let k = 0, tries = 0; k < Math.round(cols * rows / 70) && tries < 3000; tries++) {
      const x = 1 + rand(cols - 2), y = 1 + rand(rows - 2);
      if (!openField(x, y)) continue;
      for (let j = 0; j < 2 + rand(4); j++) {
        const bx = x + rand(3) - 1, by = y + rand(3) - 1;
        if (openField(bx, by)) set(bx, by, 'b');
      }
      k++;
    }
    // Teleport gates (see PORTAL) between places far apart, on a road or plaza near each.
    const spot = p => {
      let best = -1, bestD = 1e9;
      for (let y = p.y - 5; y <= p.y + 5; y++) for (let x = p.x - 5; x <= p.x + 5; x++) {
        if (!cellOk(g, x, y) || x < 2 || y < 2 || x > cols - 3 || y > rows - 3 || !'rt'.includes(at(x, y))) continue;
        const i = x + y * cols, d = Math.hypot(x - p.x, y - p.y);
        if (d < bestD && !(g.portals || []).some(pair => pair.includes(i))) { best = i; bestD = d; }
      }
      return best;
    };
    const open = places.filter(p => p.kind !== 'castle' && p.kind !== 'airfield').sort(() => Math.random() - 0.5), paired = new Set();
    for (const p of open) {
      if (paired.has(p) || (g.portals || []).length >= (big ? 6 : 3)) continue;
      const q = open.filter(o => o !== p && !paired.has(o)).sort((a, b) => Math.hypot(b.x - p.x, b.y - p.y) - Math.hypot(a.x - p.x, a.y - p.y))[0];
      if (!q || Math.hypot(q.x - p.x, q.y - p.y) < 24) continue;
      const a = spot(p), b = spot(q);
      if (a < 0 || b < 0) continue;
      gate(g, a % cols, Math.floor(a / cols), b % cols, Math.floor(b / cols));
      paired.add(p); paired.add(q);
    }
    g.name = 'Đảo Gió Lộng';
    g.start = cell(places[0].x, places[0].y);
    return finish(g);
  }

  // `open`: cell rectangles {x0, y0, x1, y1} (inclusive) left without inner walls, like the
  // Đấu Đội bases. Give both of a mirrored pair: the maze stays point-symmetric.
  function maze(cols, rows, open = []) {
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
    for (const r of open) {
      for (let y = r.y0; y <= r.y1; y++) {
        for (let x = r.x0; x <= r.x1; x++) {
          if (x < r.x1) v[y * (cols + 1) + x + 1] = 0;
          if (y < r.y1) h[(y + 1) * cols + x] = 0;
        }
      }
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
      if (entry < 0) {
        // Starts overlapping this wall (touching it): only a move deeper into it is blocked, so a
        // push away from the wall or a slide along it still goes through.
        const cx = w.x + w.w / 2, cy = w.y + w.h / 2;
        const px = w.w / 2 + radius - Math.abs(p.x - cx), py = w.h / 2 + radius - Math.abs(p.y - cy);
        if (px <= py ? dx * (p.x - cx) >= 0 : dy * (p.y - cy) >= 0) return;
      }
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

  function separateFromWalls(p, walls, rad = RADIUS) {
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
        if (dd >= rad ** 2) continue;
        if (!dd) { popOut(p, wall, rad, walls); continue; }
        const correction = rad / Math.sqrt(dd) - 1;
        p.x += dx * correction;
        p.y += dy * correction;
      }
      return;
    }
    for (const wall of walls) {
      const dx = p.x - clamp(p.x, wall.x, wall.x + wall.w);
      const dy = p.y - clamp(p.y, wall.y, wall.y + wall.h);
      const dd = dx * dx + dy * dy;
      if (dd >= rad ** 2) continue;
      if (!dd) { popOut(p, wall, rad, walls); continue; }
      const correction = rad / Math.sqrt(dd) - 1;
      p.x += dx * correction;
      p.y += dy * correction;
    }
  }

  // A centre that ended up inside a wall leaves by the nearest face.
  function popOut(p, wall, rad, walls) {
    const left = p.x - wall.x, right = wall.x + wall.w - p.x, top = p.y - wall.y, bottom = wall.y + wall.h - p.y;
    // A face on the map edge leads off the map: never leave through it. The map ends where the
    // outermost walls (the border) end.
    if (!walls._maxX) {
      walls._maxX = walls.reduce((m, w) => Math.max(m, w.x + w.w), 0);
      walls._maxY = walls.reduce((m, w) => Math.max(m, w.y + w.h), 0);
    }
    const faces = [[left, () => { p.x = wall.x - rad; }, wall.x > 0],
      [right, () => { p.x = wall.x + wall.w + rad; }, wall.x + wall.w < walls._maxX],
      [top, () => { p.y = wall.y - rad; }, wall.y > 0],
      [bottom, () => { p.y = wall.y + wall.h + rad; }, wall.y + wall.h < walls._maxY]];
    faces.filter(f => f[2]).sort((a, b) => a[0] - b[0])[0][1]();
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
      const hop = engine.gateOf?.get(queue[i]);
      for (const next of hop === undefined ? engine.links[queue[i]] : [...engine.links[queue[i]], hop]) {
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

  // Life left as a share of the full bar: health + armor, or hearts in heart mode.
  const lifeShare = q => (q.hp + (q.armor || 0)) / ((q.maxHp + (q.maxArmor || 0)) || 1);
  // Foes that win up close: bots with a gun keep further away from these.
  const closeFighter = q => q.tankId === 'blade' || !!q.puppet;
  // Nearest maze cell (within `depth` steps) that none of `threats` can see, reached without
  // walking up to one of them: bots break line of sight there to reload, wait out a cooldown or
  // let armor grow back. Cells further from the threats win ties. Null when none is close enough.
  // The closest pickup in a straight line, nearer than `range` px, that this bot wants now: health
  // and armor when hurt, a power only when the slot is empty.
  function wantedItem(engine, p, range) {
    let best = range ** 2, found = null;
    for (const item of engine.state.items) {
      const wanted = item.type in INSTANT ? engine.canTake(p, item.type) &&
        (item.type === 'armor' ? p.armor < p.maxArmor * 0.5 : p.hp < p.maxHp * 0.7) : !p.power;
      if (!wanted || d2(p, item) >= best) continue;
      if (trace(engine.state.walls, p, item.x - p.x, item.y - p.y, RADIUS).fraction < 1) continue;
      found = item;
      best = d2(p, item);
    }
    return found;
  }

  // More foes in sight than a bot can take on: 2+ in a crowd fight; in Đấu Đội, more than the bot
  // and its allies close by.
  function outnumbered(engine, sight, allies) {
    return engine.crowd ? sight.length >= 2 : engine.squad ? sight.length >= 2 && sight.length > allies + 1 : false;
  }

  // Đấu Đội moves on top of a bot's plan: hurt, it walks back to its base to heal (fighting on
  // against a weaker foe); it never walks into the foes' base.
  function squadMove(engine, p, i, brain, action, T, foe) {
    const share = lifeShare(p), home = engine.state.bases.find(b => b.team === p.team);
    const inHome = engine.baseAt(p) === p.team;
    if (!brain.homing && share < T.retreat + 0.1 && !(foe && lifeShare(foe) < share - 0.1)) brain.homing = true;
    if (brain.homing && (share >= 0.95 || (foe && lifeShare(foe) < 0.2 && !inHome))) brain.homing = false;
    if (brain.homing && !p.piloting && !p.air) {
      const spot = {x: home.x + home.w / 2, y: home.y + home.h / 2};
      if (!inHome || d2(p, spot) > 30 ** 2) {
        if (!brain.homeWay || brain.route <= 0 || d2(p, brain.homeWay) < 6 ** 2) {
          brain.homeWay = waypoint(engine, p, spot);
          brain.route = 0.8;
        }
        action.moveA = Math.atan2(brain.homeWay.y - p.y, brain.homeWay.x - p.x);
        action.to = brain.homeWay;
      } else {
        delete action.moveA;
        delete action.to;
      }
    }
    if (action.moveA === undefined) return;
    const step = {x: p.x + Math.cos(action.moveA) * 30, y: p.y + Math.sin(action.moveA) * 30};
    const there = engine.baseAt(p), next = engine.baseAt(step);
    if ((there && there !== p.team) || (next && next !== p.team)) {
      // Out of (or away from) the foes' base, toward the middle.
      const q = waypoint(engine, p, {x: engine.worldW / 2, y: engine.worldH / 2});
      action.moveA = Math.atan2(q.y - p.y, q.x - p.x);
      delete action.to;
    }
  }

  // Walk toward the hiding spot picked by hideSpot.
  function hideMove(engine, p, brain, action) {
    const q = waypoint(engine, p, brain.hideAt);
    action.moveA = Math.atan2(q.y - p.y, q.x - p.x);
    action.to = q;
  }

  function hideSpot(engine, p, threats, depth = 6) {
    const {cols, rows} = engine, walls = engine.state.walls, land = engine.state.terrain || '';
    const start = cellAt(p, cols, rows);
    const steps = new Map([[start, 0]]), queue = [start];
    let best = null, bestScore = Infinity;
    for (let k = 0; k < queue.length; k++) {
      const cell = queue[k], n = steps.get(cell), c = center(cell, cols);
      if (cell !== start && threats.some(t => d2(t, c) < 100 ** 2)) continue;
      // A bush hides as well as a wall from foes that are not close (BUSH.sight).
      const bush = land[cell] === 'b' && threats.every(t => d2(t, c) > (BUSH.sight + 40) ** 2);
      if ((n > 0 || bush) && (bush || threats.every(t => trace(walls, t, c.x - t.x, c.y - t.y, SHOT_RADIUS + 2).fraction < 1))) {
        const far = Math.min(...threats.map(t => Math.sqrt(d2(t, c))));
        const score = n * TILE - Math.min(far, 360) * 0.6;
        if (score < bestScore) { bestScore = score; best = c; }
      }
      if (n >= depth) continue;
      for (const next of engine.links[cell]) {
        if (!steps.has(next)) { steps.set(next, n + 1); queue.push(next); }
      }
    }
    return best;
  }

  // Tactics bots learn from their own rounds. Each is [default, min, max]. Learning only moves
  // these choices: reaction time (0.85-1.7 s between attacks), aim error and walking pace stay
  // fixed, so a bot that learned more plays smarter, not faster or sharper.
  const TACTICS = {
    range: [290, 160, 400],    // px: walks closer until the foe is this near
    keep: [140, 70, 230],      // px: backs off from a nearer foe (+50 against close fighters)
    press: [200, 110, 320],    // px: walks this close while the foe reloads or has no puppet
    strafe: [0.75, 0.2, 1.6],  // s: sidesteps while the next attack is further off than this
    dodge: [0.5, 0, 0.8],      // chance to sidestep a shot about to land
    retreat: [0.3, 0, 0.6],    // life share under which it hides so armor grows back
    reload: [330, 0, 520],     // px: hides to reload from a foe nearer than this
    skill: [1, 0.3, 2.5],      // how readily it uses Q (multiplies each Q chance)
    puppet: [0.6, 0, 1],       // chance to shoot a raised puppet before its master
    roll: [0.6, 0, 1],         // Nam/Nữ: chance to roll away from a shot about to land
    escape: [0.4, 0, 0.8],     // Lao Thủ: life share under which Q jumps away
    charge: [0, -0.35, 0.35],  // Lao Thủ: share of a full charge added to the planned throw
    droneMin: [180, 80, 320],  // Kỹ Sư: flies the drone only when the foe is this far
    zig: [0.6, 0, 1.2],        // Song Kiếm: zigzag angle walking up to a loaded gun
    leave: [0.6, 0.1, 1],      // Song Kiếm: chance to go back to the shadow with no one to cut
    waitQ: [1.5, 0, 18],       // Rối Sư: hides while the puppet needs more seconds than this
    drill: [0.7, 0.3, 1.2],    // Rối Sư: how far (x drill radius) from the drill spot the foe may be
    guard: [0.6, 0, 1],        // Hiệp Sĩ: chance to raise the shield against a shot on its way
    crowd: [1, 0, 1]           // crowd fights: with 2+ foes in sight, hides from a foe whose life
                               // share is above this, to let the others fight (1 = never hides)
  };
  const SHOOTER = ['range', 'keep', 'press', 'strafe', 'dodge', 'retreat', 'reload', 'skill', 'puppet'];
  const TACTIC_KEYS = {
    red: [...SHOOTER, 'roll'], green: [...SHOOTER, 'roll'],
    hunter: [...SHOOTER, 'escape', 'charge'], engineer: [...SHOOTER, 'droneMin'],
    blade: ['dodge', 'retreat', 'skill', 'zig', 'leave'],
    puppeteer: ['range', 'keep', 'press', 'strafe', 'dodge', 'retreat', 'skill', 'waitQ', 'drill'],
    knight: ['dodge', 'retreat', 'skill', 'guard'],
    chakram: ['range', 'keep', 'dodge', 'retreat', 'skill']
  };
  // Every hero also learns 'crowd', last in its list (TRAINED rows follow this order), and only in
  // crowd fights: a duel has one foe, so it would teach nothing there.
  for (const hero in TACTIC_KEYS) TACTIC_KEYS[hero].push('crowd');
  const tacticKeys = (engine, hero) => (TACTIC_KEYS[hero] || []).filter(k => k !== 'crowd' || engine.crowd || engine.squad);
  // Defaults that differ by hero (the plain default is in TACTICS).
  const TACTIC_DEFAULTS = {chakram: {range: 196, keep: 120}, puppeteer: {range: 230}};
  const tacticDefault = (hero, key) => TACTIC_DEFAULTS[hero]?.[key] ?? TACTICS[key][0];
  const toUnit = (key, v) => clamp((v - TACTICS[key][1]) / (TACTICS[key][2] - TACTICS[key][1]), 0, 1);
  // What bots learned so far, per hero, per foe hero and mode ('/t' hearts, '/m' health + armor):
  // {n: rounds learned, base: average reward, x: {key: 0..1 between min and max}}. It starts from
  // TRAINED (made by tests/train.cjs) and keeps learning in every round a bot plays.
  // BEGIN TRAINED
  const TRAINED_VERSION = 18;
  const TRAINED = {
    // red: [rounds, average score, range, keep, press, strafe, dodge, retreat, reload, skill, puppet, roll, crowd]
    red: {
      'all/f': [156800, 0.425, 0.702, 0.908, 0.987, 0.641, 0.738, 0, 0.07, 0.619, 0.285, 0.671, 0.664],
      'all/g': [22885, 0.661, 0.425, 0.899, 0, 0.984, 0.815, 0.737, 0.303, 0.38, 0.99, 0.752, 0.415],
      'blade/m': [3088, 0.456, 0.707, 0.519, 0.222, 0.215, 0.834, 0.993, 0.534, 0.645, 0.102, 0.928],
      'blade/t': [3148, 0.465, 0.886, 0.836, 0.158, 0.57, 0.284, 0.794, 0.602, 0.27, 0.965, 0.967],
      'chakram/m': [3082, 0.575, 0.943, 0.047, 0.293, 0.7, 0.587, 0.017, 0.654, 0.191, 0.842, 0.65],
      'chakram/t': [3137, 0.295, 0.755, 0.574, 0.611, 0.874, 0.961, 0.802, 0.57, 0.805, 0.267, 0.974],
      'engineer/m': [3071, 0.535, 0.094, 0.027, 0.732, 0.76, 1, 0.596, 0.439, 0.013, 0.289, 0.958],
      'engineer/t': [3131, 0.235, 0.463, 0.082, 0.073, 0.225, 0.621, 0.856, 0.569, 0.133, 0.92, 0.237],
      'hunter/m': [3085, 0.467, 0.876, 0.449, 0.181, 0.079, 0.959, 0.654, 0.503, 0.399, 0.05, 0.624],
      'hunter/t': [3142, 0.587, 0.078, 0.944, 0.946, 0.707, 0.661, 0.645, 0.709, 0.192, 0.756, 0.669],
      'knight/m': [3081, 0.469, 0.567, 0.721, 0.65, 0.682, 0.861, 0.624, 0.487, 0.826, 0.827, 0.709],
      'knight/t': [3135, 0.383, 0.909, 0.854, 0.555, 0.514, 0.667, 0.366, 0.698, 0.405, 0.227, 1],
      'puppeteer/m': [3086, 0.38, 0.55, 0.916, 0.678, 0.835, 0.502, 0.29, 0.785, 0.924, 0.839, 0.161],
      'puppeteer/t': [3139, 0.428, 0.317, 0.901, 0.391, 0.993, 0.721, 0.472, 0.761, 0.674, 0.243, 0.918],
      'red/m': [6128, 0.523, 0.994, 0.251, 0.028, 0.96, 0.995, 0.794, 0.035, 0.676, 0.682, 0.838],
      'red/t': [6240, 0.501, 0.763, 0.314, 0.94, 0.592, 0.957, 0.761, 0.86, 0.696, 0.317, 0.543]
    },
    // hunter: [rounds, average score, range, keep, press, strafe, dodge, retreat, reload, skill, puppet, escape, charge, crowd]
    hunter: {
      'all/f': [78400, 0.301, 0.59, 0.698, 0.607, 0.43, 0.847, 0.844, 0.412, 0.21, 0.184, 0.19, 0.771, 0.09],
      'all/g': [10031, 0.603, 0, 0.934, 0.359, 0.552, 0.917, 0.958, 0.693, 0.308, 0.072, 0.842, 0.938, 0.115],
      'blade/m': [3085, 0.656, 0.388, 0.937, 0.338, 0.705, 0.411, 0.359, 0.786, 0.008, 0.916, 0.338, 0.387],
      'blade/t': [3141, 0.518, 0.324, 0.865, 0.184, 0.568, 0.578, 0.887, 0.039, 0.654, 0.043, 0.549, 0.136],
      'chakram/m': [3064, 0.621, 0.07, 0.02, 0.491, 0.492, 0.606, 0.104, 0.662, 0.566, 0.1, 0.861, 0.974],
      'chakram/t': [3130, 0.376, 0.014, 0.035, 0.299, 0.179, 0.347, 0.089, 0.338, 0.98, 0.448, 0.601, 0.721],
      'engineer/m': [3086, 0.506, 0.812, 0.52, 0.109, 0.055, 0.965, 0.653, 0.763, 0.118, 0.833, 0.72, 0.863],
      'engineer/t': [3137, 0.321, 0.68, 0.086, 0.438, 0.692, 0.674, 0.382, 0, 0.492, 0.566, 0.28, 0.154],
      'hunter/m': [6132, 0.531, 0.742, 0.003, 0.245, 0.483, 0.945, 0.533, 0.734, 0.29, 0.798, 0.659, 0.917],
      'hunter/t': [6246, 0.499, 0.584, 0.197, 0.901, 0.541, 0.997, 0.017, 0.928, 0.763, 0.117, 0.139, 0.393],
      'knight/m': [3070, 0.65, 0.652, 0.514, 0.948, 0.196, 0.876, 0.877, 0.916, 0.479, 0.734, 0.723, 0.468],
      'knight/t': [3128, 0.617, 0.241, 0.25, 0.241, 0.809, 0.928, 0.701, 0.14, 0.367, 0.944, 0.154, 0.158],
      'puppeteer/m': [3058, 0.382, 0.008, 0.913, 0.951, 0.759, 0.767, 0.347, 0.344, 0.084, 0.382, 0.068, 0.183],
      'puppeteer/t': [3128, 0.425, 0.234, 0.842, 0.968, 0.097, 0.869, 0.807, 0.438, 0.579, 0.987, 0.255, 0.185],
      'red/m': [3085, 0.58, 0.258, 0.979, 0.618, 0.545, 1, 0.976, 0.434, 0.119, 0.857, 0.927, 0.985],
      'red/t': [3142, 0.413, 0.831, 0.17, 0.939, 0.649, 0.809, 0.447, 0.665, 0.367, 0.079, 0.186, 0.495]
    },
    // engineer: [rounds, average score, range, keep, press, strafe, dodge, retreat, reload, skill, puppet, droneMin, crowd]
    engineer: {
      'all/f': [78400, 0.396, 0.866, 0.647, 0.264, 0.537, 0.887, 0.593, 0.299, 0.368, 0.131, 0.284, 0.187],
      'all/g': [10918, 0.648, 0.292, 0.569, 0.231, 0.68, 0.326, 0.732, 0.915, 0.484, 0.714, 0.087, 0.524],
      'blade/m': [3088, 0.503, 0.431, 0.942, 0.803, 0, 0.956, 0.09, 0.75, 0.551, 0.997, 0.884],
      'blade/t': [3150, 0.375, 0.452, 0.902, 0.063, 0.566, 0.427, 0.864, 0.726, 0.166, 0.38, 0.723],
      'chakram/m': [3086, 0.607, 0.408, 0.078, 0.142, 0.404, 0.64, 0.465, 0.873, 0.552, 0.815, 0.084],
      'chakram/t': [3144, 0.413, 0.227, 0.316, 0.052, 0.057, 0.336, 0.748, 0.41, 0.928, 0.235, 0.019],
      'engineer/m': [6144, 0.51, 0.341, 0.127, 0.176, 0.825, 1, 0.735, 0.997, 0.196, 0.244, 0.112],
      'engineer/t': [6266, 0.5, 0.471, 0.576, 0.346, 0.144, 0.852, 0.825, 0.668, 0.968, 0.515, 0.163],
      'hunter/m': [3086, 0.543, 0.018, 0.182, 0.388, 0.456, 0.922, 0.583, 0.655, 0.006, 0.969, 0.108],
      'hunter/t': [3137, 0.679, 0.653, 0.924, 0.032, 0.337, 0.916, 0.061, 0.908, 0.088, 0.378, 0.024],
      'knight/m': [3084, 0.529, 1, 0.925, 0.422, 0.549, 0.952, 0.786, 0.395, 0.279, 0.025, 0.761],
      'knight/t': [3136, 0.361, 0.89, 0.663, 0.398, 0.349, 0.93, 0.618, 0.5, 0.424, 0.99, 0.356],
      'puppeteer/m': [3083, 0.59, 0.436, 0.6, 0.397, 0.33, 0.816, 0.159, 0.276, 0.127, 0.633, 0.274],
      'puppeteer/t': [3147, 0.591, 0.937, 0.381, 1, 0.984, 0.997, 0.703, 0.993, 0.267, 0.598, 0.192],
      'red/m': [3071, 0.495, 0.521, 0.228, 0.076, 0.623, 0.992, 0.448, 0.809, 0.25, 0.02, 0.012],
      'red/t': [3131, 0.765, 0.083, 0.123, 0.06, 0.694, 0.746, 0.995, 0.653, 0.983, 0.724, 0.076]
    },
    // blade: [rounds, average score, dodge, retreat, skill, zig, leave, crowd]
    blade: {
      'all/f': [78400, 0.363, 0.152, 0.568, 0.862, 0.383, 0.351, 0.123],
      'all/g': [8745, 0.556, 0.84, 0.833, 0.246, 0.829, 0.135, 0.356],
      'blade/m': [6127, 0.499, 0.669, 0.057, 0.805, 0.752, 0.918],
      'blade/t': [6252, 0.5, 0.765, 0.558, 0.919, 0.424, 0.276],
      'chakram/m': [3086, 0.641, 0.479, 0.67, 0.468, 0.427, 0.944],
      'chakram/t': [3143, 0.384, 0.733, 0.933, 0.594, 0.215, 0.991],
      'engineer/m': [3088, 0.515, 0.612, 0.568, 0.722, 0.539, 0],
      'engineer/t': [3150, 0.625, 0.892, 0.823, 0.032, 0.127, 0.892],
      'hunter/m': [3085, 0.354, 0.99, 0.444, 0.739, 0.344, 0.726],
      'hunter/t': [3141, 0.482, 0.577, 0.152, 0.246, 0.883, 0.117],
      'knight/m': [3087, 0.579, 0.179, 0.862, 0.89, 0.63, 0.837],
      'knight/t': [3143, 0.706, 0.804, 0.93, 0.673, 0.011, 0.203],
      'puppeteer/m': [3086, 0.622, 0.175, 0.663, 0.268, 0.24, 0],
      'puppeteer/t': [3140, 0.541, 0.139, 0.904, 0.25, 0.733, 0],
      'red/m': [3088, 0.553, 0.156, 0.468, 0.583, 0.38, 0.036],
      'red/t': [3148, 0.535, 0.861, 0.943, 0.453, 0.262, 0.714]
    },
    // puppeteer: [rounds, average score, range, keep, press, strafe, dodge, retreat, skill, waitQ, drill, crowd]
    puppeteer: {
      'all/f': [78400, 0.402, 0.333, 0.428, 0.934, 0.824, 0.55, 0.301, 0.327, 0.428, 0.03, 0.111],
      'all/g': [10006, 0.509, 0.27, 0.963, 0.821, 0.967, 0.141, 0.761, 0.856, 0.507, 0.348, 0.735],
      'blade/m': [3086, 0.384, 0.408, 0.974, 0.455, 0.394, 0.412, 0, 0.774, 0.828, 0.509],
      'blade/t': [3140, 0.459, 0.272, 0.214, 0.253, 0.715, 0.032, 0.461, 0.596, 0.475, 0.504],
      'chakram/m': [3063, 0.758, 0.032, 0.193, 0.235, 0.134, 0.532, 0.57, 0.82, 0.037, 0.492],
      'chakram/t': [3136, 0.46, 0.222, 0.203, 0.037, 0.939, 0.598, 0.205, 0.577, 0.345, 0.65],
      'engineer/m': [3083, 0.453, 0.111, 0.084, 0.717, 0.092, 0.521, 0.636, 0.363, 0.748, 0.241],
      'engineer/t': [3147, 0.409, 0.547, 0.67, 0.936, 0.882, 0.894, 0.573, 0.927, 0.278, 0.306],
      'hunter/m': [3058, 0.643, 0.414, 0.321, 0.731, 0.421, 0.899, 0.632, 0.655, 0.123, 0.262],
      'hunter/t': [3128, 0.575, 0.295, 0.003, 0.31, 0.706, 0.558, 0.07, 0.935, 0.014, 0.225],
      'knight/m': [3064, 0.58, 0.626, 0.123, 0.72, 0.472, 0.779, 0.379, 0.98, 0.344, 0.622],
      'knight/t': [3132, 0.485, 0, 0.094, 0.505, 0.407, 0.07, 0.524, 0.527, 0.377, 0.261],
      'puppeteer/m': [6134, 0.505, 0.786, 0.579, 0.349, 0.547, 0.721, 0.75, 0.872, 0.386, 0.876],
      'puppeteer/t': [6254, 0.5, 0.493, 0.333, 0.162, 0.58, 0.989, 0.345, 0.809, 0.76, 0.684],
      'red/m': [3086, 0.663, 0.298, 0.602, 0.815, 0.412, 0.806, 0.258, 0.714, 0.084, 0.529],
      'red/t': [3139, 0.572, 0.407, 0.438, 0.504, 0.274, 0.853, 0.67, 0.76, 0.714, 0.21]
    },
    // knight: [rounds, average score, dodge, retreat, skill, guard, crowd]
    knight: {
      'all/f': [78400, 0.391, 0.142, 0.842, 0.835, 0.394, 0.262],
      'all/g': [9068, 0.628, 0.897, 0.288, 0.186, 0.543, 0.623],
      'blade/m': [3087, 0.421, 0.221, 0.292, 0.84, 0.851],
      'blade/t': [3143, 0.294, 0.559, 0.25, 0.489, 0.904],
      'chakram/m': [3066, 0.616, 0.441, 0.266, 0.073, 0.582],
      'chakram/t': [3123, 0.332, 0.497, 0.621, 0.937, 0.687],
      'engineer/m': [3084, 0.486, 0.707, 0.088, 0.271, 0.746],
      'engineer/t': [3136, 0.639, 0.619, 0.051, 0.075, 0.716],
      'hunter/m': [3070, 0.387, 0.794, 0.822, 0.233, 0.9],
      'hunter/t': [3128, 0.383, 0.295, 0.521, 0.087, 0.832],
      'knight/m': [6136, 0.503, 0.369, 0.101, 0.047, 0.036],
      'knight/t': [6250, 0.499, 0.896, 0.39, 0.684, 0.952],
      'puppeteer/m': [3064, 0.428, 0.804, 0.23, 0.373, 0.117],
      'puppeteer/t': [3132, 0.515, 0.704, 0.909, 0.31, 0.715],
      'red/m': [3081, 0.544, 0.773, 0.726, 0.522, 0.906],
      'red/t': [3135, 0.617, 0.765, 0.931, 0, 0.89]
    },
    // chakram: [rounds, average score, range, keep, dodge, retreat, skill, crowd]
    chakram: {
      'blade/m': [3086, 0.368, 0.03, 0.683, 0.664, 0.432, 0.005],
      'blade/t': [3143, 0.616, 0.033, 0.741, 0.344, 0.447, 0.007],
      'chakram/m': [6134, 0.51, 0.255, 0.002, 0.669, 0.798, 0.575],
      'chakram/t': [6240, 0.499, 0.466, 0.181, 0.698, 0.202, 0.476],
      'engineer/m': [3086, 0.445, 0.476, 0.251, 0.938, 0.567, 0.121],
      'engineer/t': [3144, 0.587, 0.102, 0.029, 0.777, 0.666, 0.383],
      'hunter/m': [3064, 0.421, 0.287, 0.043, 0.619, 0.819, 0.035],
      'hunter/t': [3130, 0.624, 0.039, 0.665, 0.133, 0.798, 0.211],
      'knight/m': [3066, 0.391, 0.469, 0.661, 0.985, 0.254, 0.982],
      'knight/t': [3123, 0.668, 0.55, 0.078, 0.362, 0.154, 0.559],
      'puppeteer/m': [3064, 0.252, 0.283, 0.025, 0.242, 0.797, 0.232],
      'puppeteer/t': [3136, 0.54, 0.269, 0.538, 0.55, 0.009, 0.292],
      'red/m': [3082, 0.472, 0.507, 0.048, 0.756, 0.2, 0.302],
      'red/t': [3137, 0.705, 0.621, 0.347, 0.851, 0.901, 0.52]
    }
  };
  // END TRAINED
  let MEMORY = {};
  function resetMemory() {
    MEMORY = {};
    for (const hero in TRAINED) {
      MEMORY[hero] = {};
      for (const key in TRAINED[hero]) {
        const [n, base, ...xs] = TRAINED[hero][key], x = {};
        (TACTIC_KEYS[hero] || []).forEach((k, j) => { if (Number.isFinite(xs[j])) x[k] = xs[j]; });
        MEMORY[hero][key] = {n, base, x};
      }
    }
  }
  resetMemory();
  // How fast bots learn: step size, and try-out spread (sigma, shrinking by half-life rounds to floor).
  const LEARN = {rate: 0.4, sigma: 0.22, half: 200, floor: 0.06};
  // Nam and Nữ are one hero in two looks, so they learn and remember as one ('red').
  const learnerId = id => id === 'green' ? 'red' : id;
  // A duel is learned per foe hero and mode (hearts '/t', health '/m'). A crowd fight (3+ heroes
  // each on their own, health mode: Hỗn Chiến, Chạy Bo) is one 'all/f' memory per hero: there
  // everyone fights everyone, so what matters is how to play among many. Đấu Đội (teams) is one
  // 'all/g' memory per hero.
  const matchKey = (engine, foeId) => engine.hearts ? learnerId(foeId) + '/t' : engine.squad ? 'all/g' :
    engine.crowd ? 'all/f' : learnerId(foeId) + '/m';
  // Exploration shrinks as a matchup is learned: wide at first, small once it is well known.
  const spread = n => Math.max(LEARN.floor, LEARN.sigma / Math.sqrt(1 + n / LEARN.half));
  function gaussian() {
    const u = 1 - Math.random(), v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  // This bot's tactics against `foeId` right now: the learned value plus its own try-out this round.
  function tacticsFor(engine, i, foeId) {
    const p = engine.state.players[i], brain = engine.brains[i], hero = p.tankId, out = {};
    for (const key in TACTICS) out[key] = tacticDefault(hero, key);
    const keys = tacticKeys(engine, hero);
    if (!keys.length || engine.untrained[i] || (!foeId && !engine.crowd && !engine.squad)) return out;
    const entry = MEMORY[learnerId(hero)]?.[matchKey(engine, foeId)];
    const sigma = brain.noise ? spread(entry?.n || 0) : 0;
    for (const key of keys) {
      const [, lo, hi] = TACTICS[key];
      const u = clamp((entry?.x[key] ?? toUnit(key, out[key])) + sigma * (brain.noise?.[key] || 0), 0, 1);
      out[key] = lo + u * (hi - lo);
    }
    return out;
  }

  function think(engine, i, dt) {
    const {players, bullets, walls, time, zone} = engine.state;
    const p = players[i], brain = engine.brains[i];
    brain.delay -= dt;
    brain.route -= dt;
    brain.load -= dt;
    if (brain.delay > 0) return brain.action;
    brain.delay = 0.10 + Math.random() * 0.075;

    let foe, distance = Infinity, visible = false, allies = 0;
    const sight = [];  // every foe in sight
    for (const q of players) {
      if (!q.alive || q === p || q.air === 'plane' || q.air === 'chute') continue;
      if (p.team && p.team === q.team) {
        if (engine.squad && d2(p, q) < 320 ** 2) allies++;
        continue;
      }
      const range = d2(p, q);
      if (q.hidden && range > BUSH.sight ** 2) continue;  // lost in a bush
      const clear = q.power !== 'ghost' && range < 540 ** 2 &&
        trace(walls, p, q.x - p.x, q.y - p.y, SHOT_RADIUS + 2).fraction === 1;
      if (!clear && range > HUNT ** 2 && engine.worldW * engine.worldH > 30e6) continue;  // big island: far foes are unknown
      // Đấu Đội: a foe in its own base heals and hurts intruders: not worth a chase.
      if (engine.squad && engine.baseAt(q) === q.team && !(clear && range < 300 ** 2)) continue;
      if (clear) sight.push(q);
      if ((clear && !visible) || (clear === visible && range < distance)) {
        foe = q;
        distance = range;
        visible = clear;
      }
    }

    // Learned tactics against this foe; time spent facing each foe hero decides what the round teaches.
    if (foe) brain.lastFoeId = foe.tankId;
    const T = tacticsFor(engine, i, brain.lastFoeId);
    if (foe && visible) brain.fought[foe.tankId] = (brain.fought[foe.tankId] || 0) + 1;

    const action = {};
    if (!p.air) brain.escape = false;
    if (p.air) {
      // Lao Thủ in the sky: keep the landing mark on the foe, then dive after a short hover.
      let target = foe;
      for (const q of players) {
        if (q === p || !q.alive || (p.team && p.team === q.team) || q.air) continue;
        if (!target || target.air || d2(p, q) < d2(p, target)) target = q;
      }
      if (target && !target.air && brain.escape) {
        // Jumped to get away: land on the open spot in range furthest from the foe.
        const inside = q => walls.some(w => q.x >= w.x - RADIUS && q.x <= w.x + w.w + RADIUS && q.y >= w.y - RADIUS && q.y <= w.y + w.h + RADIUS);
        let best = -1;
        for (let k = 0; k < 16; k++) {
          const a = k / 16 * Math.PI * 2;
          for (const r of [LEAP.range, LEAP.range * 0.7]) {
            const q = {x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r};
            if (q.x < RADIUS || q.y < RADIUS || q.x > engine.worldW - RADIUS || q.y > engine.worldH - RADIUS || inside(q)) continue;
            const far = d2(q, target);
            if (far > best) { best = far; action.a = a; action.reach = r; }
            break;
          }
        }
      } else if (target && !target.air) {
        action.a = Math.atan2(target.y - p.y, target.x - p.x);
        action.reach = Math.sqrt(d2(p, target));
      }
      if (p.air === 'up') brain.hoverWait = brain.escape ? 0.05 : 0.12 + Math.random() * 0.40;
      else if (p.air === 'hover' && (brain.hoverWait -= brain.delay) <= 0) action.skill = true;
      brain.action = action;
      return action;
    }
    if (!p.piloting) brain.pilotLife = p.hp + p.armor;
    if (p.piloting) {
      // Bot piloting RC Combat Drone: fly toward nearest foe, fire plasma bolts, detonate early when close!
      const myDrone = engine.state.missiles.find(m => m.drone && m.owner === i);
      if (myDrone && foe && !foe.air) {
        const clear = trace(walls, myDrone, foe.x - myDrone.x, foe.y - myDrone.y, DRONE.hitbox).fraction === 1;
        const nav = clear ? foe : waypoint(engine, myDrone, foe, DRONE.hitbox + 2);
        action.moveA = Math.atan2(nav.y - myDrone.y, nav.x - myDrone.x);
        action.a = Math.atan2(foe.y - myDrone.y, foe.x - myDrone.x);
        const dist2 = d2(myDrone, foe);
        if (clear && dist2 < (DRONE.shotSpeed * DRONE.shotLife * 0.85) ** 2) action.fire = true;
        if (myDrone.age >= DRONE.arm && dist2 <= (DRONE.radius * 0.78) ** 2 && !(foe.invuln > 0.3)) action.skill = true;
      }
      // She stands still while flying it: blow it up early once her own body takes a hit.
      if (myDrone && myDrone.age >= DRONE.arm && p.hp + p.armor < (brain.pilotLife ?? Infinity)) action.skill = true;
      brain.action = action;
      return action;
    }
    // Nobody in sight and the magazine is running low: swap in a fresh one now.
    if (!visible && p.mag && p.ammo <= Math.floor(p.mag * 0.4) && !p.reload) action.reload = true;
    const charger = WEAPONS[p.tankId]?.charge;

    const outOfZone = zone && Math.hypot(p.x - zone.x, p.y - zone.y) > Math.max(48, zone.r - 56);
    // Low armor and nobody in sight: hold still for a moment so armor regen can refill it,
    // instead of walking straight into the next fight. Seen foes are still fought.
    const canRegen = !!statsOf(p.tankId).armorRegen && p.maxArmor > 0;
    if (canRegen && !visible && p.armor < p.maxArmor * 0.3 && !brain.resting && engine.clock - (brain.restClock || -99) > 12) {
      brain.resting = true; brain.restClock = engine.clock;
    }
    if (brain.resting && (visible || p.armor >= p.maxArmor * 0.8 || engine.clock - brain.restClock > 6)) brain.resting = false;

    // Tactics: `hide` breaks line of sight instead of trading hits, when the gun is reloading,
    // when life is low against a healthier foe (armor grows back out of combat), or, for Rối Sư,
    // while the puppet (his real strength) is on cooldown. A foe right on top is fought instead.
    const share = lifeShare(p), foeShare = foe ? lifeShare(foe) : 1;
    const gunner = p.tankId === 'red' || p.tankId === 'green' || p.tankId === 'hunter' || p.tankId === 'engineer';
    let hide = false;
    if (foe && !outOfZone && distance > 85 ** 2) {
      if (p.tankId === 'puppeteer' && !p.puppet && p.skillCd > T.waitQ && !(foeShare < 0.34 && share > 0.5)) hide = true;
      else if (gunner && p.reload > 0.6 && visible && distance < T.reload ** 2) hide = true;
      else if (canRegen && share < T.retreat && foeShare > share + 0.25) hide = true;
      // Crowd fight with two or more foes in sight: step out of view and let them fight it out,
      // unless the nearest foe is already worn down enough to finish off. Đấu Đội: the same when
      // more foes are in sight than this bot and its allies close by.
      else if (outnumbered(engine, sight, allies) && foeShare > T.crowd) hide = true;
    }
    if (!hide) brain.hideAt = null;
    else if (visible && (!brain.hideAt || engine.clock - brain.hideClock > 0.6)) {
      brain.hideAt = hideSpot(engine, p, outnumbered(engine, sight, allies) ? sight : [foe]);
      brain.hideClock = engine.clock;
    }

    if (foe && visible) {
      brain.route = 0;
      brain.lastSeen = engine.clock;
      if (brain.foe !== foe) {
        brain.load = Math.max(brain.load, 0.7 + Math.random() * 0.9);
        brain.foe = foe;
        brain.puppetShots = Math.random() < T.puppet;
        brain.error = Math.random() * 0.36 - 0.18;
      }
      const direction = Math.atan2(foe.y - p.y, foe.x - p.x);
      action.a = direction + brain.error;
      // A blinking foe (just lost a heart) or one up in the sky cannot be hit: wait instead of wasting rounds.
      // A knight's raised shield facing us reflects shots and blocks cuts: walk round it instead.
      const shielded = foe.guard > 0 && Math.abs(angleGap(direction + Math.PI, foe.guardA)) <= GUARD.arc + 0.2;
      const untouchable = foe.invuln > 0.6 || !!foe.air || shielded;
      if (p.tankId === 'knight' && !oneShot(p.power)) {
        // Hiệp Sĩ Khiên: launch 3-hit sword-wave + Excalibur combos at mid/close range;
        // raise giant 4s reflect shield against incoming fire and slam shockwave when enemy is in range.
        action.a = direction + brain.error;  // same aim error as the gun bots
        action.moveA = direction;
        if (p.guard > 0) {
          action.a = direction;
          if (p.guardAge >= GUARD.arm && distance < (RADIUS + GUARD.range - 12) ** 2 &&
              (p.guardCharge >= GUARD.heartCharge || p.guard < 0.7) && Math.random() < 0.65 * T.skill) action.skill = true;
        } else {
          const comboRange = p.combo === 2 ? CLEAVE.exRange - 18 : 210;
          action.fire = brain.load <= 0 && distance < comboRange ** 2 && !untouchable;
          // Sword waves fly like shots, so each swing waits the gun bots' reaction time.
          if (action.fire && !p.cooldown) brain.load = 0.85 + Math.random() * 0.85;
          let incoming = false;
          for (const b of bullets) {
            if (!engine.foeShot(b, p, i)) continue;
            const x = p.x - b.x, y = p.y - b.y, speed = Math.hypot(b.vx, b.vy) || SHOT_SPEED;
            const along = (x * b.vx + y * b.vy) / speed, side = (x * b.vy - y * b.vx) / speed;
            if (along > 0 && along < 190 && Math.abs(side) < 34) { incoming = true; break; }
          }
          if (!p.skillCd && !(p.cleave > 0) && !(p.recover > 0) && distance < 340 ** 2 &&
              Math.random() < (incoming ? T.guard : 0.1 * T.skill)) action.skill = true;
        }
        if (outOfZone) action.moveA = Math.atan2(zone.nextY - p.y, zone.nextX - p.x);
        else if ((engine.crowd || engine.squad) && hide && brain.hideAt && !(p.guard > 0)) hideMove(engine, p, brain, action);
        else if (untouchable && distance < 130 ** 2 && !(p.guard > 0)) action.moveA = direction + Math.PI * 0.6 * brain.side;
        brain.action = action;
        return action;
      }
      if (p.tankId === 'chakram' && !oneShot(p.power)) {
        // Chiến Binh Vòng Đao: keep a throwing distance, throw while a ring is in hand, circle the
        // foe; Q against incoming fire or a foe up close, fan the rings out once it is in reach.
        action.a = direction + brain.error;  // full aim error, like the gun bots
        const near = distance < (RING.range + 10) ** 2;
        action.fire = brain.load <= 0 && near && !untouchable && engine.ringsHeld(i) > 0;
        if (action.fire && !p.cooldown) brain.load = 0.85 + Math.random() * 0.85;  // same reaction as the gun bots
        let incoming = false;
        for (const b of bullets) {
          if (!engine.foeShot(b, p, i)) continue;
          const x = p.x - b.x, y = p.y - b.y, speed = Math.hypot(b.vx, b.vy) || SHOT_SPEED;
          const along = (x * b.vx + y * b.vy) / speed, side = (x * b.vy - y * b.vx) / speed;
          if (along > 0 && along < 170 && Math.abs(side) < 30) { incoming = true; break; }
        }
        if (p.orbit > 0) {
          action.a = direction;
          if (p.orbitAge >= 0.6 && distance < (ORBIT.range * 0.85) ** 2 && !untouchable && Math.random() < 0.3 * T.skill) action.skill = true;
        } else if (!p.skillCd && !(p.recover > 0) && (incoming || distance < 110 ** 2) && Math.random() < (incoming ? 0.5 : 0.25) * T.skill) {
          action.skill = true;
        }
        const d = Math.sqrt(distance);
        action.moveA = d > T.range ? direction : d < T.keep ? direction + Math.PI : direction + Math.PI * 0.5 * brain.side;
        if (Math.random() < 0.02) brain.side = -brain.side;
        if (outOfZone) action.moveA = Math.atan2(zone.nextY - p.y, zone.nextX - p.x);
        brain.action = action;
        return action;
      }
      const melee = MELEE[p.tankId];
      if (melee && !oneShot(p.power)) {
        // Song Kiếm: run in and cut; dash in from mid range (Ảnh Bộ cuts on the way through).
        // Same reaction time and aim error as the gun bots, so matches stay fair.
        action.a = direction + brain.error * 0.6;
        action.fire = brain.load <= 0 && distance < (RADIUS + melee.reach - 4) ** 2 && !untouchable;
        if (action.fire && !p.cooldown) brain.load = 0.85 + Math.random() * 0.85;
        const life = p.hp + p.armor;
        const lurking = (engine.crowd || engine.squad) && hide && brain.hideAt;
        if (SKILLS[p.tankId] === 'dash' && !p.skillCd && !untouchable && !lurking && distance > 55 ** 2 &&
            distance < (DASH.speed * DASH.time * 1.1) ** 2 && Math.random() < 0.35 * T.skill) {
          action.skill = true;
          brain.dashLife = life;
        }
        // Ảnh Bộ: a 2nd short dash chases a foe that got away. The 3rd press is the way out:
        // she goes back to her shadow when nobody is left in reach to cut, when she got hurt
        // since dashing in, or just before the shadow fades.
        if (p.shadowTime > 0 && !p.dash) {
          const inReach = distance < (RADIUS + melee.reach + 12) ** 2 && !untouchable;
          const hurt = life < (brain.dashLife || 0) - 12 || share < T.retreat;
          const leave = (hurt || (!inReach && distance > (DASH.speed * DASH.time * 1.15) ** 2) || p.shadowTime < 0.35) &&
            d2(foe, {x: p.shadowX, y: p.shadowY}) > distance;
          if (p.dashLeft > 0 && !inReach && !untouchable && !hurt && distance > 42 ** 2 &&
              distance < (DASH.speed * DASH.time * 1.15) ** 2 && Math.random() < 0.45 * T.skill) {
            action.skill = true;
          } else if (leave && Math.random() < T.leave) {
            // With a dash left, the 2nd dash goes toward the shadow first; the next press blinks home.
            action.skill = true;
            if (p.dashLeft > 0) action.skillA = Math.atan2(p.shadowY - p.y, p.shadowX - p.x);
          }
        }
        // Đâm Lén: a close foe looking elsewhere gets circled toward its back first.
        else if (distance < 90 ** 2 && !untouchable &&
            Math.abs(Math.atan2(Math.sin(direction + Math.PI - foe.a), Math.cos(direction + Math.PI - foe.a))) > 1.0) {
          const bx = foe.x - Math.cos(foe.a) * 38, by = foe.y - Math.sin(foe.a) * 38;
          action.moveA = Math.atan2(by - p.y, bx - p.x);
        }
        if (outOfZone) action.moveA = Math.atan2(zone.nextY - p.y, zone.nextX - p.x);
        else if (lurking && !(p.shadowTime > 0)) hideMove(engine, p, brain, action);
        else if (untouchable && distance < 130 ** 2) action.moveA = direction + Math.PI * 0.6 * brain.side;
        else if (action.moveA === undefined) {
          // Walking up to a loaded gun: zigzag so the shots miss. A reloading foe gets a straight rush.
          const loaded = WEAPONS[foe.tankId] && !(foe.reload > 0) && foe.ammo > 0;
          const zig = loaded && distance > 110 ** 2 ? (Math.floor(engine.clock * 2.2 + i) % 2 ? T.zig : -T.zig) : 0;
          action.moveA = direction + zig;
        }
        brain.action = action;
        return action;
      }
      const cut = WEAPONS[p.tankId]?.slash;
      if (cut && brain.slashing) {
        // Lao Thủ slash: let go of the short press now.
        action.fire = false;
        brain.slashing = false;
      } else if (cut && p.power !== 'laser' && distance < (RADIUS + cut.reach - 6) ** 2 && !p.cooldown && !untouchable &&
          brain.load <= 0 && !(p.charge >= charger.tap) && !p.air && !(p.recover > 0)) {
        action.a = direction;
        action.fire = true;
        brain.slashing = true;
        brain.load = 0.6 + Math.random() * 0.6;  // a reaction between slashes too, not every cooldown
      } else if (charger && p.charge > 0 && p.power !== 'laser') {
        // Lao Thủ: keep holding until the planned charge is reached, then let go to throw.
        action.fire = p.charge < brain.chargeGoal && !untouchable;
      } else if (brain.load <= 0 && !p.cooldown && !(p.reload > 0) && !untouchable) {
        action.fire = true;
        // A raised puppet is Rối Sư's strength and breaks after a few hits (stunning him):
        // shoot it down when it is in clear sight.
        const m = foe.puppet;
        if (m && !(m.rise > 0) && !p.puppet && brain.puppetShots !== false && d2(p, m) < 330 ** 2 &&
            trace(walls, p, m.x - p.x, m.y - p.y, SHOT_RADIUS + 2).fraction === 1) {
          action.a = Math.atan2(m.y - p.y, m.x - p.x) + brain.error * 0.5;
        }
        // Lao Thủ: charge just enough for the javelin to reach the foe before it drops (far: full).
        if (charger) {
          const need = (Math.sqrt(distance) - charger.near) / (charger.far - charger.near) + 0.12 + T.charge;
          const k = clamp(need, 0.04, 1);
          brain.chargeGoal = k > 0.85 ? charger.time : charger.tap + (charger.time - charger.tap) * k;
        }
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
      // Rối Sư while controlling his puppet: tap to leap-slash at mid-close range, hold to spit poison needles, or press Q to possess-dash!
      if (p.tankId === 'puppeteer' && p.puppet && !oneShot(p.power)) {
        if (brain.slashing) {
          action.fire = false;
          brain.slashing = false;
        } else if (p.charge > 0) {
          action.fire = p.charge < (brain.chargeGoal || PUPPET.needleTime) && !untouchable;
        } else if (!p.puppet.rise && !p.cooldown && !untouchable) {
          if (brain.load <= 0 && distance < (PUPPET.lungeRange + PUPPET.slashReach) ** 2 && Math.random() < 0.72) {
            action.a = direction;
            action.fire = true;
            brain.slashing = true;
            brain.load = 0.6 + Math.random() * 0.6;  // same pause between slashes as the other slashers
          } else if (brain.load <= 0 && distance < 300 ** 2) {
            action.fire = true;
            brain.chargeGoal = PUPPET.needleTap + (PUPPET.needleTime - PUPPET.needleTap) * (0.4 + Math.random() * 0.6);
            brain.load = 0.75 + Math.random() * 0.6;
          }
        }
        // Q combo: Q1 and Q2 fly him in slashing (about 118 px each), Q3 jumps and drills down
        // `drillRange` px ahead, so it waits for the foe to stand near that spot.
        const m = p.puppet;
        if (!m.rise && (m.age || 0) >= PUPPET.arm && !(m.comboCd > 0) && !untouchable && !p.dash) {
          const d = Math.sqrt(distance);
          if ((m.combo || 0) < 2 && d > 45 && d < PUPPET.dashSpeed * PUPPET.dashTime + 20 && Math.random() < 0.3 * T.skill) {
            action.skill = true;
            action.skillA = direction;
          } else if (m.combo === 2 && Math.abs(d - PUPPET.drillRange) < PUPPET.drillRadius * T.drill && Math.random() < 0.5 * T.skill) {
            action.skill = true;
            action.skillA = direction;
          }
          if (action.skill) action.fire = false;
        }
        if (outOfZone) action.moveA = Math.atan2(zone.nextY - p.y, zone.nextX - p.x);
        else if (distance < 95 ** 2) action.moveA = direction + Math.PI;
        else if (distance > 180 ** 2) action.moveA = direction;
        else action.moveA = direction + brain.side * Math.PI / 2;
        brain.action = action;
        return action;
      }
      // Thiên Thương Giáng as a way out: hurt and pressed up close, jump (shots fly through in
      // the sky) and come down far from the foe (see the p.air branch above).
      if (SKILLS[p.tankId] === 'leap' && !p.skillCd && !(p.skillTime > 0) && !(p.recover > 0) && distance < 150 ** 2 &&
          (share < T.escape || (closeFighter(foe) && share < T.escape + 0.3)) && foeShare >= share && Math.random() < 0.5) {
        action.skill = true;
        action.fire = false;
        brain.escape = true;
      }
      // Thiên Thương Giáng onto a foe in range (not every time, and not onto a blinking one).
      if (!action.skill && SKILLS[p.tankId] === 'leap' && !p.skillCd && !(p.skillTime > 0) && !(p.recover > 0) && distance > 90 ** 2 &&
          distance < (LEAP.range * 0.9) ** 2 && !(foe.invuln > 0.3) && !foe.air && Math.random() < 0.25 * T.skill) {
        action.skill = true;
        action.fire = false;
      }
      // RC Combat Drone: deploy when foe is at mid-range and bot has breathing room.
      // She stands still while flying it, so only from a safe distance.
      if (SKILLS[p.tankId] === 'drone' && !p.skillCd && distance > T.droneMin ** 2 && distance < (DRONE.seek * 0.85) ** 2 && !foe.air &&
          !(foe.invuln > 0.3) && Math.random() < 0.22 * T.skill) action.skill = true;
      // Lên Dây: raise the puppet when a fight is on.
      if (SKILLS[p.tankId] === 'puppet' && !p.skillCd && !p.puppet && !(p.recover > 0) && distance < 260 ** 2 &&
          !foe.air && Math.random() < 0.35 * T.skill) action.skill = true;
      // Keep 140-290 px; further from close fighters (Song Kiếm, a raised puppet). Close in when
      // the foe is reloading or Rối Sư has no puppet: that is the time to press.
      const keep = T.keep + (closeFighter(foe) && p.tankId !== 'puppeteer' ? 50 : 0);
      const press = foe.reload > 0.5 || (foe.tankId === 'puppeteer' && !foe.puppet);
      const reach = SKILLS[p.tankId] === 'leap' && !p.skillCd ? 210 : press ? Math.min(T.press, T.range) : T.range;
      if (outOfZone) action.moveA = Math.atan2(zone.nextY - p.y, zone.nextX - p.x);
      else if (hide && brain.hideAt) hideMove(engine, p, brain, action);
      else if (shielded) action.moveA = direction + brain.side * Math.PI * 0.55;  // flank the shield
      else if (distance < keep ** 2) {
        action.moveA = direction + Math.PI;
        // Song Kiếm right on top of a gunner: Lăn Né away.
        if (SKILLS[p.tankId] === 'roll' && !p.skillCd && foe.tankId === 'blade' && distance < 75 ** 2 && Math.random() < 0.4 * T.skill) {
          const far = ROLL.speed * ROLL.time * 0.7;
          if (trace(walls, p, Math.cos(action.moveA) * far, Math.sin(action.moveA) * far, RADIUS).fraction === 1) action.skill = true;
        }
      }
      else if (distance > reach ** 2) action.moveA = direction;
      else if (brain.load > T.strafe) action.moveA = direction + brain.side * Math.PI / 2;
    } else if ((brain.resting || hide) && !outOfZone && !wantedItem(engine, p, Math.min(200, Math.sqrt(distance)))) {
      // Hidden and hurt: wait for armor to come back instead of walking into the next fight.
      // A medkit or armor close by is still worth the short walk.
      brain.waypoint = null;
    } else if (foe || outOfZone || engine.squad) {
      if (engine.clock - brain.lastSeen > 0.9) brain.foe = null;
      // Đấu Đội with no foe to chase: head for the middle of the map, each bot to its own spot.
      const roam = engine.worldW * engine.worldH > 30e6;
      if (roam && brain.post && d2(p, brain.post) < 90 ** 2) brain.post = null;
      if (!foe && !brain.post) brain.post = roam ? roamPost(engine, p) : {x: engine.worldW * (0.4 + Math.random() * 0.2), y: engine.worldH * (0.2 + Math.random() * 0.6)};
      if (foe) brain.post = null;
      let destination = outOfZone ? {x: zone.nextX, y: zone.nextY} : foe || brain.post;
      if (!outOfZone) destination = wantedItem(engine, p, Math.min(Math.sqrt(distance), 290)) || destination;
      if (brain.route <= 0 || !brain.waypoint || d2(p, brain.waypoint) < 4 ** 2 || brain.goal !== destination) {
        brain.waypoint = waypoint(engine, p, destination);
        brain.goal = destination;
        brain.route = engine.cols > 35 ? 1.85 : 1.15;
      }
      const q = brain.waypoint;
      action.moveA = Math.atan2(q.y - p.y, q.x - p.x);
      action.to = q;
    }
    if (engine.squad) squadMove(engine, p, i, brain, action, T, visible ? foe : null);
    // Lost sight while charging: hold a little longer for the foe to reappear, then let go.
    if (charger && p.charge > 0 && !visible) action.fire = engine.clock - (brain.lastSeen || 0) < 1.2;
    if (foe && p.power === 'seeker' && !p.cooldown) {
      action.a = Math.atan2(foe.y - p.y, foe.x - p.x);
      action.fire = true;
      brain.load = 3.2;
    }
    // Song Kiếm whose dash ended out of sight of everyone: nobody to cut here, back to the shadow.
    if (p.shadowTime > 0 && !p.dash && !p.dashLeft && !visible && Math.random() < 0.5) action.skill = true;
    // A Lao Thủ diving down or Rối Sư drilling down nearby: run out of the landing circle.
    for (const q of players) {
      const drill = q.air === 'drillUp' || q.air === 'drillDown';
      if (q === p || !q.alive || (q.air !== 'down' && !drill) || !Number.isFinite(q.leapX)) continue;
      if (p.team && p.team === q.team) continue;
      const gap = Math.hypot(p.x - q.leapX, p.y - q.leapY);
      if (gap > (drill ? PUPPET.drillRadius : LEAP.radius) + RADIUS + 12 || Math.random() > 0.8) continue;
      delete action.to;
      action.moveA = gap > 1 ? Math.atan2(p.y - q.leapY, p.x - q.leapX) : Math.random() * Math.PI * 2;
    }
    // An enemy drone close by can blow up any moment: get out of its blast.
    for (const m of engine.state.missiles) {
      if (!m.drone || m.owner === i || (p.team && players[m.owner]?.team === p.team)) continue;
      const gap = Math.sqrt(d2(p, m));
      if (gap > DRONE.radius + RADIUS + 10 || Math.random() > 0.7) continue;
      delete action.to;
      action.moveA = gap > 1 ? Math.atan2(p.y - m.y, p.x - m.x) : Math.random() * Math.PI * 2;
    }
    for (const b of bullets) {
      if ((b.owner === i && !b.bounces) || p.power === 'shield' || p.power === 'ghost' || p.skillTime > 0) continue;
      if (p.team && players[b.owner]?.team === p.team) continue;
      const x = p.x - b.x, y = p.y - b.y;
      const speed = Math.hypot(b.vx, b.vy) || SHOT_SPEED;
      const along = (x * b.vx + y * b.vy) / speed;
      const side = (x * b.vy - y * b.vx) / speed;
      if (along < 0 || along > 100 || Math.abs(side) > 24 || Math.random() > T.dodge) continue;
      delete action.to;
      action.moveA = Math.atan2(b.vy, b.vx) + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
      // A bullet about to land: Lăn Né sideways when it is ready (not every time, bots miss too).
      if (SKILLS[p.tankId] === 'roll' && !p.skillCd && along < 70 && Math.random() < T.roll) {
        const reach = ROLL.speed * ROLL.time * 0.7;  // a roll into a nearby wall would stop short
        if (trace(walls, p, Math.cos(action.moveA) * reach, Math.sin(action.moveA) * reach, RADIUS).fraction === 1) action.skill = true;
      } else if (SKILLS[p.tankId] === 'leap' && !p.skillCd && !(p.recover > 0) && along < 60 && Math.random() < 0.35 * T.skill) {
        // Lao Thủ jumps out of the way (shots fly through in the sky), then dives onto a foe.
        action.skill = true;
        action.fire = false;
      }
      break;
    }
    action.pace = !engine.unlimited && time > engine.roundTime - 7 && !visible ? 0.52 : 0.80;
    brain.action = action;
    return action;
  }

  // Spread up to 12 players far apart across any giant or mega maze using farthest-point selection.
  // Farthest-point pick of count cells out of list (the first one at random).
  function spreadOut(list, count, cols) {
    if (!list.length || count <= 0) return [];
    const picked = [list[rand(list.length)]];
    while (picked.length < Math.min(count, list.length)) {
      let best = list[0], bestDist = -1;
      for (const cell of list) {
        if (picked.includes(cell)) continue;
        const p = center(cell, cols);
        let minD = Infinity;
        for (const chosen of picked) minD = Math.min(minD, d2(p, center(chosen, cols)));
        if (minD > bestDist) { bestDist = minD; best = cell; }
      }
      picked.push(best);
    }
    return picked;
  }

  // On the big island a bot only knows foes within HUNT px (or in sight); with nobody known it
  // walks from one named place to another inside the safe zone, as if looking around.
  const HUNT = 1500;
  function roamPost(engine, p) {
    const z = engine.state.zone, marks = (engine.state.landmarks || []).filter(m =>
      engine.groundAt(m) !== 'w' && (!z || Math.hypot(m.x - z.nextX, m.y - z.nextY) < z.nextR * 0.85));
    const m = marks.length ? marks[rand(marks.length)] : {x: z ? z.nextX : engine.worldW / 2, y: z ? z.nextY : engine.worldH / 2};
    return {x: m.x, y: m.y};
  }

  // Waiting yard bots: stroll to a random spot now and then, look about, fire a harmless shot.
  function lobbyThink(engine, i, dt) {
    const p = engine.state.players[i], brain = engine.brains[i], y = engine.state.yard;
    brain.delay -= dt;
    if (brain.delay > 0 && brain.action) return brain.action;
    brain.delay = 0.35 + Math.random() * 0.7;
    if (!y) return (brain.action = {});
    if (!brain.goal || d2(p, brain.goal) < 30 ** 2 || Math.random() < 0.12) {
      brain.goal = {x: y.x + 40 + Math.random() * (y.w - 80), y: y.y + 40 + Math.random() * (y.h - 80)};
    }
    const action = Math.random() < 0.25 ? {} : {moveA: Math.atan2(brain.goal.y - p.y, brain.goal.x - p.x), pace: LOBBY.pace};
    action.a = Math.random() < 0.3 ? Math.random() * Math.PI * 2 : (action.moveA ?? p.a);
    if (Math.random() < 0.08) action.fire = true;
    return (brain.action = action);
  }

  // Where a bot wants to land and when it jumps: a named place (or a field) its glide can reach
  // from the flight line, and the moment the plane passes closest to it, a little before.
  function pickLanding(engine, plane) {
    const reach = CHUTE.speed * CHUTE.time * 0.8, vx = Math.cos(plane.a), vy = Math.sin(plane.a);
    const t = engine.state.terrain || '', cols = engine.cols;
    const along = q => ((q.x - plane.x0) * vx + (q.y - plane.y0) * vy) / PLANE.speed;
    const off = q => Math.abs((q.x - plane.x0) * vy - (q.y - plane.y0) * vx);
    const dry = q => t[cellAt(q, cols, engine.rows)] !== 'w';
    const marks = (engine.state.landmarks || []).filter(m => dry(m) && off(m) < reach &&
      along(m) > plane.open + 0.5 && along(m) < plane.close - 0.5);
    let goal;
    if (marks.length && Math.random() < 0.8) {
      const m = marks[rand(marks.length)];
      goal = {x: m.x + (Math.random() - 0.5) * Math.min(m.r, 200), y: m.y + (Math.random() - 0.5) * Math.min(m.r, 200)};
    } else {
      for (let k = 0; k < 20 && !goal; k++) {
        const at = plane.open + 0.5 + Math.random() * Math.max(0.5, plane.close - plane.open - 1);
        const side = (Math.random() * 2 - 1) * reach;
        const q = {x: plane.x0 + vx * at * PLANE.speed - vy * side, y: plane.y0 + vy * at * PLANE.speed + vx * side};
        if (q.x > TILE * 2 && q.y > TILE * 2 && q.x < engine.worldW - TILE * 2 && q.y < engine.worldH - TILE * 2 && dry(q)) goal = q;
      }
      goal ||= {x: engine.worldW / 2, y: engine.worldH / 2};
    }
    const at = clamp(along(goal) - off(goal) / CHUTE.speed * 0.4 - Math.random() * 1.2, plane.open, plane.close);
    return {x: goal.x, y: goal.y, at};
  }

  // A bot on the plane jumps at its moment, then glides to its landing spot.
  function skyThink(engine, i) {
    const p = engine.state.players[i], drop = engine.brains[i]?.drop, plane = engine.state.plane;
    if (!drop) return {jump: p.air === 'plane' && !!plane && plane.t >= plane.open};
    if (p.air === 'plane') return {jump: !!plane && plane.t >= drop.at};
    // Let go in time: the jumper still coasts for about its speed times CHUTE.ease.
    if (d2(p, drop) < (12 + Math.hypot(p.vx || 0, p.vy || 0) * CHUTE.ease) ** 2) return {};
    const a = Math.atan2(drop.y - p.y, drop.x - p.x);
    return {moveA: a, a};
  }

  function pickSpawns(cols, rows, count, round, allowed) {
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
    let candidates = [];
    for (let y = 1; y < rows - 1; y += stride) {
      for (let x = 1; x < cols - 1; x += stride) {
        candidates.push(x + y * cols);
      }
    }
    if (allowed?.length >= count) {
      const ok = new Set(allowed), some = candidates.filter(c => ok.has(c));
      candidates = some.length >= count ? some : allowed;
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
    // Bank shots: four bounces in 3 s, and each bounce adds bounceDamage to the bullet
    // (25, 29, 33, 37, 41), so a clever ricochet hits harder. A bullet coming back never hurts
    // its own shooter (it flies through).
    red: {mag: 5, delay: 0.7, reload: 4, life: 3, bounces: 4, bounceDamage: 4, speed: SHOT_SPEED},   // Nam Súng Lục
    green: {mag: 5, delay: 0.7, reload: 4, life: 3, bounces: 4, bounceDamage: 4, speed: SHOT_SPEED},  // Nữ Tiểu Liên
    // Lao Thủ: a quick tap of fire is a sideways slash (melee, costs no javelin, works while
    // reloading); holding fire charges a throw, letting go throws one of the 3 javelins.
    // A javelin never bounces: it sticks in the wall it hits (stick = seconds it stays, for show).
    //   charge.tap     a release sooner than this slashes instead of throwing
    //   charge.time    seconds to a full charge
    //   charge.speed   javelin speed multiplier at full charge
    //   charge.min     damage of the weakest throw   charge.damage  damage at full charge
    //   charge.near    a weak throw drops to the ground after this many px...
    //   charge.far     ...growing to this with the charge; a full charge flies on to the wall
    //   charge.hearts  hearts a full-charge javelin costs in heart mode (any other hit costs 1)
    //   charge.pierce  players a full-charge javelin can go through and hit
    //   charge.slow    move speed multiplier while charging
    //   slash          reach (px past the body), arc (radians each side of the aim), damage,
    //                  hearts, cooldown (seconds before the next slash or charge), knock (px)
    hunter: {mag: 3, delay: 0.8, reload: 3, life: 3, bounces: 0, speed: SHOT_SPEED * 1.1, stick: 4,
      charge: {tap: 0.2, time: 1.8, speed: 1.8, min: 30, damage: 80, near: 150, far: 520, hearts: 2, pierce: 2, slow: 0.7},
      slash: {reach: 44, arc: 1.1, damage: 25, hearts: 1, cooldown: 0.45, knock: 14}},
    // Kỹ Sư Drone (preview, Test Nhân Vật only): an energy orb that flies straight and always
    // blows up: on a wall, on the first player it touches, or when its life runs out.
    //   blast.radius  px from the blast centre to a player's centre that still gets hit
    //   blast.damage  damage to every enemy in the blast (the one it touched included, once)
    //   blast.hearts  hearts it costs in heart mode
    engineer: {mag: 4, delay: 0.45, reload: 3, life: 1.1, bounces: 0, speed: SHOT_SPEED * 0.9,
      blast: {radius: 40, damage: 25, hearts: 1}},
    // Rối Sư: quick tap = short, snappy close-range curved dagger slash (Chém Dao);
    // hold & release = charge up and throw 1 precision dagger forward (1-shot mag -> auto-reloads with animation!).
    puppeteer: {mag: 1, delay: 0.45, reload: 1.45, life: 0.82, bounces: 0, speed: SHOT_SPEED * 1.18,
      knife: true,
      charge: {tap: 0.16, time: 0.48, speed: 1.38, min: 22, damage: 42, hearts: 1, pierce: 1, slow: 0.85},
      slash: {reach: 26, arc: 1.05, damage: 17, hearts: 1, cooldown: 0.28, knock: 8}}
  };
  // Survival stats per character, the single place to balance heroes.
  //   hp      max health; the hero dies at 0
  //   armor   max armor; soaks bullet damage before health does
  //   damage  health/armor removed by each of this hero's bullets
  //   move    run speed multiplier (1 = 131 px/s before the map's speedMul)
  //   armorRegen  optional {delay, rate}: after `delay` seconds out of combat (no shot
  //               fired, no hit taken from or dealt to a player), armor refills at
  //               `rate` points per second; any fight stops it again (off when omitted)
  // Add new characters here as they ship; unknown ids fall back to DEFAULT_STATS.
  const DEFAULT_STATS = {hp: 100, armor: 50, damage: 25};
  const CHARACTERS = {
    // Tuned with tests/tournament.cjs (8000 bot duels, half with hearts): every hero but
    // Vòng Đao (not tuned yet) wins 49-52% of its games.
    red: {hp: 110, armor: 50, damage: 25, move: 1.08, armorRegen: {delay: 4, rate: 10}},   // Nam Súng Lục
    green: {hp: 110, armor: 50, damage: 25, move: 1.08, armorRegen: {delay: 4, rate: 10}}, // Nữ Tiểu Liên
    hunter: {hp: 75, armor: 50, damage: 25, armorRegen: {delay: 4, rate: 10}},  // Lao Thủ
    engineer: {hp: 100, armor: 50, damage: 25, move: 1.1, armorRegen: {delay: 4, rate: 10}},  // Kỹ Sư Drone (preview)
    blade: {hp: 120, armor: 50, damage: 17, move: 0.9, armorRegen: {delay: 4, rate: 10}},     // Song Kiếm (preview)
    puppeteer: {hp: 60, armor: 50, damage: 20, armorRegen: {delay: 4, rate: 10}},  // Rối Sư (preview)
    knight: {hp: 85, armor: 50, damage: 13, armorRegen: {delay: 4, rate: 10}},     // Hiệp Sĩ Khiên (preview)
    chakram: {hp: 90, armor: 50, damage: 14, armorRegen: {delay: 4, rate: 10}}      // Chiến Binh Vòng Đao (preview)
  };
  const statsOf = tankId => CHARACTERS[tankId] || DEFAULT_STATS;
  // Changes that apply in one game mode only, so a hero can be tuned for the 7-hero free-for-all
  // (Hỗn Chiến) without moving the 1v1 balance above. hp and armor replace the CHARACTERS values;
  // damage multiplies every hit the hero lands (health mode only), cooldown multiplies its Q cooldown.
  // Hỗn Chiến tuned with tests/brawl.cjs after the bots learned crowd fights (72000 rounds): before
  // it the gunners won about a quarter of the 7-hero rounds each and the melee heroes 2-3%; with it
  // every hero wins 12-17% over 8000 rounds (1 in 7 is 14%). The desert arenas (bushes, open
  // middle) helped Song Kiếm and hurt Hiệp Sĩ and Rối Sư; after the bots relearned on them the
  // table was moved again (12-15% over 4000 rounds). Retrain with --brawl after a change.
  const MODE_TUNE = {
    brawl: {
      red: {hp: 95, damage: 0.88}, green: {hp: 95, damage: 0.88},  // Nam/Nữ: 110 hp, 25 a shot -> 22
      engineer: {hp: 88, damage: 0.88},  // Kỹ Sư: 100 hp
      hunter: {damage: 0.92},            // Lao Thủ: 25 a slash -> 23, javelins 30-80 -> 28-74
      blade: {hp: 155, damage: 1.2},     // Song Kiếm: 120 hp, 17 a cut -> 20.4
      knight: {hp: 130, damage: 1.5},    // Hiệp Sĩ: 85 hp, 13 a swing -> 19.5
      puppeteer: {hp: 92, damage: 1.2}   // Rối Sư: 60 hp
    },
    // Đấu Đội 4v4: melee heroes cross a lane of four guns and the shooters heal at their base,
    // so the blades get the most help (tests/team.cjs, learned bots). The keep and swamp maps
    // leave more open ground to shoot across, so Hiệp Sĩ got more again (47.6-53.5% over the
    // three maps, 1000 matches). With the space station (gates) Song Kiếm fell to 45.7% and got
    // more health (48.0-53.6% over the four maps, 1000 matches).
    team: {
      red: {damage: 0.85}, green: {damage: 0.85},  // Nam/Nữ: 25 a shot -> 21.3
      hunter: {hp: 88},                  // Lao Thủ: 75 hp
      engineer: {damage: 0.95},          // Kỹ Sư: orbs and drone
      puppeteer: {hp: 72, damage: 1.15}, // Rối Sư: 60 hp
      blade: {hp: 205, damage: 1.5},     // Song Kiếm: 120 hp, 17 a cut -> 25.5 (185 hp before the gate maps)
      knight: {hp: 210, damage: 1.9}     // Hiệp Sĩ: 85 hp, 13 a swing -> 24.7 (more since the keep and swamp maps)
    }
  };
  const NO_TUNE = {};
  // Q skills per character (design doc). Lăn Né, shared by Nam and Nữ: a 0.4s roll (~128px)
  // in the move direction (aim direction when standing still). Bullets fly through the
  // roller, the gun comes back full (bullets already flying stop counting toward the
  // in-flight limit) and the direction is locked once started. Rolling into a wall bounces
  // off it once: the roll turns back off the wall and goes on for what was left of it, at
  // least `rebound` seconds (~45px); a second wall stops it. The gun is blocked for 0.2s after.
  const ROLL = {time: 0.4, speed: 320, cooldown: 6, fireDelay: 0.2, rebound: 0.14};
  const SKILLS = {red: 'roll', green: 'roll', hunter: 'leap', engineer: 'drone', blade: 'dash', puppeteer: 'puppet', knight: 'guard', chakram: 'orbit'};
  // Song Kiếm (preview, Test Nhân Vật only): no gun and no magazine. Holding fire chains cuts,
  // Liên Trảm, one blade then the other, each a short step forward:
  //   reach / arc   px past the body / radians each side of the aim that a cut still hits
  //   delay         seconds between two cuts (longer than the 0.35 s blink after a hit)
  //   step          px each cut moves her forward     chain  seconds before the combo resets
  //   spin          every `every`-th cut in a row is a full turn instead: it hits all round
  //                 her and cuts enemy bullets in its reach out of the air
  const MELEE = {
    blade: {reach: 42, arc: 1.05, damage: 17, hearts: 1, delay: 0.5, step: 10, chain: 1.2, knock: 6,
      spin: {every: 3, reach: 50, damage: 28, hearts: 1, delay: 0.7, knock: 18}}
  };
  // Song Kiếm's Q, Ảnh Bộ, three presses:
  //   Press 1: short, snappy dash (~95 px) leaving a shadow at the starting position.
  //   Press 2: second short dash (~95 px) in the current move/aim direction (keeping the original shadow).
  //   Press 3: blink back onto the original shadow left at the start of Dash 1!
  // Shots fly through her mid-dash, she slips through players, and cuts every foe brushed past.
  const DASH = {time: 0.14, speed: 680, width: 22, damage: 17, hearts: 1, cooldown: 9, shadow: 2.6, dashes: 2, fireDelay: 0.08};
  // Song Kiếm's passive, Đâm Lén: a cut that lands from behind a foe (more than `angle` rad from
  // where the foe is aiming) does `bonus` times the damage; in heart mode, where damage does not
  // count, it slows the foe to `slow` speed for `slowTime` seconds instead.
  const BACKSTAB = {angle: 2.0, bonus: 1.5, slow: 0.6, slowTime: 0.6};
  // Signed gap from angle b to angle a, in -PI..PI.
  const angleGap = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  // Hiệp Sĩ Khiên: 3-hit Sword-Wave combo then rest; Hit 3 cleaves from overhead like Excalibur!
  //   Hits 1-2: alternating sword slashes that cut nearby foes/shots AND launch a crescent
  //             sword-energy wave (`waveSpeed` px/s, `waveLife` s, `damage`) straight forward.
  //   Hit 3:    overhead sky-to-ground Excalibur cleave (`exWindup` tell) firing a blazing
  //             straight golden sword-energy beam (`exRange` px, `exWidth` px half-width,
  //             `exDamage`) that slices through enemies and vaporizes enemy shots, followed
  //             by a mandatory rest pause (`rest` s) before the next 3-hit cycle.
  const CLEAVE = {
    windup: 0.08, exWindup: 0.16, reach: 42, arc: 1.05, damage: 13, hearts: 1,  // 16 won ~2.5x in bot matches
    delay: 0.42, chain: 1.45, rest: 1.15, knock: 10, slow: 0, step: 0,
    waveSpeed: 440, waveLife: 0.48,
    exRange: 255, exWidth: 18, exDamage: 34, exKnock: 20
  };
  // His Q, Khiên Thánh Phản Đạn: raises his hand-held shield, ENLARGES it huge in front, and stands
  // COMPLETELY STILL (`slow: 0`) LOCKED TO ONE DIRECTION (`turn: 0`) for up to `time` = 4 seconds!
  //   ALL incoming enemy projectiles hitting the front shield face BOUNCE BACK at the enemy
  //   (`reflectMul` speed, ownership flipped!) and add a charge (up to `max`).
  //   Front melee attacks are blocked and shoved back too; flanking from the side or back bypasses it!
  //   Pressing Q again (after `arm` s) or letting the 4s expire slams the shield forward into a
  //   powerful golden shockwave cone (`range`, `cone`, `base` + `per` * charges).
  const GUARD = {
    time: 4, arm: 0.25, near: 6, far: 38, width: 38, arc: 1.05, turn: 0, slow: 0, max: 6,
    reflectMul: 1.18,
    range: 136, cone: 0.82, base: 18, per: 7, knock: 28, perKnock: 9, hearts: 1, heartCharge: 2,
    cooldown: 10, recover: 0.2
  };
  // Rối Sư's Q, Lên Dây · Điều Khiển Rối (20s duration, 35s cooldown):
  //   - Summon (Q): raises his Gothic Marionette for 20s (35s cooldown).
  //     * Tap attack: Marionette steps right beside Rối Sư and extends its articulated arm to slash VERY FAR ahead!
  //     * Hold & release: Marionette charges and spits 1 HUGE, powerful venomous poison needle forward!
  //   - While transformed, 3-hit Q Joint Combo:
  //     * Q Combo 1: Rối Sư + Marionette fly forward together slashing side-by-side!
  //     * Q Combo 2: Chained 2nd joint forward slash-dash!
  //     * Q Combo 3: Rối Sư + Marionette leap into the sky together & plunge down with a spinning Marionette Drill slam!
  //   - After Q3 the puppet stays up: the Q combo waits `comboRest` s, then starts again at Q1.
  //     Puppet form only ends when its 20s run out (or the puppet is shot down).
  //   - Enemies can shoot the puppet down (`hp`, `hitbox`) to stun Rối Sư briefly (`stun`).
  const PUPPET = {
    cast: 0.35, time: 20, cooldown: 35, arm: 0.22, hp: 55, hitbox: 15,
    follow: 34, speed: 460, stun: 0.5, slow: 0.92,
    lungeRange: 18, lungeTime: 0.34, slashReach: 92, slashArc: 0.92, slashDmg: 16, slashHearts: 1, slashDelay: 0.30, slashKnock: 11,
    needleTap: 0.16, needleTime: 0.50, needleSpeed: 480, needleLife: 0.92, needleMin: 24, needleDmg: 36,
    poisonTime: 3.0, poisonInterval: 0.60, poisonDmg: 6, poisonSlow: 0.80,
    dashTime: 0.19, dashSpeed: 620, dashWidth: 28, dashDmg: 22, dashHearts: 1, dashKnock: 12, dashFireDelay: 0.08,
    comboCd: 0.22, comboRest: 6, drillRange: 135, drillRise: 0.26, drillDive: 0.34, drillRadius: 68, drillDmg: 34, drillHearts: 1, drillKnock: 24, drillRecover: 0.28
  };
  // Kỹ Sư Drone's Q, Drone Chiến Đấu (RC Combat Drone):
  // - First press launches the drone; Kỹ Sư Drone stands completely still holding the RC controller.
  // - WASD / stick steers the drone (+20% over base speed), mouse aims it, Click / Space fires twin
  //   short-range straight plasma pellets forward.
  // - After 10 seconds the drone auto-explodes (AoE blast + knockback).
  // - Pressing Q again early (after `arm` debounce) detonates the drone immediately at its current spot!
  // - Drone has 3 HP (hits); hits 1-2 spark and chip 1 HP, and the 3rd hit triggers auto-explosion!
  //   Enemies can also attack the stationary engineer directly (if she falls, the drone drops).
  const DRONE = {speed: 157, life: 10, hp: 3, arm: 0.25, fireDelay: 0.55, shotSpeed: 360, shotLife: 0.42,
    shotDamage: 10, shotSpread: 4.5, seek: 6 * TILE, hitbox: 10, radius: 60, damage: 38, hearts: 1, knock: 40, cooldown: 11};
  // Lao Thủ's Q, Thiên Thương Giáng, two presses: the first flies straight up (rise), the hero
  // then hangs in the sky (hover) over the take-off spot with the range circle around it; the
  // second press dives down spear first onto the mouse, or onto the circle's edge toward the
  // mouse when it is outside (over walls too). No second press: the dive starts by itself when
  // hover runs out. Shots fly through for the whole flight; the red landing circle shows on the dive.
  //   range     circle radius (4 tiles)          rise / hover / dive   seconds of each part
  //   radius    stab area around the landing     damage    health/armor damage (hearts: in heart mode)
  //   recover   seconds stuck after landing (no move, no shot, can be hit)
  //   knock     px the stab pushes those it hits away
  //   aimSpeed  px/s the landing mark moves with the move keys/stick (phones, no mouse)
  //   cooldown  counts from take-off
  // Tuned with bot matches (bots run out of the red circle): about as strong as Nam/Nữ in both
  // health modes (the slam does 25 in health mode; with hearts any hit costs one heart).
  const LEAP = {range: 4 * TILE, rise: 0.24, hover: 1.3, dive: 0.45, radius: 48, damage: 25, hearts: 1,
    recover: 0.4, cooldown: 11, knock: 36, aimSpeed: 420};
  // Chiến Binh Vòng Đao (preview): two bronze chakrams instead of a gun. Fire throws one while any
  // is in hand: it flies straight `range` px (or to the first wall), turns, and flies back to her
  // hand at `back` px/s, through walls. It cuts each enemy it passes once per throw (damage; heart
  // mode: `hearts`), pushing them `knock` px: a foe it missed on the way out can still be cut on the
  // way back (`rehit` true would let it cut the same foe both ways). Nothing to reload: a
  // ring is ready again as soon as she catches it (within `catch` px). `delay` s between throws.
  const RING = {count: 2, speed: 400, back: 470, range: 230, hitbox: 7, damage: 14, hearts: 1, delay: 0.3,
    catch: 20, knock: 5, life: 4, rehit: false};
  // Her Q, Vòng Đao Hộ Thân: three more chakrams orbit her for `time` s (`radius` px, `spin` rad/s).
  // An enemy shot that touches one is stopped; an enemy one touches is cut (damage, at most every
  // `tick` s per enemy). Q again (after `arm` s), or when the time runs out: the three fly out in a
  // fan toward the aim (`spread` rad apart, `range` px, fanDamage), come back like a thrown ring
  // and are gone once caught. Cooldown from the first press.
  const ORBIT = {time: 3, arm: 0.25, count: 3, radius: 30, spin: 7, hitbox: 8, damage: 8, hearts: 1, tick: 0.5,
    spread: 0.38, range: 250, fanDamage: 18, cooldown: 12};
  // Her rings stand in for a magazine (ammo = rings in hand) but are never reloaded.
  WEAPONS.chakram = {mag: RING.count, delay: RING.delay, reload: 0, life: RING.life, bounces: 0, speed: RING.speed, rings: true};
  // Seconds a weak throw's javelin lies on the ground after it drops (for show).
  const GROUND_SPEAR = 2.5;
  const ZONE_DAMAGE = 15;  // per storm tick, ignores armor
  // Đấu Đội (team fight): team A starts on the left, team B on the right, each in a base at its
  // edge (`baseCols` x `baseRows` cells, on the middle rows, with no inner walls). The fallen come
  // back in their base after `respawn` s (+`growth` s per minute played, at most `maxWait`),
  // shielded for `shield` s. In its own base a hero heals `heal` life a second (health, then
  // armor); a foe in there loses `hurt` health a second (ignores armor), so bases cannot be camped.
  // Every fallen hero is a point for the other team: first to `goal` wins, or the team ahead when
  // time runs out; a tie plays on and the next point wins (`overtime` s at most, then a draw).
  const SQUAD = {teams: ['A', 'B'], baseCols: 2, baseRows: 5, respawn: 3, growth: 1, maxWait: 7, shield: 2.5,
    heal: 40, hurt: 60, tick: 0.5, goal: 15, overtime: 60};
  const CHEST_HEAL = 30;   // health restored by opening an Explore chest
  // Chạy Bo opening. opts.lobby > 0: the match starts in a waiting yard (the fenced airfield of a
  // big island, see royaleMap, or the middle of a smaller map) for that many seconds. Nobody can
  // be hurt there, bots wander in one by one (all of them in the first `arrive` share of the wait)
  // and stroll about at `pace`; a player who joins an online room then takes a bot's place
  // (Engine#seat). opts.drop: then everyone boards a plane that flies straight across the island
  // from a random side at PLANE.speed px/s, starting `margin` px off the map. Its door opens over
  // the map; a fresh press of fire or Q jumps (bots pick a place and jump near it) and whoever is
  // still aboard is dropped `edge` cells before the far side. A jumper is in the air for CHUTE.time
  // s: free fall for the first `fall` s, then under a canopy. It flies, it does not walk: it leaves
  // the door with `carry` of the plane's speed, and its velocity (p.vx, p.vy) eases towards where
  // you steer (`dive` px/s in free fall, `glide` under the canopy, slowing over the last `flare` s)
  // or to a stop within about `ease` s. `speed` is the average, for the bots' choice of a landing spot. In the plane or in the air
  // nobody shoots, is shot or loses health to the storm. Landing stops a hero for CHUTE.recover s.
  // The storm waits until the drop is over.
  const LOBBY = {arrive: 0.7, pace: 0.55, max: 120};
  const PLANE = {speed: 400, margin: 320, edge: 3};
  const CHUTE = {time: 6.5, fall: 2.2, speed: 300, dive: 340, glide: 290, flare: 0.9, ease: 0.4, carry: 0.6, recover: 0.3};

  class Engine {
    // `lives` is kept for old callers: passing 1 turns on one-hit kills, like opts.oneHitKill.
    // Any other value is ignored; health and armor come from CHARACTERS.
    constructor(roster, target = 5, lives = 0, opts = {}) {
      this.oneHitKill = opts.oneHitKill === true || lives === 1;
      // Bots learn from every round (opts.learn false: play what they know, learn nothing).
      // A roster entry with untrained: true plays the default tactics, as a yardstick.
      this.learn = opts.learn !== false;
      this.untrained = roster.map(r => r?.untrained === true);
      this.cols = Math.max(9, Number.isInteger(opts.cols) ? opts.cols : 15);
      this.rows = Math.max(7, Number.isInteger(opts.rows) ? opts.rows : 9);
      this.worldW = this.cols * TILE;
      this.worldH = this.rows * TILE;
      this.useZone = Boolean(opts.zone);
      // Đấu Đội: one map of TEAM_LAYOUTS for every match (a random one when not given).
      this.layout = Number.isInteger(opts.layout) ? opts.layout : undefined;
      this.gameMode = opts.mode || (this.useZone ? 'royale' : 'quick');
      this.chestGoal = Number.isInteger(opts.chests) ? opts.chests : (this.gameMode === 'explore' ? 5 : 0);
      // Chạy Bo opening: waiting yard (seconds) and plane drop, see LOBBY.
      this.lobbyTime = this.gameMode === 'royale' && Number.isFinite(opts.lobby) && opts.lobby > 0 ? Math.min(LOBBY.max, opts.lobby) : 0;
      this.drop = this.gameMode === 'royale' && opts.drop === true;
      // Đấu Đội: every hero is on team A or B (a roster entry without one alternates A, B, A...).
      this.squad = this.gameMode === 'team';
      this.goal = this.squad ? (Number.isInteger(opts.goal) && opts.goal > 0 ? Math.min(200, opts.goal) : SQUAD.goal) : 0;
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
      // Crowd fight: 3+ heroes each on their own (no teams), health mode. Bots learn it apart from duels.
      this.crowd = !this.hearts && !this.squad && roster.filter(r => r && !r.team).length >= 3;
      this.roundTime = Number.isFinite(opts.roundTime) ? opts.roundTime : (opts.mode === 'quick' || opts.mode === 'test' ? 0 : (this.cols > 15 ? 120 : 55));
      this.unlimited = this.roundTime <= 0;

      this.state = {
        mode: this.gameMode,
        unlimited: this.unlimited,
        hearts: this.hearts,
        worldW: this.worldW, worldH: this.worldH,
        cols: this.cols, rows: this.rows,
        chestGoal: this.chestGoal, chestsOpened: 0, chests: [],
        players: roster.map(({name, bot, color, tankId, team}, i) => {
          const ci = Number.isInteger(color) && color >= 0 && color < 4 ? color : (i % 4);
          const id = typeof tankId === 'string' && tankId ? tankId : (TANK_BY_COLOR[ci] || 'green');
          const stats = statsOf(id);
          const gun = WEAPONS[id];
          return {
            name, bot: !!bot, score: 0, kills: 0, color: ci, tankId: id,
            team: this.squad ? (SQUAD.teams.includes(team) ? team : SQUAD.teams[i % 2]) : typeof team === 'string' ? team : '',
            deaths: 0,
            hp: this.hearts || this.tuneOf(id).hp || stats.hp, maxHp: this.hearts || this.tuneOf(id).hp || stats.hp,
            armor: this.hearts ? 0 : this.tuneOf(id).armor ?? stats.armor, maxArmor: this.hearts ? 0 : this.tuneOf(id).armor ?? stats.armor,
            skillTime: 0, skillCd: 0, invuln: 0, calm: 0, regen: false,
            ammo: gun ? gun.mag : 0, mag: gun ? gun.mag : 0, reload: 0
          };
        }),
        round: 0, target, events: []
      };
      if (this.squad) {
        Object.assign(this.state, {teamScore: {A: 0, B: 0}, goal: this.goal, overtime: false, bases: this.squadBases()});
      }
      this.noSkillCd = Boolean(opts.noSkillCd);
      this.serial = 0;
      this.clock = 0;
      this.newRound();
    }

    // Skill cooldown in seconds: 0 when training-yard "no cooldown" toggle is on, else real-match cooldown.
    skillCooldown(base, tankId) {
      if (this.noSkillCd) return 0;
      return base * (this.tuneOf(tankId).cooldown || 1);
    }

    // Toggle infinite skill cooldown in Test Nhân Vật (immediately clears current player skill cooldowns when enabled).
    setNoSkillCd(on) {
      this.noSkillCd = Boolean(on);
      if (this.noSkillCd) {
        for (const p of this.state.players) {
          if (!p.bot) {
            p.skillCd = 0;
            if (p.puppet) p.puppet.comboCd = 0;
          }
        }
      }
      return this.noSkillCd;
    }

    // Đấu Đội bases: cell rectangles and their rectangles in px, A at the left edge, B mirrored.
    squadBases() {
      const y0 = Math.floor(this.rows / 2) - Math.floor(SQUAD.baseRows / 2), y1 = y0 + SQUAD.baseRows - 1;
      return SQUAD.teams.map((team, k) => {
        const x0 = k ? this.cols - SQUAD.baseCols : 0, x1 = x0 + SQUAD.baseCols - 1;
        const ys = k ? [this.rows - 1 - y1, this.rows - 1 - y0] : [y0, y1];
        return {team, x0, x1, y0: ys[0], y1: ys[1],
          x: x0 * TILE, y: ys[0] * TILE, w: SQUAD.baseCols * TILE, h: SQUAD.baseRows * TILE};
      });
    }

    // Whose base a point is in: 'A', 'B' or ''.
    baseAt(q) {
      for (const b of this.state.bases || []) {
        if (q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h) return b.team;
      }
      return '';
    }

    // Seconds a fallen Đấu Đội hero waits: longer as the match goes on.
    respawnWait() {
      const played = Math.max(0, this.roundTime - this.state.time);
      return Math.min(SQUAD.maxWait, SQUAD.respawn + SQUAD.growth * Math.floor(played / 60));
    }

    // A free cell of the hero's base, as far as can be from the foes in sight of it.
    basePoint(p, i) {
      const base = this.state.bases.find(b => b.team === p.team);
      const players = this.state.players;
      let best = null, bestScore = -Infinity;
      for (let y = base.y0; y <= base.y1; y++) {
        for (let x = base.x0; x <= base.x1; x++) {
          const c = center(x + y * this.cols, this.cols);
          let score = Math.random() * 10;
          for (let j = 0; j < players.length; j++) {
            const q = players[j];
            if (j === i || !q.alive) continue;
            const gap = Math.sqrt(d2(c, q));
            if (gap < RADIUS * 2.2) score -= 1000;
            else if (q.team !== p.team) score += Math.min(gap, 600) / 20;
          }
          if (score > bestScore) { bestScore = score; best = c; }
        }
      }
      return best;
    }

    // Back on its feet where `at` says: full life and magazine, `shield` s untouchable.
    revive(p, i, at, shield) {
      const mid = {x: this.worldW / 2, y: this.worldH / 2};
      Object.assign(p, {alive: true, hp: p.maxHp, armor: p.maxArmor, x: at.x, y: at.y,
        invuln: shield, respawnAt: 0, ammo: p.mag, reload: 0, rest: 0, piloting: false, poisonTime: 0, poisonTick: 0,
        calm: 0, regen: false, power: '', powerTime: 0, cooldown: 0, skillTime: 0, charge: 0, recover: 0, air: '',
        combo: 0, shadowTime: 0, dashLeft: 0, slowTime: 0, guard: 0, guardCharge: 0, cleave: 0, bash: 0, orbit: 0});
      if (this.squad) { p.a = p.body = Math.atan2(mid.y - p.y, mid.x - p.x); p.wait = 0; }
      delete p.rollA; delete p.rollBounced; delete p.leapX; delete p.leapY; delete p.landed; delete p.dash; delete p.dashHit;
      this.holdTime[i] = 0;
      this.emit('pickup', p, i);
    }

    // Đấu Đội base: heals its own team, hurts a foe standing in it (every SQUAD.tick s).
    baseEffect(p, i, dt) {
      const team = this.baseAt(p);
      if (!team) { this.baseTimers[i] = 0; return; }
      if ((this.baseTimers[i] = (this.baseTimers[i] || 0) + dt) < SQUAD.tick) return;
      this.baseTimers[i] = 0;
      if (team === p.team) {
        let gain = SQUAD.heal * SQUAD.tick;
        const toHp = Math.min(gain, p.maxHp - p.hp);
        p.hp += toHp;
        gain -= toHp;
        if (gain > 0 && p.maxArmor) p.armor = Math.min(p.maxArmor, p.armor + gain);
      } else this.damage(i, -1, SQUAD.hurt * SQUAD.tick, {pierceArmor: true, base: true});
    }

    // This mode's changes for a hero (MODE_TUNE), or none.
    tuneOf(tankId) {
      return MODE_TUNE[this.gameMode]?.[tankId] || NO_TUNE;
    }

    initZone() {
      if (!this.useZone) return undefined;
      const cx = this.worldW / 2, cy = this.worldH / 2;
      const mega = this.roundTime >= 300, huge = this.worldW * this.worldH > 30e6;
      const startR = Math.hypot(cx, cy) * (mega ? 1.04 : 1.06);
      const nextR = Math.min(this.worldW, this.worldH) * (huge ? 0.45 : mega ? 0.52 : 0.44);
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
          const huge = this.worldW * this.worldH > 30e6;
          z.wait = huge ? Math.max(14, 26 - z.stage * 2) : mega ? Math.max(18, 30 - z.stage * 2) : 10;
          const minR = mega ? 95 : 130;
          if (z.r > minR + 15) {
            const nextR = Math.max(minR, z.r * (mega && !huge ? 0.64 : 0.6));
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
        if (!p.alive || p.air === 'plane' || p.air === 'chute') return;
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

    placeChests(avoidCells, spots) {
      if (!this.chestGoal) return [];
      const picked = [...avoidCells];
      const candidates = spots?.length >= this.chestGoal ? [...spots] : [];
      if (!candidates.length) {
        for (let y = 1; y < this.rows - 1; y++) {
          for (let x = 1; x < this.cols - 1; x++) candidates.push(x + y * this.cols);
        }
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

    // Each learning bot scores its round: a win is worth 0.6 plus 0.4 x the life it kept, a loss
    // 0.4 x the share of a life bar it took off its foes, a draw 0.5. Better than its usual score
    // against that foe hero: its tactics move toward this round's try-out; worse: away from it.
    learnRound() {
      const s = this.state;
      if (!this.learn || s.mode === 'test' || !this.brains) return;
      const top = s.winner >= 0 ? s.players[s.winner] : null;
      s.players.forEach((p, i) => {
        const brain = this.brains[i], keys = tacticKeys(this, p.tankId);
        if (!p.bot || !brain?.noise || !keys.length) return;
        const won = top && (top === p || (p.team && top.team === p.team));
        // A lost duel scores the damage dealt; a lost crowd fight also scores how many it outlived.
        const lost = this.crowd ? 0.25 * Math.min(1, brain.dealt) + 0.3 * brain.outlived / Math.max(1, s.players.length - 1)
          : 0.4 * Math.min(1, brain.dealt);
        let reward = won ? 0.6 + 0.4 * (p.alive ? lifeShare(p) : 0) : top ? lost : 0.5;
        if (this.squad) {
          // Đấu Đội: the team's result, plus this bot's share: life bars taken per life lost.
          const share = Math.min(1, brain.dealt / (brain.deaths + 1) / 2);
          reward = (won ? 0.6 : top ? 0 : 0.3) + 0.4 * share;
        }
        const total = Object.values(brain.fought).reduce((a, b) => a + b, 0);
        if (!total) return;
        const weights = {};
        for (const foeId in brain.fought) {
          const key = matchKey(this, foeId);
          weights[key] = (weights[key] || 0) + brain.fought[foeId] / total;
        }
        for (const key in weights) {
          const weight = weights[key];
          const memory = MEMORY[learnerId(p.tankId)] ||= {};
          const entry = memory[key] ||= {n: 0, base: 0.5, x: {}};
          const sigma = spread(entry.n), lead = (reward - entry.base) * weight;
          for (const k of keys) {
            const x = entry.x[k] ?? toUnit(k, tacticDefault(p.tankId, k));
            entry.x[k] = clamp(x + LEARN.rate * lead * sigma * brain.noise[k], 0, 1);
          }
          entry.base += 0.05 * weight * (reward - entry.base);
          entry.n += weight;
        }
      });
      Engine.onLearn?.();
    }

    newRound() {
      const s = this.state;
      // Test Nhân Vật: an open training yard, no countdown.
      const isTest = this.gameMode === 'test';
      const next = this.makeMap();
      this.links = next.links;
      this.spots = next.spots || {};
      // Gate pairs: cell -> partner cell for the bots' routes, and the gates in px for everyone.
      this.gateOf = new Map();
      for (const [a, b] of next.portals || []) { this.gateOf.set(a, b); this.gateOf.set(b, a); }
      const portals = (next.portals || []).map(([a, b]) => {
        const p = center(a, this.cols), q = center(b, this.cols);
        return {x: p.x, y: p.y, tx: q.x, ty: q.y};
      });
      Object.assign(s, {
        walls: next.walls, terrain: next.terrain, landmarks: next.landmarks, mapName: next.name,
        portals, mapTheme: next.theme || '',
        items: [], bullets: [], events: [], beams: [], missiles: [], spears: [], rings: [],
        chests: [], chestsOpened: 0,
        phase: isTest ? 'play' : 'countdown', time: isTest ? 0 : 3, round: s.round + 1, winner: -1,
        zone: this.initZone(), plane: null
      });
      // Chạy Bo: the first round opens in the waiting yard.
      const lobby = this.lobbyTime > 0 && !this.lobbyDone;
      if (this.lobbyTime > 0) {
        const y = this.spots.yard || {x0: Math.max(1, (this.cols >> 1) - 6), y0: Math.max(1, (this.rows >> 1) - 4),
          x1: Math.min(this.cols - 2, (this.cols >> 1) + 5), y1: Math.min(this.rows - 2, (this.rows >> 1) + 3)};
        s.yard = {x: y.x0 * TILE, y: y.y0 * TILE, w: (y.x1 - y.x0 + 1) * TILE, h: (y.y1 - y.y0 + 1) * TILE};
      }
      if (lobby) { s.phase = 'lobby'; s.time = this.lobbyTime; }
      this.expiry = [];
      this.itemDelay = this.itemEvery ? this.nextItemDelay() * 0.7 :
        this.useZone ? 1.5 : (this.gameMode === 'explore' ? 2.5 : 3 + Math.random() * 3);
      this.settle = 0.06;
      this.brains = [];
      this.fireHeld = [];
      this.waitRelease = [];
      this.holdTime = [];   // seconds fire has been held (Lao Thủ: a short press slashes)
      this.skillHeld = [];  // Q held last tick: the dive needs a fresh press
      this.diveAsk = [];    // dive pressed while still rising: dive as soon as hovering
      this.dashAsk = [];    // Ảnh Bộ 2nd dash pressed mid-dash: chain immediately when Dash 1 ends
      this.blinkAsk = [];   // Ảnh Bộ 3rd press made mid-dash: blink back once Dash 2 ends
      this.puppetQAsk = []; // Rối Sư Q 3-hit combo queued mid-dash: chain Q1 -> Q2 -> Q3 cleanly
      this.orbitHit = [];   // Vòng Đao Hộ Thân: when each circling-ring victim can be cut again
      this.zoneTimers = s.players.map(() => 0);
      this.baseTimers = s.players.map(() => 0);

      const midX = Math.floor(this.cols / 2), midY = Math.floor(this.rows / 2);
      const testCells = [
        midX - 2 + midY * this.cols,
        midX + 3 + (midY - 1) * this.cols,
        midX + 3 + (midY + 1) * this.cols,
        midX - 3 + (midY - 2) * this.cols
      ];
      const spawns = lobby ? this.yardSpawns(s.players.length) : isTest ? s.players.map((_, i) => testCells[i % testCells.length]) :
        this.squad ? this.squadSpawns() : this.spots.hero ? this.campSpawns() :
        pickSpawns(this.cols, this.rows, s.players.length, s.round, this.spots.start || this.dryCells());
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
          skillTime: 0, skillCd: 0, invuln: 0, ammo: p.mag, reload: 0, charge: 0, recover: 0, air: '', piloting: false
        });
        if (isTest) Object.assign(p, {respawnAt: 0, spawnX: start.x, spawnY: start.y});
        if (this.squad) Object.assign(p, {respawnAt: 0, wait: 0, a: Math.atan2(midPt.y - start.y, midPt.x - start.x), body: Math.atan2(midPt.y - start.y, midPt.x - start.x)});
        delete p.rollA; delete p.rollBounced; delete p.leapX; delete p.leapY; delete p.landed; delete p.drillLanded; delete p.drillDiving; delete p.dash; delete p.dashHit; p.combo = 0; p.shadowTime = 0; p.dashLeft = 0; p.slowTime = 0; delete p.puppet;
        p.guard = 0; p.guardCharge = 0; p.cleave = 0; p.bash = 0; p.rest = 0; p.orbit = 0;
        // noise: this round's try-out on each learned tactic; fought: thinks spent facing each
        // foe hero; dealt: share of a full life bar this bot took off its foes; outlived: heroes
        // that fell while this one was still standing.
        const noise = this.learn && p.bot && !this.untrained[i] ? {} : null;
        if (noise) for (const key of tacticKeys(this, p.tankId)) noise[key] = gaussian();
        this.brains.push({delay: 0, action: {}, load: 0, route: 0, side: rand(2) ? 1 : -1, noise, fought: {}, dealt: 0, outlived: 0, deaths: 0});
      });
      // Waiting yard: bots come in one by one over the first part of the wait (see lobbyStep).
      this.arrivals = [];
      if (lobby) {
        const bots = s.players.map((p, i) => i).filter(i => s.players[i].bot).sort(() => Math.random() - 0.5);
        const span = this.lobbyTime * LOBBY.arrive;
        bots.forEach((i, k) => {
          Object.assign(s.players[i], {alive: false, away: true});
          this.arrivals.push({i, at: this.clock + 0.4 + span * (k + Math.random() * 0.8) / bots.length});
        });
        this.arrivals.sort((a, b) => a.at - b.at);
      }
      if (this.chestGoal > 0) {
        const heroSpawns = spawns.filter((_, i) => !s.players[i].bot || s.players[i].team === 'hero');
        s.chests = this.placeChests(heroSpawns.length ? heroSpawns : [spawns[0]], this.spots.chest);
      }
      this.lastPower = null;
    }

    // This round's map: the layout of the mode (see Map layouts), the random maze otherwise.
    makeMap() {
      const {cols, rows} = this, s = this.state;
      const plain = m => ({...m, terrain: '.'.repeat(cols * rows), landmarks: [], name: '', spots: {}});
      if (this.gameMode === 'test') return {...plain(testArena(cols, rows)), name: 'Sân Tập'};
      if (this.squad && cols === 21 && rows === 11) return teamMap(cols, rows, this.layout);
      if (this.gameMode === 'quick') {
        // A different layout every round (the random maze is one of them).
        const count = cols === 15 && rows === 9 ? QUICK_LAYOUTS.length + 1 : 1;
        let pick = rand(count);
        if (count > 1 && pick === this.lastLayout) pick = (pick + 1 + rand(count - 1)) % count;
        this.lastLayout = pick;
        return quickMap(cols, rows, pick);
      }
      if (this.gameMode === 'brawl' && cols >= 13 && rows >= 9) return arenaMap(cols, rows);
      if (this.gameMode === 'explore' && cols >= 15 && rows >= 11) return dungeonMap(cols, rows, s.round + 1);
      if (this.gameMode === 'royale' && cols * rows > 750) return royaleMap(cols, rows);
      return plain(maze(cols, rows, s.bases || []));
    }

    // Terrain letter under a point ('' off the map or without terrain).
    groundAt(q) {
      return this.state.terrain?.[cellAt(q, this.cols, this.rows)] || '';
    }

    // Cells a hero may start on: anything but water, off the border.
    dryCells() {
      const t = this.state.terrain || '', out = [];
      for (let y = 1; y < this.rows - 1; y++) for (let x = 1; x < this.cols - 1; x++) {
        const i = x + y * this.cols;
        if (t[i] !== 'w' && !this.gateOf?.has(i)) out.push(i);
      }
      return out;
    }

    // Thám Hiểm on a dungeon map: heroes start together in the entrance hall, guards in their
    // guard rooms (spread over them), anyone else anywhere far apart.
    campSpawns() {
      const s = this.state, used = new Set();
      const take = (list, k) => {
        const free = list.filter(c => !used.has(c));
        const cell = free.length ? free[k % free.length] : list[k % list.length];
        used.add(cell);
        return cell;
      };
      let heroes = 0, mobs = 0;
      const mobSpots = spreadOut(this.spots.mob || [], s.players.filter(p => p.team === 'mob').length, this.cols);
      return s.players.map(p => p.team === 'mob' ? take(mobSpots.length ? mobSpots : this.spots.hero, mobs++) :
        take(this.spots.hero, heroes++));
    }

    // Đấu Đội start: each team spread over its own base cells, front column first.
    squadSpawns() {
      const s = this.state, taken = {A: 0, B: 0};
      return s.players.map(p => {
        const base = s.bases.find(b => b.team === p.team);
        const cells = [];
        const front = p.team === 'A' ? [base.x1, base.x0] : [base.x0, base.x1];
        const mid = Math.floor((base.y0 + base.y1) / 2);
        const order = [0, -2, 2, -1, 1].filter(d => mid + d >= base.y0 && mid + d <= base.y1);
        for (const x of front) for (const d of order) cells.push(x + (mid + d) * this.cols);
        for (let y = base.y0; y <= base.y1; y++) for (let x = base.x0; x <= base.x1; x++) {
          if (!cells.includes(x + y * this.cols)) cells.push(x + y * this.cols);
        }
        return cells[taken[p.team]++ % cells.length];
      });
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

    // Lao Thủ in the sky: the landing mark goes where the mouse is (input.a + input.reach from
    // the hero, capped at the circle's edge); without a reach (phones) the move keys/stick push it.
    static aimLeap(p, input, dt) {
      let x = Number.isFinite(p.leapX) ? p.leapX : p.x, y = Number.isFinite(p.leapY) ? p.leapY : p.y;
      if (Number.isFinite(input.reach) && Number.isFinite(input.a)) {
        const r = clamp(input.reach, 0, LEAP.range);
        x = p.x + Math.cos(input.a) * r;
        y = p.y + Math.sin(input.a) * r;
      } else {
        const [vx, vy] = moveVector(input);
        x += vx * LEAP.aimSpeed * dt;
        y += vy * LEAP.aimSpeed * dt;
        const r = Math.hypot(x - p.x, y - p.y);
        if (r > LEAP.range) { x = p.x + (x - p.x) * LEAP.range / r; y = p.y + (y - p.y) * LEAP.range / r; }
      }
      p.leapX = x; p.leapY = y;
    }

    // land, cols: the map's terrain letters and width in cells (shallow water slows walking).
    static movePlayer(p, input, dt, walls, speedMul = 1, land = '', cols = 0) {
      if (p.air === 'plane' || p.air === 'chute') return;  // the plane and the fall run in Engine#skyStep
      if (p.powerTime > 0) {
        p.powerTime = Math.max(0, p.powerTime - dt);
        if (!p.powerTime) p.power = '';
      }
      p.cooldown = Math.max(0, p.cooldown - dt);
      if (p.skillTime > 0 && Number.isFinite(p.rollA)) {
        // Lăn Né: locked direction, ignores move input, still aims; the first wall bounces it back.
        const step = Math.min(dt, p.skillTime);
        p.skillTime = Math.max(0, p.skillTime - dt);
        p.body = p.rollA;
        const puppetDash = p.dash === 'puppet1' || p.dash === 'puppet2';
        const speed = puppetDash ? PUPPET.dashSpeed : p.dash ? DASH.speed : ROLL.speed;
        const x = p.x + Math.cos(p.rollA) * speed * speedMul * step;
        const y = p.y + Math.sin(p.rollA) * speed * speedMul * step;
        p.x = x; p.y = y;
        separateFromWalls(p, walls);
        const pushX = p.x - x, pushY = p.y - y;
        if (Math.abs(pushX) + Math.abs(pushY) > 1e-6) {
          if (!p.dash) p.rollHit = true;
          if (!p.rollBounced) {
            // First wall: turn back off it (mirror across the wall) and keep rolling a bit.
            p.rollBounced = true;
            let vx = Math.cos(p.rollA), vy = Math.sin(p.rollA);
            if (Math.abs(pushX) >= Math.abs(pushY)) vx = Math.abs(vx) * Math.sign(pushX || -vx);
            if (Math.abs(pushY) >= Math.abs(pushX)) vy = Math.abs(vy) * Math.sign(pushY || -vy);
            p.rollA = Math.atan2(vy, vx);
            p.skillTime = Math.max(p.skillTime, ROLL.rebound);
            p.cooldown = Math.max(p.cooldown, p.skillTime + ROLL.fireDelay);
          } else {
            // Second wall: stay pressed against it, end the roll, start the 0.2s gun delay now.
            p.skillTime = 0;
            p.cooldown = Math.min(p.cooldown, ROLL.fireDelay);
          }
        }
        if (Number.isFinite(input.a)) p.a = heading(input.a);
        return;
      }
      if (p.air) {
        // Rối Sư Q3 Joint Sky-Leap & Spinning Marionette Drill Dive:
        // rises smoothly with puppet toward target, then plunges straight down as a spinning drill!
        if (Number.isFinite(input.a)) p.a = heading(input.a);
        if (p.air === 'drillUp') {
          const step = Math.min(dt, p.skillTime);
          const frac = (step / PUPPET.drillRise) * 0.28;
          p.x += (p.leapX - p.x) * frac;
          p.y += (p.leapY - p.y) * frac;
          p.skillTime = Math.max(0, p.skillTime - dt);
          if (!p.skillTime) {
            p.air = 'drillDown';
            p.skillTime = PUPPET.drillDive;
            p.drillDiving = true;
          }
          return;
        }
        if (p.air === 'drillDown') {
          const k = p.skillTime > dt ? dt / p.skillTime : 1;
          p.x += (p.leapX - p.x) * k;
          p.y += (p.leapY - p.y) * k;
          p.skillTime = Math.max(0, p.skillTime - dt);
          if (!p.skillTime) {
            p.x = p.leapX; p.y = p.leapY;
            separateFromWalls(p, walls);
            p.air = '';
            p.recover = PUPPET.drillRecover;
            p.drillLanded = true;
          }
          return;
        }
        // Thiên Thương Giáng: rising and hovering stay over the take-off spot (the landing mark
        // follows the aim); the dive flies straight to the landing point (over walls).
        if (p.air === 'down') {
          const k = p.skillTime > dt ? dt / p.skillTime : 1;
          p.x += (p.leapX - p.x) * k;
          p.y += (p.leapY - p.y) * k;
          p.skillTime = Math.max(0, p.skillTime - dt);
          if (!p.skillTime) {
            p.x = p.leapX; p.y = p.leapY;
            separateFromWalls(p, walls);
            p.air = '';
            p.recover = LEAP.recover;
            p.landed = true;  // the engine applies the stab on its next tick
          }
          return;
        }
        Engine.aimLeap(p, input, dt);
        p.skillTime = Math.max(0, p.skillTime - dt);
        if (p.air === 'up' && !p.skillTime) { p.air = 'hover'; p.skillTime = LEAP.hover; }
        return;  // hover running out: the engine starts the dive
      }
      if (p.recover > 0) {
        // Just landed: stuck for a moment.
        p.recover = Math.max(0, p.recover - dt);
        if (Number.isFinite(input.a)) p.a = heading(input.a);
        return;
      }
      if (p.piloting) {
        // Piloting RC Combat Drone: stands completely still holding the controller.
        return;
      }
      if (p.guard > 0) {
        // Giant Reflect Shield (4s): stands completely still and LOCKED to 1 direction — cannot rotate!
        return;
      }
      const knightSlashing = p.tankId === 'knight' && (p.cleave > 0 || p.swing > 0 ||
        (input.fire && !(p.cooldown > 0) && !(p.rest > 0) && !oneShot(p.power)));
      if (knightSlashing) {
        // Hiệp Sĩ Khiên weakness: stands completely still while performing basic sword slashes (can still aim).
        if (Number.isFinite(input.a)) p.a = heading(input.a);
        else if (Number.isFinite(input.turn)) p.a = heading(p.a + input.turn * TURN * dt);
        return;
      }
      const [vx, vy] = moveVector(input);
      const charging = p.charge > 0 ? (WEAPONS[p.tankId]?.charge?.slow || 1) : 1;
      const slowed = (p.slowTime > 0 ? BACKSTAB.slow : 1) * (p.puppet ? PUPPET.slow : 1) * (p.poisonTime > 0 ? PUPPET.poisonSlow : 1) *
        (p.guard > 0 ? GUARD.slow : 1) * (p.cleave > 0 ? CLEAVE.slow : 1);
      const wet = land && cols && land[clamp(Math.floor(p.x / TILE), 0, cols - 1) + Math.max(0, Math.floor(p.y / TILE)) * cols] === 'w' ? WATER.slow : 1;
      const speed = (p.power === 'speed' ? 190 : 131) * (statsOf(p.tankId).move || 1) * (input.pace || 1) * speedMul * charging * slowed * wet;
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
    // opts.pierceArmor skips armor (storm damage); opts.dot skips invuln blink (poison ticks).
    damage(i, attacker = -1, amount, opts = {}) {
      const p = this.state.players[i];
      if (!p.alive || p.power === 'ghost' || this.state.phase === 'lobby') return false;
      if (!opts.dot && (p.skillTime > 0 || p.air) && attacker >= 0) return false;  // rolling or in the sky: shots fly through
      if (attacker >= 0 && attacker !== i) {
        const atk = this.state.players[attacker];
        if (atk?.team && p.team && atk.team === p.team) return false;
        if (atk) this.engage(atk);  // landing a hit keeps the shooter in combat
      }
      if (attacker >= 0) this.engage(p);  // so does being hit by a player (storm ticks do not count)
      if (p.guard > 0 && opts.from && !opts.dot &&
          Math.abs(angleGap(Math.atan2(opts.from.y - p.y, opts.from.x - p.x), p.guardA)) <= GUARD.arc) {
        p.guardCharge = Math.min(GUARD.max, (p.guardCharge || 0) + 1);
        if (attacker >= 0 && attacker !== i && this.state.players[attacker]?.alive) {
          this.shove(this.state.players[attacker], p.guardA, 22);
        }
        this.emit('block', p, i);
        return false;
      }
      if (!opts.dot && !opts.base && p.invuln > 0) return false;
      if (!opts.dot && p.power === 'shield') {
        this.emit('shield', p, i);
        p.power = '';
        p.powerTime = 0;
        return true;
      }
      if (!Number.isFinite(amount)) amount = statsOf(this.state.players[attacker]?.tankId).damage;
      const tuned = attacker >= 0 && !this.hearts ? this.tuneOf(this.state.players[attacker]?.tankId).damage : 0;
      if (tuned && Number.isFinite(amount)) amount *= tuned;
      if (this.hearts) amount = opts.hearts || 1;  // heart mode: a hit costs one heart (a full-charge javelin two)
      if (this.oneHitKill) amount = Infinity;
      const before = p.hp + p.armor;
      if (!opts.pierceArmor && p.armor > 0 && Number.isFinite(amount)) {
        const soaked = Math.min(p.armor, amount);
        p.armor -= soaked;
        amount -= soaked;
      }
      p.hp = Math.max(0, Number.isFinite(amount) ? Math.round(p.hp - amount) : 0);
      const brain = attacker >= 0 && attacker !== i ? this.brains?.[attacker] : null;
      if (brain) brain.dealt += (before - p.hp - p.armor) / ((p.maxHp + p.maxArmor) || 1);
      if (p.hp > 0) {
        if (!opts.dot && !opts.base) p.invuln = this.hearts ? HEART_GRACE : 0.35;
        this.emit(opts.dot ? 'poison' : 'hit', p, i);
        return true;
      }
      p.alive = false;
      p.charge = 0;
      p.power = '';
      p.powerTime = 0;
      p.skillTime = 0;
      p.air = '';
      p.piloting = false;
      p.shadowTime = 0;
      p.dashLeft = 0;
      p.poisonTime = 0;
      p.poisonTick = 0;
      p.guard = 0; p.guardCharge = 0; p.cleave = 0; p.orbit = 0;
      delete p.dash; delete p.dashHit;
      delete p.leapX; delete p.leapY;
      if (p.puppet) { this.emit('puppetEnd', p.puppet, i); delete p.puppet; }
      if (attacker >= 0 && attacker !== i && this.state.players[attacker]) {
        this.state.players[attacker].kills = (this.state.players[attacker].kills || 0) + 1;
      }
      this.brains?.forEach((brain, k) => { if (k !== i && this.state.players[k]?.alive) brain.outlived++; });
      if (this.gameMode === 'test') p.respawnAt = this.clock + 2.2;  // training yard: back in 2.2 s
      if (this.squad) {
        // Đấu Đội: a point for the other team, back in the base after the wait.
        const s = this.state, other = p.team === 'A' ? 'B' : 'A';
        p.deaths = (p.deaths || 0) + 1;
        if (this.brains?.[i]) this.brains[i].deaths++;
        if (s.phase === 'play') s.teamScore[other]++;
        p.wait = this.respawnWait();
        p.respawnAt = this.clock + p.wait;
      }
      this.emit('explode', p, i);
      return true;
    }

    // Live hero swap inside Test Nhân Vật mode without restarting the arena.
    switchHero(i, tankId) {
      const p = this.state.players[i];
      if (!p || !CHARACTERS[tankId]) return false;
      const stats = statsOf(tankId);
      const gun = WEAPONS[tankId];
      p.tankId = tankId;
      p.maxHp = this.hearts || this.tuneOf(tankId).hp || stats.hp;
      p.hp = p.maxHp;
      p.maxArmor = this.hearts ? 0 : this.tuneOf(tankId).armor ?? stats.armor;
      p.armor = p.maxArmor;
      p.mag = gun ? gun.mag : 0;
      Object.assign(p, {ammo: p.mag, reload: 0, cooldown: 0, skillTime: 0, skillCd: 0, charge: 0, recover: 0, air: '', piloting: false, poisonTime: 0, poisonTick: 0});
      this.state.missiles = this.state.missiles.filter(m => !(m.drone && m.owner === i));
      delete p.rollA; delete p.rollBounced; delete p.leapX; delete p.leapY; delete p.landed; delete p.dash; delete p.dashHit; p.combo = 0; p.shadowTime = 0; p.dashLeft = 0; p.slowTime = 0;
      delete p.puppet;
      p.guard = 0; p.guardCharge = 0; p.cleave = 0; p.bash = 0; p.orbit = 0;
      this.state.rings = (this.state.rings || []).filter(r => r.owner !== i);
      this.holdTime[i] = 0;
      this.diveAsk[i] = false;
      this.dashAsk[i] = false;
      this.blinkAsk[i] = false;
      this.emit('pickup', p, i);
      return true;
    }

    // Out-of-combat timer: armor regen waits until calm reaches the character's delay.
    engage(p) {
      p.calm = 0;
      p.regen = false;
      p.reveal = BUSH.reveal;  // a fight shows you in a bush
    }

    // Magazine swap: fixed time whatever is left; only when the magazine is not full.
    startReload(p, i) {
      const gun = WEAPONS[p.tankId];
      if (!gun || gun.rings || !p.alive || p.reload > 0 || p.ammo >= gun.mag) return false;
      p.reload = gun.reload;
      this.emit('reload', p, i);
      return true;
    }

    // Q skill entry point: every character skill starts here.
    useSkill(p, i, input = {}) {
      const skill = SKILLS[p.tankId];
      if (!skill || p.skillCd > 0 || p.skillTime > 0 || p.air || p.recover > 0 || p.piloting) return false;
      if (skill === 'leap') return this.leap(p, i, input);
      if (skill === 'drone') return this.launchDrone(p, i, input);
      if (skill === 'puppet') return this.raisePuppet(p, i);
      if (skill === 'guard') return this.raiseGuard(p, i, input);
      if (skill === 'orbit') return this.raiseOrbit(p, i);
      // Hold-to-aim: skillA is where the player pointed the skill before letting go of Q.
      let a = p.a;
      if (Number.isFinite(input.skillA)) a = input.skillA;
      else if (Number.isFinite(input.moveA)) a = input.moveA;
      else {
        const vx = Number(Boolean(input.right)) - Number(Boolean(input.left));
        const vy = Number(Boolean(input.down)) - Number(Boolean(input.up));
        if (vx || vy) a = Math.atan2(vy, vx);
      }
      p.rollA = heading(a);
      p.rollBounced = false;
      delete p.leapX; delete p.leapY;
      if (skill === 'dash') return this.shadowStep(p, i, true);
      p.skillTime = ROLL.time;
      p.skillCd = this.skillCooldown(ROLL.cooldown, p.tankId);
      p.cooldown = Math.max(p.cooldown, ROLL.time + ROLL.fireDelay);
      if (p.mag) { p.ammo = p.mag; p.reload = 0; }  // gun comes back full
      this.emit('skill', p, i);
      return true;
    }

    // Ảnh Bộ: start a short dash (first=true records starting shadow & sets dashLeft=1;
    // first=false executes Dash #2 in current move/aim direction while keeping the original shadow!).
    shadowStep(p, i, first = true, input = null) {
      if (!first && input) {
        let a = Number.isFinite(input.a) ? input.a : p.a;
        if (Number.isFinite(input.skillA)) a = input.skillA;
        else if (Number.isFinite(input.moveA)) a = input.moveA;
        else {
          const vx = Number(Boolean(input.right)) - Number(Boolean(input.left));
          const vy = Number(Boolean(input.down)) - Number(Boolean(input.up));
          if (vx || vy) a = Math.atan2(vy, vx);
        }
        p.rollA = heading(a);
      }
      p.dash = true;
      p.dashHit = [];
      p.rollBounced = true;
      if (first) {
        p.shadowX = p.x; p.shadowY = p.y; p.shadowA = p.a;
        p.shadowTime = DASH.shadow;
        p.dashLeft = Math.max(0, (DASH.dashes || 2) - 1);
        p.skillCd = this.skillCooldown(DASH.cooldown, p.tankId);
      } else {
        p.dashLeft = Math.max(0, (p.dashLeft || 0) - 1);
        p.shadowTime = Math.max(p.shadowTime || 0, DASH.shadow * 0.85);
      }
      p.skillTime = DASH.time;
      p.cooldown = Math.max(p.cooldown, DASH.time + DASH.fireDelay);
      this.emit('dash', p, i);
      return true;
    }

    // Each tick of Ảnh Bộ or Rối Sư's Q1/Q2 Joint Slash-Dash: cut every foe brushed past (once each).
    dashSweep(p, i) {
      const {players, walls} = this.state;
      const puppetDash = p.dash === 'puppet1' || p.dash === 'puppet2';
      const w = puppetDash ? PUPPET.dashWidth : DASH.width;
      const dmg = puppetDash ? PUPPET.dashDmg : DASH.damage;
      const hearts = puppetDash ? PUPPET.dashHearts : DASH.hearts;
      players.forEach((q, j) => {
        if (j === i || !q.alive || q.air || p.dashHit.includes(j)) return;
        if (d2(p, q) > (RADIUS + w) ** 2) return;
        if (q.team && p.team && q.team === p.team) return;
        p.dashHit.push(j);
        if (this.damage(j, i, dmg, {hearts, from: p})) {
          this.emit(puppetDash ? 'possessCut' : 'dashCut', q, j);
          if (puppetDash && q.alive) {
            const a = Math.atan2(q.y - p.y, q.x - p.x);
            this.shove(q, a, PUPPET.dashKnock);
          }
        }
      });
      if (p.skillTime > 0) return;
      delete p.dash; delete p.dashHit;
    }

    // Ảnh Bộ, third press (after both dashes): blink back onto the original shadow left at Dash 1.
    blinkBack(p, i) {
      if (!(p.shadowTime > 0) || p.dash) return false;
      this.emit('blinkOut', p, i);
      p.x = p.shadowX; p.y = p.shadowY;
      separateFromWalls(p, this.state.walls);
      p.shadowTime = 0;
      p.dashLeft = 0;
      p.cooldown = Math.max(p.cooldown, DASH.fireDelay);
      this.emit('blinkIn', p, i);
      return true;
    }

    // Liên Trảm: one cut of the combo (or the spin on every third cut in a row).
    cut(p, i, cfg) {
      if (!p.alive || p.air || p.skillTime > 0 || p.recover > 0 || p.cooldown > 0) return false;
      const {players, walls} = this.state;
      const n = (p.combo || 0) + 1;
      const spin = n >= cfg.spin.every;
      const hit = spin ? cfg.spin : cfg;
      p.combo = spin ? 0 : n;
      p.comboTime = cfg.chain;
      p.cooldown = hit.delay;
      p.cutHand = spin ? 'spin' : (n % 2 ? 'front' : 'back');
      p.swing = spin ? 0.4 : 0.24;
      this.engage(p);
      if (!spin) {
        this.shove(p, p.a, cfg.step);
      }
      this.emit(spin ? 'spin' : 'cut', p, i);
      players.forEach((q, j) => {
        if (j === i || !q.alive || q.air) return;
        const dx = q.x - p.x, dy = q.y - p.y, gap = Math.hypot(dx, dy);
        if (gap > RADIUS + hit.reach) return;
        const off = Math.atan2(Math.sin(Math.atan2(dy, dx) - p.a), Math.cos(Math.atan2(dy, dx) - p.a));
        if (!spin && gap > RADIUS && Math.abs(off) > cfg.arc) return;
        if (trace(walls, p, dx, dy, 2).fraction < 1) return;
        // Đâm Lén: from behind the foe (judged by where the foe is aiming).
        const from = Math.atan2(-dy, -dx);
        const back = gap > 0.5 && Math.abs(Math.atan2(Math.sin(from - q.a), Math.cos(from - q.a))) > BACKSTAB.angle;
        const dmg = back ? Math.round(hit.damage * BACKSTAB.bonus) : hit.damage;
        if (!this.damage(j, i, dmg, {hearts: hit.hearts, from: p})) return;
        if (back) {
          this.emit('backstab', q, j);
          if (this.hearts && q.alive) q.slowTime = BACKSTAB.slowTime;
        }
        if (!q.alive) return;
        const a = gap > 0.5 ? Math.atan2(dy, dx) : p.a;
        this.shove(q, a, hit.knock);
      });
      this.hitDronesInArc(p, i, p.a, hit.reach, spin ? Math.PI : cfg.arc);
      if (spin) {
        // The spin cuts enemy bullets out of the air.
        this.state.bullets = this.state.bullets.filter(b => {
          const foe = players[b.owner];
          if (b.owner === i || (foe?.team && p.team && foe.team === p.team)) return true;
          if (d2(b, p) > (RADIUS + hit.reach) ** 2) return true;
          this.emit('parry', b, i);
          return false;
        });
      }
      return true;
    }

    // Whether shot b belongs to a foe of player p (index i).
    foeShot(b, p, i) {
      const foe = this.state.players[b.owner];
      return b.owner !== i && !(foe?.team && p.team && foe.team === p.team);
    }

    // Push q `dist` px along angle a, stopping at the first wall (a hard shove never goes through one).
    shove(q, a, dist) {
      const walls = this.state.walls, dx = Math.cos(a) * dist, dy = Math.sin(a) * dist;
      const hit = trace(walls, q, dx, dy, RADIUS);
      q.x += dx * hit.fraction;
      q.y += dy * hit.fraction;
      separateFromWalls(q, walls);
    }

    // Kiếm Khí 3 Nhịp + Excalibur: Hits 1 & 2 launch crescent sword-energy waves forward;
    // Hit 3 cleaves from overhead into a giant straight Excalibur beam, then rests briefly.
    cleave(p, i) {
      if (!p.alive || p.air || p.skillTime > 0 || p.recover > 0 || p.cooldown > 0 || p.guard > 0 || p.cleave > 0 || p.rest > 0) return false;
      const step = p.comboTime > 0 ? ((p.combo || 0) % 3) + 1 : 1;
      p.combo = step;
      p.comboTime = step === 3 ? 0 : CLEAVE.chain;
      p.cutHand = step === 3 ? 'excalibur' : step === 2 ? 'back' : 'fore';
      p.cleave = step === 3 ? CLEAVE.exWindup : CLEAVE.windup;
      p.cooldown = step === 3 ? CLEAVE.exWindup + CLEAVE.rest : CLEAVE.delay;
      this.engage(p);
      this.emit('cleaveWind', p, i);
      return true;
    }

    landCleave(p, i) {
      const {players, walls, bullets} = this.state;
      const isEx = p.cutHand === 'excalibur';
      p.cleave = 0;
      p.swing = isEx ? 0.32 : 0.30;
      if (isEx) {
        p.combo = 0;
        p.comboTime = 0;
        p.rest = CLEAVE.rest;
        p.cooldown = Math.max(p.cooldown, CLEAVE.rest);
      }
      if (CLEAVE.step > 0) {
        this.shove(p, p.a, CLEAVE.step);
      }

      if (isEx) {
        // Hit 3 — EXCALIBUR: overhead sky-to-ground heavy cleave firing a giant straight golden beam!
        const c = Math.cos(p.a), s = Math.sin(p.a);
        const wallHit = trace(walls, p, c * CLEAVE.exRange, s * CLEAVE.exRange, 4);
        const len = Math.max(24, CLEAVE.exRange * wallHit.fraction);
        p.exA = p.a;
        p.exLen = Math.round(len);
        this.emit('excalibur', p, i);
        players.forEach((q, j) => {
          if (j === i || !q.alive || q.air || (q.team && p.team && q.team === p.team)) return;
          const dx = q.x - p.x, dy = q.y - p.y;
          const u = dx * c + dy * s, v = dy * c - dx * s;
          if (u < -6 || u > len + RADIUS || Math.abs(v) > RADIUS + CLEAVE.exWidth) return;
          const cl = clamp(u, 0, len);
          const bp = {x: p.x + c * cl, y: p.y + s * cl};
          if (trace(walls, bp, q.x - bp.x, q.y - bp.y, 2).fraction < 1) return;
          if (!this.damage(j, i, CLEAVE.exDamage, {hearts: CLEAVE.hearts, from: p}) || !q.alive) return;
          this.shove(q, p.a, CLEAVE.exKnock);
        });
        // Also vaporize enemy projectiles and chip enemy drones along the Excalibur beam!
        for (let k = this.state.missiles.length - 1; k >= 0; k--) {
          const m = this.state.missiles[k];
          if (!m.drone || m.owner === i || (p.team && players[m.owner]?.team === p.team)) continue;
          const dx = m.x - p.x, dy = m.y - p.y;
          const u = dx * c + dy * s, v = dy * c - dx * s;
          if (u >= -6 && u <= len + DRONE.hitbox && Math.abs(v) <= CLEAVE.exWidth + DRONE.hitbox) {
            this.hitDrone(m, k);
          }
        }
        this.state.bullets = bullets.filter(b => {
          if (!this.foeShot(b, p, i)) return true;
          const dx = b.x - p.x, dy = b.y - p.y;
          const u = dx * c + dy * s, v = dy * c - dx * s;
          if (u >= 0 && u <= len + 6 && Math.abs(v) <= CLEAVE.exWidth + SHOT_RADIUS + 4) {
            this.emit('parry', b, i);
            return false;
          }
          return true;
        });
        return;
      }

      // Hits 1 & 2: close steel slash + launch flying crescent sword-energy wave forward!
      this.emit('cleave', p, i);
      const hitIds = [];
      players.forEach((q, j) => {
        if (j === i || !q.alive || q.air || (q.team && p.team && q.team === p.team)) return;
        const dx = q.x - p.x, dy = q.y - p.y, gap = Math.hypot(dx, dy);
        if (gap > RADIUS + CLEAVE.reach) return;
        if (gap > RADIUS && Math.abs(angleGap(Math.atan2(dy, dx), p.a)) > CLEAVE.arc) return;
        if (trace(walls, p, dx, dy, 2).fraction < 1) return;
        if (!this.damage(j, i, CLEAVE.damage, {hearts: CLEAVE.hearts, from: p})) return;
        hitIds.push(j);
        if (q.alive) this.shove(q, gap > 0.5 ? Math.atan2(dy, dx) : p.a, CLEAVE.knock);
      });
      this.state.bullets = bullets.filter(b => {
        if (!this.foeShot(b, p, i) || d2(b, p) > (RADIUS + CLEAVE.reach) ** 2) return true;
        if (Math.abs(angleGap(Math.atan2(b.y - p.y, b.x - p.x), p.a)) > CLEAVE.arc) return true;
        this.emit('parry', b, i);
        return false;
      });
      // Launch flying golden-steel crescent sword wave forward (shares hitIds so point-blank foes aren't double-hit).
      const wx = p.x + Math.cos(p.a) * 18, wy = p.y + Math.sin(p.a) * 18;
      if (trace(walls, p, wx - p.x, wy - p.y, SHOT_RADIUS).fraction >= 1) {
        this.state.bullets.push({
          id: ++this.serial,
          x: wx, y: wy,
          vx: Math.cos(p.a) * CLEAVE.waveSpeed,
          vy: Math.sin(p.a) * CLEAVE.waveSpeed,
          owner: i, age: 0, bounces: 0, maxBounces: 0,
          life: CLEAVE.waveLife, dmg: CLEAVE.damage, hearts: CLEAVE.hearts,
          swordWave: true, waveDir: p.cutHand === 'back' ? -1 : 1,
          hit: hitIds, left: 2
        });
      }
    }

    // Khiên Thánh Phản Đạn: raises hand-held shield enlarged in front, locked to 1 direction for 4s.
    raiseGuard(p, i, input = {}) {
      if (p.cleave > 0) return false;
      p.combo = 0;
      p.comboTime = 0;
      const a = Number.isFinite(input.skillA) ? heading(input.skillA) : p.a;
      p.guard = GUARD.time;
      p.guardA = a;
      p.a = a;
      p.guardCharge = 0;
      p.guardAge = 0;
      this.holdTime[i] = 0;
      this.engage(p);
      this.emit('guard', p, i);
      return true;
    }

    // Whether moving shot b is on the enlarged shield face of guarding knight k (coming at it).
    onShield(k, b) {
      const c = Math.cos(k.guardA), s = Math.sin(k.guardA);
      const dx = b.x - k.x, dy = b.y - k.y;
      const u = dx * c + dy * s, v = dy * c - dx * s;
      return u >= GUARD.near && u <= GUARD.far && Math.abs(v) <= GUARD.width && b.vx * c + b.vy * s < 0;
    }

    // A raised shield REFLECTS enemy shot b straight back! Flips ownership, mirrors & boosts velocity,
    // pushes shot outside the shield face, refreshes life/pierce, and charges the shield.
    blockShot(b) {
      const players = this.state.players;
      for (let i = 0; i < players.length; i++) {
        const k = players[i];
        if (!(k.guard > 0) || !k.alive || !this.foeShot(b, k, i) || !this.onShield(k, b)) continue;
        const c = Math.cos(k.guardA), s = Math.sin(k.guardA);
        const v = (b.y - k.y) * c - (b.x - k.x) * s;
        const vn = b.vx * c + b.vy * s;
        let rx = b.vx - 2 * vn * c, ry = b.vy - 2 * vn * s;
        let rLen = Math.hypot(rx, ry) || 1;
        // Bias glancing deflections outward along the shield face so reflected shots always fire cleanly forward.
        if ((rx * c + ry * s) / rLen < 0.5) {
          rx = rx / rLen * 0.55 + c * 0.85;
          ry = ry / rLen * 0.55 + s * 0.85;
          rLen = Math.hypot(rx, ry) || 1;
        }
        const sp = Math.min(680, (Math.hypot(b.vx, b.vy) || SHOT_SPEED) * (GUARD.reflectMul || 1.18));
        b.vx = rx / rLen * sp;
        b.vy = ry / rLen * sp;
        const ox = c * (GUARD.far + 3) - s * v, oy = s * (GUARD.far + 3) + c * v;
        const frac = trace(this.state.walls, k, ox, oy, SHOT_RADIUS).fraction;
        b.x = k.x + ox * frac;
        b.y = k.y + oy * frac;
        b.owner = i;
        b.age = 0;
        b.bounces = 0;
        b.reflected = true;
        b.life = Math.max(b.life || 2.0, 1.4);
        if (b.hit) b.hit = [];
        if (b.fall) { b.dist = 0; b.fall = Math.max(b.fall, 260); }
        k.guardCharge = Math.min(GUARD.max, (k.guardCharge || 0) + 1);
        this.emit('block', b, i);
        return true;
      }
      return false;
    }

    // The shield slam that ends Khiên Phản Kích: a shockwave cone, stronger with every charge.
    releaseGuard(p, i) {
      const {players, walls} = this.state;
      const n = p.guardCharge || 0, a = Number.isFinite(p.guardA) ? p.guardA : p.a;
      p.guard = 0;
      p.guardAge = 0;
      p.guardCharge = 0;
      p.waveA = a;
      p.waveCharge = n;
      p.bash = 0.35;
      p.skillCd = this.skillCooldown(GUARD.cooldown, p.tankId);
      p.recover = Math.max(p.recover || 0, GUARD.recover);
      p.cooldown = Math.max(p.cooldown, GUARD.recover + 0.1);
      this.engage(p);
      this.emit('wave', p, i);
      const dmg = GUARD.base + GUARD.per * n, push = GUARD.knock + GUARD.perKnock * n;
      players.forEach((q, j) => {
        if (j === i || !q.alive || q.air || (q.team && p.team && q.team === p.team)) return;
        const dx = q.x - p.x, dy = q.y - p.y, gap = Math.hypot(dx, dy);
        if (gap > RADIUS + GUARD.range) return;
        if (gap > RADIUS && Math.abs(angleGap(Math.atan2(dy, dx), a)) > GUARD.cone) return;
        if (trace(walls, p, dx, dy, 2).fraction < 1) return;
        if (!(this.hearts && n < GUARD.heartCharge)) {
          if (!this.damage(j, i, dmg, {hearts: GUARD.hearts, from: p})) return;
          if (!q.alive) return;
        } else this.emit('knock', q, j);
        this.shove(q, gap > 0.5 ? Math.atan2(dy, dx) : a, push);
      });
      this.state.bullets = this.state.bullets.filter(b => {
        if (!this.foeShot(b, p, i) || d2(b, p) > (RADIUS + GUARD.range) ** 2) return true;
        if (Math.abs(angleGap(Math.atan2(b.y - p.y, b.x - p.x), a)) > GUARD.cone) return true;
        this.emit('parry', b, i);
        return false;
      });
      return true;
    }

    // Lên Dây (Q Summon): summon the Gothic Marionette behind Rối Sư for 20s (35s cooldown) with 3 Q-combo strikes ready!
    raisePuppet(p, i) {
      if (p.puppet || p.cooldown > 0.2) return false;
      const a = heading(p.a);
      p.puppet = {x: p.x - Math.cos(a) * PUPPET.follow, y: p.y - Math.sin(a) * PUPPET.follow, a,
        hp: PUPPET.hp, time: PUPPET.cast + PUPPET.time, rise: PUPPET.cast,
        age: 0, lunge: 0, lx: p.x, ly: p.y, hand: 1, strike: 0, spit: 0, combo: 0, comboCd: 0};
      this.clampPuppet(p.puppet);
      p.recover = PUPPET.cast;
      p.cooldown = Math.max(p.cooldown, PUPPET.cast);
      p.charge = 0;
      this.holdTime[i] = 0;
      this.puppetQAsk[i] = false;
      p.skillCd = this.skillCooldown(PUPPET.cooldown, p.tankId);
      this.engage(p);
      this.emit('puppet', p.puppet, i);
      return true;
    }

    clampPuppet(m) {
      m.x = clamp(m.x, PUPPET.hitbox, this.worldW - PUPPET.hitbox);
      m.y = clamp(m.y, PUPPET.hitbox, this.worldH - PUPPET.hitbox);
    }

    // The Marionette hovers behind Rối Sư at rest, steps right up beside him when extending its long arm slash,
    // flies alongside him during Q1/Q2 joint slashes, and locks into him during Q3 joint sky-drill!
    advancePuppet(p, i, dt) {
      const m = p.puppet;
      if (!p.alive) { delete p.puppet; return; }
      m.age = (m.age || 0) + dt;
      if (m.comboCd > 0) m.comboCd = Math.max(0, m.comboCd - dt);
      // During Q3 Joint Sky-Leap / Marionette Drill Dive: pause expiry and lock Marionette onto Rối Sư!
      if (p.air === 'drillUp' || p.air === 'drillDown') {
        m.x = p.x; m.y = p.y; m.a = p.a; m.strike = 0.2;
        return;
      }
      // During Q1/Q2 Joint Forward Slash-Dash: Marionette flies side-by-side slightly ahead of Rối Sư slashing together!
      if (p.dash === 'puppet1' || p.dash === 'puppet2') {
        const side = p.dash === 'puppet1' ? 1 : -1;
        const da = Number.isFinite(p.rollA) ? p.rollA : p.a;
        m.x = p.x + Math.cos(da) * 16 - Math.sin(da) * 14 * side;
        m.y = p.y + Math.sin(da) * 16 + Math.cos(da) * 14 * side;
        this.clampPuppet(m);
        m.a = da; m.strike = 0.24;
        return;
      }
      m.time -= dt;
      if (m.time <= 0) { this.emit('puppetEnd', m, i); delete p.puppet; return; }
      if (m.rise > 0) m.rise = Math.max(0, m.rise - dt);
      if (m.strike > 0) m.strike = Math.max(0, m.strike - dt);
      if (m.spit > 0) m.spit = Math.max(0, m.spit - dt);
      if (m.lunge > 0) m.lunge = Math.max(0, m.lunge - dt);
      let tx, ty, spd = PUPPET.speed;
      if (m.lunge > 0) {
        // Step right up beside/just in front of Rối Sư so the Marionette extends its arm far forward from right next to him!
        tx = p.x + Math.cos(p.a) * PUPPET.lungeRange;
        ty = p.y + Math.sin(p.a) * PUPPET.lungeRange;
        spd = PUPPET.speed * 1.65;
      } else if (m.spit > 0 || p.charge >= PUPPET.needleTap * 0.5) {
        tx = p.x + Math.cos(p.a) * 18 - Math.sin(p.a) * 16;
        ty = p.y + Math.sin(p.a) * 18 + Math.cos(p.a) * 16;
        spd = PUPPET.speed * 1.35;
      } else {
        tx = p.x - Math.cos(p.a) * PUPPET.follow;
        ty = p.y - Math.sin(p.a) * PUPPET.follow;
      }
      const gap = Math.hypot(tx - m.x, ty - m.y), step = spd * dt;
      if (gap > step) { m.x += (tx - m.x) * step / gap; m.y += (ty - m.y) * step / gap; } else { m.x = tx; m.y = ty; }
      this.clampPuppet(m);
      m.a = p.a;
    }

    // Tap attack while controlling puppet: Marionette steps right up to Rối Sư (+18px)
    // and extends its articulated arm to slash VERY FAR ahead (92px reach)!
    puppetSlash(p, i) {
      const m = p.puppet;
      if (!m || m.rise > 0 || !p.alive || p.air || p.skillTime > 0 || p.recover > 0 || p.cooldown > 0) return false;
      const {players, walls} = this.state;
      const a = heading(p.a);
      const stepSpot = {x: p.x + Math.cos(a) * PUPPET.lungeRange, y: p.y + Math.sin(a) * PUPPET.lungeRange};
      const tr = trace(walls, p, stepSpot.x - p.x, stepSpot.y - p.y, PUPPET.hitbox);
      m.lx = p.x + (stepSpot.x - p.x) * Math.max(0.25, tr.fraction);
      m.ly = p.y + (stepSpot.y - p.y) * Math.max(0.25, tr.fraction);
      m.x = m.lx; m.y = m.ly;
      this.clampPuppet(m);
      m.a = a;
      m.lunge = PUPPET.lungeTime;
      m.strike = 0.30;
      m.hand = -(m.hand || 1);
      p.cooldown = PUPPET.slashDelay;
      this.engage(p);
      this.emit('puppetSlash', {x: m.x, y: m.y}, i);
      players.forEach((q, j) => {
        if (j === i || !q.alive || q.air) return;
        const dx = q.x - m.x, dy = q.y - m.y, gap = Math.hypot(dx, dy);
        if (gap > RADIUS + PUPPET.slashReach) return;
        const off = Math.atan2(Math.sin(Math.atan2(dy, dx) - a), Math.cos(Math.atan2(dy, dx) - a));
        if (gap > RADIUS && Math.abs(off) > PUPPET.slashArc) return;
        if (trace(walls, m, dx, dy, 2).fraction < 1) return;
        if (!this.damage(j, i, PUPPET.slashDmg, {hearts: PUPPET.slashHearts, from: m}) || !q.alive) return;
        const ka = gap > 0.5 ? Math.atan2(dy, dx) : a;
        this.shove(q, ka, PUPPET.slashKnock);
      });
      this.hitDronesInArc(m, i, a, PUPPET.slashReach, PUPPET.slashArc);
      return true;
    }

    // Hold & release while controlling puppet: Marionette spits 1 HUGE, powerful venomous needle forward!
    puppetSpitNeedles(p, i, charge = 0) {
      const m = p.puppet;
      if (!m || m.rise > 0 || !p.alive || p.air || p.skillTime > 0 || p.recover > 0 || p.cooldown > 0) return false;
      const a = heading(p.a);
      const k = clamp((charge - PUPPET.needleTap) / (PUPPET.needleTime - PUPPET.needleTap), 0, 1);
      const full = charge >= PUPPET.needleTime - 1e-6;
      const spd = PUPPET.needleSpeed * (1 + 0.23 * k);
      const dmg = Math.round(PUPPET.needleMin + (PUPPET.needleDmg - PUPPET.needleMin) * k);
      const mouthX = m.x + Math.cos(a) * 12, mouthY = m.y + Math.sin(a) * 12;
      this.state.bullets.push({
        id: ++this.serial, x: mouthX, y: mouthY, owner: i, age: 0, bounces: 0, maxBounces: 0,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        life: PUPPET.needleLife, dmg, hearts: 1,
        left: full ? 2 : 1, ...(full ? {hit: []} : {}),
        bigNeedle: true, needle: true, poison: true, puppet: true, charged: full
      });
      m.a = a;
      m.spit = 0.34;
      m.strike = 0.26;
      p.cooldown = 0.48;
      this.engage(p);
      this.emit('puppetSpit', {x: mouthX, y: mouthY}, i);
      return true;
    }

    // While Marionette is active, pressing Q executes a 3-hit Joint Combo:
    //   Press 1 (m.combo === 0): Rối Sư + Marionette fly forward together slashing side-by-side (puppet1)!
    //   Press 2 (m.combo === 1): Chained 2nd joint forward slash-dash (puppet2)!
    //   Press 3 (m.combo >= 2): Rối Sư + Marionette leap into the sky together & plunge with a Spinning Marionette Drill!
    puppetComboQ(p, i, input = {}) {
      const m = p.puppet;
      if (!m || m.rise > 0 || (m.age || 0) < PUPPET.arm || m.comboCd > 0 || !p.alive || p.air || p.skillTime > 0 || p.recover > 0) return false;
      const [vx, vy] = moveVector(input);
      const a = Number.isFinite(input.skillA) ? heading(input.skillA) : vx || vy ? Math.atan2(vy, vx) : heading(p.a);
      p.charge = 0;
      this.holdTime[i] = 0;
      const step = m.combo || 0;
      if (step < 2) {
        m.combo = step + 1;
        m.comboCd = PUPPET.comboCd;
        p.dash = step === 0 ? 'puppet1' : 'puppet2';
        p.dashHit = [];
        p.rollA = a;
        p.rollBounced = true;  // stops cleanly at walls
        p.cutHand = step === 0 ? 'front' : 'back';
        p.swing = 0.24;
        p.skillTime = PUPPET.dashTime;
        p.cooldown = Math.max(p.cooldown, PUPPET.dashTime + PUPPET.dashFireDelay);
        m.a = a; m.strike = 0.28; m.hand = step === 0 ? 1 : -1;
        this.engage(p);
        this.emit(step === 0 ? 'puppetDash1' : 'puppetDash2', p, i);
        return true;
      }
      // Q Press 3: Joint Sky-Leap & Spinning Marionette Drill Dive!
      m.combo = 3;
      delete p.rollA; delete p.dash; delete p.dashHit;
      const spot = {
        x: clamp(p.x + Math.cos(a) * PUPPET.drillRange, RADIUS, this.worldW - RADIUS),
        y: clamp(p.y + Math.sin(a) * PUPPET.drillRange, RADIUS, this.worldH - RADIUS)
      };
      const inside = q => this.state.walls.some(w => q.x >= w.x && q.x <= w.x + w.w && q.y >= w.y && q.y <= w.y + w.h);
      for (let k = 0; k < 40 && inside(spot) && Math.hypot(spot.x - p.x, spot.y - p.y) > 8; k++) {
        spot.x -= Math.cos(a) * 8;
        spot.y -= Math.sin(a) * 8;
      }
      if (inside(spot)) { spot.x = p.x; spot.y = p.y; }
      separateFromWalls(spot, this.state.walls);
      p.leapX = spot.x; p.leapY = spot.y;
      p.air = 'drillUp';
      p.skillTime = PUPPET.drillRise;
      this.engage(p);
      this.emit('drillLeap', p, i);
      return true;
    }

    // Q3 Drill Slam impact on landing: massive AoE drill shockwave + poison. The puppet stays up:
    // the Q combo restarts at Q1 once `comboRest` has passed.
    drillSlam(p, i) {
      const {players, walls} = this.state;
      this.emit('drillSlam', p, i);
      players.forEach((q, j) => {
        if (j === i || !q.alive || q.air || d2(p, q) > (PUPPET.drillRadius + RADIUS * 0.5) ** 2) return;
        if (!this.damage(j, i, PUPPET.drillDmg, {hearts: PUPPET.drillHearts}) || !q.alive) return;
        q.poisonTime = PUPPET.poisonTime;
        q.poisonTick = PUPPET.poisonInterval;
        q.poisonBy = i;
        const a = q.x === p.x && q.y === p.y ? Math.random() * Math.PI * 2 : Math.atan2(q.y - p.y, q.x - p.x);
        this.shove(q, a, PUPPET.drillKnock);
      });
      if (p.puppet) {
        p.puppet.combo = 0;
        p.puppet.comboCd = this.noSkillCd ? 0 : PUPPET.comboRest;
      }
      delete p.leapX; delete p.leapY;
    }

    // A foe's bullet or orb touching a raised puppet damages it. True when it did.
    hitPuppet(b) {
      const {players} = this.state;
      const team = players[b.owner]?.team || '';
      for (let j = 0; j < players.length; j++) {
        const q = players[j], m = q.puppet;
        if (!m || m.rise > 0 || q.air || q.dash || j === b.owner || (team && q.team === team)) continue;
        if (d2(b, m) > (PUPPET.hitbox + SHOT_RADIUS) ** 2) continue;
        m.hp -= Number.isFinite(b.dmg) ? b.dmg : statsOf(players[b.owner]?.tankId).damage;
        this.emit('puppetHit', m, j);
        if (m.hp <= 0) this.breakPuppet(q, j);
        return true;
      }
      return false;
    }

    breakPuppet(q, j) {
      if (!q.puppet) return;
      this.emit('puppetBreak', q.puppet, j);
      delete q.puppet;
      q.charge = 0;
      this.holdTime[j] = 0;
      q.recover = Math.max(q.recover || 0, PUPPET.stun);
      q.cooldown = Math.max(q.cooldown, PUPPET.stun);
    }

    // Heart mode: the puppet's knives cost no heart, they only push the foe back.
    knockOnly(j, b) {
      const q = this.state.players[j];
      if (!q.alive || q.invuln > 0 || q.skillTime > 0 || q.air || q.power === 'ghost') return false;
      const atk = this.state.players[b.owner];
      if (atk?.team && q.team && atk.team === q.team) return false;
      const a = Math.atan2(b.vy, b.vx);
      this.shove(q, a, PUPPET.knock);
      this.engage(q);
      if (atk) this.engage(atk);
      this.emit('knock', q, j);
      return true;
    }

    // RC Combat Drone: launch in front of Kỹ Sư Drone; she stands still holding the controller.
    launchDrone(p, i, input = {}) {
      const {missiles, walls} = this.state;
      if (missiles.some(m => m.drone && m.owner === i)) return false;
      const a = heading(Number.isFinite(input.skillA) ? input.skillA : p.a);
      const m = {
        id: ++this.serial,
        x: p.x + Math.cos(a) * 16,
        y: p.y + Math.sin(a) * 16,
        a, owner: i, age: 0, target: -1, drone: true, fireCd: 0.12,
        hp: DRONE.hp, maxHp: DRONE.hp
      };
      separateFromWalls(m, walls, DRONE.hitbox);
      missiles.push(m);
      p.piloting = true;
      p.skillCd = this.skillCooldown(DRONE.cooldown, p.tankId);
      this.engage(p);
      this.emit('drone', m, i);
      return true;
    }

    // Detonate an active RC drone (on early Q press, 10s timer expiry, or when its 3 HP runs out).
    explodeDrone(m) {
      const {players, walls} = this.state;
      const owner = players[m.owner];
      if (owner) owner.piloting = false;
      this.explode(m, m.owner, DRONE, 'droneBlast');
      // Push enemies away from the blast center cleanly
      const ownerTeam = owner?.team || '';
      players.forEach((q, j) => {
        if (!q.alive || j === m.owner || q.air || (ownerTeam && q.team === ownerTeam)) return;
        const dx = q.x - m.x, dy = q.y - m.y, dist = Math.hypot(dx, dy);
        if (dist > DRONE.radius) return;
        const ux = dist > 1 ? dx / dist : Math.cos(m.a), uy = dist > 1 ? dy / dist : Math.sin(m.a);
        this.shove(q, Math.atan2(uy, ux), DRONE.knock);
      });
      return false;
    }

    // Pressing Q again early detonates the drone immediately at its current location.
    detonateDrone(p, i) {
      const {missiles} = this.state;
      const idx = missiles.findIndex(m => m.drone && m.owner === i);
      if (idx < 0) { p.piloting = false; return false; }
      const m = missiles[idx];
      if (m.age < DRONE.arm) return false;  // brief debounce after launch
      missiles.splice(idx, 1);
      this.explodeDrone(m);
      return true;
    }

    // Can the drone of player `owner` hit q (index j)?
    droneFoe(owner, q, j) {
      const team = this.state.players[owner]?.team || '';
      return !!q && q.alive && !q.air && j !== owner && !(team && q.team === team);
    }

    advanceDrone(m, dt, control = {}) {
      const {players, walls, bullets} = this.state;
      const owner = players[m.owner];
      if (!owner?.alive || !owner.piloting) {
        if (owner) owner.piloting = false;
        this.emit('droneDown', m, m.owner);
        return false;
      }
      m.age += dt;
      if (m.age >= DRONE.life - 1e-8) return this.explodeDrone(m);

      // WASD / stick steers the RC drone; mouse aims it; click/Space shoots forward plasma bolts.
      const [vx, vy] = moveVector(control);
      if (vx || vy) {
        const speed = DRONE.speed * this.speedMul * (control.pace || 1);
        m.x += vx * speed * dt;
        m.y += vy * speed * dt;
        separateFromWalls(m, walls, DRONE.hitbox);
        m.x = clamp(m.x, DRONE.hitbox + 4, this.worldW - DRONE.hitbox - 4);
        m.y = clamp(m.y, DRONE.hitbox + 4, this.worldH - DRONE.hitbox - 4);
      }
      if (Number.isFinite(control.a)) m.a = heading(control.a);
      else if (vx || vy) m.a = Math.atan2(vy, vx);

      if (m.fireCd > 0) m.fireCd = Math.max(0, m.fireCd - dt);
      if (control.fire && !m.fireCd) {
        const ca = Math.cos(m.a), sa = Math.sin(m.a);
        const px = -sa * DRONE.shotSpread, py = ca * DRONE.shotSpread;
        const centerMuzzle = {x: m.x + ca * 14, y: m.y + sa * 14};
        let fired = false;
        for (const side of [-1, 1]) {
          const mx = centerMuzzle.x + px * side, my = centerMuzzle.y + py * side;
          if (trace(walls, m, mx - m.x, my - m.y, SHOT_RADIUS).fraction < 1) continue;
          bullets.push({
            id: ++this.serial,
            x: mx, y: my,
            vx: ca * DRONE.shotSpeed,
            vy: sa * DRONE.shotSpeed,
            owner: m.owner, age: 0, bounces: 0, maxBounces: 0,
            life: DRONE.shotLife, dmg: DRONE.shotDamage, hearts: 1, droneShot: true
          });
          fired = true;
        }
        if (fired) {
          m.fireCd = DRONE.fireDelay;
          this.engage(owner);
          this.emit('droneShoot', centerMuzzle, m.owner);
        }
      }
      return true;
    }

    // Deal 1 hit to an enemy RC drone. Survives hits 1-2 with sparks; on hit 3 (hp=0) auto-explodes!
    hitDrone(m, idx) {
      const {missiles} = this.state;
      const maxHp = m.maxHp || DRONE.hp;
      const nextHp = (Number.isFinite(m.hp) ? m.hp : maxHp) - 1;
      m.hp = Math.max(0, nextHp);
      if (m.hp > 0) {
        this.emit('droneHit', m, m.owner);
        return true;
      }
      missiles.splice(idx, 1);
      this.explodeDrone(m);
      return true;
    }

    // A foe's bullet, orb, or wave touching a drone chips 1 HP; the 3rd hit detonates it!
    shootDownDrone(b) {
      const {missiles, players} = this.state;
      const team = players[b.owner]?.team || '';
      for (let k = 0; k < missiles.length; k++) {
        const m = missiles[k];
        if (!m.drone || m.owner === b.owner || (team && players[m.owner]?.team === team)) continue;
        if (d2(b, m) <= (DRONE.hitbox + SHOT_RADIUS) ** 2) {
          return this.hitDrone(m, k);
        }
      }
      return false;
    }

    // Melee slashes / spins / puppet strikes hitting any enemy RC drone within reach & arc.
    hitDronesInArc(origin, attackerIdx, aim, reach, arc = Math.PI) {
      const {missiles, players, walls} = this.state;
      const team = players[attackerIdx]?.team || '';
      for (let k = missiles.length - 1; k >= 0; k--) {
        const m = missiles[k];
        if (!m.drone || m.owner === attackerIdx || (team && players[m.owner]?.team === team)) continue;
        const dx = m.x - origin.x, dy = m.y - origin.y, gap = Math.hypot(dx, dy);
        if (gap > DRONE.hitbox + reach) continue;
        if (arc < Math.PI - 0.01 && gap > DRONE.hitbox) {
          const off = Math.atan2(Math.sin(Math.atan2(dy, dx) - aim), Math.cos(Math.atan2(dy, dx) - aim));
          if (Math.abs(off) > arc) continue;
        }
        if (trace(walls, origin, dx, dy, 2).fraction < 1) continue;
        this.hitDrone(m, k);
      }
    }

    // Thiên Thương Giáng, first press: fly up over the spot; the landing mark starts there.
    leap(p, i, input) {
      delete p.rollA;
      p.air = 'up';
      p.leapX = p.x; p.leapY = p.y;
      Engine.aimLeap(p, input, 0);
      p.skillTime = LEAP.rise;
      p.skillCd = this.skillCooldown(LEAP.cooldown, p.tankId);
      p.charge = 0;
      this.holdTime[i] = 0;
      this.diveAsk[i] = false;
      this.emit('leap', p, i);
      return true;
    }

    // Second press (or hover ran out): dive onto the landing mark, pushed out of walls.
    dive(p, i, input = {}) {
      Engine.aimLeap(p, input, 0);
      const a = Math.atan2(p.leapY - p.y, p.leapX - p.x);
      const spot = {
        x: clamp(p.leapX, RADIUS, this.worldW - RADIUS),
        y: clamp(p.leapY, RADIUS, this.worldH - RADIUS)
      };
      // Landing inside a wall: come back toward the take-off spot until the spot is open.
      const inside = q => this.state.walls.some(w => q.x >= w.x && q.x <= w.x + w.w && q.y >= w.y && q.y <= w.y + w.h);
      for (let k = 0; k < 40 && inside(spot) && Math.hypot(spot.x - p.x, spot.y - p.y) > 8; k++) {
        spot.x -= Math.cos(a) * 8;
        spot.y -= Math.sin(a) * 8;
      }
      if (inside(spot)) { spot.x = p.x; spot.y = p.y; }
      separateFromWalls(spot, this.state.walls);
      p.leapX = spot.x; p.leapY = spot.y;
      p.air = 'down';
      p.skillTime = LEAP.dive;
      this.diveAsk[i] = false;
      this.emit('dive', p, i);
      return true;
    }

    // The stab on landing: hits everyone in the circle and pushes them out of it.
    slam(p, i) {
      const {players, walls} = this.state;
      this.emit('slam', p, i);
      players.forEach((q, j) => {
        if (j === i || !q.alive || d2(p, q) > (LEAP.radius + RADIUS * 0.5) ** 2) return;
        if (!this.damage(j, i, LEAP.damage, {hearts: LEAP.hearts, from: p}) || !q.alive) return;
        const a = q.x === p.x && q.y === p.y ? Math.random() * Math.PI * 2 : Math.atan2(q.y - p.y, q.x - p.x);
        this.shove(q, a, LEAP.knock);
      });
      delete p.leapX; delete p.leapY;
    }

    // ---- Chiến Binh Vòng Đao -------------------------------------------------------------
    // Rings in her hand: two, less those out flying (the Q fan's rings do not count).
    ringsHeld(i) {
      return Math.max(0, RING.count - (this.state.rings || []).filter(r => r.owner === i && !r.extra).length);
    }

    // A chakram leaves her hand along angle a (extra: a Q fan or Tam Phát ring, gone once caught).
    throwRing(p, i, a, extra = false, dmg = RING.damage, range = RING.range) {
      const r = {id: ++this.serial, owner: i, x: p.x + Math.cos(a) * 10, y: p.y + Math.sin(a) * 10,
        vx: Math.cos(a) * RING.speed, vy: Math.sin(a) * RING.speed, spin: 0, out: true, dist: 0, age: 0, range, dmg, hit: []};
      if (extra) r.extra = true;
      if (!this.state.rings) this.state.rings = [];
      this.state.rings.push(r);
      return r;
    }

    // Fire: throw one chakram toward the aim, if one is in hand.
    tossRing(p, i) {
      if (!p.alive || p.cooldown > 0 || p.skillTime > 0 || p.recover > 0 || p.air) return false;
      if (this.ringsHeld(i) <= 0) return false;
      this.engage(p);
      p.cooldown = p.power === 'rapid' ? RING.delay * 0.5 : RING.delay;
      p.swing = 0.24;
      p.lastRings = this.ringsHeld(i);   // 2: a spare stays in the other hand while throwing
      this.throwRing(p, i, p.a);
      if (p.power === 'triple') for (const o of [-0.26, 0.26]) this.throwRing(p, i, p.a + o, true);
      p.ammo = this.ringsHeld(i);
      this.emit('ringThrow', {x: p.x + Math.cos(p.a) * 16, y: p.y + Math.sin(p.a) * 16}, i);
      return true;
    }

    // One tick of a flying chakram: out until its range or a wall, then home back through walls.
    advanceRing(r, dt) {
      const {players, walls} = this.state;
      const p = players[r.owner];
      if (!p || !p.alive) return false;
      r.age += dt;
      r.spin = (r.spin + dt * 20) % (Math.PI * 2);
      if (r.age > RING.life) return false;
      if (r.out) {
        const hit = trace(walls, r, r.vx * dt, r.vy * dt, RING.hitbox * 0.5);
        r.x += r.vx * dt * hit.fraction;
        r.y += r.vy * dt * hit.fraction;
        r.dist += RING.speed * dt * hit.fraction;
        if (hit.fraction < 1 || r.dist >= r.range) {
          r.out = false;
          if (RING.rehit) r.hit = [];
          if (hit.fraction < 1) this.emit('ringWall', r, r.owner);
        }
      } else {
        const dx = p.x - r.x, dy = p.y - r.y, d = Math.hypot(dx, dy);
        if (d <= RING.catch) {
          if (!r.extra) this.emit('ringCatch', p, r.owner);
          return false;
        }
        const step = Math.min(d, RING.back * dt);
        r.vx = dx / d * RING.back;
        r.vy = dy / d * RING.back;
        r.x += dx / d * step;
        r.y += dy / d * step;
      }
      const a = Math.atan2(r.vy, r.vx);
      players.forEach((q, j) => {
        if (j === r.owner || !q.alive || r.hit.includes(j) || d2(q, r) > (RADIUS + RING.hitbox) ** 2) return;
        r.hit.push(j);
        if (this.damage(j, r.owner, r.dmg, {hearts: RING.hearts, from: r})) {
          this.emit('ringHit', q, j);
          if (q.alive) this.shove(q, a, RING.knock);
        }
      });
      const rTeam = p.team || '';
      const hitD = r.hitDrones || (r.hitDrones = []);
      for (let k = this.state.missiles.length - 1; k >= 0; k--) {
        const m = this.state.missiles[k];
        if (!m.drone || m.owner === r.owner || (rTeam && players[m.owner]?.team === rTeam)) continue;
        if (hitD.includes(m.id) || d2(m, r) > (DRONE.hitbox + RING.hitbox) ** 2) continue;
        hitD.push(m.id);
        this.hitDrone(m, k);
      }
      return true;
    }

    // Q, first press: three chakrams start circling her.
    raiseOrbit(p, i) {
      p.orbit = ORBIT.time;
      p.orbitAge = 0;
      p.orbitA = 0;
      p.skillCd = this.skillCooldown(ORBIT.cooldown, p.tankId);
      this.orbitHit[i] = {};
      this.engage(p);
      this.emit('orbit', p, i);
      return true;
    }

    // Where the circling chakrams are now.
    orbitPoints(p) {
      return Array.from({length: ORBIT.count}, (_, k) => {
        const a = p.orbitA + k * Math.PI * 2 / ORBIT.count;
        return {x: p.x + Math.cos(a) * ORBIT.radius, y: p.y + Math.sin(a) * ORBIT.radius};
      });
    }

    // One tick of the orbit: spin, stop enemy shots, cut enemies, fly out when time is up.
    advanceOrbit(p, i, dt, input = {}) {
      p.orbitA = (p.orbitA + ORBIT.spin * dt) % (Math.PI * 2);
      p.orbitAge += dt;
      const pts = this.orbitPoints(p);
      const touch = (q, r) => pts.some(o => d2(o, q) <= r * r);
      this.state.bullets = this.state.bullets.filter(b => {
        if (!this.foeShot(b, p, i) || !touch(b, ORBIT.hitbox + 4)) return true;
        this.emit('orbitBlock', b, i);
        return false;
      });
      const hits = this.orbitHit[i] || (this.orbitHit[i] = {});
      this.state.players.forEach((q, j) => {
        if (j === i || !q.alive || (hits[j] || 0) > this.clock || !touch(q, RADIUS + ORBIT.hitbox)) return;
        hits[j] = this.clock + ORBIT.tick;
        const a = Math.atan2(q.y - p.y, q.x - p.x);
        if (this.damage(j, i, ORBIT.damage, {hearts: ORBIT.hearts, from: p})) {
          this.emit('ringHit', q, j);
          if (q.alive) this.shove(q, a, RING.knock);
        }
      });
      p.orbit = Math.max(0, p.orbit - dt);
      if (!p.orbit) this.releaseOrbit(p, i, input);
    }

    // Q again (or time up): the three circling chakrams fly out in a fan toward the aim.
    releaseOrbit(p, i, input = {}) {
      const a = heading(Number.isFinite(input.skillA) ? input.skillA : p.a);
      p.orbit = 0;
      p.fan = 0.3;
      p.castA = a;
      for (let k = 0; k < ORBIT.count; k++) {
        this.throwRing(p, i, a + (k - (ORBIT.count - 1) / 2) * ORBIT.spread, true, ORBIT.fanDamage, ORBIT.range);
      }
      this.engage(p);
      this.emit('orbitFan', p, i);
      return true;
    }

    // Charge weapons only: may p keep charging / throw right now?
    canThrow(p) {
      return p.alive && !(p.reload > 0) && p.ammo > 0 && !(p.skillTime > 0) && !p.air && !(p.recover > 0);
    }

    // Quick tap melee slash (Lao Thủ spear slash & Rối Sư dagger slash — needs no ammo, works while reloading).
    slash(p, i) {
      const cut = WEAPONS[p.tankId]?.slash;
      if (!cut || !p.alive || p.air || p.skillTime > 0 || p.recover > 0 || p.cooldown > 0) return false;
      const {players, walls} = this.state;
      p.cooldown = cut.cooldown;
      const isDagger = p.tankId === 'puppeteer';
      if (isDagger) {
        p.cutHand = p.cutHand === 'front' ? 'back' : 'front';
        p.swing = 0.24;
      }
      this.engage(p);
      this.emit(isDagger ? 'daggerSlash' : 'slash', p, i);
      players.forEach((q, j) => {
        if (j === i || !q.alive) return;
        const dx = q.x - p.x, dy = q.y - p.y, gap = Math.hypot(dx, dy);
        if (gap > RADIUS + cut.reach) return;
        const off = Math.atan2(Math.sin(Math.atan2(dy, dx) - p.a), Math.cos(Math.atan2(dy, dx) - p.a));
        if (gap > RADIUS && Math.abs(off) > cut.arc) return;
        if (trace(walls, p, dx, dy, 2).fraction < 1) return;
        if (!this.damage(j, i, cut.damage, {hearts: cut.hearts, from: p}) || !q.alive) return;
        const a = gap > 0.5 ? Math.atan2(dy, dx) : p.a;
        this.shove(q, a, cut.knock);
      });
      this.hitDronesInArc(p, i, p.a, cut.reach, cut.arc);
      return true;
    }

    shoot(p, i, charge = 0) {
      if (p.cooldown > 0) return;
      this.engage(p);
      const gun = WEAPONS[p.tankId];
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
            if (intersectsBeam(points, q, i === j)) this.damage(j, i, undefined, {from: p});
          });
        }
        return;
      }
      const spread = p.power === 'triple', rapid = p.power === 'rapid';
      if (gun && !rapid) {
        if (p.reload > 0) return;  // swapping the magazine: no shot until it is done
        if (p.ammo <= 0) { this.startReload(p, i); return; }
      } else if (!gun && bullets.filter(b => b.owner === i).length >= (rapid ? 14 : 4)) return;
      p.cooldown = gun ? (rapid ? RAPID_GUN.delay : gun.delay) :
        (spread ? 0.58 : rapid ? 0.12 : 0.36) / Math.max(1, this.speedMul * 0.92);
      let speed = gun ? gun.speed : SHOT_SPEED, javelin = null;
      if (gun?.charge) {
        // Charged throw: speed and damage grow from a plain throw to a full charge.
        // A weaker throw also drops to the ground sooner (fall = px before it lands).
        const c = gun.charge, full = charge >= c.time - 1e-6;
        const k = clamp((charge - c.tap) / (c.time - c.tap), 0, 1);
        speed *= 1 + (c.speed - 1) * k;
        const base = c.min ?? statsOf(p.tankId).damage;
        javelin = {dmg: Math.round(base + (c.damage - base) * k), hearts: full ? c.hearts : 1,
          left: full ? (c.pierce || 1) : 1, charged: full};
        if (!full && c.near) Object.assign(javelin, {fall: Math.round(c.near + (c.far - c.near) * k), dist: 0});
      }
      const fan = gun?.fan;
      const offsets = spread ? [0, -0.21, 0.21] :
        fan ? Array.from({length: fan.count}, (_, k) => (k - (fan.count - 1) / 2) * fan.spread) : [0];
      for (const offset of offsets) {
        const a = p.a + offset;
        const shot = {
          id: ++this.serial, x: p.x, y: p.y, owner: i, age: 0, bounces: 0,
          vx: Math.cos(a) * speed, vy: Math.sin(a) * speed
        };
        if (gun) shot.maxBounces = gun.bounces;
        if (gun?.bounceDamage) { shot.dmg = statsOf(p.tankId).damage; shot.bonus = gun.bounceDamage; }
        if (gun?.stick) shot.stick = gun.stick;
        if (gun?.blast) shot.blast = true;
        if (fan || gun?.knife) shot.knife = true;
        if (javelin) Object.assign(shot, javelin, javelin.left > 1 ? {hit: []} : {});
        if (rapid) shot.rapid = true;
        if (gun) shot.life = rapid ? RAPID_GUN.life : gun.life;
        bullets.push(shot);
      }
      this.emit('shoot', muzzle, i);
      if (gun && !rapid && --p.ammo <= 0) this.startReload(p, i);  // Liên Thanh uses no ammo  // last round out: reload by itself
    }

    advanceMissile(m, dt, control) {
      if (m.drone) return this.advanceDrone(m, dt, control);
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
      // Enlarged reflect shield bounces seeker missiles right back at enemies!
      for (let i = 0; i < players.length; i++) {
        const k = players[i];
        if (!(k.guard > 0) || !k.alive || i === m.owner || (ownerTeam && k.team === ownerTeam)) continue;
        if (!this.onShield(k, {x: m.x, y: m.y, vx: Math.cos(m.a), vy: Math.sin(m.a)})) continue;
        const c = Math.cos(k.guardA), s = Math.sin(k.guardA);
        m.owner = i; m.target = -1; m.a = k.guardA;
        m.x = k.x + c * (GUARD.far + 6); m.y = k.y + s * (GUARD.far + 6);
        k.guardCharge = Math.min(GUARD.max, (k.guardCharge || 0) + 1);
        this.emit('block', m, i);
        return true;
      }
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

    // Kỹ Sư Drone's orb goes off: every enemy whose centre is within blast.radius takes the hit.
    blast(b) {
      const cfg = WEAPONS[this.state.players[b.owner]?.tankId]?.blast || WEAPONS.engineer.blast;
      return this.explode(b, b.owner, cfg, 'blast');
    }

    // A blast at `at` (orb or drone): every foe of `owner` within cfg.radius takes cfg.damage.
    explode(at, owner, cfg, type) {
      const {players} = this.state;
      const ownerTeam = players[owner]?.team || '';
      this.emit(type, at, owner);
      players.forEach((p, i) => {
        if (!p.alive || i === owner || p.air) return;
        if (ownerTeam && p.team === ownerTeam) return;
        if (d2(at, p) <= cfg.radius ** 2) this.damage(i, owner, cfg.damage, {hearts: cfg.hearts});
      });
      return false;
    }

    // Gate end `id` (1-based: odd ids are the first gate of a pair, even ids its partner).
    gateEnd(id) {
      const g = this.state.portals[(id - 1) >> 1];
      return g && ((id - 1) & 1 ? {x: g.tx, y: g.ty} : {x: g.x, y: g.y});
    }

    // The gate end a point stands in (within `reach` px), 0 if none.
    gateAt(q, reach) {
      const gates = this.state.portals;
      for (let k = 0; k < gates.length; k++) {
        if (d2(q, {x: gates[k].x, y: gates[k].y}) <= reach ** 2) return 2 * k + 1;
        if (d2(q, {x: gates[k].tx, y: gates[k].ty}) <= reach ** 2) return 2 * k + 2;
      }
      return 0;
    }

    // Cổng dịch chuyển for a hero (see PORTAL).
    warpPlayer(p, i, dt) {
      if (p.warp > 0) p.warp = Math.max(0, p.warp - dt);
      if (p.warpOn) {
        const out = this.gateEnd(p.warpOn);
        if (!out || d2(p, out) > PORTAL.leave ** 2) p.warpOn = 0;
      }
      if (!p.alive || p.warp > 0 || p.warpOn || p.air || p.dash) return;
      const from = this.gateAt(p, PORTAL.enter);
      if (!from) return;
      const to = from & 1 ? from + 1 : from - 1, out = this.gateEnd(to);
      this.emit('warp', this.gateEnd(from), i);
      p.x = out.x;
      p.y = out.y;
      p.warpOn = to;
      p.warp = PORTAL.cooldown;
      this.emit('warp', out, i);
    }

    // Cổng dịch chuyển for a bullet: out of the partner gate, same speed and direction.
    warpShot(b) {
      if (b.warpOn) {
        const out = this.gateEnd(b.warpOn);
        if (out && d2(b, out) <= PORTAL.leave ** 2) return;
        b.warpOn = 0;
      }
      const from = this.gateAt(b, PORTAL.shot);
      if (!from) return;
      const to = from & 1 ? from + 1 : from - 1, out = this.gateEnd(to);
      b.x = out.x;
      b.y = out.y;
      b.warpOn = to;
    }

    advanceShot(b, dt) {
      const {walls, players} = this.state;
      b.age += dt;
      if (b.age > (b.life || (b.rapid ? 1.65 : 3.8))) return b.blast ? this.blast(b) : false;
      const dx = b.vx * dt, dy = b.vy * dt;
      const hit = trace(walls, b, dx, dy, SHOT_RADIUS);
      b.x += dx * hit.fraction;
      b.y += dy * hit.fraction;
      if (this.state.portals?.length) this.warpShot(b);
      if (this.blockShot(b)) return true;  // reflected off enlarged shield — stays alive and flies back!
      if (b.blast) {
        if (hit.flipX || hit.flipY || this.shootDownDrone(b) || this.hitPuppet(b)) return this.blast(b);
        const team = players[b.owner]?.team || '';
        for (let i = 0; i < players.length; i++) {
          const p = players[i];
          if (!p.alive || i === b.owner || p.air || (team && p.team === team)) continue;
          if (d2(b, p) <= (RADIUS + SHOT_RADIUS) ** 2) return this.blast(b);
        }
        return true;
      }
      if (hit.flipX || hit.flipY) {
        this.emit('bounce', b, b.owner);
        if (++b.bounces > (b.maxBounces ?? 6)) {  // out of bounces: it breaks on the wall
          if (b.stick) this.state.spears.push({x: b.x, y: b.y, a: Math.atan2(b.vy, b.vx), ttl: b.stick});
          return false;
        }
        if (hit.flipX) { b.vx *= -1; b.x += Math.sign(b.vx) * 0.001; }
        if (hit.flipY) { b.vy *= -1; b.y += Math.sign(b.vy) * 0.001; }
        if (b.bonus) b.dmg += b.bonus;  // bank shot: each bounce hits a little harder
      }
      if (this.shootDownDrone(b) || this.hitPuppet(b)) return false;
      const ownerTeam = players[b.owner]?.team || '';
      const hitRad = b.swordWave ? RADIUS + 11 : RADIUS + SHOT_RADIUS;
      for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!p.alive || i === b.owner) continue;  // a bullet never hurts its own shooter
        if (ownerTeam && p.team === ownerTeam && i !== b.owner) continue;
        if (b.hit?.includes(i)) continue;  // a piercing javelin/swordWave hits each player once
        if (b.noHeart && this.hearts) {  // heart mode: the puppet's knives only push
          if (d2(b, p) <= hitRad ** 2 && this.knockOnly(i, b)) return false;
          continue;
        }
        if (d2(b, p) <= hitRad ** 2 && this.damage(i, b.owner, b.dmg, {hearts: b.hearts})) {
          if (b.poison && p.alive) {
            p.poisonTime = PUPPET.poisonTime;
            p.poisonTick = PUPPET.poisonInterval;
            p.poisonBy = b.owner;
          }
          if (b.hit && --b.left > 0) { b.hit.push(i); continue; }  // full charge / swordWave: keeps flying through
          return false;
        }
      }
      if (b.fall) {
        // A weak throw runs out of strength and drops to the ground (no more hits).
        b.dist += Math.hypot(dx, dy) * hit.fraction;
        if (b.dist >= b.fall) {
          this.state.spears.push({x: b.x, y: b.y, a: Math.atan2(b.vy, b.vx), ttl: GROUND_SPEAR, ground: true});
          this.emit('drop', b, b.owner);
          return false;
        }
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
      s.spears = (s.spears || []).filter(sp => (sp.ttl -= dt) > 0);
      if (s.phase === 'play' && this.unlimited) {
        s.time += dt;
      } else {
        s.time = Math.max(0, s.time - dt);
      }
      if (s.phase === 'lobby') this.lobbyStep();
      if (s.phase !== 'play' && s.phase !== 'lobby') {
        if (s.time <= 1e-8) {
          if (s.phase === 'countdown') {
            s.phase = 'play';
            s.time = this.unlimited ? 0 : this.roundTime;
            if (this.drop) this.startDrop();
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

      const lobby = s.phase === 'lobby';
      if (!lobby) this.advanceZone(dt);
      if (s.plane) this.advancePlane(dt);
      this.itemDelay -= dt;
      if (!lobby && this.maxItems > 0 && this.itemDelay <= 0) {
        this.placeItem();
        this.itemDelay = this.itemEvery ? this.nextItemDelay() : this.useZone ? (this.roundTime >= 300 ? 4 + Math.random() * 2.5 : 2.5 + Math.random() * 2) :
          this.gameMode === 'explore' ? 5 + Math.random() * 3 :
          this.speedMul > 1 ? 2.8 + Math.random() * 2.2 : 5 + Math.random() * 3;
      }
      const isTest = this.gameMode === 'test';
      const before = s.players.map(p => [p.cooldown || 0, p.skillCd || 0]);
      const controls = s.players.map((p, i) => {
        if (!p.bot || !p.alive) return inputs[i] || {};
        if (isTest) {
          // Training dummies pace gently and face the player without firing lethal shots
          const hero = s.players[0];
          const a = hero ? Math.atan2(hero.y - p.y, hero.x - p.x) : p.a;
          const sway = Math.sin(this.clock * 1.4 + i * 2.1);
          return i === 2 ? {a, moveA: sway >= 0 ? Math.PI / 2 : -Math.PI / 2, pace: 0.42} : {a};
        }
        if (lobby) return lobbyThink(this, i, dt);
        if (p.air === 'plane' || p.air === 'chute') return skyThink(this, i);
        return think(this, i, dt);
      });
      s.players.forEach((p, i) => {
        if (p.alive && (p.air === 'plane' || p.air === 'chute')) {
          // On the plane or under the canopy: a fresh press of fire or Q jumps; nothing else.
          const press = (!!controls[i].skill && !this.skillHeld[i]) || (!!controls[i].fire && !this.fireHeld[i]) || !!controls[i].jump;
          this.skillHeld[i] = !!controls[i].skill;
          this.fireHeld[i] = !!controls[i].fire;
          this.waitRelease[i] = true;  // landing with fire held does not shoot until it is let go
          this.skyStep(p, i, controls[i], dt, press);
          return;
        }
        if (isTest && !p.alive && p.respawnAt > 0 && this.clock >= p.respawnAt) {
          // Training yard: the fallen come back where they started.
          this.revive(p, i, {x: p.spawnX ?? p.x, y: p.spawnY ?? p.y}, 0.4);
        }
        if (this.squad && !p.alive && p.respawnAt > 0) {
          // Đấu Đội: back in the team's base once the wait is over.
          p.wait = Math.max(0, p.respawnAt - this.clock);
          if (!p.wait) this.revive(p, i, this.basePoint(p, i), SQUAD.shield);
        }
        if (this.squad && p.alive) this.baseEffect(p, i, dt);
        if (p.skillCd > 0) p.skillCd = Math.max(0, p.skillCd - dt);
        // Q: a held key starts a skill as soon as it is ready; Lao Thủ's dive, RC drone detonate & Rối Sư's possess-dash need a new press.
        const pressed = !!controls[i].skill && !this.skillHeld[i];
        this.skillHeld[i] = !!controls[i].skill;
        if (p.alive && p.air) {
          if (pressed && p.air === 'hover') this.dive(p, i, controls[i]);
          else if (pressed && p.air === 'up') this.diveAsk[i] = true;
        } else if (p.alive && p.shadowTime > 0) {
          // Ảnh Bộ 3-press sequence:
          //   Press 2 (while dashLeft > 0): chain second short dash (queues if pressed mid-Dash 1)
          //   Press 3 (after Dash 2): blink back onto the original starting shadow!
          if (pressed) {
            if (p.dashLeft > 0) this.dashAsk[i] = true;
            else this.blinkAsk[i] = true;
          }
          if (this.dashAsk[i] && !p.dash && p.dashLeft > 0) {
            this.dashAsk[i] = false;
            this.shadowStep(p, i, false, controls[i]);
          } else if (this.blinkAsk[i] && !p.dash) {
            this.blinkAsk[i] = false;
            this.blinkBack(p, i);
          }
        } else if (p.alive && p.piloting) {
          if (pressed) this.detonateDrone(p, i);
        } else if (p.alive && p.puppet) {
          // A press is kept for the short gap between combo steps, not through the long rest after Q3.
          if (pressed) this.puppetQAsk[i] = !(p.puppet.comboCd > PUPPET.comboCd + 0.1);
          if (this.puppetQAsk[i] && !p.dash && !p.air && !(p.puppet.rise > 0) && (p.puppet.age || 0) >= PUPPET.arm && !(p.puppet.comboCd > 0)) {
            this.puppetQAsk[i] = false;
            this.puppetComboQ(p, i, controls[i]);
          }
        } else if (p.alive && p.guard > 0) {
          if (pressed && p.guardAge >= GUARD.arm) this.releaseGuard(p, i);
        } else if (p.alive && p.orbit > 0) {
          if (pressed && p.orbitAge >= ORBIT.arm) this.releaseOrbit(p, i, controls[i]);
        } else if (p.alive && controls[i].skill) this.useSkill(p, i, controls[i]);
        if (p.orbit > 0) {
          if (!p.alive) p.orbit = 0;
          else this.advanceOrbit(p, i, dt, controls[i]);
        }
        if (p.tankId === 'chakram') p.ammo = this.ringsHeld(i);
        if (!p.puppet) this.puppetQAsk[i] = false;
        if (!(p.shadowTime > 0)) { this.dashAsk[i] = false; this.blinkAsk[i] = false; p.dashLeft = 0; }
        if (p.alive && controls[i].reload) this.startReload(p, i);
        if (p.reload > 0) {
          p.reload = Math.max(0, p.reload - dt);
          if (!p.reload) { p.ammo = p.mag; this.emit('reloaded', p, i); }
        }
        if (p.rest > 0) {
          if (!p.alive) p.rest = 0;
          else {
            p.rest = Math.max(0, p.rest - dt);
            if (!p.rest) this.emit('knightReady', p, i);
          }
        }
        if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
        if (p.swing > 0) p.swing = Math.max(0, p.swing - dt);
        if (p.fan > 0) p.fan = Math.max(0, p.fan - dt);
        if (p.slowTime > 0) p.slowTime = Math.max(0, p.slowTime - dt);
        if (p.shadowTime > 0) p.shadowTime = Math.max(0, p.shadowTime - dt);
        if (p.alive && p.poisonTime > 0) {
          p.poisonTime = Math.max(0, p.poisonTime - dt);
          p.poisonTick = (p.poisonTick ?? PUPPET.poisonInterval) - dt;
          if (p.poisonTick <= 0) {
            p.poisonTick += PUPPET.poisonInterval;
            if (!this.hearts) this.damage(i, p.poisonBy ?? -1, PUPPET.poisonDmg, {dot: true});
          }
        }
        if (p.comboTime > 0 && (p.comboTime = Math.max(0, p.comboTime - dt)) === 0) p.combo = 0;
        const regen = statsOf(p.tankId).armorRegen;
        if (p.alive) p.calm = Math.min(60, (p.calm || 0) + dt);
        p.regen = !!(p.alive && regen && p.armor < p.maxArmor && p.calm >= regen.delay);
        if (p.regen) p.armor = Math.min(p.maxArmor, p.armor + regen.rate * dt);
        if (p.alive) Engine.movePlayer(p, controls[i], dt, s.walls, this.speedMul, s.terrain, this.cols);
        if (s.portals?.length) this.warpPlayer(p, i, dt);
        if (p.dash) { if (p.alive) this.dashSweep(p, i); else { delete p.dash; delete p.dashHit; } }
        if (p.puppet) this.advancePuppet(p, i, dt);
        if (p.bash > 0) p.bash = Math.max(0, p.bash - dt);
        if (p.guard > 0) {
          if (!p.alive) p.guard = 0;
          else {
            // Locked strictly to the 1 direction chosen on cast — cannot rotate while guarding!
            p.guardAge = (p.guardAge || 0) + dt;
            p.a = p.guardA;
            p.guard = Math.max(0, p.guard - dt);
            if (!p.guard) this.releaseGuard(p, i);
          }
        }
        if (p.cleave > 0) {
          if (!p.alive || p.air || p.recover > 0) p.cleave = 0;
          else if ((p.cleave -= dt) <= 0) this.landCleave(p, i);
        }
        if (p.alive && p.air === 'hover' && (this.diveAsk[i] || !(p.skillTime > 0))) this.dive(p, i, controls[i]);
        if (p.rollHit) { delete p.rollHit; this.emit('bounce', p, i); }
        if (p.landed) { delete p.landed; this.slam(p, i); }
        if (p.drillDiving) { delete p.drillDiving; this.emit('drillDive', p, i); }
        if (p.drillLanded) { delete p.drillLanded; this.drillSlam(p, i); }
      });
      for (let i = 0; i < s.players.length; i++) {
        const p = s.players[i];
        if (!p.alive || p.air) continue;  // in the sky: no bumping, no pickups
        for (let j = i + 1; j < s.players.length; j++) {
          const q = s.players[j];
          if (!q.alive || q.air || d2(p, q) >= (2 * RADIUS) ** 2) continue;
          if (p.dash || q.dash) continue;  // Ảnh Bộ & Nhập Xác slip through players
          const dx = q.x - p.x, dy = q.y - p.y;
          const correction = RADIUS / (Math.hypot(dx, dy) || 1) - 0.5;
          // Wall-aware nudge: a big overlap must never push a centre across a thin wall.
          const nudge = (o, mx, my) => {
            const hit = trace(s.walls, o, mx, my, RADIUS);
            o.x += mx * hit.fraction; o.y += my * hit.fraction;
            separateFromWalls(o, s.walls);
          };
          nudge(p, -dx * correction, -dy * correction);
          nudge(q, dx * correction, dy * correction);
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
        this.fireHeld[i] = !!controls[i].fire;
        if (!this.fireHeld[i]) this.waitRelease[i] = false;
        if (p.piloting) return;  // click/fire shoots from the piloted RC drone instead!
        const held = p.alive && this.fireHeld[i] && !this.waitRelease[i];
        const charger = WEAPONS[p.tankId]?.charge;
        const melee = MELEE[p.tankId];
        if (p.tankId === 'knight' && !oneShot(p.power)) {
          // Hiệp Sĩ Khiên: holding fire keeps swinging Trảm Thép (no gun, nothing to reload).
          if (held) this.cleave(p, i);
        } else if (melee && !oneShot(p.power)) {
          // Song Kiếm: holding fire keeps cutting (no gun, nothing to reload).
          if (held) this.cut(p, i, melee);
        } else if (p.tankId === 'puppeteer' && p.puppet && !oneShot(p.power)) {
          // Rối Sư controlling his Marionette: tap = Marionette leaps forward & slashes continuously;
          // hold & release = Marionette spits venomous poison needles from its mouth!
          const m = p.puppet;
          if (held) this.holdTime[i] = (this.holdTime[i] || 0) + dt;
          if (held && !(m.rise > 0) && !(p.skillTime > 0) && !(p.recover > 0) && !(p.cooldown > 0)) {
            p.charge = Math.min(PUPPET.needleTime, (p.charge || 0) + dt);
          } else if (!held && (this.holdTime[i] > 0 || p.charge > 0)) {
            const charge = p.charge, hold = this.holdTime[i] || 0;
            p.charge = 0;
            this.holdTime[i] = 0;
            if (!(m.rise > 0)) {
              if (hold > 0 && hold < PUPPET.needleTap) this.puppetSlash(p, i);
              else if (charge > 0) this.puppetSpitNeedles(p, i, charge);
            }
          }
        } else if (charger && !oneShot(p.power)) {
          // Lao Thủ & Rối Sư (base): holding fire charges & throws; quick tap (< tap) slashes instead!
          if (held) this.holdTime[i] = (this.holdTime[i] || 0) + dt;
          if (held && p.ammo <= 0 && !(p.reload > 0)) this.startReload(p, i);
          else if (held && this.canThrow(p) && !(p.cooldown > 0)) p.charge = Math.min(charger.time, (p.charge || 0) + dt);
          else if (!held && (this.holdTime[i] > 0 || p.charge > 0)) {
            const charge = p.charge, hold = this.holdTime[i] || 0;
            p.charge = 0;
            this.holdTime[i] = 0;
            if (hold > 0 && hold < charger.tap) this.slash(p, i);
            else if (charge > 0 && this.canThrow(p)) this.shoot(p, i, charge);
          }
        } else if (p.tankId === 'chakram' && !oneShot(p.power)) {
          // Chiến Binh Vòng Đao: holding fire keeps throwing while a chakram is in hand.
          if (held) this.tossRing(p, i);
        } else if (held) this.shoot(p, i);
      });
      s.missiles = s.missiles.filter(m => this.advanceMissile(m, dt, controls[m.owner]));
      s.bullets = s.bullets.filter(b => this.advanceShot(b, dt));
      s.rings = (s.rings || []).filter(r => this.advanceRing(r, dt));
      this.hideInBushes(before, dt);
      if (isTest) return;  // training yard: no rounds
      if (lobby) { this.keepInYard(); return; }  // waiting yard: nobody falls, no round end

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
            this.learnRound();
          } else {
            const mobIdx = s.players.findIndex(p => p.team === 'mob');
            if (mobIdx >= 0) { s.players[mobIdx].score++; s.winner = mobIdx; }
            s.phase = mobIdx >= 0 && s.players[mobIdx].score >= s.target ? 'end' : 'round';
            this.learnRound();
          }
          s.time = s.phase === 'end' ? 0 : 2.6;
        }
        return;
      }

      if (this.squad) {
        // Đấu Đội: first team to the goal, or the team ahead when time is up; a tie plays on
        // (overtime: the next point wins), then it is a draw.
        const {A, B} = s.teamScore, lead = A > B ? 'A' : B > A ? 'B' : '';
        const timeUp = !this.unlimited && s.time <= 1e-8;
        if (timeUp && !lead && !s.overtime) {
          s.overtime = true;
          s.time = SQUAD.overtime;
        } else if (timeUp || (lead && (Math.max(A, B) >= this.goal || s.overtime))) {
          const winners = s.players.filter(p => p.team === lead);
          winners.forEach(p => p.score++);
          s.winner = winners.length ? s.players.indexOf(winners[0]) : -1;
          s.phase = !winners.length || winners[0].score >= s.target ? 'end' : 'round';
          this.learnRound();
          s.time = s.phase === 'end' ? 0 : 3;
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
        this.learnRound();
        s.time = s.phase === 'end' ? 0 : 2.4;
      }
    }

    // Waiting yard cells for `count` heroes: the apron and runway first, shuffled.
    yardSpawns(count) {
      const y = this.state.yard, t = this.state.terrain || '';
      const x0 = Math.round(y.x / TILE), y0 = Math.round(y.y / TILE), x1 = x0 + Math.round(y.w / TILE) - 1, y1 = y0 + Math.round(y.h / TILE) - 1;
      const open = [], rest = [];
      for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
        const i = cx + cy * this.cols;
        ('tr'.includes(t[i]) ? open : t[i] === 'w' ? [] : rest).push(i);
      }
      const cells = [...open.sort(() => Math.random() - 0.5), ...rest.sort(() => Math.random() - 0.5)];
      if (!cells.length) cells.push(x0 + y0 * this.cols);
      return Array.from({length: count}, (_, k) => cells[k % cells.length]);
    }

    // Waiting yard: bots due come in; when the wait is over everyone boards.
    lobbyStep() {
      const s = this.state;
      while (this.arrivals.length && this.arrivals[0].at <= this.clock) {
        const {i} = this.arrivals.shift();
        this.arrive(s.players[i], i);
      }
      // Every place taken by a person: no need to wait out the clock.
      if (s.time > 3 && s.players.every(p => !p.bot)) s.time = 3;
      if (s.time <= 1e-8) this.board();
    }

    arrive(p, i) {
      if (!p.away) return;
      p.away = false;
      p.alive = true;
      this.emit('join', p, i);
    }

    // The wait is over: the last bots come aboard, the match clock starts and the plane takes off.
    board() {
      const s = this.state;
      this.lobbyDone = true;
      this.arrivals = [];
      s.players.forEach((p, i) => this.arrive(p, i));
      s.phase = 'play';
      s.time = this.roundTime;
      if (this.drop) this.startDrop();
    }

    // Nobody leaves the waiting yard (a leap's landing mark included).
    keepInYard() {
      const y = this.state.yard;
      if (!y) return;
      const inX = v => clamp(v, y.x + RADIUS + 2, y.x + y.w - RADIUS - 2), inY = v => clamp(v, y.y + RADIUS + 2, y.y + y.h - RADIUS - 2);
      for (const p of this.state.players) {
        if (!p.alive) continue;
        p.x = inX(p.x); p.y = inY(p.y);
        if (Number.isFinite(p.leapX)) { p.leapX = inX(p.leapX); p.leapY = inY(p.leapY); }
      }
    }

    // An online player who joins during the wait takes bot `i`'s place. Host only, lobby only.
    seat(i, {name, tankId, color} = {}) {
      const s = this.state, p = s.players[i];
      if (!p || !p.bot || s.phase !== 'lobby') return false;
      this.switchHero(i, CHARACTERS[tankId] ? tankId : p.tankId);
      Object.assign(p, {
        name: typeof name === 'string' && name ? name : p.name, bot: false, power: '',
        color: Number.isInteger(color) && color >= 0 && color < 4 ? color : p.color
      });
      this.untrained[i] = false;
      if (this.brains[i]) this.brains[i].noise = null;
      this.arrivals = this.arrivals.filter(a => a.i !== i);
      this.arrive(p, i);
      return true;
    }

    // The plane's straight line across the map through a point near the middle, from a random side.
    startDrop() {
      const s = this.state, W = this.worldW, H = this.worldH;
      const a = Math.random() * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a);
      const cx = W / 2 + (Math.random() - 0.5) * W * 0.3, cy = H / 2 + (Math.random() - 0.5) * H * 0.3;
      let t0 = -Infinity, t1 = Infinity;
      for (const [o, d, max] of [[cx, dx, W], [cy, dy, H]]) {
        if (Math.abs(d) < 1e-6) continue;
        const ta = -o / d, tb = (max - o) / d;
        t0 = Math.max(t0, Math.min(ta, tb));
        t1 = Math.min(t1, Math.max(ta, tb));
      }
      const len = t1 - t0 + 2 * PLANE.margin;
      const x0 = cx + dx * (t0 - PLANE.margin), y0 = cy + dy * (t0 - PLANE.margin);
      const plane = s.plane = {x: x0, y: y0, a, x0, y0, x1: x0 + dx * len, y1: y0 + dy * len, t: 0,
        dur: len / PLANE.speed, open: PLANE.margin / PLANE.speed, close: (len - PLANE.margin - PLANE.edge * TILE) / PLANE.speed};
      s.players.forEach((p, i) => {
        if (!p.alive) return;
        Object.assign(p, {air: 'plane', x: clamp(x0, RADIUS + 4, W - RADIUS - 4), y: clamp(y0, RADIUS + 4, H - RADIUS - 4), skillTime: 0, charge: 0, recover: 0});
        delete p.leapX; delete p.leapY; delete p.alt;
        if (p.bot && this.brains[i]) this.brains[i].drop = pickLanding(this, plane);
      });
      if (s.zone) s.zone.wait += plane.close + CHUTE.time;
      this.emit('takeoff', plane, -1);
    }

    advancePlane(dt) {
      const s = this.state, plane = s.plane;
      plane.t += dt;
      const k = Math.min(1, plane.t / plane.dur);
      plane.x = plane.x0 + (plane.x1 - plane.x0) * k;
      plane.y = plane.y0 + (plane.y1 - plane.y0) * k;
      let aboard = 0;
      s.players.forEach((p, i) => {
        if (p.air !== 'plane') return;
        if (!p.alive) { p.air = ''; return; }
        // The plane starts and ends off the map; its passengers stay on it (seen at the nearest edge).
        p.x = clamp(plane.x, RADIUS + 4, this.worldW - RADIUS - 4);
        p.y = clamp(plane.y, RADIUS + 4, this.worldH - RADIUS - 4);
        if (plane.t >= plane.close) this.jump(p, i);
        else aboard++;
      });
      plane.aboard = aboard;
      if (plane.t >= plane.dur) s.plane = null;
    }

    // In the plane: wait for a press (once the door is open). In the air: steer, come down.
    skyStep(p, i, input, dt, press) {
      if (p.air === 'plane') {
        const plane = this.state.plane;
        if (!plane) this.jump(p, i);
        else if (press && plane.t >= plane.open) this.jump(p, i);
        return;
      }
      Engine.glide(p, input, dt, this.worldW, this.worldH);
      if (!p.alt) this.land(p, i);
    }

    // One step of a jumper's flight (also run by a guest for its own hero). p.alt goes from 1 at the
    // plane's door to 0 on the ground.
    static glide(p, input, dt, worldW, worldH) {
      const [ix, iy] = moveVector(input);
      const left0 = p.alt * CHUTE.time;  // seconds to touchdown; the canopy is flared over the last of them
      const top = CHUTE.time - left0 < CHUTE.fall ? CHUTE.dive : CHUTE.glide * Math.min(1, 0.25 + left0 / CHUTE.flare * 0.75);
      const k = 1 - Math.exp(-dt / CHUTE.ease);
      p.vx = (p.vx || 0) + (ix * top - (p.vx || 0)) * k;
      p.vy = (p.vy || 0) + (iy * top - (p.vy || 0)) * k;
      const x = p.x + p.vx * dt, y = p.y + p.vy * dt;
      p.x = clamp(x, RADIUS + 4, worldW - RADIUS - 4);
      p.y = clamp(y, RADIUS + 4, worldH - RADIUS - 4);
      if (p.x !== x) p.vx = 0;
      if (p.y !== y) p.vy = 0;
      if (Math.hypot(p.vx, p.vy) > 30) p.body = Math.atan2(p.vy, p.vx);
      if (Number.isFinite(input.a)) p.a = heading(input.a);
      const left = left0 - dt;
      p.alt = left > 1e-6 ? left / CHUTE.time : 0;
    }

    jump(p, i) {
      const plane = this.state.plane;
      if (plane) { p.x = plane.x; p.y = plane.y; }
      p.x = clamp(p.x, RADIUS + 4, this.worldW - RADIUS - 4);
      p.y = clamp(p.y, RADIUS + 4, this.worldH - RADIUS - 4);
      p.air = 'chute';
      p.alt = 1;
      p.vx = plane ? Math.cos(plane.a) * PLANE.speed * CHUTE.carry : 0;
      p.vy = plane ? Math.sin(plane.a) * PLANE.speed * CHUTE.carry : 0;
      if (plane) p.body = plane.a;
      this.emit('jump', p, i);
    }

    land(p, i) {
      p.air = '';
      delete p.alt; delete p.vx; delete p.vy;
      separateFromWalls(p, this.state.walls);
      p.recover = CHUTE.recover;
      this.emit('land', p, i);
    }

    // Bushes: standing in one hides you, until you attack or use a skill (a cooldown that went
    // up this tick) or a fight touches you; then you are seen for BUSH.reveal seconds.
    hideInBushes(before, dt) {
      const s = this.state;
      s.players.forEach((p, i) => {
        if ((p.cooldown || 0) > before[i][0] + 1e-6 || (p.skillCd || 0) > before[i][1] + 1e-6) p.reveal = BUSH.reveal;
        if (p.reveal > 0) p.reveal = Math.max(0, p.reveal - dt);
        if (p.alive && !p.air && !(p.reveal > 0) && this.groundAt(p) === 'b') p.hidden = true;
        else delete p.hidden;
      });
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
  Engine.MODE_TUNE = MODE_TUNE;
  Engine.TERRAIN = TERRAIN;
  Engine.BUSH = BUSH;
  Engine.WATER = WATER;
  Engine.PORTAL = PORTAL;
  Engine.LOBBY = LOBBY;
  Engine.PLANE = PLANE;
  Engine.CHUTE = CHUTE;
  Engine.QUICK_LAYOUTS = QUICK_LAYOUTS.map(l => l.name);
  // Map builders, for tests and previews: each returns {walls, links, terrain, landmarks, name, spots}.
  Engine.maps = {TEAM_LAYOUTS, quickMap, mirrorMaze, teamMap, arenaMap, dungeonMap, royaleMap, ARENA_KINDS};
  Engine.SKILLS = SKILLS;
  Engine.DRONE = DRONE;
  Engine.MELEE = MELEE;
  Engine.DASH = DASH;
  Engine.BACKSTAB = BACKSTAB;
  Engine.PUPPET = PUPPET;
  Engine.CLEAVE = CLEAVE;
  Engine.GUARD = GUARD;
  Engine.ROLL = ROLL;
  Engine.LEAP = LEAP;
  Engine.RING = RING;
  Engine.ORBIT = ORBIT;
  Engine.ITEMS = {duration: DURATION, instant: INSTANT, rapidGun: RAPID_GUN};
  Engine.HEART_GRACE = HEART_GRACE;
  Engine.TACTICS = TACTICS;
  Engine.LEARN = LEARN;
  Engine.TACTIC_KEYS = TACTIC_KEYS;
  Engine.learnerId = learnerId;
  // Bot memory: save it (JSON) after rounds, load it back next time. A memory saved from another
  // TRAINED_VERSION is ignored (the shipped training changed). resetBotMemory() forgets it all.
  Engine.botMemory = () => ({version: TRAINED_VERSION, memory: MEMORY});
  Engine.loadBotMemory = saved => {
    if (!saved || saved.version !== TRAINED_VERSION || typeof saved.memory !== 'object' || !saved.memory) return false;
    MEMORY = {};
    for (const hero in saved.memory) {
      const keys = TACTIC_KEYS[hero];
      if (!keys) continue;
      for (const key in saved.memory[hero]) {
        const e = saved.memory[hero][key];
        if (!/^[a-z-]+\/[tmfg]$/.test(key) || !e || !Number.isFinite(e.n) || !Number.isFinite(e.base)) continue;
        const x = {};
        for (const k of keys) if (Number.isFinite(e.x?.[k])) x[k] = clamp(e.x[k], 0, 1);
        (MEMORY[hero] ||= {})[key] = {n: Math.max(0, e.n), base: clamp(e.base, 0, 1), x};
      }
    }
    return true;
  };
  Engine.resetBotMemory = resetMemory;
  // Rounds learned so far, over every hero and matchup.
  Engine.botExperience = () => Object.values(MEMORY).reduce((t, m) => t + Object.values(m).reduce((u, e) => u + e.n, 0), 0);
  if (typeof window !== 'undefined') window.Engine = Engine;
  if (typeof global !== 'undefined') global.Engine = Engine;
})();
