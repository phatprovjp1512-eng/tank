// Strips of a hero's Q and basic attack, frame by frame, straight from dist/ (no build needed).
//   node .claude/skills/tank-rush-visual-depth/scripts/skill-shots.cjs <out dir> [hero ...] [--fire] [--from=0] [--every=.08] [--n=8] [--zoom=2]
// One row a hero: the hero in the middle left, a straw man 150 px to the right, one picture every
// `every` seconds after the key goes down. --fire: the basic attack held down instead of Q.
// All rows end up in sheet.png of the out dir.
'use strict';
const path = require('node:path'), fs = require('node:fs'), {chromium} = require('playwright');
const root = path.resolve(__dirname, '../../../..'), args = process.argv.slice(2), flag = f => args.includes('--' + f), value = (f, d) => Number((args.find(a => a.startsWith('--' + f + '=')) || '=' + d).split('=')[1]);
const [out, ...pick] = args.filter(a => !a.startsWith('--')), heroes = pick.length ? pick : ['red', 'green', 'hunter', 'engineer', 'blade', 'puppeteer', 'knight', 'chakram'];
if (!out) { console.error('usage: node skill-shots.cjs <out dir> [hero ...]'); process.exit(2); }
fs.mkdirSync(out, {recursive: true});
const files = [...fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !/app|peerjs|network/.test(f));
(async () => {
  const browser = await chromium.launch(), failed = [], rows = {}, n = value('n', 8);
  await Promise.all(heroes.map(async hero => {
    const page = await browser.newPage({viewport: {width: 960, height: 576}});
    page.on('pageerror', e => failed.push(hero + ': ' + (e.stack || e.message).slice(0, 300)));
    await page.setContent('<style>body{margin:0}</style><canvas width="960" height="576"></canvas>');
    await page.evaluate(() => { let t = 77; Math.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; });
    for (const f of files) await page.addScriptTag({path: path.join(root, 'dist', f)});
    await page.waitForFunction(() => Object.values(SpriteSheets.manifest.characters).every(c => Object.values(c).every(v => !v?.file || SpriteSheets.ready(v.file))));
    rows[hero] = await page.evaluate(([hero, fire, from, every, n]) => {
      const e = new Engine([{name: 'Bạn', bot: false, tankId: hero, color: 0}, {name: 'Bù Nhìn', bot: true, tankId: 'green', color: 1}], 5, 0, {mode: 'test', learn: false, cols: 21, rows: 11, zone: false, roundTime: 0}), s = e.state, a = new Arena(document.querySelector('canvas'), () => {});
      while (s.phase !== 'play') e.step(1 / 60);
      s.walls = s.walls.filter(w => w.w > 640 || w.h > 640 || w.x < 40 || w.y < 40 || w.x > 1240 || w.y > 620); s.items = [];
      const [p, q] = s.players, x = 640, y = 352; let t = 0;
      const step = input => { p.a = 0; if (!p.air && !p.dash && t < .05) { p.x = x; p.y = y; } q.x = x + 150; q.y = y; q.maxHp = q.hp = 900; q.armor = 0; e.step(1 / 60, [{a: 0, ...input}, {}]); a.draw(s, 0, 1 / 60, t + 5); t += 1 / 60; };
      p.x = x; p.y = y; for (let k = 0; k < 30; k++) step({}); t = 0;
      const frames = [], el = document.createElement('canvas'), c = el.getContext('2d'); el.width = 440; el.height = 300;
      for (let k = 0; t < from + every * n; k++) {
        step(fire ? {fire: true} : {skill: k < 3, skillA: 0, reach: 150, fire: hero === 'puppeteer' && k > 40 && k % 40 < 3});
        if (t >= from + every * frames.length && frames.length < n) { c.fillStyle = '#000'; c.fillRect(0, 0, 440, 300); c.drawImage(document.querySelector('canvas'), 480 - 130, 288 - 160, 440, 300, 0, 0, 440, 300); frames.push(el.toDataURL()); }
      }
      return frames;
    }, [hero, flag('fire'), value('from', 0), value('every', .08), n]);
    await page.close();
  }));
  const page = await browser.newPage({viewport: {width: 1900, height: 200}});
  await page.setContent('<style>body{margin:0;background:#111;color:#fff;font:700 13px sans-serif}div{display:grid;grid-template-columns:repeat(' + n + ',1fr);gap:3px;margin-bottom:5px}img{width:100%;display:block}</style>' + heroes.filter(h => rows[h]).map(h => h + '<div>' + rows[h].map(u => '<img src="' + u + '">').join('') + '</div>').join(''));
  await page.screenshot({path: path.join(out, 'sheet.png'), fullPage: true});
  await browser.close();
  if (failed.length) { console.log([...new Set(failed)].join('\n')); process.exit(1); }
  console.log(heroes.length + ' rows: ' + path.join(out, 'sheet.png'));
})();
