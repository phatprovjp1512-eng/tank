// Rooms of Hầm Ngục as they look in play, without the HUD or anybody's talk box: light, shadows, water.
//
//   node .claude/skills/tank-rush-visual-depth/scripts/lamp-shots.cjs <folder> [floor[:seed[:room]] ...] [--build file.html] [--name x] [--plan]
//     floor   1, 2 or 3 (default: 1 2 3); seed picks the map (default 7); room: fight, start, elite, shop, chest, boss
//     --build another single-file build, to shoot the same rooms before and after a change
//     --plan  the whole floor from above instead of one room
//
// Build first: node build.mjs && node bundle.cjs releases/Tank-Rush.html
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..', '..', '..');
const args = process.argv.slice(2), take = k => { const i = args.indexOf(k); return i < 0 ? '' : args.splice(i, 2)[1]; };
const build = path.resolve(take('--build') || path.join(ROOT, 'releases', 'Tank-Rush.html')), name = take('--name') || 'den', plan = args.includes('--plan');
const [out, ...wanted] = args.filter(a => !a.startsWith('--'));
if (!out) { console.log('Folder?'); process.exit(1); }
(async () => {
  const {chromium} = require('playwright'), b = await chromium.launch(), p = await b.newPage({viewport: {width: 1000, height: 700}}), bad = new Set();
  p.on('pageerror', e => bad.add(e.stack.slice(0, 500)));
  await p.goto('file://' + build); await p.waitForFunction(() => window.Engine && window.Dungeon && window.Camp, null, {timeout: 9000}); await p.waitForTimeout(900);
  fs.mkdirSync(out, {recursive: true});
  for (const what of wanted.length ? wanted : ['1', '2', '3']) {
    const [floor, seed = 7, kind = 'fight'] = what.split(':');
    const url = await p.evaluate(async ([floor, seed, kind, plan]) => {
      let q = seed * 7919 % 2147483647; const real = Math.random; Math.random = () => (q = q * 16807 % 2147483647) / 2147483647;
      const e = new Engine(['red', 'knight', 'green', 'blade'].map((id, i) => ({name: ['An', 'Bình', 'Chi', 'Dũng'][i], tankId: id, color: 0, team: 'hero', bot: i > 0})), 3, 0, {mode: 'explore', learn: false}), s = e.state;
      for (let k = 1; k < floor; k++) e.newRound();
      for (let k = 0; k < 900 && s.phase !== 'play'; k++) e.step(1 / 60, []);
      const r = s.plan.rooms.find(r => r.k === kind) || s.plan.rooms[1], H = s.players.filter(p => p.team === 'hero'), cx = (r.x0 + r.x1 + 1) * 32, cy = (r.y0 + r.y1 + 1) * 32;
      H.forEach((p, i) => { p.x = cx - 90 + i * 60; p.y = cy; });
      for (let k = 0; k < 170; k++) { H.forEach(p => { p.invuln = 1; p.bot = false; }); e.step(1 / 60, []); }
      Math.random = real;
      const spots = [[-150, 70], [120, 40], [-20, 130], [230, 110]], solid = (x, y) => s.walls.some(w => x > w.x - 18 && x < w.x + w.w + 18 && y > w.y - 18 && y < w.y + w.h + 18);
      H.forEach((p, i) => { let [x, y] = spots[i]; x += cx; y += cy; for (let k = 0; k < 20 && solid(x, y); k++) y += 12; Object.assign(p, {x, y, a: [.4, 2.6, -.6, 3.4][i], invuln: 0, vx: 0, vy: 0, bubble: null}); });
      s.players.filter(p => p.team === 'mob' && p.alive).forEach((m, i) => { let x = cx + [-300, 330, 60, -60, 260, -220, 170, -380][i % 8], y = cy + [-90, -60, -110, 60, 10, 160, -40, 60][i % 8]; for (let k = 0; k < 20 && solid(x, y); k++) y += 12; m.x = x; m.y = y; });
      const el = document.createElement('canvas'); el.width = 960; el.height = 576;
      const a = new Arena(el, () => {}); let t = 5;
      a.showUi = false;
      const draw = () => { a.cam = null; a.draw(s, 0, 1 / 60, t); t += 1 / 60; };
      draw(); a.say = null;
      if (plan) {
        const Q = Scenery.CHUNK, big = document.createElement('canvas'), k = .5; big.width = a.worldW * k; big.height = a.worldH * k; const c = big.getContext('2d'); c.scale(k, k);
        for (let y = 0; y * Q < a.worldH; y++) for (let x = 0; x * Q < a.worldW; x++) { const g = a.scenery.chunk(x, y); c.drawImage(g.canvas, x * Q, y * Q); if (g.water) c.drawImage(g.water[0], x * Q, y * Q); }
        return big.toDataURL();
      }
      for (let k = 0; k < 90; k++) { draw(); if (k % 10 === 0) await new Promise(r => setTimeout(r, 25)); }
      return el.toDataURL();
    }, [+floor, +seed, kind, plan]);
    const file = path.join(out, name + '-' + what.replace(/:/g, '-') + (plan ? '-plan' : '') + '.png');
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); console.log(file);
  }
  await b.close();
  if (bad.size) { console.log([...bad].join('\n')); process.exit(1); }
})();
