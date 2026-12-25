// Chuyến Bay 07, the big house (dist/explore.js, dist/hotel.js, dist/landing.js) without a screen: every thing stands where one can
// get at it, no key lies behind its own door, and a party of bots walks the whole way from the first bed to the last clock.
//   node tests/khach-san.cjs [house] [seed] [v]
'use strict';
const assert = require('node:assert/strict'), path = require('path'), R = path.join(__dirname, '../dist/');
for (const f of ['engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'squads', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing']) require(R + f + '.js');
const [only = '', seed0 = '1', loud] = process.argv.slice(2); let z = +seed0 * 7919; Math.random = () => { z += 0x6D2B79F5; let r = Math.imul(z ^ z >>> 15, 1 | z); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const HE = ['red', 'hunter', 'engineer', 'knight', 'blade', 'green', 'puppeteer', 'chakram'], T = 64, PART = {khachsan: 4, dao6: 5}, ok = t => console.log('ok   ' + t);
const start = (part, bag, size = 4) => { const e = new Engine(HE.slice(0, size).map((tankId, k) => ({name: 'P' + k, bot: true, tankId, team: 'hero', color: k % 4})), 1, 0, {mode: 'explore', trip: {quest: 'dao', part, bag}, learn: false, target: 1}), t = Tale.attach(e, 'dao', part, bag); t.auto = true; return {e, t, d: e.dungeon}; };

for (const id of Object.keys(Explore.HOUSES)) {
  if (only && only !== id) continue; const H = Explore.HOUSES[id], part = PART[id];
  { // Everything can be stood in front of, in both layers, and every paper, item and question that is named exists.
    const {d} = start(part, {}), bad = [];
    for (const k in H.rooms) {
      const r = H.rooms[k], home = d.piece(d.pt[k]);
      for (const q of r.things) if (Explore.live({...q, ...q.d}) || Explore.live({...q, ...q.n})) { let near = 1e9; for (let x = r.X0 + 20; x < r.X1; x += 12) for (let y = r.Y0 + 20; y < r.Y1; y += 12) if (d.free(x, y) && d.piece({x, y}) === home) near = Math.min(near, Math.hypot(x - q.sx, y - q.sy)); if (near > q.r - 14) bad.push(q.id + ' ' + q.k + ' ' + Math.round(near) + '/' + q.r); }
      for (const D of r.doors) { const E = D.A.room === k ? D.A : D.B; if (!d.free(E.x, E.y) || d.piece(E) !== home) bad.push('door ' + D.id + ' in ' + k); }
      for (const q of r.things) for (const o of [q, q.d, q.n]) if (o) { for (const i of (o.get || '').split(' ').concat((o.need || '').split(' ')).filter(Boolean)) if (!Explore.ITEMS[i]) bad.push('no item ' + i); if (o.doc && !Explore.DOCS[o.doc]) bad.push('no paper ' + o.doc); for (const a of [o.ask, o.tell]) if (a && !Explore.ASKS[a]) bad.push('no question ' + a); if (o.find && !Saga.CLUES.dao.some(c => c.id === o.find)) bad.push('no clue ' + o.find); }
    }
    assert.deepEqual(bad, []); ok(id + ': ' + Object.keys(H.rooms).length + ' rooms, ' + Object.keys(H.ids).length + ' things, all within reach');
  }
  { // The whole way, by bots.
    // im: at the end of the island they take the keys and go home; the job stays open, with everything in the pocket.
    for (const [size, im] of id === 'dao6' ? [[4, 0], [4, 1]] : [[4, 0]]) {
      const {e, t, d} = start(part, {}, size), s = e.state; let clock = 0, n = -1, words = 0, last = '', aim = '', since = 0, caught = 0; const log = (...l) => loud && console.log(...l);
      while (!t.v.onto && s.phase !== 'end' && clock < 2400) {
        if (im && t.v.ask?.options.some(o => o.t.startsWith('Cầm chìa khoá'))) t.lean = 1; e.step(1 / 30, []); clock += 1 / 30; const h = t.house;
        for (const l of [t.v.line, t.v.ask, t.v.bark]) if (l && l.n > n) { n = l.n; words += l.text.split(/\s+/).length; log('      ' + l.who + (l.pic ? ' [' + l.pic + ']' : '') + ': ' + l.text); }
        for (const q of t.v.pops) if (q.n > n) { n = q.n; words += q.text.split(/\s+/).length; log('      (' + q.text + ')'); }
        if (t.v.goal !== last) { last = t.v.goal; log(Math.round(clock) + 's ▸ ' + last + ' — ' + t.v.why); }
        if (h) { const nx = h.next(), k = nx ? nx.q?.id || nx.D?.id || nx.room : ''; if (k !== aim) { log(Math.round(clock) + 's   → ' + k + ' (' + h.room() + (h.now ? ', bây giờ' : ', ngày 7/7') + ')'); aim = k; since = clock; } assert.ok(clock - since < 200, 'stuck at ' + k + ' in ' + h.room() + (h.now ? ' now' : ' by day') + (h.lost ? ', no way there' : '') + ' ' + [...h.f].join()); if ((t.bag.bat || 0) > caught) { caught = t.bag.bat; log(Math.round(clock) + 's   bị bắt ở lần ' + caught); } }
      }
      assert.ok(t.v.onto || s.dg.result === 'thang', 'not through after ' + Math.round(clock) + ' s: ' + aim + ' ' + s.dg.result + ' ' + t.v.end);
      if (im) { const kept = Saga.clean({...t.keeps, ...t.bag}); assert.deepEqual([t.v.onto, t.v.way, t.v.whole], [0, 'im', false]); assert.ok(kept.x.includes('mocap') && kept.x.includes('i_') && !kept.x.includes('gaplam')); ok(id + ': or home with the keys, and it all begins again at seven'); continue; }
      const open = [...t.house.f].filter(k => k.startsWith('q_') && !t.house.has('a_' + k.slice(2))).map(k => k.slice(2)); console.log('     ' + id + ', ' + size + ' người máy: ' + Math.round(clock) + ' s, ' + words + ' chữ, bị bắt ' + caught + ' lần, túi ' + t.bag.x.length + ' chữ cái, còn hỏi: ' + open.join()); ok(id + ': from the first bed to the last clock');
    }
  }
}
