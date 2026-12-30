// Six effects of pixelfx (MIT, Patch; parts by Hugo Duprez, see .claude/skills/pixelfx/NOTICE.md), drawn once
// into sprite sheets: the fire of torches and fire pits, the flash at a gun's muzzle, a bullet on a wall, a
// chest that opens, a coin that turns, a monster that goes up in smoke. The game only plays the pictures
// (dist/fx-art.js), so a fight costs it nothing. Only the drawing modules of the skill are used, not its tools.
//
//   node assets/art-src/hieu-ung/build.mjs            writes assets/sprites/hieu-ung-*.png and the manifest
//   node assets/art-src/hieu-ung/build.mjs --look x.png [zoom]   every picture on a dungeon floor instead
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '../../..'), PFX = path.join(ROOT, '.claude/skills/pixelfx/src');
const from = f => import(path.join(PFX, f)), {createFx, createFrame, clearFrame, painterFor, fit} = await from('core/index.js');
const [muzzle, impact, chest, coin, poof] = await Promise.all(['projectiles/muzzle-pistol', 'impacts/bullet-impact', 'pickups/chest-open', 'pickups/coin-spin', 'spawn/poof'].map(n => from('fx/' + n + '.js')));
const {flameTongue, looped, noiseFor, hotFirst} = await from('fx/fire/_lib.js');

// A picture, w × h with its foot at (ax, ay), as opaque or empty pixels. The light of pixelfx is a second
// layer that is added up: the game lights its rooms itself, so of that layer only `keep` is mixed into the
// pixels that are there already.
const cell = (w, h, ax, ay, paint, {keep = .35, cut = .45, drop = null} = {}) => {
  const f = createFrame(w, h, -ax, -ay); clearFrame(f); paint(f);
  const px = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const c = f.color[i], l = f.light[i];
    if ((c >>> 24) / 255 < cut || drop && drop(c)) continue;
    for (let k = 0; k < 3; k++) px[i * 4 + k] = Math.min(255, (c >>> k * 8 & 255) + (l >>> k * 8 & 255) * keep);
    px[i * 4 + 3] = 255;
  }
  return {w, h, px};
};
// One run of an effect, a picture at each of `times`.
const run = (mod, opt, times, w, h, ax, ay, rule, layers = ['back', 'front']) => { const fx = createFx(mod, {actor: null, ...opt}), out = []; let t = 0; for (const at of times) { while (t < at - 1e-6) { const dt = Math.min(1 / 120, at - t); fx.update(dt); t += dt; } out.push(cell(w, h, ax, ay, f => layers.forEach(l => fx.draw(f, l)), rule)); } return out; };

