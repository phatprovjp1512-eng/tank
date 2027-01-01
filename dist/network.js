// The host runs the simulation. Only player controls travel upstream.
// PeerJS handles WebRTC signaling. Same-browser tabs can also play offline.
(() => {
  'use strict';
  const PREFIX = 'tkr-v2-';
  const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const randomId = length => Array.from(crypto.getRandomValues(new Uint8Array(length)),
    n => ALPHABET[n % ALPHABET.length]).join('');
  const cleanName = value => String(typeof value === 'string' ? value : '')
    .normalize('NFC').replace(/[<>&"'\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, '')
    .trim().slice(0, 18) || 'Người chơi';
  // What somebody brings from the inn: a meal (rules in prep.js) and an animal (journey.js).
  const cleanKit = kit => ({ meal: Object.hasOwn(globalThis.DungeonPrep?.MEALS || {}, kit?.meal) ? kit.meal : 'khong', pet: Object.hasOwn(globalThis.Journey?.PETS || {}, kit?.pet) ? kit.pet : '' });
  const messages = {
    full: 'Phòng đã đủ người chơi.',
    busy: 'Trận đấu đã bắt đầu. Hãy thử lại sau.',
    ended: 'Chủ phòng đã rời trận.',
    lost: 'Mất kết nối với chủ phòng.',
    missing: 'Không tìm thấy phòng. Hãy kiểm tra lại mã.',
    offline: 'Không thể kết nối. Hãy kiểm tra mạng rồi thử lại.',
    timeout: 'Không thể kết nối với phòng. Hãy kiểm tra mã và mạng.',
    taken: 'Mã phòng đã được dùng. Hãy tạo phòng mới.',
    search: 'Không tìm được trận. Hãy kiểm tra mạng rồi thử lại.'
  };
  const roundNumbers = (_, v) => typeof v === 'number' && !Number.isInteger(v)
    ? Math.round(v * 1000) / 1000 : v;

  // Only accept bounded, finite map data before drawing a remote frame.
  const MODES = ['royale', 'explore', 'quick', 'brawl', 'team', 'test'];
  // Đấu Đội: two teams of at most TEAM_SIZE (empty places go to bots).
  const TEAMS = ['A', 'B'], TEAM_SIZE = 4;
  // The parties of the island trip (squads.js), and what a trip looks like on the wire (wire.js).
  const SQUADS = globalThis.Wire?.TEAMS || [];
  // A trip of the guild: at most PARTY heroes go together (Quests.PARTY; Wire's MANY).
  const PARTY = 8;
  // Matchmaking without a server: a party that finds nobody waits on one of these PeerJS ids
  // (MATCH + slot); a party looking for a match tries them in turn and joins the one waiting.
  const MATCH = PREFIX + 'match-team-', SLOTS = 3;
  // Chạy Bo: a match still in its waiting yard waits on one of these ids for more people; it
  // seats up to SEATS people in all (bots hold the other places until then).
  const ROYALE_MATCH = PREFIX + 'match-royale-', ROYALE_SLOTS = 4, SEATS = 20;
  // Heroes: Nam (red), Nữ (green), Lao Thủ (hunter); Kỹ Sư Drone and Song Kiếm are previews.
  const HEROES = ['red', 'green', 'hunter', 'engineer', 'blade', 'puppeteer', 'knight', 'chakram'];
  // Hội Thợ Săn: the job the party goes on (quests.js) and the heroes the machine plays along with them.
  const cleanQuest = id => typeof id === 'string' && globalThis.Quests?.get(id) ? id : '';
  const cleanPart = n => Number.isInteger(n) && n >= 0 && n < 9 ? n : 0;   // a story in chapters (saga.js): the one being played
  const cleanCrew = l => [...new Set(Array.isArray(l) ? l : [])].filter(id => HEROES.includes(id)).slice(0, PARTY - 1);
  const point = p => p && Number.isFinite(p.x) && Number.isFinite(p.y);
  const validZone = z => z === undefined || (z && point(z) && Number.isFinite(z.r) && z.r >= 0 && z.r <= 18000 &&
    Number.isFinite(z.nextX) && Number.isFinite(z.nextY) && Number.isFinite(z.nextR) && z.nextR >= 0 && z.nextR <= 18000);
  // Chạy Bo opening: the plane (null once it has flown off) and the waiting yard.
  const validPlane = pl => pl === undefined || pl === null || (point(pl) &&
    ['a', 'x0', 'y0', 'x1', 'y1', 't', 'open', 'close', 'dur'].every(k => Number.isFinite(pl[k])) &&
    (pl.aboard === undefined || (Number.isInteger(pl.aboard) && pl.aboard >= 0 && pl.aboard <= 20)));
  const validYard = y => y === undefined || (point(y) && Number.isFinite(y.w) && y.w > 0 && y.w <= 12800 &&
    Number.isFinite(y.h) && y.h > 0 && y.h <= 12800);
  function validFrame(s, count, trip = false) {
    const pLen = Array.isArray(s?.players) ? s.players.length : 0;
    return s && ['lobby','countdown','play','round','end'].includes(s.phase) &&
      (s.mode === undefined || MODES.includes(s.mode)) &&
      (s.unlimited === undefined || typeof s.unlimited === 'boolean') &&
      (s.hearts === undefined || (Number.isInteger(s.hearts) && s.hearts >= 0 && s.hearts <= 9)) &&
      Number.isInteger(s.round) && Number.isFinite(s.time) &&
      pLen >= count && pLen <= (s.mode === 'explore' ? PARTY + Dungeon.MOB_SLOTS : 20) &&
      (s.mode !== 'explore' || Dungeon.valid(s)) &&
      Number.isInteger(s.winner) && s.winner >= (s.phase === 'end' && s.mode !== 'team' && !trip ? 0 : -1) && s.winner < pLen &&
      (s.teamScore === undefined || (s.teamScore && TEAMS.every(t => Number.isInteger(s.teamScore[t]) && s.teamScore[t] >= 0 && s.teamScore[t] < 1000))) &&
      (s.goal === undefined || (Number.isInteger(s.goal) && s.goal >= 0 && s.goal <= 200)) &&
      (s.overtime === undefined || typeof s.overtime === 'boolean') &&
      (s.bases === undefined || (Array.isArray(s.bases) && s.bases.length <= 2 && s.bases.every(b => point(b) &&
        TEAMS.includes(b.team) && Number.isFinite(b.w) && b.w > 0 && b.w <= 6400 && Number.isFinite(b.h) && b.h > 0 && b.h <= 6400))) &&
      (s.worldW === undefined || (Number.isFinite(s.worldW) && s.worldW >= 320 && s.worldW <= 12800)) &&
      (s.worldH === undefined || (Number.isFinite(s.worldH) && s.worldH >= 320 && s.worldH <= 12800)) &&
      validZone(s.zone) && validPlane(s.plane) && validYard(s.yard) &&
      (s.terrain === undefined || (typeof s.terrain === 'string' && s.terrain.length <= 20000 && /^[.gdrsftcxbwv]*$/.test(s.terrain))) &&
      (s.landmarks === undefined || (Array.isArray(s.landmarks) && s.landmarks.length <= 48 && s.landmarks.every(m => point(m) &&
        typeof m.name === 'string' && m.name.length <= 32 && Number.isFinite(m.r) && m.r >= 0 && m.r <= 9000))) &&
      (s.mapName === undefined || (typeof s.mapName === 'string' && s.mapName.length <= 40)) &&
      (s.mapTheme === undefined || (typeof s.mapTheme === 'string' && /^[a-z0-9]{0,12}$/.test(s.mapTheme))) &&
      (s.portals === undefined || (Array.isArray(s.portals) && s.portals.length <= 8 &&
        s.portals.every(g => point(g) && point({x: g.tx, y: g.ty})))) &&
      (s.chests === undefined || (Array.isArray(s.chests) && s.chests.length <= 32 && s.chests.every(c => point(c) && typeof c.opened === 'boolean'))) &&
      [s.players,s.bullets,s.events,s.items].every(list => Array.isArray(list) && list.length < 256 && list.every(point)) &&
      s.players.every(p => Number.isFinite(p.a) && Number.isFinite(p.score) &&
        (p.color === undefined || (Number.isInteger(p.color) && p.color >= 0 && p.color < 12)) &&
        (p.kills === undefined || (Number.isInteger(p.kills) && p.kills >= 0 && p.kills < 1000)) &&
        (p.team === undefined || ['', 'hero', 'mob', ...TEAMS, ...SQUADS].includes(p.team)) &&
        (p.deaths === undefined || (Number.isInteger(p.deaths) && p.deaths >= 0 && p.deaths < 1000)) &&
        (p.wait === undefined || (Number.isFinite(p.wait) && p.wait >= 0 && p.wait <= 30)) &&
        (p.hidden === undefined || typeof p.hidden === 'boolean') &&
        (p.hop == null || ['t', 'd', 'x0', 'y0', 'x1', 'y1', 'lift'].every(k => Number.isFinite(p.hop[k]))) &&
        (p.reveal === undefined || (Number.isFinite(p.reveal) && p.reveal >= 0 && p.reveal <= 10)) &&
        (p.hp === undefined || (Number.isFinite(p.hp) && p.hp >= 0 && p.hp <= 100000)) &&
        (p.maxHp === undefined || (Number.isFinite(p.maxHp) && p.maxHp >= 1 && p.maxHp <= 100000)) &&
        (p.armor === undefined || (Number.isFinite(p.armor) && p.armor >= 0 && p.armor <= 5000)) &&
        (p.maxArmor === undefined || (Number.isFinite(p.maxArmor) && p.maxArmor >= 0 && p.maxArmor <= 5000)) &&
        (p.skillTime === undefined || (Number.isFinite(p.skillTime) && p.skillTime >= 0 && p.skillTime <= 30)) &&
        (p.skillCd === undefined || (Number.isFinite(p.skillCd) && p.skillCd >= 0 && p.skillCd <= 60)) &&
        (p.regen === undefined || typeof p.regen === 'boolean') &&
        (p.rollA === undefined || Number.isFinite(p.rollA)) &&
        (p.ammo === undefined || (Number.isInteger(p.ammo) && p.ammo >= 0 && p.ammo <= 99)) &&
        (p.mag === undefined || (Number.isInteger(p.mag) && p.mag >= 0 && p.mag <= 99)) &&
        (p.reload === undefined || (Number.isFinite(p.reload) && p.reload >= 0 && p.reload <= 30)) &&
        (p.calm === undefined || (Number.isFinite(p.calm) && p.calm >= 0 && p.calm <= 60)) &&
        (p.invuln === undefined || (Number.isFinite(p.invuln) && p.invuln >= 0 && p.invuln <= 10)) &&
        (p.tankId === undefined || HEROES.includes(p.tankId) || (s.mode === 'explore' && p.team === 'mob')) &&
        (p.charge === undefined || (Number.isFinite(p.charge) && p.charge >= 0 && p.charge <= 10)) &&
        (p.recover === undefined || (Number.isFinite(p.recover) && p.recover >= 0 && p.recover <= 10)) &&
        (p.leapX === undefined || (Number.isFinite(p.leapX) && Number.isFinite(p.leapY))) &&
        (p.air === undefined || ['', 'up', 'hover', 'down', 'drillUp', 'drillDown', 'plane', 'chute'].includes(p.air)) &&
        (p.alt === undefined || (Number.isFinite(p.alt) && p.alt >= 0 && p.alt <= 1)) &&
        (p.vx === undefined || (Number.isFinite(p.vx) && Math.abs(p.vx) <= 2000 && Number.isFinite(p.vy) && Math.abs(p.vy) <= 2000)) &&
        (p.away === undefined || typeof p.away === 'boolean') &&
        (p.piloting === undefined || typeof p.piloting === 'boolean') &&
        (p.dashLeft === undefined || (Number.isInteger(p.dashLeft) && p.dashLeft >= 0 && p.dashLeft <= 4)) &&
        (p.poisonTime === undefined || (Number.isFinite(p.poisonTime) && p.poisonTime >= 0 && p.poisonTime <= 20)) &&
        (p.rest === undefined || (Number.isFinite(p.rest) && p.rest >= 0 && p.rest <= 10)) &&
        ['','shield','speed','triple','laser','seeker','rapid','ghost'].includes(p.power) && Number.isFinite(p.body)) &&
      (s.spears === undefined || (Array.isArray(s.spears) && s.spears.length <= 64 &&
        s.spears.every(sp => point(sp) && Number.isFinite(sp.a) && Number.isFinite(sp.ttl) &&
          (sp.ground === undefined || typeof sp.ground === 'boolean')))) &&
      (s.rings === undefined || (Array.isArray(s.rings) && s.rings.length <= 96 &&
        s.rings.every(r => point(r) && Number.isFinite(r.spin) && Number.isInteger(r.owner) && r.owner >= 0 && r.owner < pLen))) &&
      s.players.every(p => (p.orbit === undefined || (Number.isFinite(p.orbit) && p.orbit >= 0 && p.orbit <= 10)) &&
        (p.orbitA === undefined || Number.isFinite(p.orbitA))) &&
      Array.isArray(s.missiles) && s.missiles.length <= 24 && s.missiles.every(m => point(m) &&
        Number.isFinite(m.a) && Number.isFinite(m.age) && Number.isInteger(m.target) && m.target >= -1 && m.target < pLen &&
        (m.hp === undefined || (Number.isFinite(m.hp) && m.hp >= 0 && m.hp <= 20)) &&
        (m.maxHp === undefined || (Number.isFinite(m.maxHp) && m.maxHp >= 1 && m.maxHp <= 20))) &&
      Array.isArray(s.beams) && s.beams.length <= 24 && s.beams.every(b => Number.isFinite(b?.ttl) &&
        Array.isArray(b.points) && b.points.length >= 2 && b.points.length <= 32 && b.points.every(point)) &&
      (s.walls === undefined || (Array.isArray(s.walls) && s.walls.length < 3000 && s.walls.every(w =>
        point(w) && w.w > 0 && w.w <= 12800 && w.h > 0 && w.h <= 12800)));
  }

  const NET_ERRORS = ['network', 'socket-error', 'socket-closed', 'server-error', 'browser-incompatible'];
  const parse = body => { try { return typeof body === 'string' && body.length < 512 ? JSON.parse(body) : null; } catch { return null; } };

  class Net {
    constructor(onEvent, maxPlayers = 12) {
      this.emit = onEvent;
      this.maxPlayers = Math.max(2, Math.min(12, maxPlayers));
      this.gameMode = 'royale';
      this.team = 'A';      // host: own team in Đấu Đội
      this.teams = [];      // everyone's team, in roster order
      this.search = '';     // matchmaking: '', 'searching', 'waiting' or 'found'
      this.online = false;
      this.match = 0;
      this.played = 0;      // host: matches so far, so that no two have the same number
      this.quest = '';      // Hội Thợ Săn: the job (host)
      this.part = 0;        // and its chapter
      this.extra = 0;       // host: how many hunters of the guild come along, beyond what the job asks
      this.mates = [];      // host: which ones first
      this.guests = [];
      this.lobbyOpen = false;  // host: the match is in its waiting yard and takes newcomers
      this.closed = false;
      this.onExit = () => this.close();
    }

    get count() {
      return this.isHost ? this.guests.length + 1 : this.names?.length || 0;
    }

    host(name, tankId = 'red') {
      const code = randomId(6);
      this.tankId = tankId;
      this.open(code, name, true);
      queueMicrotask(() => {
        if (this.closed) return;
        this.roster();
        this.connect();
      });
      return code;
    }

    // opts.team asks for a team; opts.ticket is the pass matchmaking gave this party.
    join(code, name, tankId = 'red', opts = {}) {
      if (!/^[A-Z0-9]{6}$/.test(code)) return this.fail('missing');
      this.tankId = tankId;
      this.wantTeam = TEAMS.includes(opts.team) ? opts.team : '';
      this.ticket = typeof opts.ticket === 'string' ? opts.ticket.slice(0, 24) : '';
      this.open(code, name, false);
      this.deadline = setTimeout(() => this.fail('timeout'), 18000);
      if (this.channel) {
        this.channel.postMessage({ from: this.id, to: 'host', probe: true });
        this.dial = setTimeout(() => this.connect(), 220);
      } else this.connect();
    }

    open(code, name, isHost) {
      this.isHost = isHost;
      this.room = PREFIX + code;
      this.name = cleanName(name);
      this.id = isHost ? 'host' : randomId(16);
      window.addEventListener('pagehide', this.onExit);
      this.timer = setInterval(() => this.heartbeat(), 2000);
      try {
        this.channel = new BroadcastChannel(this.room);
        this.channel.onmessage = ({ data }) => this.localMessage(data);
      } catch { /* WebRTC works without local tab support. */ }
    }

    localMessage({ from, to, probe, found, body }) {
      if (this.closed || to !== this.id) return;
      if (this.isHost && probe) {
        this.channel.postMessage({ from: 'host', to: from, found: true });
      } else if (!this.isHost && found && !this.server && from === 'host') {
        clearTimeout(this.dial);
        this.hello({ local: from });
      } else if (this.isHost && body) {
        this.receive(this.guests.find(p => p.local === from) || { local: from }, body);
      } else if (this.server?.local === from && body) {
        this.receive(this.server, body);
      }
    }

    status(online) {
      if (this.closed) return;
      this.online = online;
      this.emit('online', online);
    }

    connect() {
      if (this.closed || this.server) return;
      let peer;
      try {
        peer = this.peer = new window.Peer(this.isHost ? this.room : PREFIX + this.id);
      } catch {
        if (this.isHost) this.status(false);
        else this.fail('offline');
        return;
      }
      const active = () => !this.closed && peer === this.peer;
      peer.on('open', () => {
        if (!active()) return;
        this.status(true);
        if (!this.isHost && !this.server) {
          const conn = peer.connect(this.room, { reliable: true, serialization: 'raw' });
          if (conn) this.wire(conn);
          else this.fail('offline');
        }
      });
      peer.on('connection', conn => {
        if (active() && this.isHost && conn.serialization === 'raw') this.wire(conn);
        else conn.close();
      });
      const lost = () => {
        if (!active()) return;
        this.status(false);
        if (!this.isHost) {
          if (!this.server) this.fail('offline');
          return;
        }
        clearTimeout(this.retry);
        this.retry = setTimeout(() => {
          if (!active() || peer.open) return;
          if (peer.destroyed) this.connect();
          else if (peer.disconnected) peer.reconnect();
        }, 5000);
      };
      peer.on('disconnected', lost);
      peer.on('error', err => {
        if (!active()) return;
        if (err.type === 'unavailable-id' && !this.match) this.fail('taken');
        else if (err.type === 'peer-unavailable' && !this.isHost && !this.server) this.fail('missing');
        else if (NET_ERRORS.includes(err.type)) lost();
      });
    }

    wire(conn) {
      const link = { conn };
      conn.on('open', () => {
        if (this.closed || this.server) return conn.close();
        if (!this.isHost) this.hello(link);
      });
      conn.on('data', body => this.receive(link, body));
      conn.on('close', () => this.drop(link));
      conn.on('error', () => this.drop(link));
    }

    hello(link) {
      this.server = link;
      link.seen = Date.now();
      this.send(link, { type: 'hello', name: this.name, tankId: this.tankId, team: this.wantTeam || undefined, ticket: this.ticket || undefined, ...cleanKit(this.kit) });
    }

    send(link, message) {
      const body = typeof message === 'string' ? message : JSON.stringify(message);
      if (link.local) this.channel.postMessage({ from: this.id, to: link.local, body });
      else if (link.conn.open) link.conn.send(body);
    }

    receive(link, body) {
      if (this.closed || typeof body !== 'string' || body.length > (this.isHost ? 512 : 1048576)) return;
      let packet;
      try { packet = JSON.parse(body); } catch { return; }
      if (!packet?.type) return;
      link.seen = Date.now();
      if (packet.type === 'bye') return this.drop(link, 'ended');
      if (this.isHost) {
        if (packet.type === 'hello' && !this.guests.includes(link) && this.match) {
          // Chạy Bo: while the match is in its waiting yard, a newcomer takes a bot's place.
          if (!this.lobbyOpen || this.gameMode !== 'royale' || this.names.length >= SEATS) {
            this.send(link, { type: 'reject', reason: this.lobbyOpen && this.gameMode === 'royale' ? 'full' : 'busy' });
            return;
          }
          this.seatGuest(link, packet);
        } else if (packet.type === 'hello' && !this.guests.includes(link)) {
          // A party matchmaking sent here has a ticket; while searching or waiting for that party,
          // nobody else gets in.
          const ticket = !!this.expect && typeof packet.ticket === 'string' && packet.ticket === this.expect.ticket;
          const busy = this.match || ((this.search || this.expect) && !ticket);
          if (busy || this.guests.length >= this.capacity() - 1) {
            this.send(link, { type: 'reject', reason: busy ? 'busy' : 'full' });
            return;
          }
          link.name = cleanName(packet.name);
          link.tankId = HEROES.includes(packet.tankId) ? packet.tankId : 'green';
          link.kit = cleanKit(packet);
          link.team = ticket ? 'B' : TEAMS.includes(packet.team) && this.teamCount(packet.team) < TEAM_SIZE ? packet.team : this.smallerTeam();
          this.guests.push(link);
          this.roster();
          if (ticket && ++this.expect.arrived >= this.expect.size) this.ready();
        } else if (packet.type === 'team' && !this.match && !this.search && !this.expect && this.guests.includes(link) &&
            TEAMS.includes(packet.team) && link.team !== packet.team && this.teamCount(packet.team) < TEAM_SIZE) {
          link.team = packet.team;
          this.roster();
        } else if (packet.type === 'hero' && !this.match && this.guests.includes(link) &&
            HEROES.includes(packet.tankId) && link.tankId !== packet.tankId) {
          link.tankId = packet.tankId;
          this.roster();
        } else if (packet.type === 'input' && this.match && this.match === packet.match && this.guests.includes(link)) {
          const input = {};
          for (const key of ['up', 'down', 'left', 'right', 'fire', 'skill', 'reload']) input[key] = packet[key] === true;
          if (Number.isFinite(packet.a)) input.a = packet.a % (2 * Math.PI);
          if (Number.isFinite(packet.moveA)) input.moveA = packet.moveA % (2 * Math.PI);
          if (Number.isFinite(packet.skillA)) input.skillA = packet.skillA % (2 * Math.PI);  // hold-to-aim Q
          if (Number.isFinite(packet.reach)) input.reach = Math.max(0, Math.min(1000, packet.reach));  // Lao Thủ landing distance
          if (Number.isSafeInteger(packet.seq) && packet.seq >= 0) input.seq = packet.seq;
          this.emit('input', { index: link.index, input });
        } else if (packet.type === 'act' && this.match && this.match === packet.match && this.guests.includes(link) && ['use', 'go', 'pick'].includes(packet.k)) {
          // A trip: uses what is in reach, has read line n, answers v to question n (tale.js).
          this.emit('act', { index: link.index, k: packet.k, n: Number.isInteger(packet.n) ? packet.n : -1, v: Number.isInteger(packet.v) ? packet.v : -1 });
        }
        return;
      }
      if (link !== this.server) return;
      if (packet.type === 'reject') return this.fail(packet.reason === 'full' ? 'full' : 'busy');
      if (packet.type === 'move' && /^[A-Z0-9]{6}$/.test(packet.code) && typeof packet.ticket === 'string') {
        // Matchmaking found a match: the whole party moves to the other party's room.
        return this.emit('move', { code: packet.code, ticket: packet.ticket.slice(0, 24) });
      }
      if (packet.type === 'roster' || packet.type === 'start') {
        if (!Array.isArray(packet.names) || packet.names.length > SEATS ||
            !Number.isInteger(packet.me) || packet.me < 1 || packet.me >= packet.names.length) return;
        clearTimeout(this.deadline);
        this.names = packet.names.map(cleanName);
        this.tanks = Array.isArray(packet.tanks) ? packet.tanks : this.names.map(() => 'green');
        this.gameMode = MODES.includes(packet.gameMode) ? packet.gameMode : 'royale';
        this.teams = Array.isArray(packet.teams) && packet.teams.length === this.names.length && packet.teams.every(t => TEAMS.includes(t))
          ? packet.teams : this.names.map((_, i) => TEAMS[i % 2]);
        this.search = ['searching', 'waiting', 'found'].includes(packet.search) ? packet.search : '';
        const kits = this.names.map((_, i) => cleanKit(Array.isArray(packet.kits) ? packet.kits[i] : null)), tier = Number.isInteger(packet.tier) ? Math.max(0, Math.min(8, packet.tier)) : 0;
        const info = { names: this.names, tanks: this.tanks, teams: this.teams, kits, tier, search: this.search, gameMode: this.gameMode, me: packet.me,
          quest: this.gameMode === 'explore' ? cleanQuest(packet.quest) : '', part: cleanPart(packet.part), crew: cleanCrew(packet.crew).slice(0, Math.max(0, PARTY - this.names.length)) };
        if (packet.type === 'roster' && packet.match === 0) this.match = 0, info.open = true;   // back in the room
        if (packet.type === 'start') {
          this.match = packet.match;
          this.walls = null;
          this.land = null;
          this.plan = null;
          this.scene = null;
          info.target = packet.target;
          info.match = Number.isSafeInteger(packet.match) ? packet.match : 1;
        }
        this.emit(packet.type, info);
      } else if (packet.type === 'state' && this.match && packet.match === this.match) {
        const s = packet.state, crawl = s?.mode === 'explore';
        // The rows of a trip come once each: they are kept even when this frame is no good.
        if (packet.scene !== undefined && !(this.scene ??= new Wire.Scene()).take(packet.scene)) return;
        if (!s || typeof s !== 'object') return;
        delete s.tale; delete s.party; if (s.dg) { delete s.dg.hunt; delete s.dg.trek; }
        if (packet.scene !== undefined) Wire.fatten(s.players);   // a trip leaves out what is blank
        if (crawl && !Dungeon.unpack(s)) return;
        if (!validFrame(s, this.names.length, !!this.scene)) return;
        const fresh = Array.isArray(s.walls);
        if (crawl) {
          // The rooms come with the walls; what is shut or broken now is in every frame.
          if (fresh !== !!s.plan) return;
          if (fresh) this.plan = s.plan;
          s.plan = this.plan;
          if (!s.plan || s.dg.room >= s.plan.rooms.length) return;
        }
        if (fresh) this.walls = s.walls, this.land = {terrain: s.terrain, landmarks: s.landmarks, portals: s.portals};
        if (!this.walls) return;
        s.walls = this.walls;
        s.terrain = this.land?.terrain;
        s.landmarks = this.land?.landmarks;
        s.portals = this.land?.portals;
        if (this.scene && !this.scene.fill(s)) return;
        s.players.forEach((p, i) => { p.name = i < this.names.length ? this.names[i] : p.team === 'mob' ? '' : cleanName(p.name); });
        if (crawl) Dungeon.sync(s, fresh); else if (s.tale) Dungeon.settle(s);
        this.emit('state', s);
      }
    }

    setMode(gameMode) {
      if (this.closed || !this.isHost || !MODES.includes(gameMode) || this.search || this.expect) return false;
      if (gameMode === 'team' && this.count > TEAM_SIZE * 2) return false;
      if (gameMode === 'explore' && this.count > PARTY) return false;
      this.gameMode = gameMode;
      if (gameMode === 'team') {
        // Too many on one side: deal everyone out again, A, B, A...
        if (TEAMS.some(t => this.teamCount(t) > TEAM_SIZE)) [this, ...this.guests].forEach((p, i) => { p.team = TEAMS[i % 2]; });
      }
      this.roster();
      return true;
    }

    // Hội Thợ Săn: the job for the whole party, and how many of the guild's own hunters come along.
    setQuest(id) {
      if (this.closed || !this.isHost || this.match || !cleanQuest(id) || globalThis.Quests.get(id).pair && this.count > 2) return false;
      this.quest = id;
      this.roster();
      return true;
    }
    setCrew(n) {
      if (this.closed || !this.isHost || this.match || !Number.isInteger(n)) return false;
      this.extra = Math.max(0, Math.min(PARTY - 1, n));
      this.roster();
      return true;
    }
    // Who the machine plays: as many as the job still needs or the host wants, heroes nobody has.
    crewNow() {
      if (this.gameMode !== 'explore' || !cleanQuest(this.quest)) return [];
      const two = this.pair(); if (two) return this.count > 1 ? [] : [two[1]];
      const taken = [this, ...this.guests].map(p => p.tankId || 'green'), many = Math.min(PARTY - this.count, Math.max(globalThis.Quests.seatsOf(this.quest) - this.count, this.extra));
      const from = this.room ? this.room.charCodeAt(this.room.length - 1) % HEROES.length : 0, rest = HEROES.map((_, k) => HEROES[(k + from) % HEROES.length]);
      return [...new Set([...this.mates, ...rest])].filter(id => HEROES.includes(id) && !taken.includes(id)).slice(0, Math.max(0, many));
    }

    // A story about two people (the opening): whoever sits here is one of them, the host the one they already look like.
    pair() {
      const two = this.gameMode === 'explore' && cleanQuest(this.quest) && globalThis.Quests.get(this.quest).pair; if (!two) return null;
      const mine = two.includes(this.tankId) ? this.tankId : this.guests[0] && two.includes(this.guests[0].tankId) ? two.find(id => id !== this.guests[0].tankId) : two[0]; return [mine, two.find(id => id !== mine)];
    }

    // Most players this room takes in its mode.
    capacity() {
      return this.gameMode === 'team' ? TEAM_SIZE * 2 : this.gameMode === 'explore' ? this.pair() ? 2 : PARTY : this.maxPlayers;
    }

    teamCount(team) {
      return [this, ...this.guests].filter(p => p.team === team).length;
    }

    smallerTeam() {
      return this.teamCount('B') < this.teamCount('A') ? 'B' : 'A';
    }

    // Đấu Đội: put player `index` (0 = host) on `team`, if it has room. Host only.
    setTeam(index, team) {
      const p = index === 0 ? this : this.guests[index - 1];
      if (this.closed || !this.isHost || this.match || this.search || this.expect || !p || !TEAMS.includes(team) ||
          p.team === team || this.teamCount(team) >= TEAM_SIZE) return false;
      p.team = team;
      this.roster();
      return true;
    }

    // Change hero while still in the room (not once a match has started).
    chooseHero(tankId) {
      if (this.closed || this.match || !HEROES.includes(tankId) || tankId === this.tankId) return false;
      this.tankId = tankId;
      if (this.isHost) this.roster();
      else if (this.server) this.send(this.server, { type: 'hero', tankId });
      return true;
    }

    // Đấu Đội: ask to play on `team` (the host's answer comes back in the roster).
    chooseTeam(team) {
      if (this.closed || !TEAMS.includes(team)) return false;
      if (this.isHost) return this.setTeam(0, team);
      if (!this.server || this.match) return false;
      this.send(this.server, { type: 'team', team });
      return true;
    }

    // Matchmaking for Đấu Đội: this room (one party of at most TEAM_SIZE, all on team A) looks for
    // another party. Each MATCH slot is tried in turn; a party waiting there sends back its room
    // code and a ticket, and this whole party moves there as team B ('move'). Nobody waiting: this
    // party waits on the first free slot itself ('ready' once the other party is in). Progress
    // comes as 'search' events: searching, waiting, found, failed, idle.
    findMatch() {
      if (this.gameMode === 'royale') return this.findRoyale();
      if (this.closed || !this.isHost || this.match || this.search || this.expect || this.gameMode !== 'team' ||
          this.count > TEAM_SIZE) return false;
      const search = this.searching = { token: randomId(8) };
      [this, ...this.guests].forEach(p => { p.team = 'A'; });
      this.searchState('searching');
      try {
        search.scanner = new window.Peer();
      } catch {
        this.searchFailed(search);
        return true;
      }
      search.scanner.on('open', () => this.looking(search) && this.scan(search, 0));
      search.scanner.on('error', err => {
        if (!this.looking(search)) return;
        if (err.type === 'peer-unavailable') search.next?.();  // nobody waits on that slot
        else if (NET_ERRORS.includes(err.type)) this.searchFailed(search);
      });
      return true;
    }

    looking(search) {
      return !this.closed && this.searching === search;
    }

    searchState(state) {
      this.search = state === 'failed' || state === 'idle' ? '' : state;
      this.roster();
      this.emit('search', { state });
    }

    scan(search, k) {
      if (!this.looking(search)) return;
      if (k >= SLOTS) return this.claim(search, 0);
      let done = false, conn = null;
      const next = () => {
        if (done || !this.looking(search)) return;
        done = true;
        clearTimeout(timer);
        conn?.close();
        this.scan(search, k + 1);
      };
      search.next = next;
      const timer = setTimeout(next, 4000);
      try {
        conn = search.scanner.connect(MATCH + k, { reliable: true, serialization: 'raw' });
      } catch { conn = null; }
      if (!conn) return next();
      conn.on('open', () => conn.send(JSON.stringify({ type: 'mm-hello', mode: 'team', size: this.count })));
      conn.on('data', body => {
        const packet = parse(body);
        if (done || !this.looking(search) || !packet) return;
        if (packet.type === 'mm-match' && /^[A-Z0-9]{6}$/.test(packet.code) && typeof packet.ticket === 'string') {
          done = true;
          clearTimeout(timer);
          this.matched(search, packet.code, packet.ticket.slice(0, 24));
        } else if (packet.type === 'mm-busy') next();
      });
      conn.on('close', next);
      conn.on('error', next);
    }

    // Nobody found: wait on slot k (or the next free one) for a party to come.
    claim(search, k) {
      if (!this.looking(search)) return;
      if (k >= SLOTS) {
        search.retry = setTimeout(() => this.scan(search, 0), 1000);
        return;
      }
      let peer;
      try {
        peer = search.waiter = new window.Peer(MATCH + k);
      } catch {
        this.searchFailed(search);
        return;
      }
      const mine = () => this.looking(search) && search.waiter === peer;
      peer.on('open', () => {
        if (!mine()) return peer.destroy();
        this.searchState('waiting');
        // On a later slot, look again now and then, so waiting parties end up meeting.
        if (k > 0) search.hop = setTimeout(() => {
          if (!mine()) return;
          peer.destroy();
          search.waiter = null;
          this.scan(search, 0);
        }, 8000);
      });
      peer.on('connection', conn => {
        if (conn.serialization !== 'raw') return conn.close();
        conn.on('data', body => this.offer(search, conn, parse(body)));
      });
      peer.on('error', err => {
        if (!mine()) return;
        if (err.type === 'unavailable-id') {
          peer.destroy();
          search.waiter = null;
          this.claim(search, k + 1);
        } else if (NET_ERRORS.includes(err.type)) this.searchFailed(search);
      });
    }

    // A party found this waiting one: send it here with a ticket, then wait for it ('ready').
    offer(search, conn, packet) {
      if (packet?.type !== 'mm-hello') return;
      const size = packet.size;
      if (!this.looking(search) || this.match || this.expect || packet.mode !== 'team' || !Number.isInteger(size) ||
          size < 1 || size > TEAM_SIZE || this.count > TEAM_SIZE) {
        conn.send(JSON.stringify({ type: 'mm-busy' }));
        return;
      }
      const ticket = randomId(12);
      this.expect = { ticket, size, arrived: 0 };
      this.expect.timer = setTimeout(() => this.ready(), 15000);  // late or lost players: bots fill in
      conn.send(JSON.stringify({ type: 'mm-match', code: this.room.slice(PREFIX.length), ticket }));
      this.endSearch(search, 1500);
      this.searchState('found');
    }

    // This party found one waiting: everyone moves to its room as team B. The host goes last, so
    // the 'move' messages are out before its room closes.
    matched(search, code, ticket) {
      this.endSearch(search, 300);
      this.searchState('found');
      for (const p of this.guests) this.send(p, { type: 'move', code, ticket });
      setTimeout(() => { if (!this.closed) this.emit('move', { code, ticket }); }, this.guests.length ? 400 : 0);
    }

    // The other party is in (or the wait is over): time to start.
    ready() {
      if (!this.expect || this.expect.fired || this.closed) return;
      this.expect.fired = true;
      clearTimeout(this.expect.timer);
      this.emit('ready', { size: this.count });
    }

    endSearch(search, delay = 0) {
      if (!search) return;
      clearTimeout(search.retry);
      clearTimeout(search.hop);
      search.next = null;
      const peers = [search.scanner, search.waiter];
      setTimeout(() => peers.forEach(p => p?.destroy()), delay);
      if (this.searching === search) this.searching = null;
    }

    searchFailed(search) {
      if (!this.looking(search)) return;
      this.endSearch(search);
      this.searchState('failed');
    }

    cancelSearch() {
      if (!this.searching) return false;
      this.endSearch(this.searching);
      this.searchState('idle');
      return true;
    }

    // Chạy Bo: seat a newcomer during the waiting yard. The app puts them in a bot's place
    // ('seat' answers true); they get the match start, everyone else the longer name list.
    seatGuest(link, packet) {
      link.name = cleanName(packet.name);
      link.tankId = HEROES.includes(packet.tankId) ? packet.tankId : 'green';
      link.team = 'A';
      link.index = this.names.length;
      if (this.emit('seat', { index: link.index, name: link.name, tankId: link.tankId }) !== true) {
        this.send(link, { type: 'reject', reason: 'busy' });
        return;
      }
      this.guests.push(link);
      this.names = [...this.names, link.name];
      this.tanks = [...this.tanks, link.tankId];
      this.teams = [...this.teams, 'A'];
      const info = { names: this.names, tanks: this.tanks, teams: this.teams, search: '', gameMode: this.gameMode, match: this.match };
      for (const p of this.guests) {
        this.send(p, p === link ? { type: 'start', ...info, me: p.index, target: this.target } : { type: 'roster', ...info, me: p.index });
      }
    }

    // Host: the waiting yard is open (or closed now). Closing it stops matchmaking sending people.
    setLobby(open) {
      open = !!open;
      if (open === this.lobbyOpen) return;
      this.lobbyOpen = open;
      if (!open && this.advert) {
        const peer = this.advert;
        this.advert = null;
        setTimeout(() => peer.destroy(), 1500);  // a 'mm-match' just sent still gets out
      }
    }

    // Matchmaking for Chạy Bo: look for a match still in its waiting yard with room for this
    // party, and move there; none: start this room's match now and wait in its yard for others.
    findRoyale() {
      if (this.closed || !this.isHost || this.match || this.search || this.count > SEATS) return false;
      const search = this.searching = { token: randomId(8) };
      this.searchState('searching');
      const alone = () => {
        if (!this.looking(search)) return;
        this.endSearch(search);
        this.search = '';
        this.start(1);
        this.advertise(0);  // only a match started by matchmaking takes in strangers
      };
      try {
        search.scanner = new window.Peer();
      } catch {
        alone();
        return true;
      }
      const scan = k => {
        if (!this.looking(search)) return;
        if (k >= ROYALE_SLOTS) return alone();
        let done = false, conn = null;
        const next = () => {
          if (done || !this.looking(search)) return;
          done = true;
          clearTimeout(timer);
          conn?.close();
          scan(k + 1);
        };
        search.next = next;
        const timer = setTimeout(next, 3500);
        try {
          conn = search.scanner.connect(ROYALE_MATCH + k, { reliable: true, serialization: 'raw' });
        } catch { conn = null; }
        if (!conn) return next();
        conn.on('open', () => conn.send(JSON.stringify({ type: 'mm-hello', mode: 'royale', size: this.count })));
        conn.on('data', body => {
          const packet = parse(body);
          if (done || !this.looking(search) || !packet) return;
          if (packet.type === 'mm-match' && /^[A-Z0-9]{6}$/.test(packet.code) && typeof packet.ticket === 'string') {
            done = true;
            clearTimeout(timer);
            this.matched(search, packet.code, packet.ticket.slice(0, 24));
          } else if (packet.type === 'mm-busy') next();
        });
        conn.on('close', next);
        conn.on('error', next);
      };
      search.scanner.on('open', () => this.looking(search) && scan(0));
      search.scanner.on('error', err => {
        if (!this.looking(search)) return;
        if (err.type === 'peer-unavailable') search.next?.();
        else if (NET_ERRORS.includes(err.type)) alone();
      });
      return true;
    }

    // While the waiting yard is open, wait on a free Chạy Bo slot and send parties that fit here.
    advertise(k) {
      if (this.closed || !this.isHost || !this.match || k >= ROYALE_SLOTS) return;
      let peer;
      try { peer = this.advert = new window.Peer(ROYALE_MATCH + k); } catch { return; }
      const mine = () => !this.closed && this.advert === peer;
      peer.on('connection', conn => {
        if (conn.serialization !== 'raw') return conn.close();
        conn.on('data', body => {
          const packet = parse(body);
          if (packet?.type !== 'mm-hello' || !mine()) return;
          const size = packet.size;
          const fits = packet.mode === 'royale' && Number.isInteger(size) && size >= 1 && this.lobbyOpen &&
            this.gameMode === 'royale' && this.names.length + size <= SEATS;
          conn.send(JSON.stringify(fits ? { type: 'mm-match', code: this.room.slice(PREFIX.length), ticket: randomId(12) } : { type: 'mm-busy' }));
        });
      });
      peer.on('error', err => {
        if (!mine()) return;
        if (err.type === 'unavailable-id') {
          peer.destroy();
          this.advert = null;
          this.advertise(k + 1);
        }
      });
    }

    roster(type = 'roster', target) {
      this.names = [this.name, ...this.guests.map(p => p.name)];
      this.tanks = this.pair()?.slice(0, 1 + this.guests.length) || [this.tankId || 'red', ...this.guests.map(p => p.tankId || 'green')];
      this.teams = [this.team, ...this.guests.map(p => p.team || 'A')];
      const kits = [this, ...this.guests].map(p => cleanKit(p.kit)), tier = this.kit?.tier || 0;
      const info = { names: this.names, tanks: this.tanks, teams: this.teams, kits, tier, search: this.search, gameMode: this.gameMode, me: 0, quest: this.gameMode === 'explore' ? cleanQuest(this.quest) : '', part: cleanPart(this.part), crew: this.crewNow(), open: !this.match };
      if (type === 'start') Object.assign(info, { target, match: this.match });
      this.guests.forEach((p, i) => {
        p.index = i + 1;
        this.send(p, { type, ...info, me: p.index, match: this.match });
      });
      this.emit(type, info);
    }

    // Đấu Đội, Chạy Bo and Hầm Ngục can start with nobody else in the room: bots take the places.
    start(target = 5) {
      if (this.closed || !this.isHost || (!this.guests.length && !['team', 'royale', 'explore'].includes(this.gameMode))) return false;
      if (this.searching) this.endSearch(this.searching);
      if (this.expect) clearTimeout(this.expect.timer);
      this.expect = null;
      this.search = '';
      this.match = ++this.played;
      this.target = target;
      this.roster('start', target);
      return true;
    }

    // The match is over: back to the room, with whoever is still there, open to newcomers.
    reopen() {
      if (this.closed || !this.isHost || !this.match) return false;
      this.match = 0;
      this.setLobby(false);
      this.roster();
      return true;
    }

    sendState(state) {
      if (this.closed || !this.isHost || !this.match) return;
      // Ordered delivery lets us send the maze once per round. Skip intermediate
      // frames when the network is congested, but never skip the final result.
      // A trip's story and things go as rows, each guest only what changed for them (wire.js).
      const trip = state.tale || state.dg?.hunt;
      let full, partial, small, rows;
      const slim = () => small ??= trip ? Wire.slim(state.plan ? Dungeon.pack(state) : state) : state.plan ? Dungeon.pack(state) : state;   // monsters as lists of numbers
      const encode = value => JSON.stringify({ type: 'state', match: this.match, state: value }, roundNumbers);
      for (const p of this.guests) {
        if (state.phase !== 'end' && p.conn?.dataChannel?.bufferedAmount > 8192) continue;
        const fresh = p.match !== this.match || p.round !== state.round;
        if (p.match !== this.match) p.scene = {};
        const scene = trip ? ',"scene":' + Wire.changes(rows ??= Wire.table(state), p.scene) + '}' : '}';
        const body = fresh ? full ??= encode(slim()) : partial ??= encode({ ...slim(), walls: undefined, terrain: undefined, landmarks: undefined, portals: undefined, plan: undefined });
        this.send(p, scene === '}' ? body : body.slice(0, -1) + scene);
        if (fresh) {
          p.match = this.match;
          p.round = state.round;
        }
      }
    }

    sendInput(input) {
      if (this.closed || !this.server || !this.match) return;
      this.send(this.server, { ...input, type: 'input', match: this.match });
    }

    // k: 'use', 'go' (line n is read) or 'pick' (answer v to question n).
    sendAct(k, n = -1, v = -1) {
      if (this.closed || !this.server || !this.match) return;
      this.send(this.server, { type: 'act', match: this.match, k, n, v });
    }

    heartbeat() {
      const links = this.isHost ? [...this.guests] : this.server ? [this.server] : [];
      for (const p of links) {
        if (Date.now() - p.seen > 16000) this.drop(p);
        else this.send(p, { type: 'ping' });
      }
    }

    drop(link, reason = 'lost') {
      if (this.closed) return;
      if (link === this.server) return this.fail(reason);
      const i = this.guests.indexOf(link);
      if (i === -1) return;
      this.guests.splice(i, 1);
      link.conn?.close();
      if (this.match) this.emit('disconnect', link.index);
      else this.roster();
    }

    fail(reason) {
      if (this.closed) return;
      this.close();
      this.emit('error', messages[reason]);
    }

    close() {
      if (this.closed) return;
      this.closed = true;
      this.endSearch(this.searching);
      this.advert?.destroy();
      if (this.expect) clearTimeout(this.expect.timer);
      clearTimeout(this.deadline);
      clearTimeout(this.retry);
      clearTimeout(this.dial);
      clearInterval(this.timer);
      window.removeEventListener('pagehide', this.onExit);
      for (const p of this.guests) this.send(p, { type: 'bye' });
      if (this.server) this.send(this.server, { type: 'bye' });
      this.channel?.close();
      this.peer?.destroy();
    }
  }
  window.Net = Net;
})();
