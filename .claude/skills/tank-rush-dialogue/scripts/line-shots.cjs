#!/usr/bin/env node
// Every line the trips have, in the game, as a picture: bots play each job through, and whenever something new is said
// (a line, a question, a call, words over a head, the closing slip) the game stands still for one shot.
//   node bundle.cjs releases/Tank-Rush.html && node .claude/skills/tank-rush-dialogue/scripts/line-shots.cjs <out> [job…] [--phone]
//   job: dao, dao:2 (one part), nhapmon (the opening; nhapmon:0 … nhapmon:3 for one part), mo (the dark story), quan (the hall); none: all of them, four at a time (about six minutes)
// <out>/<job>/NNN.jpg and <out>/<job>.json: [{n, job, part, kind, who, name, text, file, clock}], each text once.
//   --seed=3: the same plays by other roads; --known=<earlier out>: leaves out what that folder has already (to fill in what the bots walked past)
// A job is played several times: other answers, other sizes of party, other things in the bag (WAYS below), until little is new.
'use strict';
const path = require('path'), fs = require('fs'), {chromium} = require('playwright');
const GAME = 'file://' + path.join(__dirname, '../../../../releases/Tank-Rush.html'), args = process.argv.slice(2), phone = args.includes('--phone'), opt = k => (args.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1] || '', more = +opt('seed') || 0, known = opt('known'), [out, ...only] = args.filter(a => !a.startsWith('--'));
for (const f of ['engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests']) require(path.join(__dirname, '../../../../dist', f + '.js'));
const CURIOUS = require(path.join(__dirname, '../../../../tests/to-mo.cjs')).toString();   // looks into everything it passes
const T0 = Date.now(), log = (...a) => console.log(((Date.now() - T0) / 1000 | 0) + 's', ...a);
// How often each job is played, and as whom. ans: which answer is taken; party: how many go; bag, ways: what is known.
const FULL = {pho: 'an', phu: 'tra', kinh: 'that', tau: 'that', vit: 'coc', lang: 'mo'};
const WAYS = id => id === 'dao' ? [
  {part: 0, ans: 0}, {part: 0, ans: 1, party: 6}, {part: 0, ans: 0, bag: {lan: 1}, party: 8, caught: 1}, {part: 0, ans: 1, late: 1},
  {part: 1, bag: {tinh: 1, m_anh: 1, m_so: 1}}, {part: 1, bag: {quen: 3}}, {part: 1, bag: {tinh: 1, lan: 1}, party: 7, stand: 1}, {part: 1, bag: {tinh: 1}, slow: 1},
  {part: 2, ans: 0, bag: {tinh: 1, ban: 4, na: 1}}, {part: 2, ans: 1, bag: {ban: 0}}, {part: 2, ans: 0, bag: {ban: 2, loops: 1, lan: 1}},
  {part: 3, ans: 0, bag: {ban: 4, na: 1, m_hopdong: 1}, ways: FULL}, {part: 3, ans: 1}, {part: 3, ans: 1, party: 6}, {part: 3, ans: 2, bag: {lan: 1, ban: 1}, party: 5}, {part: 3, wrong: 1},
  {part: 4, curious: 1, most: 2400}, {part: 5, curious: 1, most: 1500}, {part: 5, ans: 1, most: 1500}, {part: 6, curious: 1, most: 900}, {part: 6, ans: 1, party: 6}, {part: 7, ans: 0}, {part: 7, ans: 1, party: 6}
] : id === 'nhapmon' ? [0, 1, 2, 3].flatMap(part => [0, 1].map(k => ({part, vai: 'red', ans: k, curious: 1, most: 1200, bag: part > 1 ? {sung: k ? 'xanh' : 'do', dap: 1 + k} : {}})))
: id === 'mo' ? [0, 1, 2].flatMap(part => [
  {part, vai: 'red', ans: 0, curious: 1, most: 1500}, {part, vai: 'green', ans: 1, curious: 1, most: 1500, bag: part ? {giu: 1, x: 'i_kepcavat'} : {}}, {part, vai: 'red', ans: 2, slip: .8, most: 1500}, {part, vai: 'green', ans: 0, slip: .8, seed: 5, most: 1500, bag: part ? {giu: 1} : {}}
]) : [{ans: 0}, {ans: 1}, {ans: 2, party: 5, ways: FULL}, {ans: 0, ways: FULL, seed: 9}, {ans: 1, party: 3, seed: 23}];

