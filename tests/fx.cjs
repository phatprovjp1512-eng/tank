// The six effects that are played from pictures drawn beforehand (dist/fx-art.js, sheets `hieuung` of
// assets/sprites/manifest.json), without a browser: a canvas that only checks what it is asked to draw.
//   - the sheets are as large as the manifest says, and every frame has its moment, one after the other;
//   - nothing is ever cut from outside its sheet, whatever the clock, the angle or the size asked for;
//   - each short one ends and leaves nothing behind, and a puff of smoke is under everybody's feet by half time;
//   - a bullet on a wall flies back off the side it struck; away from any wall the older sparks are kept;
//   - a chest opens once and stays empty; one that was open before it was first seen does not open again;
//   - before a sheet is there everything says so, and the older drawing is used.
//   node tests/fx.cjs
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8'), errors = [], fail = m => { if (errors.length < 20) errors.push(m); }, is = (ok, m) => { if (!ok) fail(m); };
const manifest = JSON.parse(read('assets/sprites/manifest.json')), FX = manifest.characters.hieuung, KEYS = ['lua', 'nong', 'tuong', 'ruong', 'xu', 'khoi'];
let there = true, drawn = [];
const sheetOf = {}, images = {};
for (const k of KEYS) {
  const i = FX[k], png = fs.readFileSync(path.join(root, 'assets/sprites', i.file)), w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  is(w === i.cellW * i.cols && h === i.cellH * i.rows, k + ': the sheet is ' + w + '×' + h);
  is(i.at ? i.at.length === i.cols - (k === 'ruong' ? 1 : 0) && i.at.every((v, n) => !n || v > i.at[n - 1]) : i.fps > 0, k + ': frames without their moment');
  images[i.file] = {width: w, height: h, k}; sheetOf[k] = images[i.file];
}
const nums = (what, v) => { if (!v.every(Number.isFinite)) throw new Error(what + ': a broken number ' + v.join(', ')); };
const grad = () => ({addColorStop(k, color) { nums('colour', [k]); if (!/^rgba\([\d., ]+\)$/.test(color)) throw new Error('a broken colour ' + color); }});
const ctx = new Proxy({fillRect: (...v) => nums('fillRect', v), createRadialGradient: (...v) => (nums('gradient', v), grad()), createLinearGradient: (...v) => (nums('gradient', v), grad()), moveTo: (...v) => nums('moveTo', v), lineTo: (...v) => nums('lineTo', v),
  drawImage(img, sx, sy, sw, sh, x, y, w, h) { nums('drawImage', [sx, sy, sw, sh, x, y, w, h].filter(v => v !== undefined)); if (!img.k) return; if (sx < 0 || sy < 0 || sx + sw > img.width || sy + sh > img.height) fail(img.k + ': cut from outside its sheet at ' + sx + ', ' + sy); drawn.push({k: img.k, col: sx / sw, row: sy / sh, x, y}); }}, {get: (o, k) => o[k] ?? (() => {}), set: () => true});
const document = {createElement: () => ({width: 1, height: 1, getContext: () => new Proxy({createImageData: (w, h) => ({data: new Uint8ClampedArray(w * h * 4)}), createRadialGradient: grad}, {get: (o, k) => o[k] ?? (() => {}), set: () => true})})};
const world = vm.createContext({document, performance, SpriteSheets: {manifest, images, ready: () => there}});
vm.runInContext('class Arena {}\n' + read('dist/blast-art.js') + '\n' + read('dist/fx-art.js') + '\nthis.Arena = Arena;', world);
const all = () => true, {FxArt} = world, arena = (s = {}, reduced = false) => Object.assign(new world.Arena(), {ctx, blasts: [], particles: [], reduced, s: {mapTheme: 'hamda', walls: [], players: [], ...s}});
const take = f => { drawn = []; const r = f(); return [r, drawn]; };

