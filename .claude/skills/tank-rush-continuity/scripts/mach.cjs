#!/usr/bin/env node
// The seams of a story: every new goal next to the line that led to it, and how each chapter opens and closes.
//   node mach.cjs                 every trip, only the seams that need a look; exit 1 if there is one
//   node mach.cjs dao             one trip, every seam
//   node mach.cjs dao --mo        only how the chapters open and close, to read aloud
//   SIZE=6 ANSWER=1 node mach.cjs dao     as in story-bots.cjs (tank-rush-guild), which plays the trip
// What it can see: a goal nobody gave a reason for. What it cannot: whether the reason is a good one. That is read by a person.
const {spawnSync} = require('child_process'), path = require('path');
const BOTS = path.join(__dirname, '../../tank-rush-guild/scripts/story-bots.cjs'), ALL = ['nhot', 'xe', 'kinh', 'pho', 'vit', 'tau', 'lang', 'phu', 'guong', 'dao'];
const args = process.argv.slice(2), ids = args.filter(a => !a.startsWith('--')), only = args.includes('--mo');
// The same goal with another number in it is the same goal; what is done in the middle of a fight explains itself.
const core = g => g.replace(/\d+/g, '#').replace(/ · .*$/, '').trim(), FIGHT = /^(Dọn|Xé|Hạ|Đánh|Giữ|Chặn|Bóng|Né|Vá|Tách|Cấp|Đối mặt|Đón|Quay lại đón|Tìm vịt|Cổng|Đợt|Hết gỗ|Chuyến thứ|Xong)/;
let bad = 0;
for (const id of ids.length ? ids : ALL) {
  const r = spawnSync('node', [BOTS, id, 'all', '1', 'v'], {encoding: 'utf8', env: {SIZE: '4', ...process.env}, maxBuffer: 1 << 26}); if (r.status) { console.log(id + ': story-bots failed\n' + (r.stderr || r.stdout).slice(-600)); bad++; continue; }
  // wait: a goal still without a reason. The line right after it may be the reason (a bark called over the first steps); the next goal is too late.
  let lines = [], since = 0, prev = '', seen = new Set(), head = [], wait = null; const out = [];
  const late = said => { if (!wait) return; if (!said) { bad++; out.push('   ✗ ' + wait.g + '   ← không ai nói vì sao' + (wait.why ? ' (câu gần nhất: ' + wait.why + ')' : '')); } else if (ids.length && !only) out.push('     ' + wait.g + '   ← ngay sau đó: ' + said); wait = null; };
  for (const row of r.stdout.split('\n')) {
    const goal = /^\s*\d+s ▸ ?(.*)$/.exec(row), said = /^\s{5}(\w+)(?: \[(\w+)\])?: (.*)$/.exec(row), end = /^chương (\d+) ([^|]*)\|/.exec(row);
    if (goal) {
      const g = core(goal[1]); if (!g || g === prev) { if (!g) prev = ''; continue; }
      late();
      const why = lines.at(-1), first = !seen.has(g); seen.add(g); prev = g;
      if (first && !since && !FIGHT.test(g) && head.length) wait = {g, why};
      else if (ids.length && !only && first) out.push('     ' + g + '   ← ' + (why || '—'));
      since = 0;
    } else if (said) { const l = said[1] + ': ' + said[3]; lines.push(l); late(l); since++; if (head.length < 4) head.push(l); }
    else if (end) {
      late();
      if (ids.length) out.push('  chương ' + end[1] + ' ' + end[2].trim() + '\n     mở: ' + head.join('\n         ') + '\n     đóng: ' + lines.slice(-2).join('\n           '));
      lines = []; head = []; since = 0; prev = ''; seen = new Set();
    }
  }
  if (out.length) console.log(id + '\n' + out.join('\n'));
}
console.log(bad ? bad + ' chỗ cần xem' : 'mục tiêu nào cũng có người nói lý do trước đó');
process.exit(bad ? 1 : 0);