const FIRE = ['#6e1a1c', '#a82a1c', '#d9441f', '#f2661d', '#ff8f2e', '#ffc23d', '#ffe26b', '#fff3a6', '#ffffff'], hot = hotFirst(fit(FIRE, 9));
// The flame alone, tall px high at rest: it stands on whatever the room has (a bracket, a stone lamp, a pit).
// Every tongue: [x, share of the height, half-width]. All of them are laid down one colour at a time, the
// red rim first and the white heart last, so that they run together into one fire and not into a row of sticks.
const TONGUES = {
  nho: [[0, 1, 2.9]],
  vua: [[-2.2, .62, 3], [2.3, .7, 3], [.2, 1, 4]],
  to: [[-3.6, .56, 3.6], [3.8, .64, 3.6], [.2, 1, 5.4]],
  lon: [[-13, .3, 3.6], [12.6, .34, 3.6], [-8, .56, 5], [8.2, .62, 5], [-2.6, .92, 6], [3, 1, 6.4]],
  hoi: [[-18, .3, 5], [18, .34, 5], [-11.5, .54, 7], [11.8, .62, 7], [-4, .92, 8.6], [4.4, 1, 9]]
}, COATS = [[1, 1, 6], [.8, .86, 4], [.58, .7, 3], [.36, .5, 1], [.16, .28, 0]];
const flame = (name, tall, n, w, h, seed) => { const D = 1.2, NL = noiseFor(D), T = TONGUES[name]; return Array.from({length: n}, (_, k) => cell(w, h, w >> 1, h - 3, f => {
  const p = painterFor(f), t = k / n * D, N = (rate, s = 0, off = 0) => NL(t, rate, s, off), lean = NL(t, .84, seed + 90) * .12;
  const high = (i, at) => tall * T[i][1] * (1 + .2 * NL(at, 3.4, seed * 7 + i * 13) + .34 * Math.max(0, NL(at, 2.5, seed * 7 + i * 13 + 70) - .4)), swept = (i, at, H) => NL(at, 2.5, seed * 7 + i * 13 + 40) * (1.2 + H * .1) + lean * H - T[i][0] * .32;
  for (const coat of COATS) T.forEach(([x, , wide], i) => { const H = high(i, t); flameTongue(p, x, 0, H, wide, swept(i, t, H), N, seed * 7 + i * 13, hot, [coat], .22, .8 + H * .03); });
  // Pieces torn off the tips, and a few embers that climb on.
  looped(t, D, T.length * 3, seed + 220, (r, j) => ({i: j % T.length, vx: r.range(-4, 4), vy: -r.range(16, 30), s: r.range(.8, 1.3) * Math.min(1.7, .5 + tall / 34), life: .34}), (q, age) => { const H = high(q.i, t - age), x = T[q.i][0] + swept(q.i, t - age, H) * .85, k = 1 - age / q.life, r = q.s * (.35 + .65 * k); p.circle(x + q.vx * age, -H * .94 + q.vy * age, r + .6, hot[k > .5 ? 5 : 6]); if (k > .4) p.circle(x + q.vx * age, -H * .94 + q.vy * age, r * .6, hot[3]); });
  looped(t, D, Math.max(2, Math.round(tall / 9)), seed + 500, r => ({x: r.range(-tall / 5, tall / 5), y: -r.range(tall * .5, tall), vx: r.range(-9, 9), vy: -r.range(22, 40), life: r.range(.5, .9), a: r.range(0, 6.28)}), (q, age) => { const k = 1 - age / q.life; if (k > .16) p.px(q.x + q.vx * age + 2 * Math.sin(age * 5 + q.a), q.y + q.vy * age, hot[k > .6 ? 2 : k > .35 ? 4 : 6]); });
}, {keep: 0, cut: .9})); };

