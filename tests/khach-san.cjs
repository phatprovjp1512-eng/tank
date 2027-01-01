// Chuyến Bay 07, the big house (dist/explore.js, dist/hotel.js, dist/landing.js) without a screen: every thing stands where one can
// get at it, no key lies behind its own door, and a party of bots walks the whole way from the first bed to the last clock,
// once straight on and once looking into everything they pass (to-mo.cjs).
//   node tests/khach-san.cjs [house] [seed] [v]
//   ORDER=6 node tests/khach-san.cjs dao6 1      six more parties, each doing things in an order of its own
'use strict';
const assert = require('node:assert/strict'), path = require('path'), R = path.join(__dirname, '../dist/');
for (const f of ['engine', 'bosses', 'prep', 'journey', 'dungeon', 'land', 'quests', 'hunt', 'places', 'squads', 'trek', 'tale', 'saga', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates']) require(R + f + '.js');
const [only = '', seed0 = '1', loud] = process.argv.slice(2); let z = +seed0 * 7919; Math.random = () => { z += 0x6D2B79F5; let r = Math.imul(z ^ z >>> 15, 1 | z); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const HE = ['red', 'hunter', 'engineer', 'knight', 'blade', 'green', 'puppeteer', 'chakram'], T = 64, PART = {khachsan: 4, dao6: 5, sang: 6}, ok = t => console.log('ok   ' + t);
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
  // One person with the machine's heroes. `ready`: the opening is over, the scenes of the rooms are done, somebody holds the keys.
  const ready = size => { const {e, t} = start(part, {}, size), s = e.state; for (let n = 0; !(t.house && !t.house.busy && !t.held && t.v.goal) && n < 30000; n++) e.step(1 / 60, []); s.players[0].bot = false; for (const S of H.scenes || []) t.house.f.add('e_' + S.id); return {e, t, h: t.house, P: s.players.slice(0, size)}; };
  for (const size of [4, 8]) { // Through every door, both ways: they all come along, and nobody stays inside somebody else (walking past one another is all right).
    const {e, h, P} = ready(size); h.rest = 1e9; let least = 1e9;
    for (const D of H.doors) for (const side of ['A', 'B']) {
      h.put(P[0], D[side].x, D[side].y); h.go(P[0], D, side); const far = new Map(); for (let k = 0; k < 340; k++) { e.step(1 / 60, []); if (k >= 280) P.forEach((a, i) => P.slice(i + 1).forEach((b, j) => { const id = i + '+' + (i + 1 + j); far.set(id, Math.max(far.get(id) || 0, Math.hypot(a.x - b.x, a.y - b.y))); })); }
      const room = h.room(P[0]); assert.ok(P.every(p => h.room(p) === room), 'somebody of ' + size + ' was left behind at door ' + D.id);
      for (const [who, g] of far) { least = Math.min(least, g); assert.ok(g > 18, who + ' of ' + size + ' in one place behind door ' + D.id + ' in ' + room + ': ' + Math.round(g)); }
    }
    ok(id + ': ' + size + ' through ' + H.doors.length + ' doors both ways, for a second never closer than ' + Math.round(least));
  }
  if (H.guard) { // Caught is caught: whoever reaches for a paper in that very moment does not get to read it on the way to bed.
    const {e, t, h, P} = ready(4), room = Object.keys(H.rooms).find(k => !H.guard.safe?.includes(k) && h.gate(H.rooms[k]) && H.rooms[k].things.some(q => { const v = Explore.view(q, h.f, 0); return v && v.doc && !v.need && !v.secs; })), q = H.rooms[room].things.find(q => { const v = Explore.view(q, h.f, 0); return v && v.doc && !v.need && !v.secs; });
    h.f.add(...H.guard.if.split(' ')); h.put(P[0], q.sx, q.sy); h.now = 0; h.stay = 0; h.rest = 0.1; let hit = 0, k = 0;
    for (; k < 3600 && !(hit && !h.busy); k++) { e.step(1 / 60, []); if (!hit && t.v.folk.some(f => f.guard && f.pace === 260)) { hit = k; const o = t.v.spots.find(o => o.nha === q.id); if (o) t.start(o, P[0]); h.use(q, P[0]).next(); } }
    assert.ok(hit && h.room(P[0]) === H.bed.room && !h.has('d_' + Explore.view(q, h.f, 0).doc), 'caught in ' + room + ', and still reading'); assert.equal(h.busy, 0); ok(id + ': caught in ' + room + ', straight to bed');
  }
  if (Object.values(H.rooms).some(r => r.things.some(q => q.hide))) { // Hidden is hidden: no shot, no skill, whoever one plays. Out again, both work.
    for (const tankId of ['red', 'hunter', 'engineer', 'knight', 'blade', 'puppeteer', 'chakram']) {
      const {e, t, h, P} = ready(4), s = e.state, p = P[0], q = Object.values(H.rooms).flatMap(r => r.things).find(q => q.hide); p.tankId = tankId; p.ammo = Engine.WEAPONS?.[tankId]?.mag ?? p.ammo; h.rest = 1e9; h.now = q.n && !q.d ? 1 : 0; h.put(p, q.sx, q.sy); e.step(1 / 60, []);
      if (!Explore.HOUSES[id].bare) t.v.bare = false; h.set('cosung', 'laysung');   // what one can do once there is something in the hands
      const press = k => [{fire: k % 20 < 14, skill: k % 30 < 5, angle: 1}], busy = () => s.bullets.length + s.missiles.length + s.spears.length + s.rings.length + (p.dash || p.air || p.skillTime > 0 || p.cooldown > 0 ? 1 : 0);
      h.tuck(p, q); for (let k = 0; k < 90; k++) { e.step(1 / 60, k < 3 ? [] : press(k)); assert.ok(h.tucked.has(p) && !busy(), tankId + ' does something out of ' + q.id); }
      h.tuck(p, q); let did = 0; for (let k = 0; k < 400 && !did; k++) { e.step(1 / 60, press(k)); did += busy() ? 1 : 0; } assert.ok(did, tankId + ' does nothing any more after ' + q.id);
    }
    ok(id + ': nobody shoots or jumps out of a hiding place');
  }
  { // Empty hands: nobody shoots and nobody has a skill, whoever one plays, until something was found in this very place.
    const armed = !Quests.at('dao', part).bare && !H.bare; let n = 0;
    for (const tankId of ['red', 'green', 'hunter', 'engineer', 'knight', 'blade', 'puppeteer', 'chakram']) {
      const {e, h, P} = ready(4), s = e.state, p = P[0]; p.tankId = tankId; h.rest = 1e9; assert.equal(Explore.bare(s.tale), !armed, id + ': bare');
      let did = 0; for (let k = 0; k < 200; k++) { e.step(1 / 60, k < 3 ? [] : [{fire: k % 20 < 14, skill: k % 30 < 5, angle: 1}]); did += s.bullets.length + s.missiles.length + s.spears.length + s.rings.length + (p.dash || p.air || p.skillTime > 0 ? 1 : 0); }
      assert.equal(did > 0, armed, tankId + (armed ? ' has nothing to fight with in ' : ' fights with empty hands in ') + id); n++;
    }
    ok(id + ': ' + n + ' heroes ' + (armed ? 'carry what they brought' : 'go with empty hands'));
  }
  if (id === 'khachsan') { // Seven years later: out of the staff room only with something in the hands; the locker has it, once.
    const {e, t, h, P} = ready(4); h.set('i_the2', 'lop1'); h.now = 1; h.gather('nv', 4.5, 3); h.write(); const walk = (D, n = 60) => { const E = D.A.room === 'nv' ? D.A : D.B, [dx, dy] = Explore.DIR[E.dir]; h.put(P[0], E.x, E.y); h.past.clear(); for (let k = 0; k < n; k++) e.step(1 / 60, [{moveA: Math.atan2(dy, dx)}]); return h.room(P[0]); };
    h.f.add('c_cnv'); const doors = H.rooms.nv.doors; for (const D of doors) assert.equal(walk(D), 'nv', 'out of door ' + D.id + ' with empty hands');
    const q = H.ids.tugiu, o = Explore.view(q, h.f, 1); assert.ok(o?.run && !Explore.view(q, h.f, 0), 'the locker stands there seven years later, and only then'); t.auto = true; h.busy++; const g = o.run(t, h, P[0]); t.also((function* () { yield* g; h.busy--; })()); for (let k = 0; k < 1200 && (h.busy || t.held); k++) e.step(1 / 60, []);
    assert.ok(h.has('cosung') && !Explore.bare(e.state.tale), 'armed out of the locker'); for (const D of doors) if (!D.x) { h.gather('nv', 4.5, 3); assert.notEqual(walk(D, 40), 'nv', 'door ' + D.id + ' stays shut with weapons'); }
    ok('khachsan: seven years later nobody leaves the staff room before the locker is open');
  }
  // Any order. Each party shuffles the list of what there is to do, tries whatever it can walk to, and turns to something else
  // when that needs a thing it has not got. However it goes about it, there is always something left that leads on.
  for (let round = 0; round < +(process.env.ORDER || 0); round++) {
    const {e, t} = start(part, {}), s = e.state; let clock = 0, h = null, know = 0, since = 0, aim = null, from = 0, turns = 0, near = 0; const tried = new Map(), order = H.path.map(w => [Math.random(), w]).sort((a, b) => a[0] - b[0]).map(o => o[1]);
    const done = w => { const [k, till] = w.split(':'); return k[0] === '@' ? h.f.has('r_' + k.slice(1)) : till ? h.f.has(till) : h.f.has('u_' + k) || h.f.has('c_' + k); }, goal = w => { const k = w.split(':')[0]; return k[0] === '@' ? {room: k.slice(1)} : H.ids[k] ? {q: H.ids[k]} : {D: H.doors.find(D => D.id === k)}; };
    const next = function () { if (aim && (done(aim) || clock - from > 90)) { if (loud && !done(aim)) console.log(Math.round(clock) + 's bỏ ' + aim + ' ở ' + this.room() + (this.now ? ' bây giờ ' : ' ngày ') + Math.round(t.me.x - this.here.X0) + ',' + Math.round(t.me.y - this.here.Y0) + ' ' + JSON.stringify(this.aim && {q: this.aim.q?.id, D: this.aim.D?.id, s: this.aim.s, turn: this.aim.turn})); tried.set(aim, know); aim = null; } if (!aim) { aim = order.find(w => !done(w) && tried.get(w) !== know && this.route(goal(w))) || null; if (!aim) { tried.clear(); return null; } from = clock; near = 0; turns++; } return goal(aim); };
    while (!t.v.onto && s.phase !== 'end' && clock < 9000) {
      e.step(1 / 30, []); clock += 1 / 30; if (!t.house) continue; if (h !== t.house) { h = t.house; h.next = next; } if (h.busy || h.lock) from += 1 / 30; const n = [...h.f].filter(k => !/^[rqe]_/.test(k)).length; if (n !== know) { know = n; since = clock; if (loud) console.log(Math.round(clock) + 's ' + [...h.f].pop() + (h.now ? ' (bây giờ)' : '') + ' bị bắt ' + (t.bag.bat || 0)); }
      // Standing before it with nothing new for a few seconds: it wants something else first.
      const g = aim && goal(aim), at = g && (g.q ? {x: g.q.sx, y: g.q.sy, room: g.q.room} : g.D ? [g.D.A, g.D.B].find(E => E.room === h.room()) : null); if (at && at.room === h.room() && Math.hypot(at.x - t.me.x, at.y - t.me.y) < 80 && !h.busy && !h.lock) near += 1 / 30;
      if (near > 5) { near = 0; tried.set(aim, know); aim = null; }
      assert.ok(clock - since < 420, id + ' party ' + round + ': nothing leads on any more after ' + Math.round(clock) + ' s; left: ' + H.path.filter(w => !done(w)).join(' ') + ' | ' + [...h.f].filter(k => k.startsWith('i_') || k.startsWith('c_')).join());
    }
    assert.ok(t.v.onto || s.dg.result === 'thang', id + ' party ' + round + ' never got out: ' + Math.round(clock) + ' s, ' + s.phase + ' ' + s.dg.result + ' ' + t.v.goal + ', at ' + h.room() + ' for ' + aim + '; left: ' + H.path.filter(w => !done(w)).join(' ')); console.log('     ' + id + ' lộn xộn ' + round + ': ' + Math.round(clock) + ' s, ' + turns + ' lần đổi việc');
  }
  { // Somebody curious looks into everything on the way, and still gets out. How much there was to read that the straight way never shows.
    const {e, t} = start(part, {}), s = e.state, seen = new Set(); let clock = 0, on = false;
    while (!t.v.onto && s.phase !== 'end' && clock < 2400) { if (t.house && !on) { on = true; require('./to-mo.cjs')(t.house); } e.step(1 / 30, []); if (!t.held) clock += 1 / 30; for (const l of [t.v.line, t.v.ask, t.v.bark, ...t.v.pops]) if (l) seen.add(l.text); }
    assert.ok(t.v.onto || s.dg.result === 'thang', id + ': somebody curious is stuck in ' + t.house?.room() + ': ' + t.v.goal); const used = Object.keys(H.ids).filter(k => t.house.f.has('u_' + k)).length;
    ok(id + ': somebody curious looked into ' + used + ' things, met ' + seen.size + ' lines, and got out after ' + Math.round(clock) + ' s');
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