for (const t of [-7.31, -.01, 0, .4, 99.99, 1e6]) { for (const big of [.2, .45, .8, 1, 1.7, 3]) is(take(() => FxArt.flame(ctx, 10, 10, t, big))[1].length === 1, 'fire at ' + t); FxArt.coin(ctx, 5, 5, t); FxArt.bed(ctx, 0, 0, 54, 50, t, 3); }
const rowOf = big => take(() => FxArt.flame(ctx, 0, 0, 0, big))[1][0].row;
is(rowOf(.45) < rowOf(1) && rowOf(1) < rowOf(2.4), 'a larger fire is asked for and a smaller one is drawn');

for (const reduced of [false, true]) for (const [key, rows] of [['nong', FX.nong.rows], ['tuong', 4], ['khoi', 2]]) for (let row = 0; row < rows; row++) for (const dt of [1 / 60, 1 / 15, 3]) {
  const a = arena({}, reduced); let t = 0, over = 0; const seen = new Set();
  is(a.film(key, 300, 200, {row}), key + ' was not played');
  for (; t < 4 && a.blasts.length; t += dt) { a.blastGround(dt, all); const top = take(() => a.drawBlasts(all))[1]; a.blastLight(() => {}); if (top.length && key === 'khoi') over = t; for (const d of top) { seen.add(d.col); is(d.row === row, key + ': another row'); } }
  is(!a.blasts.length, key + ': still there after 4 s');
  if (dt < .02) { is(key === 'khoi' ? over < .4 : seen.size >= FX[key].cols - 1, key + ': ' + (key === 'khoi' ? 'smoke over the heroes for ' + over.toFixed(2) + ' s' : 'only ' + seen.size + ' frames shown')); }
}
for (let k = 0; k < 64; k++) { const a = arena({players: [{a: (k - 32) / 5}]}); is(a.muzzleFlash(100, 100, 0) && take(() => a.drawBlasts(all))[1].length === 1, 'no flash at angle ' + a.s.players[0].a); }
{ const a = arena({walls: [{x: 100, y: 100, w: 64, h: 64}]}), side = (x, y) => { a.blasts = []; return a.wallHit(x, y) ? a.blasts[0].film.row : -1; };
  is([side(170, 130), side(130, 170), side(94, 130), side(130, 94)].join() === '0,1,2,3', 'a bullet flies back off the wrong side of a wall');
  is(side(300, 300) === -1, 'a bullet struck a wall where there is none'); }
{ const a = arena(); for (let k = 0; k < 200; k++) a.film('khoi', k, 0); is(a.blasts.length <= 60, a.blasts.length + ' at once'); }

{ const near = {alive: true, team: 'hero', x: 0, y: 30}, a = arena({players: [near]}), ch = {id: 7, x: 0, y: 0, opened: false}, old = {id: 8, x: 200, y: 0, opened: true}, LAST = FX.ruong.cols - 1, col = (c, t) => { const [ok, d] = take(() => a.fxChest(c, t)); is(ok && d.length === 1, 'the chest is not drawn'); return d[0].col; };
  for (let t = 0; t < 3; t += .05) is(col(ch, t) < 6, 'a shut chest shows an open one'), is(col(old, t) === LAST, 'a chest found open is not empty');
  near.x = 500; for (let t = 3; t < 5; t += .05) is(col(ch, t) === 0, 'a chest stirs with nobody near');
  ch.opened = true; const run = []; for (let t = 5; t < 9; t += 1 / 60) run.push(col(ch, t));
  is(run[0] >= 6 && run.every((v, k) => !k || v >= run[k - 1]) && new Set(run).size >= 11 && run.at(-1) === LAST, 'the lid does not go up once: ' + [...new Set(run)].join()); }

there = false;
{ const a = arena({players: [{a: 0}], walls: [{x: 0, y: 0, w: 64, h: 64}]}); is(!FxArt.flame(ctx, 0, 0, 0) && !FxArt.coin(ctx, 0, 0, 0) && !FxArt.bed(ctx, 0, 0, 20, 20, 0) && !a.film('khoi', 0, 0) && !a.muzzleFlash(0, 0, 0) && !a.wallHit(66, 30) && !a.fxChest({id: 1, x: 0, y: 0}, 0) && !a.blasts.length, 'something is played without its sheet'); }
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('Effects from pictures: ' + KEYS.length + ' sheets, every frame inside, each one ends; walls, chest and fallback as they should be');