const DIRS = 16, times = (...a) => a;
const SHEETS = {
  // Flames, loops of 12 pictures. Rows: a candle, a torch, a stone lamp, a fire pit, a bonfire.
  lua: {file: 'hieu-ung-lua.png', cellW: 72, cellH: 108, anchor: [36, 105], fps: 10, rowOrder: ['nho', 'vua', 'to', 'lon', 'hoi'], tall: [12, 21, 30, 46, 66],
    make() { return this.rowOrder.map((name, k) => flame(name, this.tall[k], 12, 72, 108, [3, 4, 9, 8, 5][k])); }},
  // The muzzle: one row for each of 16 ways the gun can point, from E clockwise. The anchor is the muzzle.
  // Of the smoke nothing is kept (`cut`), nor of the brass (`drop`): the game has its own wisps.
  nong: {file: 'hieu-ung-nong.png', cellW: 72, cellH: 72, anchor: [36, 36], at: times(.008, .042, .075, .105),
    make() { return Array.from({length: DIRS}, (_, k) => {
      const deep = 80, a = k / DIRS * Math.PI * 2, flip = Math.cos(a) < -.01, turn = flip ? a - Math.PI : a, brass = '#ff00ff';
      return run(muzzle, {x: -deep * Math.sin(turn), y: deep * Math.cos(turn), flip, angle: turn, height: deep, seed: 3 + k % 3, brass: [brass, brass, brass, brass]}, this.at, 72, 72, 36, 36, {drop: c => (c >>> 16 & 255) > 230 && (c & 255) > 230 && (c >>> 8 & 255) < 40, cut: .97});
    }); }},
  // A bullet on a wall. Rows: which way the wall looks. The anchor is the point it struck.
  tuong: {file: 'hieu-ung-tuong.png', cellW: 72, cellH: 72, anchor: [36, 36], rowOrder: ['E', 'S', 'W', 'N'], at: times(.01, .04, .08, .13, .19, .27, .38, .52),
    make() { return [0, 1, 2, 3].map(k => { const deep = 90, flip = k === 0, turn = [0, -Math.PI / 2, 0, Math.PI / 2][k]; return run(impact, {x: -deep * Math.sin(turn), y: deep * Math.cos(turn), flip, angle: turn, height: deep, seed: 6 + k, stone: '#8f8aa3'}, this.at, 72, 72, 36, 36, {cut: .3}); }); }},
  // The chest: shut, straining, thrown open, light standing in it. The loot is the game's own.
  ruong: {file: 'hieu-ung-ruong.png', cellW: 104, cellH: 88, anchor: [52, 80], at: times(.02, .36, .56, .68, .74, .79, .81, .84, .87, .91, .97, 1.05, 1.16, 1.3, 1.5, 1.75, 2, 2.2),
    make() {
      const row = run(chest, {x: 0, y: 0, coins: -4, seed: 3}, this.at, 104, 88, 52, 80, {keep: .35, cut: .5}), [last] = run(chest, {x: 0, y: 0, coins: -4, seed: 3}, [3.29], 104, 88, 52, 80, {keep: 0, cut: .5}), WOOD = [0x24131a, 0x3a1f1f, 0x110a10];
      // Whoever opened it has taken what was in it: the gold is painted out, the dark boards of the inside show.
      const dot = (x, y, c) => last.px.set([c >> 16, c >> 8 & 255, c & 255, 255], ((80 + y) * 104 + 52 + x) * 4);
      for (let y = -16; y <= -10; y++) for (let x = -11; x < 11; x++) dot(x, y, y > -13 ? WOOD[2] : y === -13 ? WOOD[0] : WOOD[1]);
      for (let y = 0; y < 80 - 28; y++) for (let x = 0; x < 104; x++) last.px[(y * 104 + x) * 4 + 3] = 0;   // no dust left in the air
      return [[...row, last]];
    }},
  xu: {file: 'hieu-ung-xu.png', cellW: 32, cellH: 32, anchor: [16, 16], fps: 12, make: () => { const n = 16; return [Array.from({length: n}, (_, k) => run(coin, {x: 0, y: 17 + 2 * Math.sin(k / n * Math.PI * 2), seed: 3}, [k / n * coin.meta.duration], 32, 32, 16, 16, {keep: .15}, ['front'])[0])]; }},
  // A monster gone up in smoke, two of them. The anchor is its feet.
  khoi: {file: 'hieu-ung-khoi.png', cellW: 104, cellH: 88, anchor: [52, 74], at: times(.012, .045, .08, .13, .19, .26, .34, .43, .53, .64, .76, .9),
    make() { return [21, 34].map(seed => run(poof, {x: 0, y: 0, seed}, this.at, 104, 88, 52, 74, {cut: .5, keep: .2})); }}
};

