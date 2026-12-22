// One effect, frame by frame, on one sheet: what it looks like at 0, 17, 33... milliseconds.
//
//   node fx-strip.cjs <out.png> <what> [what ...] [--mode explore] [--hero blade] [--grey] [--zoom 2] [--frames 0,1,2,4,...] [--size 220] [--page old.html]
//
// <what> is an event of the renderer (explode hit shoot droneBlast slam...; in Hầm Ngục boom dap
// quaiha haboss roi...), boom/thung for an event that carries an item, quaiha@nam for one that
// happens to a monster of that kind, or play:fire / play:skill to let the hero really attack, or
// play:hold:40 to hold fire for 40 frames and let go. One row each. --grey adds a second row
// without colour: if the effect cannot be read there, it cannot be read in a fight.
// Frames count 1/60 s. The engine stands still for events and runs for play:.
// --page takes another single-file build, to compare with before a change.
// Build first: node build.mjs && node bundle.cjs releases/Tank-Rush.html
'use strict';
const path = require('node:path'), fs = require('node:fs'), {chromium} = require('playwright');
const root = path.resolve(__dirname, '../../../..'), args = process.argv.slice(2), plain = [], opt = {};
for (let i = 0; i < args.length; i++) { if (!args[i].startsWith('--')) plain.push(args[i]); else if (args[i] === '--grey') opt.grey = true; else opt[args[i].slice(2)] = args[++i]; }
const [out, ...what] = plain;
if (!out || !what.length) { console.error('usage: node fx-strip.cjs <out.png> <event | play:fire | play:skill | play:hold:n> ... [--mode explore] [--hero id] [--grey]'); process.exit(2); }
const frames = (opt.frames || '0,1,3,5,8,12,18,26,36,50').split(',').map(Number), size = Number(opt.size) || 200, zoom = Number(opt.zoom) || 1;
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({viewport: {width: 1200, height: 800}}), failed = [];
  page.on('pageerror', e => failed.push(e.message));
  await page.addInitScript(() => { let t = 4242; Math.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; });
  await page.goto('file://' + path.resolve(opt.page || path.join(root, 'releases/Tank-Rush.html')));
  await page.waitForFunction(() => window.Engine && window.Dungeon, null, {timeout: 8000});
  const result = await page.evaluate(async ({what, frames, size, zoom, mode, hero, grey}) => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), rows = [], names = [];
    for (const name of what) {
      const [, type, item, kind] = /^([^/@]+)(?:\/([^@]+))?(?:@(.+))?$/.exec(name);
      const team = mode === 'explore' ? {team: 'hero'} : {}, e = new Engine([{name: 'A', tankId: hero, color: 0, ...team}, {name: 'B', tankId: 'knight', color: 1, ...team}], 3, 0, {mode, learn: false}), s = e.state;
      for (let k = 0; k < 900 && s.phase !== 'play'; k++) e.step(1 / 60, []);
      const p = s.players[0], q = s.players[1]; let cx = p.x, cy = p.y;
      if (s.plan) { const r = s.plan.rooms.find(r => r.k === 'start'); cx = (r.x0 + r.x1 + 1) * 32; cy = (r.y0 + r.y1 + 1) * 32; p.pick = q.pick = ''; }
      Object.assign(p, {x: cx, y: cy, a: 0, vx: 0, vy: 0, invuln: 0}); Object.assign(q, s.plan ? {x: cx + 900, y: cy} : {x: cx + 400, y: cy + 200});
      const el = document.createElement('canvas'); el.width = 960; el.height = 576;
      const a = new Arena(el, () => {}); s.events.length = 0;
      // Let the ground finish painting (it is made in the background).
      let t = 1; for (let k = 0; k < 14; k++) { a.draw(s, 0, 1 / 60, t); await wait(60); }
      const play = name.startsWith('play:'), [, act, held] = name.split(':'), last = Math.max(...frames);
      if (!play && !s.plan) p.x += 0;
      // Beside the hero, so he does not hide it and gives the size.
      const at = play ? {x: p.x, y: p.y} : {x: p.x + 46, y: p.y};
      const strip = [];
      // A stand-in that is already gone, so only its colours are used.
      if (kind) s.players.push({...structuredClone(q), kind, tankId: 'mob', team: 'mob', alive: false, away: true, x: cx + 4000}), a.tracks.push({x: 0, y: 0, dist: 0, kick: 0});
      for (let f = 0; f <= last; f++) {
        if (play) {
          const n = Number(held) || 0, input = act === 'skill' ? {skill: f === 0, a: 0} : act === 'hold' ? {fire: f < n, a: 0} : {fire: f === 0, a: 0};
          e.step(1 / 60, [input]);
        } else s.events = f === 0 ? [{id: 1e6 + rows.length, x: at.x, y: at.y, type, item, player: kind ? s.players.length - 1 : 0}] : [];
        t += 1 / 60; a.draw(s, 0, 1 / 60, t);
        if (!frames.includes(f)) continue;
        const Z = a.zoom, px = (at.x - Math.round(a.camX * Z) / Z) * Z, py = (at.y - Math.round(a.camY * Z) / Z) * Z, w = size / zoom;
        const cell = document.createElement('canvas'); cell.width = cell.height = size;
        const c = cell.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(el, Math.round(px - w / 2), Math.round(py - w / 2), w, w, 0, 0, size, size);
        strip.push(cell);
      }
      rows.push(strip); names.push(name);
      if (grey) { rows.push(strip.map(cell => { const g = document.createElement('canvas'); g.width = g.height = size; const c = g.getContext('2d'); c.filter = 'grayscale(1)'; c.drawImage(cell, 0, 0); return g; })); names.push(name + ' (xám)'); }
    }
    const pad = 4, head = 18, sheet = document.createElement('canvas'); sheet.width = frames.length * (size + pad) + pad; sheet.height = rows.length * (size + pad + head) + pad;
    const c = sheet.getContext('2d'); c.fillStyle = '#111'; c.fillRect(0, 0, sheet.width, sheet.height); c.font = '700 13px sans-serif'; c.fillStyle = '#fff';
    rows.forEach((strip, y) => strip.forEach((cell, x) => { const X = pad + x * (size + pad), Y = pad + y * (size + pad + head); c.fillText((x ? '' : names[y] + ' · ') + Math.round(frames[x] * 1000 / 60) + ' ms', X + 2, Y + 13); c.drawImage(cell, X, Y + head); }));
    return sheet.toDataURL();
  }, {what, frames, size, zoom, mode: opt.mode || 'quick', hero: opt.hero || 'red', grey: !!opt.grey});
  fs.mkdirSync(path.dirname(path.resolve(out)), {recursive: true}); fs.writeFileSync(out, Buffer.from(result.split(',')[1], 'base64'));
  await browser.close();
  console.log(what.length + ' hiệu ứng, ' + frames.length + ' khung: ' + path.resolve(out));
  if (failed.length) { console.log([...new Set(failed)].join('\n')); process.exit(1); }
})();
