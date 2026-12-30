// Light (placeLamps in dist/scenery.js, dist/lamp-art.js), without a browser.
//   - a painter whose very first map is any of the three floors has its lamps, and they stand in their room;
//   - a lamp shines on who stands in its room and not through the wall, and lights the side that faces it;
//   - the line round whoever plays and soft pictures keep their colours, and the canvas is handed back as it
//     was, even when a drawing breaks off;
//   - a slow machine loses the light part by part, a quick one never does;
//   - the fire painted on a whole room warms the stones near it, and leaves holes in the picture alone.
//   node tests/lamps.cjs
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), DIST = path.join(__dirname, '..', 'dist'), read = f => fs.readFileSync(path.join(DIST, f), 'utf8');
require(path.join(DIST, 'engine.js')); require(path.join(DIST, 'dungeon.js'));
const errors = [], is = (ok, m) => { if (!ok && errors.length < 20) errors.push(m); };
const THEMES = vm.runInNewContext('(' + read('render.js').match(/^const MAP_THEMES = (\{[\s\S]*?^\});/m)[1] + ')');

// ---- A canvas that keeps its pixels, as far as lamp-art.js needs one ----------------------------------
let clock = 1000, broken = false;
class Ctx {
  constructor(el) { this.el = el; this.globalAlpha = 1; this.globalCompositeOperation = 'source-over'; this.log = []; }
  getImageData(x, y, w, h) { return {data: Uint8ClampedArray.from(this.el.px || new Uint8ClampedArray(w * h * 4)), width: w, height: h}; }
  createImageData(w, h) { return {data: new Uint8ClampedArray(w * h * 4), width: w, height: h}; }
  putImageData(im) { this.el.px = im.data; }
  save() { (this.kept ??= []).push([this.globalAlpha, this.globalCompositeOperation]); }
  restore() { [this.globalAlpha, this.globalCompositeOperation] = this.kept.pop(); }
  getTransform() { return {a: 1, b: 0, c: 0, d: 1, e: 0, f: 0}; }
}
for (const k of ['setTransform', 'translate', 'transform', 'scale', 'beginPath', 'rect', 'clip', 'fillRect', 'clearRect']) Ctx.prototype[k] = function () {};
Ctx.prototype.drawImage = function (img, ...q) { if (broken) throw new Error('broken off'); q.forEach(v => is(Number.isFinite(v), 'a broken number in drawImage')); this.log.push(img); if (!this.el.px) this.el.px = Uint8ClampedArray.from(img.px || []); };
class Img { constructor(w, h, paint) { this.width = w; this.height = h; this.px = new Uint8ClampedArray(w * h * 4); for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) this.px.set(paint(x, y), o); } }
const document = {createElement: () => { const el = {width: 1, height: 1}; el.getContext = () => el.g ??= new Ctx(el); return el; }};
const world = vm.createContext({document, HTMLImageElement: Img, CanvasRenderingContext2D: Ctx, performance: {now: () => clock}, FxArt: {flame() {}}, Scenery: {CHUNK: 128}, Dungeon});
vm.runInContext(`class Arena {} for (const k of ['dungeonLight', 'campLight', 'trekLamps', 'dungeonActors', 'campActors', 'roomThings', 'dungeonMob', 'tank', 'dungeonStart']) Arena.prototype[k] = function () {};
  Arena.dungeonKit = {canvas: () => document.createElement(), once: (k, f) => f(), INK: '#000', T: 64, TAU: Math.PI * 2, clamp: (v, a, b) => Math.max(a, Math.min(b, v))};` + read('lamp-art.js') + '\nthis.Arena = Arena;', world);
const arena = o => { const el = document.createElement('canvas'); return Object.assign(new world.Arena(), {ctx: el.getContext('2d'), s: {walls: [], players: []}, theme: {}, mode: 'explore', ...o}); };

