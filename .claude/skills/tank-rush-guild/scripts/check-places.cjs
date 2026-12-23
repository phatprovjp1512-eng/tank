// Draws every story land as letters and checks that all named points can be reached from the start.
//   node .claude/skills/tank-rush-guild/scripts/check-places.cjs [land to draw...]
const D = require('path').join(__dirname, '../../../../dist') + '/'; globalThis.window = globalThis;
for (const f of ['engine', 'bosses', 'talents', 'journey', 'camp', 'dungeon', 'quests', 'land', 'places']) require(D + f + '.js');
const {COLS, ROWS} = Land, T = 64, show = process.argv.slice(2);
for (const id of Object.keys(Places.MAKE)) {
  const m = Land.make(id), t = [...m.terrain], bad = new Uint8Array(COLS * ROWS), solid = id === 'bien' ? 'w' : 'v';
  t.forEach((ch, i) => { if (ch === solid) bad[i] = 1; });
  for (const w of m.walls) if ('bph'.includes(w.k || '-')) for (let y = Math.floor(w.y / T); y <= Math.floor((w.y + w.h - 1) / T); y++) for (let x = Math.floor(w.x / T); x <= Math.floor((w.x + w.w - 1) / T); x++) { bad[x + y * COLS] = 1; t[x + y * COLS] = w.k === 'p' ? 'o' : '#'; }
  const seen = new Set([m.spots.hero[0]]), q = [...seen];
  for (const c of q) for (const d of [1, -1, COLS, -COLS]) if (!bad[c + d] && !seen.has(c + d)) { seen.add(c + d); q.push(c + d); }
  const lost = Object.entries(m.plan.at).filter(([, p]) => !seen.has(Math.floor(p.x / T) + Math.floor(p.y / T) * COLS)).map(([k]) => k);
  console.log(id, m.name, 'ô đi được', seen.size, 'tường', m.walls.length, 'không tới được:', lost.join(' ') || '-');
  if (show.includes(id)) { for (const [k, p] of Object.entries(m.plan.at)) t[Math.floor(p.x / T) + Math.floor(p.y / T) * COLS] = k[0].toUpperCase(); for (let y = 0; y < ROWS; y++) console.log(t.slice(y * COLS, (y + 1) * COLS).join('').replace(/v/g, ' ').replace(/w/g, id === 'bien' ? ' ' : 'w')); }
}
