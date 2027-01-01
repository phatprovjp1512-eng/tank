// Into the dark story of the brother and the sister (quests.js: NIGHT) the way a player gets there: the hall, the desk, its card, the sheet
// (take it), then the gate, and through. The short cuts of the menu stand in for the walk.
// What is kept (rush-san) must already let the card be seen: a guild.saga.mo, or three jobs done.
module.exports = async p => {
  await p.click('#inn'); await p.waitForSelector('#pick [data-go=chon], #pick [data-hero]', {state: 'attached'}).catch(() => {}); await p.waitForTimeout(500);
  for (let k = 0; k < 9 && !(await p.$('#pick [data-go=chon]')); k++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150); }
  await p.evaluate(() => document.querySelector('#pick [data-go=chon]')?.click()); await p.waitForTimeout(900);
  const spot = async id => { await p.evaluate(() => document.getElementById('menu').click()); await p.waitForSelector(`[data-spot="${id}"]`, {state: 'attached'}); await p.evaluate(i => document.querySelector(`[data-spot="${i}"]`).click(), id); };
  const press = async q => { await p.waitForSelector(q, {state: 'attached'}); await p.evaluate(s => document.querySelector(s).click(), q); };
  await spot('bang'); await press('[data-job="mo"]'); await press('#take-job'); await p.waitForTimeout(400);
  if (!(await p.$('#open-go'))) await spot('cua');   // held already: the sheet itself leads to the gate
  await press('#open-go');
};
