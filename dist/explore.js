// Hội Thợ Săn: a house one searches from room to room, the way long adventure games do it. Rooms joined by doors,
// doors that need something, things to look into, papers to read, two layers of time in the same walls, somebody
// who goes his rounds with a lamp. Rules only, no screen: explore-art.js draws what stands in the tables here.
//
//   Explore.house(id, {...})   a house: its rooms, its doors, what stands in them (hotel.js, landing.js)
//   new House(tale, dungeon, id)   the same house while a party is in it
//
// Everything that has happened is one set of short words (`f`): what was used (u_), carried (i_), read (d_), asked
// (q_), answered (a_), unlocked (c_), which rooms were seen (r_), and what the story sets itself. It goes along in
// tale.bag.x, is saved whenever it changes, and is all a guest needs to draw the same rooms: furniture never
// goes over the network.
(() => {
  'use strict';
  const {COLS, ROWS} = Land, T = 64, R0 = 17;
  const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), roll = (lo, hi) => lo + Math.random() * (hi - lo);
  const HOUSES = {}, KINDS = {}, ITEMS = {}, DOCS = {}, ASKS = {};
  const DIR = {n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0]}, BACK = {n: 's', s: 'n', e: 'w', w: 'e'};

  // ==== What things take up on the floor ====================================================================
  // kind: [x, y, w, h] in px from its foot point (the middle of its south side): nobody walks through it. Without a row here, what is
  // counted in squares (KINDS: w, h) takes those up, less `pad`; what is not (a mat, tracks, a sheet of paper) is walked over.
  // box: of a thing itself goes first; box: false: nothing to bump into. Measured from the pictures: tests/do-vat.cjs and do-vat.cjs of skill tank-rush-props.
  const CHAIR = [-13, -22, 26, 14], POST = [-8, -16, 16, 13], wide = (w, h = 50, low = 7) => [-w / 2, -h - low, w, h];
  const FOOT = {
    // seats, tables, small furniture
    ghean: [-15, -24, 30, 17], ghenho: CHAIR, ghequan: [-12, -20, 24, 13], ghedau: [-9, -12, 18, 9], ghecao: [-14, -14, 28, 10], ghecho: wide(74, 20, 4), ghebang: wide(84, 15, 4), ghexe: [-29, -50, 52, 44], ghexe2: [-29, -48, 52, 42], ghetruc: [-17, -46, 34, 38],
    banan: wide(104, 22, 4), banphong: wide(84, 24, 4), banche: wide(54, 18, 4), banxep: wide(122, 28, 4), xeday: wide(74, 24), thungke: wide(44, 15, 4), ghego: wide(108, 22), ghedaitd: wide(108, 24), gheda: wide(118, 22), bacthem: [-46, -22, 92, 20],
    tuao: wide(76, 47), tudau: wide(58, 32, 6), tugiu: wide(66, 48), tusung: wide(64, 48), tuthuoc: wide(62, 46), tukho: wide(192), tucua: wide(66), tuthap: wide(120), tulanh: [-25, -52, 44, 45], kebep: wide(58), kehoso: wide(192), bepquan: wide(192), quayquan: wide(192), quaydo: wide(258, 46), banquay: wide(192),
    giuong: [-34, -106, 68, 98], giuongxep: [-35, -92, 70, 84], giuongrem: wide(128), remnho: wide(192), remlon: wide(600), odau: wide(88, 20, 4), cauthang: [-65, -121, 130, 114], giuongtang: [-30, -88, 60, 80],
    // on the ground: crates, sacks, bags, bricks
    kien0: wide(70, 42), kien1: wide(72, 42), kien2: wide(70, 46, 5), hopsap: wide(50, 22, 4), canxang: wide(28, 16, 4), sapvang: wide(28, 14, 4), capsach: wide(28, 14, 4), goihang: wide(30, 14, 4), giovai: wide(26, 12, 4), balo: wide(34, 14, 6), tuixach: wide(34, 14, 4), donggach: wide(64, 18, 4), thungrac: [-17, -28, 34, 22], banhmay: wide(56, 30), tangda0: wide(56, 26), vongsat: wide(42, 26, 12), hopphao: wide(56, 32, 10), thungcu: wide(50, 42), chumcu: [-30, -42, 58, 38],
    thungphi: wide(54, 38, 6), thungdau: wide(54, 38, 6), denduong: wide(28, 18, 4), denbao: wide(40, 30), ongnuoc: wide(128, 44), mayghi: wide(72, 46), batdu: [-185, -106, 370, 98],
    // things on one leg, trunks: the crown or the board is over one's head
    denlong: POST, dencau: POST, dencua: [-7, -14, 14, 10], cotvin: [-6, -12, 12, 9], micro2: [-11, -16, 22, 12], choi07: [-12, -16, 24, 12], hopchi: wide(30, 10, 4), xengdung: [-9, -14, 20, 11], maychup: wide(32, 14, 4), biago: wide(34, 12, 3), chuongben: [-18, -16, 24, 12], bangbenxe: wide(60, 13, 4), bientram: wide(70, 20), bangcam: wide(24, 16), onggio: wide(20, 16), sochuyen: wide(40, 32), bangtin: wide(108, 24), dentram: wide(46, 36), quatdung: wide(38, 24, 3), ghemay: [-16, -30, 34, 24], cotben: [-20, -40, 40, 34],
    cayhs: wide(44, 26), cayhoa: wide(46, 22), caycothu: [-84, -84, 168, 74], xichdu: wide(74, 24), chaucay: wide(46, 30, 5), lau07: wide(52, 30, 5), voilai: [-10, -52, 46, 46],
    xeke: wide(84, 16, 4), xedap: wide(84, 16, 4), mo: wide(64, 40), nhaluoi: [-98, -106, 196, 136], xac07: [-158, -58, 236, 50], xekhach: [-159, -121, 318, 114], xedo: [-188, -57, 376, 50], vachla: [-7, -320, 14, 320],
  };
  // ==== The tables =======================================================================================
  // rooms: {id: {name, w, h, look, things: [[kind, x, y, {…}]]}}; cells, counted inside the room.
  // A thing: act (the word on the button) and what it gives: pop (a word over the head), say (lines), doc (a paper), get (an item),
  // need + no (an item, and what one hears without it), set, ask, tell (answers a question), run (a script), once, secs, hide, clock.
  // d: {…} and n: {…}: what is different by day (0) and seven years later (1); false: it is not there. if: words that must be there, '!' must not.
  // bare: '' or words: while they hold, nobody has anything in their hands in this house: no shooting, and one sees it (showcase.js: bare).
  // green: words again: while they hold, whoever has a weapon there does not know its skill yet (the opening, before the first roll).
  // A room may also have  pit: [[x, y, w, h]]  a hole nobody walks across and every shot flies over;  spikes: [[x, y]];  props: [['barrel' | 'crate', x, y]].
  // doors: [id, a, ax, b, bx, way, {day, now, key, no}]: way 'n': up through the north wall of a into the south side of b. 'e': from the east side of a.
  function house(id, H) {
    H.id = id; HOUSES[id] = H; H.ids = {};
    // Rooms side by side on the board, a wall's width of nothing between them: nobody ever sees two at once.
    let x = 2, y = 3, tall = 0; const solids = H.solids = [];   // whatever one cannot walk through, in the order board() builds it
    for (const k of Object.keys(H.rooms).sort((a, b) => H.rooms[b].h - H.rooms[a].h || H.rooms[b].w - H.rooms[a].w)) {
      const r = H.rooms[k]; r.id = k; if (x + r.w > COLS - 2) { x = 2; y += tall + 2; tall = 0; }
      r.x0 = x; r.y0 = y; x += r.w + 2; tall = Math.max(tall, r.h);
      if (y + r.h > ROWS - 2) throw Error(id + ': no room left for ' + k);
      Object.assign(r, {X0: r.x0 * T, Y0: r.y0 * T, X1: (r.x0 + r.w) * T, Y1: (r.y0 + r.h) * T, doors: []});
      let n = 0; r.things = (r.things || []).map(([kind, a, b, o = {}]) => {
        const K = KINDS[kind] || {}, q = {k: kind, room: k, cx: a, cy: b, w: K.w || 0, h: K.h || 0, wall: !!K.wall, pad: K.pad ?? 7, ...o}; q.id ||= k + (n++).toString(36); q.own = !!o.id;
        q.x = r.X0 + (a + (q.w ? q.w / 2 : 0)) * T; q.y = q.wall ? r.Y0 : r.Y0 + (b + (q.w ? q.h : 0)) * T;
        // Where one stands for it: in front, a step below its foot; at the side for what stands against the front wall.
        const low = q.w && b + q.h >= r.h; q.sx = q.x; q.sy = q.wall ? r.Y0 + 26 : low ? q.y - q.h * T - 10 : q.y + (q.w ? 14 : 4); if (o.at) { q.sx = r.X0 + o.at[0] * T; q.sy = r.Y0 + o.at[1] * T; }
        const B = q.wall || q.box === false ? null : q.box || (o.w === undefined ? FOOT[kind] : null);
        q.rect = B ? {x: q.x + B[0], y: q.y + B[1], w: B[2], h: B[3]} : q.w && !q.wall ? {x: q.x - q.w * T / 2 + q.pad, y: q.y - q.h * T + q.pad, w: q.w * T - q.pad * 2, h: q.h * T - q.pad * 2} : null; if (q.rect) solids.push(q);
        q.r = o.r || Math.max(54 + Math.max(0, q.w - 1) * 26, B ? Math.max(B[3] + 44, B[2] / 2 + 26) : 0); if (H.ids[q.id]) throw Error('two things called ' + q.id); H.ids[q.id] = q; return q;
      });
      // Nobody stands for a thing inside that thing, or inside its neighbour: in front of it, else behind it, else at one of its sides.
      const here = solids.filter(q => q.room === k), fits = (x, y) => x > r.X0 + 18 && x < r.X1 - 18 && y > r.Y0 + 18 && y < r.Y1 - 18 && !here.some(({rect: w}) => x > w.x - 18 && x < w.x + w.w + 18 && y > w.y - 18 && y < w.y + w.h + 18);
      for (const q of r.things) if (!q.at && !q.wall && (q.act || q.rect) && !fits(q.sx, q.sy)) {
        const on = (x, y) => here.find(({rect: w}) => x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h)?.rect, w = q.rect || on(q.sx, q.sy); if (!w) continue;   // a book on a desk: one stands at the desk
        const mx = clamp(q.sx, w.x, w.x + w.w), my = w.y + w.h / 2, at = [[mx, w.y + w.h + 20], [mx, w.y - 20], [w.x - 20, my], [w.x + w.w + 20, my], [w.x - 20, w.y + w.h + 4], [w.x + w.w + 20, w.y + w.h + 4]].find(p => fits(...p)); if (at) [q.sx, q.sy] = at;
      }
    }
    H.doors = H.doors.map(([did, a, ax, b, bx, way, o = {}]) => { const D = {id: did, a, b, ax, bx, way, ...o}; for (const [s, k, c, dir] of [['A', a, ax, way], ['B', b, bx, BACK[way]]]) { const r = H.rooms[k]; if (!r) throw Error('no room ' + k); D[s] = {room: k, dir, ...place(r, dir, c)}; if (o.low && s === 'A') D.A.y += o.low; if (o.up && s === 'B') D.B.y -= o.up; r.doors.push(D); } return D; });   // low: the way in is not in the wall but under something that stands before it; up: the other end is a hole in the floor, that far from the front wall
    return H;
  }
  const place = (r, dir, c) => dir === 'n' ? {x: r.X0 + c * T, y: r.Y0 + R0 + 8} : dir === 's' ? {x: r.X0 + c * T, y: r.Y1 - R0 - 8} : dir === 'e' ? {x: r.X1 - R0 - 8, y: r.Y0 + c * T} : {x: r.X0 + R0 + 8, y: r.Y0 + c * T};
  const roomAt = (H, p) => { for (const k in H.rooms) { const r = H.rooms[k]; if (p.x >= r.X0 && p.x <= r.X1 && p.y >= r.Y0 && p.y <= r.Y1) return k; } return ''; };
  // 'a !b': a is there and b is not. '-': never.
  const holds = (f, text) => !text || text !== '-' && text.split(' ').every(w => w[0] === '!' ? !f.has(w.slice(1)) : f.has(w));
  // How a thing stands in one layer, or null when it is not there. Shared by the rules and the drawing.
  function view(q, f, now) {
    if (q.lay !== undefined && q.lay !== now) return null;
    const o = now ? q.n : q.d; if (o === false) return null;
    const v = o ? {...q, ...o} : q; if (!holds(f, v.if) || v.once && f.has('u_' + q.id)) return null;
    return v;
  }
  const live = v => !!(v.act || v.pop || v.say || v.doc || v.get || v.run || v.hide || v.clock);
  // day / now: the words that open a door in that layer; nothing: it stands open; '-': only a key or its own scene opens it; 'x': shut for good in that layer.
  const opened = (D, f, now) => { const w = now ? D.now : D.day; return w !== 'x' && (f.has('c_' + D.id) || holds(f, w)); };
  // More than a word over the head: where a thing says something in one layer and does something in the other, the other one is meant.
  const deep = v => !!(v.run || v.doc || v.get || v.say || v.ask || v.set || v.tell || v.clock);
  // Words of a house that say how its people are just now (`bare`, `green`). Every picture of a hero asks, so the answer is kept until something happens.
  const kept = {}, stands = (v, key) => { const x = v?.x, H = x && HOUSES[x.id]; if (!H || H[key] === undefined) return false; const m = kept[key] ||= {}; if (m.f !== x.f || m.id !== x.id) { m.f = x.f; m.id = x.id; m.is = holds(new Set(String(x.f || '').split(',')), H[key]); } return m.is; };
  // Do the heroes of this story go with empty hands just now? Asked by the rules and by every picture of a hero, also at a guest's.
  // A whole part can go that way (quests.js: a part with `bare`, tale.js: v.bare), a house can say when (`bare` of the house: words of its own).
  // Or the one who plays has put the gun down for a while (tay: ids, gates.js; only the opening does that, and there one plays Nam, 'red').
  const bare = v => !!v?.bare || String(v?.tay || '').includes('red') || stands(v, 'bare');
  // The same before the house stands (the first seconds of a part): what the bag of the story says about it.
  const empty = (land, bag) => { const H = HOUSES[land]; return !!H && H.bare !== undefined && holds(new Set(String(bag?.x || '').split(',')), H.bare); };
  // And nobody has a skill who has nothing in the hands, or whose hands have not learnt it yet (the opening): there is no Q at all then.
  const unskilled = v => !!v && (bare(v) || stands(v, 'green'));
  // The board of a house: floors, and what one walks round.
  function board(id, theme) {
    const H = HOUSES[id], b = new Places.Board(), spikes = []; let pit = false;
    for (const q of H.solids) b.stand(q.rect, q.w ? [H.rooms[q.room].x0 + q.cx, H.rooms[q.room].y0 + q.cy, q.w, q.h] : undefined);   // pad: how much smaller it is than its cells; 0 where no shot may slip between two of them
    for (const k in H.rooms) {
      const r = H.rooms[k]; b.rect(r.x0, r.y0, r.x0 + r.w - 1, r.y0 + r.h - 1, 'f');
      const taken = new Set(); for (const q of r.things) if (q.w) for (let i = 0; i < q.w; i++) for (let j = 0; j < q.h; j++) taken.add((r.x0 + q.cx + i) + ',' + (r.y0 + q.cy + j));
      for (const [x, y, w, h] of r.pit || []) { pit = true; b.rect(r.x0 + x, r.y0 + y, r.x0 + x + w - 1, r.y0 + y + h - 1, 'x'); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) taken.add((r.x0 + x + i) + ',' + (r.y0 + y + j)); }
      for (const [x, y] of r.spikes || []) spikes.push([r.x0 + x, r.y0 + y]); for (const [k, x, y] of r.props || []) { b.prop(k, r.x0 + x, r.y0 + y); taken.add((r.x0 + x) + ',' + (r.y0 + y)); }
      b.room(r.name, k === H.start ? 'start' : 'glade', r.x0 + (r.w - 1) / 2, r.y0 + (r.h - 1) / 2, (r.w - 1) / 2, (r.h - 1) / 2);
      // A free cell near the middle: finish() closes every pocket without a name.
      let best = null; for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if (!taken.has((r.x0 + i) + ',' + (r.y0 + j))) { const g = Math.hypot(i - (r.w - 1) / 2, j - (r.h - 1) / 2); if ((!best || g < best[0]) && !r.things.some(({rect: w}) => w && Math.abs(r.X0 + (i + 0.5) * T - w.x - w.w / 2) < w.w / 2 + 17 && Math.abs(r.Y0 + (j + 0.5) * T - w.y - w.h / 2) < w.h / 2 + 17)) best = [g, r.x0 + i, r.y0 + j]; }
      b.point(k, best[1], best[2]);
    }
    const out = b.finish({name: H.name, theme, land: theme, view: [0, 0, COLS, ROWS], dry: pit ? 'x' : ''}); out.plan.spikes = spikes; return out;
  }

  // Only what is there now stands in the way: a case that was carried off, a thing of the other layer is parked far away, as an open door is
  // (dungeon.js: sync). Host and guest both ask, from the same words. all: everything back to its place. True when something changed.
  function stand(s, all = false) {
    const x = s.tale?.x, H = x && HOUSES[x.id], l = H?.solids; if (!l || !s.walls || s.plan?.name !== H.name) return false;
    const f = new Set(String(x.f || '').split(',')), from = s.plan.base - l.length; let moved = false;
    l.forEach((q, i) => { const w = s.walls[from + i], X = all || view(q, f, x.now || 0) ? q.rect.x : -9000; if (w && w.x !== X) { w.x = X; moved = true; } });
    return moved;
  }

  // ==== A party in the house =============================================================================
  class House {
    constructor(t, d, id) {
      Object.assign(this, {t, d, id, H: HOUSES[id], now: 0, lock: '', busy: 0, keys: [], tucked: new Map(), past: new Map(), came: null, warn: 0, key: '', calm: 0, stay: 0, stuck: 0});
      this.f = new Set(String(t.bag.x || '').split(',').filter(Boolean));
      t.house = this; if (this.H.bare !== undefined) t.v.bare = false; this.x = t.v.x = {id, now: 0, f: '', lock: '', g: 0, gr: ''};   // from here on the house says who has something in the hands
      d.s.dg.flags = 3;
      const step = d.step; d.step = (dt, keys) => { this.keys = keys || []; step.call(d, dt, keys); };
      const fall = d.onWipe; d.onWipe = () => { this.fell = true; fall?.(); };
      const follow = d.follow; d.follow = (p, i, h) => this.walkOn(p, i, h, follow);
      d.thin = true; this.write();
    }
    // ---- What has happened
    has(k) { return this.f.has(k); }
    on(text) { return holds(this.f, text); }
    set(...l) { let n = 0; for (const k of l.flatMap(w => String(w).split(' '))) if (k && !this.f.has(k)) { this.f.add(k); n++; } if (n) this.write(); return n > 0; }
    clear(...l) { let n = 0; for (const k of l) if (this.f.delete(k)) n++; if (n) this.write(); }
    got(item) { return this.f.has('i_' + item); }
    give(item, by = this.t.me, quiet = false) { if (!this.set('i_' + item)) return; this.d.e.emit('nhatdo', by, -1, item); if (!quiet) this.t.pop(by, 'Lấy được: ' + ITEMS[item].name + '.'); }
    lose(item) { this.clear('i_' + item); }
    ask(id) { if (!this.f.has('a_' + id)) this.set('q_' + id); }
    answer(id) { this.set('q_' + id, 'a_' + id); }
    write() { const x = [...this.f].join(); this.t.bag.x = x; this.x.f = x; this.x.now = this.now; this.x.lock = this.lock; if (stand(this.d.s)) this.d.blockedKey = null; this.key = ''; this.t.v.save = (this.t.v.save || 0) + 1; }
    room(p = this.t.me) { return roomAt(this.H, p); }
    get here() { return this.H.rooms[this.room()] || this.H.rooms[this.H.start]; }
    pt(room, x, y) { const r = this.H.rooms[room]; return {x: r.X0 + x * T, y: r.Y0 + y * T}; }
    people() { const l = this.d.heroes.filter(h => !h.bot); return l.length ? l : [this.t.me]; }

    // ---- From room to room
    put(p, x, y) { const d = this.d, i = d.heroes.indexOf(p), q = d.free(x, y) ? {x, y} : d.closest({x, y}) || {x, y}; this.stood?.set(p, roomAt(this.H, q)); delete p.leapX; delete p.leapY; if (p.air) { p.air = ''; p.skillTime = 0; } p.x = q.x; p.y = q.y; p.dash = null; p.hop = null; if (d.hero[i]) { d.hero[i].prev = null; d.hero[i].wp = null; } if (p.puppet) { p.puppet.x = q.x; p.puppet.y = q.y; } }
    // Everybody round one place of one room.
    gather(room, x, y, who = this.d.heroes) {
      const c = this.pt(room, x, y), d = this.d, home = d.piece(d.closest(c) || c), out = [], here = d.heroes.filter(o => !who.includes(o) && o.alive && !o.away && this.room(o) === room);
      for (let ring = 0; out.length < who.length && ring < 9; ring++) for (let k = 0; k < (ring ? 8 : 1) && out.length < who.length; k++) { const a = k / 8 * Math.PI * 2 + ring * 0.4, q = {x: c.x + Math.cos(a) * ring * 34, y: c.y + Math.sin(a) * ring * 28}; if (d.free(q.x, q.y) && d.piece(q) === home && out.every(o => gap(o, q) > 38) && here.every(o => gap(o, q) > 38)) out.push(q); }
      who.forEach((p, k) => { const q = out[k] || out[0] || c; this.put(p, q.x, q.y); });
    }
    go(p, D, side) {
      const to = side === 'A' ? D.B : D.A, [a, b] = DIR[to.dir]; this.put(p, to.x - a * 22, to.y - b * 22); this.past.set(p, this.t.clock + 0.4);
      this.d.e.emit('quacua', p, this.d.heroes.indexOf(p)); if (p === this.t.me) this.came = {x: p.x, y: p.y, t: this.t.clock};
    }
    // A leap, a dive or a dash never ends behind a wall: the doors are the only way from one room to the next.
    walls() {
      const d = this.d; this.stood ||= new Map();
      for (const p of d.heroes) {
        const was = this.stood.get(p), r = was && this.H.rooms[was]; if (!r || !p.alive || p.away) { const k = this.room(p); if (k && d.free(p.x, p.y)) this.stood.set(p, k); continue; }
        const back = q => { const a = {x: Math.max(r.X0 + 40, Math.min(r.X1 - 40, q.x)), y: Math.max(r.Y0 + 40, Math.min(r.Y1 - 40, q.y))}; return d.free(a.x, a.y) ? a : d.closest(a) || a; };
        if (Number.isFinite(p.leapX) && roomAt(this.H, {x: p.leapX, y: p.leapY}) !== was) { const q = back({x: p.leapX, y: p.leapY}); p.leapX = q.x; p.leapY = q.y; }
        if (!p.air && this.room(p) !== was) { const q = back(p); p.x = q.x; p.y = q.y; p.dash = null; }
      }
    }
    // Whoever walks against a door that is open goes through it.
    doors() {
      if (this.lock || this.busy) return;
      this.people().forEach(p => {
        if (!p.alive || p.away || p.air || p.hop || this.t.clock < (this.past.get(p) || 0)) return;
        const i = this.t.s.players.indexOf(p), I = this.keys[i] || {}, bot = p.bot, a = Number.isFinite(I.moveA) ? I.moveA : null, vx = a === null ? (I.right ? 1 : 0) - (I.left ? 1 : 0) : Math.cos(a), vy = a === null ? (I.down ? 1 : 0) - (I.up ? 1 : 0) : Math.sin(a), r = this.H.rooms[this.room(p)]; if (!r) return;
        for (const D of r.doors) {
          const s = D.A.room === r.id ? 'A' : 'B', E = D[s], [dx, dy] = DIR[E.dir]; if (!opened(D, this.f, this.now)) continue;
          const side = dx ? Math.abs(p.y - E.y) : Math.abs(p.x - E.x), deep = dx ? (p.x - E.x) * dx : (p.y - E.y) * dy;
          if (side < 34 && deep > -13 && (bot ? this.aim?.D === D : vx * dx + vy * dy > 0.35)) {
            const no = this.H.hold?.call(this, D, r.id); if (no) { this.past.set(p, this.t.clock + 1.6); this.t.pop(p, no); return; }   // open, and yet nobody dares go through
            this.go(p, D, s); return;
          }
        }
      });
    }
    // apart: who has stayed behind for the sake of the story, asleep in another room.
    // The machine's heroes are where the leader is: they come in through the same door a moment later.
    along() {
      const me = this.t.me, room = this.room(me); if (!room) return;
      this.d.heroes.forEach((p, k) => { if (p === me || !p.bot || this.apart?.has(p)) return; p.away = me.away; if (this.room(p) === room || !p.alive || this.came && this.t.clock < this.came.t + 0.25 + k * 0.12) return; const c = this.came || me; this.gather(room, (c.x - this.H.rooms[room].X0) / T, (c.y - this.H.rooms[room].Y0) / T, [p]); });
    }
    walkOn(p, i, h, follow) {
      const d = this.d, me = this.t.me, real = d.heroes.some(q => !q.bot && q.alive);
      if (this.t.v.plates || d.heroes.some(q => q.down) || d.mobs.some(m => m.hot && !m.calm && !m.yielded)) return follow.call(d, p, i, h);
      const lead = p === me && !real ? null : me, goal = lead || this.guide(p), near = lead ? 88 + 22 * i : 7;
      // Whoever has stopped stays, though pushed a step away: no walking to and fro in a full room.
      const near2 = near + (lead && h.halt ? 64 : 0); h.halt = !!goal && gap(p, goal) < near2;
      if (!goal || h.halt || this.room(p) !== this.room(goal)) return {moveA: lead ? this.aside(p, i, h) : undefined, pace: 0.6, fire: false};
      if (h.goal !== goal || !h.wp || gap(p, h.wp) < 10 || (h.route = (h.route || 0) - 0.1) <= 0) { h.goal = goal; h.wp = d.leg(p, goal); h.route = 0.8; }
      return {moveA: Math.atan2(h.wp.y - p.y, h.wp.x - p.x), pace: 1, fire: false};
    }

    // The world stands still while somebody talks, also for the one who was just passing through a friend:
    // whoever is played by the computer still takes the last steps out from under them.
    part(dt) {
      const d = this.d, all = d.heroes.filter(q => q.alive && !q.away && !q.down && !this.tucked.has(q));
      all.forEach((p, i) => {
        if (!p.bot) return; const o = all.filter((q, k) => q !== p && (k < i || !q.bot) && gap(q, p) < 30).sort((a, b) => gap(a, p) - gap(b, p))[0]; if (!o) return;
        const a = gap(o, p) < 2 ? i * 2.1 : Math.atan2(p.y - o.y, p.x - o.x), s = 90 * dt;
        for (const k of [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1]) if (d.free(p.x + Math.cos(a + k) * 18, p.y + Math.sin(a + k) * 18)) { p.x += Math.cos(a + k) * s; p.y += Math.sin(a + k) * s; return; }
      });
    }

    // Nobody stands inside somebody else: whoever comes later in the list takes a step to the side.
    aside(p, i, h) {
      const d = this.d, t = this.t.clock; if (t < (h.off || 0)) return h.offA;
      const o = d.heroes.filter((q, k) => q !== p && (k < i || !q.bot) && q.alive && !q.away && gap(q, p) < 34).sort((a, b) => gap(a, p) - gap(b, p))[0]; if (!o) return undefined;
      const a = gap(o, p) < 2 ? i * 2.1 : Math.atan2(p.y - o.y, p.x - o.x);
      for (const k of [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1]) if (d.free(p.x + Math.cos(a + k) * 30, p.y + Math.sin(a + k) * 30)) { h.off = t + 0.16; return h.offA = a + k; }
      return undefined;
    }

    // ---- What can be reached: the things and shut doors of every room somebody is in
    spots() {
      const t = this.t, rooms = [...new Set(this.people().map(p => this.room(p)))], key = rooms.join() + '|' + this.now + this.lock + (this.busy ? 1 : 0) + this.f.size + '|' + [...this.tucked.values()].map(q => q.id).join();
      if (key === this.key) return; this.key = key;
      for (const q of t.v.spots.filter(o => o.nha)) t.drop(q);
      if (this.busy || this.lock) return;
      for (const id of rooms) {
        const r = this.H.rooms[id]; if (!r) continue;
        for (const q of r.things) { const v = view(q, this.f, this.now); if (!v || !live(v)) continue; const hid = [...this.tucked.values()].includes(q); t.put({nha: q.id, x: q.sx, y: q.sy, r: q.r, act: hid ? this.people().length > 1 ? 'Núp, chui ra' : 'Chui ra' : v.act || (v.get ? 'Lấy' : v.doc ? 'Đọc' : v.hide ? 'Núp' : 'Xem'), secs: hid ? 0 : v.secs || 0, lit: 'nha', stay: true, run: s => this.use(q, s.by)}); }
        for (const D of r.doors) if (!D.hidden && !opened(D, this.f, this.now)) { const E = D.A.room === id ? D.A : D.B; t.put({nha: 'cua ' + D.id, x: E.x, y: E.y, r: 46, act: D.act || 'Mở cửa', secs: D.secs && this.on(D.need) ? D.secs : 0, lit: 'nha', stay: true, run: s => this.unlock(D, s.by)}); }
      }
    }
    // text: a word over the head; a list: lines the leader says; a list of lists: [who, ...lines] one after another.
    *tell(text, by) { if (!text) return; const x = typeof text === 'function' ? text(this) : text; if (!x) return; if (typeof x === 'string') { this.t.pop(by || this.t.me, x); return; } if (typeof x[0] === 'string') { yield* this.t.say('toi', ...x); return; } for (const [who, ...l] of x) yield* this.t.say(who, ...l); }
    *use(q, by = this.t.me) {
      const v = view(q, this.f, this.now), t = this.t; if (!v || this.busy) return; const first = !this.f.has('u_' + q.id);
      if (v.hide) { this.tuck(by, q); return; }
      if (v.need && !v.need.split(' ').every(k => this.got(k))) { yield* this.tell(v.no, by); return; }
      this.d.e.emit(v.sound || 'cham', q, -1); if (q.own || v.once) this.set('u_' + q.id);
      this.busy++; if (v.clock) { yield* this.clockIn(q); this.busy--; return; }
      if (v.doc) yield* this.read(v.doc);
      if (!first && v.again) yield* this.tell(v.again, by); else { if (v.say) yield* this.tell(v.say, by); if (v.pop) yield* this.tell(v.pop, by); }
      if (v.get) for (const k of v.get.split(' ')) this.give(k, by, !!(v.pop || v.say)); if (v.set) this.set(v.set); if (v.ask) this.ask(v.ask); if (v.tell) this.answer(v.tell); if (v.find) t.find(v.find);
      if (v.run) yield* v.run.call(this, t, this, by, first);
      this.busy--;
    }
    *unlock(D, by = this.t.me) {
      if (this.busy) return; const layer = this.now ? D.nn : D.nd, need = D.key;
      if (need && this.got(need) && (this.now ? D.now : D.day) !== 'x') { this.set('c_' + D.id); this.d.e.emit('mokhoa', by, -1); this.t.pop(by, D.ok || 'Đúng chìa rồi.'); return; }
      if (D.run) { this.busy++; yield* D.run.call(this, this.t, this, by); this.busy--; return; }
      this.d.e.emit('khoacua', by, -1); yield* this.tell(typeof layer === 'function' ? layer(this) : layer || 'Khoá rồi.', by);
    }
    // A paper held up to the light; whoever has read it finds it again in the notebook.
    *read(id) { const D = DOCS[id]; this.set('d_' + id); this.t.pic = 'doc_' + id; this.d.e.emit('giay', this.t.me, -1); yield* this.tell(D.note || ['…'], this.t.me); this.t.pic = ''; if (D.ask) this.ask(D.ask); if (D.tell) this.answer(D.tell); if (D.set) this.set(D.set); if (D.find) this.t.find(D.find); }

    // ---- Two layers of time in the same walls. Everybody goes together.
    *clockIn(q) { const to = 1 - this.now; if (this.H.shift) { if ((yield* this.H.shift.call(this, this.t, this, to, q)) === false) return; } yield* this.shift(to); }
    *shift(to, room = '', x = 0, y = 0) {
      const t = this.t, me = t.me; this.busy++; this.d.e.emit('chamcong', me, -1, to ? 'ra' : 'vao'); yield* t.lids(1, 0.5);
      this.out(); this.sweep(); this.now = to; if (!room) { room = this.room(me); x = (me.x - this.H.rooms[room].X0) / T; y = (me.y - this.H.rooms[room].Y0) / T; } this.gather(room, x, y); this.set('lop' + to); this.write(); this.stay = 26;
      yield* t.wait(0.7); this.d.e.emit(to ? 'gioluat' : 'chuongsang', me, -1); yield* t.lids(0, 0.7); this.busy--;
    }
    // ---- Out of sight: in a wardrobe, under a table. Nobody moves until they climb out again.
    tuck(p, q) { if (this.tucked.has(p)) { const o = this.tucked.get(p); this.tucked.delete(p); p.away = false; this.put(p, o.sx, o.sy); } else { this.tucked.set(p, q); p.away = true; } this.d.e.emit('chuitu', q, -1); this.key = ''; }
    out() { for (const [p] of this.tucked) p.away = false; this.tucked.clear(); for (const p of this.d.heroes) if (p.bot) p.away = false; this.key = ''; }
    sweep() { const d = this.d; d.later = []; for (const w of d.waves || []) w.left = 0; for (const m of [...d.mobs]) if (!m.gone) d.remove(m); d.hush(); d.s.marks = []; }

    // ---- A fight: the doors of that room are shut until it is over. false: the party fell, and woke up in its beds.
    // kinds: one wave, or a list of waves, each of them when the one before is gone. each(n): the n-th begins.
    *fight(room, kinds, {text = 'Dọn sạch căn phòng', why = 'Cửa kẹt cứng, chưa ra được', chief = null, gap: every = 0.35, each = null, spots = null} = {}) {
      const t = this.t, d = this.d, r = this.H.rooms[room], c = {x: (r.X0 + r.X1) / 2, y: (r.Y0 + r.Y1) / 2}; this.out(); for (const p of d.heroes) if (this.room(p) !== room) this.gather(room, r.w / 2, r.h / 2, [p]);
      this.lock = room; this.fell = false; this.write(); d.e.emit('dongcua', c, -1); t.goal(text); t.why(why);
      const m = chief ? d.chief(chief[0], c.x, c.y - 30, chief[1] || null, chief[2] || 1) : null, rest = Array.isArray(kinds[0]) ? [...kinds] : kinds.length ? [kinds] : [], next = () => { each?.(waves.length); waves.push(spots && !waves.length ? d.wave(rest.shift(), spots, {lo: 0, hi: 20, gap: 0.9}) : d.wave(rest.shift(), c, {lo: 70, hi: Math.min(r.w, r.h * 1.6) * T * 0.45, gap: every})); }, waves = []; if (rest.length) next();
      if (m) m.hot = true;
      // What it calls may land behind a wall: nobody could reach it there, so it is put back into the room.
      while (!this.fell && (waves.some(w => !d.done(w)) || rest.length || m && !m.gone)) { if (rest.length && waves.every(w => d.done(w))) next(); for (const o of d.mobs) if (!o.gone && o.p && this.room(o.p) !== room) { const a = {x: Math.max(r.X0 + 44, Math.min(r.X1 - 44, o.p.x)), y: Math.max(r.Y0 + 44, Math.min(r.Y1 - 44, o.p.y))}, q = d.free(a.x, a.y) ? a : d.closest(a) || c; o.p.x = q.x; o.p.y = q.y; } yield; }
      this.lock = ''; if (this.fell) { this.sweep(); this.d.s.dg.flags = 3; yield* this.bed('nga'); return false; }
      this.sweep(); this.up(); this.write(); d.e.emit('mocua', c, -1); d.heal(0.5); t.prize?.(); return true;
    }
    // Whoever lies on the floor is helped up: nobody is left behind in a room the others have gone out of.
    up() { this.d.heroes.forEach((p, i) => { if (p.down) this.d.getUp(p, i, 0.5); }); }
    // Back in the beds of the first room: nothing is lost but the way. nest: where that is now, in a house that has no beds (school.js: the room of the lesson).
    *bed(why) {
      const t = this.t, S = this.nest || this.H.bed; this.busy++; yield* t.lids(1, 0.35); this.out(); this.sweep(); for (const f of [...t.v.folk]) if (f.guard) t.gone(f); this.lock = ''; this.now = 0; this.warn = 0; this.x.g = 0; this.up(); this.d.heal(1);
      this.gather(S.room, S.x, S.y); this.write(); yield* t.wait(0.8); if (S.say) yield* S.say.call(this, t, this, why); yield* t.lids(0, 0.9); this.rest = 90; this.busy--;
    }

    // ---- The one with the lamp. First his boots, then the light under the door, then he comes in.
    *patrol() {
      const G = this.H.guard, t = this.t, d = this.d; this.rest = G.first || 50;
      const idle = () => this.now !== 0 || !this.on(G.if) || this.busy || this.lock || this.stay > 0;
      for (;;) {
        while (this.rest > 0 || idle()) { if (!idle()) this.rest -= t.dt; yield; }
        const room = this.room(); if (!room || G.safe?.includes(room)) { this.rest = 14; continue; }
        const r = this.H.rooms[room], E = this.gate(r); if (!E) { this.rest = 20; continue; }
        let left = G.warn || 8, beat = 0; this.x.gr = room;
        while (left > 0 && !idle()) { left -= t.dt; this.x.g = clamp(1 - left / (G.warn || 8), 0.05, 1); if ((beat -= t.dt) <= 0) { beat = 0.62; d.e.emit('ungcop', E, -1, String(Math.round(this.x.g * 100))); } yield; }
        if (idle()) { this.x.g = 0; this.rest = 24; continue; }
        // He is in the room. Along a corridor he walks from one end to the other.
        const long = r.w > 18, from = long ? {x: gap(t.me, {x: r.X0, y: t.me.y}) > gap(t.me, {x: r.X1, y: t.me.y}) ? r.X0 + 40 : r.X1 - 40, y: (r.Y0 + r.Y1) / 2} : E, to = long ? {x: from.x < (r.X0 + r.X1) / 2 ? r.X1 - 40 : r.X0 + 40, y: from.y} : d.closest({x: (r.X0 + r.X1) / 2, y: (r.Y0 + r.Y1) / 2 + 20});
        const f = t.folk('camden', from.x, from.y, {kind: 'camden', guard: true, speed: long ? 118 : 74, fade: 0}); d.e.emit('mocua', from, -1); let grace = 0.9, got = null;
        const look = () => { if ((grace -= t.dt) > 0 || this.busy) return; for (const p of this.people()) if (!p.away && p.alive && this.room(p) === room && gap(p, f) < 300 && d.clear(p, f, 6)) got = p; };
        f.to = {...to}; while (f.to && !got && !this.now) { look(); yield; }
        if (!long && !got && !this.now) { for (let k = 0; k < 4 && !got; k++) { f.a = [0.3, 2.8, 1.57, -1.57][k]; for (let u = 0; u < 0.8 && !got; u += t.dt) { look(); yield; } } this.t.bark('camdenn', this.H.guard.words[Math.floor(Math.random() * this.H.guard.words.length)]); f.to = {x: E.x, y: E.y}; while (f.to && !got && !this.now) { look(); yield; } }
        this.x.g = 0; this.rest = roll(...(G.every || [75, 115]));
        if (got && !this.now && !this.busy) { this.busy++; f.to = {x: got.x, y: got.y}; f.pace = 260; t.emote('giat', [got], 1); d.e.emit('batgap', got, -1); for (let u = 0; u < 0.7; u += t.dt) yield; t.gone(f); this.t.bag.bat = (this.t.bag.bat || 0) + 1; yield* this.bed('bat'); this.busy--; }   // caught is caught: no paper is opened and no door is gone through any more
        else t.gone(f, true);
      }
    }
    gate(r) { const l = r.doors.filter(D => opened(D, this.f, 0) && !D.secret); const D = l[0]; return D ? D.A.room === r.id ? D.A : D.B : null; }
    // Something was loud: he comes sooner.
    noise(secs = 5) { if (this.rest !== undefined) this.rest = Math.min(this.rest, secs); this.stay = 0; }

    // ---- Every tick
    scenes() {
      if (this.busy || this.lock) return; const rooms = this.people().map(p => this.room(p));
      for (const S of this.H.scenes || []) { if (this.f.has('e_' + S.id) || S.lay !== undefined && S.lay !== this.now || S.in && !rooms.includes(S.in) || !this.on(S.if)) continue; this.busy++; this.t.also(this.play(S)); return; }
    }
    *play(S) { const ok = yield* S.run.call(this, this.t, this); this.busy--; this.own = false;   // own: the scene says itself what there is to do
      if (ok !== false) this.set('e_' + S.id); }
    step(dt) {
      const t = this.t; this.stay = Math.max(0, this.stay - dt);
      for (const [p, q] of this.tucked) { p.x = q.sx; p.y = q.sy; p.fire = false; }
      this.walls(); this.doors(); this.along(); const k = this.room(); if (k && !this.f.has('r_' + k)) this.set('r_' + k);
      this.scenes(); this.spots();
      const G = this.H.goal?.call(this, this); if (G && !this.lock && !this.own && !this.busy && !t.v.plates) { if (t.v.goal !== t.fill(G[0])) t.goal(G[0]); t.why(G[1]); }
      this.d.s.dg.hunt.dark = this.now ? this.H.dark ?? 0.62 : this.H.dim ?? 0;
      if (this.t.me.bot) this.hand();
    }
    *run() { if (this.H.guard) this.t.also(this.patrol()); while (!this.has('het')) { this.step(this.t.dt); yield; } }

    // ---- What a party without a player does (tests): the list of the house, one thing after another
    // 'x': until x was used or unlocked; 'x:y': go on with x until y has happened; '@room': go there.
    next() { for (const w of this.path || this.H.path) { const [id, till] = w.split(':'); if (id[0] === '@') { if (!this.f.has(till || 'r_' + id.slice(1))) return {room: id.slice(1)}; continue; } if (till ? !this.f.has(till) : !this.f.has('u_' + id) && !this.f.has('c_' + id)) return this.H.ids[id] ? {q: this.H.ids[id]} : {D: this.H.doors.find(D => D.id === id)}; } return null; }
    // The way there through doors that are open and the clocks: a list of [door side or clock].
    route(goal) {
      const start = this.room() + this.now, seen = new Map([[start, null]]), line = [[this.room(), this.now]];
      const fits = (room, now) => goal.room ? room === goal.room : goal.q ? goal.q.room === room && (() => { const v = view(goal.q, this.f, now), o = view(goal.q, this.f, 1 - now); return v && live(v) && (deep(v) || !(o && deep(o))); })() : (goal.D.A.room === room || goal.D.B.room === room) && goal.D[now ? 'now' : 'day'] !== 'x';
      for (const [room, now] of line) {
        if (fits(room, now)) { const way = []; let k = room + now; while (seen.get(k)) { const [p, step] = seen.get(k); way.unshift(step); k = p; } return way; }
        const r = this.H.rooms[room], add = (a, b, step) => { const k = a + b; if (!seen.has(k)) { seen.set(k, [room + now, step]); line.push([a, b]); } };
        for (const D of r.doors) { const free = opened(D, this.f, now), s = D.A.room === room ? 'A' : 'B'; if (free || !D.hidden && (now ? D.now : D.day) !== 'x' && (D.key && this.got(D.key) || D.can && this.on(D.can))) add(D[s === 'A' ? 'B' : 'A'].room, now, {D, s, turn: !free}); }
        for (const q of r.things) if (q.clock) { const v = view(q, this.f, now); if (v) add(room, 1 - now, {q}); }
      }
      return null;
    }
    hole(room = this.room()) { const me = this.t.me; return this.H.rooms[room].things.filter(q => { const v = view(q, this.f, this.now); return v && v.hide; }).sort((a, b) => gap({x: a.sx, y: a.sy}, me) - gap({x: b.sx, y: b.sy}, me))[0] || null; }
    // A question with one right answer: a party without a player takes it, unless it is told to be wrong now and then (slip).
    *pick(who, text, list, right) { const t = this.t, was = t.lean; if (t.auto && !(t.slip && Math.random() < t.slip)) t.lean = right; const k = yield* t.ask(who, text, list); t.lean = was; return k; }
    guide(p) {
      if (this.busy) return null; this.aim = null;
      const hole = this.x.g > 0.2 && !this.now && this.x.gr === this.room() ? this.hole() : null; if (hole) { this.aim = {q: hole, hide: 1}; return Object.assign(this.spotOf ||= {}, {x: hole.sx, y: hole.sy, id: hole.id}); }
      const n = this.next(); if (!n) return null;
      const way = this.route(n); if (!way) { this.lost = n; return null; } this.lost = null;
      const s = way[0] || (n.q ? {q: n.q} : n.D ? {D: n.D, s: n.D.A.room === this.room() ? 'A' : 'B', turn: true} : null); if (!s) return null;
      this.aim = s; if (s.q) return this.spotOf ||= {}, Object.assign(this.spotOf, {x: s.q.sx, y: s.q.sy, id: s.q.id}); const E = s.D[s.s], [a, b] = DIR[E.dir]; return this.spotOf ||= {}, Object.assign(this.spotOf, {x: E.x + a * 6, y: E.y + b * 6, id: s.D.id});
    }
    hand() {
      if (this.busy || this.lock || this.t.held) return; const s = this.aim, me = this.t.me;
      if (this.tucked.has(me)) { if (!this.x.g && !this.t.v.folk.some(f => f.guard)) this.tuck(me, this.tucked.get(me)); return; } if (!s) return; const id = s.q ? s.q.id : s.turn ? 'cua ' + s.D.id : '';

      const q = id && this.t.v.spots.find(o => o.nha === id); if (q && gap(me, q) < q.r && !this.t.hands.has(me) && this.t.clock > (this.again || 0)) { this.again = this.t.clock + 0.7; this.aim = null; this.t.start(q, me); }
    }
  }

  // A lock with number wheels, for everybody at once: the number most people have set is tried. -1: nobody wants to.
  Tale.prototype.dial = function* (who, text, n, right) {
    this.v.ask = {who, text: this.fill(text), pic: this.pic, options: [{t: 'Thôi'}], dial: n, n: ++this.said, left: 0, all: 0}; this.heard.clear(); this.since = 0; this.held = true; this.holder = this.now; yield;
    for (let t = 0; ; t += this.dt) { if (this.auto && t > 0.05) break; if (this.settled(this.dt)) break; yield; }
    const k = this.auto ? this.slip && Math.random() < this.slip ? 708 : 1 + right : this.choice(); this.v.ask = null; this.held = false; this.free(); return k - 1;
  };
  globalThis.Explore = {HOUSES, KINDS, ITEMS, DOCS, ASKS, House, house, board, stand, FOOT, view, live, opened, holds, bare, empty, unskilled, roomAt, DIR};
})();