// ---- The lamps of a map --------------------------------------------------------------------------------
const kinds = new Set(); let rooms = 0, count = 0;
for (let floor = 0; floor < 3; floor++) for (let seed = 0; seed < 4; seed++) {
  let map; const e = new Engine([{name: 'A', team: 'hero'}, {name: 'B', bot: true, team: 'hero'}], 3, 0, {mode: 'explore', cols: Dungeon.COLS, rows: Dungeon.ROWS}), s = e.state;
  for (let q = 0; q < floor; q++) e.newRound();
  const theme = THEMES[s.mapTheme], cols = s.cols ?? Dungeon.COLS, rows = s.rows ?? Dungeon.ROWS, Scenery = vm.runInNewContext(read('scenery.js') + ';Scenery', {Math, Date, console});   // a painter that never painted before
  try { map = new Scenery.Map({cols, rows, theme, mode: 'explore', walls: s.walls, seed: 97 + seed, stairs: null, rooms: s.plan.rooms, dry: s.plan.spikes, land: (x, y) => x < 0 || y < 0 || x >= cols || y >= rows ? '' : (c => c === '.' ? theme.ground : c)(s.terrain?.[x + y * cols] || '.')}); }
  catch (err) { is(false, 'floor ' + (floor + 1) + ' first: ' + err.message); continue; }
  is(map.lamps?.length > 8, 'floor ' + (floor + 1) + ': ' + map.lamps?.length + ' lamps'); count += map.lamps.length;
  for (const l of map.lamps) {
    kinds.add(l.k); is([l.x, l.y, l.foot, l.r, l.p, ...l.c].every(Number.isFinite) && l.r > 100 && l.p > 0 && l.foot >= l.y, l.k + ': a lamp with broken numbers');
    is(l.x > 0 && l.y > 0 && l.x < map.w && l.y < map.h, l.k + ': a lamp off the map');
    const r = s.plan.rooms[l.room]; if (r) is(l.x > r.x0 * 64 - 40 && l.x < (r.x1 + 1) * 64 + 40 && l.y > r.y0 * 64 - 90 && l.y < (r.y1 + 1) * 64 + 40, l.k + ': a lamp outside its room');
  }
  for (const [n, r] of s.plan.rooms.entries()) { rooms++; if (r.k !== 'shop') is(map.lamps.some(l => l.room === n), 'floor ' + (floor + 1) + ': a dark room, ' + r.k); }
}
is(['duoc', 'chao', 'nam', 'vach', 'moc', 'gieng'].every(k => kinds.has(k)), 'kinds of lamp seen: ' + [...kinds].join());

// ---- What a lamp does to a figure ----------------------------------------------------------------------
const fire = (x, y, room = 0) => ({x, y: y - 30, foot: y, r: 300, p: 1.1, c: [1, .57, .18], k: 'chao', room});
const two = [{x0: 0, y0: 0, x1: 9, y1: 9}, {x0: 11, y0: 0, x1: 20, y1: 9}], lit = (lamps, more) => arena({scenery: {lamps, rooms: two, has: () => false}, ...more});
is(lit([fire(100, 300)]).lampAt(250, 300)?.from === 4, 'a lamp on the left does not light from the left');
is(lit([fire(400, 300)]).lampAt(250, 300)?.from === 0, 'a lamp on the right does not light from the right');
is(lit([fire(780, 300, 1)]).lampAt(600, 300) === null, 'a lamp shines through a wall');
is(lit([fire(100, 300)]).lampAt(620, 300) === null, 'a lamp reaches further than its light');
is(arena({mode: 'brawl', theme: {ground: 'g'}}).lampAt(5, 5)?.power === 1 && arena({mode: 'camp', theme: {ground: 'g'}}).lampAt(5, 5) === null, 'the sun does not shine where it should');
const RIM = [255, 210, 60], figure = rim => new Img(40, 48, (x, y) => x > 7 && x < 32 && y > 3 && y < 46 ? [120, 120, 120, 255] : rim && x > 5 && x < 34 && y > 1 && y < 48 ? [...RIM, 255] : [0, 0, 0, 0]);
const play = (a, img, draw) => { clock += 16; a.ctx.log = []; a.lampDress(draw || (() => a.ctx.drawImage(img, 230, 250))); return a.ctx.log; };
const sum = (px, x0, x1) => { let v = 0; for (let y = 10; y < 40; y++) for (let x = x0; x < x1; x++) v += px[(y * 40 + x) * 4]; return v; };
for (const [x, left] of [[100, true], [400, false]]) {
  const a = lit([fire(x, 300)]), img = Object.assign(figure(true), {rim: RIM}), out = play(a, img).at(-1);
  is(out !== img && out.px, 'a figure by a lamp was not lit'); if (!out.px) continue;
  const near = sum(out.px, left ? 9 : 24, left ? 15 : 30), far = sum(out.px, left ? 24 : 9, left ? 30 : 15);
  is(near > far * 1.1, 'the side that faces the lamp is not the brighter one: ' + near + ' and ' + far);
  is([6, 33].every(q => RIM.every((v, z) => out.px[(20 * 40 + q) * 4 + z] === v)), 'the line round whoever plays changed its colour');
  is(play(a, img).length >= 2, 'no shadow'); is(!Object.hasOwn(a.ctx, 'drawImage'), 'the canvas was not handed back');
}
{ const a = lit([fire(100, 300)]), smoke = new Img(40, 48, () => [90, 90, 90, 120]); is(play(a, smoke).at(-1) === smoke, 'smoke was lit like a stone'); }
{ const a = lit([fire(100, 300)]); broken = true; try { play(a, figure()); is(false, 'a broken drawing was swallowed'); } catch { is(!Object.hasOwn(a.ctx, 'drawImage'), 'the canvas was not handed back after a drawing broke off'); } broken = false; }

