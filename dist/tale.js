// Hội Thợ Săn: tells a story over a running match. A script is a generator: it says
// a line, waits for the player, sets a goal, watches the fight. It hangs on engine.tale, so the same
// thing works in a trek, the old dungeon and Chạy Bo. No screen in here: tale-ui.js draws s.tale.
(() => {
  'use strict';
  const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  // Counting in words: a party of six says "sáu", not "6".
  const SO = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai', 'mười ba', 'mười bốn', 'mười lăm', 'mười sáu', 'mười bảy', 'mười tám', 'mười chín', 'hai mươi', 'hai mươi mốt'];
  const so = n => SO[n] ?? String(n), So = n => { const w = so(n); return w[0].toUpperCase() + w.slice(1); };
  // Who can speak. pic: which sheet and which row (tale-ui.js), color: the name on the panel.
  const WHO = {
    man: {name: 'Cô Mận', pic: ['f', 'man'], color: '#ffb3c8'}, manx: {name: 'Mận Bên Kia', pic: ['f', 'man'], shade: true, color: '#d9b8ff'},
    be: {name: 'Bé Nhớt', pic: ['t', 'nhotcon'], color: '#c0e97c'}, menhot: {name: 'Vua Nhớt', pic: ['q', 'vua'], color: '#9fe86a'}, mut: {name: 'Lão Nấu Mứt', pic: ['q', 'lo'], color: '#ff9a5a'},
    cunhan: {name: 'Nhớt Già Trong Hũ', pic: ['q', 'nhot'], color: '#ffd84a'},
    chutu: {name: 'Chú Tư', pic: ['f', 'chutu'], color: '#ffd84a'}, xam: {name: 'Ông Khách Áo Xám', pic: ['f', 'aoxam'], color: '#cfd6e4'}, cuop: {name: 'Cướp Đường', pic: ['f', 'cuop'], color: '#ff9a7a'}, nghecon: {name: 'Nghê Con', pic: ['t', 'nghecon'], color: '#9ff0c8'}, nghe: {name: 'Nghê Mẹ', pic: ['q', 'nghe'], color: '#9ff0c8'},
    bacu: {name: 'Bà Cụ Đan Len', pic: ['f', 'bacu'], color: '#ffc9e0'}, cauam: {name: 'Cậu Ấm', pic: ['f', 'cauam'], color: '#ffe27a'}, nhac: {name: 'Nhạc Công', pic: ['f', 'nhaccong'], color: '#a8e4ff'}, thuytruong: {name: 'Thuyền Phó', pic: ['f', 'thuypho'], color: '#ffffff'}, noc: {name: 'Thuyền Trưởng Cá Nóc', pic: ['f', 'noc'], color: '#ff9a5a'}, haitac: {name: 'Cướp Biển', pic: ['f', 'haitac'], color: '#ff9a7a'},
    truonglang: {name: 'Trưởng Làng', pic: ['f', 'truonglang'], color: '#ffe27a'}, beti: {name: 'Bé Tí', pic: ['f', 'beti'], color: '#ffc27a'}, thurung: {name: 'Bọ Húc Con', pic: ['q', 'huc'], color: '#f3a85c'}, huc: {name: 'Bọ Húc Chúa', pic: ['q', 'huc'], color: '#ff9a5a'},
    linh: {name: 'Lính Gác', pic: ['f', 'linh'], color: '#ffd27a'}, doitruong: {name: 'Đội Trưởng Gác', pic: ['q', 'truong'], color: '#ff9a7a'}, baho: {name: 'Bá Hộ', pic: ['f', 'baho'], color: '#ffcf40'},
    rua: {name: 'Cụ Rùa', pic: ['q', 'rua'], color: '#9ff0c8'}, nhatky: {name: 'Trang Nhật Ký', pic: ['x', 'giay'], color: '#f6eccb'}, chedo: {name: 'Trùm', pic: ['q', 'vua'], color: '#ff9a7a'},
    phicong: {name: 'Phi Công', pic: ['f', 'phicong'], color: '#a8e4ff'}, doithu: {name: 'Người Lạ Trên Bộ Đàm', pic: ['f', 'phicong'], shade: true, color: '#ff9ad0'}, radio: {name: 'Loa Trên Đảo', pic: ['x', 'loa'], color: '#ff9a7a'},
    ke: {name: '', pic: ['x', ''], color: '#e9d9a8', tells: true},   // whoever tells it: no name, no face, no box, only words over the picture (tale-ui.js). What can be seen and heard, and how time goes by
    toi: {name: 'Bạn', pic: ['h', ''], color: '#64f4ff'}, ban: {name: 'Bạn', pic: ['h', ''], color: '#9fdcff'}, bong: {name: 'Bóng Của Bạn', pic: ['h', ''], shade: true, color: '#c08bff'}, thu: {name: 'Mảnh Thư Tím', pic: ['x', 'thu'], color: '#d9b8ff'}, nho: {name: 'Mảnh Giấy Không Ký Tên', pic: ['x', 'giay'], color: '#f6eccb'}, thung: {name: 'Cái Thùng', pic: ['x', 'thung'], color: '#dcb277'}, bang: {name: 'Bảng Nhiệm Vụ', pic: ['x', 'giay'], color: '#d9b8ff'}, phonhi: {name: 'Phó Nhì Mắt Chột', pic: ['f', 'phonhi'], color: '#ff9a5a'}
  };

  class Tale {
    // quest: a row of Quests.LIST. script: function* (tale, dungeon or null).
    // bag: what an earlier part left behind (saga.js).
    // past: how the jobs done before this one ended, and the purple pieces already held (app.js: pastOf).
    constructor(engine, quest, script, bag = {}, past = {}) {
      this.e = engine; this.s = engine.state; this.d = engine.dungeon || null; this.quest = quest;
      this.auto = false;       // tests and parties without a player: nobody has to press anything
      this.held = false; this.dt = 0; this.heard = new Map(); this.since = 0; this.hands = new Map(); this.clock = 0; this.said = 0; this.side = []; this.calls = []; this.bag = {...bag}; this.pic = '';
      this.was = past?.ways || {}; this.pieces = past?.shards || [];
      this.cast = null;        // who the heroes are, by hero, in a story that is about them (the opening): {red: 'anh', green: 'ut'}
      this.v = this.s.tale = {line: null, ask: null, bark: null, goal: '', note: '', marks: [], spots: [], near: -1, folk: [], end: '', way: '', shard: false, bars: [], busy: [], naps: [], wear: null, moc: null, viet: null, skip: false, plates: null, title: '', extra: [], left: 0,
        why: '', known: '', bare: !!quest.bare || !!globalThis.Explore?.empty(quest.land, bag), lids: quest.parts ? 1 : 0, rank: '', ch: quest.ch || 0, onto: 0, clues: 0, whole: false, things: [], pops: [], emos: [], scare: '', acts: [], learn: null};
      this.whose = new WeakMap(); this.mouth = null; this.turnOf = 0;
      this.main = script.call(this, this, this.d);
    }
    // ---- How many are going. The story is told to a party of one as well as to a party of eight, so no
    // script writes down a number of people or calls the party "bạn" by itself:
    //   {n} {N} {#}   the size of the party: sáu, Sáu, 6
    //   {bạn|mấy bạn} the first for somebody alone, the second for two and more
    // Every line, goal, note, answer and key goes through fill().
    get party() { return this.d ? this.d.heroes : this.s.players.filter(p => p.team === this.me.team && p.tankId !== 'mob'); }
    get many() { return this.party.length; }
    // How another job ended for whoever leads the party: its answer, or '' if it was never done. A line
    // may look back on it; no scene may need it, the jobs come in any order.
    past(id) { return this.was[id] || (id in this.was ? 'xong' : ''); }
    so(n) { return so(n); }
    So(n) { return So(n); }
    fill(text) {
      if (typeof text !== 'string' || !text.includes('{')) return text;
      const n = this.many; return text.replace(/\{(n|N|#|[^{}|]*\|[^{}|]*)\}/g, (_, w) => w === 'n' ? so(n) : w === 'N' ? So(n) : w === '#' ? n : w.split('|')[n > 1 ? 1 : 0]);
    }
    // The party by name: "An, Bình và Chi", or "An, Bình, Chi và 3 người nữa".
    names(most = 4) { const l = this.party.map(p => String(p.name || '').trim() || 'Bạn'), n = l.length, some = n > most ? l.slice(0, most - 1) : l.slice(0, -1); return n < 2 ? l[0] : some.join(', ') + ' và ' + (n > most ? n - some.length + ' người nữa' : l[n - 1]); }
    // Whose mouth a line comes out of. 'toi': the one who leads the party, the host of the room: that one does
    // the talking. What a friend has set going alone (a drawer, a door they knock at) the friend says, and
    // `mouth` gives the word to somebody for a moment. The others see that name and face, not "Bạn".
    // 'ban': the others in the party, one after another; somebody who goes alone says it to themselves.
    voice(who) {
      if (who !== 'toi' && who !== 'ban') return null;
      const P = this.s.players, by = this.mouth || this.whose.get(this.now) || this.me;
      if (who === 'toi') return P.indexOf(by);
      const all = this.party.filter(p => p !== by && !p.away); return all.length ? P.indexOf(all[this.turnOf++ % all.length]) : null;
    }
    // In a story about two people of its own the words are theirs, whoever plays them: 'toi' is the one who leads the party, 'ban' the other one.
    role(who) {
      if (!this.cast || who !== 'toi' && who !== 'ban') return this.mask?.[who] || who;   // mask: whoever has not told their name yet is only a passenger (bus.js)
      const by = this.mouth || this.whose.get(this.now) || this.me, me = this.cast[by.tankId]; return who === 'toi' ? me || who : Object.values(this.cast).find(w => w !== me) || who;
    }
    // Whom the next line of 'ban' comes from; k: the one so many after that. For what somebody feels while they say it (emote).
    friend(k = 0) { const all = this.party.filter(p => p !== this.me && !p.away); return all.length ? all[(this.turnOf + k) % all.length] : null; }
    // ---- The clock. The engine calls this once a step, also while the world stands still.
    step(dt) {
      this.dt = dt; this.clock += dt; this.empty();
      // While a line is up only the one who says it goes on.
      const run = g => { this.now = g; const done = g.next().done; this.now = null; return done; };
      if (this.held) { if (run(this.holder)) { this.held = false; if (this.holder === this.main) this.main = null; this.side = this.side.filter(g => g !== this.holder); } this.house?.part(dt); }
      else {
        if (this.main && run(this.main)) this.main = null;
        for (const g of [...this.side]) if (!this.held && run(g)) this.side = this.side.filter(o => o !== g);
      }
      this.v.held = this.held; this.heads(dt);
      if (this.held) return;
      const b = this.v.bark;
      if (b && (b.t -= dt) <= 0) this.v.bark = null;
      if (!this.v.bark && this.calls.length) this.v.bark = this.calls.shift();
      this.stepFolk(dt); this.reach(dt);
    }
    also(gen) { this.side.push(gen); }
    // Nobody shoots with empty hands (explore.js: bare). Once there is something in them, the machine's heroes need not let go first.
    empty() {
      const w = this.e.waitRelease, now = !!globalThis.Explore?.bare(this.v); if (!w || !now && !this.wasBare) return; this.wasBare = now;
      for (const p of this.party) { const i = this.s.players.indexOf(p); if (now) { w[i] = true; p.charge = 0; } else if (p.bot) w[i] = false; }
    }
    get me() { return this.s.players.find(p => !p.bot && p.team !== 'mob') || this.s.players[0]; }
    heroes() { return this.d ? this.d.heroes : [this.me]; }
    // Everybody who plays, by number: friends in the same room read and choose together.
    people() { return this.s.players.map((p, i) => i).filter(i => { const p = this.s.players[i]; return !p.bot && p.team !== 'mob' && p.team !== 'dummy'; }); }
    // Who has pressed so far (`heard`: number → answer). True once that settles it: everybody has, or
    // GRACE seconds have gone by since the first one. Nobody can hold the party up.
    settled(dt) {
      const now = this.v.ask || this.v.line, all = this.people(), got = all.filter(i => this.heard.has(i)).length;
      if (now) { now.of = Math.max(1, all.length); now.got = got; if (now.options && now.of > 1) now.votes = now.options.map((_, k) => all.filter(i => this.heard.get(i) === k).length); }
      if (!this.heard.size) return false;
      this.since += dt;
      return got >= all.length || this.since >= Tale.GRACE;
    }
    // The answer most people want; as many for another one: the one the host is for, or whichever was asked for first.
    choice() { const n = new Map(); for (const k of this.heard.values()) n.set(k, (n.get(k) || 0) + 1); const most = Math.max(0, ...n.values()), mine = this.heard.get(this.s.players.indexOf(this.me)); if (n.get(mine) === most) return mine; for (const [k, m] of n) if (m === most) return k; return -1; }

    // ---- What a script can do
    *wait(t) { while ((t -= this.dt) > 0) yield; }
    *until(test, max = Infinity) { for (let t = 0; !test() && t < max; t += this.dt) yield; }
    // Lines that stop the world until somebody has read them.
    *say(who, ...lines) {
      who = this.role(who); const i = this.voice(who);
      for (const text of lines) {
        this.v.line = {who, text: this.fill(text), n: ++this.said, pic: this.pic, ...(i === null ? {} : {i})}; this.held = true; this.holder = this.now; this.heard.clear(); this.since = 0;
        yield;
        for (let t = 0; !this.settled(this.dt) && !(this.auto && t > 0.05); t += this.dt) yield;
      }
      this.v.line = null; this.held = false; this.free();
    }
    // A choice. live: the world goes on, and after `live` seconds the last answer is taken.
    *ask(who, text, options, live = 0) {
      who = this.role(who); this.v.ask = {who, text: this.fill(text), pic: this.pic, options: options.map(o => typeof o === 'string' ? {t: this.fill(o)} : {...o, t: this.fill(o.t), s: this.fill(o.s)}), n: ++this.said, left: Math.max(0, live), all: Math.max(0, live)}; this.heard.clear(); this.since = 0; this.picked = -1; this.held = !live; this.holder = this.now;
      yield;
      for (let t = 0; this.picked < 0; t += this.dt) {
        if (this.auto && t > 0.05) this.picked = this.lean ?? Math.floor(Math.random() * options.length);
        else if (this.settled(this.dt)) this.picked = this.choice();
        else if (live > 0) { this.v.ask.left = Math.max(0, live - t); if (t >= live) this.picked = this.heard.size ? this.choice() : options.length - 1; }
        if (this.picked < 0) yield;
      }
      const k = clamp(this.picked, 0, options.length - 1);
      this.v.ask = null; this.held = false; this.free();
      return k;
    }
    // The world stands still with something in mid-air, until test() is true or `secs` have gone by: there is one key to press (school.js: the first roll).
    *still(test, secs = 8) { this.held = true; this.holder = this.now; yield; for (let t = 0; t < secs && !test() && !(this.auto && t > 0.3); t += this.dt) yield; this.held = false; }
    // The card of what one is about to learn: which keys, what they do (Tale.CARDS), drawn where the goal stands (school-art.js).
    // n: how often it has to be done, learnt() counts. big: in the middle of the picture, while the world stands still. lesson(): put away.
    lesson(id = '', {n = 0, big = false} = {}) { this.v.learn = id ? {id, n, got: 0, big} : null; if (id) this.e.emit?.('baihoc', this.me, 0); }
    learnt(k = 1) { const q = this.v.learn; if (q && q.got < q.n) { q.got = Math.min(q.n, q.got + k); this.e.emit?.('lamduoc', this.me, 0); } }
    // Something called out while the fight goes on. It stays long enough to be read by somebody who is busy.
    bark(who, text, secs = 2.4 + text.length * 0.064) { who = this.role(who); const i = this.voice(who); text = this.fill(text); this.calls.push({who, text, t: Math.max(secs, 1.1 + text.length * 0.045), n: ++this.said, ...(i === null ? {} : {i})}); if (this.calls.length > 5) this.calls.shift(); }
    // ---- Over somebody's head, while the world goes on: words nobody has to press away (pop), and what they
    // Nobody is led through a table. The last steps are free: the place they go to may be the chair itself. Whoever is held up too long goes straight on,
    // or a scene would wait for them for ever.
    round(p, to, far, pace, dt) {
      const m = this.led ??= new WeakMap(), l = m.get(p) || {x: 0, y: 0, t: 0}; m.set(p, l); if (l.x !== to.x || l.y !== to.y) { l.x = to.x; l.y = to.y; l.t = far / pace * 1.8 + 1; } l.t -= dt;
      if (this.d?.s.walls && !p.wing && far > 40 && l.t > 0) globalThis.Engine.kit.separateFromWalls(p, this.d.s.walls, 11);
    }
    // feel, the way it is shown in small games (emote): 'giat' startled, 'hoi' puzzled, 'im' lost for words,
    // 'run' trembling, 'khoc' in tears. who: one, or a list; of the party or people of the story. secs: Infinity until calm().
    pop(h, text, secs = 1.8 + text.length * 0.058) { const i = this.s.players.indexOf(h); if (i < 0) return; this.v.pops = this.v.pops.filter(q => q.i !== i); this.v.pops.push({i, text: this.fill(text), n: ++this.said, t: secs}); }
    emote(k, who = this.party, secs = 1.5) {
      for (const h of [who].flat().filter(Boolean)) { const i = this.s.players.indexOf(h); if (i < 0) { h.emo = k; h.emoT = secs; continue; } this.v.emos = this.v.emos.filter(q => q.i !== i); if (h.alive) this.v.emos.push({i, k, n: ++this.said, t: secs}); }
      this.e.emit?.('camxuc', [who].flat().find(Boolean) || this.me, 0, k);
    }
    // ---- The heroes act too, not only the people of the story: whoever is told to do something is seen doing it.
    // While they are led they cannot walk off: they are held where the story has them (hop, as on a pad, never lifted).
    pin(h, secs = 20) { h.dash = null; h.hop = {t: 0, d: secs, x0: h.x, y0: h.y, x1: h.x, y1: h.y, high: 0, lift: 0, soft: 1}; }
    // Runs up to a place, round whatever stands in the way.
    *run(h, x, y, pace = 270) {
      const legs = {p: h, r: 14, wayTime: 0}, to = {x, y}; let u = 0;
      for (; u < 4 && gap(h, to) > Math.max(5, pace * this.dt); u += this.dt) { const a = this.d?.way && gap(h, to) > 60 ? this.d.way(legs, to) : Math.atan2(y - h.y, x - h.x); h.x += Math.cos(a) * pace * this.dt; h.y += Math.sin(a) * pace * this.dt; this.round(h, to, gap(h, to), pace, this.dt); this.pin(h); yield; }
      h.x = x; h.y = y; this.pin(h);
    }
    // Beside somebody, on the side one comes from, if there is room.
    beside(h, f, far = 30, low = 4) { const s = h.x < f.x ? -1 : 1, l = [s, -s].map(k => ({x: f.x + k * far, y: f.y + low})); return l.find(q => !this.d || this.d.free(q.x, q.y)) || l[0]; }
    // An arm out to somebody: 'niu' tugs at their coat, 'nam' takes their hand, 'cao' reaches up to their face. 'cam': looks at what is in the hand.
    // to: somebody who plays, or one of the people. Until let(h).
    grip(h, k, to = null) { const i = this.s.players.indexOf(h), j = this.s.players.indexOf(to); this.v.acts = [...this.v.acts.filter(q => q.i !== i), {i, k, to: to ? j < 0 ? to.kind : String(j) : '', l: to ? to.x < h.x : false}]; this.pin(h); }
    let(h) { const i = this.s.players.indexOf(h); this.v.acts = this.v.acts.filter(q => q.i !== i); h.hop = null; }
    // Thrown back: they land a little way off, on their feet.
    shove(h, dx, dy) { this.let(h); const q = this.d?.closest({x: h.x + dx, y: h.y + dy}) || {x: h.x + dx, y: h.y + dy}; this.v.acts.push({i: this.s.players.indexOf(h), k: 'nga', to: '', l: dx > 0}); h.hop = {t: 0, d: 0.34, x0: h.x, y0: h.y, x1: q.x, y1: q.y, high: 14, lift: 0, soft: 1}; }
    // The picture goes to a place, and closer to it (z), so that what somebody does there can be seen. backOff(): back to whoever plays.
    closeUp(q, z = 1.6) { this.v.look = {x: q.x, y: q.y, z}; }
    backOff() { this.v.look = null; }
    calm() { this.v.emos = []; for (const f of this.v.folk) f.emo = ''; }
    heads(dt) {
      const v = this.v; if (v.pops.length && v.pops.some(q => (q.t -= dt) <= 0)) v.pops = v.pops.filter(q => q.t > 0);
      if (v.emos.length && v.emos.some(q => (q.t -= dt) <= 0)) v.emos = v.emos.filter(q => q.t > 0);
      for (const f of v.folk) if (f.emo && (f.emoT -= dt) <= 0) f.emo = '';
    }
    // What to do now, and where: marks are things with x and y (they may move).
    goal(text, ...marks) { this.v.goal = this.fill(text); if (!text) this.v.why = ''; this.v.marks = marks.flat().filter(Boolean); if (this.v.goal && this.v.goal !== this.told) { this.told = this.v.goal; this.e.emit?.('viecmoi', this.me, 0); } }
    // Why one does it. Nobody should have to guess what a job is for: it stands under the goal until the next one.
    why(text) { this.v.why = this.fill(text); }
    note(text) { this.v.note = this.fill(text); }
    // A line on the slip at the end, with Đồng Cổ for it.
    earn(text, dong = 0) { this.v.extra.push({text: this.fill(text), dong}); }
    end(text, way = '') { this.v.end = this.fill(text); this.v.way = way; }
    // A piece of purple paper is a call that nobody answered: on the front what it was, on the back half a
    // line in a hand one has seen somewhere. The backs of the three fit together (S.guong).
    *purple(text) {
      const n = this.pieces.length; yield* this.say('thu', text);
      if (!this.pieces.includes(this.quest.id) && n < 3) yield* this.say('thu', ['Mặt sau có nửa dòng chữ. Nét chữ này thấy ở đâu rồi.', 'Mặt sau cũng có chữ, cùng một nét. Ghép với mảnh trước thì khớp.', 'Mặt sau khớp với hai mảnh kia. Đọc được rồi: đó là một tờ nhiệm vụ.'][n]);
      this.shard();
    }
    shard() { this.v.shard = true; this.e.emit?.('manhthu', this.me, 0); }
    // The player let go of a panel with the fire button: that press is not a shot.
    free() { if (this.e.waitRelease) this.s.players.forEach((p, i) => { if (!p.bot && p.team !== 'mob') this.e.waitRelease[i] = true; }); }
    // Somebody read the line, or answers k. i: who (the first one who plays, unless said), n: the line
    // they saw: a press that comes late over the network does not skip the next one.
    next(k = -1, i = this.people()[0] ?? 0, n = null) {
      const now = this.v.ask || this.v.line; if (!now || n !== null && n !== now.n) return false;
      if (this.v.ask && !(k >= 0 && k < (this.v.ask.dial ? 10 ** this.v.ask.dial + 1 : this.v.ask.options.length))) return false;   // dial: 0 leaves it, 1 + the number tries it
      this.heard.set(i, this.v.ask ? k : 0); return true;
    }

    // ---- Things to press E at. Nothing points at them: who comes near sees the thing itself light up (trek-art.js: touched).
    // lit: which thing that is, by the name of its kind, or a painted one of flight-art.js; left out: the nearest one.
    // secs: how long it takes, standing by. main: the party's own bots do it too when nobody plays.
    // crew: work to share out. Bots with empty hands go and do it beside whoever plays, taking `crew` seconds over it.
    put(q) { q = {r: 62, act: 'Xem', secs: 0, p: 0, main: false, done: false, ...q}; q.act = this.fill(q.act); this.v.spots.push(q); return q; }
    *use(q) { q = this.put({main: true, ...q}); while (!q.done) yield; return q; }
    drop(q) { this.v.spots = this.v.spots.filter(o => o !== q); for (const [p, o] of this.hands) if (o === q) this.hands.delete(p); }
    // Everybody has a pair of hands: `hands` says who works at what. Two at the same thing are twice as fast.
    reach(dt) {
      const v = this.v, P = this.s.players;
      for (const [p, q] of [...this.hands]) {
        if (this.hands.get(p) !== q) continue;   // a friend has just finished it
        if (!p.alive || q.off || gap(p, q) > q.r * (q.live && p.bot ? 5 : 1) + 16) { this.hands.delete(p); continue; }
        if (q.giu && p === this.me && !p.bot && !this.auto && !this.held1) { this.hands.delete(p); continue; }   // giu: only as long as the key is down; what has been done stays (keep)
        q.p = Math.min(1, q.p + dt / (q.crew && p.bot ? q.crew : q.secs));
        if (q.p >= 1) { for (const [o, k] of this.hands) if (k === q) this.hands.delete(o); this.finish(q, p); }
      }
      const busy = new Set(this.hands.values());
      for (const q of v.spots) if (q.p > 0 && q.keep !== true && !busy.has(q)) q.p = Math.max(0, q.p - dt * 0.4);
      // Bots do what the party is there for.
      const me = this.me, out = !this.d && me && !me.alive && this.e.party;   // out: on an island of parties whoever plays is down, and the friends left carry on
      if (!this.hands.size && (this.auto || !me || me.bot || out)) for (const q of v.spots) { if (!q.main || q.off) continue; const h = (out ? out.of(me.team) : this.heroes()).find(o => o.alive && !o.air && gap(o, q) < q.r * (q.live ? 4 : 1)); if (h) { this.start(q, h); break; } }
      for (const q of v.spots) if (q.crew && !q.off) { const h = this.heroes().find(o => o.bot && o.alive && !o.down && !this.hands.has(o) && gap(o, q) < q.r); if (h) this.start(q, h); }
      v.busy = [...this.hands].map(([p, q]) => ({i: P.indexOf(p), x: q.x, y: q.y, p: q.p}));
      v.near = Tale.within(this.s, P.indexOf(me));
    }
    // Player i presses the key for whatever is in reach.
    use2(i = this.s.players.indexOf(this.me)) { const p = this.s.players[i], q = this.v.spots[Tale.within(this.s, i)]; if (!q || this.held || this.hands.has(p)) return false; this.start(q, p); return true; }
    start(q, by) { if (q.secs) this.hands.set(by, q); else this.finish(q, by); }
    finish(q, by) { q.done = true; q.by = by; if (!q.stay) this.drop(q); else q.done = false; if (q.run) { const g = q.run.call(this, q); this.whose.set(g, by); this.also(g); } this.e.emit?.('xongviec', q, 0); }

    // Who stands on which of the places w.list. True once everybody who can stand has one.
    stand(w) {
      const up = this.heroes().filter(h => h.alive && !h.air && !h.down), free = [...up]; w.n = 0;
      for (const q of w.list) { q.on = free.filter(h => gap(h, q) < w.r).sort((a, b) => gap(a, q) - gap(b, q))[0] || null; if (q.on) { free.splice(free.indexOf(q.on), 1); w.n++; } }
      w.need = Math.max(1, Math.min(w.list.length, up.length) - (w.spare || 0));
      return w.n >= w.need;
    }
    // Places for a whole party out of a few: the points of `list` first, then more beside each of them in
    // turn, on ground one can walk to. Whatever the size of the party, nobody stands about without one.
    spread(list, {n = this.many, wide = 62, most = 8} = {}) {
      const out = list.slice(), d = this.d, ok = q => out.every(o => gap(o, q) > wide * 0.8) && (!d || d.free(q.x, q.y) && [[18, 0], [-18, 0], [0, 18], [0, -18]].every(([a, b]) => d.free(q.x + a, q.y + b)) && d.piece(q) === d.piece(list[0]));
      const round = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2], [2, 0], [-2, 0], [2, 1], [-2, 1], [0, -2], [2, 2], [-2, 2], [3, 0], [-3, 0], [3, 1], [-3, 1]];
      for (let k = 0; out.length < Math.min(most, n) && k < 64; k++) { const c = list[k % list.length], q = round.map(([a, b]) => ({x: c.x + a * wide, y: c.y + b * wide})).find(ok); if (q) out.push(q); }
      return out;
    }
    // ---- Work for several at once: a place for each, and it only moves while enough of them stand there.
    // Whoever is down is not waited for, so nobody gets stuck. Bots take their places (Trek.follow) and leave one for the player.
    // A big party is never held up by one who went to get a drink: once half of them have stood there for
    // Tale.PATIENCE seconds the work needs one fewer, then one fewer every few seconds. With only machines for friends it takes
    // twice as long: they do come, unless one of them is caught somewhere.
    *together(text, places, {secs = 1.2, r = 46, look = '', note = '', each = null} = {}) {
      const w = this.v.plates = {list: places.map(q => ({x: q.x, y: q.y, on: null})), p: 0, n: 0, need: 1, r, look};
      for (let still = 0, idle = 0; w.p < 1;) {
        // Everything started over in the middle of it (18:06, a fall in front of a boss) and took the places away: they are back once everybody can see again.
        if (!this.v.plates && this.v.lids < 0.5) { this.v.plates = w; w.p = w.spare = 0; still = idle = 0; }
        const all = this.stand(w), real = this.people(), alone = real.length === 1, late = (alone ? this.heroes() : real.map(i => this.s.players[i])).filter(p => p.alive && !w.list.some(q => q.on === p)), was = w.p; w.p = clamp(w.p + (all ? this.dt / secs : -this.dt * 0.5), 0, 1); w.on = all; each?.(w, w.p - was);
        this.goal(text + ' · ' + w.n + '/' + w.need + ' người', ...w.list.filter(q => !q.on));
        // Everybody is waiting for one person: say so, kindly.
        still = !all && w.n === w.need - 1 && late.length ? still + this.dt : 0;
        const here = real.some(i => w.list.some(q => q.on === this.s.players[i]));
        idle = !all && here && w.n * 2 >= w.need ? idle + this.dt : all ? idle : 0;
        if (!all && idle > Tale.PATIENCE * (alone ? 2 : 1) + (w.spare || 0) * 4) w.spare = (w.spare || 0) + 1;
        this.note(w.spare && late.length ? (late.length > 1 ? 'Mấy người kia đang bận' : late[0].name + ' đang bận') + '. Ai có mặt thì làm luôn' : still > 1.5 && real.length > 1 ? 'Còn chờ ' + late[0].name : note);
        yield;
      }
      this.v.plates = null; this.note('');
    }

    // ---- People: they stand, walk, follow. Nothing hurts them.
    // sheet and kind: which picture; act: 'dung' | 'di' | 'vui' | 'so'.
    // The fight with a boss is for one closed place (hunt.js: lock). Everybody comes in first, then the way out shuts
    // and `who` says why. A party that falls wakes up in front of it and may go back in. d.unlock() when it is over.
    *seal(who = '', line = '') { const d = this.d; if (!d?.ring) return; yield* this.until(() => d.gather(this.dt), 14); d.lock(); this.note(''); if (who) this.bark(who, line); }
    folk(id, x, y, o = {}) { const f = {id, x, y, a: 0, act: 'dung', speed: 92, to: null, line: null, follow: null, hop: 0, scale: 1, sheet: 'f', kind: id, name: '', shade: false, hide: false, t: Math.random() * 9, ...o}; this.v.folk.push(f); return f; }
    // slow: they fade into the dark instead of being gone from one picture to the next. fade: 0 when made, and they come out of it.
    gone(f, slow = false) { if (slow) { f.to = null; f.leave = 0.5; } else this.v.folk = this.v.folk.filter(o => o !== f); }
    *walk(f, x, y, speed = f.speed) { f.to = {x, y}; f.pace = speed; while (f.to) yield; }
    stepFolk(dt) {
      for (const f of this.v.folk) {
        f.t += dt; if (f.leave) { if ((f.leave -= dt) <= 0) { this.gone(f); continue; } f.fade = Math.min(f.fade ?? 1, f.leave * 2); } else if (f.fade < 1) f.fade = Math.min(1, f.fade + dt * 2.4);
        let to = f.to, pace = f.pace || f.speed;
        if (!to && f.follow) { const q = typeof f.follow === 'function' ? f.follow() : f.follow; if (q && gap(q, f) > (f.near || 74)) { to = q; pace = Math.min(320, f.speed + Math.max(0, gap(q, f) - 120) * 1.4); } if (q && gap(q, f) > 1100) { f.x = q.x - 40; f.y = q.y + 10; } }
        if (!to) { if (f.act === 'di') f.act = 'dung'; f.to = null; continue; }
        const g = gap(f, to);
        if (g < Math.max(6, pace * dt)) { if (f.to) { f.x = to.x; f.y = to.y; } f.to = null; f.act = 'dung'; continue; }
        let a = Math.atan2(to.y - f.y, to.x - f.x);
        if (this.d?.way && !f.wing) a = this.d.way(f.legs ??= {p: f, r: 12, wayTime: 0}, to);
        else if (!this.d && !f.wing && !f.straight && g > 90) { const l = f.legs ??= {t: 0, q: null}; if ((l.t -= dt) <= 0) { l.t = 0.4; l.q = globalThis.Engine.kit.waypoint(this.e, f, to); } if (l.q) a = Math.atan2(l.q.y - f.y, l.q.x - f.x); }   // Chạy Bo: the ways between the houses
        f.x += Math.cos(a) * pace * dt; f.y += Math.sin(a) * pace * dt; this.round(f, to, g, pace, dt); f.a = a; f.act = 'di';
      }
    }
    // A bar on the screen: something to keep alive, or to fill.
    bar(name, get, color = '#5fd35a') { const b = {name: this.fill(name), v: 1, color}; this.v.bars.push(b); this.also((function* () { while (this.v.bars.includes(b)) { b.v = clamp(get(), 0, 1); yield; } }).call(this)); return b; }
    unbar(b) { this.v.bars = this.v.bars.filter(o => o !== b); }
  }
  // What player i can press E at: its place in v.spots, -1 for nothing. A guest asks the same of its own copy.
  function within(s, i) {
    const p = s.players[i], v = s.tale; let best = -1, near = 1e9;
    if (p?.alive && !p.air && !v?.busy.some(b => b.i === i)) v?.spots.forEach((q, k) => { const g = gap(p, q); if (!q.off && g < q.r && g < near) { near = g; best = k; } });
    return best;
  }
  // Every script by quest id; the files of the trips add theirs.
  const SCRIPTS = {};
  // A scene in the hall itself, between two trips (app.js: welcome). It is over when its script has come to its end.
  function scene(engine, id, past = {}) { engine.tale = new Tale(engine, {id}, SCRIPTS[id], {}, past); engine.state.tale.quest = id; return engine.tale; }
  // What the story calls somebody who plays: the name they have given themselves; a name the game has made up for a guest is none.
  const OWN = {red: 'Nam', green: 'An'}, called = p => /^(Tân binh|Tay lái|Người chơi)( |$)/.test(p.name) || !p.name ? OWN[p.tankId] || p.name : p.name;
  // A story in parts has one script a part: SCRIPTS[id + '1'], '2' … (saga.js). part counts from 0.
  function attach(engine, id, part = 0, bag = {}, past = {}) {
    const quest = globalThis.Quests.at(id, part), script = SCRIPTS[id + (quest?.parts ? quest.ch + 1 : '')];
    if (!quest || !script) return null;
    engine.tale = new Tale(engine, quest, script, bag, past); engine.state.tale.quest = id;
    if (quest.parts) { const known = globalThis.Saga.found(id, bag); engine.tale.v.clues = known.length; engine.tale.v.known = known.map(c => c.id).join(); engine.tale.v.rank = quest.ch ? quest.truth : ''; }
    if (engine.dungeon) engine.dungeon.t = engine.tale;
    return engine.tale;
  }
  // What can be learnt (lesson): keys at a keyboard, the button on a phone (hud-art.js; 'can': the stick), what it is for, and how, said for each of the two.
  const CARDS = {};
  globalThis.Tale = Object.assign(Tale, {WHO, SCRIPTS, CARDS, attach, scene, within, called, OWN, so, So, GRACE: 7, PATIENCE: 14});
})();
