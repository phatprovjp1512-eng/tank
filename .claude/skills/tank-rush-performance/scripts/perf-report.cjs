// Where the frame time of Tank Rush goes, in headless Chromium on the single-file build.
//
// Opens each scene, skips to the interesting moment by stepping the engine, then lets the game run
// and times Engine.step (rules and bots) and Arena.draw (canvas calls) on every frame.
//
//   node .claude/skills/tank-rush-performance/scripts/perf-report.cjs [scene] [--slow N] [--save file.json] [--against file.json]
//     scene      quick, team, brawl, lobby, plane, fall, ground, fight, dungeon, boss (default: all of them)
//     --slow N   slow the CPU down N times, a rough stand-in for a phone
//     --save     keep the numbers; --against compares with numbers saved before a change
//
// Build first: node build.mjs && node bundle.cjs releases/Tank-Rush.html
// The numbers are JavaScript time on this machine without a real GPU: compare them with each other,
// before and after, never with a phone. Run nothing else heavy meanwhile. Exit 1 when the 95th
// percentile of rules + drawing passes the 16.7 ms a 60 Hz frame has (not with --slow).
'use strict';
const path = require('path'), fs = require('fs'), guild = require('../../../../tests/guild.cjs');
const ROOT = path.join(__dirname, '..', '..', '..', '..');
const URL = 'file://' + path.join(ROOT, 'releases', 'Tank-Rush.html');
const args = process.argv.slice(2), value = k => { const i = args.indexOf(k); return i < 0 ? '' : args[i + 1]; };
const slow = +value('--slow') || 1;
// Scene: the mode card to click, how many seconds of match to skip, and whether to jump out then.
const SCENES = {
  quick: ['quick', 6], team: ['team', 25], brawl: ['brawl', 20],
  dungeon: ['explore', 4, 'trial'], boss: ['explore', 4, 'boss'],   // Hầm Ngục, floor 3
  lobby: ['royale', 2], plane: ['royale', 18], fall: ['royale', 19, true], ground: ['royale', 45], fight: ['royale', 120],
};
const wanted = args.filter(a => SCENES[a]);
(async () => {
  let chromium;
  try { ({chromium} = require('playwright')); } catch { console.log('Playwright is not installed: nothing measured.'); process.exit(0); }
  const browser = await chromium.launch(), rows = {}, errors = [];
  for (const id of wanted.length ? wanted : Object.keys(SCENES)) {
    const [mode, skip, jump] = SCENES[id];
    const page = await browser.newPage({viewport: {width: 1280, height: 760}});
    page.on('pageerror', e => errors.push(id + ': ' + e.message));
    await guild.hold(page, 'ham');
    await page.goto(URL);
    await page.waitForFunction(() => window.Engine && typeof Arena === 'function');
    await page.evaluate(() => {
      const wrap = (proto, name, list) => {
        const old = proto[name];
        proto[name] = function (...a) {
          if (name === 'step') window.__engine = this;
          const t = performance.now(), out = old.apply(this, a);
          window.__t[list].push(performance.now() - t);
          return out;
        };
        return old;
      };
      window.__t = {step: [], draw: [], at: []};
      window.__step = wrap(Engine.prototype, 'step', 'step');
      wrap(Arena.prototype, 'draw', 'draw');
    });
    if (mode === 'explore') await guild.go(page);
    else { await page.click('#offline'); await page.click('.mode-card[data-mode="' + mode + '"]'); }
    await page.waitForFunction(() => window.__engine);
    const phase = await page.evaluate(seconds => {
      const e = window.__engine;
      for (let f = 0; f < seconds * 60 && e.state.phase !== 'end'; f++) window.__step.call(e, 1 / 60, [{}]);
      return e.state.phase;
    }, skip);
    const leap = () => page.evaluate(() => {
      const e = window.__engine, me = e.state.players[0];
      for (let f = 0; f < 600 && me.air === 'plane'; f++) window.__step.call(e, 1 / 60, [{fire: f % 20 < 4}]);
    });
    if (mode === 'explore') await page.evaluate(kind => {
      const e = window.__engine, s = e.state, go = n => { for (let f = 0; f < n; f++) { for (const p of s.players) if (p.team === 'hero') p.invuln = 9; window.__step.call(e, 1 / 60, [{pick: 1}]); } };
      if (e.tale) e.tale.auto = true;   // nobody has to read the story
      while (s.round < 3) e.newRound();
      go(200);
      const r = s.plan.rooms.find(q => q.k === kind);
      s.players.slice(0, 4).forEach((p, k) => { p.x = (r.x0 + r.x1 + 1) * 32 + k * 60; p.y = (r.y0 + r.y1 + 1) * 32 + 120; p.hp = p.maxHp = 9000; });
      go(420);
    }, jump);
    else if (jump) await leap();
    if (slow > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', {rate: slow});
    await page.waitForTimeout(700);  // ground squares painted, sprites decoded
    rows[id] = await page.evaluate(() => new Promise(done => {
      const t = window.__t = {step: [], draw: [], at: []}, start = performance.now();
      const tick = now => {
        t.at.push(now);
        if (performance.now() - start < 4000) return requestAnimationFrame(tick);
        const s = window.__engine.state;
        done({...t, phase: s.phase, alive: s.players.filter(p => p.alive).length, walls: s.walls.length});
      };
      requestAnimationFrame(tick);
    }));
    rows[id].skipped = phase;
    await page.close();
  }
  await browser.close();

  const at = (list, q) => list.length ? [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * q))] : NaN;
  const f = (v, w = 7) => (Number.isFinite(v) ? v.toFixed(2) : '-').padStart(w);
  const before = value('--against') ? JSON.parse(fs.readFileSync(value('--against'), 'utf8')) : null, saved = {};
  console.log('CPU slowed ' + slow + '×. Milliseconds a frame: median / 95th percentile / worst');
  console.log('scene    alive  walls   rules                     drawing                   both p95   frames/s  late');
  let failed = false;
  for (const [id, r] of Object.entries(rows)) {
    const n = Math.min(r.step.length, r.draw.length), both = Array.from({length: n}, (_, k) => r.step[k] + r.draw[k]);
    const gaps = r.at.slice(1).map((v, k) => v - r.at[k]), p95 = at(both, .95);
    saved[id] = {step: at(r.step, .5), draw: at(r.draw, .5), p95};
    if (n && p95 > 1000 / 60 && slow === 1) failed = true;
    console.log(id.padEnd(8) + String(r.alive).padStart(6) + String(r.walls).padStart(7) +
      f(at(r.step, .5), 8) + f(at(r.step, .95)) + f(Math.max(...r.step)) + '   ' +
      f(at(r.draw, .5), 8) + f(at(r.draw, .95)) + f(Math.max(...r.draw)) + '   ' + f(p95, 8) + '   ' +
      (gaps.length * 1000 / gaps.reduce((a, b) => a + b, 0)).toFixed(0).padStart(6) + String(gaps.filter(g => g > 25).length).padStart(7) +
      (n ? '' : '   (match already over: skip less)'));
    if (before?.[id]) console.log('         before: rules ' + f(before[id].step).trim() + ', drawing ' + f(before[id].draw).trim() + ', both p95 ' + f(before[id].p95).trim());
  }
  if (value('--save')) fs.writeFileSync(value('--save'), JSON.stringify(saved, null, 1));
  if (errors.length) console.log('Page errors:\n  ' + errors.join('\n  '));
  if (failed) console.log('Over the 16.7 ms budget.');
  process.exit(errors.length || failed ? 1 : 0);
})();
