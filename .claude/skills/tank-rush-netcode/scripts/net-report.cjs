// What an online match costs on the wire, measured from real bot matches (no browser, no network).
//
// Plays each mode with the rosters of the app, encodes the frames the way Net.sendState does and
// prints, per mode: the size of the full frame (map included, once a round), of the ordinary
// frames, the upload the host needs per guest and for a full room, the fields that weigh most,
// and how much a guest would save with a diff or with only what is near them.
//
//   node .claude/skills/tank-rush-netcode/scripts/net-report.cjs [quick|team|brawl|explore|royale] [seconds]
//
// Matches run at once in separate processes. Exit 1 when a frame passes the 1 MB a guest accepts.
'use strict';
const path = require('path'), {spawn} = require('child_process');
const ROOT = path.join(__dirname, '..', '..', '..', '..');
const GAP = 1000 / 30;       // the host sends a frame every 30 ms or so, on a 60 Hz loop: 30 a second
const LIMIT = 1048576;       // what Net.receive takes in one message
const NEAR = 760;            // a view is 640 x 384 world pixels at the usual zoom; this is that plus a margin
const H = ['red', 'green', 'hunter', 'engineer', 'blade', 'puppeteer', 'knight'];
const many = n => Array.from({length: n}, (_, k) => H[k % H.length]);
// Full rooms, as case 'start' of onNetwork in dist/app.js builds them. humans = the most people.
const MODES = {
  quick: {roster: many(12), humans: 12, opts: {mode: 'quick', cols: 21, rows: 13, zone: false, roundTime: 0, speedMul: 1.16, hearts: 3, maxItems: 3, itemEvery: [15, 20], items: ['shield', 'speed', 'triple', 'rapid', 'laser', 'heart']}, target: 5},
  explore: {roster: many(4), humans: 4, opts: {mode: 'explore'}, target: 3, team: () => 'hero'},
  brawl: {roster: many(12), humans: 12, opts: {mode: 'brawl', cols: 29, rows: 17, zone: true, roundTime: 180}, target: 3},
  team: {roster: many(8), humans: 8, opts: {mode: 'team', cols: 21, rows: 11, zone: false, roundTime: 240, goal: 15}, target: 1, team: i => i < 4 ? 'A' : 'B'},
  royale: {roster: many(20), humans: 20, opts: {mode: 'royale', cols: 129, rows: 89, zone: true, roundTime: 600, lobby: 8, drop: true}, target: 1},
};
const round = (_, v) => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1000) / 1000 : v;
const pack = v => JSON.stringify(v, round);
const MAP = {walls: undefined, terrain: undefined, landmarks: undefined, portals: undefined, plan: undefined};

