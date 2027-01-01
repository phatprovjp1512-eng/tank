// Every effect of the game, drawn for real in a browser: a broken one stops the picture, and the match with it.
//   1. sweep: every event the rules can send (read from the source), for all eight heroes and every monster,
//      in the yard and in the dungeon, from its first to its last frame.
//   2. rounds: whole rounds of every mode with bots, played fast, drawn every other step.
//   2b. tales: every sound and sight the stories ask for (hunt-art, trek-art, flight-art), in the plane trip and on the ship.
//   3. an effect that does break (made to here) costs one frame, not the match.
// Run on the built single file: node bundle.cjs releases/Tank-Rush.html && node tests/draw.cjs [--only=sweep|tales|rounds|mend] [--seed=7]
'use strict';
const fs = require('node:fs'), path = require('node:path'), {chromium} = require('playwright');
const root = path.join(__dirname, '..'), arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1], only = arg('only'), first = Number(arg('seed') || 7);
const source = ['engine', 'dungeon', 'bosses', 'prep', 'render', 'dungeon-art', 'boss-art'].map(f => fs.readFileSync(path.join(root, 'dist', f + '.js'), 'utf8')).join('\n');
// What is sent, what is chosen between two ('a' : 'b' inside emit), and what the drawing side asks for.
const TYPES = [...new Set([...source.matchAll(/emit\(([^;{]*?)[,)]\s*(?:p|q|at|b|m|k|\{|this|muzzle|drop|o|room|d|t|h|x)\b/g)].flatMap(m => [...m[1].matchAll(/'([a-zA-Z0-9]+)'/g)].map(v => v[1])).concat([...source.matchAll(/type ?===? ?'([a-zA-Z0-9]+)'/g)].map(m => m[1]), ['laser', 'seeker', 'puppetDash1', 'puppetDash2', 'possessCut', 'dashCut', 'daggerSlash', 'slash', 'quaiha', 'guc', 'cong', 'mocong']))];
const TALES = [...new Set(['hunt-art', 'trek-art', 'flight-art'].flatMap(f => { const t = fs.readFileSync(path.join(root, 'dist', f + '.js'), 'utf8'); return [...t.slice(t.indexOf('dungeonBurst(ev)')).matchAll(/case '([a-z0-9A-Z]+)'/g)].map(m => m[1]); }))];
const HEROES = ['red', 'green', 'hunter', 'engineer', 'blade', 'puppeteer', 'knight', 'chakram'], failed = [], bad = m => { if (failed.length < 25 && !failed.includes(m)) failed.push(m); };
const click = (page, q) => page.evaluate(q => document.querySelector(q).click(), q);

async function open(browser, name, seed, how) {
  const page = await browser.newPage({viewport: {width: 1040, height: 752}});
  page.setDefaultTimeout(20000);
  page.on('pageerror', e => { if (!/on purpose/.test(e.message)) bad(name + ', on the page: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ').slice(0, 300)); });
  await page.addInitScript(seed => { let t = seed * 7919; Math.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; };
    { const C = CanvasRenderingContext2D.prototype, fill = C.fillText, seen = new Set(); C.fillText = function (q, ...a) { q = String(q); if (/undefined|NaN|\[object/.test(q) && !seen.has(q)) { seen.add(q); setTimeout(() => { throw new Error('words on the picture: ' + q); }); } return fill.call(this, q, ...a); }; }   // a word nobody filled in
  }, seed);
  const job = {explore: 'ham', dao: 'dao', tau: 'tau'}[how]; if (job) await require('./guild.cjs').hold(page, job);
  await page.goto('file://' + path.join(root, 'releases/Tank-Rush.html'));
  await page.waitForFunction(() => window.Engine && window.Dungeon);
  await page.evaluate(() => {
    const step = Engine.prototype.step, draw = Arena.prototype.draw;
    Engine.prototype.step = function (...a) { window.__e = this; return window.__still ? undefined : step.apply(this, a); };
    Arena.prototype.draw = function (...a) { window.__a = this; window.__args = a; return window.__still ? undefined : draw.apply(this, a); };
    window.__step = n => { for (let k = 0; k < n; k++) step.call(__e, 1 / 60, [{}]); };
    window.__run = inputs => step.call(__e, 1 / 60, inputs);
    window.__draw = dt => { const a = __args.slice(); a[0] = __e.state; a[2] = dt; window.__t = (window.__t || 900) + dt; a[3] = window.__t; draw.apply(__a, a); };
    window.__try = f => { try { f(); return ''; } catch (x) { __a.ctx.canvas.width = __a.ctx.canvas.width; __a.blasts.length = __a.particles.length = __a.waves.length = 0; __a.dashFx.length = 0; return (x.stack || x.message).split('\n').slice(0, 3).join(' | ').replace(/file:\S*html/g, 'html').slice(0, 260); } };
  });
  if (how === 'test') { await click(page, '#test-hero'); await page.waitForSelector('[data-test-hero]'); await click(page, '[data-test-hero]'); }
  else {
    if (job) await require('./guild.cjs').go(page);
    else { await click(page, '#offline'); await page.waitForSelector('.mode-card'); await click(page, '.mode-card[data-mode="' + how + '"]'); }
  }
  await page.waitForFunction(() => window.__e && window.__a && __e.gameMode !== 'camp');
  return page;
}

async function sweep(browser, where, heroes) {
  const page = await open(browser, 'sweep ' + where, first, where), out = await page.evaluate(({types, heroes, where}) => {
    const e = __e, s = e.state, a = __a, errs = [], T = performance.now(); let n = 0;
    __step(where === 'explore' ? 260 : 60); window.__still = true;
    const me = s.players[0], foe = s.players.findIndex((p, i) => i && p.alive), items = [undefined, 'thung', 'ruong', ...Object.keys(Dungeon.MARKS || {}).slice(0, 40)], kinds = where === 'explore' ? Object.keys(Dungeon.MOBS) : [''];
    let serial = 9e6;
    const show = (type, player, item, what) => {
      const p = s.players[player]; n++;
      s.events = [{id: ++serial, type, x: p.x + 20, y: p.y, player, by: player ? 0 : foe, item}];
      a.lastId = serial - 1;
      const err = __try(() => { __draw(1 / 60); s.events = []; for (let k = 0; k < 9; k++) __draw(k < 4 ? .045 : .13); });
      if (err) errs.push(type + ' (' + what + '): ' + err);
    };
    for (const hero of heroes) {
      me.tankId = hero; me.skin = undefined; me.alive = true; me.rollA = .4; me.guardA = me.waveA = me.castA = .4; me.guardCharge = me.waveCharge = 5;
      a.tracks[0] = {x: me.x, y: me.y, dist: 0, kick: 0};
      for (const type of types) show(type, 0, undefined, hero);
    }
    if (where === 'explore') {
      for (const type of types) for (const item of items.slice(1)) if (performance.now() - T < 40000) show(type, 0, item, 'item ' + item);
      const mob = s.players.findIndex(p => p.tankId === 'mob');
      if (mob > 0) for (const kind of kinds) { s.players[mob].kind = kind; s.players[mob].alive = true; for (const type of types) if (performance.now() - T < 60000) show(type, mob, undefined, kind); }
    }
    return {n, errs: errs.slice(0, 12), ms: Math.round(performance.now() - T)};
  }, {types: TYPES, heroes, where});
  out.errs.forEach(v => bad('sweep ' + where + ': ' + v));
  await page.close();
  return out.n;
}

async function tales(browser, job) {
  const page = await open(browser, 'tales ' + job, first, job), out = await page.evaluate(types => {
    const e = __e, s = e.state, a = __a, errs = []; let n = 0, serial = 9e6; __step(20); window.__still = true;
    for (const type of types) for (const [player, item] of [[-1, undefined], [0, undefined], [0, 2], [-1, 'Thử chữ']]) {
      const p = s.players[0]; n++; s.events = [{id: ++serial, type, x: p.x + 20, y: p.y, player, item}]; a.lastId = serial - 1;
      const err = __try(() => { __draw(1 / 60); s.events = []; for (let k = 0; k < 6; k++) __draw(k < 3 ? .045 : .2); }); if (err) errs.push(type + ' (' + player + ', ' + item + '): ' + err);
    }
    // The longest thing anybody may say (125 letters) over a head: it is there to its last word.
    if (s.tale) {
      const long = 'Trên đá có mấy trăm cái vạch. Hình như ông Lâm đếm từng đêm, rồi có lúc ông ấy bỏ không đếm nữa vì mỏi tay quá rồi.', got = [], put = a.ctx.fillText, p = s.players[0]; s.tale.pops = [{i: 0, text: long, n: 9e6, t: 9}]; s.tale.look = null; s.tale.lids = 0; s.tale.scare = ''; s.phase = 'play'; p.alive = true;
      a.ctx.fillText = function (q, ...o) { got.push(q); return put.call(this, q, ...o); }; for (let k = 0; k < 40; k++) __draw(.05); a.ctx.fillText = put; if (!got.some(q => q.endsWith('quá rồi.'))) errs.push('a long line over a head is cut off: ' + (got.filter(q => long.includes(q) && q.length > 9).pop() || 'nothing drawn'));
      // The box with the job hangs far down (a small phone): the words keep clear of it, and of the face of whoever says them.
      const hud = a.taleHud; a.taleHud = function () { this.goalEnd = (p.y - 100 - this.camY) * this.zoom / this.ui; }; for (let k = 0; k < 4; k++) __draw(.05); const o = a.popRects[0], lid = a.camY + a.goalEnd * a.ui / a.zoom; a.taleHud = hud;
      if (!o || o.y < lid - 4 || o.y < p.y - 30 && o.y + o.h > p.y - 40) errs.push('a line over a head lies under the box with the job, or on the face: ' + JSON.stringify([o, lid, p.y]));
    }
    return {n, errs: errs.slice(0, 12)};
  }, TALES);
  out.errs.forEach(v => bad('tales ' + job + ': ' + v)); await page.close(); return 'tales ' + job + ' ' + out.n;
}

async function round(browser, mode, seed, limit) {
  const page = await open(browser, mode + ' ' + seed, seed, mode), out = await page.evaluate(({limit, mode, heroes}) => {
    window.__still = true;
    const e = __e, s = e.state, errs = new Set(), T = performance.now(); let n = 0, f = 0;
    for (; performance.now() - T < limit && s.phase !== 'end' && errs.size < 4; f++) {
      const me = s.players[0]; me.invuln = Math.max(me.invuln || 0, .05);
      if (mode === 'test' && f % 420 === 0) document.querySelector('[data-swap="' + heroes[f / 420 % 8] + '"]').click();
      let foe = null, near = 1e9;
      for (const q of s.players) if (q !== me && q.alive && !q.air && q.team !== (me.team || 0)) { const d = Math.hypot(q.x - me.x, q.y - me.y); if (d < near) { near = d; foe = q; } }
      // Your hero keeps to where the fight is, and uses everything it has.
      if (mode !== 'test' && foe && near > 300 && f % 45 === 0 && me.alive && !me.air) { me.x = foe.x + 70; me.y = foe.y + 40; }
      if (mode === 'explore' && !foe && f % 200 === 0) { const r = s.plan.rooms[f / 200 % s.plan.rooms.length]; for (const p of s.players) if (p.team === 'hero' && p.alive) { p.x = (r.x0 + r.x1 + 1) * 32; p.y = (r.y0 + r.y1 + 1) * 32; } }
      const a = foe ? Math.atan2(foe.y - me.y, foe.x - me.x) : f / 50;
      const err = __try(() => __run([{fire: me.air === 'plane' ? f % 40 < 20 : f % 70 < 45, skill: f % 90 < 3, reload: f % 500 === 0, right: f % 300 < 60, down: f % 300 > 200, a}])); if (err) errs.add('the rules: ' + err);
      if (f % 2 === 0) { n++; const err = __try(() => __draw(1 / 30)); if (err) errs.add(err); }
      else for (const v of s.events) { const err = __try(() => __a.burst(v)); if (err) errs.add(v.type + ': ' + err); }
    }
    return {n, secs: Math.round(f / 60), phase: s.phase, errs: [...errs]};
  }, {limit, mode, heroes: HEROES});
  out.errs.forEach(v => bad(mode + ' ' + seed + ': ' + v));
  await page.close();
  return out;
}

// One effect that fails: the page says so once, and the next pictures come as if nothing had happened.
async function mend(browser) {
  const page = await open(browser, 'mend', first, 'test'); let told = 0;
  page.on('pageerror', e => { if (/on purpose/.test(e.message)) told++; });
  const got = await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), was = Arena.prototype.drawBlasts, at = () => __e.clock;
    let calls = 0; Arena.prototype.drawBlasts = function (...a) { calls++; if (this.blasts.length) { this.ctx.save(); this.ctx.scale(3, 3); throw new Error('broken on purpose'); } return was.apply(this, a); };
    __a.blast('lua', 300, 300, 60); const c0 = at(); await wait(700);
    const c = __a.ctx.getTransform(); return {ran: at() - c0, calls, left: __a.blasts.length, scale: c.a / (__a.ctx.canvas.width / __a.W)};   // 1: the canvas as a frame starts (render.js: ground0)
  });
  if (!(got.ran > .3 && got.calls > 5 && !got.left && Math.abs(got.scale - 1) < 1e-4)) bad('a broken effect still stops the game: ' + JSON.stringify(got));
  if (told !== 1) bad('a broken effect was told ' + told + ' times, not once');
  await page.close();
}

(async () => {
  const browser = await chromium.launch(), said = [], jobs = [];
  if (!only || only === 'sweep') jobs.push(async () => said.push(await sweep(browser, 'explore', HEROES)), async () => said.push(await sweep(browser, 'test', HEROES)));
  if (!only || only === 'tales') for (const job of ['dao', 'tau']) jobs.push(async () => said.push(await tales(browser, job)));
  if (!only || only === 'rounds') for (const [mode, ms] of [['royale', 14000], ['explore', 14000], ['test', 14000], ['team', 9000], ['brawl', 8000], ['quick', 6000], ['royale', 9000]]) { const seed = first + jobs.length; jobs.push(async () => { const r = await round(browser, mode, seed, ms); said.push(mode + ' ' + r.secs + ' s'); }); }
  if (!only || only === 'mend') jobs.push(() => mend(browser));
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const job = jobs.shift(); try { await job(); } catch (e) { bad(e.message.split('\n')[0]); } } }));
  await browser.close();
  if (failed.length) { console.error('FAIL\n' + failed.join('\n')); process.exit(1); }
  console.log('Drawing: ' + TYPES.length + ' kinds of event, ' + said.join(', ') + ': nothing broke');
})();
