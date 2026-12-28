// Into the dark story of the brother and the sister (quests.js: NIGHT) the way a player gets there: the hall, the desk, its card, go.
// What is kept (rush-san) must already let the card be seen: a guild.saga.mo, or three jobs done.
module.exports = async p => {
  await p.click('#inn'); await p.waitForSelector('#pick [data-go=chon], #pick [data-hero]', {state: 'attached'}).catch(() => {}); await p.waitForTimeout(500);
  for (let k = 0; k < 9 && !(await p.$('#pick [data-go=chon]')); k++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150); }
  await p.evaluate(() => document.querySelector('#pick [data-go=chon]')?.click()); await p.waitForTimeout(900);
  await p.evaluate(() => document.getElementById('menu').click()); await p.waitForSelector('[data-spot="bang"]', {state: 'attached'}); await p.evaluate(() => document.querySelector('[data-spot="bang"]').click());
  await p.waitForSelector('[data-job="mo"]', {state: 'attached'}); await p.evaluate(() => document.querySelector('[data-job="mo"]').click());
  await p.waitForSelector('#open-go', {state: 'attached'}); await p.evaluate(() => document.getElementById('open-go').click());
};
