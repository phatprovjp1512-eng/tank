// The controls of a phone in the real page (releases/Tank-Rush.html, headless Chromium), with real
// touches of several fingers: the floating stick, the big button that aims by itself, dragging it,
// Q and its cancel, reload and the map with the other thumb busy, the hand in the inn, the panel
// that sets the buttons, letting go when the page loses the screen, and no two things on top of each
// other on any size of screen. About half a minute.
//   node tests/controls.cjs [screenshot-folder] [--only=play|heroes|inn]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os');
let chromium;
try { ({chromium} = require('playwright')); } catch { console.log('Playwright is not installed: controls test skipped.'); process.exit(0); }
const OUT = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'tank-controls-')), URL = 'file://' + path.join(__dirname, '..', 'releases', 'Tank-Rush.html');
fs.mkdirSync(OUT, {recursive: true});
const guild = require('./guild.cjs');
const near = (a, b, by) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < by, wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch(), errors = [], bad = m => errors.push(m);
  const open = async (tag, width, height, nut) => {
    const page = await (await browser.newContext({viewport: {width, height}, hasTouch: true, isMobile: true})).newPage();
    page.setDefaultTimeout(9000);
    page.on('pageerror', e => bad(tag + ': ' + e.message)); page.on('console', m => { if (['error', 'warning'].includes(m.type())) bad(tag + ': console ' + m.text()); });
    await guild.hold(page, 'ham');
    if (nut) await page.addInitScript(n => localStorage.setItem('rush-nut', n), JSON.stringify(nut));
    await page.goto(URL); await page.waitForFunction(() => window.Engine && window.HudArt);
    await page.evaluate(() => {
      const step = Engine.prototype.step, draw = Arena.prototype.draw;
      Engine.prototype.step = function (dt, c) { window.__e = this; window.__c = c && c[0] && {...c[0]}; if (window.__c?.fire) window.__fired = (window.__fired || 0) + 1; if (window.__c?.skill) window.__skill = (window.__skill || 0) + 1; return step.apply(this, arguments); };
      Arena.prototype.draw = function () { window.__a = this; return draw.apply(this, arguments); };
    });
    // Fingers by number: down, move, up. Every event names all fingers on the glass, as a phone does.
    const cdp = await page.context().newCDPSession(page), on = new Map(), send = type => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: [...on.values()]});
    const f = {
      down: (id, x, y) => { on.set(id, {id, x, y}); return send('touchStart'); },
      move: async (id, x, y) => { const a = on.get(id); for (let k = 1; k <= 3; k++) { on.set(id, {id, x: a.x + (x - a.x) * k / 3, y: a.y + (y - a.y) * k / 3}); await send('touchMove'); } },
      up: id => { const gone = on.get(id); on.delete(id); return cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: [gone]}); },   // names the finger that goes
      tap: async (id, p) => { await f.down(id, p.x, p.y); await wait(60); await f.up(id); }
    };
    const at = s => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height, l: r.x, t: r.y}; }, s);
    return {page, f, at, click: s => page.evaluate(s => document.querySelector(s).click(), s), get: fn => page.evaluate(fn), tag};
  };
  const yard = async (q, hero) => {
    await q.click('#test-hero'); await q.page.waitForSelector('[data-test-hero]'); await q.click('[data-test-hero="' + hero + '"]');
    await q.page.waitForFunction(() => window.__e && window.__a && window.__e.state.phase === 'play');
    // Two still straw men in an open yard: one near on the right, one farther above.
    await q.get(() => {
      const s = __e.state; s.walls.length = 0; clearInterval(window.__pin);
      const [me, a, b] = s.players, mx = me.x, my = me.y; window.__home = {x: mx, y: my};
      window.__pin = setInterval(() => { if (window.__free) return; Object.assign(a, {x: mx + 180, y: my + 40, vx: 0, vy: 0, hp: a.maxHp, alive: true}); Object.assign(b, {x: mx - 60, y: my - 260, vx: 0, vy: 0, hp: b.maxHp, alive: true}); }, 8);
    });
    await wait(160);
  };
  const me = q => q.get(() => { const p = __e.state.players[0]; return {x: p.x, y: p.y, a: p.a, ammo: p.ammo, reload: p.reload, cd: p.skillCd, c: __c, lock: __a.lockOn, fired: window.__fired || 0, skill: window.__skill || 0, map: !!__a.showMap}; });

  // ---- One phone lying down: what each finger does
  const play = async () => {
    const q = await open('play', 844, 390), {f, at, get, page} = q;
    await yard(q, 'red');
    const fire = await at('#fire'), skill = await at('#skill-btn'), stick0 = await at('#stick');
    // The stick comes to the thumb, and is walked with.
    let a = await me(q);
    await f.down(1, 190, 250); await wait(40);
    const base = await at('#stick'); if (Math.hypot(base.x - 190, base.y - 250) > 3) bad('play: the stick stays at ' + [base.x, base.y].map(Math.round) + ' when the thumb lands at 190,250');
    if (Number.isFinite((await me(q)).c.moveA)) bad('play: a resting thumb already walks');
    await f.move(1, 190, 200); await wait(300);
    let b = await me(q); if (!(b.y < a.y - 20 && Math.abs(b.x - a.x) < 8)) bad('play: thumb up does not walk up: ' + JSON.stringify([a.x, a.y, b.x, b.y].map(Math.round)));
    // Dragged far past the rim, the base follows: turning back needs only a short way.
    await f.move(1, 190, 90); await f.move(1, 190, 152); await wait(60);
    b = await me(q); if (!near(b.c.moveA ?? 9, Math.PI / 2, .3)) bad('play: 62 px back after a long pull does not turn round, moveA ' + b.c.moveA);
    // The other thumb, at the same time: aims at the nearest straw man by itself, shoots, and he keeps walking.
    await f.move(1, 190, 60); await get(() => { Object.assign(__e.state.players[0], window.__home); }); await f.down(2, fire.x, fire.y); await wait(350);
    b = await me(q);
    const want = await get(() => { const [p, d] = __e.state.players; return Math.atan2(d.y - p.y, d.x - p.x); });
    if (b.lock !== 1) bad('play: aims at ' + b.lock + ', not at the nearest'); if (!near(b.c.a ?? 9, want, .12)) bad('play: aim ' + b.c.a + ' instead of ' + want);
    if (!b.c.fire || b.ammo >= 5) bad('play: holding the button does not shoot'); if (!near(b.c.moveA ?? 9, -Math.PI / 2, .2)) bad('play: shooting stops the walk');
    await page.screenshot({path: path.join(OUT, 'two-thumbs.png')});
    // Dragged, it aims where the thumb says; let go, by itself again.
    await f.move(2, fire.x - 40, fire.y + 2); await wait(80);
    b = await me(q); if (!near(b.c.a ?? 9, Math.PI, .15)) bad('play: dragged left, aims ' + b.c.a);
    if (b.lock !== -1) bad('play: the mark stays on somebody while aiming by hand');
    await f.up(2); await wait(420);
    b = await me(q); if (b.c.fire) bad('play: goes on shooting after the thumb is gone'); if (b.lock < 0) bad('play: does not aim by itself again');
    // Reload with the walking thumb still down (no click event comes from a second finger).
    await get(() => { __e.state.players[0].ammo = 2; __e.state.players[0].reload = 0; });
    await f.tap(3, await at('#ammo-hud')); await wait(60);
    if (!((await me(q)).reload > 0)) bad('play: reload does not answer while the stick is held');
    // Q the same way; then held and dropped on the cancel sign.
    await get(() => { const p = __e.state.players[0]; p.skillCd = 0; }); let k = (await me(q)).skill;
    await f.tap(4, skill); await wait(80); if ((await me(q)).skill !== k + 1) bad('play: Q does not answer while the stick is held');
    await wait(600); await get(() => { __e.state.players[0].skillCd = 0; }); k = (await me(q)).skill;
    await f.down(4, skill.x, skill.y); await wait(40); const no = await at('#skill-cancel');
    if (no.w < 40) bad('play: no sign to drop Q on'); await f.move(4, no.x, no.y); await wait(50); await page.screenshot({path: path.join(OUT, 'cancel-q.png')}); await f.up(4); await wait(80);
    if ((await me(q)).skill !== k) bad('play: Q goes off although dropped on the cancel sign');
    // The map with the walking thumb down: opens, hides the buttons, any touch closes it.
    const map = await at('#map-btn'); if (map.w < 90 || map.h < 44) bad('play: the map to tap is only ' + Math.round(map.w) + 'x' + Math.round(map.h));
    await f.tap(5, map); await wait(150);
    b = await me(q); if (!b.map) bad('play: a tap on the small map does not open it'); if (Number.isFinite(b.c.moveA)) bad('play: he walks on under the open map');
    await page.screenshot({path: path.join(OUT, 'map.png')});
    await f.tap(5, {x: 420, y: 200}); await wait(120); if ((await me(q)).map) bad('play: a tap does not close the map');
    await f.up(1); await wait(80); if (Number.isFinite((await me(q)).c.moveA)) bad('play: walks without a thumb');
    const back = await at('#stick'); if (Math.hypot(back.x - stick0.x, back.y - stick0.y) > 3) bad('play: the stick does not go home');
    // Losing the screen with both thumbs down leaves nothing pressed, and both can press again.
    await f.down(1, 120, 260); await f.move(1, 170, 260); await f.down(2, fire.x, fire.y); await wait(80);
    await get(() => window.dispatchEvent(new Event('blur'))); await wait(80); b = await me(q);
    if (Number.isFinite(b.c.moveA) || b.c.fire) bad('play: still pressed after the page lost the screen: ' + JSON.stringify(b.c));
    if (await get(() => !!document.querySelector('#stick.held,#fire.held,#skill-btn.held,#fire.aiming'))) bad('play: a button still looks pressed');
    await f.up(2); await f.up(1); await f.down(1, 120, 260); await f.move(1, 170, 260); await wait(80); if (!near((await me(q)).c.moveA ?? 9, 0, .2)) bad('play: the stick is dead after that'); await f.up(1);
    // Behind a wall he is not aimed at; the farther one in the open is.
    await get(() => { const s = __e.state, [p, d, e] = s.players; window.__free = true; p.vx = p.vy = 0; Object.assign(d, {x: p.x + 160, y: p.y, vx: 0, vy: 0, alive: true}); Object.assign(e, {x: p.x, y: p.y - 150, vx: 0, vy: 0, alive: true}); s.walls.push({x: p.x + 70, y: p.y - 60, w: 20, h: 120}); });
    await wait(260); b = await me(q); if (b.lock !== 2) bad('play: aims at ' + b.lock + ' although only 2 stands in the open');
    await get(() => { __e.state.walls.length = 0; });
    // Pause, the panel that sets the buttons; saved and in force at once.
    await f.tap(1, await at('#menu')); await page.waitForSelector('#pad-set'); await wait(200); await page.screenshot({path: path.join(OUT, 'pause.png')});
    const fits = await get(() => { const m = document.querySelector('#modal'); return m.scrollHeight - m.clientHeight; }); if (fits > 2) bad('play: the pause panel is ' + fits + ' px too tall for the phone');
    await q.click('#pad-set'); await page.waitForSelector('[data-pad="size"]'); await wait(200); await page.screenshot({path: path.join(OUT, 'set.png')});
    const press = (key, n) => q.click('[data-pad="' + key + '"][data-k="' + n + '"]');
    await press('size', 2); if (!((await at('#fire')).w > fire.w * 1.1)) bad('play: Lớn does not make the buttons bigger');
    await press('left', 1); if ((await at('#fire')).x > 300 || (await at('#stick')).x < 500) bad('play: Trái does not change sides');
    await press('auto', 1); await press('float', 1); const kept = await get(() => localStorage.getItem('rush-nut'));
    if (JSON.stringify(JSON.parse(kept)) !== JSON.stringify({size: 1.16, left: true, auto: false, buzz: true, float: false})) bad('play: kept ' + kept);
    await q.click('#pad-done'); await page.waitForSelector('#resume'); await q.click('#resume'); await wait(150);
    const st = await at('#stick'); await f.down(1, st.x - 60, st.y - 10); await wait(40); const st2 = await at('#stick'); if (Math.hypot(st.x - st2.x, st.y - st2.y) > 3) bad('play: Cố định still moves the stick'); await f.up(1);
    b = await me(q); if (b.lock !== -1) bad('play: still aims by itself although turned off');
    await page.screenshot({path: path.join(OUT, 'left-big.png')});
    await page.close();
  };

  // ---- Every hero: the button shows what he attacks with, holding and letting go does it
  const heroes = async () => {
    const q = await open('heroes', 667, 375), {f, at, get} = q;
    await yard(q, 'hunter'); const fire = await at('#fire');
    for (const id of ['hunter', 'green', 'engineer', 'blade', 'puppeteer', 'knight', 'chakram', 'red']) {
      await get(id => document.querySelector('[data-swap="' + id + '"]').click(), 0).catch(() => {}); await q.page.evaluate(id => document.querySelector('[data-swap="' + id + '"]').click(), id); await wait(250);
      const icon = await get(() => [document.querySelector('#fire canvas').dataset.icon, document.querySelector('#skill-btn canvas').dataset.icon, HudArt.ATTACK[__e.state.players[0].tankId], Engine.SKILLS[__e.state.players[0].tankId], __e.state.players[0].tankId].join());
      const [i1, i2, w1, w2, now] = icon.split(','); if (now !== id || i1 !== w1 || i2 !== w2) bad('heroes: ' + id + ' shows ' + icon);
      const n = await get(() => window.__fired || 0); await f.down(1, fire.x, fire.y); await wait(260); const c = await me(q); await f.up(1); await wait(120);
      if (c.fired <= n) bad('heroes: ' + id + ' does not attack'); if (!near(c.c.a ?? 9, await get(() => { const s = __e.state, p = s.players[0], d = s.players[__a.lockOn]; return d ? Math.atan2(d.y - p.y, d.x - p.x) : 9; }), .4)) bad('heroes: ' + id + ' does not face whom he is on');
    }
    // Lao Thủ in the air: over the nearest by himself, the stick takes the mark over.
    await get(() => document.querySelector('[data-swap="hunter"]').click()); await wait(300); await f.tap(2, await at('#skill-btn')); await wait(900);
    let c = await get(() => { const p = __e.state.players[0], d = __e.state.players[__a.lockOn]; return [p.air, __c.reach, d ? Math.hypot(d.x - p.x, d.y - p.y) : -1]; });
    if (!['up', 'hover'].includes(c[0]) || !(Math.abs(c[1] - Math.min(256, c[2])) < 30)) bad('heroes: the dive mark is not over the nearest: ' + c);
    await f.tap(2, await at('#skill-btn')); await wait(400);
    await q.page.close();
  };

  // ---- The inn: the big button is a hand beside something to use
  const inn = async () => {
    const q = await open('inn', 844, 390), {f, at, get, page} = q;
    await q.click('#inn'); await page.waitForFunction(() => window.__e && window.__a); await wait(300);
    if (await get(() => ['#fire', '#stick-zone', '#skill-btn', '#hud-me'].some(s => document.querySelector(s)?.getClientRects().length))) bad('inn: buttons for nobody while the hero is still to be chosen');
    await q.click('[data-go="sau"]'); await q.click('[data-go="chon"]'); await wait(500);
    if (await get(() => document.querySelector('#fire').classList.contains('use'))) bad('inn: a hand with nothing to use');
    await get(() => { const s = __e.state, spot = Camp.spots(Journey.fresh(), s.players[0].tankId).find(v => v.id === 'cua'); s.players[0].x = spot.x; s.players[0].y = spot.y + 26; }); await wait(300);
    if (!await get(() => document.querySelector('#fire').classList.contains('use') && document.querySelector('#fire canvas').dataset.icon === 'hand')) bad('inn: no hand at the door');
    await page.screenshot({path: path.join(OUT, 'hand.png')});
    await f.tap(1, await at('#fire')); await page.waitForSelector('#call-friends'); await wait(400);
    if (!await get(() => document.querySelector('#modal').open)) bad('inn: the gate shuts again by the same touch');
    await page.close();
  };

  // ---- No two things on top of each other, nothing outside, nothing too small for a thumb
  const SIZES = [[844, 390], [667, 375], [932, 430], [740, 360], [390, 844], [360, 640], [1024, 768], [768, 1024]];
  const fit = async ([w, h], nut) => {
    const tag = w + 'x' + h + (nut ? ' ' + JSON.stringify(nut) : ''), q = await open(tag, w, h, nut), {get, page} = q;
    for (const kind of ['explore', 'quick', 'royale', 'team', 'yard']) {
      if (kind === 'yard') await yard(q, 'red');
      else {
        if (kind === 'explore') await guild.go(page);
        else { await q.click('#offline'); await page.waitForSelector('.mode-card'); await q.click('.mode-card[data-mode="' + kind + '"]'); }
        await page.waitForFunction(() => window.__e && document.querySelector('#battle.pad'));
        await get(() => { const e = __e; for (let k = 0; k < 230; k++) e.step(1 / 60, [{}]); });
      }
      await wait(260);
      const found = await get(() => {
        // The longest names there are, whoever came along this time.
        document.querySelectorAll('#scores .mate b').forEach((b, k) => { b.textContent = ['Nam Súng Lục', 'Chiến Binh Vòng Đao', 'Nữ Tiểu Liên'][k] || b.textContent; });
        const out = [], box = (name, s) => [...document.querySelectorAll(s)].filter(e => { const c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && e.getClientRects().length && !e.closest('[hidden]'); }).map(e => { const r = e.getBoundingClientRect(); return {name, l: r.left, t: r.top, r: r.right, b: r.bottom, round: /fire|skill|ammo|stick/.test(name)}; });
        const all = [...box('fire', '#fire'), ...box('skill', '#skill-btn'), ...box('ammo', '#ammo-hud'), ...box('stick', '#stick'), ...box('menu', '#menu'), ...box('card', '#scores>*'), ...box('clock', '#clock'), ...box('map', '#map-btn'), ...box('tools', '#test-bar')];
        const apart = (p, q) => {
          if (p.round && q.round) return Math.hypot((p.l + p.r - q.l - q.r) / 2, (p.t + p.b - q.t - q.b) / 2) - (p.r - p.l + q.r - q.l) / 2;
          return Math.max(p.l - q.r, q.l - p.r, p.t - q.b, q.t - p.b);
        };
        for (let i = 0; i < all.length; i++) {
          const p = all[i];
          if (p.l < -1 || p.t < -1 || p.r > innerWidth + 1 || p.b > innerHeight + 1) out.push(p.name + ' sticks out ' + [p.l, p.t, p.r, p.b].map(Math.round));
          if (['fire', 'skill', 'ammo', 'menu'].includes(p.name) && Math.min(p.r - p.l, p.b - p.t) < 41.5) out.push(p.name + ' is only ' + Math.round(p.r - p.l) + 'x' + Math.round(p.b - p.t));
          for (let k = i + 1; k < all.length; k++) if (apart(p, all[k]) < -1) out.push(p.name + ' lies on ' + all[k].name + ' by ' + Math.round(-apart(p, all[k])));
        }
        return out;
      });
      for (const m of found) bad(tag + ' ' + kind + ': ' + m);
      if (found.length) await page.screenshot({path: path.join(OUT, 'overlap-' + tag.replace(/\W+/g, '-') + '-' + kind + '.png')});
      await q.click('#menu'); await page.waitForSelector('#leave'); await q.click('#leave'); await page.waitForFunction(() => { delete window.__e; delete window.__a; clearInterval(window.__pin); return !document.querySelector('#home').hidden; });
      if (await get(() => document.querySelector('#modal').open)) await q.click('#back');
    }
    await page.close();
  };
  // Three pages at a time: more would starve each other and the waits above would be too short.
  const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
  const jobs = only ? [{play, heroes, inn}[only]] : [play, heroes, inn, ...SIZES.map(s => () => fit(s)), () => fit([844, 390], {size: 1.16}), () => fit([667, 375], {size: 1.16, left: true}), () => fit([667, 375], {size: .86}), () => fit([390, 844], {size: 1.16, left: true})];
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { bad((j.name || 'size') + ': ' + e.message.split('\n')[0]); } } }));
  await browser.close();
  for (const e of [...new Set(errors)].slice(0, 40)) console.log('FAIL', e);
  console.log(errors.length ? errors.length + ' problems' : only ? 'controls: ' + only + ' is right' : 'controls: both thumbs, every hero, the inn and ' + (SIZES.length + 4) + ' screens are right', '·', OUT);
  process.exit(errors.length ? 1 : 0);
})();
