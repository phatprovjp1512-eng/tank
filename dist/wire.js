// Hội Thợ Săn over the network: a trip as friends in the same room see it. The host plays the trip
// (trek.js, tale.js); here its story and its things become a table of small rows, {name: value}.
// A guest gets a row only when it changed since it last got one, so a cart, a dozen people and forty
// things cost next to nothing while they stand still. No screen in here, no story either.
// network.js calls: slim(state) and changes(state, sent) on the host; new Scene().take(rows) and
// .fill(state) on a guest. Whatever comes in is checked row by row: numbers, lengths, no markup.
(() => {
  'use strict';
  const MANY = 8;   // the most who go on a trip (Quests.PARTY)
  const n0 = v => Math.round(v) || 0, n2 = v => Math.round(v * 100) / 100 || 0;
  const ids = new WeakMap(); let last = 0;
  const idOf = o => { let n = ids.get(o); if (!n) ids.set(o, n = ++last); return n; };
  // The plain part of a thing: numbers, words, yes and no. Whoever it points at stays at home.
  const plain = (o, ...skip) => { const out = {}; for (const k in o) { const v = o[k], t = typeof v; if (skip.includes(k)) continue; if (t === 'number') out[k] = Number.isInteger(v) ? v : n2(v); else if (t === 'string' || t === 'boolean') out[k] = v; } return out; };
  const at = o => o && Number.isFinite(o.x) ? {x: n0(o.x), y: n0(o.y)} : null;
  const words = o => o && {who: o.who, text: o.text, n: o.n, ...(o.pic ? {pic: o.pic} : {}), ...(o.i >= 0 ? {i: o.i} : {})};

  // ---- The host's side
  function rows(s) {
    const v = s.tale, dg = s.dg, h = dg?.hunt, tr = dg?.trek, out = {};
    if (v) {
      out.tale = {quest: v.quest || '', goal: v.goal, why: v.why || '', note: v.note, title: v.title, end: v.end, way: v.way, shard: !!v.shard, held: !!v.held, left: v.left || 0, wood: v.wood || 0, part: v.part || 0, boat: !!v.boat, pair: !!v.pair, bare: !!v.bare, look: v.look?.z ? {...at(v.look), z: n2(v.look.z)} : at(v.look)};
      if (v.lids || v.ch || v.rank || v.clues || v.onto || v.whole) out.saga = {lids: n2(v.lids), known: v.known || '', scare: v.scare || '', rank: v.rank || '', ch: v.ch || 0, onto: v.onto || 0, clues: v.clues || 0, whole: !!v.whole};   // a story in parts (saga.js)
      if (v.x) out.x = {id: v.x.id, now: v.x.now, f: v.x.f, lock: v.x.lock, g: Math.round(v.x.g * 20) / 20, gr: v.x.gr};   // a house one searches (explore.js)
      if (v.things?.length) out.sights = v.things.map(q => ({...plain(q), x: n0(q.x), y: n0(q.y), t: undefined}));
      out.line = v.line && {...words(v.line), got: v.line.got || 0, of: v.line.of || 1};
      out.ask = v.ask && {...words(v.ask), all: v.ask.all || 0, left: Math.round((v.ask.left || 0) * 5) / 5, got: v.ask.got || 0, of: v.ask.of || 1, options: v.ask.options.map(o => ({t: o.t, s: o.s || ''})), votes: v.ask.votes || [], ...(v.ask.dial ? {dial: v.ask.dial} : {})};
      out.bark = v.bark && words(v.bark);
      if (v.learn) out.learn = {id: v.learn.id, n: v.learn.n, got: v.learn.got, big: !!v.learn.big};   // the card of a lesson (tale.js: lesson)
      out.marks = v.marks.filter(m => m && m.alive !== false).flatMap(m => [n0(m.x), n0(m.y)]);
      out.spots = v.spots.map(q => [n0(q.x), n0(q.y), n0(q.r), q.act, (q.main ? 1 : 0) + (q.off ? 2 : 0) + (q.live ? 4 : 0), q.lit || '']);
      out.heads = v.pops.map(q => [q.i, q.text, q.n]);
      out.emos = v.emos.map(q => [q.i, q.k, q.n]);
      out.acts = (v.acts || []).map(q => [q.i, q.k, q.to, q.l ? 1 : 0]);
      out.busy = (v.busy || []).map(q => [q.i, n0(q.x), n0(q.y), n2(q.p)]);
      out.naps = (v.naps || []).slice();
      out.plates = v.plates && {p: n2(v.plates.p), n: v.plates.n, need: v.plates.need, r: v.plates.r, look: v.plates.look || '', on: !!v.plates.on, list: v.plates.list.flatMap(q => [n0(q.x), n0(q.y), q.on ? 1 : 0])};
      out.bars = v.bars.map(b => [b.name, n2(b.v), b.color]);
      out.extra = v.extra.map(o => [o.text, o.dong]);
      // People: what they look like seldom changes, where they are does.
      out.folk = v.folk.flatMap(f => { const id = idOf(f); out['f' + id] = plain(f, 'x', 'y', 'a', 't', 'jump', 'speed', 'pace', 'near', 'id', 'legs', 'emoT'); return [id, n0(f.x), n0(f.y), n0((f.a || 0) * 100), n0((f.jump || 0) * 100)]; });
    }
    if (h) {
      out.hunt = {quest: h.quest, boss: h.boss, trek: !!h.trek, clue: h.clue, known: !!h.known, met: !!h.met, dark: n2(h.dark), task: h.task || '', where: h.where || '', place: h.place || '', x: n0(h.x), y: n0(h.y), sneaks: h.sneaks || 0, returns: h.returns || 0, camp: at(h.camp), lair: at(h.lair), gate: at(h.gate), ring: h.ring || null};
      out.tracks = h.tracks.flatMap(q => [n0(q[0]), n0(q[1]), n0(q[2] * 100), n0(q[3] * 10), q[4] ? 1 : 0, q[5] ? 1 : 0]);
      out.traps = h.traps.flatMap(q => [n0(q.x), n0(q.y), Math.ceil(q.off || 0)]);
      out.finds = h.spots.map(q => plain(q));
    }
    if (tr) {
      out.ground = s.terrain;   // a ship comes alongside, a plank falls: letters of the ground change
      out.trek = {rest: at(tr.rest), gust: tr.gust ? {a: n2(tr.gust.a), on: tr.gust.on ? 1 : 0, warn: tr.gust.warn ? 1 : 0} : null};
      out.ships = (s.plan?.ships || []).map(q => plain(q));
      out.things = tr.things.map(q => { const id = idOf(q); out['t' + id] = {...plain(q, 't'), ...(q.w ? {w: {wide: n0(q.w.wide), tall: n0(q.w.tall)}} : {})}; return id; });
      out.wards = tr.wards.map(q => { const id = idOf(q); out['w' + id] = plain(q, 'cry'); return id; });
      out.pads = tr.pads.map(q => plain(q));
      out.eyes = tr.eyes.map(e => [n0(e.x), n0(e.y), n0(e.a * 100), n0(e.r), n0(e.w * 100), n0((e.doubt || 0) * 100), ...Array.from({length: 11}, (_, k) => n0(e.rays[k] ?? e.r))]);
    }
    if (s.party) out.party = {flares: s.party.flares, left: s.party.left, all: s.party.all, mine: s.party.mine, place: s.party.place || 0, wait: (s.party.wait || []).map(v => Math.ceil(v * 10) / 10)};
    return out;
  }
  // What is left of the frame once the table has the rest.
  // Most of what a hero carries is nothing at all most of the time (no shield up, no jump, no blade out). With
  // eight of them that was the better half of a frame, so what is blank stays at home and a guest puts it back.
  const BLANK = Object.fromEntries([
    ...'score kills color deaths skillTime skillCd invuln reload orbs help powerTime cooldown charge recover combo comboTime shadowTime dashLeft slowTime guard guardCharge cleave bash rest orbit reveal swing'.split(' ').map(k => [k, 0]),
    ...'regen down piloting padded bot'.split(' ').map(k => [k, false]), ...'pick power air'.split(' ').map(k => [k, '']), ['alive', true]]);
  const lean = p => { const out = {}; for (const k in p) if (p[k] !== BLANK[k] || !(k in BLANK)) out[k] = p[k]; return out; };
  const fatten = list => { if (Array.isArray(list)) for (const p of list) if (p && typeof p === 'object') for (const k in BLANK) p[k] ??= BLANK[k]; };
  function slim(s) {
    if (!s.tale && !s.dg?.hunt) return s;
    const out = {...s, players: s.players.map(lean), tale: undefined, party: undefined};
    if (s.dg) { out.dg = {...s.dg, hunt: undefined, trek: undefined}; if (s.plan && s.dg.hunt) out.plan = planOf(s.plan); }
    return out;
  }
  // The plan without what only the host's rules need (named places, rounds of the guards, paths).
  const planOf = p => ({floor: p.floor, boss: p.boss, ev: p.ev, base: p.base, land: p.land, name: p.name, view: p.view, dry: p.dry, spikes: p.spikes,
    rooms: p.rooms.map(r => ({x0: n0(r.x0), y0: n0(r.y0), x1: n0(r.x1), y1: n0(r.y1), k: r.k, n: r.n, name: r.name, x: n2(r.x), y: n2(r.y), from: r.from ?? -1, d: r.d ?? -1, doors: r.doors || [], ...(r.th ? {th: r.th} : {})})),
    doors: p.doors.map(d => ({...plain(d), room: d.room ?? 0})), props: p.props.map(d => ({...plain(d), room: d.room ?? 0}))});
  // {name: value} of every row somebody who was sent `sent` has not got yet; `sent` is brought up to date.
  // table: rows() as text, made once a frame for all guests.
  const table = s => { const out = {}, r = rows(s); for (const k in r) out[k] = JSON.stringify(r[k] ?? null); return out; };
  function changes(table, sent) {
    const list = [];
    for (const k in table) if (sent[k] !== table[k]) { list.push('"' + k + '":' + table[k]); sent[k] = table[k]; }
    for (const k in sent) if (!(k in table)) { list.push('"' + k + '":null'); delete sent[k]; }
    return '{' + list.join(',') + '}';
  }

  // ---- A guest's side: nothing gets in unchecked
  class Bad extends Error {}
  const bad = () => { throw new Bad('row'); };
  const num = (v, lo = -2e5, hi = 2e5) => typeof v === 'number' && v >= lo && v <= hi ? v : bad();
  const whole = (v, lo, hi) => Number.isInteger(num(v, lo, hi)) ? v : bad();
  const str = (v, most = 80) => typeof v === 'string' && v.length <= most ? v.replace(/[<>&\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, '') : bad();
  const word = (v, most = 16) => typeof v === 'string' && v.length <= most && /^[\w-]*$/.test(v) ? v : bad();
  const list = (v, most, f) => Array.isArray(v) && v.length <= most ? f ? v.map(f) : v : bad();
  const flat = (v, width, most) => { list(v, width * most, q => num(q)); if (v.length % width) bad(); return Array.from({length: v.length / width}, (_, k) => v.slice(k * width, k * width + width)); };
  const spot = v => v && {x: num(v.x), y: num(v.y)};
  const flag = v => typeof v === 'boolean' ? v : bad();
  const tint = v => /^#[0-9a-f]{3,8}$/i.test(v) ? v : bad();
  const who = v => Object.hasOwn(globalThis.Tale.WHO, v) ? v : bad();
  const simple = (o, most = 30) => {
    if (!o || typeof o !== 'object' || Array.isArray(o)) bad();
    const keys = Object.keys(o); if (keys.length > most) bad();
    const out = {}; for (const k of keys) { if (!/^[a-zA-Z]\w{0,15}$/.test(k)) bad(); const v = o[k]; out[k] = typeof v === 'string' ? str(v, 60) : typeof v === 'boolean' ? v : num(v); }
    return out;
  };
  const placed = o => { const q = simple(o); num(q.x); num(q.y); return q; };
  const said = v => ({who: who(v.who), text: str(v.text, 400), n: whole(v.n, 0, 1e5), got: whole(v.got ?? 0, 0, MANY), of: whole(v.of ?? 1, 0, MANY), ...(v.pic ? {pic: word(v.pic)} : {}), ...(v.i === undefined ? {} : {i: whole(v.i, 0, 19)})});
  const READ = {
    tale: v => ({quest: globalThis.Quests.get(v.quest) ? v.quest : bad(), goal: str(v.goal, 200), why: str(v.why ?? '', 200), note: str(v.note, 200), title: str(v.title, 80), end: str(v.end, 500), way: word(v.way), shard: flag(v.shard), held: flag(v.held), left: num(v.left), wood: num(v.wood), part: num(v.part, 0, 1), boat: flag(v.boat), pair: flag(v.pair), bare: flag(v.bare ?? false), look: v.look?.z === undefined ? spot(v.look) : {...spot(v.look), z: num(v.look.z, 1, 3)}}),
    saga: v => ({lids: num(v.lids, 0, 1), known: str(v.known ?? '', 700), scare: word(v.scare ?? ''), rank: ['', 'C', 'B', 'A', 'S', 'X'].includes(v.rank) ? v.rank : bad(), ch: whole(v.ch, 0, 9), onto: whole(v.onto, 0, 9), clues: whole(v.clues, 0, 90), whole: flag(v.whole)}),
    x: v => v && {id: globalThis.Explore?.HOUSES[v.id] ? v.id : bad(), now: whole(v.now, 0, 1), f: typeof v.f === 'string' && v.f.length <= 4000 && /^[a-z0-9_,]*$/.test(v.f) ? v.f : bad(), lock: word(v.lock ?? ''), g: num(v.g, 0, 1), gr: word(v.gr ?? '')},
    sights: v => list(v, 40, placed),
    line: v => v && said(v),
    ask: v => v && {...said(v), all: num(v.all, 0, 99), left: num(v.left, 0, 99), options: list(v.options, 4, o => ({t: str(o.t, 80), s: str(o.s, 120)})), votes: list(v.votes, 4, q => whole(q, 0, MANY)), ...(v.dial ? {dial: whole(v.dial, 1, 4)} : {})},
    bark: v => v && said(v),
    learn: v => ({id: globalThis.Tale.CARDS[v.id] ? v.id : bad(), n: whole(v.n, 0, 12), got: whole(v.got, 0, 12), big: flag(v.big)}),
    marks: v => flat(v, 2, 40).map(([x, y]) => ({x, y})),
    spots: v => list(v, 48, q => ({x: num(q[0]), y: num(q[1]), r: num(q[2], 0, 600), act: str(q[3], 80), main: !!(q[4] & 1), off: !!(q[4] & 2), live: !!(q[4] & 4), lit: word(q[5] ?? '')})),
    heads: v => list(v, MANY, q => ({i: whole(q[0], 0, 19), text: str(q[1], 200), n: whole(q[2], 0, 1e5)})),
    emos: v => list(v, MANY, q => ({i: whole(q[0], 0, 19), k: word(q[1]), n: whole(q[2], 0, 1e5)})),
    acts: v => list(v, MANY, q => ({i: whole(q[0], 0, 19), k: word(q[1]), to: word(q[2] ?? ''), l: !!q[3]})),
    busy: v => list(v, MANY, q => ({i: whole(q[0], 0, MANY - 1), x: num(q[1]), y: num(q[2]), p: num(q[3], 0, 1)})),
    naps: v => list(v, MANY, q => whole(q, 0, MANY - 1)),
    plates: v => v && {p: num(v.p, 0, 1), n: whole(v.n, 0, MANY), need: whole(v.need, 0, MANY), r: num(v.r, 0, 400), look: word(v.look), on: flag(v.on), list: flat(v.list, 3, 12).map(([x, y, on]) => ({x, y, on: !!on}))},
    bars: v => list(v, 6, q => ({name: str(q[0], 40), v: num(q[1], 0, 1), color: tint(q[2])})),
    extra: v => list(v, 12, q => ({text: str(q[0], 80), dong: num(q[1], 0, 100)})),
    folk: v => flat(v, 5, 60),
    hunt: v => ({quest: globalThis.Quests.get(v.quest) ? v.quest : bad(), boss: v.boss === '' || Dungeon.MOBS[v.boss] ? v.boss : bad(), trek: flag(v.trek), clue: whole(v.clue, 0, 99), known: flag(v.known), met: flag(v.met), dark: num(v.dark, 0, 1.2), task: str(v.task, 200), where: word(v.where), place: str(v.place, 40), x: num(v.x), y: num(v.y), sneaks: whole(v.sneaks, 0, 999), returns: whole(v.returns, 0, 99), camp: spot(v.camp), lair: spot(v.lair), gate: spot(v.gate), ring: v.ring && (q => q.length === 4 ? q : bad())(list(v.ring, 4, n => whole(n, 0, 200)))}),
    tracks: v => flat(v, 6, 120).map(([x, y, a, t, run, read]) => [x, y, a / 100, t / 10, run, read]),
    traps: v => flat(v, 3, 40).map(([x, y, off]) => ({x, y, off})),
    finds: v => list(v, 40, placed),
    ground: v => typeof v === 'string' && v.length <= 20000 && /^[a-z.]*$/.test(v) ? v : bad(),
    trek: v => ({rest: spot(v.rest), gust: v.gust && {a: num(v.gust.a, -10, 10), on: whole(v.gust.on, 0, 1), warn: whole(v.gust.warn, 0, 1)}}),
    ships: v => list(v, 4, q => simple(q)),
    things: v => list(v, 160, q => whole(q, 0, 1e9)),
    wards: v => list(v, 12, q => whole(q, 0, 1e9)),
    pads: v => list(v, 16, placed),
    eyes: v => list(v, 24, q => { flat(q, 17, 1); return {x: q[0], y: q[1], a: q[2] / 100, r: num(q[3], 1, 900), w: q[4] / 100, doubt: num(q[5], 0, 100) / 100, rays: q.slice(6)}; }),
    party: v => ({flares: whole(v.flares, 0, 9), left: whole(v.left, 0, 20), all: whole(v.all, 0, 20), mine: word(v.mine, 4), place: whole(v.place, 0, 20), wait: list(v.wait, 20, q => num(q, 0, 60))})
  };
  const readOne = {
    f: v => { const q = simple(v, 40); if (!/^[fhtqnm]$/.test(q.sheet) || typeof q.kind !== 'string') bad(); return q; },
    t: v => { const {w, ...o} = v, q = placed(o); word(q.k); if (w) q.w = {wide: num(w.wide, 1, 4000), tall: num(w.tall, 1, 4000)}; return q; },
    w: v => { const q = placed(v); num(q.hp, 0, 1e6); num(q.max, 1, 1e6); return q; }
  };
  class Scene {
    constructor() { this.rows = {}; this.born = {}; }
    // true: every row was sound. A bad one leaves the table as it was.
    take(delta) {
      if (!delta || typeof delta !== 'object' || Array.isArray(delta)) return false;
      const fresh = {};
      try {
        for (const k of Object.keys(delta)) {
          const v = delta[k], one = /^([ftw])\d{1,9}$/.exec(k);
          if (v === null && !['line', 'ask', 'bark', 'plates'].includes(k)) { fresh[k] = undefined; continue; }
          fresh[k] = one ? readOne[one[1]](v) : Object.hasOwn(READ, k) ? READ[k](v) : bad();
        }
      } catch { return false; }
      const now = Date.now();
      for (const k in fresh) { if (fresh[k] === undefined) { delete this.rows[k]; delete this.born[k]; } else { this.rows[k] = fresh[k]; this.born[k] ??= now; } }
      return Object.keys(this.rows).length < 700;
    }
    // Put the story and its things back where the drawing looks for them.
    fill(s) {
      const R = this.rows, now = Date.now(), age = k => (now - (this.born[k] || now)) / 1000;
      if (R.tale) {
        s.tale = {...R.tale, lids: 0, known: '', scare: '', rank: '', ch: 0, onto: 0, clues: 0, whole: false, ...R.saga, x: R.x || null, things: (R.sights || []).map(q => ({...q, t: age('sights')})), line: R.line || null, ask: R.ask || null, bark: R.bark || null, learn: R.learn || null, marks: R.marks || [], spots: R.spots || [], pops: R.heads || [], emos: R.emos || [], acts: R.acts || [], busy: R.busy || [], naps: R.naps || [], plates: R.plates || null, bars: R.bars || [], extra: R.extra || [], near: -1,
          folk: (R.folk || []).filter(q => R['f' + q[0]]).map(([id, x, y, a, jump]) => ({...R['f' + id], n: id, x, y, a: a / 100, jump: jump / 100, t: id * 1.7 % 9 + age('f' + id)}))};
      }
      if (s.dg && R.hunt) {
        s.dg.hunt = {...R.hunt, tracks: R.tracks || [], traps: R.traps || [], spots: R.finds || []};
        if (R.hunt.trek) {
          if (!R.trek) return false;
          s.dg.trek = {...R.trek, things: (R.things || []).filter(id => R['t' + id]).map(id => ({...R['t' + id], n0: id, t: age('t' + id)})), wards: (R.wards || []).filter(id => R['w' + id]).map(id => ({...R['w' + id], n0: id})), pads: (R.pads || []).map(q => ({...q})), eyes: R.eyes || [], ships: []};
          if (s.plan) s.plan.ships = R.ships || [];
          if (R.ground && R.ground.length === s.cols * s.rows) s.terrain = R.ground;
        }
      }
      if (R.party) { if (!s.players.some(p => p.team === R.party.mine) && R.party.mine) return false; s.party = {...R.party}; }
      return true;
    }
  }
  // Between two frames: people, the cart and what is guarded glide like everybody else.
  function glide(now, was, ratio) {
    if (!was?.tale && !was?.dg?.trek) return now;
    const mix = (l, old, key) => { const by = new Map((old || []).map(q => [q[key], q])); return l.map(q => { const o = by.get(q[key]); return !o || Math.abs(q.x - o.x) + Math.abs(q.y - o.y) > 160 || q.x === o.x && q.y === o.y ? q : {...q, x: o.x + (q.x - o.x) * ratio, y: o.y + (q.y - o.y) * ratio}; }); };
    const out = {...now};
    if (now.tale) out.tale = {...now.tale, folk: mix(now.tale.folk, was.tale?.folk, 'n')};
    if (now.dg?.trek) out.dg = {...now.dg, trek: {...now.dg.trek, things: mix(now.dg.trek.things, was.dg?.trek?.things, 'n0'), wards: mix(now.dg.trek.wards, was.dg?.trek?.wards, 'n0')}};
    return out;
  }
  // Teams of the island: yours and four others.
  const TEAMS = ['hoi', 'd1', 'd2', 'd3', 'd4'];
  globalThis.Wire = {rows, slim, fatten, table, changes, Scene, glide, TEAMS};
})();
