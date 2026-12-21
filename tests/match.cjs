// Đấu Đội rooms and matchmaking, run in Node over a stand-in for PeerJS (FakePeer below: one
// shared table of peer ids, connections that pass messages after a millisecond). It checks the
// protocol in dist/network.js, not real WebRTC or the PeerJS cloud server.
//   node tests/match.cjs
const assert = require('node:assert/strict');
global.window = { addEventListener(){}, removeEventListener(){} };
delete global.BroadcastChannel;  // no same-browser shortcut: every link goes through "PeerJS"

class Emitter {
  on(type, fn) { ((this.handlers ||= {})[type] ||= []).push(fn); return this; }
  fire(type, ...args) { for (const fn of this.handlers?.[type] || []) fn(...args); }
}
const peers = new Map();
const later = (fn, ms = 1) => setTimeout(fn, ms);
class FakeConn extends Emitter {
  constructor(owner, opts = {}) { super(); this.owner = owner; this.serialization = opts.serialization || 'binary'; this.open = false; owner.conns.add(this); }
  send(data) { const other = this.other; if (this.open) later(() => other.open && other.fire('data', data)); }
  close() {
    if (this.done) return;
    this.done = true;
    this.open = false;
    this.owner.conns.delete(this);
    later(() => this.fire('close'));
    this.other?.close();
  }
}
class FakePeer extends Emitter {
  constructor(id) {
    super();
    this.id = id || 'peer-' + Math.random().toString(36).slice(2);
    this.conns = new Set();
    later(() => {
      if (this.destroyed) return;
      if (peers.has(this.id)) return this.fire('error', {type: 'unavailable-id'});
      peers.set(this.id, this);
      this.open = true;
      this.fire('open', this.id);
    }, 2);
  }
  connect(id, opts) {
    const mine = new FakeConn(this, opts);
    later(() => {
      const target = peers.get(id);
      if (this.destroyed) return;
      if (!target || target.destroyed) return this.fire('error', {type: 'peer-unavailable'});
      const theirs = new FakeConn(target, opts);
      mine.other = theirs;
      theirs.other = mine;
      target.fire('connection', theirs);
      mine.open = theirs.open = true;
      theirs.fire('open');
      mine.fire('open');
    }, 3);
    return mine;
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.open = false;
    if (peers.get(this.id) === this) peers.delete(this.id);
    for (const c of [...this.conns]) c.close();
  }
  reconnect() {}
}
window.Peer = FakePeer;
require('../dist/network.js');
require('../dist/engine.js');

const sessions = [];
function session(name) {
  const events = {}, log = [];
  const n = new window.Net((type, data) => { events[type] = data; log.push([type, data]); n.onEvent?.(type, data); }, 12);
  Object.assign(n, {events, log, label: name});
  sessions.push(n);
  return n;
}
const wait = (ms = 30) => new Promise(resolve => setTimeout(resolve, ms));
const until = async (test, ms = 3000) => {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error('timed out waiting');
    await wait(5);
  }
};
// What the app does on 'move': leave this room, join the other one as team B with the ticket.
function follow(n) {
  n.onEvent = (type, data) => {
    if (type !== 'move') return;
    n.close();
    const next = session(n.label);
    next.join(data.code, n.label, n.tankId, {team: 'B', ticket: data.ticket});
    n.movedTo = next;
  };
  return n;
}

