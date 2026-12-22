// Pictures of bosses and event rooms, straight from dist/ (no build needed), one PNG a scene.
//   node .claude/skills/tank-rush-boss/scripts/boss-shots.cjs <out dir> <scene ...> [--hero=red] [--size=2] [--tier=0] [--sheet] [--strip]
// Scenes: vua            the boss six seconds into the fight
//         vua:12         ... twelve seconds in
//         vua@vothe+.4   .4 s after the first `vothe` event (any event of dungeon.js, or a mark: @hut, or a talent look: @tl)
//         vua#3          stage three
//         phong-suoi     an event room: suoi mau the tu ruong; phong-tu@cuunguoi+1 after it is used
//         tl-chem        a talent effect on its own: any look of `tl`, or tia
// --strip: six frames .1 s apart instead of one. --sheet: all of them on one page (sheet.png).
const path = require('node:path'), fs = require('node:fs');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '../../../..'), args = process.argv.slice(2);
const flag = f => args.includes('--' + f), value = (f, d) => (args.find(a => a.startsWith('--' + f + '=')) || '=' + d).split('=')[1], [out, ...scenes] = args.filter(a => !a.startsWith('--'));
if (!out || !scenes.length) { console.error('usage: node boss-shots.cjs <out dir> <scene ...>'); process.exit(2); }
fs.mkdirSync(out, {recursive: true});
const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8'), files = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !/app|peerjs|network/.test(f));
(async () => {
  const browser = await chromium.launch(), failed = [];
  const one = async name => {
    const page = await browser.newPage({viewport: {width: 960, height: 576}});
    page.on('pageerror', e => failed.push(name + ': ' + (e.stack || e.message).slice(0, 400)));
    await page.setContent('<style>body{margin:0;background:#000}canvas{display:block}</style><canvas width="960" height="576"></canvas>');
    await page.evaluate(() => { let t = 4242; Math.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; });
    for (const f of files) await page.addScriptTag({path: path.join(root, 'dist', f)});
    await page.waitForFunction(() => { const c = SpriteSheets.manifest.characters; return Object.values(c.quai).every(v => !v.file || SpriteSheets.ready(v.file)); });
    const urls = await page.evaluate(async ([name, hero, size, tier, strip]) => {
      const [, what, , stage, , want, , delay, , secs] = name.match(/^([a-z0-9-]+)(#(\d))?(@([a-z]+)(\+([\d.]+))?)?(:([\d.]+))?$/), T = 64, D = Dungeon, floors = DungeonBosses.FLOORS;
      const ids = [hero, ...['hunter', 'knight', 'engineer', 'blade'].filter(k => k !== hero)].slice(0, size), room = what.startsWith('phong-') ? what.slice(6) : '', fx = what.startsWith('tl-') ? what.slice(3) : '';
      const kind = room || fx ? 'vua' : what, floor = Math.max(0, floors.findIndex(l => l.includes(kind)));
      const e = new Engine(ids.map((tankId, k) => ({name: ['Bạn', 'Tí', 'Tèo', 'Na'][k], bot: true, tankId, color: k, team: 'hero'})), 3, 0, {mode: 'explore', learn: false, trip: {tier, bosses: Object.assign(['', '', ''], {[floor]: kind}), events: room ? [room, room, room] : undefined}}), s = e.state, d = e.dungeon;
      const go = () => { while (s.phase !== 'play') e.step(1 / 30); }; go(); for (let k = 0; k < floor; k++) { e.newRound(); go(); }
      s.dg.flags = 0;
      const canvas = document.querySelector('canvas'), a = new Arena(canvas, () => {}), r = d.rooms.find(q => q.k === (room ? 'event' : 'boss')), cx = (r.x0 + r.x1 + 1) / 2 * T, cy = (r.y0 + r.y1 + 1) / 2 * T;
      if (!room) d.heroes.forEach((p, i) => { for (let k = 0; k < 3 + floor * 3; k++) { d.offer(p, i); if (p.pick) d.take(p, i, p.pick.split(',')[0]); } p.pick = ''; d.hero[i].owed = 0; d.refit(p, i); p.hp = p.maxHp; });
      d.heroes.forEach((p, i) => { p.x = cx + (i - 1) * 60; p.y = cy + (room ? 120 : 190); d.hero[i].prev = null; });
      let t = 0, seen = -1, clock = 0;
      const frames = [], step = draw => {
        for (const p of d.heroes) { p.invuln = Math.max(p.invuln || 0, .06); if (room && !want) p.bot = false; }
        e.step(1 / 60, room && !want ? d.heroes.map(() => ({})) : []); t += 1 / 60; clock += 1 / 60;
        const m = d.mobs.find(q => q.kind === kind);
        if (stage && m && m.met && m.p.hp > m.p.maxHp * ((3 - stage) / 3 + .3)) m.p.hp = m.p.maxHp * ((3 - stage) / 3 + .3);
        if (want && seen < 0 && (s.events.some(v => v.type === want) || s.dg.marks?.some(v => v.k === want) || (s.marks || []).some(v => v.k === want))) seen = t;
        if (draw) a.draw(s, 0, 1 / 60, clock);
      };
      if (fx) { for (let k = 0; k < 30; k++) step(true); for (const q of d.mobs) q.p.alive = false; }
      const stop = +(secs ?? 6), wait = +(delay ?? .1);
      if (!fx) while (t < (want ? 90 : stop) && !(want && seen >= 0 && t >= seen + wait)) step(true);
      if (want && seen < 0) return ['never saw ' + want];
      if (fx) { a.burst({id: 1e6, type: fx === 'tia' ? 'tia' : 'tl', x: cx, y: cy, player: 0, item: fx === 'tia' ? (cx + 150) + ':' + (cy - 60) : fx + ':90'}); for (let k = 0; k < 6; k++) step(true); }
      for (let k = 0; k < (strip ? 6 : 1); k++) { frames.push(canvas.toDataURL()); for (let q = 0; q < 6; q++) step(true); }
      return frames;
    }, [name, value('hero', 'red'), Number(value('size', 2)), Number(value('tier', 0)), flag('strip')]);
    if (!urls[0].startsWith('data:')) { failed.push(name + ': ' + urls[0]); await page.close(); return; }
    urls.forEach((u, k) => fs.writeFileSync(path.join(out, name.replace(/[^a-z0-9-]/g, '_') + (flag('strip') ? '-' + k : '') + '.png'), Buffer.from(u.split(',')[1], 'base64')));
    await page.close();
  };
  const queue = [...scenes];
  await Promise.all(Array.from({length: 4}, async () => { while (queue.length) { const n = queue.shift(); try { await one(n); } catch (e) { failed.push(n + ': ' + e.message.split('\n')[0]); } } }));
  if (flag('sheet')) {
    const list = scenes.flatMap(n => flag('strip') ? [0, 1, 2, 3, 4, 5].map(k => n.replace(/[^a-z0-9-]/g, '_') + '-' + k) : [n.replace(/[^a-z0-9-]/g, '_')]).filter(n => fs.existsSync(path.join(out, n + '.png')));
    const page = await browser.newPage({viewport: {width: 1440, height: 200}});
    await page.setContent('<style>body{margin:0;background:#111;font:700 15px sans-serif;color:#fff;display:grid;grid-template-columns:repeat(' + (list.length > 4 ? 3 : 2) + ',1fr);gap:6px;padding:6px}img{width:100%;display:block}</style>' + list.map(n => '<div>' + n + '<img src="data:image/png;base64,' + fs.readFileSync(path.join(out, n + '.png')).toString('base64') + '"></div>').join(''));
    await page.screenshot({path: path.join(out, 'sheet.png'), fullPage: true});
  }
  await browser.close();
  if (failed.length) { console.log([...new Set(failed)].join('\n')); process.exit(1); }
  console.log(scenes.length + ' scenes in ' + out);
})();
