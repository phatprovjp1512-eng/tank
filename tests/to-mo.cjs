// Somebody curious: before the bot does the next thing the story needs, it looks into everything within reach of the room it is in.
// Players do this; a bot on its own takes the shortest way. Used by tests/khach-san.cjs (CURIOUS=1) and by line-shots.cjs in the page,
// so the function stands alone: nothing in it may come from outside.
'use strict';
module.exports = function curious(h) {
  const tried = new Set(), next = h.next, start = h.t.start; let now = null, since = 0; const key = q => q.id + h.now;
  h.next = function () {
    const t = this.t, me = t.me, far = q => Math.hypot(q.sx - me.x, q.sy - me.y);
    if (now && (tried.has(key(now)) || now.room !== this.room() || t.clock - since > 9)) { tried.add(key(now)); now = null; }
    // (in a doorway one is in no room at all)
    if (!now && this.H.rooms[this.room()]) {
      // (route: a thing worth more on the other side of the clocks is looked at over there)
      const l = this.H.rooms[this.room()].things.filter(q => !q.clock && !tried.has(key(q)) && !this.f.has('u_' + q.id) && t.v.spots.some(o => o.nha === q.id) && this.route({q})?.length === 0).sort((a, b) => far(a) - far(b));
      if (l.length) { now = l[0]; since = t.clock; }
    }
    return now ? {q: now} : next.call(this);
  };
  h.t.start = function (q, ...a) { if (now && q.nha === now.id) tried.add(key(now)); return start.call(this, q, ...a); };
};
