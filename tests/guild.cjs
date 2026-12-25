// The way to a job of the guild through the real page, for tests and tools that only want to be there.
//   await guild.hold(page, 'ham');   before page.goto: this job is already taken at the desk
//   await guild.go(page, {hero: 'blade'});   from the front page: the hall, who you are, the gate, through
'use strict';
// job: an id from dist/quests.js; '': none yet. more: other fields of what the desk remembers.
const text = (job, more = {}) => JSON.stringify({quest: job, hunts: {}, guild: {all: true, read: true, mo: 'bo', ...more}});
exports.text = text;
exports.hold = (page, job, more) => page.addInitScript(t => { if (!localStorage.getItem('rush-san')) localStorage.setItem('rush-san', t); }, text(job, more));
// Buttons of a panel by their id, the way a click finds them, wherever they are on the screen.
const press = (page, s) => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw new Error('no ' + s); b.click(); }, s);
// Out of the hall as this hero ('': whoever comes first).
exports.choose = async (page, hero = '') => {
  await page.waitForSelector('#pick:not([hidden]) [data-go="sau"]', {state: 'attached'});
  for (let k = 0; k < 9; k++) {
    await press(page, '#pick [data-go="sau"]'); await page.waitForSelector('#pick.one', {state: 'attached'});
    if (!hero || await page.evaluate(id => document.querySelector('#pick h3').textContent === Journey.heroName(id), hero)) break;
  }
  await press(page, '#pick [data-go="chon"]'); await page.waitForFunction(() => document.getElementById('pick').hidden);
};
// To the gate from anywhere in the hall, and through it with as many hunters as the job asks for.
exports.gate = async page => { await press(page, '#menu'); await page.waitForSelector('[data-spot="cua"]', {state: 'attached'}); await press(page, '[data-spot="cua"]'); await page.waitForSelector('#call-friends', {state: 'attached'}); };
exports.through = async page => {
  if (await page.$('#call-mates')) { await press(page, '#call-mates'); await page.waitForSelector('#go-trip', {state: 'attached'}); }
  await page.evaluate(() => { const step = Engine.prototype.step; window.__gone = false; Engine.prototype.step = function (...a) { if (this.gameMode !== 'camp') { window.__gone = true; Engine.prototype.step = step; } return step.apply(this, a); }; });
  await press(page, '#go-trip'); await page.waitForFunction(() => window.__gone, null, {timeout: 9000});
};
// Reads on until nobody has anything more to say.
exports.listen = async page => { for (let k = 0; k < 40; k++) { if (!await page.evaluate(() => !document.getElementById('tale').hidden)) { await page.waitForTimeout(350); if (!await page.evaluate(() => !document.getElementById('tale').hidden)) return; } await page.keyboard.press('KeyE'); await page.waitForTimeout(160); } };
exports.go = async (page, {hero = ''} = {}) => { await press(page, '#inn'); await exports.choose(page, hero); await exports.gate(page); await exports.through(page); };
