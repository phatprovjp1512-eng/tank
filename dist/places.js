// Hội Thợ Săn: the lands of the story trips (trek.js). Each is drawn on the same board
// as a hunt (land.js) but laid out by hand, because the story happens at places. Same shape as
// Dungeon.map(), plus plan.at: named points in px the script uses.
(() => {
  'use strict';
  const {COLS, ROWS} = Land, T = 64;
  const rand = n => Math.floor(Math.random() * n), roll = (lo, hi) => lo + Math.random() * (hi - lo), pick = l => l[rand(l.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  class Board {
    constructor(solid = 'v') {
      this.kit = Engine.kit; this.g = this.kit.grid(COLS, ROWS, solid); this.solid = solid;
      this.rooms = []; this.blocks = []; this.props = []; this.doors = []; this.points = {}; this.phase = Math.random() * 6.3; this.blocked = new Set([solid]); this.keep = new Set();
    }
    at(x, y) { return x < 0 || y < 0 || x >= COLS || y >= ROWS ? this.solid : this.g.t[x + y * COLS]; }
    set(x, y, ch) { if (x >= 1 && y >= 1 && x < COLS - 1 && y < ROWS - 1) this.g.t[x + y * COLS] = ch; }
    rect(x0, y0, x1, y1, ch = '.') { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, ch); }
    blob(cx, cy, rx, ry, ch = '.', rag = 0.14, over = null) {
      for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
        const a = Math.atan2((y - cy) / ry, (x - cx) / rx), k = 1 + rag * Math.sin(a * 3 + this.phase + cx) + rag * 0.7 * Math.sin(a * 5 + cy);
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= k * k && (!over || over.includes(this.at(x, y)))) this.set(x, y, ch);
      }
    }
    // A way through points, `wide` cells to each side; `path`: the letter of the trodden middle.
    road(points, wide = 2, path = 'r', ch = '.') {
      const line = [];
      for (let k = 0; k + 1 < points.length; k++) {
        const [ax, ay] = points[k], [bx, by] = points[k + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 1.4);
        for (let q = 0; q <= n; q++) line.push([Math.round(ax + (bx - ax) * q / n), Math.round(ay + (by - ay) * q / n)]);
      }
      for (const [x, y] of line) for (let dy = -wide; dy <= wide; dy++) for (let dx = -wide; dx <= wide; dx++) if (Math.abs(dx) + Math.abs(dy) < wide * 1.7 + 0.6 && this.at(x + dx, y + dy) === this.solid) this.set(x + dx, y + dy, ch);
      if (path) for (const [x, y] of line) for (const [dx, dy] of path === 'r' ? [[0, 0], [0, 1]] : [[0, 0]]) if (this.at(x + dx, y + dy) === ch) this.set(x + dx, y + dy, path);
      return line;
    }
    smooth(n = 2) {
      for (let pass = 0; pass < n; pass++) for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) {
        const c = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => this.at(x + a, y + b) !== this.solid).length;
        if (this.at(x, y) === this.solid && c >= 3) this.set(x, y, '.'); else if (this.at(x, y) !== this.solid && c <= 1) this.set(x, y, this.solid);
      }
    }
    shore(ch, by = 'w') { for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if (this.at(x, y) === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => this.at(x + a, y + b) === by)) this.set(x, y, ch); }
    hold(x, y, r = 1) { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) this.keep.add(x + a + (y + b) * COLS); }
    held(x, y) { return this.keep.has(x + y * COLS); }
    bushes(count) {
      for (let k = 0, tries = 0; k < count && tries < 3000; tries++) {
        const x = 1 + rand(COLS - 2), y = 1 + rand(ROWS - 2);
        if (this.at(x, y) !== '.' || this.held(x, y)) continue;
        for (let j = 0; j < 3 + rand(5); j++) { const bx = x + rand(4) - 2, by = y + rand(3) - 1; if (this.at(bx, by) === '.' && !this.held(bx, by)) this.set(bx, by, 'b'); }
        k++;
      }
    }
    // Something you walk round. look: 'b' a rock drawn by scenery.js, 'h' drawn by trek-art.js.
    block(x, y, w = 1, h = 1, look = 'b', pad = 5) { this.blocks.push({x, y, w, h, look, pad}); this.hold(x, y, 1); if (w > 1) this.hold(x + w - 1, y, 1); }
    // Something whose foot on the ground is known in px ({x, y, w, h} on the board): a stool, a lamp post, a trunk under a wide crown.
    // cells: the squares it is counted to ([x, y, w, h]), or none for what is smaller than one.
    stand(rect, cells = [0, 0, 0, 0]) { const [x, y, w, h] = cells; this.blocks.push({x, y, w, h, look: 'h', pad: 0, rect}); }
    rocks(count, over = '.') {
      for (let k = 0, tries = 0; k < count && tries < 2000; tries++) {
        const x = 2 + rand(COLS - 4), y = 2 + rand(ROWS - 4), w = 1 + rand(2); let ok = true;
        for (let b = -1; b <= 1; b++) for (let a = -1; a <= w; a++) if (!over.includes(this.at(x + a, y + b)) || this.held(x + a, y + b)) ok = false;
        if (ok) { this.block(x, y, w, 1); k++; }
      }
    }
    prop(kind, x, y) { const size = kind === 'crate' ? 44 : 36; this.props.push({x: (x + 0.5) * T - size / 2, y: (y + 0.5) * T - size / 2, w: size, h: size, k: kind, room: 0}); this.hold(x, y, 0); }
    // A wall that can be taken away: cells x..x+w, y..y+h.
    door(x, y, w, h) { this.doors.push({x: x * T, y: y * T, w: w * T, h: h * T, a: 0, b: 0}); return this.doors.length - 1; }
    // The one place of a story where a boss is fought: cells x0..x1, y0..y1, rock two cells thick all round, and
    // one way in (or several) that can be shut. gates: {side: l r u d, at: its first cell, n: how many}. After the roads
    // and the smoothing, before the bushes. Returns the numbers of the doors.
    yard(x0, y0, x1, y1, gates, {cut = 2, ground = '.', look = ''} = {}) {
      for (let y = y0 - 2; y <= y1 + 2; y++) for (let x = x0 - 2; x <= x1 + 2; x++) {
        const inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && Math.min(x - x0, x1 - x) + Math.min(y - y0, y1 - y) >= cut;
        if (!inn) this.set(x, y, this.solid); else if (this.at(x, y) === this.solid) this.set(x, y, ground);
      }
      return gates.map(({side, at, n = 4}) => {
        const flat = side === 'u' || side === 'd', x = side === 'l' ? x0 - 1 : side === 'r' ? x1 + 1 : at, y = side === 'u' ? y0 - 1 : side === 'd' ? y1 + 1 : at, ox = side === 'l' ? -1 : side === 'r' ? 1 : 0, oy = side === 'u' ? -1 : side === 'd' ? 1 : 0;
        for (let k = 0; k < n; k++) for (let o = 0; o < 2; o++) this.set(x + (flat ? k : ox * o), y + (flat ? oy * o : k), 'r');
        for (let k = -1; k <= n; k++) for (let o = 1; o < 4; o++) this.hold(x + (flat ? k : -ox * o), y + (flat ? -oy * o : k), 0);   // nothing grows just inside
        return this.gateOf(flat ? [x, y, n, 1] : [x, y, 1, n], look);
      });
    }
    gateOf([x, y, w, h], look) { const k = this.door(x, y, w, h); this.doors[k].look = look; return k; }
    room(name, k, x, y, rx, ry, job = '') { this.rooms.push({x0: Math.round(x - rx), y0: Math.round(y - ry), x1: Math.round(x + rx), y1: Math.round(y + ry), k, from: -1, depth: 0, doors: [], d: -1, x, y, job, name}); this.hold(Math.round(x), Math.round(y), 1); return this; }
    point(name, x, y) { this.points[name] = {x: (x + 0.5) * T, y: (y + 0.5) * T}; this.hold(Math.round(x), Math.round(y), 1); return this; }
    // view: the part of the board the small map shows, in cells.
    finish({name, theme, land, view, dry = ''}) {
      const {kit, g} = this, own = (x, y) => this.blocked.has(this.at(x, y));
      // Pockets a rock or a bend has cut off: closed, or a monster lands in one and nobody can reach it.
      const taken = new Set(), seen = new Set(), named = new Set(Object.values(this.points).map(p => Math.floor(p.x / T) + Math.floor(p.y / T) * COLS));
      for (const q of this.blocks) for (let b = 0; b < q.h; b++) for (let a = 0; a < q.w; a++) taken.add(q.x + a + (q.y + b) * COLS);
      const free = i => !this.blocked.has(g.t[i]) && !dry.includes(g.t[i]) && !taken.has(i);
      for (let i = 0; i < COLS * ROWS; i++) if (free(i) && !seen.has(i)) {
        const part = [i]; seen.add(i);
        for (const c of part) for (const s of [1, -1, COLS, -COLS]) if (free(c + s) && !seen.has(c + s)) { seen.add(c + s); part.push(c + s); }
        if (part.length < 40 && !part.some(c => named.has(c))) for (const c of part) g.t[c] = this.solid;
      }
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        if (x && own(x, y) !== own(x - 1, y)) kit.wallLeft(g, x, y);
        if (y && own(x, y) !== own(x, y - 1)) kit.wallTop(g, x, y);
      }
      const walls = kit.wallsFromGrid(COLS, ROWS, g.h, g.v), h = g.h.slice(), v = g.v.slice();
      const fence = (x, y) => { h[y * COLS + x] = h[(y + 1) * COLS + x] = 1; v[y * (COLS + 1) + x] = v[y * (COLS + 1) + x + 1] = 1; };
      for (const b of this.blocks) { walls.push(b.rect ? {x: b.rect.x, y: b.rect.y, w: b.rect.w, h: b.rect.h, k: b.look} : {x: b.x * T + b.pad, y: b.y * T + b.pad, w: b.w * T - b.pad * 2, h: b.h * T - b.pad * 2, k: b.look}); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) fence(b.x + x, b.y + y); }
      for (const p of this.props) fence(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h / 2) / T));
      const base = walls.length;
      for (const d of this.doors) walls.push({x: d.x, y: d.y, w: d.w, h: d.h, k: 'd'});
      for (const p of this.props) walls.push({x: p.x, y: p.y, w: p.w, h: p.h, k: 'p'});
      kit.indexWalls(walls, COLS * T, ROWS * T);
      // Eight places to arrive at, for a party of any size: the cells round the middle of the first room, and
      // for one that is a table or a rock the next free cell somebody can walk to from there.
      const start = this.rooms.find(r => r.k === 'start'), mid = Math.round(start.x) + Math.round(start.y) * COLS, near = [mid], hero = [], shut = new Set(this.props.map(p => Math.floor((p.x + p.w / 2) / T) + Math.floor((p.y + p.h / 2) / T) * COLS)), open = i => free(i) && !shut.has(i);
      for (const c of near) { if (near.length > 90) break; for (const s of [1, -1, COLS, -COLS]) if (!near.includes(c + s) && (open(c + s) || !open(c) && near.length < 9)) near.push(c + s); }
      const reach = near.filter(open);
      for (const [dx, dy] of [[0, 0], [-1, 1], [1, 1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]]) { const c = mid + dx + dy * COLS; if (reach.includes(c)) hero.push(c); }
      for (const c of reach) if (hero.length < 8 && !hero.includes(c)) hero.push(c);
      this.rooms.forEach(r => { if (r.name) kit.mark(g, r.name, r.x, r.y, 6); });
      return {walls, links: kit.buildLinks(COLS, ROWS, h, v), terrain: g.t.join(''), theme, portals: [], landmarks: g.marks.slice(0, 48).map(({name, x, y, r}) => ({name, x, y, r})), name, spots: {hero},
        plan: {floor: 1, boss: 'vua', ev: 'suoi', base, spikes: [], doors: this.doors, land, trails: [], props: this.props.map(p => ({...p})), rooms: this.rooms, at: this.points, view, name, dry}};
    }
  }

  const MAKE = {
    // ---- Xứ Nhớt: a walk from left to right, a syrup river across it, bouncing mushrooms.
    nhot() {
      const b = new Board();
      b.blob(9, 24, 6.4, 5, '.'); b.blob(24, 17, 8.4, 6.4, '.'); b.blob(25, 34, 7.4, 5.2, '.'); b.blob(46, 24, 8.6, 9.4, '.'); b.blob(66, 16, 7.6, 5.6, '.'); b.blob(66, 34, 7, 5, '.'); b.blob(71.5, 24.5, 2.6, 4, '.');
      b.road([[9, 24], [16, 21], [24, 17]]); b.road([[9, 24], [16, 29], [25, 34]]); b.road([[24, 17], [31, 21], [37, 24], [46, 24]]); b.road([[25, 34], [34, 31], [40, 27], [46, 24]]);
      b.road([[46, 24], [55, 19], [66, 16]]); b.road([[46, 24], [55, 30], [66, 34]]); b.road([[66, 16], [71, 20], [72, 24]]); b.road([[66, 34], [71, 29], [72, 25]]);
      b.smooth(3);
      const cung = b.yard(76, 18, 93, 31, [{side: 'l', at: 23}], {look: 'nhot'});   // the palace: one gate
      // The river: two cells of syrup too deep to wade. Pads throw you over it.
      for (let y = 1; y < ROWS - 1; y++) { const x = 57 + Math.round(Math.sin(y * 0.42) * 1.3); for (let k = 0; k < 3; k++) if (b.at(x + k, y) !== 'v') b.set(x + k, y, 'v'); if (b.at(x - 1, y) !== 'v') b.set(x - 1, y, 's'); if (b.at(x + 3, y) !== 'v') b.set(x + 3, y, 's'); }
      for (const [x, y, rx, ry] of [[27, 19, 2.4, 1.6], [22, 36, 2.6, 1.4], [44, 29, 3, 1.8], [68, 18, 2.2, 1.4], [82, 29, 3, 1.4]]) b.blob(x, y, rx, ry, 'w', 0.1, '.');
      b.shore('s');
      b.room('Bến Hũ Rỗng', 'start', 9, 24, 6, 5).room('Đồi Thạch', 'glade', 24, 17, 8, 6).room('Vườn Hũ', 'glade', 25, 34, 7, 5).room('Thung Lũng Nảy', 'glade', 46, 24, 8, 9).room('Rừng Kẹo Dẻo', 'glade', 66, 16, 7, 5).room('Kho Mứt', 'glade', 66, 34, 7, 5).room('Cung Vua Nhớt', 'lair', 84, 24, 9, 8);
      b.point('hu0', 21, 14).point('hu1', 28, 36).point('hu2', 69, 36).point('hu3', 70, 13).point('gia', 47, 18).point('ngai', 87, 22).point('cua', 71.5, 24.5).point('trong', 79, 24.4).point('giuacung', 85, 25);
      // pads: from, to
      b.point('pa0', 53, 20).point('pa1', 63, 17).point('pb0', 53, 29).point('pb1', 63, 33);
      b.hold(84, 24, 5); b.bushes(16); b.rocks(12);
      for (const [x, y] of [[80, 20], [88, 20], [80, 28], [88, 28]]) b.prop('barrel', x, y);
      const m = b.finish({name: 'Xứ Nhớt', theme: 'nhot', land: 'nhot', view: [2, 6, 94, 42]});
      m.plan.ring = {doors: cung, at: b.points.giuacung, out: b.points.cua, name: 'Cung Vua Nhớt', look: 'nhot'};
      return m;
    },
    // ---- Vịnh Hải Âu at night: a liner, and beside it the cells the pirate ship will lie on.
    bien() {
      const b = new Board('w');
      const hull = (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const cut = Math.max(0, Math.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + 3.4), in0 = x - x0 >= cut * 0.8, in1 = x1 - x >= cut * 1.8; if (in0 && in1) b.set(x, y, ch); } };
      hull(22, 25, 68, 38, 'f');      // the liner
      hull(30, 7, 59, 18, 'x');       // the pirates: no bigger than a fight needs, for once the planks are in nobody leaves it
      for (const [x0, x1] of [[33, 34], [51, 52]]) b.rect(x0, 19, x1, 24, 'x');   // where the planks will fall
      b.blocks = []; b.keep = new Set();
      // cabins and masts
      b.block(29, 30, 4, 4, 'h', 4); b.block(56, 30, 3, 4, 'h', 4); b.block(44, 32, 1, 1, 'h', 14); b.block(44, 12, 1, 1, 'h', 14); b.block(31, 11, 3, 3, 'h', 4);
      const planks = [b.door(33, 19, 2, 6), b.door(51, 19, 2, 6)];
      b.room('Boong Tàu Hải Âu', 'start', 25, 32, 3, 5).room('Sàn Nhảy', 'glade', 44, 34, 9, 4).room('Mũi Tàu', 'glade', 63, 32, 5, 5).room('Tàu Cá Nóc', 'lair', 45, 12, 12, 6);
      b.point('bacu', 38, 36).point('cauam', 50, 29).point('nhac', 44, 36).point('pho', 26, 29).point('phao0', 40, 26).point('phao1', 58, 27).point('van0', 33.5, 25.4).point('van1', 51.5, 25.4).point('noc', 54, 12).point('cotco', 38, 12).point('giua', 44, 30).point('giuacuop', 46, 14).point('vevan', 36, 27).point('sang0', 33.5, 17).point('sang1', 51.5, 17).point('do0', 36, 28).point('do1', 48, 27).point('do2', 62, 30).point('do3', 38, 35).point('do4', 53, 36).point('gio', 40, 37).point('kem', 50, 33);
      for (const [x, y] of [[36, 9], [40, 16], [54, 9], [50, 15]]) b.prop('barrel', x, y);
      for (const [x, y] of [[35, 37], [36, 37], [63, 35], [48, 9], [41, 9], [42, 9]]) b.prop('crate', x, y);
      const m = b.finish({name: 'Vịnh Hải Âu', theme: 'bien', land: 'bien', view: [16, 3, 74, 43], dry: 'w'});
      m.plan.planks = planks; m.plan.ships = [{k: 'khach', x0: 22, y0: 25, x1: 68, y1: 38}, {k: 'cuop', x0: 30, y0: 7, x1: 59, y1: 18}];
      for (const k of planks) m.plan.doors[k].bare = true;   // the planks are the picture
      m.plan.ring = {doors: planks, at: b.points.giuacuop, out: b.points.vevan, name: 'Tàu Cá Nóc', look: 'van', told: true};
      return m;
    },
    // ---- The road to Bến Đá: one way, a fork in the middle.
    duong() {
      const b = new Board(), main = [[7, 26], [14, 24], [20, 21], [27, 22], [33, 25]], wood = [[33, 25], [38, 18], [45, 12], [53, 11], [60, 15], [65, 22]], river = [[33, 25], [38, 32], [45, 37], [54, 38], [61, 34], [65, 22]], last = [[65, 22], [69, 22], [72, 23], [87, 23]];
      b.blob(7, 26, 5, 4.6); b.blob(21, 21, 5.6, 5); b.blob(33, 25, 5.4, 4.6); b.blob(49, 11, 7, 5); b.blob(50, 38, 8, 4.6); b.blob(65, 22, 6, 5.6);
      const roads = [b.road(main, 3, 'r'), b.road(wood, 3, 'r'), b.road(river, 3, 'r'), b.road(last, 3, 'r')];
      b.smooth(3);
      const ben = b.yard(76, 16, 93, 30, [{side: 'l', at: 21, n: 5}], {look: 'xe'});   // the wharf: a yard with a gate, shut at night
      for (let x = 74; x < 88; x++) for (const y of [23, 24]) b.set(x, y, 'r');
      b.blob(47, 41.4, 7, 2.2, 'w', 0.08, '.'); b.blob(57, 40, 3.4, 1.6, 'w', 0.08, '.'); b.shore('s');
      for (const l of roads) for (const [x, y] of l) b.hold(x, y, 1);
      b.room('Trạm Xe Trâu', 'start', 7, 26, 5, 4).room('Dốc Cây Đổ', 'glade', 21, 21, 5, 5).room('Ngã Ba', 'glade', 33, 25, 5, 4).room('Rừng Tối', 'glade', 49, 11, 7, 5).room('Đường Bờ Sông', 'glade', 50, 38, 8, 4).room('Quán Nước Bỏ Hoang', 'glade', 65, 22, 6, 5).room('Bến Đá', 'lair', 87, 23, 6, 6);
      b.point('cay', 22, 21).point('nga', 33, 25).point('hong', 65, 22).point('ben', 85, 23).point('khach', 88, 22).point('xe', 8, 25).point('truocben', 71, 24.6).point('giuaben', 84, 24);
      b.block(89, 18, 3, 2, 'h', 4); b.block(63, 17, 2, 2, 'h', 4); b.block(3, 21, 3, 2, 'h', 4); b.block(79, 18); b.block(79, 28); b.block(90, 27);
      b.hold(65, 22, 3); b.hold(87, 23, 4); b.bushes(20); b.rocks(14);
      const m = b.finish({name: 'Đường Ra Bến Đá', theme: 'rung', land: 'duong', view: [2, 5, 94, 44]});
      const px = l => l.map(([x, y]) => ({x: (x + 0.5) * T, y: (y + 0.5) * T}));
      m.plan.ring = {doors: ben, at: b.points.giuaben, out: b.points.truocben, name: 'Bến Đá', look: 'xe'};
      m.plan.roads = {main: px(main), wood: px(wood), river: px(river), last: px(last)};
      return m;
    },
    // ---- Làng Dưới: a hall in the middle, three gates.
    lang() {
      const b = new Board();
      b.blob(48, 24, 15, 11.5, '.', 0.05);
      b.road([[48, 24], [34, 24], [20, 24], [10, 24]], 3); b.road([[48, 24], [62, 24], [76, 24], [86, 24]], 3); b.road([[48, 24], [48, 14], [48, 4]], 3);
      b.blob(84, 24, 6, 6); b.blob(48, 5, 7, 3.4);
      b.smooth(2);
      const bia = b.yard(3, 17, 21, 30, [{side: 'r', at: 22}], {cut: 3, look: 'lang'});   // the clearing outside the west gate: the road into the village is its only way out
      b.blob(41, 33, 3.4, 1.8, 'w', 0.08, '.'); b.shore('s');
      b.room('Sân Đình', 'start', 48, 28, 6, 4).room('Cổng Tây', 'glade', 33, 24, 4, 4).room('Cổng Đông', 'glade', 63, 24, 4, 4).room('Cổng Bắc', 'glade', 48, 12, 4, 3).room('Rìa Rừng Tây', 'glade', 13, 24, 5, 5).room('Rìa Rừng Đông', 'glade', 83, 24, 5, 5).room('Dốc Bắc', 'glade', 48, 5, 5, 3);
      b.block(46, 21, 4, 3, 'h', 6);   // the hall
      for (const [x, y] of [[39, 18], [55, 17], [58, 30], [37, 29]]) b.block(x, y, 3, 2, 'h', 6);
      b.point('dinh', 47.5, 24.4).point('tay', 33, 24).point('dong', 63, 24).point('bac', 47.5, 13).point('ra0', 13, 24).point('ra1', 83, 24).point('ra2', 48, 5).point('go0', 42, 21).point('go1', 54, 21).point('go2', 53, 31).point('go3', 43, 30).point('go4', 59, 27).point('go5', 37, 20).point('truong', 50, 26).point('beti', 45, 27)
        .point('bay0', 18, 24).point('bay1', 67, 24).point('bay2', 47.5, 9).point('giuabia', 12, 24).point('ngoaicong', 26, 24);
      for (const [x, y] of [[7, 20], [15, 19], [7, 28], [15, 28]]) b.block(x, y);
      b.hold(48, 24, 6); for (const x of [20, 26, 70, 76]) b.hold(x, 24, 2);
      b.bushes(16); b.rocks(10);
      const m = b.finish({name: 'Làng Dưới', theme: 'dam', land: 'lang', view: [1, 1, 92, 40]});
      m.plan.ring = {doors: bia, at: b.points.giuabia, out: b.points.ngoaicong, name: 'Rìa Rừng Tây', look: 'lang'};
      return m;
    },
    // ---- Phủ Bá Hộ: walls, halls and lamps.
    phu() {
      const b = new Board();
      b.rect(14, 34, 40, 40, '.'); b.rect(44, 34, 54, 40, '.'); b.rect(41, 36, 43, 38, 't'); b.rect(57, 34, 78, 44, '.'); b.rect(55, 35, 56, 38, 't');   // back garden, side court, front yard behind its gate
      b.rect(14, 20, 26, 31, 't'); b.rect(29, 20, 50, 31, 't'); b.rect(53, 20, 78, 31, 't');    // west hall, great hall, east hall
      b.rect(14, 8, 34, 17, 'f'); b.rect(37, 8, 56, 17, 'f'); b.rect(59, 8, 78, 17, 'f');      // kitchen, study, treasury
      for (const [x0, y0, x1, y1] of [[18, 32, 20, 33], [37, 32, 39, 33], [66, 32, 68, 33], [27, 24, 28, 26], [51, 24, 52, 26], [19, 18, 21, 19], [44, 18, 46, 19], [69, 18, 71, 19]]) b.rect(x0, y0, x1, y1, 't');
      b.rect(32, 22, 47, 29, 'c'); b.rect(41, 10, 52, 15, 'c');
      // things to stand behind: pillars, screens, tables, shelves
      for (const [x, y, w = 1, h = 1] of [[33, 23], [33, 28], [40, 25, 2, 2], [46, 23], [46, 28], [17, 24], [23, 24], [17, 28], [23, 28], [57, 23], [62, 23], [67, 23], [72, 23], [57, 28], [62, 28], [67, 28], [72, 28], [18, 11, 3], [26, 11, 3], [18, 15, 3], [26, 15, 3], [39, 11, 1, 3], [54, 12, 1, 3], [46, 12, 2], [62, 11, 2], [72, 11, 2], [62, 15, 2], [72, 15, 2]]) b.block(x, y, w, h, 'h', 6);
      for (const [x, y] of [[17, 36], [18, 36], [24, 39], [25, 39], [26, 39], [32, 35], [33, 35], [37, 39], [38, 39], [48, 35], [49, 35], [59, 43], [60, 43], [58, 34], [59, 34], [75, 43], [76, 43], [30, 30], [49, 21], [15, 21], [25, 30], [54, 30], [77, 21], [43, 9], [60, 9], [33, 16]]) b.set(x, y, 'b');
      const doors = [b.door(44, 18, 3, 2), b.door(69, 18, 3, 2)], san = [b.gateOf([56, 35, 1, 4], 'phu'), b.gateOf([66, 33, 3, 1], 'phu')];
      b.room('Cửa Sau', 'start', 16, 38, 2, 2).room('Vườn Sau', 'glade', 30, 37, 10, 3).room('Sân Bên', 'glade', 49, 37, 5, 3).room('Sân Trước', 'lair', 67, 39, 10, 5).room('Nhà Lính', 'glade', 20, 26, 6, 6).room('Đại Sảnh', 'glade', 39, 26, 10, 6).room('Nhà Khách', 'glade', 65, 26, 12, 6).room('Bếp Phủ', 'glade', 24, 13, 10, 5).room('Phòng Sách', 'glade', 46, 13, 9, 5).room('Kho Vàng', 'glade', 68, 13, 9, 5);
      b.point('so', 47, 14).point('khoa', 20, 22).point('vang', 68, 13).point('lo', 67, 39).point('ra', 77, 39).point('truocsan', 52, 36.5).point('cua0', 45, 20.6).point('cua1', 70, 20.6).point('doi', 60, 26).point('bep', 23, 13);
      const m = b.finish({name: 'Phủ Bá Hộ', theme: 'phu', land: 'phu', view: [11, 5, 81, 46]});
      m.plan.ring = {doors: san, at: b.points.lo, out: b.points.truocsan, name: 'Sân Trước', look: 'phu'};
      m.plan.locks = doors;
      const go = (...l) => l.map(([x, y]) => ({x: (x + 0.5) * T, y: (y + 0.5) * T}));
      m.plan.beats = [go([22, 36], [36, 36], [36, 38], [22, 38]), go([46, 37], [53, 35], [53, 39], [46, 39]), go([75, 36], [62, 36], [62, 42], [75, 42]), go([15, 22], [25, 22], [25, 29], [15, 29]), go([31, 22], [48, 22], [48, 30], [31, 30]), go([48, 26], [43, 28], [36, 28], [36, 24], [43, 23]),
        go([54, 26], [77, 26]), go([76, 21], [55, 21], [55, 30], [76, 30]), go([16, 13], [32, 13]), go([31, 9], [16, 9], [16, 16], [31, 16]), go([40, 9], [53, 9], [53, 16], [40, 16]), go([61, 9], [76, 9], [76, 16], [61, 16])];
      return m;
    },
    // ---- The other side: a grey path, then the hall of the guild the wrong way round.
    guong() {
      const b = new Board();
      b.blob(10, 25, 6, 5); b.road([[10, 25], [18, 28], [26, 23], [33, 25], [39, 25]], 2, 'r'); b.blob(26, 24, 5.6, 4.6);
      b.smooth(2);
      b.rect(40, 18, 60, 31, 'f'); b.rect(39, 24, 40, 26, 'f'); b.rect(61, 23, 66, 26, 'f'); b.blob(78, 24, 10.5, 9.4, '.', 0.05); b.rect(66, 10, 67, 38, 'v'); b.rect(66, 23, 70, 26, '.');
      b.room('Lối Mòn Ngược', 'start', 10, 25, 5, 4).room('Bãi Bóng', 'glade', 26, 24, 5, 4).room('Hội Bên Kia', 'glade', 50, 25, 10, 6).room('Mặt Gương', 'lair', 78, 24, 10, 9);
      b.block(48, 24, 2, 1, 'h', 8);   // the cold fire
      b.point('man', 54, 20).point('guong', 80, 18).point('san', 78, 24).point('sanh', 50, 27).point('bai', 26, 24).point('cong', 62, 24.4).point('truocguong', 63.4, 24.4);
      const d = b.door(61, 23, 1, 4), mat = [b.gateOf([67, 23, 1, 4], 'guong')];
      for (const [x, y] of [[41, 19], [59, 19], [41, 30], [59, 30], [44, 19]]) b.prop('crate', x, y);
      b.hold(78, 24, 6); b.bushes(8); b.rocks(5);
      const m = b.finish({name: 'Bên Kia Gương', theme: 'guong', land: 'guong', view: [3, 11, 91, 38]});
      m.plan.locks = [d]; m.plan.ring = {doors: mat, at: b.points.san, out: b.points.truocguong, name: 'Mặt Gương', look: 'guong'};
      return m;
    },
    // ---- Hồ Sen: a path round a lake, six places an old turtle likes to sit.
    ho() {
      const b = new Board(), ring = [[14, 24], [18, 15], [25, 11], [37, 9], [48, 9], [60, 9], [71, 12], [78, 18], [79, 27], [73, 34], [62, 37], [49, 38], [35, 37], [22, 32], [14, 24]];
      b.blob(47, 24, 33, 17, '.', 0.06); b.blob(12, 24, 7, 6); b.blob(82, 26, 7, 7.4, '.', 0.05); b.road(ring, 3, 'r');
      b.smooth(3);
      b.blob(47, 23.5, 24, 10.6, 'w', 0.07, '.');
      for (let y = 29; y < ROWS - 2; y++) { const x = 60 + Math.round(Math.sin(y * 0.5) * 1.2); for (let k = 0; k < 3; k++) if (b.at(x + k, y) !== 'v') b.set(x + k, y, 'w'); }   // the creek that leaves it
      b.shore('s');
      b.rect(58, 36, 64, 38, 'x');   // the bridge
      b.room('Bến Nước', 'start', 13, 25, 4, 4).room('Bãi Thuyền', 'glade', 25, 12, 5, 4).room('Miếu Nhỏ', 'glade', 48, 9, 6, 3).room('Gốc Đa', 'glade', 72, 13, 5, 4).room('Ruộng Bắp', 'glade', 80, 27, 4, 5).room('Cầu Gỗ', 'glade', 61, 37, 5, 3).room('Giếng Cũ', 'glade', 34, 36, 5, 4);
      b.point('rua', 16, 23).point('thuyen', 24, 10).point('mieu', 48, 7).point('cayda', 73, 11).point('bunhin', 82, 26).point('cau', 61, 37).point('gieng', 34, 35).point('nha', 9, 20);
      b.block(23, 9, 3, 1, 'h', 6); b.block(47, 6, 2, 1, 'h', 4); b.block(72, 10, 2, 1, 'h', 6); b.block(82, 25, 1, 1, 'h', 14); b.block(33, 34, 2, 1, 'h', 6); b.block(7, 18, 3, 2, 'h', 6); b.block(18, 21, 1, 1, 'h', 12);
      b.hold(61, 37, 4); b.bushes(20); b.rocks(12);
      return b.finish({name: 'Hồ Sen', theme: 'ho', land: 'ho', view: [4, 3, 92, 45]});
    },
    // ---- Mũi Gió: one road along the cliffs, the sea under it, the light at the end.
    mui() {
      const b = new Board(), way = [[8, 12], [18, 11], [28, 13], [33, 20], [28, 28], [32, 36], [43, 37], [51, 32], [52, 22], [58, 13], [69, 11], [76, 17], [74, 27], [79, 35], [87, 34]];
      b.blob(8, 12, 6, 5); b.blob(30, 15, 6, 4.6); b.blob(30, 34, 6.4, 5); b.blob(50, 33, 6, 5); b.blob(58, 14, 6, 4.6); b.blob(74, 18, 5.6, 5); b.blob(86, 34, 7.4, 6.6);
      const line = b.road(way, 3, 'r'); b.smooth(3);
      for (const [x, y] of line) b.hold(x, y, 1);
      for (const [x, y, rx, ry] of [[18, 16, 8, 2.2], [39, 23, 4.4, 6], [63, 21, 4.6, 5], [34, 41, 6, 2], [52, 38, 4, 2], [88, 40, 6, 2.4], [91, 30, 2.4, 4], [36, 26, 2, 3], [79, 23, 2, 3]]) b.blob(x, y, rx, ry, 'w', 0.1, '.v');
      b.shore('s');
      b.room('Bến Chợ', 'start', 8, 12, 5, 4).room('Bãi Phơi Lưới', 'glade', 30, 14, 5, 4).room('Dốc Gió', 'glade', 29, 33, 6, 5).room('Xóm Chài', 'glade', 50, 33, 6, 4).room('Eo Hải Âu', 'glade', 58, 14, 5, 4).room('Bãi Sò', 'glade', 75, 18, 5, 4).room('Mũi Gió', 'lair', 85, 33, 7, 6);
      b.point('ba', 10, 11).point('bep0', 31, 12).point('bep1', 48, 35).point('bep2', 73, 15).point('den', 87, 31).point('ong', 85, 34).point('san', 84, 35).point('doc', 30, 30).point('eo', 59, 15).point('so', 76, 22).point('luoi0', 27, 10).point('luoi1', 46, 31).point('luoi2', 61, 11);
      b.block(31, 11, 1, 1, 'h', 12); b.block(48, 34, 1, 1, 'h', 12); b.block(73, 14, 1, 1, 'h', 12);   // the braziers
      b.hold(87, 30, 2); b.block(26, 9, 3, 1, 'h', 10); b.block(45, 30, 3, 1, 'h', 10); b.block(60, 10, 3, 1, 'h', 10); b.block(4, 8, 3, 2, 'h', 6); b.block(54, 29, 3, 2, 'h', 6); b.block(43, 40, 3, 1, 'h', 8);
      for (const [x, y] of [[14, 9], [15, 9], [52, 35], [53, 35], [70, 13], [89, 36], [82, 30]]) b.prop('crate', x, y);
      for (const [x, y] of [[33, 32], [56, 16], [77, 16]]) b.prop('barrel', x, y);
      b.bushes(16); b.rocks(10);
      const m = b.finish({name: 'Mũi Gió', theme: 'mui', land: 'mui', view: [1, 3, 95, 44]});
      m.plan.way = way.map(([x, y]) => ({x: (x + 0.5) * T, y: (y + 0.5) * T}));
      return m;
    },
    // ---- Đồng Vàng: ripe rice in squares, paths between them, a pond, one very calm buffalo.
    dong() {
      const b = new Board();
      b.blob(47, 24, 36, 17, '.', 0.05); b.blob(11, 24, 6, 6); b.blob(29, 10, 5, 4, '.', 0); b.blob(78, 32, 5, 4, '.', 0);
      b.road([[11, 24], [24, 24], [38, 23], [52, 25], [68, 23], [80, 24]], 2, 'r'); b.road([[30, 24], [30, 12], [46, 9], [62, 10], [62, 24]], 2, 'r'); b.road([[24, 24], [26, 35], [42, 39], [58, 37], [62, 24]], 2, 'r');
      b.smooth(3);
      for (const [x0, y0, x1, y1] of [[34, 12, 43, 14], [34, 17, 43, 20], [48, 13, 58, 15], [47, 18, 58, 21], [31, 28, 38, 32], [42, 29, 49, 34], [53, 29, 58, 33], [17, 13, 25, 16], [16, 29, 22, 31], [66, 13, 74, 16], [67, 29, 74, 32]]) b.rect(x0, y0, x1, y1, 'b');
      b.blob(76, 36, 6, 3, 'w', 0.12, '.'); b.blob(20, 19.5, 2.6, 1.4, 'w', 0.1, '.'); b.shore('s');
      b.room('Chuồng Vịt', 'start', 11, 25, 4, 4).room('Ruộng Trên', 'glade', 38, 15, 7, 5).room('Ruộng Giữa', 'glade', 52, 17, 7, 5).room('Gò Rơm', 'glade', 70, 19, 6, 5).room('Ao Sen', 'glade', 74, 35, 6, 4).room('Ruộng Dưới', 'glade', 45, 32, 8, 4).room('Bờ Ruộng', 'glade', 21, 34, 5, 4);
      b.point('chuong', 9, 22).point('ti', 13, 24).point('ao', 74, 34).point('trau', 64, 27).point('rom0', 71, 19).point('rom1', 28, 9).point('rom2', 51, 28);
      const nests = [[36, 13], [41, 19], [53, 14], [55, 20], [34, 30], [46, 32], [56, 31], [21, 14], [18, 30], [70, 14], [72, 21], [70, 31], [78, 32], [31, 10]];
      nests.forEach(([x, y], k) => { b.point('vit' + k, x, y); b.hold(x, y, 1); });
      b.block(7, 20, 4, 2, 'h', 6); b.block(63, 26, 2, 1, 'h', 8); b.block(70, 18, 2, 1, 'h', 8); b.block(27, 8, 2, 1, 'h', 8); b.block(50, 27, 2, 1, 'h', 8);
      b.rocks(8); b.bushes(8);
      const m = b.finish({name: 'Đồng Vàng', theme: 'dong', land: 'dong', view: [3, 4, 93, 44]});
      m.plan.nests = nests.length;
      return m;
    }
  };
  const NAMES = {nhot: 'Xứ Nhớt', bien: 'Vịnh Hải Âu', duong: 'Đường Ra Bến Đá', lang: 'Làng Dưới', phu: 'Phủ Bá Hộ', guong: 'Bên Kia Gương', ho: 'Hồ Sen', mui: 'Mũi Gió', dong: 'Đồng Vàng'};
  const make = Land.make;
  for (const id of Object.keys(MAKE)) Land.LANDS[id] = {name: NAMES[id], theme: id, trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true};
  Land.make = (id, boss) => MAKE[id] ? MAKE[id]() : make(id, boss);
  globalThis.Places = {Board, MAKE};
})();
