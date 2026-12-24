// Hội Thợ Săn: jobs told in several parts, the way a story is. This is what such a story can do that
// a trip in one piece cannot: open its eyes in a strange bed, hold a thing up to the light, count what
// was understood, turn out to be another kind of job, and go on in the next place with everything
// it remembers. Rules only, no screen: tale-ui.js and story-art.js draw what stands in s.tale.
//
//   tale.v.lids    0 eyes open … 1 shut. The picture is black behind them.
//   tale.v.rank    the rank the job turned out to have ('' until the story says so)
//   tale.v.onto    the part to go to now (counted from 1; 0: stay here). app.js turns the page.
//   tale.v.known   what has been understood so far, by id ('ve,khan'): the notebook of whoever plays (app.js: J)
//   tale.bag       what goes along from one part to the next: small whole numbers, and `x`: the words of a house (explore.js)
(() => {
  'use strict';
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  // Every clue of a story, by quest: its name, what it says in one plain sentence (means), and where
  // somebody who missed it should look.
  const CLUES = {};
  // Only small numbers under short names get through: a save edited by hand cannot break a story.
  const clean = bag => { const out = {}; if (bag && typeof bag === 'object') { for (const k of Object.keys(bag).slice(0, 90)) if (/^[a-z]\w{0,11}$/.test(k) && Number.isFinite(bag[k])) out[k] = clamp(Math.floor(bag[k]), 0, 9999); if (typeof bag.x === 'string' && bag.x.length <= 4000 && /^[a-z0-9_,]*$/.test(bag.x)) out.x = bag.x; } return out; };
  const found = (quest, bag) => (CLUES[quest] || []).filter(c => bag?.['m_' + c.id]);

  Object.assign(Tale.prototype, {
    // ---- Eyes
    *lids(to, secs = 0.6) { const v = this.v, from = v.lids; for (let t = 0; t < secs; t += this.dt) { const k = t / secs; v.lids = from + (to - from) * k * k * (3 - 2 * k); yield; } v.lids = to; yield; },
    // Three blinks, each a little longer: the way somebody wakes who did not mean to sleep.
    *wake(slow = 1) { for (const [to, secs, hold] of [[0.72, 0.7, 0.25], [1, 0.3, 0.35], [0.4, 0.7, 0.3], [0.9, 0.25, 0.2], [0, 0.9, 0]]) { yield* this.lids(to, secs * slow); yield* this.wait(hold * slow); } },
    *sleep(slow = 1) { for (const [to, secs, hold] of [[0.5, 0.8, 0.2], [0.25, 0.4, 0.3], [1, 1, 0.5]]) { yield* this.lids(to, secs * slow); yield* this.wait(hold * slow); } },
    // What was still to be called out no longer matters.
    shush() { this.calls.length = 0; this.v.bark = null; },
    // ---- A thing held up to the light: its picture large, and what one sees on it. The world waits.
    *look(pic, who, ...lines) { this.pic = pic; yield* this.say(who, ...lines); this.pic = ''; },
    // ---- Something understood. It is counted once, and it stays known when the day starts over.
    find(id) {
      const key = 'm_' + id; if (this.bag[key]) return false;
      this.bag[key] = 1; this.v.clues = found(this.quest.id, this.bag).length; this.v.known += (this.v.known ? ',' : '') + id;   // in the order they were found
      this.e.emit?.('manhmoi', this.me, 0); return true;
    },
    knows(id) { return !!this.bag['m_' + id]; },
    // Pages torn out of the notebook: they have to be understood again. Returns how many there were.
    forget(ids) { const had = ids.filter(id => this.knows(id)); for (const id of had) delete this.bag['m_' + id]; this.v.clues = found(this.quest.id, this.bag).length; this.v.known = this.v.known.split(',').filter(id => id && !had.includes(id)).join(); return had.length; },
    // ---- The job is not what the card said.
    reveal() { this.v.rank = this.quest.truth || ''; this.e.emit?.('lodien', this.me, 0); },
    // ---- The next part (from 0), or the same one again. Nothing after this line happens here.
    *turn(part) { this.v.onto = part + 1; for (;;) yield; },
    // The end of the whole story. truth: it was brought home; otherwise the job is still open.
    // What was understood stays in the hunter's own notebook, whatever the fog makes of the day.
    close(text, way, truth) {
      this.end(text, way); this.v.whole = !!truth; this.keeps = {lan: (this.bag.lan || 0) + 1};
      for (const k in this.bag) if (k.startsWith('m_')) this.keeps[k] = 1;
    }
  });
  globalThis.Saga = {CLUES, clean, found};
})();
