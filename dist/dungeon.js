// Hầm Ngục: the co-op dungeon run (mode id "explore"). Three floors of big rooms joined by
// corridors. Walk into a fight room and the gates shut; clear the waves and they open. Every
// floor has a guard captain (tinh anh) and ends with a boss. Between fights the party picks
// talents (Tài Lẻ, one of three), opens chests and spends shared coins in a shop. A fallen hero
// is helped up by a friend standing next to them.
//
// The engine owns the heroes and their weapons. This file owns the floor plan, the rooms, the
// monsters and everything they do. Monsters live in the last MOB_SLOTS entries of state.players
// (team "mob", tankId "mob"), so every hero attack hits them with no extra code. Like the
// engine, only the host runs it; what a guest needs to draw is in the state:
//   s.plan   the floor, sent once a round: rooms, doors, props, spikes (see Dungeon.map)
//   s.dg     the run: coins, flags, which doors are shut, which props are gone, boss, intro...
//   s.marks  warnings on the ground: where a blow will land and when
//   s.loot   coins and hearts on the floor;  s.shop  the stalls: the shop's goods and an event's
// Bosses are in bosses.js, talents, meals and levels in talents.js; both are loaded first.
// See .claude/skills/tank-rush-dungeon/SKILL.md before adding a room, a monster or a talent.
(() => {
  'use strict';
  if (!globalThis.DungeonBosses && typeof module !== 'undefined' && typeof require === 'function') { require('./bosses.js'); require('./talents.js'); }
  const Bosses = globalThis.DungeonBosses, Perks = globalThis.DungeonTalents, {TALENTS, MEALS, TIERS} = Perks, {STANCE, STAGES} = Bosses;
  const T = 64, HERO = 17;
  const COLS = 96, ROWS = 48, SLOT_W = 24, SLOT_H = 16, SLOTS_X = 4, SLOTS_Y = 3;
  const MOB_SLOTS = 24, MAX_FOES = 170, PACE = 1.22;   // PACE: heroes walk this much faster than in a duel
  const TAU = Math.PI * 2;
  const rand = n => Math.floor(Math.random() * n);
  const roll = (lo, hi) => lo + Math.random() * (hi - lo);
  const pick = list => list[rand(list.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
  const shuffle = list => { for (let i = list.length - 1; i > 0; i--) { const j = rand(i + 1); [list[i], list[j]] = [list[j], list[i]]; } return list; };

  // ---- Numbers -----------------------------------------------------------------------------------
  // Per floor and per hero in the party. Measured with tests/dungeon-run.cjs (see the skill).
  const SCALE = {
    hp: [1, 1.45, 1.95], damage: [1.2, 1.75, 2.35], price: [1, 1.25, 1.5],
    partyHp: 0.22, partyCount: 0.5, partyBoss: 0.85
  };
  const GROW = [1, 1.35, 1.75];   // damage of talents that do their own, per floor
  const CHIP = {red: 1.2, green: 1.2, hunter: 2, engineer: 1.3, blade: 0.8, puppeteer: 1.5, knight: 1.4, chakram: 1};   // slow weapons chip more off a stone
  const RULES = {
    grace: 0.6,          // seconds of blinking after a hero is hit
    calm: 3,             // seconds without being hurt before armour grows back
    help: 2.4, helpReach: 52, helpHp: 0.4, clearHp: 0.3,   // helping a fallen hero up
    flags: 1,            // comebacks for a whole fallen party at the start of a run
    spawn: 0.95,         // warning before a monster stands up
    heal: 0.12,          // share of max health a cleared room gives back
    buy: 0.8, buyReach: 40, dearer: 1.5, stairs: 1.0,   // what was bought comes back at a higher price
    pay: 0.55,           // share of `gold` a monster drops, split over the bigger waves of a bigger party
    barrel: {radius: 112, mob: 75, hero: 14}, spike: {mob: 34, hero: 14}
  };
  // Spikes: down, then a warning, then up. One clock for the whole floor.
  const SPIKE = {cycle: 2.8, warn: 1.5, up: 1.95};
  const spikePhase = time => { const t = time % SPIKE.cycle; return t < SPIKE.warn ? 0 : t < SPIKE.up ? 1 : 2; };

  // Monster states, for drawing: resting, walking, winding up, striking, stunned, in the air, rising.
  const ACT = {idle: 0, move: 1, wind: 2, strike: 3, stun: 4, air: 5, rise: 6};
  // Shots of monsters: how each looks (render.js) and how big it is.
  const STYLES = ['nhot', 'ten', 'bao', 'to', 'xuong', 'manh', 'bong', 'giao', 'lua'];

  // ---- Floors ------------------------------------------------------------------------------------
  // hall/shop/treasure: terrain letters of those rooms ('.' is the theme's own floor).
  const FLOORS = [
    {name: 'Hầm Đá', theme: 'hamda', hall: 't', pools: 1, rug: 0.4,
      mobs: ['nhot', 'cung', 'huc', 'doi'], nest: 'doi', elite: 'cai', bosses: Bosses.FLOORS[0], old: [],
      rooms: ['Phòng Lính Gác', 'Kho Vũ Khí', 'Thư Viện Cũ', 'Nhà Nguyện', 'Hầm Rượu', 'Xưởng Rèn', 'Trại Giam']},
    {name: 'Hang Nấm', theme: 'hangnam', hall: 't', pools: 3, rug: 0,
      mobs: ['nam', 'nhen', 'no', 'giap'], nest: 'no', elite: 'me', bosses: Bosses.FLOORS[1], old: ['doi', 'huc'],
      rooms: ['Vườn Nấm', 'Ổ Nhện', 'Mỏ Pha Lê', 'Hang Gió', 'Trại Thợ Mỏ', 'Khe Nước', 'Hang Dơi']},
    {name: 'Lăng Mộ Cổ', theme: 'langmo', hall: '.', pools: 0, rug: 0.7,
      mobs: ['uop', 'giao', 'hung', 'tuong'], nest: 'hung', elite: 'truong', bosses: Bosses.FLOORS[2], old: ['cung', 'giap'],
      rooms: ['Điện Thờ', 'Hầm Quan Tài', 'Sảnh Tượng', 'Phòng Bích Họa', 'Kho Đồ Tế', 'Hành Lang Giáo', 'Phòng Bia Đá']}
  ];

  // ---- Shop --------------------------------------------------------------------------------------
  const GOODS = {
    thuoc: {name: 'Nồi Canh', text: 'Cả đội hồi 60% máu', price: 18},
    ao: {name: 'Bộ Giáp Cũ', text: 'Cả đội +20 giáp tối đa', price: 34},
    com: {name: 'Cơm Nắm', text: 'Cả đội +25 máu tối đa', price: 34},
    tai: {name: 'Sách Mẹo', text: 'Mỗi người chọn một Tài Lẻ', price: 48},
    co: {name: 'Cờ Hồi Sinh', text: 'Cả đội gục vẫn đứng dậy một lần', price: 55, once: true},
    hop: {name: 'Hộp Hên Xui', text: 'Mở ra xem: xu, tim hay một Tài Lẻ', price: 20},
    // Stalls of the event rooms: no coins, one touch each (see EVENTS).
    uong: {name: 'Uống Tại Chỗ', text: 'Cả đội đầy máu, đầy giáp', event: 'suoi'},
    mang: {name: 'Múc Mang Theo', text: 'Cả đội +20 máu tối đa', event: 'suoi'},
    tay: {name: 'Bàn Tay Đá', text: 'Bạn mất 20% máu tối đa, được một Tài Lẻ', event: 'mau'},
    cuong: {name: 'Đá Cuồng', text: 'Tầng này quái đánh đau hơn 30%, xu gấp đôi', event: 'the'},
    dong: {name: 'Đá Bầy', text: 'Tầng này quái đông hơn 40%, qua tầng thêm một Tài Lẻ', event: 'the'},
    yen: {name: 'Đá Yên', text: 'Không thề gì: cả đội hồi 30% máu', event: 'the'},
    cui: {name: 'Cũi Sắt', text: 'Phá cũi cứu người. Coi chừng bị mai phục!', event: 'tu'}
  };
  // What an event room holds. One is drawn for each floor; the same one does not come twice.
  const EVENTS = {
    suoi: {name: 'Suối Trong Đá', goods: ['uong', 'mang']},
    mau: {name: 'Bàn Tay Đá', goods: ['tay']},
    the: {name: 'Đá Thề', goods: ['cuong', 'yen', 'dong']},
    tu: {name: 'Phòng Giam', goods: ['cui']},
    ruong: {name: 'Kho Bỏ Hoang', goods: []}
  };
  // Who can sit in the cage: they open a corner of the inn once they are out (see journey.js).
  const FOLK = {
    bep: {name: 'Bác Bếp Mập', gift: 'nấu ngay một nồi: cả đội đầy máu, +20 máu tối đa'},
    tho: {name: 'Cô Thợ Rèn', gift: 'mài lại vũ khí: cả đội được một Tài Lẻ'},
    thu: {name: 'Thằng Bé Chăn Thú', gift: 'dúi cho cả đội túi xu nhặt được'},
    khach: {name: 'Người Lạc Đường', gift: 'chia cho cả đội đồ ăn và xu còn lại'}
  };

  // ---- Rooms -------------------------------------------------------------------------------------
  // Room kinds: start, fight, elite, boss, trial (harder, better pay), chest (treasure), shop, event.
  const ROOM_SIZE = {
    start: [12, 12, 8, 9], fight: [16, 20, 10, 12], elite: [17, 19, 11, 12], boss: [21, 21, 13, 13],
    trial: [16, 19, 10, 12], chest: [10, 11, 8, 8], shop: [11, 12, 8, 8], event: [12, 13, 8, 9]
  };
  const FIGHTS = new Set(['fight', 'elite', 'boss', 'trial']);
  const ROOM_NAMES = {start: 'Lối Xuống', elite: 'Phòng Cai Quản', trial: 'Phòng Thử Thách', chest: 'Kho Báu', shop: 'Hàng Xén'};

  // What stands in a fight room: a function of its size in cells that returns lists of cells.
  // `block` entries are [x, y, w, h]; `crate`, `barrel`, `spike`, `pool` are [x, y]. Everything is
  // mirrored both ways unless noted, so no side of the room is better. Lanes in front of the
  // doors and the middle are cleared afterwards, and a room that got cut in two loses blocks.
  const four = (w, h, list) => list.flatMap(([x, y, a = 1, b = 1]) => [[x, y, a, b], [w - x - a, y, a, b], [x, h - y - b, a, b], [w - x - a, h - y - b, a, b]]);
  const LAYOUTS = [
    {name: 'bốn trụ', make: (w, h) => ({block: four(w, h, [[3, 2, 2, 2]]), crate: four(w, h, [[1, 1], [5, 2]])})},
    {name: 'hàng cột', make: (w, h) => ({block: four(w, h, [[2, 2], [5, 2], ...(w > 17 ? [[8, 2]] : [])]), barrel: four(w, h, [[5, 3]]).slice(0, 2)})},
    {name: 'góc tường', make: (w, h) => ({block: four(w, h, [[3, 2, 3, 1], [3, 3, 1, 1]]), barrel: four(w, h, [[4, 3]])})},
    {name: 'hồ giữa', pool: true, make: (w, h) => ({pool: ellipse(w, h, 3.4, 2.1), crate: four(w, h, [[2, 1], [2, 2], [3, 1]]), block: four(w, h, [[5, 2]])})},
    {name: 'hai dãy', make: (w, h) => ({block: four(w, h, [[3, 3, 4, 1]]), barrel: four(w, h, [[7, 3]]).slice(0, 2), crate: four(w, h, [[3, 2]])})},
    {name: 'bãi chông', make: (w, h) => ({spike: four(w, h, [[4, 2], [5, 2], [4, 3], [5, 3], [6, 3]]), block: four(w, h, [[2, 3]]), crate: four(w, h, [[1, 1]])})},
    {name: 'kho thùng', make: (w, h) => ({crate: four(w, h, [[2, 2], [3, 2], [2, 3], [5, 1], [6, 2]]), barrel: four(w, h, [[3, 3], [6, 1]])})},
    {name: 'so le', make: (w, h) => ({block: [[4, 1, 1, 3], [w - 5, h - 4, 1, 3], [w - 5, 2, 2, 1], [3, h - 3, 2, 1]], barrel: [[w - 6, 2], [5, h - 3]], crate: [[4, 4], [w - 5, h - 5]]})},
    {name: 'ụ chắn', make: (w, h) => ({block: four(w, h, [[4, 3, 2, 1], [1, 2]]), spike: four(w, h, [[6, 1], [6, 2]]), barrel: four(w, h, [[2, 2]]).slice(1, 3)})},
    {name: 'khe chông', make: (w, h) => ({spike: Array.from({length: h - 2}, (_, y) => [[3, y + 1], [w - 4, y + 1]]).flat(), block: four(w, h, [[5, 2, 2, 1]]), crate: four(w, h, [[1, 2], [1, 3]])})}
  ];
  const BOSS_LAYOUT = Bosses.LAYOUT;
  function ellipse(w, h, rx, ry) {
    const out = [], mx = (w - 1) / 2, my = (h - 1) / 2;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (((x - mx) / rx) ** 2 + ((y - my) / ry) ** 2 <= 1) out.push([x, y]);
    return out;
  }

  // The order of the rooms on a 4 x 3 board: a path from the start to the boss with the shop,
  // the treasure and the trial hanging off it. Returns [{sx, sy, k, from, depth}].
  function board() {
    for (let tries = 0; ; tries++) {
      const path = [[rand(SLOTS_X), rand(SLOTS_Y)]], used = new Set([path[0].join()]);
      const free = ([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b])
        .filter(([a, b]) => a >= 0 && b >= 0 && a < SLOTS_X && b < SLOTS_Y && !used.has(a + ',' + b));
      const kinds = ['start', 'fight', 'fight', 'elite', 'fight', 'boss'];
      while (path.length < kinds.length) {
        const next = free(path[path.length - 1]);
        if (!next.length) break;
        const q = pick(next);
        path.push(q); used.add(q.join());
      }
      if (path.length < kinds.length) continue;
      const rooms = path.map(([sx, sy], n) => ({sx, sy, k: kinds[n], from: n - 1, depth: n}));
      // The shop comes after the first fight at the earliest, so there is something to spend.
      let ok = true;
      for (const [k, hosts] of [['shop', [3, 4, 2]], ['chest', [1, 2, 4, 3]], ['trial', [2, 3, 1, 4]], ['event', [1, 2, 3, 4]]]) {
        const host = hosts.find(n => free(path[n]).length);
        if (host === undefined) { ok = false; break; }
        const [sx, sy] = pick(free(path[host]));
        used.add(sx + ',' + sy);
        rooms.push({sx, sy, k, from: host, depth: host});
      }
      if (ok || tries > 400) return rooms;
    }
  }

  // One floor. Everything but rooms and corridors is solid ('v'). `boss` and `ev` choose the boss
  // and the event; a random one of the floor otherwise.
  function map(floor, boss = '', ev = '') {
    const kit = Engine.kit, look = FLOORS[(floor - 1) % FLOORS.length];
    if (!look.bosses.includes(boss)) boss = pick(look.bosses);
    if (!EVENTS[ev]) ev = pick(Object.keys(EVENTS));
    const g = kit.grid(COLS, ROWS, 'v');
    const at = (x, y) => x < 0 || y < 0 || x >= COLS || y >= ROWS ? 'v' : g.t[x + y * COLS];
    const names = shuffle([...look.rooms]);
    const rooms = board().map(({sx, sy, k, from, depth}) => {
      const [w0, w1, h0, h1] = ROOM_SIZE[k], w = w0 + rand(w1 - w0 + 1), h = h0 + rand(h1 - h0 + 1);
      const cx = sx * SLOT_W + (SLOT_W >> 1), cy = sy * SLOT_H + (SLOT_H >> 1);
      // Anywhere in its slot, as long as the middle of the slot stays well inside the room.
      const place = (mid, size, lo, hi, margin) => {
        const a = Math.max(lo, mid + 1 + margin - size + 1), b = Math.min(hi - size + 1, mid - 1 - margin);
        return a > b ? Math.round((lo + hi - size + 1) / 2) : a + rand(b - a + 1);
      };
      const x0 = place(cx, w, sx * SLOT_W + 1, sx * SLOT_W + SLOT_W - 2, 2), y0 = place(cy, h, sy * SLOT_H + 1, sy * SLOT_H + SLOT_H - 2, 1);
      return {x0, y0, x1: x0 + w - 1, y1: y0 + h - 1, cx, cy, sx, sy, k, from, depth, doors: []};
    });
    const doors = [], props = [], spikes = [], blocks = [];
    for (const r of rooms) kit.paint(g, r.x0, r.y0, r.x1, r.y1, r.k === 'start' || r.k === 'boss' ? (r.k === 'boss' ? '.' : look.hall) : r.k === 'shop' ? 'f' : r.k === 'event' ? look.hall : '.');
    for (const r of rooms) if (r.k === 'chest') kit.paint(g, r.x0 + 3, r.y0 + 2, r.x1 - 3, r.y1 - 2, 'c');
    // Corridors, three cells wide, with a gate at each end.
    rooms.forEach((b, n) => {
      if (b.from < 0) return;
      const a = rooms[b.from];
      const [p, q] = a.sx + a.sy * 9 < b.sx + b.sy * 9 ? [a, b] : [b, a];   // left/top one first
      const pn = rooms.indexOf(p), qn = rooms.indexOf(q);
      if (p.sy === q.sy) {
        kit.paint(g, p.x1 + 1, p.cy - 1, q.x0 - 1, p.cy + 1, '.');
        for (const [x, room, side] of [[p.x1 + 1, pn, 'r'], [q.x0, qn, 'l']]) doors.push({x: x * T - 8, y: (p.cy - 1) * T + 8, w: 16, h: 3 * T - 16, room, side});
      } else {
        kit.paint(g, p.cx - 1, p.y1 + 1, p.cx + 1, q.y0 - 1, '.');
        for (const [y, room, side] of [[p.y1 + 1, pn, 'd'], [q.y0, qn, 'u']]) doors.push({x: (p.cx - 1) * T + 8, y: y * T - 8, w: 3 * T - 16, h: 16, room, side});
      }
    });
    doors.forEach((d, k) => rooms[d.room].doors.push(k));

    // Furnish the rooms.
    let pools = look.pools, last = -1;
    rooms.forEach((r, n) => {
      const w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1;
      const keep = new Set();  // cells that must stay open
      const hold = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) keep.add(x + ',' + y); };
      for (const k of r.doors) {
        const s = doors[k].side;
        if (s === 'l') hold(r.x0, r.cy - 1, r.x0 + 2, r.cy + 1);
        if (s === 'r') hold(r.x1 - 2, r.cy - 1, r.x1, r.cy + 1);
        if (s === 'u') hold(r.cx - 1, r.y0, r.cx + 1, r.y0 + 1);
        if (s === 'd') hold(r.cx - 1, r.y1 - 1, r.cx + 1, r.y1);
      }
      r.mx = (r.x0 + r.x1 + 1) / 2; r.my = (r.y0 + r.y1 + 1) / 2;   // the middle, in cells
      if (r.k !== 'boss') hold(Math.floor(r.mx) - 1, Math.floor(r.my) - 1, Math.floor(r.mx) + 1, Math.floor(r.my) + 1);
      let plan = {};
      if (r.k === 'boss') plan = BOSS_LAYOUT[boss](w, h);
      else if (r.k === 'elite') plan = {block: four(w, h, [[3, 2]]), crate: four(w, h, [[1, 1]]), barrel: four(w, h, [[1, 3]]).slice(0, 2)};
      else if (r.k === 'fight' || r.k === 'trial') {
        let choice;
        do choice = rand(LAYOUTS.length); while (choice === last || (LAYOUTS[choice].pool && pools <= 0) || (r.depth < 2 && LAYOUTS[choice].name === 'khe chông'));
        last = choice;
        if (LAYOUTS[choice].pool) pools--;
        plan = LAYOUTS[choice].make(w, h);
        if (Math.random() < look.rug && !plan.pool) kit.paint(g, r.x0 + 2, Math.floor(r.my) - 1, r.x1 - 2, Math.floor(r.my) + 1, 'c');
      } else if (r.k === 'start') plan = {crate: four(w, h, [[0, 0]]).slice(0, 3), block: four(w, h, [[2, 1]])};
      const taken = new Set();
      const free = (x, y) => x >= r.x0 && y >= r.y0 && x <= r.x1 && y <= r.y1 && !keep.has(x + ',' + y) && !taken.has(x + ',' + y);
      for (const [bx, by] of plan.pool || []) if (free(r.x0 + bx, r.y0 + by) || r.k !== 'boss' && !taken.has((r.x0 + bx) + ',' + (r.y0 + by))) g.t[r.x0 + bx + (r.y0 + by) * COLS] = 'w';
      const mine = [];
      for (const [bx, by, bw = 1, bh = 1] of plan.block || []) {
        const cells = [];
        for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) cells.push([r.x0 + bx + x, r.y0 + by + y]);
        if (!cells.every(([x, y]) => free(x, y) && at(x, y) !== 'w')) continue;
        cells.forEach(([x, y]) => taken.add(x + ',' + y));
        mine.push({x: r.x0 + bx, y: r.y0 + by, w: bw, h: bh});
      }
      // Every open cell must reach every other one: take blocks away until it does.
      const whole = () => {
        const solid = new Set(mine.flatMap(b => { const c = []; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) c.push((b.x + x) + ',' + (b.y + y)); return c; }));
        const start = [Math.floor(r.mx), Math.floor(r.my)], seen = new Set([start.join()]), queue = [start];
        while (queue.length) {
          const [x, y] = queue.pop();
          for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
            const key = a + ',' + b;
            if (a < r.x0 || b < r.y0 || a > r.x1 || b > r.y1 || solid.has(key) || seen.has(key)) continue;
            seen.add(key); queue.push([a, b]);
          }
        }
        return seen.size === w * h - solid.size;
      };
      while (mine.length && !whole()) mine.splice(rand(mine.length), 1);
      blocks.push(...mine);
      for (const [kind, size] of [['crate', 44], ['barrel', 36]]) for (const [bx, by] of plan[kind] || []) {
        const x = r.x0 + bx, y = r.y0 + by;
        if (!free(x, y) || at(x, y) === 'w') continue;
        taken.add(x + ',' + y);
        props.push({x: (x + 0.5) * T - size / 2, y: (y + 0.5) * T - size / 2, w: size, h: size, k: kind, room: n});
      }
      for (const [bx, by] of plan.spike || []) {
        const x = r.x0 + bx, y = r.y0 + by;
        if (!free(x, y) || at(x, y) === 'w') continue;
        taken.add(x + ',' + y);
        spikes.push([x, y]);
      }
      r.d = ROOM_NAMES[r.k] || r.k === 'boss' || r.k === 'event' ? -1 : look.rooms.indexOf(names[n % names.length]);
      const label = r.k === 'boss' ? MOBS[boss].room : r.k === 'event' ? EVENTS[ev].name : ROOM_NAMES[r.k] || names[n % names.length];
      kit.mark(g, label, Math.floor(r.mx), Math.floor(r.my), w / 2);
    });

    // Walls between the rooms and the rock; the blocks count as walls for the paths only.
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const own = at(x, y) === 'v';
      if (x && own !== (at(x - 1, y) === 'v')) kit.wallLeft(g, x, y);
      if (y && own !== (at(x, y - 1) === 'v')) kit.wallTop(g, x, y);
    }
    const walls = kit.wallsFromGrid(COLS, ROWS, g.h, g.v);
    const h = g.h.slice(), v = g.v.slice();
    const fence = (x, y) => { h[y * COLS + x] = h[(y + 1) * COLS + x] = 1; v[y * (COLS + 1) + x] = v[y * (COLS + 1) + x + 1] = 1; };
    for (const b of blocks) {
      walls.push({x: b.x * T + 5, y: b.y * T + 5, w: b.w * T - 10, h: b.h * T - 10, k: 'b'});
      for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) fence(b.x + x, b.y + y);
    }
    for (const p of props) fence(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h / 2) / T));
    // Doors and props are the last walls, in the order of the plan (see `sync`).
    const base = walls.length;
    for (const d of doors) walls.push({x: d.x, y: d.y, w: d.w, h: d.h, k: 'd'});
    for (const p of props) walls.push({x: p.x, y: p.y, w: p.w, h: p.h, k: 'p'});
    kit.indexWalls(walls, COLS * T, ROWS * T);
    const hall = rooms[0], heroCells = [];
    for (const [dx, dy] of [[0, 0], [-1, 1], [1, 1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [0, -1]]) heroCells.push(Math.floor(hall.mx) + dx + (Math.floor(hall.my) + dy) * COLS);
    return {
      walls, links: kit.buildLinks(COLS, ROWS, h, v), terrain: g.t.join(''), theme: look.theme, portals: [],
      landmarks: g.marks.slice(0, 48).map(({name, x, y, r}) => ({name, x, y, r})),
      name: look.name + ' · Tầng ' + floor, spots: {hero: heroCells},
      plan: {floor, boss, ev, base, spikes, doors: doors.map(({x, y, w, h, room}) => ({x, y, w, h, room})), props: props.map(({x, y, w, h, k, room}) => ({x, y, w, h, k, room})),
        rooms: rooms.map(({x0, y0, x1, y1, k, from, depth, doors, d}) => ({x0, y0, x1, y1, k, from, depth, doors, d}))}
    };
  }

  // Put the gates and props into the walls as s.dg says: a wall that is not there is parked far
  // away. Host and guest both call it, so both walk into the same things. `fresh`: the walls just
  // came off the wire, so put them back in place first and index them there.
  function sync(s, fresh = false) {
    const plan = s.plan, dg = s.dg;
    if (!plan || !dg || !s.walls) return;
    const set = (list, from, gone) => list.forEach((d, k) => {
      const w = s.walls[from + k];
      if (w) w.x = gone(k) ? -9000 : d.x;
    });
    if (fresh) {
      set(plan.doors, plan.base, () => false);
      set(plan.props, plan.base + plan.doors.length, () => false);
      Engine.kit.indexWalls(s.walls, s.worldW, s.worldH);
    }
    set(plan.doors, plan.base, k => dg.shut[k] !== '1');
    set(plan.props, plan.base + plan.doors.length, k => dg.gone[k] === '1');
  }

  // ---- Monsters ----------------------------------------------------------------------------------
  // hp, r (body radius), speed (px/s), touch (damage of bumping into it), gold, cost (how much of
  // a wave it takes up), mass (0 cannot be pushed .. 1 light), brain (a generator in Mob below).
  // plate: share of a blow from the front that gets through. fly: spikes do not hurt it.
  const MOBS = {
    // Floor 1
    nhot: {name: 'Nhớt', hp: 48, r: 17, speed: 0, touch: 9, gold: 1, cost: 1.2, mass: 1},
    nhotcon: {name: 'Nhớt Con', hp: 18, r: 11, speed: 0, touch: 6, gold: 0, cost: 0.5, mass: 1, brain: 'nhot'},
    cung: {name: 'Xương Cung', hp: 42, r: 15, speed: 78, touch: 6, gold: 1, cost: 1.3, mass: 0.9},
    huc: {name: 'Bọ Húc', hp: 76, r: 20, speed: 74, touch: 10, gold: 2, cost: 1.8, mass: 0.4},
    doi: {name: 'Dơi', hp: 24, r: 12, speed: 118, touch: 8, gold: 1, cost: 0.7, mass: 1, fly: true},
    // Floor 2
    nam: {name: 'Nấm Bào Tử', hp: 54, r: 17, speed: 42, touch: 7, gold: 1, cost: 1.3, mass: 0.6},
    nhen: {name: 'Nhện', hp: 46, r: 17, speed: 104, touch: 8, gold: 1, cost: 1.4, mass: 0.9},
    giap: {name: 'Bọ Giáp', hp: 78, r: 21, speed: 60, touch: 9, gold: 2, cost: 1.9, mass: 0.25, plate: 0.2, plateArc: 1.05},
    no: {name: 'Bọ Nổ', hp: 24, r: 14, speed: 148, touch: 0, gold: 1, cost: 1, mass: 1},
    // Floor 3
    uop: {name: 'Xác Ướp', hp: 66, r: 17, speed: 62, touch: 8, gold: 1, cost: 1.5, mass: 0.7},
    giao: {name: 'Lính Giáo', hp: 72, r: 17, speed: 96, touch: 8, gold: 2, cost: 1.6, mass: 0.6},
    hung: {name: 'Bọ Hung', hp: 16, r: 11, speed: 132, touch: 6, gold: 0, cost: 0.45, mass: 1},
    tuong: {name: 'Tượng Đá', hp: 128, r: 24, speed: 46, touch: 12, gold: 3, cost: 2.6, mass: 0.05},
    // A nest sends out small ones until it is broken or empty.
    o: {name: 'Ổ Quái', hp: 95, r: 24, speed: 0, touch: 0, gold: 4, cost: 2.4, mass: 0},
    // Guard captains
    cai: {name: 'Cai Ngục', hp: 430, r: 27, speed: 70, touch: 12, gold: 14, mass: 0.05, big: 1},
    me: {name: 'Nấm Mẹ', hp: 480, r: 29, speed: 40, touch: 12, gold: 16, mass: 0.05, big: 1},
    truong: {name: 'Đội Trưởng', hp: 520, r: 25, speed: 88, touch: 12, gold: 18, mass: 0.05, big: 1, plate: 0.35, plateArc: 0.9},
    // What a chest can turn out to be.
    ruong: {name: 'Rương Đói', hp: 330, r: 21, speed: 128, touch: 10, gold: 24, cost: 9, mass: 0.2},
    ...Bosses.DEFS
  };
  const KINDS = Object.keys(MOBS);
  // A pack leader (Đầu Đàn): an ordinary monster, bigger and tougher, with one habit of its own.
  const LEADERS = ['', 'nhanh', 'day', 'nobung', 'bay', 'khat'];
  const LEADER_NAMES = {nhanh: 'Nhanh Chân', day: 'Da Dày', nobung: 'Bụng Nổ', bay: 'Gọi Bầy', khat: 'Khát Máu'};

  // One monster. Its brain is a generator: every `yield` waits for the next tick, so an attack
  // reads from top to bottom: warn, wait, strike, rest.
  class Mob {
    constructor(d, slot, kind, x, y) {
      const def = MOBS[kind], floor = d.floor - 1, n = d.party;
      const hp = Math.round(def.hp * SCALE.hp[floor] * d.tough * (1 + (def.big === 2 ? SCALE.partyBoss : def.big ? SCALE.partyBoss * 0.8 : SCALE.partyHp) * (n - 1)));
      Object.assign(this, {d, slot, kind, def, r: def.r, mass: def.mass, vx: 0, vy: 0, kx: 0, ky: 0, daze: 0, held: false, marks: [],
        tgt: null, retarget: 0, seen: false, look: 0, side: rand(2) ? 1 : -1, bump: 0, last: '', angry: false, age: 0,
        stage: 1, due: 1, firm: 100, poise: 100, eased: 0, heat: 0, stone: 0, breaks: 0, smart: 0, leader: ''});
      const p = this.p = d.s.players[slot];
      Object.assign(p, {kind, x, y, r: def.r, a: Math.PI / 2, body: Math.PI / 2, alive: true, away: false, hp, maxHp: hp, armor: 0, maxArmor: 0,
        invuln: 0, power: '', powerTime: 0, skillTime: 0, air: '', recover: 0, slowTime: 0, poisonTime: 0, act: ACT.rise, at: 0, big: def.big || 0, mode: 0, lead: 0});
      if (def.big === 2) { this.stage = this.due = 1; this.angry = d.rule(3); }
      this.gen = this.life();
    }
    get dt() { return this.d.dt; }
    get power() { return SCALE.damage[this.d.floor - 1] * this.d.fierce * (this.heat > 0 ? 1.15 : 1); }

    *life() {
      const p = this.p;
      if (!this.def.big) { yield* this.pose(ACT.rise, 0.35); yield* this.wait(roll(0, 0.35)); }
      yield* this[this.def.brain || this.kind]();
    }

    // ---- What a brain can do
    *wait(t) { while ((t -= this.dt) > 0) { this.vx = this.vy = 0; yield; } this.vx = this.vy = 0; }
    // Hold a pose for t seconds; `each(k)` runs every tick with the share done.
    *pose(act, t, each) {
      const p = this.p;
      p.act = act;
      for (let s = 0; s < t; s += this.dt) { p.at = s / t; this.vx = this.vy = 0; each?.(s / t); yield; }
      p.at = 1;
    }
    rest(t) { this.p.act = ACT.idle; return this.wait(t); }
    // The nearest hero on its feet, kept for a while so it does not flicker between two.
    target() {
      const p = this.p;
      if (!this.tgt?.alive || this.d.clock >= this.retarget) {
        let best = null, far = Infinity;
        for (const h of this.d.heroes) {
          if (!h.alive) continue;
          const g = gap(p, h) * (h === this.tgt ? 0.75 : 1);
          if (g < far) { far = g; best = h; }
        }
        this.tgt = best; this.retarget = this.d.clock + 0.6; this.look = 0;
      }
      return this.tgt;
    }
    toward() { const t = this.target(); return t ? Math.atan2(t.y - this.p.y, t.x - this.p.x) : this.p.a; }
    far() { const t = this.target(); return t ? gap(this.p, t) : 1e9; }
    // Whether the target can be seen (checked a few times a second).
    sees() {
      if (this.d.clock >= this.look) {
        this.look = this.d.clock + 0.13;
        const t = this.target();
        this.seen = !!t && this.d.clear(this.p, t, 5);
      }
      return this.seen;
    }
    face(a, rate = 0) {
      const p = this.p;
      p.a = p.body = rate ? p.a + clamp(turn(a - p.a), -rate * this.dt, rate * this.dt) : a;
    }
    // Which way to walk to reach the target: straight if the way is clear, along the room's
    // distance field round blocks and crates otherwise.
    way() {
      const t = this.target();
      if (!t) return null;
      return this.d.way(this, t);
    }
    go(a, speed) {
      const slow = (this.leader === 'nhanh' ? 1.4 : 1) * (this.p.slowTime > 0 ? 0.6 : 1) * (this.p.poisonTime > 0 ? 0.85 : 1) * (this.d.wet(this.p) && !this.def.fly ? 0.75 : 1);
      const tvx = Math.cos(a) * speed * slow, tvy = Math.sin(a) * speed * slow;
      if (this.def.big === 2) {
        const k = Math.min(1, this.dt * 11);
        this.vx += (tvx - this.vx) * k; this.vy += (tvy - this.vy) * k;
      } else { this.vx = tvx; this.vy = tvy; }
    }
    *approach(range, {los = true, max = 6, speed = this.def.speed, turnRate = 0} = {}) {
      const p = this.p;
      for (let s = 0; s < max; s += this.dt) {
        if (this.far() < range && (!los || this.sees())) break;
        const a = this.way();
        if (a === null) { this.vx = this.vy = 0; p.act = ACT.idle; } else { p.act = ACT.move; this.go(a, speed); this.face(turnRate ? this.toward() : a, turnRate); }
        yield;
      }
      this.vx = this.vy = 0;
    }
    // Keep between `near` and `wide` px from the target for t seconds, circling it.
    *kite(near, wide, t, speed = this.def.speed) {
      const p = this.p;
      for (let s = 0; s < t; s += this.dt) {
        const g = this.far(), a = this.toward();
        let go;
        if (g > wide || !this.sees()) go = this.way();
        else if (g < near) go = a + Math.PI + this.side * 0.5;
        else go = a + this.side * Math.PI / 2;
        if (go !== null) {
          this.go(go, speed * (g < near ? 1.1 : g > wide ? 1 : 0.65));
          p.act = ACT.move;
        }
        if (this.stuck) this.side = -this.side;
        if (Math.random() < 0.25 * this.dt) this.side = -this.side;
        this.face(a);
        yield;
      }
      this.vx = this.vy = 0;
    }
    // Only a few monsters attack at once: wait (up to `max` s) for a turn. Give it back with free().
    *token(max = 1.5) {
      for (let s = 0; !this.held && s < max; s += this.dt) {
        if (this.d.tokens > 0) { this.d.tokens--; this.held = true; break; }
        this.p.act = ACT.idle; this.vx = this.vy = 0; this.face(this.toward());
        yield;
      }
      return this.held;
    }
    free() { if (this.held) { this.held = false; this.d.tokens++; } }
    mark(m) { m = this.d.mark({...m, by: this}); this.marks.push(m); return m; }
    drop() { for (const m of this.marks) { if (m.t < m.d) m.off = true; m.t = m.d; } this.marks = []; }
    // Wind up behind a lane on the ground that follows the target for the first 70% and then
    // stays put: the last moment is the one to step aside in. Returns the angle.
    *aim(t, length, half, {turnRate = 0, wall = false} = {}) {
      const p = this.p, m = this.mark({k: 'lane', x: p.x, y: p.y, a: this.toward(), l: length, r: half, d: t});
      let a = m.a;
      yield* this.pose(ACT.wind, t, k => {
        if (k < 0.7) { const to = this.toward(); a = turnRate ? a + clamp(turn(to - a), -turnRate * this.dt, turnRate * this.dt) : to; }
        this.face(a);
        m.x = p.x; m.y = p.y; m.a = a;
        if (wall) m.l = this.d.reach(p, a, length, this.r * 0.8) + this.r;
      });
      return a;
    }
    // Rush along `a`; stops at the first wall. `hit` runs for every hero it runs into.
    *dash(a, speed, distance, damage, {knock = 40, width = 6, breaks = false} = {}) {
      const p = this.p, struck = new Set();
      p.act = ACT.strike; p.at = 0;
      this.face(a);
      for (let gone = 0; gone < distance;) {
        const x = p.x, y = p.y;
        this.vx = Math.cos(a) * speed; this.vy = Math.sin(a) * speed;
        this.charging = true;
        yield;
        p.at = gone / distance;
        for (const h of this.d.heroes) if (h.alive && !struck.has(h) && gap(p, h) < this.r + HERO + width) {
          struck.add(h);
          this.d.strike(h, this, damage, {knock, a});
        }
        const moved = Math.hypot(p.x - x, p.y - y);
        gone += Math.max(moved, speed * this.dt * 0.5);
        if (moved < speed * this.dt * 0.45) {
          this.charging = false; this.vx = this.vy = 0;
          if (breaks) this.d.crush(p.x + Math.cos(a) * this.r, p.y + Math.sin(a) * this.r, this.r + 14);
          return true;  // ran into a wall
        }
      }
      this.charging = false; this.vx = this.vy = 0;
      return false;
    }
    *stun(t) {
      const p = this.p;
      this.dazed = true; this.d.e.emit('choang', p, this.slot);
      yield* this.pose(ACT.stun, t);
      this.dazed = false; p.act = ACT.idle;
    }
    // Leap to a point; nothing touches it in the air. Lands after t seconds.
    *leap(x, y, t) {
      const p = this.p, x0 = p.x, y0 = p.y;
      this.up = true; p.act = ACT.air;
      for (let s = 0; s < t; s += this.dt) {
        const k = Math.min(1, s / t), u = k * k * (3 - 2 * k);
        p.at = k; this.vx = this.vy = 0;
        p.x = x0 + (x - x0) * u; p.y = y0 + (y - y0) * u;
        yield;
      }
      this.up = false; p.x = x; p.y = y; p.at = 1; p.act = ACT.idle;
    }
    shot(a, speed, damage, style, {x = this.p.x, y = this.p.y, rad = 6, life = 4, out = this.r * 0.7} = {}) {
      this.d.shot(this, x + Math.cos(a) * out, y + Math.sin(a) * out, a, speed, damage * this.power, style, rad, life);
    }
    fan(a, count, spread, speed, damage, style, opts) { for (let k = 0; k < count; k++) this.shot(a + (count > 1 ? (k / (count - 1) - 0.5) * spread : 0), speed, damage, style, opts); }
    ring(count, speed, damage, style, opts, from = Math.random() * TAU) { for (let k = 0; k < count; k++) this.shot(from + k / count * TAU, speed, damage, style, opts); this.d.e.emit('phun', this.p, this.slot); }
    // Call for help: monsters rise around it.
    call(kind, count) { for (let k = 0; k < count; k++) this.d.raise(kind, this.p, 90, 190); this.d.e.emit('goi', this.p, this.slot); }

    // ---- Floor 1
    *nhot() {
      const small = this.kind === 'nhotcon';
      for (;;) {
        yield* this.rest(roll(0.25, 0.55));
        yield* this.pose(ACT.wind, 0.16);
        const a = this.way() ?? Math.random() * TAU, t = 0.42, v = small ? 215 : 195;
        const p = this.p;
        this.face(a); p.act = ACT.air;
        for (let s = 0; s < t; s += this.dt) { p.at = s / t; this.go(a + 0, v); yield; }
        this.vx = this.vy = 0; p.at = 1; p.act = ACT.idle;
      }
    }
    *cung() {
      const three = this.d.floor > 2;
      for (;;) {
        yield* this.kite(200, 320, roll(0.9, 1.7));
        if (!this.sees()) { yield* this.approach(300, {max: 1.6}); continue; }
        if (!(yield* this.token())) continue;
        const a = yield* this.aim(0.72, 430, 5);
        this.fan(a, three ? 3 : 1, 0.5, 320, 13, 'ten', {rad: 4, life: 2.4});
        this.d.e.emit('ban', this.p, this.slot);
        yield* this.pose(ACT.strike, 0.22);
        this.free();
      }
    }
    *huc() {
      for (;;) {
        yield* this.approach(290);
        yield* this.kite(150, 300, roll(0.2, 0.7));
        if (!this.sees() || !(yield* this.token())) continue;
        const a = yield* this.aim(0.7, 440, this.r + 2, {wall: true});
        this.d.e.emit('huc', this.p, this.slot);
        const wall = yield* this.dash(a, 470, 440, 20, {knock: 60, breaks: true});
        this.free();
        if (wall) yield* this.stun(1.4); else yield* this.rest(0.5);
      }
    }
    *doi() {
      for (;;) {
        const p = this.p, wide = roll(110, 170);
        for (let s = 0, t = roll(0.8, 1.8); s < t; s += this.dt) {
          const a = this.toward(), g = this.far();
          this.go(a + this.side * (g > wide ? 0.6 : 1.7) + Math.sin(this.age * 7) * 0.5, this.def.speed);
          p.act = ACT.move; this.face(a);
          if (this.stuck) this.side = -this.side;
          yield;
        }
        if (this.far() > 230 || !this.sees() || !(yield* this.token(0.8))) continue;
        const a = this.toward();
        yield* this.pose(ACT.wind, 0.38, () => this.face(a));
        yield* this.dash(a, 330, 210, 8, {knock: 10, width: 0});
        this.free();
      }
    }

    // ---- Floor 2
    *nam() {
      for (;;) {
        yield* this.approach(230, {max: roll(1.4, 2.6)});
        if (this.far() > 360 || !(yield* this.token())) { yield* this.rest(0.2); continue; }
        this.mark({k: 'puff', x: this.p.x, y: this.p.y, r: 46, d: 0.65});
        yield* this.pose(ACT.wind, 0.65);
        this.ring(8, 104, 10, 'bao', {rad: 7, life: 2.3});
        yield* this.pose(ACT.strike, 0.25);
        this.free();
        yield* this.rest(roll(0.8, 1.3));
      }
    }
    *nhen() {
      for (;;) {
        yield* this.kite(150, 250, roll(0.7, 1.3));
        if (!this.sees() || !(yield* this.token())) continue;
        const a = this.toward();
        yield* this.pose(ACT.wind, 0.42, k => { if (k < 0.6) this.face(this.toward()); });
        this.shot(this.p.a, 235, 4, 'to', {rad: 9, life: 1.5});
        this.d.e.emit('ban', this.p, this.slot);
        yield* this.pose(ACT.strike, 0.2);
        // Pounce while the web still sticks.
        yield* this.wait(0.35);
        if (this.far() < 300 && this.sees()) {
          const b = yield* this.aim(0.45, 230, this.r);
          yield* this.dash(b, 420, 220, 14, {knock: 20});
        }
        this.free();
        yield* this.rest(0.5 + 0 * a);
      }
    }
    *giap() {
      for (;;) {
        yield* this.approach(74, {turnRate: 2.1, max: 5});
        if (this.far() > 86 || !(yield* this.token())) continue;
        const p = this.p, m = this.mark({k: 'cone', x: p.x, y: p.y, a: p.a, r: 92, w: 0.8, d: 0.55});
        yield* this.pose(ACT.wind, 0.55, k => { if (k < 0.5) this.face(this.toward(), 1.6); m.a = p.a; m.x = p.x; m.y = p.y; });
        this.d.cone(this, p.x, p.y, p.a, 92, 0.8, 17, 70);
        this.d.e.emit('dap', p, this.slot);
        yield* this.pose(ACT.strike, 0.3);
        this.free();
        yield* this.rest(0.75);
      }
    }
    *no() {
      const p = this.p;
      yield* this.approach(58, {max: 14});
      const m = this.mark({k: 'circle', x: p.x, y: p.y, r: 84, d: 0.62});
      yield* this.pose(ACT.wind, 0.62, () => { m.x = p.x; m.y = p.y; });
      this.d.boom(p.x, p.y, 84, 24 * this.power, 40, this);
      this.gold = 0;
      this.d.e.damage(this.slot, -1, 9999, {pierceArmor: true, base: true});
      yield;
    }

    // ---- Floor 3
    *uop() {
      for (;;) {
        yield* this.kite(190, 310, roll(0.8, 1.5));
        const t = this.target();
        if (!t || this.far() > 420 || !(yield* this.token())) continue;
        yield* this.pose(ACT.wind, 0.4, () => this.face(this.toward()));
        if (!t.alive) { this.free(); continue; }
        // An urn thrown over the blocks to where the target is heading.
        const v = this.d.speedOf(t), x = t.x + v.x * 0.45, y = t.y + v.y * 0.45;
        this.d.lob(this, x, y, 58, 0.95, 18, () => { for (let k = 0; k < 5; k++) this.d.shot(this, x, y, k / 5 * TAU + 0.3, 150, 8 * this.power, 'manh', 5, 0.75); });
        yield* this.pose(ACT.strike, 0.25);
        this.free();
        yield* this.rest(0.5);
      }
    }
    *giao() {
      for (;;) {
        yield* this.approach(150);
        if (!(yield* this.token())) { yield* this.kite(130, 200, 0.5); continue; }
        const p = this.p, a = yield* this.aim(0.55, 178, 20);
        this.d.lane(this, p.x, p.y, a, 178, 20, 19, 45);
        this.d.e.emit('dam', p, this.slot);
        yield* this.pose(ACT.strike, 0.28);
        this.free();
        yield* this.kite(140, 220, roll(0.6, 1.1));
      }
    }
    *hung() {
      for (;;) {
        yield* this.approach(26, {los: false, max: roll(1.4, 2.4), speed: this.def.speed * roll(0.9, 1.1)});
        for (let s = 0, a = this.toward() + Math.PI + roll(-1, 1); s < 0.35; s += this.dt) { this.go(a, 90); this.p.act = ACT.move; yield; }
      }
    }
    *tuong() {
      const p = this.p;
      // Stands like a statue until somebody comes close or hits it.
      for (let s = 0; s < 9 && this.far() > 250 && p.hp >= p.maxHp; s += this.dt) { p.act = ACT.idle; p.at = 0; yield; }
      for (;;) {
        yield* this.approach(84);
        if (!(yield* this.token())) continue;
        const m = this.mark({k: 'circle', x: p.x, y: p.y, r: 108, d: 0.92});
        yield* this.pose(ACT.wind, 0.92, () => { m.x = p.x; m.y = p.y; });
        this.d.circle(this, p.x, p.y, 108, 26, 80);
        this.d.e.emit('dap', p, this.slot);
        this.ring(8, 150, 9, 'manh', {rad: 6, life: 1.5});
        yield* this.pose(ACT.strike, 0.4);
        this.free();
        yield* this.rest(0.9);
      }
    }
    *o() {
      const p = this.p;
      for (let left = 7; ; ) {
        yield* this.rest(roll(1.2, 2));
        if (!left) continue;   // empty, still in the way
        yield* this.pose(ACT.wind, 0.6);
        if (this.d.mobs.length < 12) {
          left--;
          const kind = FLOORS[this.d.floor - 1].nest, a = this.toward();
          for (let k = 0; k < (kind === 'hung' ? 2 : 1); k++) this.d.spawn(kind, p.x + Math.cos(a + k) * 34, p.y + Math.sin(a + k) * 34);
        }
        yield* this.pose(ACT.strike, 0.25);
        yield* this.rest(1.6);
      }
    }

    // ---- Guard captains
    // Pick the next move by weight, never the same one twice in a row.
    choose(moves) {
      const list = Object.entries(moves).filter(([k, w]) => w > 0 && k !== this.last);
      let n = Math.random() * list.reduce((t, [, w]) => t + w, 0);
      this.last = (list.find(([, w]) => (n -= w) <= 0) || list[0])[0];
      return this.last;
    }
    // After its stance broke, the next move is the one it is known for.
    swear(move) { if (!this.sworn) return ''; this.sworn = false; return this.last = move; }
    // Drop everything it is doing and go on with another part of its brain.
    turnTo(part) {
      this.drop(); this.free();
      Object.assign(this, {vx: 0, vy: 0, charging: false, dazed: false, broken: false, mouth: false, parry: false, stone: 0});
      this.gen = this.after(part);
    }
    *after(part) { yield* this[part](); yield* this[this.kind](); }
    *intro(t) {
      if (this.met) return;   // back from a broken stance: it needs no second entrance
      this.met = true;
      this.guarded = true;
      yield* this.pose(ACT.idle, t, () => this.face(this.toward()));
      this.guarded = false;
    }
    // The change halfway: a roar that clears the air and pushes everybody back.
    *anger(share = 0.5) {
      const p = this.p;
      if (this.angry || p.hp > p.maxHp * share) return;
      this.angry = true; this.drop();
      this.guarded = true;
      this.d.e.emit('gam', p, this.slot);
      this.d.hush();
      for (const h of this.d.heroes) if (h.alive && gap(h, p) < 170) this.d.push(h, Math.atan2(h.y - p.y, h.x - p.x), 90);
      yield* this.pose(ACT.stun, 1.0);
      this.guarded = false;
    }

    *cai() {
      yield* this.intro(1.0);
      for (;;) {
        const p = this.p;
        if (!this.angry && p.hp < p.maxHp * 0.5) { yield* this.anger(); this.call('nhot', 2); }
        const move = this.choose({quang: this.far() < 420 ? 3 : 0, xoay: 2, gap: 2});
        if (move === 'quang') {
          // The iron ball, thrown straight. Being hit drags the hero over to him.
          const a = yield* this.aim(0.8, 400, 24, {wall: true});
          const l = this.d.reach(p, a, 400, 12) + 12;
          for (const h of this.d.lane(this, p.x, p.y, a, l, 24, 20, 0)) this.d.push(h, a + Math.PI, Math.max(0, gap(h, p) - 70));
          this.d.e.emit('dap', {x: p.x + Math.cos(a) * l, y: p.y + Math.sin(a) * l}, this.slot);
          yield* this.pose(ACT.strike, 0.45);
        } else if (move === 'xoay') {
          yield* this.approach(170, {max: 2.5});
          const m = this.mark({k: 'circle', x: p.x, y: p.y, r: 112, d: 0.75});
          yield* this.pose(ACT.wind, 0.75, () => { m.x = p.x; m.y = p.y; });
          p.act = ACT.strike;
          const ring = this.mark({k: 'spin', x: p.x, y: p.y, r: 112, d: 1.9});
          for (let s = 0, next = 0; s < 1.9; s += this.dt) {
            const a = this.way();
            if (a !== null) this.go(a, 98);
            p.at = (s * 2.2) % 1; ring.x = p.x; ring.y = p.y;
            if (s >= next) { next += 0.45; this.d.circle(this, p.x, p.y, 112, 14, 60); this.d.e.emit('vung', p, this.slot); }
            yield;
          }
          this.vx = this.vy = 0;
          yield* this.stun(0.9);
        } else {
          // Stamps after the target: three rings, each where it stands.
          for (let k = 0; k < (this.angry ? 4 : 3); k++) {
            const t = this.target(); if (!t) break;
            this.face(this.toward());
            this.d.lob(this, t.x, t.y, 66, 0.85, 18, null, 'dap');
            yield* this.pose(ACT.wind, 0.42);
          }
          yield* this.pose(ACT.strike, 0.5);
        }
        yield* this.rest(this.angry ? 0.6 : 0.9);
      }
    }
    *me() {
      yield* this.intro(1.0);
      for (;;) {
        const p = this.p;
        if (!this.angry && p.hp < p.maxHp * 0.5) { yield* this.anger(); this.call('nam', 2); }
        const move = this.choose({mua: 3, vong: 3, goi: this.d.mobs.length < 5 ? 1.5 : 0});
        if (move === 'mua') {
          yield* this.pose(ACT.wind, 0.5);
          for (let k = 0; k < 5 + this.d.party * 2; k++) {
            const h = pick(this.d.standing()) || p;
            this.d.lob(this, h.x + roll(-90, 90), h.y + roll(-90, 90), 50, 0.95 + k * 0.05, 15);
            if (k % 3 === 2) yield* this.wait(0.16);
          }
          yield* this.pose(ACT.strike, 0.4);
        } else if (move === 'vong') {
          for (let k = 0, from = Math.random(); k < (this.angry ? 3 : 2); k++) {
            this.mark({k: 'puff', x: p.x, y: p.y, r: 70, d: 0.6});
            yield* this.pose(ACT.wind, 0.6);
            this.ring(this.angry ? 16 : 13, 118, 11, 'bao', {rad: 7, life: 3.4}, from + k * 0.2);
          }
          yield* this.pose(ACT.strike, 0.3);
        } else { yield* this.pose(ACT.wind, 0.7); this.call('no', 1 + Math.ceil(this.d.party / 2)); }
        yield* this.approach(200, {max: 1.2});
        yield* this.rest(0.7);
      }
    }
    *truong() {
      yield* this.intro(1.0);
      for (;;) {
        const p = this.p;
        if (!this.angry && p.hp < p.maxHp * 0.5) { yield* this.anger(); this.call('giao', 1 + (this.d.party > 2)); }
        const move = this.choose({dam: 3, phong: 2, hat: this.far() < 130 ? 3 : 0.5});
        if (move === 'dam') {
          yield* this.approach(210, {max: 3});
          for (let k = 0; k < (this.angry ? 4 : 3); k++) {
            const a = yield* this.aim(k ? 0.36 : 0.6, 200, 26);
            yield* this.dash(a, 520, 170, 19, {knock: 30, width: 8});
          }
          yield* this.stun(0.8);
        } else if (move === 'phong') {
          for (let k = 0; k < 3; k++) {
            const a = yield* this.aim(0.5, 560, 8, {wall: true});
            this.fan(a, this.angry ? 3 : 1, 0.4, 430, 16, 'giao', {rad: 6, life: 2});
            this.d.e.emit('ban', p, this.slot);
          }
          yield* this.pose(ACT.strike, 0.4);
        } else {
          const m = this.mark({k: 'cone', x: p.x, y: p.y, a: p.a, r: 128, w: 1.05, d: 0.6});
          yield* this.pose(ACT.wind, 0.6, k => { if (k < 0.6) this.face(this.toward()); m.a = p.a; });
          this.d.cone(this, p.x, p.y, p.a, 128, 1.05, 20, 110);
          this.d.e.emit('dap', p, this.slot);
          yield* this.pose(ACT.strike, 0.4);
        }
        yield* this.kite(150, 260, this.angry ? 0.5 : 0.9);
      }
    }

    // ---- A chest with teeth: it bites, and throws the coins it swallowed.
    *ruong() {
      const p = this.p;
      yield* this.pose(ACT.strike, 0.5);
      for (;;) {
        yield* this.approach(190, {max: 2.4});
        if (Math.random() < 0.6) for (let k = 0; k < 3; k++) {
          const a = yield* this.aim(k ? 0.32 : 0.5, 210, 24);
          yield* this.dash(a, 430, 190, 15, {knock: 30, width: 4});
        } else {
          yield* this.pose(ACT.wind, 0.55, () => this.face(this.toward()));
          this.fan(this.toward(), 7, 1.3, 210, 10, 'xuong', {rad: 6, life: 2.4});
          this.d.e.emit('phun', p, this.slot);
          yield* this.pose(ACT.strike, 0.3);
        }
        yield* this.stun(0.7);
      }
    }
  }
  // The bosses' brains, and what they all do when their stance breaks or a third is gone.
  Object.defineProperties(Mob.prototype, Object.getOwnPropertyDescriptors(Bosses.BRAINS));

  // ---- The run -----------------------------------------------------------------------------------
  class Dungeon {
    constructor(engine) {
      this.e = engine; this.s = engine.state;
      const s = this.s;
      this.heroes = s.players.filter(p => p.team !== 'mob');
      this.party = this.heroes.length;
      this.first = s.players.length;   // index of the first monster slot
      for (let k = 0; k < MOB_SLOTS; k++) s.players.push({name: '', bot: true, score: 0, kills: 0, deaths: 0, color: 0, tankId: 'mob', team: 'mob', kind: 'nhot', r: 17,
        x: 0, y: 0, a: 0, body: 0, alive: false, away: true, hp: 0, maxHp: 1, armor: 0, maxArmor: 0, skillTime: 0, skillCd: 0, invuln: 0, calm: 0, regen: false, ammo: 0, mag: 0, reload: 0, power: ''});
      for (const p of this.heroes) {
        Object.assign(p, {team: 'hero', perks: [], pick: '', baseHp: p.maxHp, baseArmor: p.maxArmor, swift: 1, orbs: 0, down: false, help: 0});
      }
      // What the party brings along (app.js, journey.js): the level, the opened talents, who is
      // still lost in the dungeon, which bosses to meet; every hero's own meal is in the roster.
      const trip = this.trip = {tier: 0, open: [], lost: [], bosses: [], ...engine.trip};
      this.tier = clamp(trip.tier | 0, 0, TIERS.length - 1);
      this.open = new Set(trip.open);
      this.meals = this.heroes.map((p, i) => MEALS[engine.roster?.[i]?.meal] ? engine.roster[i].meal : 'khong');
      const share = id => this.meals.filter(m => m === id).length / this.party;
      this.tough = (this.rule(1) ? 1.15 : 1) * (1 + 0.12 * share('lau'));
      this.anger = this.rule(1) ? 1.1 : 1; this.fierce = this.anger;
      this.dear = 1 + 0.25 * share('banh');
      this.events = []; this.pact = ''; this.hinted = {}; this.ends = {n: 0, t: 0};
      this.stats = this.heroes.map(() => ({kills: 0, dealt: 0, saves: 0, falls: 0}));
      this.hero = this.heroes.map((p, i) => ({owed: this.meals[i] === 'lau' ? 2 : 1, relic: '', offers: 0, safe: 0, knife: 0, second: true, orb: new Map(), prev: null, vx: 0, vy: 0,
        extraHp: this.meals[i] === 'xoi' ? 35 : 0, extraArmor: 0, thin: this.meals[i] === 'ot' ? 0.8 : 1, blood: 0, slip: 0, traded: 0}));
      for (const p of this.heroes) p.reroll = 1;
      s.dg = {floor: 1, coins: Math.round(25 * share('banh')), flags: this.rule(5) ? 0 : RULES.flags, room: -1, wave: [0, 0], seen: '', shut: '', gone: '', boss: -1, stairs: null, intro: null, result: '', total: 0,
        run: 1 + rand(1e9), tier: this.tier, cleared: 0, poise: 100, stage: 1, hint: null, deeds: [], folk: '', saved: '', pact: '', chain: 0};
      s.marks = []; s.loot = []; s.shop = []; s.plan = null;
      this.total = 0; this.clock = 0; this.dt = 0;
    }

    rule(n) { return this.tier >= n; }
    // The plan of the next floor: which boss, which event. Somebody lost in the dungeon is found
    // on the first floor, so a party always gets to the cage.
    draw(floor) {
      const left = Object.keys(EVENTS).filter(id => !this.events.includes(id));
      const ev = floor === 1 && this.trip.lost.length ? 'tu' : this.trip.events?.[floor - 1] || pick(left.length ? left : Object.keys(EVENTS));
      this.events.push(ev);
      this.folk = ev !== 'tu' ? '' : FOLK[this.trip.lost[0]] ? this.trip.lost[0] : 'khach';
      return map(floor, this.trip.bosses[floor - 1], ev);
    }
    // A new floor (from Engine#newRound, after the heroes got their places and full health).
    begin(plan) {
      const s = this.s, dg = s.dg;
      this.floor = plan.floor; this.plan = s.plan = plan;
      this.mobs = []; this.waiting = []; this.later = []; this.tokens = 2; this.fight = null; this.field = new Map(); this.serial = 0;
      this.rooms = plan.rooms.map((r, n) => ({...r, n, state: FIGHTS.has(r.k) ? 'new' : 'calm', visited: n === 0}));
      this.pact = ''; this.fierce = this.anger; this.ends = {n: 0, t: 0};
      Object.assign(dg, {floor: this.floor, room: 0, wave: [0, 0], boss: -1, stairs: null, intro: null, result: '', poise: 100, stage: 1, hint: null, folk: this.folk, pact: '', chain: 0,
        shut: '0'.repeat(plan.doors.length), gone: '0'.repeat(plan.props.length)});
      s.marks = []; s.loot = []; s.chests = [];
      s.players.forEach((p, i) => { if (i >= this.first) Object.assign(p, {alive: false, away: true, hp: 0}); });
      this.heroes.forEach((p, i) => { Object.assign(p, {down: false, help: 0}); this.hero[i].second = true; this.refit(p, i); p.hp = p.maxHp; p.armor = p.maxArmor; });
      for (const r of this.rooms) {
        const mid = this.middleOf(r);
        if (r.k === 'chest') s.chests.push({id: ++this.e.serial, x: mid.x, y: mid.y, opened: false, k: 'tai'});
        // Two chests in a room nobody uses: one of them breathes.
        if (r.k === 'event' && plan.ev === 'ruong') { const side = rand(2) ? 1 : -1; for (const [o, k] of [[-side, 'xu'], [side, 'gia']]) s.chests.push({id: ++this.e.serial, x: mid.x + o * 112, y: mid.y, opened: false, k, n: 16 + 8 * this.floor}); }
      }
      this.stock();
      this.look();
      sync(s);
    }
    stock() {
      const r = this.rooms.find(q => q.k === 'shop');
      this.s.shop = [];
      const e = this.rooms.find(q => q.k === 'event');
      if (e) {
        const at = this.middleOf(e), list = EVENTS[this.plan.ev].goods;
        list.forEach((id, k) => this.s.shop.push({x: at.x + (k - (list.length - 1) / 2) * 156, y: at.y + 16, id, price: 0, sold: false, wait: false, p: 0}));
      }
      if (!r) return;
      const mid = this.middleOf(r), goods = ['thuoc', 'tai', ...shuffle(['ao', 'com', 'co', 'hop']).slice(0, 2)];
      goods.forEach((id, k) => this.s.shop.push({x: mid.x + (k - 1.5) * 138, y: mid.y + 26, id, price: Math.round(GOODS[id].price * SCALE.price[this.floor - 1] * this.dear), sold: false, wait: false, p: 0}));
    }
    middleOf(r) { return {x: (r.x0 + r.x1 + 1) / 2 * T, y: (r.y0 + r.y1 + 1) / 2 * T}; }
    middle() { return this.middleOf(this.fight || this.rooms[0]); }
    // What the map shows of each room: 0 nothing, 1 the door is known, 2 visited, 3 cleared.
    look() {
      this.s.dg.seen = this.rooms.map(r => r.visited ? (r.state === 'new' || r.state === 'fight' ? 2 : 3) :
        this.rooms.some(q => q.visited && (q.from === r.n || r.from === q.n)) ? 1 : 0).join('');
    }
    roomAt(p, inset = 0) {
      return this.rooms.find(r => p.x > r.x0 * T + inset && p.x < (r.x1 + 1) * T - inset && p.y > r.y0 * T + inset && p.y < (r.y1 + 1) * T - inset);
    }

    // ---- Every tick of play, after the engine moved heroes and shots
    step(dt, inputs) {
      const s = this.s, dg = s.dg, e = this.e;
      this.dt = dt; this.clock += dt; dg.total = this.total += dt;
      if (dg.intro && (dg.intro.t -= dt) <= 0) dg.intro = null;
      if (dg.hint && (dg.hint.t -= dt) <= 0) dg.hint = null;
      if (this.ends.n && (this.ends.t -= dt) <= 0) dg.chain = this.ends.n = 0;
      this.stepHeroes(dt, inputs);
      for (let k = 0; k < this.later.length; k++) if ((this.later[k].t -= dt) <= 0) { const [job] = this.later.splice(k--, 1); job.run(); }
      this.stepMarks(dt);
      this.stepMobs(dt);
      this.spikes();
      this.stepRooms(dt);
      this.stepLoot(dt);
      this.stepShop(dt);
      this.stepFall(dt);
      this.stepStairs(dt);
    }

    // ---- Heroes
    count(p, id) { let n = 0; for (const q of p.perks) if (q === id) n++; return n; }
    // Health, armour and speed after the talents.
    refit(p, i) {
      const h = this.hero[i], hp = Math.max(20, Math.round((p.baseHp + 40 * this.count(p, 'mau') + h.extraHp) * h.thin));
      const armor = (this.meals[i] === 'tra' ? 0 : p.baseArmor) + 30 * this.count(p, 'giap') + h.extraArmor;
      if (hp > p.maxHp && p.alive) p.hp += hp - p.maxHp;
      if (armor > p.maxArmor && p.alive) p.armor += armor - p.maxArmor;
      p.maxHp = hp; p.maxArmor = armor;
      if (p.alive) { p.hp = Math.min(p.hp, hp); p.armor = Math.min(p.armor, armor); }
      p.swift = (1 + 0.12 * this.count(p, 'chay')) * (this.meals[i] === 'xoi' ? 0.92 : 1);
      p.orbs = this.count(p, 'bi');
    }
    // Three to choose from: after a boss its two relics first; otherwise usually one that belongs to
    // this hero (always the first time) and the rest from the common pile.
    offer(p, i = this.heroes.indexOf(p)) {
      const h = this.hero[i], left = Perks.IDS.filter(id => { const q = TALENTS[id]; return this.count(p, id) < q.max && !(q.party && this.party < 2) && !(q.cost && !this.open.has(id)); });
      const own = shuffle(left.filter(id => TALENTS[id].kit?.includes(p.tankId))), all = shuffle(left.filter(id => !TALENTS[id].kit && !TALENTS[id].boss));
      const list = h.relic ? shuffle(left.filter(id => TALENTS[id].boss === h.relic)).slice(0, 2) : [];
      if (own.length && (h.offers++ === 0 || Math.random() < 0.72)) list.push(own.pop());
      p.pick = shuffle([...list, ...all, ...own].slice(0, 3)).join();
    }
    take(p, i, id) {
      p.perks.push(id); p.pick = '';
      this.hero[i].owed--; this.hero[i].relic = '';
      this.refit(p, i);
      this.e.emit('tai', p, i, id);
    }
    owe(n = 1) { for (const h of this.hero) h.owed += n; }

    stepHeroes(dt, inputs) {
      const s = this.s, e = this.e;
      this.heroes.forEach((p, i) => {
        const h = this.hero[i], tune = e.tuneOf(p.tankId);
        h.vx = h.prev ? (p.x - h.prev.x) / dt : 0; h.vy = h.prev ? (p.y - h.prev.y) / dt : 0;
        if (Math.hypot(h.vx, h.vy) > 700) h.vx = h.vy = 0;   // moved by a gate or a pull
        h.prev = {x: p.x, y: p.y};
        if (h.owed > 0 && !p.pick) this.offer(p, i);
        if (!inputs[i]?.pick) h.held = false;   // one press, one card
        if (p.pick) {
          h.think = (h.think ?? (p.bot ? roll(0.8, 2) : 0)) - dt;
          const choice = p.bot ? (h.think <= 0 ? 1 + this.fancy(p) : 0) : inputs[i]?.pick;
          // 4: other cards, a few times a run.
          if (h.held) { /* still the same press */ }
          else if (choice === 4 && p.reroll > 0) { h.held = true; p.reroll--; h.relic = ''; this.offer(p, i); this.e.emit('doithe', p, i); }
          else if (choice >= 1 && choice <= 3) { const id = p.pick.split(',')[choice - 1]; if (id) { h.held = !p.bot; this.take(p, i, id); h.think = undefined; } }
        }
        if (!p.alive) return;
        h.safe += dt;
        p.calm = h.safe > RULES.calm ? 60 : 0;   // armour comes back when nothing hurt you, fighting or not
        // Faster hands: this mode's pace for the hero, times the talent.
        const quick = 1 + 0.2 * this.count(p, 'nhanh'), pace = (tune.haste || 1) * quick - 1, load = (tune.load || 1) * quick - 1;
        if (p.cooldown > 0) p.cooldown = Math.max(0, p.cooldown - dt * pace);
        if (p.reload > 0) p.reload = Math.max(1e-4, p.reload - dt * load);
        if (p.charge > 0) p.charge += dt * pace;
        if (p.skillCd > 0) p.skillCd = Math.max(0, p.skillCd - dt * (0.35 * this.count(p, 'chieu') + this.count(p, 'doi') + (this.meals[i] === 'tra' ? 0.3 : 0)));
        Perks.tick(this, p, i, h, dt);
        if (!this.mobs.length) return;
        // Phi Dao: a knife at the nearest monster in sight.
        const knives = this.count(p, 'phi');
        if (knives && !p.air && (h.knife -= dt) <= 0) {
          const m = this.nearest(p, 330, true);
          h.knife = m ? 1.5 / knives : 0.2;
          if (m) {
            const a = Math.atan2(m.p.y - p.y, m.p.x - p.x);
            s.bullets.push({id: ++e.serial, x: p.x, y: p.y, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, owner: i, age: 0, bounces: 0, maxBounces: 0, dmg: 14, life: 0.9, knife: true, auto: true});
          }
        }
        for (let k = 0; k < p.orbs; k++) {
          const q = orbAt(p, k, s.time);
          for (const m of this.mobs) if (!m.up && gap(q, m.p) < m.r + 9 && this.clock >= (h.orb.get(m) || 0)) { h.orb.set(m, this.clock + 0.4); e.damage(m.slot, i, 15, {auto: true}); }
        }
      });
    }
    // A bot's taste: its own talents and relics, then whatever goes with what it has.
    fancy(p) {
      const list = p.pick.split(','), worth = id => (TALENTS[id].kit || TALENTS[id].boss ? 2 : 0) + Perks.partners(id, p.perks).length + (id === 'manh' || id === 'mau' ? 0.8 : 0) + Math.random() * 1.6;
      return list.map((id, k) => [worth(id), k]).sort((a, b) => b[0] - a[0])[0][1];
    }
    speedOf(p) { const h = this.hero[this.heroes.indexOf(p)]; return h ? {x: clamp(h.vx, -260, 260), y: clamp(h.vy, -260, 260)} : {x: 0, y: 0}; }
    standing() { return this.heroes.filter(h => h.alive); }
    nearest(p, range = Infinity, seen = false) {
      let best = null, far = range;
      for (const m of this.mobs) { const g = gap(p, m.p) - m.r; if (!m.up && !m.guarded && g < far && (!seen || this.clear(p, m.p, 5))) { far = g; best = m; } }
      return best;
    }

    // ---- Hooks from the engine
    // A blow on its way to player i: returns the damage that is left, or false for none at all.
    incoming(p, i, attacker, amount, opts) {
      if (i < this.first) {
        if (attacker >= this.first && Math.random() < 0.15 * this.count(p, 'ne')) { this.e.emit('ne', p, i); p.invuln = Math.max(p.invuln, 0.3); return false; }
        return amount;
      }
      const m = this.mobs.find(q => q.slot === i);
      if (!m) return false;
      if (m.up || m.guarded && attacker >= 0) return false;
      const auto = opts.auto || opts.shot?.auto, by = attacker >= 0 && attacker < this.first ? this.s.players[attacker] : null;
      if (m.stone > 0) {   // Nghê Đá as a stone: every blow counts the same, however hard
        if (by && !opts.dot && !auto) { m.stone -= CHIP[by.tankId] || 1; this.e.emit('da', p, i); return 1; }
        return attacker >= 0 ? false : amount;
      }
      if (m.parry && by && !opts.dot && !auto) { m.provoked = by; this.e.emit('block', p, i); return false; }
      if (by && !opts.dot) {
        amount *= Perks.factor(this, by, attacker, m, auto && !opts.auto ? {...opts, auto: true} : opts) * (this.meals[attacker] === 'ot' ? 1.2 : 1);
        m.crit = !opts.auto && Math.random() < 0.2 * this.count(by, 'chi');
        if (m.crit) amount *= 2;
      }
      if (m.leader === 'day') amount *= 0.6;
      if (m.dazed) amount *= 1.5;
      else if (m.def.shell && !m.bare) amount *= m.def.shell;
      else if (m.def.plate && !opts.dot && p.act !== ACT.stun && !(p.recover > 0)) {
        // Armour plates in front: come from behind.
        const from = opts.shot ? Math.atan2(-opts.shot.vy, -opts.shot.vx) : attacker >= 0 ? Math.atan2(this.s.players[attacker].y - p.y, this.s.players[attacker].x - p.x) : null;
        if (from !== null && Math.abs(turn(from - p.a)) < m.def.plateArc) { amount *= m.def.plate; this.e.emit('giap', p, i); }
      }
      return Math.max(1, amount);
    }
    // A blow landed. `dealt` is what it really took.
    landed(p, i, attacker, dealt, opts) {
      if (i < this.first) {
        const h = this.hero[i];
        h.safe = 0;
        if (this.duel && !opts.dot) this.duel.hits++;
        if (p.perks.includes('gian') && !opts.dot) h.rage = this.clock + 4;
        if (!opts.dot) p.invuln = Math.max(p.invuln, RULES.grace);
        if (this.count(p, 'gai') && attacker >= this.first) {
          this.e.emit('gai', p, i);
          for (const m of [...this.mobs]) if (gap(m.p, p) < m.r + 78) this.e.damage(m.slot, i, 22);
        }
        return;
      }
      p.invuln = 0;
      if (attacker < 0 || attacker >= this.first) return;
      this.stats[attacker].dealt += dealt;
      const h = this.s.players[attacker], m = this.mobs.find(q => q.slot === i);
      if (m?.def.big === 2 && !m.broken) {
        // Plain blows wear the stance down too; three times as fast straight into its open mouth.
        const front = m.mouth && Math.abs(turn(Math.atan2(h.y - p.y, h.x - p.x) - p.a)) < 0.95;
        m.poise -= dealt / p.maxHp * 100 / STANCE.hits * (front ? 3 : m.heat > 0 ? 0.5 : 1) / (this.rule(6) ? 1.5 : 1);
        m.eased = 3;
        if (front && !m.fed) { m.fed = true; m.smart++; }
      }
      if (m && !opts.dot && !opts.auto && !opts.shot?.auto) Perks.struck(this, h, attacker, m, opts);
      if (!m || opts.dot || !p.alive) return;
      if (m.crit) { m.crit = false; this.e.emit('chi', p, i); }
      if (this.count(h, 'doc')) { p.poisonTime = 3; p.poisonTick = Math.min(p.poisonTick || 0.5, 0.5); p.poisonBy = attacker; }
      if (this.count(h, 'nang')) { p.slowTime = Math.max(p.slowTime || 0, 1.2); this.knock(m, Math.atan2(p.y - h.y, p.x - h.x), 260); }
      else this.knock(m, opts.shot ? Math.atan2(opts.shot.vy, opts.shot.vx) : Math.atan2(p.y - h.y, p.x - h.x), 90);
    }
    knock(m, a, v) { m.kx += Math.cos(a) * v * m.mass; m.ky += Math.sin(a) * v * m.mass; }
    // Player i is out of health.
    fell(p, i, attacker) {
      const s = this.s, e = this.e;
      if (i < this.first) {
        this.stats[i].falls++;
        Object.assign(p, {down: true, help: 0, recover: 0});
        return;
      }
      const k = this.mobs.findIndex(q => q.slot === i);
      if (k < 0) return;
      const [m] = this.mobs.splice(k, 1);
      m.drop(); m.free(); m.gone = true;
      p.away = true; p.mode = 0;
      const killer = attacker >= 0 && attacker < this.first ? s.players[attacker] : null;
      if (killer) {
        this.stats[attacker].kills++;
        if (this.count(killer, 'hut') && killer.alive) killer.hp = Math.min(killer.maxHp, killer.hp + 5 * this.count(killer, 'hut'));
        if (this.count(killer, 'no') && !m.def.big) { const at = {x: p.x, y: p.y}; this.later.push({t: 0.09, run: () => this.burst(at.x, at.y, 84, 24, attacker, 'no')}); }
        Perks.killed(this, killer, attacker, m);
        // One after another without a pause: a chain. Every eighth pays.
        this.ends.t = 2.6; s.dg.chain = Math.min(999, ++this.ends.n);
        if (this.ends.n % 8 === 0) { this.coins(p, 2 + this.floor); e.emit('chuoi', p, attacker, String(this.ends.n)); }
      }
      if (m.leader) {
        this.loot(p, 1); e.emit('haulanh', p, i);
        if (m.leader === 'nobung') {
          const at = {x: p.x, y: p.y}, hurt = 24 * SCALE.damage[this.floor - 1] * this.fierce;
          this.mark({k: 'circle', x: at.x, y: at.y, r: 104, d: 0.85});
          this.later.push({t: 0.85, run: () => this.boom(at.x, at.y, 104, hurt, 60 * SCALE.hp[this.floor - 1])});
        }
      }
      this.owing = (this.owing || 0) + (m.gold ?? m.def.gold) * RULES.pay / (1 + SCALE.partyCount * (this.party - 1)) * (killer && this.count(killer, 'xu') ? 2 : 1) * (this.pact === 'cuong' ? 2 : 1) * (m.leader ? 3 : 1);
      const paid = Math.floor(this.owing);
      this.owing -= paid;
      this.coins(p, paid);
      if (!m.def.big && Math.random() < 0.05) this.loot(p, 1);
      if (m.kind === 'nhot') for (let q = 0; q < 2; q++) this.spawn('nhotcon', p.x + (q ? 16 : -16), p.y + 4);
      if (m.kind === 'uop' && Math.random() < 0.35) for (let q = 0; q < 2; q++) this.spawn('hung', p.x + (q ? 12 : -12), p.y);
      if (m.def.big === 2) this.bossDown(m);
      if (m.def.big === 1 && this.fight?.k === 'elite') { this.owe(); this.loot(p, 1); this.loot(p, 1); }
      if (m.kind === 'ruong') { this.owe(); this.loot(p, 1); }
    }

    // ---- The boss's stance
    // Take n off it. `smart`: the party answered the boss's own question (counts for a medal).
    crack(m, n, smart = false) {
      if (m.def?.big !== 2 || m.gone || m.broken || !(m.poise > 0)) return;
      m.poise -= n / (this.rule(6) ? 1.5 : 1); m.eased = 3;
      if (smart) { m.smart++; this.e.emit('nutthe', m.p, m.slot); }
    }
    stance(m, dt) {
      const p = m.p, dg = this.s.dg, share = p.hp / p.maxHp;
      m.due = Math.max(m.stage, share > STAGES[0] ? 1 : share > STAGES[1] ? 2 : 3);
      if (m.heat > 0 && (m.heat -= dt) <= 0) m.heat = -1;   // -1: the furnace is about to blow
      if ((m.eased -= dt) <= 0) m.poise = Math.min(m.firm, m.poise + STANCE.back * dt);
      if (!m.up && !m.guarded && !m.broken) {
        if (m.poise <= 0) m.turnTo('fallen');
        else if (!m.dazed && m.due > m.stage) m.turnTo('change');
        else if (!m.dazed && m.heat > 0 && this.wet(p)) m.turnTo('quench');
      }
      dg.poise = m.broken ? 0 : clamp(Math.round(m.poise), 0, 100);
    }
    // It lies open: everybody's Q is ready for it.
    opened(m) {
      this.s.dg.hint = null;
      this.heroes.forEach((p, i) => { if (!p.alive) return; if (p.skillCd > 0) this.e.emit('qday', p, i); p.skillCd = 0; });
    }
    hint(id) {
      this.hinted[id] = (this.hinted[id] || 0) + 1;
      if (this.hinted[id] <= 3) this.s.dg.hint = {k: id, t: 3.4};
    }
    // A hero left the red at the last moment and was not hurt.
    slipped(p, i, m) {
      const h = this.hero[i];
      if (!p.alive || h.safe < 0.34 || this.clock < h.slip) return;
      h.slip = this.clock + 0.6; h.eyes = this.clock + 4;
      p.skillCd = Math.max(0, p.skillCd - 0.8);
      this.e.emit('nesat', p, i);
      if (m.by?.def.big === 2 && !m.by.gone) { this.crack(m.by, STANCE.near * (m.by.kind === 'tuongquan' ? 2 : 1)); this.hint('nesat'); }
    }

    // ---- What talents do to monsters
    hurt(m, by, amount) { if (!m.gone) this.e.damage(m.slot, by, amount * GROW[this.floor - 1], {auto: true}); }
    // Something of hero `by` goes off at a point. `look`: how it is drawn.
    burst(x, y, r, amount, by, look = 'lua') {
      this.e.emit('tl', {x, y}, by, look + ':' + Math.round(r));
      for (const m of [...this.mobs]) if (!m.up && Math.hypot(m.p.x - x, m.p.y - y) < r + m.r * 0.6) this.hurt(m, by, amount);
      this.crush(x, y, r * 0.6, by);
      if ((look === 'lua' || look === 'no') && this.s.players[by]?.perks?.includes('dau')) this.fire(x, y, Math.min(66, r * 0.7), 3, by);
    }
    puff(look, at, r, by) { this.e.emit('tl', at, by, look + ':' + Math.round(r)); }
    link(a, b, by) { this.e.emit('tia', a, by, Math.round(b.x) + ':' + Math.round(b.y)); }
    daze(at, r, t, by) {
      for (const m of this.mobs) {
        if (m.up || gap(m.p, at) > r + m.r * 0.6) continue;
        if (m.def.big) this.crack(m, 8); else m.p.recover = Math.max(m.p.recover || 0, t);
      }
    }
    // Ground of the heroes: it only touches monsters.
    zone(k, x, y, r, d, by) { if (this.s.marks.length < 46) { const m = this.mark({k, x, y, r, d}); Object.defineProperty(m, 'own', {value: by, enumerable: false}); } }
    fire(x, y, r, d, by) { this.zone('than', x, y, r, d, by); }
    slick(x, y, r, d, by) { this.zone('vet', x, y, r, d, by); }
    // Fire of a monster on the ground.
    burn(x, y, r, d, m) { this.mark({k: 'lua', x, y, r, d, by: m}); }

    // ---- Warnings and patches on the ground
    stepMarks(dt) {
      const s = this.s;
      for (const m of s.marks) {
        m.t += dt;
        if (m.k === 'goo' || m.k === 'luoi') { for (const h of this.heroes) if (h.alive && !h.air && gap(h, m) < m.r) h.slowTime = Math.max(h.slowTime || 0, 0.15); }
        else if (m.k === 'lua') this.heroes.forEach((h, i) => {
          if (!h.alive || h.air || h.skillTime > 0 || h.invuln > 0 || gap(h, m) > m.r + 4 || this.clock < (this.hero[i].burnt || 0)) return;
          this.hero[i].burnt = this.clock + 0.5;
          this.e.damage(i, m.by && !m.by.gone ? m.by.slot : -1, Math.round(6 * SCALE.damage[this.floor - 1] * this.fierce), {dot: true});
        });
        else if (m.k === 'than' || m.k === 'vet') { for (const q of [...this.mobs]) {
          if (q.up || q.gone || gap(q.p, m) > m.r + q.r * 0.6) continue;
          if (m.k === 'vet') q.p.slowTime = Math.max(q.p.slowTime || 0, 0.3);
          if (this.clock < (q[m.k] || 0)) continue;
          q[m.k] = this.clock + 0.45;
          this.hurt(q, m.own, m.k === 'vet' ? 4 : 7);
        } }
        else if (m.by?.def.big && (m.k === 'circle' || m.k === 'lane' || m.k === 'cone' || m.k === 'spear')) {
          if (!m.peek && m.d > 0.3 && m.d - m.t <= 0.26) m.peek = this.heroes.filter(h => h.alive && !h.air && inMark(m, h, 3));
          if (m.t >= m.d && !m.off && m.peek?.length) this.later.push({t: 0.12, run: () => { for (const h of m.peek) if (!inMark(m, h, -8) || h.skillTime > 0 || h.dash) this.slipped(h, this.heroes.indexOf(h), m); }});
        }
      }
      if (s.marks.some(m => m.t >= m.d)) s.marks = s.marks.filter(m => m.t < m.d);
    }

    // ---- Monsters: where they are, how they move, what they do
    spawn(kind, x, y, leader = '') {
      for (let i = this.first; i < this.s.players.length; i++) {
        if (this.s.players[i].alive || this.waiting.some(w => w.slot === i)) continue;
        const q = this.inside(x, y, MOBS[kind].r), m = new Mob(this, i, kind, q.x, q.y);
        this.mobs.push(m);
        if (leader) {
          Object.assign(m, {leader, r: Math.round(m.r * 1.25), mass: leader === 'day' ? 0 : m.mass * 0.4});
          m.p.r = m.r; m.p.lead = LEADERS.indexOf(leader); m.p.hp = m.p.maxHp = Math.round(m.p.maxHp * 2.2);
        }
        if (MOBS[kind].big === 2) this.s.dg.boss = i;
        return m;
      }
      return null;
    }
    // A warning on the ground, then the monster.
    raise(kind, near = null, lo = 0, hi = 0, leader = '') {
      if (this.mobs.length + this.waiting.length >= MOB_SLOTS - 3) return;
      const q = near ? this.somewhere(near, lo, hi) : this.somewhere(), w = {kind, x: q.x, y: q.y};
      this.waiting.push(w);
      this.mark({k: 'spawn', x: q.x, y: q.y, r: MOBS[kind].r + 8, d: RULES.spawn});
      const room = this.fight;
      this.later.push({t: RULES.spawn, run: () => { this.waiting = this.waiting.filter(o => o !== w); if (this.fight && this.fight === room) this.spawn(kind, q.x, q.y, leader); }});
    }
    // Take a monster off the board without anybody having beaten it.
    remove(m) {
      const k = this.mobs.indexOf(m);
      if (k < 0) return;
      this.mobs.splice(k, 1); m.drop(); m.free(); m.gone = true;
      Object.assign(m.p, {alive: false, away: true, hp: 0, mode: 0});
    }
    solids() {
      // The blocks and standing props of the fight room, as rectangles.
      if (this.solidKey !== this.s.dg.gone + this.fight?.n) {
        this.solidKey = this.s.dg.gone + this.fight?.n;
        const r = this.fight, s = this.s;
        this.solidList = r ? s.walls.filter(w => (w.k === 'b' || w.k === 'p') && w.x > r.x0 * T - 1 && w.x < (r.x1 + 1) * T && w.y > r.y0 * T - 1 && w.y < (r.y1 + 1) * T) : [];
        this.field.clear();
        this.openCells = null;
      }
      return this.solidList;
    }
    // The nearest place to (x, y) in the fight room where a body of radius r fits.
    inside(x, y, r) {
      const room = this.fight || this.rooms[0], q = {x, y};
      for (let n = 0; n < 3; n++) {
        q.x = clamp(q.x, room.x0 * T + 8 + r, (room.x1 + 1) * T - 8 - r);
        q.y = clamp(q.y, room.y0 * T + 8 + r, (room.y1 + 1) * T - 8 - r);
        let moved = false;
        for (const w of this.solids()) {
          const dx = q.x - clamp(q.x, w.x, w.x + w.w), dy = q.y - clamp(q.y, w.y, w.y + w.h), dd = dx * dx + dy * dy;
          if (dd >= r * r) continue;
          moved = true;
          if (!dd) {
            const l = q.x - w.x, rr = w.x + w.w - q.x, t = q.y - w.y, b = w.y + w.h - q.y, least = Math.min(l, rr, t, b);
            if (least === l) q.x = w.x - r; else if (least === rr) q.x = w.x + w.w + r; else if (least === t) q.y = w.y - r; else q.y = w.y + w.h + r;
          } else { const k = r / Math.sqrt(dd) - 1; q.x += dx * k; q.y += dy * k; }
        }
        if (!moved) break;
      }
      return q;
    }
    // Where a hero the room moves by itself lands. Between a crate and the wall there is no way to
    // squeeze out (the two push against each other), so then it is the nearest open cell.
    landing(x, y) {
      const q = this.inside(x, y, HERO + 1);
      if (!this.solids().some(w => Math.hypot(q.x - clamp(q.x, w.x, w.x + w.w), q.y - clamp(q.y, w.y, w.y + w.h)) < HERO)) return q;
      return this.freeCells().reduce((best, c) => !best || gap(c, q) < gap(best, q) ? c : best, null) || this.middleOf(this.fight || this.rooms[0]);
    }
    // The cells of the room with nothing in them.
    freeCells() {
      const r = this.fight || this.rooms[0];
      this.solids();
      if (!this.openCells) {
        this.openCells = [];
        const spiky = new Set(this.plan.spikes.map(([x, y]) => x + ',' + y));
        for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) {
          const c = {x: (x + 0.5) * T, y: (y + 0.5) * T};
          if (this.s.terrain[x + y * COLS] === 'w' || spiky.has(x + ',' + y)) continue;
          if (this.solidList.some(w => c.x > w.x - 26 && c.x < w.x + w.w + 26 && c.y > w.y - 26 && c.y < w.y + w.h + 26)) continue;
          this.openCells.push(c);
        }
      }
      return this.openCells;
    }
    // An open spot of the room away from the heroes (or lo..hi px from `near`).
    somewhere(near = null, lo = 0, hi = 0) {
      const r = this.fight || this.rooms[0], cells = this.freeCells();
      let best = null, score = -Infinity;
      for (let n = 0; n < 14; n++) {
        const c = pick(cells.length ? cells : [this.middleOf(r)]), q = {x: c.x + roll(-14, 14), y: c.y + roll(-14, 14)};
        const g = Math.min(...this.heroes.map(h => h.alive ? gap(h, q) : 999));
        let v = Math.min(g, 260) + Math.random() * 60 - (g < 150 ? 300 : 0);
        for (const w of this.waiting) if (gap(w, q) < 60) v -= 80;
        if (near) { const d = gap(near, q); v = -Math.abs(d - (lo + hi) / 2) - (g < 90 ? 300 : 0) + Math.random() * 30; }
        if (v > score) { score = v; best = q; }
      }
      return best;
    }
    wet(p) { return this.s.terrain[Math.floor(p.x / T) + Math.floor(p.y / T) * COLS] === 'w'; }
    clear(p, q, r) { return Engine.kit.trace(this.s.walls, p, q.x - p.x, q.y - p.y, r).fraction === 1; }
    reach(p, a, length, r) { return Engine.kit.trace(this.s.walls, p, Math.cos(a) * length, Math.sin(a) * length, r).fraction * length; }
    // Steps to a hero's cell from every cell of the fight room, walking round blocks and props.
    fieldTo(hero) {
      const r = this.fight, w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1;
      const cx = clamp(Math.floor(hero.x / T) - r.x0, 0, w - 1), cy = clamp(Math.floor(hero.y / T) - r.y0, 0, h - 1), key = cx + cy * w;
      this.solids();
      let f = this.field.get(key);
      if (f) return f;
      if (this.field.size > 60) this.field.clear();
      const cost = new Float32Array(w * h).fill(1);
      for (const b of this.solidList) for (let y = Math.floor(b.y / T); y <= Math.floor((b.y + b.h - 1) / T); y++) for (let x = Math.floor(b.x / T); x <= Math.floor((b.x + b.w - 1) / T); x++) {
        if (x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) cost[x - r.x0 + (y - r.y0) * w] = 0;
      }
      f = new Int16Array(w * h).fill(999); f[key] = 0;
      const queue = [key];
      for (let n = 0; n < queue.length; n++) {
        const c = queue[n], x = c % w, y = Math.floor(c / w);
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + a, ny = y + b, k = nx + ny * w;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h || !cost[k] || f[k] !== 999) continue;
          f[k] = f[c] + 1; queue.push(k);
        }
      }
      this.field.set(key, f);
      return f;
    }
    way(m, t) {
      const p = m.p, r = this.fight;
      if (!r) return Math.atan2(t.y - p.y, t.x - p.x);
      if (this.clock >= (m.wayTime || 0)) {
        m.wayTime = this.clock + 0.12;
        m.straight = this.clear(p, t, m.r * 0.92);
      }
      if (m.straight) return Math.atan2(t.y - p.y, t.x - p.x);
      const f = this.fieldTo(t), w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1;
      const cx = clamp(Math.floor(p.x / T) - r.x0, 0, w - 1), cy = clamp(Math.floor(p.y / T) - r.y0, 0, h - 1);
      const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 999 : f[x + y * w];
      let best = null, low = at(cx, cy) === 999 ? 1000 : at(cx, cy) + 0.5;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        if (dx && dy && (at(cx + dx, cy) === 999 || at(cx, cy + dy) === 999)) continue;
        const v = at(cx + dx, cy + dy) + (dx && dy ? 0.4 : 0);
        if (v < low) { low = v; best = [cx + dx, cy + dy]; }
      }
      if (!best) return Math.atan2(t.y - p.y, t.x - p.x);
      return Math.atan2((r.y0 + best[1] + 0.5) * T - p.y, (r.x0 + best[0] + 0.5) * T - p.x);
    }

    stepMobs(dt) {
      const e = this.e;
      for (const m of [...this.mobs]) {
        if (m.gone) continue;
        const p = m.p;
        m.age += dt;
        if (m.def.big === 2) this.stance(m, dt);
        if (m.leader === 'bay' && !m.cried && p.hp < p.maxHp * 0.55) { m.cried = true; m.call(FLOORS[this.floor - 1].nest, 3); }
        // Rối Sư and shields can stop a small one for a moment; it goes on where it was.
        if (p.recover > 0 && !m.def.big) { m.vx = m.vy = 0; p.act = ACT.stun; }
        else m.gen.next();
        if (m.gone) continue;
        if (!m.up) {
          const x = p.x + (m.vx + m.kx) * dt, y = p.y + (m.vy + m.ky) * dt, q = this.inside(x, y, m.r);
          m.stuck = Math.hypot(q.x - x, q.y - y) > 0.4;
          p.x = q.x; p.y = q.y;
        }
        const fade = Math.exp(-9 * dt);
        m.kx *= fade; m.ky *= fade;
        m.bump -= dt;
      }
      // Bodies: monsters slide apart, light ones give way to heroes.
      for (let a = 0; a < this.mobs.length; a++) {
        const m = this.mobs[a], p = m.p;
        if (m.up) continue;
        for (let b = a + 1; b < this.mobs.length; b++) {
          const n = this.mobs[b], q = n.p, need = (m.r + n.r) * 0.9, dx = q.x - p.x, dy = q.y - p.y, g = Math.hypot(dx, dy) || 1;
          if (g >= need || n.up) continue;
          const push = (need - g) * Math.min(1, dt * 14), share = m.r * m.r / (m.r * m.r + n.r * n.r);
          p.x -= dx / g * push * (1 - share); p.y -= dy / g * push * (1 - share); q.x += dx / g * push * share; q.y += dy / g * push * share;
        }
        for (const h of this.heroes) {
          if (!h.alive || h.air) continue;
          const dx = h.x - p.x, dy = h.y - p.y, g = Math.hypot(dx, dy) || 1, need = m.r + HERO - 2;
          if (g >= need) continue;
          if (m.def.touch && m.bump <= 0 && p.act !== ACT.rise && !m.dazed && !m.guarded && !(p.recover > 0)) { m.bump = 0.55; this.strike(h, m, m.def.touch, {knock: 26, a: Math.atan2(dy, dx)}); }
          if (h.dash || h.skillTime > 0) continue;   // rolling and dashing slip through
          const push = need - g, light = m.def.big ? 0 : 0.6 * m.mass;
          p.x -= dx / g * push * light; p.y -= dy / g * push * light;
          this.push(h, Math.atan2(dy, dx), push * (1 - light));
        }
      }
    }
    push(h, a, d) {
      if (d <= 0) return;
      const kit = Engine.kit, dx = Math.cos(a) * d, dy = Math.sin(a) * d, f = kit.trace(this.s.walls, h, dx, dy, HERO).fraction;
      h.x += dx * f; h.y += dy * f;
      kit.separateFromWalls(h, this.s.walls);
      const i = this.heroes.indexOf(h);
      if (this.hero[i]) this.hero[i].prev = null;
    }

    // ---- Blows and shots of monsters
    strike(h, m, amount, {knock = 0, a = 0} = {}) {
      const i = this.heroes.indexOf(h);
      if (!this.e.damage(i, m.slot, Math.round(amount * m.power), {from: m.p})) return false;
      if (m.leader === 'khat' && !m.gone) m.p.hp = Math.min(m.p.maxHp, Math.round(m.p.hp + m.p.maxHp * 0.1));
      if (knock && h.alive) this.push(h, a, knock);
      return true;
    }
    circle(m, x, y, r, amount, knock) {
      return this.heroes.filter(h => h.alive && !h.air && Math.hypot(h.x - x, h.y - y) < r + 6 && this.strike(h, m, amount, {knock, a: Math.atan2(h.y - y, h.x - x)}));
    }
    lane(m, x, y, a, length, half, amount, knock) {
      const c = Math.cos(a), s = Math.sin(a);
      return this.heroes.filter(h => {
        const u = (h.x - x) * c + (h.y - y) * s, v = (h.y - y) * c - (h.x - x) * s;
        return h.alive && !h.air && u > -8 && u < length + 8 && Math.abs(v) < half + 9 && this.strike(h, m, amount, {knock, a});
      });
    }
    cone(m, x, y, a, r, arc, amount, knock) {
      return this.heroes.filter(h => {
        const to = Math.atan2(h.y - y, h.x - x), g = Math.hypot(h.x - x, h.y - y);
        return h.alive && !h.air && g < r + 8 && (g < m.r + 6 || Math.abs(turn(to - a)) < arc) && this.strike(h, m, amount, {knock, a: to});
      });
    }
    shot(m, x, y, a, speed, damage, style, rad, life) {
      const s = this.s;
      if (s.bullets.length >= MAX_FOES) return;
      s.bullets.push({id: ++this.e.serial, x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, owner: m.slot, age: 0, bounces: 0, maxBounces: 0,
        dmg: Math.round(damage), life, foe: STYLES.indexOf(style) + 1, rad});
    }
    mark(m) {
      const s = this.s;
      m = {id: ++this.serial, a: 0, l: 0, r: 0, w: 0, t: 0, ...m};
      if (s.marks.length < 60) s.marks.push(m);
      Object.defineProperty(m, 'by', {value: m.by, enumerable: false});
      return m;
    }
    // Something falls on (x, y) after t seconds: an urn, a stalactite, a stamp.
    lob(m, x, y, r, t, amount, after = null, sound = 'roi') {
      this.mark({k: 'circle', x, y, r, d: t, by: m, l: sound === 'dap' ? 0 : 1});
      const room = this.fight;
      this.later.push({t, run: () => {
        if (this.fight !== room || !room) return;
        this.circle(m, x, y, r, amount, 30);
        this.crush(x, y, r * 0.7);
        this.e.emit(sound, {x, y}, m.slot);
        after?.();
      }});
    }
    // Spears across the whole room, every other lane.
    volley(m, across, odd, t, amount) {
      const r = this.fight;
      if (!r) return;
      const x0 = r.x0 * T + 8, y0 = r.y0 * T + 8, w = (r.x1 - r.x0 + 1) * T - 16, h = (r.y1 - r.y0 + 1) * T - 16, wide = 96, n = Math.floor((across ? h : w) / wide);
      const step = (across ? h : w) / n;
      for (let k = 0; k < n; k++) {
        if (k % 2 !== (odd ? 1 : 0)) continue;
        const c = (k + 0.5) * step, lane = across ? {x: x0, y: y0 + c, a: 0, l: w} : {x: x0 + c, y: y0, a: Math.PI / 2, l: h};
        this.mark({k: 'spear', ...lane, r: step / 2 - 6, d: t, by: m});
        this.later.push({t, run: () => { if (this.fight === r) this.lane(m, lane.x, lane.y, lane.a, lane.l, step / 2 - 6, amount, 0); }});
      }
      this.later.push({t, run: () => this.e.emit('dam', this.middleOf(r), m.slot)});
    }
    // A blast that hurts heroes and monsters alike.
    boom(x, y, r, hero, mob, m = null, by = -1) {
      this.e.emit('boom', {x, y}, by, r === RULES.barrel.radius ? 'thung' : '');  // the picture is as wide as the blast
      for (const h of this.heroes) if (h.alive && !h.air && Math.hypot(h.x - x, h.y - y) < r + 6) {
        if (m) this.strike(h, m, hero / m.power, {knock: 40, a: Math.atan2(h.y - y, h.x - x)});
        else this.e.damage(this.heroes.indexOf(h), -1, hero);
      }
      for (const q of [...this.mobs]) if (q !== m && Math.hypot(q.p.x - x, q.p.y - y) < r + q.r * 0.6) this.e.damage(q.slot, by, mob);
      this.crush(x, y, r * 0.85, by);
      if (this.s.players[by]?.perks?.includes('dau')) this.fire(x, y, 62, 3, by);
    }
    // No more monster shots in the air.
    hush() { this.s.bullets = this.s.bullets.filter(b => !b.foe); }

    // ---- Crates, barrels, spikes
    // Break the props within r px of a point.
    crush(x, y, r, by = -1) {
      this.plan.props.forEach((p, k) => {
        if (this.s.dg.gone[k] === '1') return;
        const dx = x - clamp(x, p.x, p.x + p.w), dy = y - clamp(y, p.y, p.y + p.h);
        if (dx * dx + dy * dy <= r * r) this.smash(k, by);
      });
    }
    // Barrels (or crates) of the fight room come back: a ring on the ground first.
    restock(kind) {
      const s = this.s, room = this.fight;
      this.plan.props.forEach((p, k) => {
        if (!room || p.k !== kind || p.room !== room.n || s.dg.gone[k] !== '1') return;
        const mid = {x: p.x + p.w / 2, y: p.y + p.h / 2};
        this.mark({k: 'spawn', x: mid.x, y: mid.y, r: 26, d: 1.1});
        this.later.push({t: 1.1, run: () => {
          if (this.fight !== room || this.heroes.some(h => h.alive && gap(h, mid) < 46) || this.mobs.some(m => gap(m.p, mid) < m.r + 30)) return;
          s.dg.gone = s.dg.gone.slice(0, k) + '0' + s.dg.gone.slice(k + 1);
          sync(s); this.e.emit('roi', mid, -1);
        }});
      });
    }
    // Pulled into a boss's mouth: gone without a bang.
    swallow(k, m) { this.smash(k, -1, true); this.e.emit('nuot', m, -1); }
    smash(k, by = -1, quiet = false) {
      const s = this.s, dg = s.dg, plan = this.plan, p = plan.props[k];
      if (dg.gone[k] === '1') return;
      dg.gone = dg.gone.slice(0, k) + '1' + dg.gone.slice(k + 1);
      sync(s);
      const mid = {x: p.x + p.w / 2, y: p.y + p.h / 2};
      // The bots' routes may cross its cell from now on.
      const links = this.e.links, cell = Math.floor(mid.x / T) + Math.floor(mid.y / T) * COLS, r = plan.rooms[p.room];
      for (const d of [1, -1, COLS, -COLS]) {
        const q = cell + d, x = q % COLS, y = Math.floor(q / COLS);
        if (x < r.x0 || x > r.x1 || y < r.y0 || y > r.y1 || !this.clear(mid, {x: (x + 0.5) * T, y: (y + 0.5) * T}, 4)) continue;
        if (!links[cell].includes(q)) links[cell].push(q);
        if (!links[q].includes(cell)) links[q].push(cell);
      }
      if (quiet) return;
      if (p.k === 'barrel') this.later.push({t: 0.12, run: () => this.boom(mid.x, mid.y, RULES.barrel.radius, RULES.barrel.hero, RULES.barrel.mob * SCALE.hp[this.floor - 1], null, by)});
      else {
        this.e.emit('thung', mid, by);
        const luck = Math.random();
        if (luck < 0.3) this.coins(mid, 1); else if (luck < 0.35) this.loot(mid, 1);
      }
    }
    // A shot stopped at a wall: was it a prop? Hero shots break it.
    shotAtWall(b) {
      if (b.foe) return false;
      let hit = false;
      this.plan.props.forEach((p, k) => {
        if (this.s.dg.gone[k] !== '1' && b.x > p.x - 9 && b.x < p.x + p.w + 9 && b.y > p.y - 9 && b.y < p.y + p.h + 9) { this.smash(k, b.owner); hit = true; }
      });
      return hit;
    }
    // Swords break props too: which of a hero's moves do, and how far they reach.
    heard(type, at, i) {
      if (this.plan && i >= 0 && i < this.first) Perks.heard(this, type, at, i);
      const r = {cut: 46, spin: 58, slash: 50, cleave: 64, excalibur: 60, slam: 80, drillSlam: 84, dashCut: 40, blast: 44, droneDown: 80, puppetSlash: 46, wave: 90, orbitFan: 60}[type];
      if (!r || i < 0 || i >= this.first || !this.plan) return;
      const p = this.s.players[i], reach = type === 'cut' || type === 'slash' || type === 'cleave' || type === 'puppetSlash';
      this.crush(at.x + (reach ? Math.cos(p.a) * 26 : 0), at.y + (reach ? Math.sin(p.a) * 26 : 0), r, i);
    }
    spikes() {
      const s = this.s, up = spikePhase(s.time) === 2;
      if (up && !this.spikeUp) {
        const cells = new Set(this.plan.spikes.map(([x, y]) => x + y * COLS));
        const on = p => cells.has(Math.floor(p.x / T) + Math.floor(p.y / T) * COLS);
        if (this.plan.spikes.length && this.standing().some(h => this.plan.spikes.some(([x, y]) => gap(h, {x: x * T, y: y * T}) < 420))) this.e.emit('chong', this.standing()[0], -1);
        this.hurtUp = new Set();
        this.onSpike = on;
      }
      this.spikeUp = up;
      if (!up || !this.onSpike) return;
      this.heroes.forEach((h, i) => { if (h.alive && !h.air && !(h.skillTime > 0) && !this.hurtUp.has(h) && this.onSpike(h)) { this.hurtUp.add(h); this.e.damage(i, -1, RULES.spike.hero * SCALE.damage[this.floor - 1]); } });
      for (const m of [...this.mobs]) if (!m.up && !m.def.fly && !m.def.big && !this.hurtUp.has(m) && this.onSpike(m.p)) { this.hurtUp.add(m); this.e.damage(m.slot, -1, RULES.spike.mob * SCALE.hp[this.floor - 1]); }
    }

    // ---- Rooms: shut, fight, open
    setDoors(room, shut) {
      const dg = this.s.dg, list = [...dg.shut];
      for (const k of room.doors) list[k] = shut ? '1' : '0';
      dg.shut = list.join('');
      sync(this.s);
      if (room.doors.length) this.e.emit(shut ? 'cong' : 'mocong', this.middleOf(room), room.n);
    }
    stepRooms(dt) {
      const s = this.s, dg = s.dg;
      if (this.fight) return this.stepFight(dt);
      const lead = this.standing();
      for (const h of lead) {
        const r = this.roomAt(h);
        if (r && !r.visited) { r.visited = true; this.look(); }
        if (r) dg.room = r.n;
        // Well inside a room with monsters: the gates fall.
        if (r?.state === 'new' && this.roomAt(h, 46) === r) return this.startFight(r, h);
      }
    }
    // `ambush`: waves (lists of kinds) for a room that has no fight of its own.
    startFight(r, h, ambush = null) {
      const s = this.s, dg = s.dg;
      this.fight = r; r.state = 'fight'; r.visited = true; dg.room = r.n;
      this.solidKey = null;
      this.look();
      // Nobody is left outside: friends come in with the one who opened the door.
      this.heroes.forEach((p, k) => {
        if (p === h || this.roomAt(p, 24) === r) return;
        const a = Math.atan2(h.y - (r.y0 + r.y1 + 1) / 2 * T, h.x - (r.x0 + r.x1 + 1) / 2 * T) + Math.PI + (k - this.party / 2) * 0.7;
        const q = this.landing(h.x + Math.cos(a) * 46, h.y + Math.sin(a) * 46);
        this.e.emit('keo', p, k);
        p.x = q.x; p.y = q.y; this.hero[k].prev = null;
        if (p.puppet) { p.puppet.x = q.x; p.puppet.y = q.y; }
      });
      this.setDoors(r, true);
      this.heroes.forEach((p, i) => { if (p.alive && this.count(p, 'khien') && !p.power) { p.power = 'shield'; p.powerTime = 60; } });
      this.tokens = 1 + this.party + (this.floor > 1 ? 1 : 0);
      const look = FLOORS[this.floor - 1], depth = r.depth;
      this.waves = []; this.chief = -1;
      if (r.k === 'boss') {
        const mid = this.middleOf(r), boss = this.plan.boss, def = MOBS[boss];
        this.later.push({t: 0.2, run: () => this.spawn(boss, mid.x, mid.y - 60)});
        dg.intro = {t: 2.8, name: def.name, title: def.title, k: boss};
        dg.wave = [1, 1]; dg.poise = 100; dg.stage = 1;
        this.duel = {start: this.clock + 2.8, falls: this.stats.reduce((n, q) => n + q.falls, 0), hits: 0};
        this.pause = 0.4;
        this.e.emit('boss', mid, -1);
        return;
      }
      const many = (1 + SCALE.partyCount * (this.party - 1)) * (this.rule(7) ? 1.2 : 1) * (this.pact === 'dong' ? 1.4 : 1);
      const pool = [...look.mobs.slice(0, clamp(1 + depth, 2, 4)), ...(this.floor > 1 ? look.old : [])];
      const compose = budget => {
        const list = [], kinds = shuffle([...pool]).slice(0, 2 + rand(2));
        if (!kinds.some(k => MOBS[k].speed > 90 || k === 'nhot' || k === 'huc')) kinds.push(look.mobs[0]);
        while (budget > 0.3) { const k = pick(kinds); list.push(k); budget -= MOBS[k].cost; if (k === 'hung') { list.push(k, k); budget -= 2 * MOBS[k].cost; } }
        return list;
      };
      if (ambush) this.waves = ambush.map(list => list.length ? list : compose(3 * many));
      else if (r.k === 'elite') {
        this.waves.push([look.elite, ...compose(1.6 * many)]);
        dg.intro = {t: 1.6, name: MOBS[look.elite].name, title: 'Tinh anh', k: look.elite};
        this.e.emit('boss', this.middleOf(r), -1);
      } else {
        const trial = r.k === 'trial', waves = trial ? 3 : depth < 2 ? 2 : 3;
        for (let k = 0; k < waves; k++) this.waves.push(compose((3.2 + 0.4 * depth + 0.4 * k) * many * (trial ? 1.3 : 1)));
        // Sometimes the room is a nest: the sooner the two nests are broken, the fewer come out.
        if (!trial && depth >= 2 && Math.random() < 0.4) this.waves[1] = ['o', 'o', ...compose(1.8 * many)];
        // Some rooms have a pack leader in the last wave.
        if (this.rule(2) || Math.random() < (this.floor > 1 ? 0.4 : depth > 1 ? 0.25 : 0)) this.chief = waves - 1;
      }
      dg.wave = [0, this.waves.length];
      this.pause = 0.55;
    }
    stepFight(dt) {
      const s = this.s, dg = s.dg, r = this.fight;
      // A blink or a leap that ended behind the gates: back into the room.
      this.heroes.forEach((p, i) => {
        if (p.air || this.roomAt(p) === r) return;
        const q = this.landing(p.x, p.y);
        this.e.emit('keo', p, i);
        p.x = q.x; p.y = q.y; p.shadowTime = 0; this.hero[i].prev = null;
      });
      if ((this.pause -= dt) > 0) return;
      const left = this.mobs.length + this.waiting.length;
      if (this.waves.length) {
        this.patience = left ? (this.patience ?? 16) - dt : 0;
        if (left <= (dg.wave[0] ? this.party > 1 ? 2 : 1 : 0) || this.patience <= 0) {
          const chief = dg.wave[0] === this.chief;
          this.waves.shift().forEach((kind, k) => this.raise(kind, null, 0, 0, chief && !k && kind !== 'o' ? pick(LEADERS.slice(1)) : ''));
          dg.wave[0]++;
          this.pause = RULES.spawn + 0.25; this.patience = 16;
          if (dg.wave[0] > 1) this.e.emit('dot', this.middleOf(r), -1);
        }
        return;
      }
      if (left || this.later.some(j => j.hold)) return;
      this.clearRoom();
    }
    clearRoom() {
      const s = this.s, dg = s.dg, r = this.fight, mid = this.middleOf(r);
      r.state = 'done'; this.fight = null; this.duel = null; dg.cleared++;
      this.solidKey = null;
      this.hush(); s.marks = [];
      this.setDoors(r, false);
      this.look();
      this.e.emit('sach', mid, -1);
      this.heroes.forEach((p, i) => {
        if (p.power === 'shield') { p.power = ''; p.powerTime = 0; }
        if (p.alive) p.hp = Math.min(p.maxHp, Math.round(p.hp + p.maxHp * RULES.heal * (this.rule(4) ? 0.5 : 1) * (this.meals[i] === 'chao' ? 2 : 1)));
        else this.getUp(p, i, RULES.clearHp);
      });
      this.sweep = 1;   // coins fly to the heroes
      // The pay: a chest after a trial, a captain, the boss and most fights.
      if (r.k === 'trial') { this.owe(); this.chest(mid, 14 + 4 * this.floor); }
      else if (r.k === 'elite') this.chest(mid, 10 + 4 * this.floor);
      else if (r.k === 'fight' && Math.random() < 0.7) this.chest(mid, 6 + 3 * this.floor);
      else if (r.k === 'event' && this.plan.ev === 'tu') this.freed(mid);
    }
    // The cage is open. Everybody in it has something to give, and remembers the way to the inn.
    freed(at) {
      const dg = this.s.dg, id = dg.folk;
      dg.saved = id;
      this.e.emit('cuunguoi', at, -1, id);
      if (id === 'bep') this.heroes.forEach((p, i) => { this.hero[i].extraHp += 20; this.refit(p, i); if (p.alive) p.hp = p.maxHp; });
      else if (id === 'tho') this.owe();
      else this.coins(at, 14 + 8 * this.floor);
      if (id === 'khach') { this.loot(at, 1); this.loot(at, 1); }
    }
    // One of the stalls of an event room was touched by hero `by`.
    event(g, by) {
      const dg = this.s.dg, p = this.heroes[by], h = this.hero[by], kin = this.s.shop.filter(q => GOODS[q.id].event === GOODS[g.id].event);
      if (g.id === 'tay') {
        h.traded = this.floor; h.thin *= 0.8; this.refit(p, by); h.owed++;
        if (this.hero.every(q => q.traded === this.floor)) g.sold = true;
        return;
      }
      for (const q of kin) q.sold = true;   // one choice
      if (g.id === 'uong') this.heroes.forEach(q => { if (q.alive) { q.hp = q.maxHp; q.armor = q.maxArmor; } });
      if (g.id === 'mang') this.heroes.forEach((q, i) => { this.hero[i].extraHp += 20; this.refit(q, i); });
      if (g.id === 'yen') this.heroes.forEach(q => { if (q.alive) q.hp = Math.min(q.maxHp, Math.round(q.hp + q.maxHp * 0.3)); });
      if (g.id === 'cuong') { this.pact = dg.pact = 'cuong'; this.fierce = this.anger * 1.3; }
      if (g.id === 'dong') this.pact = dg.pact = 'dong';
      if (g.id === 'cui') this.startFight(this.rooms.find(r => r.k === 'event'), p, [[], []]);
    }
    chest(at, coins) { this.s.chests.push({id: ++this.e.serial, x: at.x, y: at.y, opened: false, k: 'xu', n: coins}); }
    bossDown(m) {
      const s = this.s, dg = s.dg;
      dg.boss = -1; dg.hint = null;
      this.judge(m);
      for (const q of [...this.mobs]) this.e.damage(q.slot, -1, 99999, {base: true, pierceArmor: true});
      this.waiting = []; this.waves = [];
      this.hush(); s.marks = [];
      this.e.emit('haboss', m.p, m.slot);
      if (this.floor >= s.target) { this.win = 3.2; return; }
      this.owe(this.pact === 'dong' ? 2 : 1);
      for (const h of this.hero) if (Object.values(TALENTS).some(q => q.boss === m.kind)) h.relic = m.kind;
      for (const p of this.heroes) p.reroll = Math.min(3, p.reroll + 1);
      const mid = this.middleOf(this.fight);
      dg.stairs = {x: mid.x, y: mid.y, p: 0};
      this.loot(m.p, 1); this.loot(m.p, 1);
    }

    // Which medals this fight earned, as bits (Bosses.DEEDS).
    judge(m) {
      const f = this.duel || {start: this.clock, falls: 0, hits: 0}, [base, more] = STANCE.par;
      const time = this.clock - f.start, falls = this.stats.reduce((n, q) => n + q.falls, 0) - f.falls;
      const bits = 1 + (time <= base + more * (this.party - 1) + 12 * (this.floor - 1) ? 2 : 0) + (falls ? 0 : 4) + (m.smart >= 3 ? 8 : 0) + (f.hits <= 3 * this.party ? 16 : 0);
      this.s.dg.deeds.push([m.kind, bits, Math.round(time)]);
    }

    // ---- Coins, hearts, chests
    coins(at, n) {
      const s = this.s;
      n = Math.round(n);
      while (n > 0) {
        const v = Math.min(n, n > 12 ? 5 : n > 5 ? 2 : 1);
        n -= v;
        if (s.loot.length > 44) { s.dg.coins += v; continue; }
        this.loot(at, 0, v);
      }
    }
    loot(at, k, v = 1) {
      const a = Math.random() * TAU, d = roll(40, 150);
      const o = {id: ++this.serial, x: at.x, y: at.y, k};
      Object.defineProperty(o, 'v', {value: v, enumerable: false});
      Object.defineProperty(o, 'm', {value: {vx: Math.cos(a) * d, vy: Math.sin(a) * d, t: 0}, enumerable: false});
      this.s.loot.push(o);
    }
    stepLoot(dt) {
      const s = this.s, dg = s.dg;
      if (this.sweep > 0 && !s.loot.some(o => !o.k)) this.sweep = 0;
      if (s.loot.length) s.loot = s.loot.filter(o => {
        const m = o.m;
        m.t += dt;
        let best = null, far = this.sweep && !o.k ? 1e9 : 120;
        for (const h of this.heroes) { const g = gap(h, o); if (h.alive && g < far && !(o.k && h.hp >= h.maxHp && !(h.perks.includes('bung') && (this.hero[this.heroes.indexOf(h)].fat || 0) < 6))) { far = g; best = h; } }
        if (best && m.t > 0.35) {
          const v = 260 + m.t * 160;
          if (far < 22) {
            if (o.k) {
              const i = this.heroes.indexOf(best), h = this.hero[i];
              if (best.perks.includes('bung') && (h.fat || 0) < 6) { h.fat = (h.fat || 0) + 1; h.extraHp += 8; this.refit(best, i); }
              best.hp = Math.min(best.maxHp, best.hp + Math.round(best.maxHp * (this.meals[i] === 'chao' ? 0.1 : 0.2)));
              this.e.emit('tim', best, i);
            }
            else { dg.coins += o.v; this.e.emit('xu', best, this.heroes.indexOf(best)); }
            return false;
          }
          o.x += (best.x - o.x) / far * v * dt; o.y += (best.y - o.y) / far * v * dt;
          return true;
        }
        if (Math.abs(m.vx) + Math.abs(m.vy) < 1) return true;   // lies still
        const f = Engine.kit.trace(s.walls, o, m.vx * dt, m.vy * dt, 6).fraction, drag = Math.exp(-5 * dt);
        o.x += m.vx * dt * f; o.y += m.vy * dt * f; m.vx *= drag; m.vy *= drag;
        return true;
      });
      for (const c of s.chests) {
        if (c.opened) continue;
        const i = this.heroes.findIndex(h => h.alive && !h.air && gap(h, c) < 40);
        if (i < 0) continue;
        if (this.fight) continue;
        c.opened = true;
        if (c.k === 'gia') {   // it had teeth
          const room = this.roomAt(c), p = this.heroes[i];
          s.chests = s.chests.filter(q => q !== c);
          this.push(p, Math.atan2(p.y - c.y, p.x - c.x), 70);
          this.startFight(room, p, [['ruong']]);
          this.waves = []; s.dg.wave = [1, 1]; this.pause = 0.6;
          this.spawn('ruong', c.x, c.y);
          this.e.emit('ruongdoi', c, i);
          break;
        }
        this.e.emit('chest', c, i);
        if (c.k === 'tai') { this.owe(); this.coins(c, 8 + 4 * this.floor); }
        else this.coins(c, c.n || 8);
        if (Math.random() < 0.5) this.loot(c, 1);
        this.sweep = 1;
      }
    }

    // ---- Shop
    stepShop(dt) {
      const dg = this.s.dg;
      for (const g of this.s.shop) {
        if (g.sold) continue;
        const by = this.heroes.findIndex((h, i) => h.alive && gap(h, g) < RULES.buyReach && !(g.id === 'tay' && this.hero[i].traded === this.floor));
        if (by < 0) g.wait = false;
        // Step away before you buy the same thing again, so nobody empties the purse by standing.
        if (by < 0 || g.wait || dg.coins < g.price || this.fight) { g.p = Math.max(0, g.p - dt * 2); continue; }
        if ((g.p += dt / RULES.buy) < 1) continue;
        g.p = 0; g.wait = g.id !== 'tay';
        dg.coins -= g.price;
        if (GOODS[g.id].event) { this.e.emit('mua', g, by); this.event(g, by); if (this.fight) return; continue; }
        if (GOODS[g.id].once) g.sold = true; else g.price = Math.round(g.price * RULES.dearer);
        this.e.emit('mua', g, by);
        this.heroes.forEach((p, i) => {
          const h = this.hero[i];
          if (g.id === 'thuoc' && p.alive) p.hp = Math.min(p.maxHp, Math.round(p.hp + p.maxHp * 0.6));
          if (g.id === 'ao') { h.extraArmor += 20; this.refit(p, i); }
          if (g.id === 'com') { h.extraHp += 25; this.refit(p, i); }
        });
        if (g.id === 'tai') this.owe();
        if (g.id === 'co') dg.flags++;
        if (g.id === 'hop') {
          const luck = Math.random(), out = {x: g.x, y: g.y + 30};
          if (luck < 0.45) this.coins(out, roll(10, 36) * SCALE.price[this.floor - 1]);
          else if (luck < 0.7) { this.loot(out, 1); this.loot(out, 1); }
          else if (luck < 0.92) this.hero[by].owed++;
          else this.coins(out, 1);
        }
      }
    }

    // ---- Falling and getting up
    getUp(p, i, share) {
      const at = {x: p.x, y: p.y};
      Engine.kit.separateFromWalls(at, this.s.walls);
      this.e.revive(p, i, at, 1.6);
      p.hp = Math.max(1, Math.round(p.maxHp * share)); p.armor = Math.round(p.maxArmor * 0.5);
      p.down = false; p.help = 0;
      this.hero[i].safe = 0;
    }
    stepFall(dt) {
      const s = this.s, dg = s.dg;
      let up = 0;
      this.heroes.forEach((p, i) => {
        if (p.alive) { up++; return; }
        const h = this.hero[i];
        if (!p.down) p.down = true;
        // Lì Đòn: back on their feet alone, once a floor.
        if (h.second && this.count(p, 'lai')) { h.wake = (h.wake ?? 1.2) - dt; if (h.wake <= 0) { h.second = false; h.wake = undefined; this.getUp(p, i, 0.4); up++; } return; }
        const k = this.heroes.findIndex(q => q.alive && !q.air && gap(q, p) < RULES.helpReach);
        if (k < 0) { p.help = Math.max(0, p.help - dt * 0.3); return; }
        const good = this.count(this.heroes[k], 'cuu');
        p.help += dt / RULES.help * (good ? 2 : 1);
        if (p.help >= 1) { this.stats[k].saves++; this.getUp(p, i, good ? 0.8 : RULES.helpHp); up++; }
      });
      if (up || this.heroes.some((p, i) => p.down && this.hero[i].wake > 0)) { this.lost = 0; return; }
      // Everybody is down: a flag gets the whole party up again, otherwise the run is over.
      this.lost = (this.lost || 0) + dt;
      if (this.lost < 1.6) return;
      this.lost = 0;
      if (dg.flags > 0) {
        dg.flags--;
        this.hush();
        this.heroes.forEach((p, i) => this.getUp(p, i, 0.6));
        for (const m of this.mobs) for (const p of this.heroes) if (gap(m.p, p) < 220) this.knock(m, Math.atan2(m.p.y - p.y, m.p.x - p.x), 700);
        this.e.emit('co', this.heroes[0], 0);
        return;
      }
      this.finish('thua');
    }

    // ---- The way down, and the end
    stepStairs(dt) {
      const s = this.s, dg = s.dg, st = dg.stairs;
      if (this.win > 0 && (this.win -= dt) <= 0) return this.finish('thang');
      if (!st || this.fight) return;
      const near = this.standing().filter(h => gap(h, st) < 74).length;
      // Everybody on the steps goes at once; one alone waits a little for the others.
      if (!near) { st.p = Math.max(0, st.p - dt); return; }
      st.p = Math.min(1, st.p + dt / (near === this.standing().length ? RULES.stairs : 7));
      if (st.p < 1) return;
      dg.stairs = null;
      this.heroes.forEach(p => p.score++);
      s.winner = 0; s.phase = 'round'; s.time = 2.2;
      this.e.emit('xuong', this.heroes[0], 0);
    }
    finish(result) {
      const s = this.s;
      s.dg.result = result;
      s.dg.stats = this.stats.map(q => [q.kills, Math.round(q.dealt), q.saves, q.falls]);
      if (result === 'thang') this.heroes.forEach(p => p.score++);
      s.winner = result === 'thang' ? 0 : this.first;
      s.phase = 'end'; s.time = 0;
      this.hush(); s.marks = [];
    }

    // ---- A friend run by the computer. The engine's own bot aims and uses its Q; this part moves
    // it: out of shots and warnings, at its weapon's distance, to a fallen friend, after the player.
    ally(i, dt, think) {
      const s = this.s, p = s.players[i], h = this.hero[i];
      this.e.brains[i].load -= dt * 2;   // against monsters it may shoot as fast as its weapon does
      // Nobody shoots at what cannot be hit: aim at the threads while she hangs.
      const out = this.mobs.filter(m => m.up || m.guarded).map(m => m.p);
      for (const q of out) q.alive = false;
      const act = {...think()};
      for (const q of out) q.alive = true;
      // He is on guard: hands off until he lowers the spear.
      if (this.mobs.some(m => m.parry)) act.fire = act.skill = false;
      if (p.air || p.piloting || p.guard > 0) return act;
      h.steer = (h.steer || 0) - dt;
      if (h.steer > 0 && h.move) return {...act, ...h.move};
      h.steer = 0.09 + Math.random() * 0.05;
      delete act.to;
      h.move = this.fight ? this.dodge(p, i, h) : this.follow(p, i, h);
      // Caught on a corner: step aside for a moment, then look for the way again.
      if (this.clock >= (h.look || 0)) {
        if (h.spot && h.walk && gap(p, h.spot) < 12) {
          h.aside = this.clock + 0.3 + Math.random() * 0.3; h.turn = -(h.turn || 1); h.route = 0;
          if ((h.jam = (h.jam || 0) + 1) > 6 && h.wp && !this.fight) { p.x = h.wp.x; p.y = h.wp.y; h.jam = 0; }
        } else h.jam = 0;
        h.spot = {x: p.x, y: p.y}; h.look = this.clock + 0.6; h.walk = true;
      }
      if (!(h.move.pace > 0.5)) h.walk = false;
      else if (this.clock < (h.aside || 0)) h.move = {...h.move, moveA: h.move.moveA + 1.9 * h.turn};
      return {...act, ...h.move};
    }
    dodge(p, i, h) {
      const s = this.s, speed = 131 * (this.e.speedMul || 1) * (Engine.statsOf(p.tankId).move || 1) * (p.swift || 1);
      const melee = p.tankId === 'blade' || p.tankId === 'knight', want = {blade: 40, knight: 95, puppeteer: 120, chakram: 130, engineer: 190}[p.tankId] || 210;
      const foe = this.nearest(p, 1e9), fallen = this.heroes.find(q => q.down && q !== p);
      const goal = fallen && (!foe || gap(foe.p, fallen) > 90 || p.hp > p.maxHp * 0.5) ? fallen : null;
      const sees = foe && this.clear(p, foe.p, 8);
      const path = goal ? this.way({p, r: HERO, wayTime: 0}, goal) : foe && !sees ? this.way({p, r: HERO, wayTime: 0}, foe.p) : null;
      const shots = s.bullets.filter(b => b.foe && Math.abs(b.x - p.x) < 270 && Math.abs(b.y - p.y) < 270);
      const spikes = this.plan.spikes.filter(([x, y]) => Math.abs((x + 0.5) * T - p.x) < 160 && Math.abs((y + 0.5) * T - p.y) < 160), phase = spikePhase(s.time + 0.35);
      let best = -Infinity, choice = {pace: 0};
      for (let k = 0; k <= 16; k++) {
        const still = k === 16, a = k / 16 * TAU, vx = still ? 0 : Math.cos(a) * speed, vy = still ? 0 : Math.sin(a) * speed;
        const f = still ? 1 : Engine.kit.trace(s.walls, p, vx * 0.45, vy * 0.45, HERO).fraction;
        const q = {x: p.x + vx * 0.4 * f, y: p.y + vy * 0.4 * f}, soon = {x: p.x + vx * 0.2 * f, y: p.y + vy * 0.2 * f};
        let v = still ? 0 : f * 6 - 6;
        for (const b of shots) {
          const rx = b.x - p.x, ry = b.y - p.y, wx = b.vx - vx * f, wy = b.vy - vy * f, ww = wx * wx + wy * wy || 1;
          const t = clamp(-(rx * wx + ry * wy) / ww, 0, 0.9), miss = Math.hypot(rx + wx * t, ry + wy * t) - b.rad - 11;
          if (miss < 14) v -= (miss < 3 ? 46 : 16) * (1.15 - t);
        }
        for (const m of s.marks) {
          if (m.k === 'spawn' || m.k === 'puff' || m.k === 'than' || m.k === 'vet' || m.t < 0.12 && m.d > 0.5) continue;
          const lies = m.k === 'goo' || m.k === 'luoi' || m.k === 'lua', bad = m.k === 'lua' ? 40 : lies ? 5 : 58;
          if (inMark(m, q, lies ? 10 : 20)) v -= bad * (m.d - m.t < 0.55 || lies ? 1 : 0.6);
        }
        for (const m of this.mobs) {
          const g = gap(q, m.p) - m.r - HERO;
          if (g < 26 && !(melee && m === foe && g > 4)) v -= (26 - g) * (m.p.act === ACT.stun ? 0.2 : 0.9);
        }
        for (const [x, y] of spikes) if (phase && Math.floor(q.x / T) === x && Math.floor(q.y / T) === y) v -= 34;
        if (path !== null && !still) v += Math.cos(a - path) * 15;
        else if (foe) {
          const g = gap(q, foe.p) - foe.r, off = Math.abs(g - want);
          v -= off * (g < want ? 0.12 : 0.07);
          if (!melee && !still) v += 2.5 * Math.abs(Math.sin(a - Math.atan2(foe.p.y - p.y, foe.p.x - p.x)));
        }
        if (h.dir !== undefined && !still) v += Math.cos(a - h.dir) * 2.5;
        if (v > best) { best = v; choice = still ? {moveA: undefined, pace: 0, still: true} : {moveA: a, pace: 1}; }
      }
      h.dir = choice.moveA;
      return choice;
    }
    // Out of a fight: help the fallen, then after the leader; alone, on to the next room.
    follow(p, i, h) {
      const s = this.s, lead = this.heroes.find(q => q.alive && !q.bot), down = this.heroes.find(q => q.down);
      let goal = down, near = 30;
      if (!goal && lead) { goal = lead; near = 92 + 26 * i; }
      if (!goal) { goal = this.errand(p); near = 8; }
      if (!goal || gap(p, goal) < near) return {moveA: undefined, pace: 0, fire: false};
      if (h.goal !== goal || !h.wp || gap(p, h.wp) < 10 || (h.route = (h.route || 0) - 0.1) <= 0) { h.goal = goal; h.wp = Engine.kit.waypoint(this.e, p, goal); h.route = 0.8; }
      return {moveA: Math.atan2(h.wp.y - p.y, h.wp.x - p.x), pace: 1, fire: false};
    }
    // What a party without a player does next (tests): chests, shop, side rooms, then onward.
    errand(p) {
      const s = this.s, dg = s.dg;
      const coin = s.chests.find(c => !c.opened && this.roomAt(c)?.visited);
      if (coin) return coin;
      const i = this.heroes.indexOf(p);
      const good = s.shop.find(g => !g.sold && !g.wait && g.price <= dg.coins && !(g.id === 'tay' && (this.hero[i].traded === this.floor || p.maxHp < 90)) && !(g.id === 'dong' || g.id === 'cuong' && this.party < 2) && this.roomAt(g)?.visited && (g.id !== 'thuoc' || this.heroes.some(h => h.hp < h.maxHp * 0.5)));
      if (good) return good;
      const open = this.rooms.filter(r => !r.visited || r.state === 'new');
      const ready = r => r.from < 0 || this.rooms[r.from].visited;
      const side = open.find(r => ready(r) && (r.k === 'chest' || r.k === 'event' || r.k === 'trial' && !this.skipTrial || r.k === 'shop' && dg.coins >= 18));
      const next = side || open.find(r => ready(r) && r.k !== 'shop' && r.k !== 'trial');
      if (next) return this.middleOf(next);
      return dg.stairs;
    }
  }

  // Whether a point is inside a warning (pad: how much room to leave).
  function inMark(m, q, pad = 0) {
    const dx = q.x - m.x, dy = q.y - m.y;
    if (m.k === 'lane' || m.k === 'spear') {
      const u = dx * Math.cos(m.a) + dy * Math.sin(m.a), v = dy * Math.cos(m.a) - dx * Math.sin(m.a);
      return u > -pad && u < m.l + pad && Math.abs(v) < m.r + pad;
    }
    const g = Math.hypot(dx, dy);
    return m.k === 'cone' || m.k === 'hut' ? g < m.r + pad && Math.abs(turn(Math.atan2(dy, dx) - m.a)) < m.w + 0.15 : g < m.r + pad;
  }
  // Bi Sắt: where ball k of a hero is.
  function orbAt(p, k, time) {
    const a = time * 2.9 + k / Math.max(1, p.orbs) * TAU;
    return {x: p.x + Math.cos(a) * 58, y: p.y + Math.sin(a) * 58};
  }

  // ---- On the wire -------------------------------------------------------------------------------
  // Monsters, their shots and the warnings go as flat lists of whole numbers: a full room would
  // be ten times bigger as objects. `unpack` checks every number and rebuilds the objects.
  const MARKS = ['spawn', 'circle', 'lane', 'cone', 'puff', 'spin', 'goo', 'spear', 'hut', 'lua', 'luoi', 'than', 'vet'];
  const n0 = Math.round;
  function pack(s) {
    const first = s.players.findIndex(p => p.team === 'mob'), out = {...s};
    if (first < 0) return out;
    out.players = s.players.slice(0, first);
    out.mobs = [];
    s.players.forEach((p, i) => { if (i >= first && p.alive) out.mobs.push(i - first, KINDS.indexOf(p.kind), n0(p.x), n0(p.y), n0(p.a * 100), n0(p.hp), p.maxHp, p.act, n0((p.at || 0) * 100), (p.slowTime > 0 ? 1 : 0) + (p.poisonTime > 0 ? 2 : 0) + (p.mode ? 4 : 0) + (p.lead || 0) * 8 + (p.mood || 0) * 64); });
    // Few have a face or a name of their own (trek.js): a shadow of somebody, a chief.
    out.faces = [];
    s.players.forEach((p, i) => { if (i >= first && p.alive && (p.hero || p.alias)) out.faces.push([i - first, p.hero || '', p.alias?.name || '', p.alias?.title || '']); });
    out.bullets = s.bullets.filter(b => !b.foe);
    out.foes = [];
    for (const b of s.bullets) if (b.foe) out.foes.push(b.id, n0(b.x), n0(b.y), n0(b.vx), n0(b.vy), b.foe, b.rad);
    out.marks = [];
    for (const m of s.marks) out.marks.push(m.id, MARKS.indexOf(m.k), n0(m.x), n0(m.y), n0(m.a * 100), n0(m.l), n0(m.r), n0(m.w * 100), n0(m.t * 100), n0(m.d * 100));
    out.loot = [];
    for (const o of s.loot) out.loot.push(o.id, n0(o.x), n0(o.y), o.k);
    return out;
  }
  function unpack(s) {
    const whole = (list, width, most) => Array.isArray(list) && list.length % width === 0 && list.length <= width * most && list.every(v => Number.isInteger(v) && Math.abs(v) < 1e9);
    if (s.faces !== undefined && !(Array.isArray(s.faces) && s.faces.length <= MOB_SLOTS && s.faces.every(q => Array.isArray(q) && Number.isInteger(q[0]) && q[0] >= 0 && q[0] < MOB_SLOTS && /^[a-z]{0,12}$/.test(q[1]) && [q[2], q[3]].every(v => typeof v === 'string' && v.length <= 60)))) return false;
    if (!whole(s.mobs, 10, MOB_SLOTS) || !whole(s.foes, 7, 256) || !whole(s.marks, 10, 64) || !whole(s.loot, 4, 80) || !Array.isArray(s.players) || !Array.isArray(s.bullets)) return false;
    const rows = (list, width) => Array.from({length: list.length / width}, (_, k) => list.slice(k * width, k * width + width));
    const first = s.players.length;
    for (let k = 0; k < MOB_SLOTS; k++) s.players.push({name: '', bot: true, score: 0, kills: 0, color: 0, tankId: 'mob', team: 'mob', kind: 'nhot', r: 17, x: 0, y: 0, a: 0, body: 0, alive: false, away: true, hp: 0, maxHp: 1, armor: 0, maxArmor: 0, power: '', act: 0, at: 0, mode: 0, lead: 0});
    for (const [k, kind, x, y, a, hp, maxHp, act, at, flags] of rows(s.mobs, 10)) {
      const def = MOBS[KINDS[kind]];
      const lead = flags >> 3 & 7, mood = flags >> 6;
      if (k < 0 || k >= MOB_SLOTS || !def || hp < 0 || maxHp < 1 || act < 0 || act > 6 || flags < 0 || lead >= LEADERS.length || mood > 7) return false;
      Object.assign(s.players[first + k], {kind: KINDS[kind], r: lead ? Math.round(def.r * 1.25) : def.r, big: def.big || 0, mode: flags & 4 ? 1 : 0, lead, mood, x, y, a: a / 100, body: a / 100, hp, maxHp, act, at: at / 100, alive: true, away: false, slowTime: flags & 1 ? 0.2 : 0, poisonTime: flags & 2 ? 0.2 : 0});
    }
    for (const [id, x, y, vx, vy, foe, rad] of rows(s.foes, 7)) {
      if (foe < 1 || foe > STYLES.length || rad < 1 || rad > 40) return false;
      s.bullets.push({id, x, y, vx, vy, foe, rad, owner: first, age: 0, bounces: 0});
    }
    s.marks = rows(s.marks, 10).map(([id, k, x, y, a, l, r, w, t, d]) => ({id, k: MARKS[k], x, y, a: a / 100, l, r, w: w / 100, t: t / 100, d: Math.max(1, d) / 100}));
    s.loot = rows(s.loot, 4).map(([id, x, y, k]) => ({id, x, y, k}));
    for (const [k, hero, name, title] of s.faces || []) Object.assign(s.players[first + k], {hero, alias: name ? {name, title} : null});
    delete s.mobs; delete s.foes; delete s.faces;
    return s.marks.every(m => m.k);
  }
  // The rest of the dungeon's own state, as a guest should see it.
  function valid(s) {
    const num = v => Number.isFinite(v), whole = (v, hi) => Number.isInteger(v) && v >= 0 && v <= hi, spot = p => p && num(p.x) && num(p.y);
    const dg = s.dg, plan = s.plan, bits = (v, n) => typeof v === 'string' && v.length <= n && /^[0-3]*$/.test(v);
    const box = b => spot(b) && num(b.w) && b.w > 0 && b.w < 2000 && num(b.h) && b.h > 0 && b.h < 2000;
    if (!dg || !whole(dg.floor, FLOORS.length) || dg.floor < 1 || !whole(dg.coins, 1e6) || !whole(dg.flags, 99) || !Number.isInteger(dg.room) || dg.room < -1 || !Array.isArray(dg.wave) || dg.wave.length !== 2 || !dg.wave.every(v => whole(v, 99))) return false;
    if (!bits(dg.seen, 16) || !bits(dg.shut, 40) || !bits(dg.gone, 200) || !Number.isInteger(dg.boss) || dg.boss < -1 || dg.boss >= s.players.length) return false;
    if (!['', 'thang', 'thua', 'sang'].includes(dg.result) || !num(dg.total) || (dg.stairs && !(spot(dg.stairs) && num(dg.stairs.p)))) return false;
    if (dg.intro && !(num(dg.intro.t) && MOBS[dg.intro.k] && [dg.intro.name, dg.intro.title].every(v => v === undefined || typeof v === 'string' && v.length <= 60))) return false;
    if (!whole(dg.run, 1e9) || !whole(dg.tier, TIERS.length - 1) || !whole(dg.cleared, 99) || !whole(dg.poise, 100) || !whole(dg.stage, 3) || !whole(dg.chain, 999)) return false;
    if (dg.hint && !(Bosses.HINTS[dg.hint.k] && num(dg.hint.t)) || dg.folk && !FOLK[dg.folk] || dg.saved && !FOLK[dg.saved] || !['', 'cuong', 'dong'].includes(dg.pact)) return false;
    if (!Array.isArray(dg.deeds) || dg.deeds.length > 3 || !dg.deeds.every(q => Array.isArray(q) && q.length === 3 && MOBS[q[0]]?.big === 2 && whole(q[1], 31) && whole(q[2], 1e5))) return false;
    if (dg.stats && !(Array.isArray(dg.stats) && dg.stats.length <= 8 && dg.stats.every(q => Array.isArray(q) && q.length === 4 && q.every(v => whole(v, 1e9))))) return false;
    if (!Array.isArray(s.shop) || s.shop.length > 8 || !s.shop.every(g => spot(g) && GOODS[g.id] && whole(g.price, 9999) && typeof g.sold === 'boolean' && typeof g.wait === 'boolean' && num(g.p))) return false;
    if (!s.players.every(p => p.team === 'mob' || (Array.isArray(p.perks) && p.perks.length <= 60 && p.perks.every(id => TALENTS[id]) && typeof p.pick === 'string' && p.pick.length < 40 &&
      (!p.pick || p.pick.split(',').every(id => TALENTS[id])) && num(p.swift) && p.swift > 0 && p.swift < 4 && whole(p.orbs, 9) && whole(p.reroll, 9) && num(p.help)))) return false;
    if (plan === undefined || plan === null) return true;
    // An open land (land.js, places.js) instead of rooms: what the picture needs of it.
    if (plan.land !== undefined && !(/^[a-z]{2,12}$/.test(plan.land) && (plan.view === undefined || Array.isArray(plan.view) && plan.view.length === 4 && plan.view.every(v => whole(v, 200))) && (plan.dry === undefined || /^[a-z]{0,6}$/.test(plan.dry)))) return false;
    return whole(plan.floor, FLOORS.length) && plan.floor > 0 && MOBS[plan.boss]?.big === 2 && EVENTS[plan.ev] && whole(plan.base, 3000) && Array.isArray(plan.rooms) && plan.rooms.length <= 16 && plan.rooms.every(r => [r.x0, r.y0, r.x1, r.y1].every(v => plan.land ? Number.isInteger(v) && Math.abs(v) <= 200 : whole(v, 200)) && (plan.land ? typeof r.k === 'string' && r.k.length < 12 && typeof r.name === 'string' && r.name.length <= 40 && num(r.x) && num(r.y) : ROOM_SIZE[r.k]) && Number.isInteger(r.from) && r.from >= -1 && r.from < plan.rooms.length && Number.isInteger(r.d) && r.d >= -1 && r.d < 9 && Array.isArray(r.doors) && r.doors.length <= 4 && r.doors.every(v => whole(v, 40))) &&
      Array.isArray(plan.doors) && plan.doors.length <= 40 && plan.doors.every(d => box(d) && whole(d.room, plan.rooms.length - 1)) &&
      Array.isArray(plan.props) && plan.props.length <= 200 && plan.props.every(d => box(d) && (plan.land ? typeof d.k === 'string' && /^[a-z0-9]{1,12}$/.test(d.k) : ['crate', 'barrel'].includes(d.k)) && whole(d.room, plan.rooms.length - 1)) &&
      Array.isArray(plan.spikes) && plan.spikes.length <= 200 && plan.spikes.every(c => Array.isArray(c) && c.length === 2 && c.every(v => whole(v, 200)));
  }

  Object.assign(Dungeon, {Mob, COLS, ROWS, PACE, MOB_SLOTS, FLOORS, MOBS, KINDS, LEADERS, LEADER_NAMES, EVENTS, FOLK, TALENTS, MEALS, TIERS, HINTS: Bosses.HINTS, DEEDS: Bosses.DEEDS, partners: Perks.partners, GOODS, ACT, STYLES, MARKS, RULES, SCALE, LAYOUTS, SPIKE, spikePhase, map, sync, pack, unpack, valid, inMark, orbAt});
  if (typeof window !== 'undefined') window.Dungeon = Dungeon;
  if (typeof global !== 'undefined') global.Dungeon = Dungeon;
})();
