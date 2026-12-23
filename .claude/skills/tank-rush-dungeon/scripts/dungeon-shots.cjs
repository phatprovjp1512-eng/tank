// Pictures of Hầm Ngục in the built single file: every floor's rooms, elite, boss, shop and stairs.
//
//   node dungeon-shots.cjs <out dir> [scene ...] [--phone] [--solo] [--hero=id] [--auto] [--sheet] [--full]
//
// A scene is <floor><kind>: 1start 1fight 1elite 1boss 1shop 1chest 1trial 1stairs 1map 1pick 1down,
// 1plan (the whole floor, lit), 1menu (the panel before a run), 1intro (the boss shows itself),
// 3win and 1lose (the page after a run), the same with 2 and 3. Add :n to a fight, elite or boss for the seconds played there (1boss:9).
// --hero=knight picks who you play, --auto lets the computer play that hero (attacks and Q in the picture).
// Build first: node bundle.cjs releases/Tank-Rush.html
const path = require('node:path'), fs = require('node:fs');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '../../../..'), args = process.argv.slice(2);
const flag = f => args.includes('--' + f), [out, ...only] = args.filter(a => !a.startsWith('--'));
const hero = (args.find(a => a.startsWith('--hero=')) || '').slice(7);
if (!out) { console.error('usage: node dungeon-shots.cjs <out dir> [scene ...] [--phone] [--solo] [--sheet]'); process.exit(2); }
fs.mkdirSync(out, {recursive: true});
const scenes = only.length ? only : ['1start', '1fight', '1elite', '1boss', '1shop', '1map', '2fight', '2elite', '2boss', '3fight', '3elite', '3boss'];
(async () => {
  const browser = await chromium.launch(), failed = [];
  const one = async name => {
    const [, floor, kind, , secs] = name.match(/^(\d)([a-z]+)(:([\d.]+))?$/);
    const page = await browser.newPage(flag('phone') ? {viewport: {width: 844, height: 390}, hasTouch: true, isMobile: true} : {viewport: {width: 1280, height: 860}});
    page.on('pageerror', e => failed.push(name + ': ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) failed.push(name + ': ' + m.text()); });
    await page.addInitScript(() => { let t = 4242; Math.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; });
    await require(path.join(root, 'tests/guild.cjs')).hold(page, 'ham');
    await page.goto('file://' + path.join(root, 'releases/Tank-Rush.html'));
    await page.waitForFunction(() => window.Engine && window.Dungeon);
    await page.evaluate(() => { const step = Engine.prototype.step; window.__step = step; Engine.prototype.step = function (...a) { window.__e = this; return step.apply(this, a); }; });
    // Hầm Ngục is a job of the guild now: through the hall and its gate, with the hunters it asks for.
    const guild = require(path.join(root, 'tests/guild.cjs')); await page.click('#inn'); await guild.choose(page, hero || ''); await guild.gate(page);
    if (kind === 'menu') { await page.waitForTimeout(300); await page.screenshot({path: path.join(out, name + '.png')}); await page.close(); return; }
    await guild.through(page); if (flag('solo')) await page.evaluate(() => { for (const p of __e.state.players) if (p.team === 'hero' && p.bot) { p.alive = false; p.away = true; } });
    await page.waitForFunction(() => window.__e, null, {timeout: 8000});
    const note = await page.evaluate(([floor, kind, secs, auto]) => {
      const e = __e, s = e.state, T = 64, me = () => s.players[0], heroes = () => s.players.filter(p => p.team === 'hero');
      const run = n => { for (let f = 0; f < n; f++) { for (const p of heroes()) if (kind !== 'down') p.invuln = Math.max(p.invuln || 0, .05); __step.call(e, 1 / 60, [kind !== 'start' && me().pick ? {pick: 1} : {}]); } };
      me().bot = auto;
      while (s.round < floor) e.newRound();
      run(200);
      if (kind === 'plan') {
        const el = document.createElement('canvas'); el.width = s.worldW; el.height = s.worldH;
        const a = new Arena(el, () => {}); a.s = s; a.me = 0; a.tracks = s.players.map(p => ({x: p.x, y: p.y, dist: 0, kick: 0})); a.bake(s);
        a.blitGround(a.ctx, 0, 0, s.worldW, s.worldH, 0); a.dungeonGround(s, 0, 0, () => true); a.drawTorches(0, () => true); a.dungeonActors(s, 0, 0, 0, () => true);
        const small = document.createElement('canvas'); small.width = s.worldW / 3; small.height = s.worldH / 3;
        const c = small.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(el, 0, 0, small.width, small.height);
        return small.toDataURL();
      }
      const want = {stairs: 'boss', win: 'boss', intro: 'boss', lose: 'fight', map: 'fight', pick: 'elite', down: 'fight'}[kind] || kind, room = s.plan.rooms.find(r => r.k === want);
      if (kind === 'map') s.dg.seen = s.plan.rooms.map((r, n) => n === s.plan.rooms.length - 1 ? '1' : '3').join('');
      if (!room) return 'no such room';
      const cx = (room.x0 + room.x1 + 1) / 2 * T, cy = (room.y0 + room.y1 + 1) / 2 * T;
      if (want !== 'start') heroes().forEach((p, k) => { p.x = cx + (k - 1) * 60; p.y = Math.min((room.y1) * T, cy + 190); p.vx = p.vy = 0; });
      if (want === 'shop') { me().x = s.shop[1]?.x ?? cx; me().y = (s.shop[1]?.y ?? cy) + 74; s.dg.coins = 40; run(20); return ''; }
      if (kind === 'intro') { run(30); return ''; }
      run(Math.round(60 * (secs ?? {fight: 5, elite: 6, boss: 7, trial: 5, chest: .5, start: .1}[want] ?? 3)));
      if (kind === 'pick') { me().pick = 'manh,bi,doc'; me().perks = ['chi', 'mau', 'mau', 'gai', 'nhanh']; }
      if (kind === 'down') { me().hp = 1; }
      if (kind === 'lose') { s.dg.flags = 0; me().perks = ['chi', 'mau', 'mau', 'gai']; s.players.forEach(p => { if (p.team === 'hero') { p.hp = 1; p.armor = 0; p.invuln = 0; e.damage(s.players.indexOf(p), -1, 999); } }); }
      if (kind === 'win') { me().perks = ['chi', 'mau', 'mau', 'gai', 'nhanh', 'bi', 'no']; for (let k = 0; k < 900 && s.phase !== 'end'; k++) { for (const p of s.players) if (p.alive && p.tankId === 'mob') p.hp = Math.min(p.hp, 1); run(4); } }
      if (kind === 'stairs') { for (let k = 0; k < 900 && !s.dg.stairs; k++) { for (const p of s.players) if (p.alive && p.tankId === 'mob') p.hp = Math.min(p.hp, 1); run(4); } run(60); }
      return '';
    }, [Number(floor), kind, secs === undefined ? null : Number(secs), flag('auto')]);
    if (kind === 'plan') { fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(note.split(',')[1], 'base64')); await page.close(); return; }
    if (note) failed.push(name + ': ' + note);
    if (kind === 'map') await page.keyboard.press('KeyM');
    await page.waitForTimeout(kind === 'intro' ? 500 : kind === 'win' || kind === 'lose' ? 4500 : 1200);
    const file = path.join(out, name.replace(':', '_') + '.png');
    await (flag('phone') || flag('full') || kind === 'win' || kind === 'lose' ? page : page.locator('#stage')).screenshot({path: file});
    await page.close();
  };
  const queue = [...scenes];
  await Promise.all(Array.from({length: 4}, async () => { while (queue.length) { const n = queue.shift(); try { await one(n); } catch (e) { failed.push(n + ': ' + e.message.split('\n')[0]); } } }));
  if (flag('sheet')) {
    const page = await browser.newPage({viewport: {width: 1500, height: 200}});
    const shots = scenes.map(n => n.replace(':', '_')).filter(n => fs.existsSync(path.join(out, n + '.png')));
    await page.setContent('<style>body{margin:0;background:#111;font:700 15px sans-serif;color:#fff;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:6px}img{width:100%;display:block}</style>' + shots.map(n => '<div>' + n + '<img src="data:image/png;base64,' + fs.readFileSync(path.join(out, n + '.png')).toString('base64') + '"></div>').join(''));
    await page.screenshot({path: path.join(out, 'sheet.png'), fullPage: true});
  }
  await browser.close();
  console.log(scenes.length + ' scenes in ' + out);
  if (failed.length) { console.log([...new Set(failed)].join('\n')); process.exit(1); }
})();