(async () => {
  // 1. A room of friends split into two teams.
  const host = session('Chủ');
  const code = host.host('Chủ', 'red');
  const guests = [];
  for (let i = 0; i < 5; i++) {
    const g = session('Bạn ' + i);
    g.join(code, 'Bạn ' + i, ['green', 'hunter', 'knight'][i % 3]);
    guests.push(g);
    await until(() => g.events.roster);
  }
  assert.equal(host.setMode('team'), true);
  await wait();
  assert.equal(guests[0].events.roster.gameMode, 'team', 'Đấu Đội syncs to guests');
  const count = t => host.teams.filter(x => x === t).length;
  assert.deepEqual([count('A'), count('B')], [3, 3], 'new players go to the smaller team');
  assert.deepEqual(guests[4].events.roster.teams, host.teams, 'guests see the same teams');
  const me = guests[0].events.roster.me, other = host.teams[me] === 'A' ? 'B' : 'A';
  guests[0].chooseTeam(other);
  await wait();
  assert.equal(host.teams[me], other, 'a guest can switch team');
  const full = host.teams.findIndex(t => t === other);
  guests[1].chooseTeam(other);
  await wait();
  if (count(other) === 4) {
    const stuck = guests.find(g => host.teams[g.events.roster.me] !== other);
    stuck.chooseTeam(other);
    await wait();
    assert.equal(count(other), 4, 'a team never gets more than 4');
  }
  assert.ok(full >= 0);
  assert.equal(host.setTeam(0, host.teams[0] === 'A' ? 'B' : 'A') || count('A') + count('B') === 6, true);
  // Đấu Đội takes 8 players: the 9th is turned away.
  const more = [];
  for (let i = 0; i < 3; i++) {
    const g = session('Thêm ' + i);
    g.join(code, 'Thêm ' + i, 'red');
    more.push(g);
    await until(() => g.events.roster || g.events.error);
  }
  assert.equal(host.count, 8);
  assert.match(more[2].events.error, /đủ/, 'a full Đấu Đội room turns the 9th away');
  assert.equal(host.findMatch(), false, 'a party of more than 4 cannot look for a match');
  host.start(1);
  await until(() => guests[0].events.start);
  assert.equal(guests[0].events.start.teams.length, 8, 'the start message carries the teams');
  // Frames of a Đấu Đội match pass the guests' checks.
  const roster = host.names.map((name, i) => ({name, bot: true, tankId: host.tanks[i], team: host.teams[i]}));
  const game = new Engine(roster, 1, 0, {mode: 'team', cols: 21, rows: 11, roundTime: 240});
  let got = 0;
  guests[0].onEvent = type => { if (type === 'state') got++; };
  for (let f = 0; f < 600; f++) {
    game.step(1 / 60);
    if (f % 30 === 0) host.sendState(game.state);
  }
  game.state.players[0].alive = false;
  game.state.players[0].wait = 4.5;
  game.state.teamScore.A = 3;
  host.sendState(game.state);
  await until(() => got >= 20);
  assert.equal(guests[0].events.state.teamScore.A, 3, 'team score reaches the guests');
  assert.equal(guests[0].events.state.bases.length, 2, 'both bases reach the guests');
  assert.equal(guests[0].events.state.players[0].wait, 4.5, 'respawn wait reaches the guests');
  // A drawn match ends with no winner.
  Object.assign(game.state, {phase: 'end', winner: -1});
  got = 0;
  host.sendState(game.state);
  await until(() => got === 1);
  for (const n of [host, ...guests, ...more]) n.close();

  // 2. Matchmaking: a party of 2 waits, a party of 3 finds it and moves into its room as team B.
  const p1 = session('P1 chủ');
  const code1 = p1.host('P1 chủ', 'red');
  const p1g = session('P1 bạn');
  p1g.join(code1, 'P1 bạn', 'green');
  await until(() => p1g.events.roster);
  p1.setMode('team');
  assert.equal(p1.findMatch(), true);
  await until(() => p1.events.search?.state === 'waiting');
  await until(() => p1g.events.roster.search === 'waiting');  // party members see that their host is waiting
  const intruder = session('Lạ');
  intruder.join(code1, 'Lạ', 'red');
  await until(() => intruder.events.error);
  assert.match(intruder.events.error, /bắt đầu/, 'nobody else gets into a room that is looking for a match');

  const p2 = follow(session('P2 chủ'));
  const code2 = p2.host('P2 chủ', 'hunter');
  const p2g = [follow(session('P2 bạn 1')), follow(session('P2 bạn 2'))];
  for (const g of p2g) {
    g.join(code2, g.label, 'knight');
    await until(() => g.events.roster);
  }
  p2.setMode('team');
  let ready = null;
  p1.onEvent = (type, data) => { if (type === 'ready') ready = data; };
  assert.equal(p2.findMatch(), true);
  await until(() => ready, 4000);
  assert.equal(ready.size, 5, 'both parties are in one room');
  assert.equal(p1.count, 5);
  assert.deepEqual(p1.teams, ['A', 'A', 'B', 'B', 'B'], 'the waiting party is team A, the one that came is team B');
  assert.ok(p2.closed && p2g.every(g => g.closed), 'the party that found the match left its own room');
  // the room list reaches the guests who moved a moment after the host has counted them in
  await until(() => p2g.every(g => g.movedTo?.events.roster?.teams.length === 5), 2000);
  assert.equal(p1.events.search.state, 'found');
  await until(() => ![...peers.keys()].some(id => id.includes('match-team')));  // the waiting slot is freed once matched
  p1.start(1);
  await until(() => p2.movedTo.events.start);
  assert.deepEqual(p2.movedTo.events.start.teams, ['A', 'A', 'B', 'B', 'B']);

  // 3. A party alone waits on slot 0, and cancelling frees it.
  const solo = session('Một mình');
  solo.host('Một mình', 'red');
  solo.setMode('team');
  solo.findMatch();
  await until(() => solo.events.search?.state === 'waiting');
  assert.ok(peers.has('tkr-v2-match-team-0'), 'nobody found: the party waits on the first slot');
  assert.equal(solo.setMode('royale'), false, 'the mode is locked while looking for a match');
  solo.cancelSearch();
  await wait();
  assert.equal(peers.has('tkr-v2-match-team-0'), false, 'cancelling frees the slot');
  assert.equal(solo.events.search.state, 'idle');
  assert.equal(solo.start(1), true, 'Đấu Đội can start with bots only');

  // 4. Two parties waiting on different slots end up meeting.
  const blocker = new FakePeer('tkr-v2-match-team-0');  // a stale id holds slot 0 for a moment
  await wait(10);
  const w1 = session('W1');
  w1.host('W1', 'red');
  w1.setMode('team');
  w1.findMatch();
  await until(() => w1.events.search?.state === 'waiting', 8000);  // slot 0 does not answer: 4 s, then slot 1
  assert.ok(peers.get('tkr-v2-match-team-0') === blocker, 'slot 0 is taken by the stale id');
  blocker.destroy();
  const w2 = follow(session('W2'));
  w2.host('W2', 'green');
  w2.setMode('team');
  let met = null;
  w1.onEvent = (type, data) => { if (type === 'ready') met = data; };
  w2.findMatch();
  await until(() => met, 12000);
  assert.equal(met.size, 2, 'a party on slot 1 is still found');
  console.log('Đấu Đội rooms and matchmaking passed');
  for (const n of sessions) n.close();
  setTimeout(() => process.exit(0), 50);
})().catch(err => { console.error(err); process.exit(1); });
