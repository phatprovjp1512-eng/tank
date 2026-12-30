// Pictures of the inn, straight from dist/ (no build needed), one PNG a scene.
//   node .claude/skills/tank-rush-camp/scripts/camp-shots.cjs <out dir> <scene ...> [--new] [--full] [--size=960x576]
// Scenes: start, or the id of a spot (cua bang viec chu bep tho thu rua dau trong ca lan khach be ban):
// the hero stands there; `chu+talk` also has the words said. all: the whole hall in one picture.
// ban:<hero> (ban:blade): next to that hero. o:<x>:<y>: anywhere, so that everybody goes on working.
// --new: a first visit (nobody rescued, nothing bought). --full: everybody home, everything bought.
// --as=knight: walk about as that hero (the one who is out leaves an empty corner). --at=3.2: seconds to wait first. --pad: a phone.
const path = require('node:path'), fs = require('node:fs');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '../../../..'), args = process.argv.slice(2);
const flag = f => args.includes('--' + f), arg = (f, d) => (args.find(a => a.startsWith('--' + f + '=')) || '=' + d).split('=')[1], [out, ...scenes] = args.filter(a => !a.startsWith('--')), [W, H] = (args.find(a => a.startsWith('--size=')) || '=960x576').split('=')[1].split('x').map(Number);
if (!out || !scenes.length) { console.error('usage: node camp-shots.cjs <out dir> <scene ...>'); process.exit(2); }
fs.mkdirSync(out, {recursive: true});
const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8'), files = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !/app|peerjs|network/.test(f));
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({viewport: {width: W, height: H}}), errors = [];
  page.on('pageerror', e => errors.push((e.stack || e.message).slice(0, 500)));
  await page.setContent('<style>body{margin:0;background:#000}canvas{display:block;width:100%}</style><canvas width="960" height="576"></canvas>');
  for (const f of files) await page.addScriptTag({path: path.join(root, 'dist', f)});
  await page.waitForFunction(() => { const c = SpriteSheets.manifest.characters; return Object.values(c).every(v => Object.values(v).every(q => !q?.file || SpriteSheets.ready(q.file))); });
  for (const name of scenes) {
    const url = await page.evaluate(async ([name, mode, as, wait, pad]) => {
      const [where, talk] = name.split('+'), [id, a1, a2] = where.split(':'), j = Journey.fresh(), J = Journey;
      if (mode !== 'new') { Object.assign(j, {runs: 5, dong: 64, wins: 1, tier: 2, lvl: 1, folk: ['bep', 'tho'], pets: [], decor: ['den']}); j.met = {vua: {seen: 3, won: 2, bits: 11, secs: 90}, lo: {seen: 1, won: 1, bits: 1, secs: 140}, cua: {seen: 2, won: 1, bits: 5, secs: 120}, nghe: {seen: 1, won: 0, bits: 0, secs: 0}}; }
      if (mode === 'full') { Object.assign(j, {folk: [...J.FOLK_IDS], pets: Object.keys(J.PETS), pet: 'vit', decor: Object.keys(J.DECOR)}); for (const k of J.BOSSES) j.met[k] = {seen: 4, won: 3, bits: 31, secs: 80}; }
      J.deal(j); j.goals[0].n = Math.min(12, J.GOALS[j.goals[0].k].need / 2); J.heroName = k => k; Camp.decor = j.decor;
      const e = new Engine([{name: 'Bạn', tankId: as, color: 1, team: 'hero'}, ...[1, 2, 3].map(k => ({name: 'Bù Nhìn', bot: true, tankId: 'green', color: 0, team: 'dummy'}))], 99, 0, {mode: 'camp', cols: Camp.COLS, rows: Camp.ROWS, zone: false, learn: false}), s = e.state;
      const canvas = document.querySelector('canvas'), a = new Arena(canvas, () => {});
      const list = Camp.spots(j, as), at = id === 'start' || id === 'all' ? null : id === 'o' ? {x: +a1, y: +a2} : list.find(q => q.id === id && (!a1 || q.hero === a1));
      a.inn = {j, hero: as, fresh: mode === 'full' ? ['lo'] : []};
      if (at) { s.players[0].x = at.x + (id === 'ban' ? 30 : 0); s.players[0].y = at.y + 10; }
      if (id === 'all') { a.campZoom = () => 960 / Camp.W; canvas.height = 576; }
      if (pad) a.view({w: 1094, h: 506, ui: 1.23, pad: true, free: {l: 200, r: 190, t: 0}});
      for (let k = 0; k < 260 + wait * 60; k++) {
        e.step(1 / 60, []); const p = s.players[0];
        a.inn.spot = id === 'all' ? null : Camp.near(Camp.spots(j, as), p.x, p.y);
        if (talk && k > 200) a.inn.talk = {who: id === 'rua' ? 'rua' : id, text: Camp.say(j, id, 0).text};
        a.draw(s, 0, 1 / 60, k / 60);
      }
      return canvas.toDataURL();
    }, [name, flag('new') ? 'new' : flag('full') ? 'full' : '', arg('as', 'red'), +arg('at', 0), flag('pad')]);
    fs.writeFileSync(path.join(out, name.replace(/[+:]/g, '_') + (flag('new') ? '_new' : flag('full') ? '_full' : '') + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  }
  await browser.close();
  if (errors.length) { console.error(errors[0]); process.exit(1); }
})();
