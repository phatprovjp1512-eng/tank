// Hành Trình: what a player keeps between runs of Hầm Ngục. One plain object in this browser's
// storage, read and written by app.js; the rules are here and have no screen and no clock.
//
// Every run pays, lost ones too. Coins (Đồng Cổ) open more ways to play (talents that may turn up,
// meals with a price, looks for the inn), never a stronger start. Goals wait for you: they do not
// run out, there is nothing daily, nothing random is sold and nothing costs real money.
// See .claude/skills/tank-rush-camp/SKILL.md.
(() => {
  'use strict';
  const {TALENTS, MEALS, TIERS} = globalThis.DungeonTalents, {FLOORS, DEEDS, DEFS} = globalThis.DungeonBosses;
  const FOLK_IDS = ['bep', 'tho', 'thu'], HEROES = ['red', 'green', 'hunter', 'engineer', 'blade', 'puppeteer', 'knight', 'chakram'], BOSSES = FLOORS.flat();
  const MAX = 1e6, whole = (v, hi = MAX) => Number.isInteger(v) && v >= 0 ? Math.min(v, hi) : 0;
  const list = (v, ok) => Array.isArray(v) ? [...new Set(v.filter(ok))] : [];
  const bits = n => { let k = 0; for (; n; n &= n - 1) k++; return k; };

  // ---- Things to buy or earn -----------------------------------------------------------------------
  // Pets walk behind you and do nothing else.
  const PETS = {
    meo: {name: 'Mèo Mướp', text: 'Ngủ mười tám tiếng một ngày', cost: 20},
    vit: {name: 'Vịt Nón Lá', text: 'Đi đâu cũng đi hàng một', cost: 30},
    coc: {name: 'Cóc Tía', text: 'Ngồi im cũng thấy oai', cost: 40},
    nhotcon: {name: 'Nhớt Mồ Côi', text: 'Hạ Vua Nhớt 3 lần', boss: 'vua', times: 3},
    nghecon: {name: 'Nghê Con', text: 'Hạ Nghê Đá 3 lần', boss: 'nghe', times: 3}
  };
  // What Cụ Rùa sells for the inn. Only looks.
  const DECOR = {
    den: {name: 'Dây Đèn Lồng', text: 'Treo ngang sảnh', cost: 15},
    hoa: {name: 'Chậu Hoa Giấy', text: 'Bốn chậu ở bốn góc', cost: 15},
    tham: {name: 'Thảm Thổ Cẩm', text: 'Trải quanh bếp lửa', cost: 20},
    tranh: {name: 'Tranh Gà Đàn', text: 'Treo cạnh cửa hầm', cost: 25},
    trong: {name: 'Trống Cơm', text: 'Đứng cạnh gõ được', cost: 30},
    ca: {name: 'Bể Cá Vàng', text: 'Ba con, con nào cũng béo', cost: 40},
    cau: {name: 'Câu Đối Đỏ', text: 'Hai vế hai bên cửa hầm', cost: 45},
    lan: {name: 'Đầu Lân', text: 'Múa một mình mỗi khi bạn về', cost: 60}
  };
  // Titles of a hero: 1 point a boss, 2 more for a whole run.
  const RANKS = [[0, 'Người Mới'], [2, 'Quen Đường'], [7, 'Thạo Hầm'], [15, 'Cứng Tay'], [30, 'Lão Làng'], [50, 'Huyền Thoại Của Hội']];

  // ---- Goals ------------------------------------------------------------------------------------------
  // Three at a time. add(run): how much this run adds. ok(j): whether it can be asked for yet.
  // `who`: a hero is drawn with it, and it only counts with that hero.
  const has = bit => run => run.deeds.filter(d => d[1] & bit).length;
  const GOALS = {
    quai: {name: 'Quét Hầm', text: 'Hạ 80 quái', need: 80, dong: 12, add: r => r.kills},
    phong: {name: 'Chân Đi Không Mỏi', text: 'Dọn sạch 18 phòng', need: 18, dong: 12, add: r => r.cleared},
    trum: {name: 'Thợ Săn Trùm', text: 'Hạ 4 trùm', need: 4, dong: 16, add: r => r.deeds.length},
    chuong: {name: 'Đầy Ngực', text: 'Được 5 huy chương trùm', need: 5, dong: 16, add: r => r.deeds.reduce((n, d) => n + bits(d[1] & ~1), 0)},
    bai: {name: 'Đọc Vị', text: 'Hạ 1 trùm bằng đúng điểm yếu của nó (huy chương Đúng Bài)', need: 1, dong: 15, add: has(8)},
    nhanh: {name: 'Vội Về Ăn Cơm', text: 'Hạ 1 trùm trước khi hết giờ', need: 1, dong: 12, add: has(2)},
    vung: {name: 'Không Ai Ngã', text: 'Hạ 2 trùm mà cả đội không ai gục trong trận', need: 2, dong: 15, add: has(4)},
    kheo: {name: 'Như Múa', text: 'Hạ 1 trùm mà mỗi người trúng không quá 3 đòn', need: 1, dong: 20, add: has(16)},
    cuu: {name: 'Bạn Tốt', text: 'Dìu bạn dậy 3 lần', need: 3, dong: 12, add: r => r.saves},
    tai: {name: 'Đa Tài', text: 'Cầm 9 Tài Lẻ trong một chuyến', need: 1, dong: 12, add: r => r.perks.length >= 9 ? 1 : 0},
    hop: {name: 'Ăn Ý', text: 'Có 2 cặp Tài Lẻ hợp nhau trong một chuyến', need: 1, dong: 15, add: r => r.pairs >= 2 ? 1 : 0},
    divat: {name: 'Đồ Của Trùm', text: 'Mang 2 di vật của trùm', need: 2, dong: 12, add: r => r.perks.filter(id => TALENTS[id].boss).length},
    tuong: {name: 'Đổi Gió', text: 'Dọn 7 phòng với', need: 7, dong: 16, who: true, add: r => r.cleared},
    an: {name: 'Có Thực Mới Vực Được Đạo', text: 'Ăn ở bếp rồi hạ 1 trùm', need: 1, dong: 12, ok: j => j.folk.includes('bep'), add: r => r.meal !== 'khong' ? r.deeds.length : 0},
    dai: {name: 'Lì', text: 'Hạ 2 trùm trong một chuyến mà bạn không gục', need: 1, dong: 16, add: r => r.falls === 0 && r.deeds.length >= 2 ? 1 : 0},
    sau: {name: 'Xuống Tận Đáy', text: 'Đặt chân tới Lăng Mộ Cổ', need: 1, dong: 12, add: r => r.floor >= 3 ? 1 : 0},
    het: {name: 'Đi Đến Nơi', text: 'Phá đảo Hầm Ngục 1 lần', need: 1, dong: 25, ok: j => j.best.floor >= 2, add: r => r.won ? 1 : 0},
    giau: {name: 'Tiết Kiệm', text: 'Kết thúc chuyến đi với 40 xu trong túi', need: 1, dong: 12, add: r => r.coins >= 40 ? 1 : 0},
    bac: {name: 'Leo Bậc', text: 'Hạ 2 trùm ở Bậc cao nhất bạn mở', need: 2, dong: 20, ok: j => j.tier > 0, add: (r, j) => r.tier >= j.tier ? r.deeds.length : 0}
  };
  const goalText = g => GOALS[g.k].text + (g.p ? ' ' + (globalThis.Journey.heroName?.(g.p) || g.p) : '');

  const fresh = () => ({v: 1, dong: 0, earned: 0, runs: 0, wins: 0, tier: 0, lvl: 0, best: {floor: 0, tier: 0, time: 0, chain: 0},
    folk: [], open: [], meals: [], meal: 'khong', pets: [], pet: '', decor: [], met: {}, heroes: {}, goals: [], done: 0, swaps: 1, last: [], told: []});

  // Whatever is in storage (or in a file somebody edited) becomes a whole, sound object.
  function load(text) {
    let raw;
    try { raw = typeof text === 'string' ? JSON.parse(text) : text; } catch { raw = null; }
    const j = fresh();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return deal(j);
    for (const k of ['dong', 'earned', 'runs', 'wins', 'done']) j[k] = whole(raw[k]);
    j.tier = whole(raw.tier, TIERS.length - 1); j.lvl = Math.min(j.tier, whole(raw.lvl)); j.swaps = whole(raw.swaps, 1);
    for (const k of ['floor', 'tier', 'time', 'chain']) j.best[k] = whole(raw.best?.[k]);
    j.folk = list(raw.folk, id => FOLK_IDS.includes(id));
    j.open = list(raw.open, id => TALENTS[id]?.cost);
    j.meals = list(raw.meals, id => MEALS[id]?.cost);
    j.pets = list(raw.pets, id => Object.hasOwn(PETS, id)); j.pet = j.pets.includes(raw.pet) ? raw.pet : '';
    j.decor = list(raw.decor, id => Object.hasOwn(DECOR, id));
    j.told = list(raw.told, id => typeof id === 'string' && id.length < 24).slice(0, 60);
    j.last = list(raw.last, Number.isInteger).slice(-12);
    for (const k of BOSSES) if (raw.met?.[k]) { const q = raw.met[k]; j.met[k] = {seen: Math.max(1, whole(q.seen)), won: whole(q.won), bits: whole(q.bits, 31), secs: whole(q.secs)}; }
    for (const id of HEROES) if (raw.heroes?.[id]) { const q = raw.heroes[id]; j.heroes[id] = {runs: whole(q.runs), wins: whole(q.wins), boss: whole(q.boss), kills: whole(q.kills)}; }
    j.goals = (Array.isArray(raw.goals) ? raw.goals : []).filter((g, k, all) => g && Object.hasOwn(GOALS, g.k) && all.findIndex(q => q?.k === g.k) === k && (!GOALS[g.k].who || HEROES.includes(g.p)))
      .slice(0, 3).map(g => ({k: g.k, n: Math.min(whole(g.n), GOALS[g.k].need - 1), ...(GOALS[g.k].who ? {p: g.p} : {})}));
    j.meal = mealOpen(j, raw.meal) ? raw.meal : 'khong';
    return deal(j);
  }
  const text = j => JSON.stringify(j);

  // Fills the board up to three goals, none of them the kind that is on it or in `not`.
  function deal(j, not = [], random = Math.random) {
    while (j.goals.length < 3) {
      const pool = Object.keys(GOALS).filter(k => !j.goals.some(g => g.k === k) && !not.includes(k) && (!GOALS[k].ok || GOALS[k].ok(j)));
      // The first board is the gentle one.
      const k = !j.runs && !j.done ? ['quai', 'phong', 'trum'].find(q => pool.includes(q)) || pool[0] : pool[Math.floor(random() * pool.length)], g = {k, n: 0};
      if (GOALS[k].who) {   // somebody you have played least
        const least = [...HEROES].sort((a, b) => (j.heroes[a]?.runs || 0) - (j.heroes[b]?.runs || 0)).slice(0, 4);
        g.p = least[Math.floor(random() * least.length)];
      }
      j.goals.push(g);
    }
    return j;
  }
  // One goal changed for another, once a run.
  function swap(j, k, random) {
    const at = j.goals.findIndex(g => g.k === k);
    if (at < 0 || j.swaps < 1) return false;
    j.goals.splice(at, 1); j.swaps--; deal(j, [k], random);
    j.goals.splice(at, 0, j.goals.pop());
    return true;
  }

  const mealOpen = (j, id) => Object.hasOwn(MEALS, id || '') && (!MEALS[id].need || j.folk.includes(MEALS[id].need)) && (!MEALS[id].cost || j.meals.includes(id));
  const rank = (j, id) => {
    const h = j.heroes[id], n = h ? h.boss + 2 * h.wins : 0, k = RANKS.findLastIndex(q => n >= q[0]);
    return {k, n, name: RANKS[k][1], next: RANKS[k + 1]?.[0] || 0};
  };

  // Buying: a talent for the pool, a meal, a pet, something for the inn. False when it cannot be.
  function price(j, kind, id) {
    if (kind === 'tai') return TALENTS[id]?.cost && j.folk.includes('tho') && !j.open.includes(id) ? TALENTS[id].cost : 0;
    if (kind === 'mon') return MEALS[id]?.cost && j.folk.includes('bep') && !j.meals.includes(id) ? MEALS[id].cost : 0;
    if (kind === 'thu') return PETS[id]?.cost && j.folk.includes('thu') && !j.pets.includes(id) ? PETS[id].cost : 0;
    if (kind === 'do') return DECOR[id]?.cost && !j.decor.includes(id) ? DECOR[id].cost : 0;
    return 0;
  }
  function buy(j, kind, id) {
    const cost = price(j, kind, id);
    if (!cost || j.dong < cost) return false;
    j.dong -= cost;
    ({tai: j.open, mon: j.meals, thu: j.pets, do: j.decor})[kind].push(id);
    if (kind === 'thu') j.pet = id;
    if (kind === 'mon') j.meal = id;
    return true;
  }
  // The cheapest thing that is still closed: what to save for.
  function next(j) {
    const all = [...Object.keys(TALENTS).map(id => ['tai', id, TALENTS[id].name]), ...Object.keys(MEALS).map(id => ['mon', id, MEALS[id].name]), ...Object.keys(PETS).map(id => ['thu', id, PETS[id].name]), ...Object.keys(DECOR).map(id => ['do', id, DECOR[id].name])];
    return all.map(([kind, id, name]) => ({kind, id, name, cost: price(j, kind, id)})).filter(q => q.cost).sort((a, b) => a.cost - b.cost)[0] || null;
  }

  // What the next run is made of, for new Engine(..., {trip}).
  function trip(j) {
    return {tier: j.lvl, open: [...j.open], lost: FOLK_IDS.filter(id => !j.folk.includes(id)),
      // One boss of the pair not met yet: that one. Otherwise either.
      bosses: FLOORS.map(pair => { const left = pair.filter(k => !j.met[k]); return left.length === 1 ? left[0] : ''; })};
  }

  // The run of hero `me`, read off the last state of the match (the same for host and guests).
  function read(s, me, meal = 'khong') {
    const d = s.dg, p = s.players[me], [kills = 0, , saves = 0, falls = 0] = d.stats?.[me] || [];
    const perks = [...(p.perks || [])], once = [...new Set(perks)];
    const room = s.plan?.rooms.findIndex(r => r.k === 'boss') ?? -1;
    return {id: d.run, won: d.result === 'thang', floor: d.floor, cleared: d.cleared, tier: d.tier, secs: Math.round(d.total), deeds: d.deeds.map(q => [...q]), saved: d.saved, coins: d.coins,
      hero: p.tankId, kills, saves, falls, perks, pairs: once.reduce((n, id, k) => n + globalThis.DungeonTalents.partners(id, once.slice(0, k)).length, 0), meal,
      boss: room >= 0 && +d.seen[room] >= 2 ? s.plan.boss : ''};
  }
  // A boss beaten: its page in the book, and the little one that follows you home after so many.
  function beaten(j, [kind, got, secs], news) {
    const m = j.met[kind] ??= {seen: 0, won: 0, bits: 0, secs: 0};
    m.seen++; m.won++; m.bits |= got; if (secs) m.secs = m.secs ? Math.min(m.secs, secs) : secs;
    for (const [id, pet] of Object.entries(PETS)) if (pet.boss === kind && m.won >= pet.times && !j.pets.includes(id)) { j.pets.push(id); news.push({k: 'thu', id, text: pet.name + ' theo bạn về Hội'}); }
  }
  // What every trip moves, wherever it went: the count and the title of the hero, the three goals.
  function legend(j, run) {
    const h = j.heroes[run.hero] ??= {runs: 0, wins: 0, boss: 0, kills: 0}, before = rank(j, run.hero).k;
    j.runs++; h.runs++; h.kills += run.kills; h.boss += run.deeds.length;
    return before;   // the title before this trip
  }
  function follow(j, run, before, pay, news, random) {
    // Goals: what moved, what is done. A finished one makes room for a new one.
    const goals = j.goals.map(g => {
      const G = GOALS[g.k], from = g.n;
      if (!g.p || g.p === run.hero) g.n = Math.min(G.need, g.n + Math.max(0, Math.round(G.add(run, j))));
      return {k: g.k, p: g.p, name: G.name, text: goalText(g), from, to: g.n, need: G.need, dong: G.dong, done: g.n >= G.need};
    });
    for (const g of goals) if (g.done) { j.done++; pay('Việc đang treo: ' + g.name, g.dong); }
    j.goals = j.goals.filter(g => g.n < GOALS[g.k].need);
    j.swaps = 1;
    deal(j, goals.filter(g => g.done).map(g => g.k), random);
    const after = rank(j, run.hero);
    if (after.k > before) news.push({k: 'danh', id: run.hero, text: after.name});
    return goals;
  }
  // A trip of the guild that is not the old dungeon: no rooms, no floors, no level. run: what read()
  // gives, or a part of it (the island has no monsters). The caller pays for the job itself.
  function stroll(j, run, random) {
    run = {won: false, coins: 0, deeds: [], kills: 0, saves: 0, falls: 0, perks: [], pairs: 0, meal: 'khong', ...run, floor: 0, cleared: 0, tier: 0};
    const paid = [], news = [], pay = (text, n) => { if (n > 0) { paid.push({text, n}); j.dong = Math.min(MAX, j.dong + n); j.earned = Math.min(MAX, j.earned + n); } };
    const before = legend(j, run);
    for (const d of run.deeds) beaten(j, d, news);
    return {goals: follow(j, run, before, pay, news, random), paid, news};
  }
  // Writes one run into the journey, once. Returns the receipt: lines of what it paid and news.
  function record(j, run, random) {
    if (j.last.includes(run.id)) return null;
    j.last = [...j.last, run.id].slice(-12);
    const paid = [], news = [], pay = (text, n) => { if (n > 0) { paid.push({text, n}); j.dong = Math.min(MAX, j.dong + n); j.earned = Math.min(MAX, j.earned + n); } };
    const extra = 1 + 0.1 * run.tier, before = legend(j, run), h = j.heroes[run.hero];
    pay('Dọn ' + run.cleared + ' phòng', Math.round(run.cleared * extra));
    run.deeds.forEach(([kind, got, secs], k) => {
      const m = j.met[kind], first = !m?.won, more = got & ~(m?.bits || 0) & ~1;
      pay('Hạ ' + DEFS[kind].name + (first ? ' (lần đầu)' : ''), Math.round((8 + 3 * k) * extra) + (first ? 6 : 0));
      for (const [n, d] of DEEDS.entries()) if (more >> n & 1) { pay('Huy chương ' + d.name + ' · ' + DEFS[kind].name, 4); news.push({k: 'chuong', id: kind, text: d.name + ' · ' + DEFS[kind].name}); }
      beaten(j, [kind, got, secs], news);
    });
    if (run.boss && !run.deeds.some(d => d[0] === run.boss)) (j.met[run.boss] ??= {seen: 0, won: 0, bits: 0, secs: 0}).seen++;
    if (FOLK_IDS.includes(run.saved) && !j.folk.includes(run.saved)) { j.folk.push(run.saved); news.push({k: 'nguoi', id: run.saved, text: ''}); pay('Cứu người về quán', 6); }
    else if (run.saved) pay('Cứu một người lạc', 4);
    if (run.won) {
      j.wins++; h.wins++; pay('Phá đảo', Math.round(12 * extra));
      if (run.tier >= j.tier && j.tier < TIERS.length - 1) { j.tier = run.tier + 1; j.lvl = j.tier; news.push({k: 'bac', id: String(j.tier), text: 'Bậc ' + j.tier + ' · ' + TIERS[j.tier].name}); }
      if (run.tier > j.best.tier || run.tier === j.best.tier && (!j.best.time || run.secs < j.best.time)) { j.best.time = run.secs; j.best.tier = run.tier; }
    }
    j.best.floor = Math.max(j.best.floor, run.floor);
    const goals = follow(j, run, before, pay, news, random);
    return {paid, total: paid.reduce((n, q) => n + q.n, 0), news, goals, next: next(j)};
  }

  globalThis.Journey = {PETS, DECOR, RANKS, GOALS, FOLK_IDS, BOSSES, HEROES, fresh, load, text, deal, swap, goalText, mealOpen, rank, price, buy, next, trip, read, record, stroll, bits, heroName: null};
})();
