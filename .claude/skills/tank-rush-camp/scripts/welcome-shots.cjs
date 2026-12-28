#!/usr/bin/env node
// The first time in the hall, straight out of the opening (arrive.js: S.don): reads it through like a player and takes a picture of every
// line, of the walk to the desk, of the first roll. Bundle first. Leaves 1 when something does not work.
//   NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-camp/scripts/welcome-shots.cjs <folder> [red|green] [--phone]
const path = require('path'), fs = require('fs'), {chromium, devices} = require('playwright');
const args = process.argv.slice(2), out = args.find(a => !a.startsWith('--') && a !== 'red' && a !== 'green') || '/tmp/don', vai = args.includes('green') ? 'green' : 'red', phone = args.includes('--phone');
fs.mkdirSync(out, {recursive: true});
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext(phone ? devices['iPhone 13 landscape'] : {viewport: {width: 1280, height: 760}})).newPage(), errors = []; p.setDefaultTimeout(15000);
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await p.addInitScript(vai => { if (!localStorage.getItem('rush-san')) localStorage.setItem('rush-san', JSON.stringify({guild: {mo: 'xong', don: 'cho', vai}})); }, vai);
  await p.goto('file://' + path.resolve(__dirname, '../../../../releases/Tank-Rush.html')); await p.waitForTimeout(400);
  await p.evaluate(() => { const step = Engine.prototype.step, draw = Arena.prototype.draw; Engine.prototype.step = function (...a) { window.__e = this; return step.apply(this, a); }; Arena.prototype.draw = function (...a) { window.__a = this; return draw.apply(this, a); }; });
  let k = 0; const shot = n => p.screenshot({path: path.join(out, String(++k).padStart(2, '0') + '-' + n + '.png')}), tap = q => phone ? p.tap(q) : p.click(q), see = () => p.evaluate(() => { const v = __e.state.tale, l = v?.line, box = id => { const e = document.getElementById(id); return !!e && !e.hidden && e.offsetWidth > 0; }; return {over: !v, line: l && {n: l.n, who: l.who, text: l.text}, goal: v?.goal, bare: v?.bare, raw: !!v?.chua, q: box('skill-btn'), spot: __a.inn.spot?.act || '', x: __e.state.players[0].x, y: __e.state.players[0].y}; });
  await tap('#inn'); await p.waitForFunction(() => window.__e?.tale); let last = 0, desk = 0, roll = 0, q0 = null, q1 = null; const said = [];
  for (let i = 0; i < 400; i++) {
    const s = await see(); if (s.over) break;
    if (s.line && s.line.n !== last) { last = s.line.n; said.push(s.line.who + ': ' + s.line.text); await p.waitForTimeout(Math.min(1500, 240 + s.line.text.length * 13)); await shot(s.line.who); if (s.raw) q0 = s.q; else q1 = s.q; for (let j = 0; j < 12 && (await see()).line?.n === last; j++) { if (phone) await p.tap('#tale').catch(() => {}); else await p.keyboard.press('KeyE'); await p.waitForTimeout(140); } if (s.line.who === 'man' && desk) for (let j = 0; j < 7; j++) { await shot('roll'); await p.waitForTimeout(90); } }
    else if (s.goal?.includes('bàn') && !s.line) {
      if (!desk++) await shot('goal');
      if (s.spot) { await shot('desk'); if (phone) await p.tap('#fire'); else await p.keyboard.press('KeyE'); await p.waitForTimeout(500); await shot('hand'); }
      else if (phone) await p.evaluate(() => { const o = __e.state.players[0]; o.x = Camp.FOLK.man[0]; o.y = 306; });
      else { await p.keyboard.down(s.y < 292 ? 'KeyS' : 'KeyA'); await p.waitForTimeout(120); await p.keyboard.up('KeyS'); await p.keyboard.up('KeyA'); }
    }
    else if (s.goal?.includes('Lăn') && !roll) { roll = 1; await shot('try'); if (phone) await p.tap('#skill-btn'); else { await p.keyboard.down('KeyD'); await p.keyboard.press('KeyQ'); await p.waitForTimeout(160); await shot('rolling'); await p.keyboard.up('KeyD'); } }
    await p.waitForTimeout(110);
  }
  await p.waitForTimeout(500); await shot('inn'); const end = await see(), kept = await p.evaluate(() => JSON.parse(localStorage.getItem('rush-san')).guild.don);
  if (!end.over) errors.push('it never ends'); if (q0 !== false || q1 !== true) errors.push('the skill button: before ' + q0 + ', after ' + q1); if (kept) errors.push('it would begin again'); if (!roll) errors.push('nobody asks for a roll');
  console.log(said.join('\n')); console.log(errors.length ? 'BAD ' + errors.join(' | ') : 'welcome: ok, ' + said.length + ' lines · ' + out); await b.close(); process.exit(errors.length ? 1 : 0);
})();