(async () => {
  fs.mkdirSync(out, {recursive: true}); const browser = await chromium.launch(), bad = [];
  const view = phone ? {viewport: {width: 844, height: 390}, hasTouch: true, isMobile: true, deviceScaleFactor: 1} : {viewport: {width: 1120, height: 700}, deviceScaleFactor: 1};
  const boot = async (id, w) => {
    const ctx = await browser.newContext(view), p = await ctx.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => bad.push(id + ': ' + e.message));
    await p.addInitScript(([q, ways, saga, seed, vai, hall]) => {
      { const C = CanvasRenderingContext2D.prototype, fill = C.fillText, seen = new Set(); C.fillText = function (q, ...a) { q = String(q); if (/undefined|NaN|\[object/.test(q) && !seen.has(q)) { seen.add(q); setTimeout(() => { throw new Error('words on the picture: ' + q); }); } return fill.call(this, q, ...a); }; }   // a word nobody filled in
      let t = 4242 + seed * 977; Math.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; };
      const d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); localStorage.setItem('rush-san', JSON.stringify({quest: hall ? '' : q, hunts: {}, guild: {day, mo: hall ? 'xong' : 'bo', don: hall ? 'cho' : '', vai, read: true, done: [], shards: [], ways, all: false, saga}}));
    }, [id === 'quan' ? '' : id, id === 'mo' ? {nhapmon: 'muoi', ...w.ways} : w.ways || {}, w.part === undefined ? {} : {[id]: {part: w.part, bag: w.bag || {}}}, (w.seed || 1) + more * 31, w.vai || '', false]);
    await p.goto(GAME); await p.waitForFunction(() => window.Engine && window.Tale && window.TaleUI); await p.evaluate('window.__toMo = ' + CURIOUS); await p.addStyleTag({content: '#tale,#bark,#battle *,.bubble *{animation-duration:.01s!important;animation-delay:0s!important;transition:none!important}'}); await p.waitForTimeout(200);
    await p.evaluate(() => { const step = window.__step = Engine.prototype.step; Engine.prototype.step = function (...a) { window.__e = this; return window.__hold ? undefined : step.apply(this, a); };
      // the ground is painted square by square: a picture waits for all of it
      const draw = Arena.prototype.draw; window.__rough = 0; Arena.prototype.draw = function (...a) { window.__a = this; if (window.__soon) a[2] = .25; const g = this.scenery; if (g?.sketch && !g.watched) { const s = g.sketch; g.watched = true; g.sketch = function (...q) { window.__rough = 3; return s.apply(this, q); }; } return draw.apply(this, a); };
      window.__painted = () => new Promise(ok => { let n = 0; const look = () => { if (window.__rough > 0) window.__rough--; if (++n > 200 || n > 7 && !window.__rough) ok(); else requestAnimationFrame(look); }; requestAnimationFrame(look); }); });
    if (id === 'mo') { await require('../../tank-rush-explore/scripts/night.cjs')(p); await p.waitForTimeout(600); return {ctx, p}; }   // the dark one hangs on the desk
    if (id === 'nhapmon') { await p.click('#story'); await p.waitForTimeout(300); await p.click('#open-go'); await p.waitForTimeout(600); return {ctx, p}; }   // the opening has a door of its own
    await p.click('#inn'); await p.waitForTimeout(500);
    for (let k = 0; k < 9 && !(await p.evaluate(() => /Nam Súng/.test(document.getElementById('pick').textContent) && !!document.querySelector('#pick [data-go=chon]'))); k++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(50); }
    await p.click('#pick [data-go=chon]'); await p.waitForTimeout(900); return {ctx, p};
  };
  const shoot = async (p, id, l, clock, part) => {
    const n = l.shots.length + 1, file = id + '/' + String(n).padStart(3, '0') + '.jpg'; await p.screenshot({path: path.join(out, file), type: 'jpeg', quality: 74}); l.shots.push(file); return file;
  };
  const trip = async (id, w0, l) => { const w = {most: id === 'ham' ? 2700 : 900, ...w0};
    const {ctx, p} = await boot(id, w); try {
      const two = id === 'mo' || id === 'nhapmon'; if (!two) { await p.evaluate(() => document.getElementById('menu').click()); await p.click('[data-spot="cua"]'); await p.waitForTimeout(700); }
      for (let k = 1; k < (w.party || 0); k++) { const b = await p.$('[data-mate]:not(.on)'); if (!b) break; await b.click(); await p.waitForTimeout(40); }
      if (await p.$('#call-mates')) { await p.click('#call-mates'); await p.waitForSelector('#go-trip'); } if (!two) await p.click('#go-trip'); await p.waitForFunction(() => window.__e?.tale && document.getElementById('warp').hidden);   // not through the gate any more
      await p.evaluate(seen => { window.__seen = new Set(seen); }, [...l.seen]);
      for (let k = 0, quiet = 0; k < (w.most > 900 ? 900 : 260); k++) {
        const r = await p.evaluate(w => {
          const e = __e, s = e.state, t = e.tale;
          if (!t?.main) {   // the story is told: everybody still walks home through the gate, and only then comes the sheet with the ending
            for (let k = 0; t && k < 2700 && s.phase !== 'end' && !t.v.onto; k++) { for (const q of s.players) { q.invuln = 9; if (s.mode !== 'camp') q.bot = true; } __step.call(e, 1 / 30, []); }
            return {got: [], end: true, name: [], phase: s.phase, clock: window.__clock || 0, goal: '', way: t?.v.way || ''};
          } const v = t.v, bot = s.mode !== 'camp', me = s.players[0], seen = window.__seen, T1 = performance.now(); window.__hold = false; me.bot = bot; t.auto = true; if (w.ans !== undefined && t.leans !== w.ans) { t.lean = w.ans; if (t.v.quest === 'mo' || t.v.quest === 'nhapmon') t.leans = w.ans; } t.slip = w.slip || 0; window.__clock ??= 0; if (w.curious && t.house && !window.__curious) { window.__curious = 1; window.__toMo(t.house); }
          const news = () => { const l = []; for (const [kind, q] of [['line', v.line], ['ask', v.ask], ['bark', !v.held && v.bark], ...v.pops.map(q => ['pop', q])]) if (q && !seen.has(q.text)) l.push({kind, who: q.who || '', i: q.i, text: q.text, options: q.options?.map(o => o.t)}); return l; };
          let got = news(); while (!got.length && s.phase !== 'end' && !v.onto && t.main && window.__clock < w.most && performance.now() - T1 < 5000) {
            // the other ways through: somebody who leaves the seat, stays out too long, or never comes to the levers
            if (w.stand && (t.bag.lap || 0) < 2 && v.folk.some(f => f.kind === 'soatve') && s.mapTheme === 'maybay') { const f = v.folk.find(f => f.kind === 'soatve'); if (Math.random() < .02 && !me.hop && f.x > 33 * 64 && f.x < 60 * 64) { me.bot = false; me.x = f.x + Math.cos(f.a) * 110; me.y = Math.max(22.6 * 64, Math.min(26.4 * 64, f.y + Math.sin(f.a) * 110)); } }
            if (w.slow && v.goal.startsWith('Gạt hai cần') && (t.bag.lap || 0) < 2 && !v.lids) for (let k = 0; k < 4; k++) { const p = s.players[k]; p.x = (52 + k) * 64; p.y = 24.5 * 64; }
            if (w.caught && v.goal === 'Nằm yên. Đừng nhúc nhích') { me.x = 48 * 64; me.y = 25 * 64; }
            if (w.late && s.dg?.trek?.things.some(q => q.k === 'phong' && q.red)) me.bot = false; else if (!w.stand || t.bag.lap >= 2) me.bot = bot;   // the day has begun again twice: enough
            if (w.wrong && v.ask) { const true3 = ['Để rơi', 'Không phải giành', 'Là ông'], j = v.ask.options.findIndex(o => !true3.some(q => o.t.startsWith(q))); t.lean = j < 0 || v.ask.options.length < 3 && /tháp/.test(v.ask.options[0].t) ? 0 : j; }
            if (!bot && !t.held && v.spots.length) { me.x = v.spots[0].x; me.y = v.spots[0].y + 8; t.use2(); }
            __step.call(e, 1 / 30, []); if (!t.held) window.__clock += 1 / 30; got = news();
          }
          got.forEach(q => seen.add(q.text)); const end = s.phase === 'end' || !!v.onto; if (!end) { me.bot = false; t.auto = false; } for (const q of s.players) q.invuln = 0;
          return {got, end, clock: window.__clock, name: got.map(q => { const W = Tale.WHO[q.who]; return q.i !== undefined && q.i !== null && s.players[q.i] ? (q.i ? s.players[q.i].name : 'Bạn') : W ? W[0] || W.name || '' : ''; }), phase: s.phase, way: v.way, goal: v.goal};
        }, w);
        if (r.got.length) {
          quiet = 0;   // two frames to put it up, the letters all at once, the world standing still while what fades (lamps, fog, the camera) gets where it was going
          await p.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => { window.__hold = true; const v = __e.tale.v, q = v.ask || v.line; if (q) { TaleUI.shown = q.text.length; TaleUI.type(q.text); } window.__soon = true; window.__painted().then(() => { window.__soon = false; requestAnimationFrame(ok); }); }))));
          await p.waitForFunction(() => !TaleUI.rise);   // writing that is still coming up through the paper
          const file = await shoot(p, id, l); r.got.forEach((q, k) => { l.seen.add(q.text); l.rows.push({n: l.rows.length + 1, job: id, part: (w.part ?? 0) + 1, kind: q.kind, who: q.who, name: r.name[k], text: q.text, options: q.options, file, clock: Math.round(r.clock), goal: r.goal}); });
        } else if (r.end) {
          if (r.phase === 'end' && !l.seen.has('end:' + r.way + ':' + r.goal)) { await p.waitForTimeout(3800); const text = await p.evaluate(() => (document.querySelector('#panel, .panel, dialog, #result')?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 400)), key = 'end:' + r.way + ':' + r.goal; if (!l.seen.has(key)) { l.seen.add(key); l.rows.push({n: l.rows.length + 1, job: id, part: (w.part ?? 0) + 1, kind: 'end', who: '', name: 'Phiếu cuối chuyến', text, file: await shoot(p, id, l), clock: Math.round(r.clock)}); } }
          break;
        } else if (++quiet > 40 || r.clock >= w.most) { bad.push(id + ' ' + JSON.stringify(w) + ' does not end: ' + r.goal); break; }
      }
    } catch (e) { bad.push(id + ' ' + JSON.stringify(w) + ': ' + e.message.split('\n')[0]); } await ctx.close();
  };
  // The hall: everybody there, everything they can say. Camp.say gives the words, innSay is what the page itself uses to show them.
  const hall = async l => {
    const {ctx, p} = await boot('quan', {}), row = (o, file) => l.rows.push({n: l.rows.length + 1, job: 'quan', part: 1, file, ...o});
    // the desk first: Cô Mận reads every job out
    await p.evaluate(() => document.getElementById('menu').click()); await p.click('[data-spot="bang"]'); await p.waitForTimeout(700);
    await p.evaluate(() => { const c = document.getElementById('all-jobs'); if (c && !c.checked) c.click(); }); await p.waitForTimeout(400);
    for (const id of await p.$$eval('[data-job]', a => a.map(e => e.dataset.job))) {
      await p.evaluate(id => { const b = document.querySelector('[data-job="' + id + '"]'); b.scrollIntoView({block: 'center'}); b.dispatchEvent(new MouseEvent('mouseenter')); b.dispatchEvent(new PointerEvent('pointerenter')); b.click(); }, id); await p.waitForTimeout(420);
      const text = await p.evaluate(() => document.getElementById('man-says')?.innerText.trim()); if (text && !l.seen.has(text)) { l.seen.add(text); row({kind: 'desk', who: 'man', name: 'Cô Mận', text, note: id}, await shoot(p, 'quan', l)); }
      await p.evaluate(() => document.getElementById('other-quest')?.click()); await p.waitForTimeout(200); await p.evaluate(() => { const c = document.getElementById('all-jobs'); if (c && !c.checked) c.click(); }); await p.waitForTimeout(120);
    }
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    // then everybody in the room: Camp.say gives the words, the picture of the hall (arena.inn) shows them
    await p.evaluate(() => { const draw = Arena.prototype.draw; Arena.prototype.draw = function (...a) { window.__a = this; if (window.__talk && this.inn) this.inn.talk = window.__talk; return draw.apply(this, a); }; }); await p.waitForFunction(() => window.__a?.inn?.j);
    const list = await p.evaluate(() => { const out = [], seen = new Set(), all = [...Object.keys(Camp.FOLK), 'rua', ...Camp.HEROES], j = __a.inn.j; for (const home of [false, true]) { j.folk = home ? Object.keys(Camp.MISSING) : []; for (const who of all) for (let k = 0; k < 14 && (home || who !== 'khach'); k++) { let q; try { q = Camp.say(j, who, k); } catch { break; } if (!q?.text || seen.has(who + q.text)) continue; if (q.id) j.told.push(q.id); seen.add(who + q.text); out.push([who, q.text, home]); } }
      Camp.HEROES.forEach((who, k) => { out.push([who, Camp.JOIN[who], true], [who, Camp.STAY[k % Camp.STAY.length], true]); }); return out.filter((q, k) => out.findIndex(o => o[1] === q[1]) === k); });
    for (const [who, text, home] of list) {
      const name = await p.evaluate(([who, text, home]) => { __a.inn.j.folk = home ? Object.keys(Camp.MISSING) : []; const J = Camp.JOBS[who], f = who === 'rua' ? Camp.KEEPER : Camp.FOLK[who], at = J ? [J.x, J.y] : f, me = __e.state.players[0], use = J?.use || [at[0] + 34, at[1] + 44]; me.x = use[0]; me.y = use[1]; window.__talk = {who, text, at}; return J ? Journey.heroName(who) : CampUI.NAMES[who] || ''; }, [who, text, home]);
      await p.waitForTimeout(260); row({kind: 'inn', who, name: name || who, text}, await shoot(p, 'quan', l));
    }
    await ctx.close();
  };
  const ids = only.length ? only : ['nhapmon', 'mo', ...Quests.LIST.map(q => q.id), 'quan'], jobs = ids.map(a => { const [id, part] = a.split(':'); return [id, id === 'quan' ? [] : WAYS(id).filter(w => !part || w.part === +part - 1)]; }).sort((a, b) => b[1].length - a[1].length);
  await Promise.all([1, 2, 3, 4].map(async () => { while (jobs.length) { const [id, ways] = jobs.shift(), had = known && path.join(known, id + '.json'), l = {seen: new Set(had && fs.existsSync(had) ? JSON.parse(fs.readFileSync(had, 'utf8')).map(q => q.text) : []), rows: [], shots: []}; fs.mkdirSync(path.join(out, id), {recursive: true}); if (id === 'quan') await hall(l).catch(e => bad.push('quan: ' + e.message.split('\n')[0])); for (const w of ways) await trip(id, w, l); fs.writeFileSync(path.join(out, id + '.json'), JSON.stringify(l.rows, null, 1)); log(id, l.rows.length + ' lines, ' + l.shots.length + ' pictures'); } }));
  await browser.close(); console.log(bad.length ? [...new Set(bad)].join('\n') : 'no errors'); process.exit(0);
})();
