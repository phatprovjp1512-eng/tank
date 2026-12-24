// Hội Thợ Săn: one open land for a hunt. Glades joined by wide trails, a lake, thickets,
// a camp by the gate, and at the far end the place the quarry lives in: a yard with rock all round
// it and one way in, which shuts while they fight (hunt.js: lock). Returns the same shape as Dungeon.map().
(() => {
  'use strict';
  const T = 64, COLS = 96, ROWS = 48;
  const rand = n => Math.floor(Math.random() * n), roll = (lo, hi) => lo + Math.random() * (hi - lo), pick = l => l[rand(l.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const shuffle = l => { for (let i = l.length - 1; i > 0; i--) { const j = rand(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };

  const LANDS = {
    rung: {name: 'Rừng Rêu', theme: 'rung', floor: 1, trail: 'r', shore: 's', bush: 0.055, water: 2, sky: 'xanh',
      mobs: ['nhot', 'huc', 'doi', 'nam', 'nhen'], packs: [['nhot', 'nhot', 'nhotcon', 'nhotcon'], ['huc', 'huc'], ['doi', 'doi', 'doi', 'doi'], ['nam', 'nam', 'nhot'], ['nhen', 'nhen'], ['huc', 'nhot', 'nhot']], nest: 'doi',
      places: ['Bãi Cỏ Lau', 'Gốc Đa Già', 'Khe Sương', 'Đồi Hoa', 'Rừng Nấm', 'Suối Cạn', 'Vực Dơi', 'Đồng Cỏ', 'Hốc Đá', 'Bãi Đá Rêu'], lake: 'Hồ Sen'},
    dam: {name: 'Đầm Pha Lê', theme: 'dam', floor: 1, trail: 'r', shore: 's', bush: 0.05, water: 5, sky: 'suong',
      mobs: ['nam', 'nhen', 'giap', 'no', 'nhot'], packs: [['nam', 'nam', 'nam'], ['nhen', 'nhen'], ['giap', 'nam'], ['no', 'no', 'no', 'no'], ['nhot', 'nhot', 'nhotcon'], ['giap', 'nhen']], nest: 'no',
      places: ['Bãi Lầy', 'Gò Nấm', 'Hang Nước', 'Đầm Sậy', 'Bến Cũ', 'Cồn Cát', 'Rạch Nhện', 'Gò Đá', 'Vũng Sâu', 'Bãi Bồi'], lake: 'Hồ Pha Lê'},
    samac: {name: 'Đồng Cát Cháy', theme: 'samac', floor: 1, trail: 'r', shore: 's', bush: 0.035, water: 1, sky: 'nang',
      mobs: ['hung', 'uop', 'cung', 'giao', 'tuong'], packs: [['hung', 'hung', 'hung', 'hung', 'hung'], ['uop', 'uop'], ['cung', 'cung', 'cung'], ['giao', 'uop'], ['tuong'], ['giao', 'cung', 'cung']], nest: 'hung',
      places: ['Đụn Cát Lớn', 'Đền Vùi', 'Bãi Xương', 'Khe Gió', 'Tượng Gãy', 'Giếng Cạn', 'Mộ Hoang', 'Đá Chồng', 'Lối Cũ', 'Đồng Muối'], lake: 'Ốc Đảo'}
  };

  // The arena of a hunt, in cells: as big as the boss rooms of the dungeon, where these fights were made.
  const LAIR = {w: 21, h: 13, wall: 2, mouth: 4};
  const DENS = {vua: 'Vũng Nhớt Lớn', lo: 'Lò Không Tắt', cua: 'Bãi Đá Rỗng', nhenchua: 'Vòm Tơ', tuongquan: 'Sân Đền', nghe: 'Sân Cổng Đổ'};

  function make(id, boss = 'vua') {
    for (let n = 0; n < 60; n++) { const m = tryMake(id, boss); if (m) return m; }
    throw Error('no land for ' + id);
  }
  // null: this throw of the dice left a glade cut off.
  function tryMake(id, boss) {
    const look = LANDS[id], kit = Engine.kit, g = kit.grid(COLS, ROWS, 'v');
    const cell = (x, y) => x + y * COLS, inside = (x, y) => x >= 1 && y >= 1 && x < COLS - 1 && y < ROWS - 1;
    const at = (x, y) => x < 0 || y < 0 || x >= COLS || y >= ROWS ? 'v' : g.t[cell(x, y)];
    const set = (x, y, ch) => { if (inside(x, y)) g.t[cell(x, y)] = ch; };
    // Glades on a loose 5 x 3 board; one corner is the camp, the far one the lair.
    const glades = [];
    for (let gy = 0; gy < 3; gy++) for (let gx = 0; gx < 5; gx++) {
      glades.push({gx, gy, x: Math.round(9.6 + gx * 19.2 + roll(-3, 3)), y: Math.round(8 + gy * 16 + roll(-1.6, 1.6)), rx: roll(6.6, 8.6), ry: roll(4.6, 6)});
    }
    const camp = pick(glades.filter(q => q.gx === 0 || q.gx === 4)), far = q => Math.hypot(q.x - camp.x, q.y - camp.y);
    const byFar = glades.filter(q => q !== camp).sort((a, b) => far(b) - far(a)), lair = pick(byFar.slice(0, 2));
    camp.k = 'start'; lair.k = 'lair'; camp.rx = 6.2; camp.ry = 4.4; lair.rx = (LAIR.w - 1) / 2; lair.ry = (LAIR.h - 1) / 2;
    const W = lair.rx + LAIR.wall, H = lair.ry + LAIR.wall;   // from its middle to the far side of the rock round it
    lair.x = clamp(lair.x, W + 1, COLS - 2 - W); lair.y = clamp(lair.y, H + 1, ROWS - 2 - H);
    for (const q of glades) if (q !== lair && q.gy === lair.gy && Math.abs(q.gx - lair.gx) === 1) { q.rx = Math.min(q.rx, 6.8); q.x = lair.x + Math.sign(q.x - lair.x) * Math.max(Math.abs(q.x - lair.x), W + 6); }
    const rest = shuffle(glades.filter(q => !q.k)), lake = rest.filter(q => q.gx > 0 && q.gx < 4)[0]; lake.k = 'lake'; lake.rx = 9; lake.ry = 6.4;
    // Two or three glades are gone: solid hills to walk round.
    const gone = rest.filter(q => q !== lake).slice(0, 2 + rand(2));
    const open = glades.filter(q => !gone.includes(q));
    // Trails between neighbours: a tree over all of them, then loops, so there is always another way.
    const near = [];
    for (const a of open) for (const b of open) if (a !== lair && b !== lair && glades.indexOf(a) < glades.indexOf(b)) { const d = Math.hypot((a.x - b.x) * 0.8, a.y - b.y); if (d < 34) near.push([a, b, d + roll(0, 6)]); }
    near.sort((p, q) => p[2] - q[2]);
    const root = new Map(open.filter(q => q !== lair).map(q => [q, q])), find = q => root.get(q) === q ? q : find(root.get(q)), trails = [], extra = [];
    for (const [a, b] of near) { if (find(a) !== find(b)) { root.set(find(a), find(b)); trails.push([a, b]); } else extra.push([a, b]); }
    trails.push(...extra.slice(0, 7));
    // One way to the lair, from the glade next to it: where the mouth is, the door in it, the ground in front of it.
    const next = open.filter(q => q !== lair).sort((a, b) => Math.hypot((a.x - lair.x) * 0.8, a.y - lair.y) - Math.hypot((b.x - lair.x) * 0.8, b.y - lair.y))[0];
    const side = Math.abs(next.x - lair.x) / W > Math.abs(next.y - lair.y) / H, dir = Math.sign(side ? next.x - lair.x : next.y - lair.y), half = LAIR.mouth / 2;
    const slide = side ? clamp(Math.round((next.y - lair.y) * 0.25), -1, 1) : clamp(Math.round((next.x - lair.x) * 0.25), -4, 4);
    const mouth = side ? {x: lair.x + dir * (lair.rx + 1), y: lair.y + slide, w: 1, h: LAIR.mouth} : {x: lair.x + slide, y: lair.y + dir * (lair.ry + 1), w: LAIR.mouth, h: 1};   // cells x..x+w, the wide side centred on it
    const out = side ? {x: lair.x + dir * (W + 2), y: mouth.y} : {x: mouth.x, y: lair.y + dir * (H + 2)};
    // Paint: ragged glades, winding trails.
    const phase = Array.from({length: 6}, () => Math.random() * 6.3);
    const blob = (cx, cy, rx, ry, ch, rag = 0.16, over = null) => {
      for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
        const a = Math.atan2((y - cy) / ry, (x - cx) / rx), k = 1 + rag * Math.sin(a * 3 + phase[0] + cx) + rag * 0.7 * Math.sin(a * 5 + phase[1] + cy);
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= k * k && (!over || over.includes(at(x, y)))) set(x, y, ch);
      }
    };
    for (const q of open) blob(q.x, q.y, q.rx, q.ry, '.');
    const path = [];
    for (const [a, b] of [...trails, [next, out]]) {
      const n = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y)), bend = roll(-3.4, 3.4), line = [];
      for (let k = 0; k <= n; k++) {
        const u = k / n, s = Math.sin(u * Math.PI) * bend, px = a.x + (b.x - a.x) * u, py = a.y + (b.y - a.y) * u, l = Math.hypot(b.x - a.x, b.y - a.y);
        const x = Math.round(px - (b.y - a.y) / l * s), y = Math.round(py + (b.x - a.x) / l * s);
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) < 4 && at(x + dx, y + dy) === 'v') set(x + dx, y + dy, '.');
        line.push([x, y]);
      }
      path.push(line);
    }
    // Smooth: no single cells of rock sticking out, no one-cell holes.
    for (let pass = 0; pass < 3; pass++) for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) {
      const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => at(x + a, y + b) !== 'v').length;
      if (at(x, y) === 'v' && n >= 3) set(x, y, '.'); else if (at(x, y) !== 'v' && n <= 1) set(x, y, 'v');
    }
    // The lair: rock round it, the yard, the way in, the furniture its boss needs.
    const box = (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, ch); };
    const mx = side ? mouth.x : mouth.x - half, my = side ? mouth.y - half : mouth.y;   // the first cell of the door
    blob(out.x, out.y, side ? 2.6 : 4, side ? 3.4 : 2.4, '.', 0);
    box(lair.x - W, lair.y - H, lair.x + W, lair.y + H, 'v'); box(lair.x - lair.rx, lair.y - lair.ry, lair.x + lair.rx, lair.y + lair.ry, '.');
    box(mx, my, mx + mouth.w - 1, my + mouth.h - 1, '.'); box(mx + (side ? dir : 0), my + (side ? 0 : dir), mx + (side ? dir : 0) + mouth.w - 1, my + (side ? 0 : dir) + mouth.h - 1, '.');
    path.push(Array.from({length: Math.round(Math.hypot(out.x - lair.x, out.y - lair.y)) - 3}, (_, k) => side ? [out.x - dir * k, out.y] : [out.x, out.y - dir * k]));
    const home = (x, y, more = 0) => Math.abs(x - lair.x) <= lair.rx + more && Math.abs(y - lair.y) <= lair.ry + more, set0 = globalThis.DungeonBosses.LAYOUT[boss](LAIR.w, LAIR.h), lx = lair.x - lair.rx, ly = lair.y - lair.ry;
    const clearWay = (x, y) => Math.abs(x - mouth.x + (side ? 0 : 0.5)) < (side ? 4 : half + 1) && Math.abs(y - mouth.y + (side ? 0.5 : 0)) < (side ? half + 1 : 4);   // nothing stands just inside the door
    for (const [x, y] of set0.pool || []) set(lx + x, ly + y, 'w');
    // Is every glade still joined to the camp, and the lair only by its mouth?
    const seen = new Set([cell(camp.x, camp.y)]);
    for (const c of seen) for (const d of [1, -1, COLS, -COLS]) if (g.t[c + d] !== 'v' && !(side ? (c + d) % COLS === mx && Math.floor((c + d) / COLS) >= my && Math.floor((c + d) / COLS) < my + mouth.h : Math.floor((c + d) / COLS) === my && (c + d) % COLS >= mx && (c + d) % COLS < mx + mouth.w)) seen.add(c + d);
    if (open.some(q => q !== lair && !seen.has(cell(q.x, q.y))) || !seen.has(cell(out.x, out.y)) || seen.has(cell(lair.x, lair.y))) return null;
    // Water: the lake, and ponds where there is room.
    blob(lake.x, lake.y, lake.rx * 0.52, lake.ry * 0.46, 'w', 0.12, '.');
    for (let k = 1; k < look.water; k++) { const q = pick(open.filter(o => !o.k)); blob(q.x + roll(-3, 3), q.y + roll(-2, 2), roll(1.4, 2.4), roll(1, 1.7), 'w', 0.1, '.'); }
    // The trail you can see on the ground: a line of trodden earth, planks where it crosses water.
    for (const line of path) for (const [x, y] of line) { if (at(x, y) === '.') set(x, y, look.trail); }
    for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if (at(x, y) === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(x + a, y + b) === 'w')) set(x, y, look.shore);
    // Thickets to creep through: they hide you, so they lie beside the trails and the lake.
    const seeds = COLS * ROWS * look.bush / 4;
    for (let k = 0, tries = 0; k < seeds && tries < 4000; tries++) {
      const x = 1 + rand(COLS - 2), y = 1 + rand(ROWS - 2);
      if (at(x, y) !== '.' || Math.hypot(x - camp.x, y - camp.y) < 5 || home(x, y, 2)) continue;
      for (let j = 0; j < 3 + rand(5); j++) { const bx = x + rand(4) - 2, by = y + rand(3) - 1; if (at(bx, by) === '.') set(bx, by, 'b'); }
      k++;
    }
    // Two in the lair, by the walls beside the way in: to creep nearer to it while it sleeps.
    for (const s of [1, -1]) for (let k = 0; k < 4; k++) { const x = side ? mouth.x - dir * (2 + k % 2) : mouth.x + s * (half + 2 + k % 2), y = side ? mouth.y + s * (half + 1 + (k >> 1)) : mouth.y - dir * (1 + (k >> 1)); if (home(x, y) && at(x, y) === '.') set(x, y, 'b'); }
    // Rocks to fight round (they stop shots), in the glades but not on the trail or the middle.
    const blocks = [], props = [], taken = new Set(), hold = (x, y, r) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) taken.add(cell(x + a, y + b)); };
    for (const q of open) hold(q.x, q.y, 1);
    for (const [x, y, w = 1, h = 1] of set0.block || []) {
      const cells = []; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) cells.push([lx + x + a, ly + y + b]);
      if (cells.some(([a, b]) => 'wv'.includes(at(a, b)) || taken.has(cell(a, b)) || clearWay(a, b))) continue;
      blocks.push({x: lx + x, y: ly + y, w, h}); for (const [a, b] of cells) taken.add(cell(a, b));
    }
    for (const [kind, size] of [['crate', 44], ['barrel', 36]]) for (const [a, b] of set0[kind] || []) {
      const x = lx + a, y = ly + b;
      if ('wv'.includes(at(x, y)) || taken.has(cell(x, y)) || clearWay(x, y)) continue;
      props.push({x: (x + 0.5) * T - size / 2, y: (y + 0.5) * T - size / 2, w: size, h: size, k: kind, room: open.indexOf(lair)}); taken.add(cell(x, y));
    }
    for (const q of open) {
      if (q === lair) continue;
      const want = q.k === 'start' ? 0 : 2 + rand(3);
      for (let k = 0, tries = 0; k < want && tries < 60; tries++) {
        const x = Math.round(q.x + roll(-q.rx * 0.8, q.rx * 0.8)), y = Math.round(q.y + roll(-q.ry * 0.8, q.ry * 0.8)), w = 1 + rand(2), h = 1;
        let ok = true;
        for (let b = -1; b <= h; b++) for (let a = -1; a <= w; a++) if ('vwxr'.includes(at(x + a, y + b)) || taken.has(cell(x + a, y + b)) || home(x + a, y + b, 5)) ok = false;
        if (!ok) continue;
        blocks.push({x, y, w, h}); hold(x, y, 1); if (w > 1) hold(x + 1, y, 1); k++;
      }
      // Barrels left by other hunters, crates in the camp.
      for (let k = 0, tries = 0; k < (q.k === 'start' ? 3 : rand(3)) && tries < 60; tries++) {
        const x = Math.round(q.x + roll(-q.rx * 0.7, q.rx * 0.7)), y = Math.round(q.y + roll(-q.ry * 0.7, q.ry * 0.7));
        if (!'.rso'.includes(at(x, y)) || taken.has(cell(x, y)) || home(x, y, 5)) continue;
        const kind = q.k === 'start' ? 'crate' : 'barrel', size = kind === 'crate' ? 44 : 36;
        props.push({x: (x + 0.5) * T - size / 2, y: (y + 0.5) * T - size / 2, w: size, h: size, k: kind, room: open.indexOf(q)}); hold(x, y, 1); k++;
      }
    }
    // What to do in each glade.
    const jobs = shuffle(open.filter(q => !q.k)), names = shuffle([...look.places]);
    jobs.forEach((q, k) => { q.job = ['o', 'ruong', 'bay', 'o', 'dau', 'bay', 'cu', 'dau'][k] || ''; });
    open.forEach(q => { q.name = q.k === 'start' ? 'Trại Thợ Săn' : q.k === 'lair' ? DENS[boss] : q.k === 'lake' ? look.lake : names.pop(); kit.mark(g, q.name, q.x, q.y, 6); });

    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const own = at(x, y) === 'v';
      if (x && own !== (at(x - 1, y) === 'v')) kit.wallLeft(g, x, y);
      if (y && own !== (at(x, y - 1) === 'v')) kit.wallTop(g, x, y);
    }
    const walls = kit.wallsFromGrid(COLS, ROWS, g.h, g.v), h = g.h.slice(), v = g.v.slice();
    const fence = (x, y) => { h[y * COLS + x] = h[(y + 1) * COLS + x] = 1; v[y * (COLS + 1) + x] = v[y * (COLS + 1) + x + 1] = 1; };
    for (const b of blocks) { walls.push({x: b.x * T + 5, y: b.y * T + 5, w: b.w * T - 10, h: b.h * T - 10, k: 'b'}); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) fence(b.x + x, b.y + y); }
    for (const p of props) fence(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h / 2) / T));
    const base = walls.length, doors = [{x: mx * T, y: my * T, w: mouth.w * T, h: mouth.h * T, a: 0, b: 0, look: boss}];
    for (const d of doors) walls.push({x: d.x, y: d.y, w: d.w, h: d.h, k: 'd'});
    for (const p of props) walls.push({x: p.x, y: p.y, w: p.w, h: p.h, k: 'p'});
    kit.indexWalls(walls, COLS * T, ROWS * T);
    const heroCells = [];
    for (const [dx, dy] of [[0, 0], [-1, 1], [1, 1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]]) heroCells.push(cell(camp.x + dx, camp.y + dy));
    const rooms = open.map(q => ({x0: Math.round(q.x - q.rx), y0: Math.round(q.y - q.ry), x1: Math.round(q.x + q.rx), y1: Math.round(q.y + q.ry), k: q.k || 'glade', from: -1, depth: 0, doors: [], d: -1, x: q.x, y: q.y, job: q.job || '', name: q.name}));
    return {walls, links: kit.buildLinks(COLS, ROWS, h, v), terrain: g.t.join(''), theme: look.theme, portals: [], landmarks: g.marks.slice(0, 48).map(({name, x, y, r}) => ({name, x, y, r})),
      name: look.name, spots: {hero: heroCells},
      plan: {floor: 1, boss: 'vua', ev: 'suoi', base, spikes: [], doors, land: id, ring: {doors: [0], at: {x: (lair.x + 0.5) * T, y: (lair.y + 0.5) * T}, out: {x: (out.x + (side ? 0.5 : 0)) * T, y: (out.y + (side ? 0 : 0.5)) * T}, name: DENS[boss], look: boss}, trails: trails.map(([a, b]) => [open.indexOf(a), open.indexOf(b)]), props: props.map(p => ({...p})), rooms}};
  }
  globalThis.Land = {LANDS, DENS, make, COLS, ROWS};
})();