// ---- A slow machine ------------------------------------------------------------------------------------
const run = (a, gap, seconds) => { for (let t = 0; t < seconds * 1000; t += gap) { clock += gap; a.lampEase(); a.lampEase(); } return a.lampStep || 0; };
is(run(arena(), 16.7, 60) === 0, 'a quick machine lost its light'); is(run(arena(), 33, 1.5) === 0, 'the light goes after one hiccup');
is(run(arena(), 40, 6) === 1 && run(arena(), 40, 60) === 3, 'a slow machine keeps all of its light'); is(run(arena({lampHold: true}), 40, 60) === 0, 'lampHold does not hold');
{ const a = arena({lampStep: 3}); a.dungeonStart({}); is(a.lampStep === 2, 'the next floor does not try again'); const img = figure(); a.scenery = {lamps: [fire(100, 300)], rooms: two}; a.lampStep = 3; is(play(a, img).join() === [img].join() , 'with the light off a figure is still lit'); }

// ---- Fire on a room that is one picture ----------------------------------------------------------------
{ const w = 400, h = 300, el = document.createElement('canvas'); Object.assign(el, {width: w, height: h, px: new Uint8ClampedArray(w * h * 4)}); for (let i = 0; i < w * h; i++) el.px.set(i % w < 20 ? [9, 9, 9, 0] : [90, 96, 110, 255], i * 4);
  arena().lampBake(el, [{x: 100, y: 60, foot: 130, r: 200, p: .9}], 120); const at = (x, y) => { const s = [0, 0, 0]; for (let q = 0; q < 16; q++) for (let z = 0; z < 3; z++) s[z] += el.px[((y + (q >> 2)) * w + x + (q & 3)) * 4 + z] / 16; return s; }, near = at(100, 150), far = at(380, 280);
  is(near[0] > near[2] * 1.15 && near[0] > 120, 'the stones by the fire are not warm: ' + near.map(Math.round)); is(far[0] < 90 && far[2] > far[0], 'the stones far off are not cooler: ' + far.map(Math.round));
  is(near[0] < 235, 'the stones by the fire are burnt out'); is(el.px[(150 * w + 5) * 4] === 9 && el.px[(150 * w + 5) * 4 + 3] === 0, 'a hole in the picture was painted'); }

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('Light: ' + count + ' lamps in ' + rooms + ' rooms on fresh painters, sides, walls, shadows, slow machines and baked rooms as they should be');
