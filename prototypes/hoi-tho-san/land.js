// Hội Thợ Săn (bản chơi thử): one open land for a hunt. No locked rooms: glades joined by wide
// trails, a lake, thickets, a camp by the gate. Returns the same shape as Dungeon.map().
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

  // cells: distance to a set of points
  function make(id) {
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
    camp.k = 'start'; lair.k = 'lair'; camp.rx = 6.2; camp.ry = 4.4; lair.rx = 9; lair.ry = 6.2;
    const rest = shuffle(glades.filter(q => !q.k)), lake = rest.filter(q => q.gx > 0 && q.gx < 4)[0]; lake.k = 'lake'; lake.rx = 9; lake.ry = 6.4;
    // Two or three glades are gone: solid hills to walk round.
    const gone = rest.filter(q => q !== lake).slice(0, 2 + rand(2));
    const open = glades.filter(q => !gone.includes(q));
    // Trails between neighbours: a tree over all of them, then loops, so there is always another way.
    const near = [];
    for (const a of open) for (const b of open) if (glades.indexOf(a) < glades.indexOf(b)) { const d = Math.hypot((a.x - b.x) * 0.8, a.y - b.y); if (d < 34) near.push([a, b, d + roll(0, 6)]); }
    near.sort((p, q) => p[2] - q[2]);
    const root = new Map(open.map(q => [q, q])), find = q => root.get(q) === q ? q : find(root.get(q)), trails = [], extra = [];
    for (const [a, b] of near) { if (find(a) !== find(b)) { root.set(find(a), find(b)); trails.push([a, b]); } else extra.push([a, b]); }
    trails.push(...extra.slice(0, 7));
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
    for (const [a, b] of trails) {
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
      if (at(x, y) !== '.' || Math.hypot(x - camp.x, y - camp.y) < 5) continue;
      for (let j = 0; j < 3 + rand(5); j++) { const bx = x + rand(4) - 2, by = y + rand(3) - 1; if (at(bx, by) === '.') set(bx, by, 'b'); }
      k++;
    }
    // Rocks to fight round (they stop shots), in the glades but not on the trail or the middle.
    const blocks = [], props = [], taken = new Set(), hold = (x, y, r) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) taken.add(cell(x + a, y + b)); };
    for (const q of open) hold(q.x, q.y, 1);
    for (const q of open) {
      const want = q.k === 'start' ? 0 : q.k === 'lair' ? 4 : 2 + rand(3);
      for (let k = 0, tries = 0; k < want && tries < 60; tries++) {
        const x = Math.round(q.x + roll(-q.rx * 0.8, q.rx * 0.8)), y = Math.round(q.y + roll(-q.ry * 0.8, q.ry * 0.8)), w = 1 + rand(2), h = 1;
        let ok = true;
        for (let b = -1; b <= h; b++) for (let a = -1; a <= w; a++) if ('vwxr'.includes(at(x + a, y + b)) || taken.has(cell(x + a, y + b))) ok = false;
        if (!ok) continue;
        blocks.push({x, y, w, h}); hold(x, y, 1); if (w > 1) hold(x + 1, y, 1); k++;
      }
      // Barrels left by other hunters, crates in the camp.
      for (let k = 0, tries = 0; k < (q.k === 'start' ? 3 : q.k === 'lair' ? 3 : rand(3)) && tries < 60; tries++) {
        const x = Math.round(q.x + roll(-q.rx * 0.7, q.rx * 0.7)), y = Math.round(q.y + roll(-q.ry * 0.7, q.ry * 0.7));
        if (!'.rso'.includes(at(x, y)) || taken.has(cell(x, y))) continue;
        const kind = q.k === 'start' ? 'crate' : 'barrel', size = kind === 'crate' ? 44 : 36;
        props.push({x: (x + 0.5) * T - size / 2, y: (y + 0.5) * T - size / 2, w: size, h: size, k: kind, room: open.indexOf(q)}); hold(x, y, 1); k++;
      }
    }
    // What to do in each glade.
    const jobs = shuffle(open.filter(q => !q.k)), names = shuffle([...look.places]);
    jobs.forEach((q, k) => { q.job = ['o', 'ruong', 'bay', 'o', 'dau', 'bay', 'cu', 'dau'][k] || ''; });
    open.forEach(q => { q.name = q.k === 'start' ? 'Trại Thợ Săn' : q.k === 'lair' ? 'Tổ Của Nó' : q.k === 'lake' ? look.lake : names.pop(); kit.mark(g, q.name, q.x, q.y, 6); });

    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const own = at(x, y) === 'v';
      if (x && own !== (at(x - 1, y) === 'v')) kit.wallLeft(g, x, y);
      if (y && own !== (at(x, y - 1) === 'v')) kit.wallTop(g, x, y);
    }
    const walls = kit.wallsFromGrid(COLS, ROWS, g.h, g.v), h = g.h.slice(), v = g.v.slice();
    const fence = (x, y) => { h[y * COLS + x] = h[(y + 1) * COLS + x] = 1; v[y * (COLS + 1) + x] = v[y * (COLS + 1) + x + 1] = 1; };
    for (const b of blocks) { walls.push({x: b.x * T + 5, y: b.y * T + 5, w: b.w * T - 10, h: b.h * T - 10, k: 'b'}); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) fence(b.x + x, b.y + y); }
    for (const p of props) fence(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h / 2) / T));
    const base = walls.length;
    for (const p of props) walls.push({x: p.x, y: p.y, w: p.w, h: p.h, k: 'p'});
    kit.indexWalls(walls, COLS * T, ROWS * T);
    const heroCells = [];
    for (const [dx, dy] of [[0, 0], [-1, 1], [1, 1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]]) heroCells.push(cell(camp.x + dx, camp.y + dy));
    const rooms = open.map(q => ({x0: Math.round(q.x - q.rx), y0: Math.round(q.y - q.ry), x1: Math.round(q.x + q.rx), y1: Math.round(q.y + q.ry), k: q.k || 'glade', from: -1, depth: 0, doors: [], d: -1, x: q.x, y: q.y, job: q.job || '', name: q.name}));
    return {walls, links: kit.buildLinks(COLS, ROWS, h, v), terrain: g.t.join(''), theme: look.theme, portals: [], landmarks: g.marks.slice(0, 48).map(({name, x, y, r}) => ({name, x, y, r})),
      name: look.name, spots: {hero: heroCells},
      plan: {floor: 1, boss: 'vua', ev: 'suoi', base, spikes: [], doors: [], land: id, trails: trails.map(([a, b]) => [open.indexOf(a), open.indexOf(b)]), props: props.map(p => ({...p})), rooms}};
  }
  globalThis.Land = {LANDS, make, COLS, ROWS};
})();