// ---- PNG ------------------------------------------------------------------------------------------------
const crcs = Int32Array.from({length: 256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? n >>> 1 ^ 0xedb88320 : n >>> 1; return n; }), crc = b => { let c = -1; for (const v of b) c = crcs[(c ^ v) & 255] ^ c >>> 8; return ~c >>> 0; };
const chunk = (type, data) => { const head = Buffer.alloc(8); head.writeUInt32BE(data.length); head.write(type, 4, 'latin1'); const tail = Buffer.alloc(4); tail.writeUInt32BE(crc(Buffer.concat([head.subarray(4), data]))); return Buffer.concat([head, data, tail]); };
function png(w, h, px) {
  // Few enough colours for a palette? Then one byte a pixel.
  const ids = new Map(), at = new Uint8Array(w * h), flat = []; let few = true;
  for (let i = 0; i < w * h && few; i++) { const key = px[i * 4 + 3] ? px[i * 4] << 16 | px[i * 4 + 1] << 8 | px[i * 4 + 2] : -1; let n = ids.get(key); if (n === undefined) { if (ids.size > 255) { few = false; break; } ids.set(key, n = ids.size); flat.push(key); } at[i] = n; }
  const wide = few ? w : w * 4, raw = Buffer.alloc((wide + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(few ? at.buffer : px.buffer, y * wide, wide).copy(raw, y * (wide + 1) + 1);
  const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = few ? 3 : 6;
  const parts = [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head)];
  if (few) parts.push(chunk('PLTE', Buffer.from(flat.flatMap(c => c < 0 ? [0, 0, 0] : [c >> 16, c >> 8 & 255, c & 255]))), chunk('tRNS', Buffer.from(flat.map(c => c < 0 ? 0 : 255))));
  parts.push(chunk('IDAT', zlib.deflateSync(raw, {level: 9})), chunk('IEND', Buffer.alloc(0)));
  return Buffer.concat(parts);
}
// The nearest of at most 250 colours, so that a sheet stays small: the colours that are used most, and for the others the closest of them.
function fewer(px, most = 250) {
  const n = new Map(); for (let i = 0; i < px.length; i += 4) if (px[i + 3]) { for (let k = 0; k < 3; k++) px[i + k] = Math.min(255, Math.round(px[i + k] / 6) * 6); const key = px[i] << 16 | px[i + 1] << 8 | px[i + 2]; n.set(key, (n.get(key) || 0) + 1); }
  if (n.size <= most) return px;
  const kept = [...n].sort((a, b) => b[1] - a[1]).slice(0, most).map(e => e[0]), map = new Map(kept.map(k => [k, k]));
  for (const key of n.keys()) if (!map.has(key)) { let best = 0, d = 1e9; for (const q of kept) { const v = 2 * ((q >> 16) - (key >> 16)) ** 2 + 4 * ((q >> 8 & 255) - (key >> 8 & 255)) ** 2 + ((q & 255) - (key & 255)) ** 2; if (v < d) { d = v; best = q; } } map.set(key, best); }
  for (let i = 0; i < px.length; i += 4) if (px[i + 3]) { const c = map.get(px[i] << 16 | px[i + 1] << 8 | px[i + 2]); px[i] = c >> 16; px[i + 1] = c >> 8 & 255; px[i + 2] = c & 255; }
  return px;
}

const look = process.argv.indexOf('--look'), made = {};
for (const [key, s] of Object.entries(SHEETS)) {
  const rows = s.make(), cols = Math.max(...rows.map(r => r.length)), w = cols * s.cellW, h = rows.length * s.cellH, px = new Uint8Array(w * h * 4);
  rows.forEach((row, j) => row.forEach((q, i) => { for (let y = 0; y < q.h; y++) px.set(q.px.subarray(y * q.w * 4, (y + 1) * q.w * 4), ((j * s.cellH + y) * w + i * s.cellW) * 4); }));
  made[key] = {...s, w, h, cols, rows: rows.length, px: fewer(px)};
}
if (look > 0) {
  const W = Math.max(...Object.values(made).map(s => s.w)), H = Object.values(made).reduce((n, s) => n + s.h, 0), px = new Uint8Array(W * H * 4); let top = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = (x >> 3) + (y >> 3) & 1 ? 70 : 78, i = (y * W + x) * 4; px[i] = v; px[i + 1] = v - 3; px[i + 2] = v + 13; px[i + 3] = 255; }
  for (const s of Object.values(made)) { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, k = ((top + y) * W + x) * 4; if (s.px[i + 3]) px.set(s.px.subarray(i, i + 4), k); } top += s.h; }
  fs.writeFileSync(process.argv[look + 1], png(W, H, px)); console.log(W + ' × ' + H, Object.entries(made).map(([k, s]) => k + ' ' + s.w + '×' + s.h).join(', '));
} else {
  const file = path.join(ROOT, 'assets/sprites/manifest.json'), m = JSON.parse(fs.readFileSync(file, 'utf8')), all = m.characters.hieuung = {id: 'fx', name: 'Hiệu Ứng'};
  for (const [key, {make, px, ...s}] of Object.entries(made)) { const out = png(s.w, s.h, px); fs.writeFileSync(path.join(ROOT, 'assets/sprites', s.file), out); all[key] = s; console.log(s.file, s.w + '×' + s.h, (out.length / 1024).toFixed(1) + ' KB'); }
  fs.writeFileSync(file, JSON.stringify(m, null, 2) + '\n');
}
