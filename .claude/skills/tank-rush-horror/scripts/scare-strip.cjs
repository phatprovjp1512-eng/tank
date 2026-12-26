#!/usr/bin/env node
// What jumps, frame by frame, as the game shows it: every row of saga.js SCARES, with its times and sounds, on one sheet; and what the
// blow sounds like (peak, how rough it is). Nothing is played: the clock is turned by hand, so it takes seconds.
//   NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-horror/scripts/scare-strip.cjs <folder> [lomat nhai nhaigan kinh] [--phone] [--calm]
const path = require('path'), fs = require('fs'), {chromium} = require('playwright');
const args = process.argv.slice(2), out = path.resolve(args.find(a => !a.startsWith('--')) || 'khung'), names = args.filter(a => !a.startsWith('--')).slice(1), phone = args.includes('--phone'), calm = args.includes('--calm');
(async () => {
  fs.mkdirSync(out, {recursive: true});
  const b = await chromium.launch(), page = await b.newPage({viewport: phone ? {width: 844, height: 390} : {width: 1280, height: 720}, reducedMotion: calm ? 'reduce' : 'no-preference'});
  page.on('pageerror', e => { console.error('BAD', e.message); process.exitCode = 1; });
  await page.goto('file://' + path.resolve(__dirname, '../../../../releases/Tank-Rush.html')); await page.waitForFunction(() => SpriteSheets.ready('truyen-giat.png') && SpriteSheets.ready('truyen-anh.png'), null, {timeout: 60000});
  for (const name of names.length ? names : await page.evaluate(() => Object.keys(Saga.SCARES))) {
    const {png, log} = await page.evaluate(name => {
      const box = document.getElementById('battle'), el = document.getElementById('scare'); for (let q = el; q && q !== document.body; q = q.parentElement) { q.hidden = false; if (getComputedStyle(q).display === 'none') q.style.display = 'block'; } box.style.cssText += ';position:fixed;inset:0;display:block';
      const rows = Saga.SCARES[name], shots = [], log = []; let t = 0, k = 0, at = 0; const v = {scare: name}, mark = rows.map(([, s]) => { const m = at + Math.min(s * .6, s - .012); at += s; return m; });
      TaleUI.peep(null, 0, () => {}); while (t < at && k < mark.length) { t += 1 / 60; TaleUI.peep(v, 1 / 60, n => log.push(n + ' @' + t.toFixed(2))); while (k < mark.length && t >= mark[k]) { const c = document.createElement('canvas'); c.width = el.width; c.height = el.height; c.getContext('2d').drawImage(el, 0, 0); shots.push(c); k++; } }
      const W = el.width, H = el.height, n = 4, z = 1.5, sheet = document.createElement('canvas'); sheet.width = n * (W * z + 6); sheet.height = Math.ceil(shots.length / n) * (H * z + 22); const c = sheet.getContext('2d'); c.imageSmoothingEnabled = false; c.fillStyle = '#4a4a52'; c.fillRect(0, 0, sheet.width, sheet.height); c.fillStyle = '#fff'; c.font = '13px sans-serif';
      shots.forEach((q, i) => { const x = i % n * (W * z + 6), y = Math.floor(i / n) * (H * z + 22); c.drawImage(q, x, y, W * z, H * z); c.fillText((rows[i][0] || 'tối') + '  ' + rows[i][1] + 's  ' + (rows[i][2] || '') + '  ' + (rows[i][3] || ''), x + 4, y + H * z + 15); });
      return {png: sheet.toDataURL('image/png'), log};
    }, name);
    fs.writeFileSync(path.join(out, name + (phone ? '-dt' : '') + (calm ? '-em' : '') + '.png'), Buffer.from(png.split(',')[1], 'base64')); console.log(name, log.join('  '));
  }
  // The scream by itself: loud enough, never torn by the machine, and rough (its loudness must break 40 to 90 times a second).
  const app = fs.readFileSync(path.resolve(__dirname, '../../../../dist/app.js'), 'utf8'), kit = app.slice(app.indexOf('function tone('), app.indexOf('function sound(type){')), blow = app.slice(app.indexOf("case 'giatminh':") + 16).split('\n').slice(0, 2).join('\n');
  const s = await page.evaluate(async ([kit, blow]) => {
    const rate = 44100, off = new OfflineAudioContext(2, rate * 2, rate), desk = off.createGain(); Object.defineProperty(off, 'state', {value: 'running'}); desk.connect(off.destination);
    new Function('audio', 'desk', 'let past = null, audible = true;' + kit + ';switch (1) { case 1: ' + blow + ' }')(off, desk); const got = await off.startRendering(), d = got.getChannelData(0), other = got.getChannelData(1);
    let peak = 0; for (const v of other) peak = Math.max(peak, Math.abs(v)); for (const v of d) peak = Math.max(peak, Math.abs(v)); const env = []; for (let i = 0; i + 110 < rate * .7; i += 110) { let e = 0; for (let k = 0; k < 110; k++) e += d[i + k] ** 2; env.push(Math.sqrt(e / 110)); }
    const mean = env.reduce((a, b) => a + b) / env.length, hz = rate / 110; let best = [0, 0], all = 0; for (let f = 4; f < 190; f++) { let a = 0, c = 0; env.forEach((e, i) => { a += (e - mean) * Math.cos(6.2832 * f * i / hz); c += (e - mean) * Math.sin(6.2832 * f * i / hz); }); const m = Math.hypot(a, c) / env.length / mean * 2; if (f >= 30) all += m * m; if (f >= 30 && m > best[1]) best = [f, m]; }
    return {peak, mean, best, rough: Math.sqrt(all)};
  }, [kit, blow]);
  console.log('tiếng thét: đỉnh ' + s.peak.toFixed(2) + ', trung bình ' + s.mean.toFixed(2) + ', gãy mạnh nhất ở ' + s.best[0] + ' lần/giây, độ thô ' + s.rough.toFixed(2)); await b.close();
})();