function measure(id, seconds) {
  require(path.join(ROOT, 'dist/engine.js')); require(path.join(ROOT, 'dist/dungeon.js'));
  const m = MODES[id];
  const e = new Engine(m.roster.map((tankId, i) => ({name: 'Người chơi ' + i, bot: true, color: i % 4, tankId, team: m.team ? m.team(i) : ''})), m.target, 0, m.opts);
  const slim = s => s.plan ? Dungeon.pack(s) : s;   // Hầm Ngục: monsters as lists of numbers
  const size = o => Buffer.byteLength(pack({type: 'state', match: 1, state: o}));
  const sizes = [], weight = {}, field = {};
  let full = 0, diff = 0, near = 0, frames = 0, heard = 0, far = 0, seen = 0, prev = null;
  for (let f = 0; f < seconds * 60 && e.state.phase !== 'end'; f++) {
    e.step(1 / 60);
    const s = e.state;
    // Sounds: how many events happen off your screen? (player 0 is "you")
    const me = s.players[0];
    if (s.phase === 'play') for (const ev of s.events) if (ev.id > seen) {
      seen = ev.id;
      heard++;
      if (Math.abs(ev.x - me.x) > 420 || Math.abs(ev.y - me.y) > 290) far++;
    }
    if (f % 2) continue;                       // 30 frames a second
    if (f % 600 === 0) full = Math.max(full, size(slim(s)));
    const wire = JSON.parse(pack({...slim(s), ...MAP}));
    sizes.push(size(wire));
    frames++;
    if (frames % 10) { prev = wire; continue; }  // the breakdown is slower: sample one frame in ten
    for (const [k, v] of Object.entries(wire)) weight[k] = (weight[k] || 0) + Buffer.byteLength(JSON.stringify(v) || '');
    for (const p of wire.players) for (const [k, v] of Object.entries(p)) field[k] = (field[k] || 0) + k.length + 4 + Buffer.byteLength(JSON.stringify(v));
    if (prev) {
      // Only fields that changed since the frame before (lists of short-lived things sent whole).
      const d = {};
      for (const [k, v] of Object.entries(wire)) if (k !== 'players' && JSON.stringify(v) !== JSON.stringify(prev[k])) d[k] = v;
      d.players = wire.players.map((p, i) => Object.fromEntries(Object.entries(p).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(prev.players[i]?.[k]))));
      diff += size(d);
    }
    const close = o => Math.hypot(o.x - me.x, o.y - me.y) < NEAR;
    near += size({...wire, players: wire.players.map((p, i) => i && !close(p) ? {x: p.x, y: p.y, alive: p.alive} : p),
      bullets: wire.bullets.filter(close), events: wire.events.filter(close)});
    prev = wire;
  }
  sizes.sort((a, b) => a - b);
  const mean = sizes.reduce((a, b) => a + b, 0) / sizes.length, sampled = Math.floor(frames / 10) || 1;
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => k + ' ' + Math.round(v / sampled) + ' B').join(', ');
  return {id, humans: m.humans, full, mean, p95: sizes[Math.floor(sizes.length * .95)], max: sizes.at(-1), diff: diff / sampled, near: near / sampled,
    top: top(weight, 5), field: top(field, 8), heard, far, seconds: frames / 30};
}

if (process.argv[2] === '--one') {
  process.stdout.write(JSON.stringify(measure(process.argv[3], +process.argv[4])));
} else {
  const args = process.argv.slice(2), only = args.find(a => MODES[a]), seconds = +args.find(a => /^\d+$/.test(a)) || 90;
  const run = id => new Promise((ok, no) => {
    const child = spawn(process.execPath, [__filename, '--one', id, seconds], {stdio: ['ignore', 'pipe', 'inherit']});
    let out = '';
    child.stdout.on('data', d => out += d);
    child.on('close', code => code ? no(new Error(id + ' failed')) : ok(JSON.parse(out)));
  });
  Promise.all((only ? [only] : Object.keys(MODES)).map(run)).then(rows => {
    const kb = v => (v / 1024).toFixed(1), rate = v => v * 1000 / GAP * 8 / 1e6;
    let over = false;
    for (const r of rows) {
      over ||= r.full > LIMIT;
      console.log('\n' + r.id + ' (' + Math.round(r.seconds) + ' s played)');
      console.log('  full frame ' + kb(r.full) + ' KB' + (r.full > LIMIT ? '  TOO BIG' : '') + '; ordinary frame mean ' + kb(r.mean) + ' KB, p95 ' + kb(r.p95) + ' KB, max ' + kb(r.max) + ' KB');
      console.log('  host upload: ' + rate(r.mean).toFixed(2) + ' Mbit/s per guest, ' + (rate(r.mean) * (r.humans - 1)).toFixed(1) + ' Mbit/s with ' + r.humans + ' people');
      console.log('  only changed fields: ' + kb(r.diff) + ' KB (' + Math.round(r.diff / r.mean * 100) + '%); only what is near: ' + kb(r.near) + ' KB (' + Math.round(r.near / r.mean * 100) + '%)');
      console.log('  heaviest: ' + r.top);
      console.log('  heaviest player fields (all players): ' + r.field);
      console.log('  events off your screen: ' + r.far + ' of ' + r.heard + ' (' + (r.far / r.seconds).toFixed(1) + ' a second)');
    }
    process.exit(over ? 1 : 0);
  }, err => { console.error(err.message); process.exit(1); });
}
