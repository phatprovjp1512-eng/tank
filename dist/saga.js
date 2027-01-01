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
  const clean = bag => { const out = {}; if (bag && typeof bag === 'object') { for (const k of Object.keys(bag).slice(0, 90)) if (/^[a-z]\w{0,11}$/.test(k) && Number.isFinite(bag[k])) out[k] = clamp(Math.floor(bag[k]), 0, k.includes('gio') ? 99999 : 9999); for (const k of ['sung', 'sungnam', 'thu']) if (bag[k] === 'do' || bag[k] === 'xanh') out[k] = bag[k]; if (typeof bag.x === 'string' && bag.x.length <= 4000 && /^[a-z0-9_,]*$/.test(bag.x)) out.x = bag.x; } return out; };
  // What jumps out at one: [frame, seconds, sound, how, [from, to]], in order. '' is the dark. how: 'lo' through the hole in the door,
  // 'gan' one leans in to see (from .. to: how large it gets), 'lao' it comes, 'rung' it is there and shakes, 'vao' one falls into it,
  // 'lac' it hangs and swings. The blow itself takes a third of a second; everything before it is there to make one wait and look closer.
  // Every machine plays the row by itself (tale-ui.js: peep) from the name in tale.v.scare; the story only waits until it is over.
  const SCARES = {
    lomat: [['mu1', 0.5, 'nhomlen', 'lo'], ['mu2', 0.32, '', 'lo'], ['mu3', 0.32, '', 'lo'], ['mu4', 0.4, '', 'lo'], ['', 0.6, 'tatca'], ['mi', 1.1, '', 'lo', [1.06, 1.24]], ['mat', 0.5, 'giatminh', 'lao'], ['matphai', 0.13], ['mattrai', 0.16], ['mat', 0.12, '', 'rung'], ['matno', 0.4, '', 'rung'], ['mi', 0.07], ['', 0.3, 'utai']],
    nhai: [['', 0.55, 'tatca'], ['nhai0', 0.26], ['', 0.13], ['nhai1', 0.22], ['', 0.13], ['nhai2', 0.9, 'tim', 'gan', [1.02, 1.16]], ['nhai3', 0.36, 'rangchi', 'gan', [1.16, 1.2]], ['nhai4', 0.06, 'giatminh', 'lao'], ['nhai5', 0.24, '', 'rung'], ['nhai6', 0.3, '', 'rung'], ['nhai6', 0.14, '', 'vao', [1.16, 2.9]], ['nhai7', 0.16, '', 'vao', [1, 2.2]], ['', 0.75, 'utai']],
    nhaigan: [['', 0.4, 'tatca'], ['nhai2', 0.34, '', 'gan', [1.02, 1.1]], ['nhai5', 0.16, 'giatminh', 'lao'], ['nhai6', 0.22, '', 'rung'], ['nhai6', 0.12, '', 'vao', [1.16, 2.9]], ['nhai7', 0.14, '', 'vao', [1, 2.2]], ['', 0.6, 'utai']],      // whoever is caught again knows her: it is over sooner
    kinh: [['kinh0', 1, 'tatca'], ['kinh1', 0.15], ['kinh0', 0.6, 'cokinh'], ['kinhxa', 0.7, '', 'gan', [1.02, 1.14]], ['kinhxa2', 0.45, '', 'gan', [1.14, 1.3]], ['kinh2', 0.5, 'dapkinh', 'lao'], ['kinh3', 0.3, 'truotkinh', 'lac'], ['matkinh', 0.8, '', 'lac']],
  };
  const found = (quest, bag) => (CLUES[quest] || []).filter(c => bag?.['m_' + c.id]);

  Object.assign(Tale.prototype, {
    // ---- Eyes
    *lids(to, secs = 0.6) { const v = this.v, from = v.lids; for (let t = 0; t < secs; t += this.dt) { const k = t / secs; v.lids = from + (to - from) * k * k * (3 - 2 * k); yield; } v.lids = to; yield; },
    // Three blinks, each a little longer: the way somebody wakes who did not mean to sleep.
    *wake(slow = 1) { for (const [to, secs, hold] of [[0.72, 0.7, 0.25], [1, 0.3, 0.35], [0.4, 0.7, 0.3], [0.9, 0.25, 0.2], [0, 0.9, 0]]) { yield* this.lids(to, secs * slow); yield* this.wait(hold * slow); } },
    *sleep(slow = 1) { for (const [to, secs, hold] of [[0.5, 0.8, 0.2], [0.25, 0.4, 0.3], [1, 1, 0.5]]) { yield* this.lids(to, secs * slow); yield* this.wait(hold * slow); } },
    *scare(name) { this.v.scare = name; yield* this.wait(SCARES[name].reduce((n, r) => n + r[1], 0)); this.v.scare = ''; },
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
  globalThis.Saga = {CLUES, SCARES, clean, found};
})();
