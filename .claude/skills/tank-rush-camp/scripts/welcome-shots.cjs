#!/usr/bin/env node
// The first time in the hall, straight out of the opening (school.js: S.don): reads it through like a player and takes a picture of every
// line, and of what is done between them. Bundle first. Leaves 1 when something does not work.
//   NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-camp/scripts/welcome-shots.cjs <folder> [red|green] [--phone]
const path = require('path'), fs = require('fs'), {chromium, devices} = require('playwright');
const args = process.argv.slice(2), out = args.find(a => !a.startsWith('--') && a !== 'red' && a !== 'green') || '/tmp/don', vai = args.includes('green') ? 'green' : 'red', phone = args.includes('--phone');
fs.mkdirSync(out, {recursive: true});
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext(phone ? devices['iPhone 13 landscape'] : {viewport: {width: 1280, height: 760}})).newPage(), errors = []; p.setDefaultTimeout(15000);
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await p.addInitScript(vai => { if (!localStorage.getItem('rush-san')) localStorage.setItem('rush-san', JSON.stringify({guild: {mo: 'xong', don: 'cho', vai, ways: {nhapmon: 'muoi'}}})); }, vai);
  await p.goto('file://' + path.resolve(__dirname, '../../../../releases/Tank-Rush.html')); await p.waitForTimeout(400);
  await p.evaluate(() => { const step = Engine.prototype.step, draw = Arena.prototype.draw; Engine.prototype.step = function (...a) { window.__e = this; return step.apply(this, a); }; Arena.prototype.draw = function (...a) { window.__a = this; return draw.apply(this, a); }; });
  let k = 0; const shot = n => p.screenshot({path: path.join(out, String(++k).padStart(2, '0') + '-' + n + '.png')}), tap = q => phone ? p.tap(q) : p.click(q), see = () => p.evaluate(() => { const v = __e.state.tale, l = v?.line, box = id => { const e = document.getElementById(id); return !!e && !e.hidden && e.offsetWidth > 0; }; return {over: !v, line: l && {n: l.n, who: l.who, text: l.text}, goal: v?.goal, bare: v?.bare, q: box('skill-btn'), spot: __a.inn.spot?.act || '', x: __e.state.players[0].x, y: __e.state.players[0].y}; });
  await tap('#inn'); await p.waitForFunction(() => window.__e?.tale); let last = 0, todo = 0, laid = 0, doing = '', quiet = Date.now(); const said = [];
  for (let i = 0; i < 400; i++) {
    const s = await see(); if (s.over) break;
    if (s.line && s.line.n !== last) { last = s.line.n; said.push(s.line.who + ': ' + s.line.text); await p.waitForTimeout(Math.min(1500, 240 + s.line.text.length * 13)); await shot(s.line.who); if (s.bare) laid++; for (let j = 0; j < 12 && (await see()).line?.n === last; j++) { if (phone) await p.tap('#tale').catch(() => {}); else await p.keyboard.press('KeyE'); await p.waitForTimeout(140); } }
    else if (s.goal && !s.line) {   // something to do by oneself: the guns on the table, the stool
      if (s.goal !== doing) { doing = s.goal; todo++; await shot('goal'); }
      if (s.spot) { if (phone) await p.tap('#fire'); else await p.keyboard.press('KeyE'); await p.waitForTimeout(500); await shot('hand'); }
      else await p.evaluate(() => { const o = __e.state.players[0]; if (!o.hop) { o.x = 78; o.y = 400; } });
    } else if (Date.now() - quiet > 900) { quiet = Date.now(); await shot('beat'); }
    if (s.line) quiet = Date.now();
    await p.waitForTimeout(110);
  }
  await p.waitForTimeout(500); await shot('inn'); const end = await see(), kept = await p.evaluate(() => JSON.parse(localStorage.getItem('rush-san')).guild.don);
  if (!end.over) errors.push('it never ends'); if (!laid) errors.push('the guns never lie on the table'); if (vai === 'red' && todo !== 2) errors.push('two things to do by oneself, not ' + todo); if (await p.evaluate(() => JSON.parse(localStorage.getItem('rush-san')).guild.nhat) !== 'go') errors.push('nobody has knocked'); if (!end.q) errors.push('no skill button at the end'); if (kept) errors.push('it would begin again');
  console.log(said.join('\n')); console.log(errors.length ? 'BAD ' + errors.join(' | ') : 'welcome: ok, ' + said.length + ' lines · ' + out); await b.close(); process.exit(errors.length ? 1 : 0);
})();
