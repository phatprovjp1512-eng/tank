'use strict';
// The boards and counters of the inn as HTML, and the receipt after a run. Nothing here changes the
// journey: buttons carry data-do="..." and app.js does it. See camp.js, journey.js.
(() => {
const {TALENTS, MEALS, TIERS, PAIRS} = DungeonTalents, {DEFS, FLOORS, DEEDS} = DungeonBosses, J = Journey;
const NAMES = {bep: 'Bác Bếp Mập', tho: 'Cô Thợ Rèn', thu: 'Thằng Bé Chăn Thú'}, HOME = {bep: 'Bếp đỏ lửa lại: ăn một món trước khi đi.', tho: 'Xưởng mở cửa: rèn Tài Lẻ mới bằng Đồng Cổ.', thu: 'Chuồng thú mở cửa: nuôi một con đi theo bạn.'};
const url = (key, make) => cache[key] ??= (make()?.toDataURL() || ''), cache = {};
const pic = (src, cls = '') => src ? '<img alt="" class="px ' + cls + '" src="' + src + '">' : '';
const icon = id => pic(Arena.talentIcon(id));
const trophy = (kind, stone) => pic(url('t' + kind + stone, () => Arena.camp.statue(kind, stone)?.el), 'boss');
const thing = name => pic(url('d' + name, () => Arena.camp.thing(name)?.el));
function sheetCell(key, id, col) {
  return pic(url(key + id, () => {
    const s = Arena.camp.loaded(key), row = s?.info.rowOrder.indexOf(id) ?? -1;
    if (row < 0) return null;
    const {cellW: w, cellH: h} = s.info, el = Object.assign(document.createElement('canvas'), {width: w, height: h});
    el.getContext('2d').drawImage(s.img, col * w, row * h, w, h, 0, 0, w, h);
    return el;
  }));
}
// A plate for each meal: boxes on a 24 x 20 grid, a dark line round them.
const dish = id => pic(url('m' + id, () => Arena.dungeonKit.canvas(24, 20, (c, box) => {
  const bowl = (y, w, main, light, dark) => { [0, 0, 1, 2, 4].forEach((q, k) => { const x = 12 - w / 2 + q, n = w - q * 2; box(main, x, y + k, n, 1); box(light, x + 1, y + k, 2, 1); box(dark, x + n - 3, y + k, 3, 1); }); box(dark, 8, y + 5, 8, 1); };
  const steam = (...at) => at.forEach(([x, y]) => { box('#cfc6e8', x, y, 1, 2); box('#cfc6e8', x + 1, y + 2, 1, 2); });
  const food = {
    khong() { box('#aeb6cc', 2, 12, 20, 3); box('#dfe5f2', 3, 11, 18, 2); box('#8b93ab', 6, 15, 12, 2); box('#aeb6cc', 7, 12, 10, 1); for (let k = 0; k < 12; k++) { box('#d39a52', 5 + k, 9 - Math.floor(k / 2), 1, 1); box('#a86a34', 6 + k, 4 + Math.floor(k / 2.4), 1, 1); } },
    xoi() { box('#3f8a46', 1, 14, 22, 3); box('#64b45a', 2, 13, 18, 2); box('#2c6238', 14, 16, 8, 1); [[8, 8, 4], [6, 12, 5], [5, 14, 6], [4, 16, 7], [4, 16, 8], [3, 18, 9], [3, 18, 10], [3, 18, 11], [3, 18, 12]].forEach(([x, w, y]) => { box('#d8452e', x, y, w, 1); box('#9c2622', x + w - 4, y, 4, 1); }); for (const [x, y] of [[9, 5], [7, 7], [12, 6], [10, 9], [6, 10], [14, 8], [13, 11], [8, 12], [17, 10], [4, 12], [16, 12]]) box('#ffa07a', x, y, 2, 1); box('#f3e2b8', 11, 7, 3, 1); box('#f3e2b8', 7, 9, 3, 1); },
    ot() { [[15, 5, 5], [13, 6, 6], [11, 7, 7], [9, 8, 8], [7, 8, 9], [6, 8, 10], [5, 7, 11], [4, 6, 12], [3, 5, 13], [2, 4, 14], [2, 3, 15]].forEach(([x, w, y]) => { box('#e0342a', x, y, w, 1); box('#ff8a6a', x + 1, y, 2, 1); box('#97201f', x + w - 2, y, 2, 1); }); box('#4a9a48', 16, 4, 5, 2); box('#7ccf62', 17, 4, 2, 1); box('#4a9a48', 19, 2, 2, 2); box('#2f6a38', 20, 1, 2, 2); },
    tra() { steam([8, 1], [13, 0]); box('#3c6f9c', 4, 7, 14, 9); box('#7fb8dc', 5, 7, 2, 8); box('#274c74', 15, 7, 3, 9); box('#274c74', 6, 16, 10, 1); box('#5a3016', 5, 7, 12, 2); box('#8a5226', 6, 7, 6, 1); for (const x of [7, 10, 13]) box('#dfeef8', x, 11, 2, 2); box('#3c6f9c', 18, 9, 3, 1); box('#3c6f9c', 20, 10, 1, 3); box('#3c6f9c', 18, 13, 3, 1); },
    banh() { box('#d98a3c', 2, 8, 20, 4); box('#f0b25e', 4, 6, 16, 3); box('#ffd894', 5, 6, 5, 1); for (const x of [8, 12, 16]) { box('#a85c22', x, 6, 1, 3); } box('#64b45a', 2, 11, 20, 1); for (const x of [3, 7, 12, 17]) box('#8fdc6a', x, 11, 2, 1); box('#e0342a', 5, 12, 3, 1); box('#f6eccb', 9, 12, 5, 1); box('#e0342a', 15, 12, 4, 1); box('#c0742e', 3, 13, 18, 3); box('#8e5020', 4, 16, 16, 1); box('#f7d76d', 16, 2, 5, 5); box('#fff4b8', 17, 2, 2, 1); box('#af7625', 18, 4, 1, 1); },
    chao() { steam([7, 0], [12, 1], [16, 0]); bowl(10, 20, '#e8e2f0', '#ffffff', '#a59fbe'); box('#fff6df', 3, 8, 18, 2); box('#e9d9b4', 14, 9, 6, 1); for (const [x, y] of [[6, 8], [10, 9], [13, 8], [17, 8]]) box('#5fb850', x, y, 2, 1); box('#c43a34', 4, 12, 15, 1); for (let k = 0; k < 5; k++) box('#d39a52', 18 + k, 7 - k, 1, 2); },
    lau() { box('#c9322a', 3, 6, 18, 2); box('#ff7a3a', 4, 6, 10, 1); box('#7ccf62', 5, 4, 4, 2); box('#f6eccb', 10, 4, 3, 3); box('#ff9a7a', 14, 4, 4, 2); box('#ffd84a', 8, 5, 2, 1); box('#98a0b2', 2, 8, 20, 5); box('#d5dbe8', 3, 8, 3, 4); box('#5b6278', 18, 8, 4, 5); box('#5b6278', 4, 13, 16, 1); box('#98a0b2', 0, 8, 2, 2); box('#5b6278', 22, 8, 2, 2); for (const [x, h] of [[7, 3], [10, 5], [13, 4], [16, 3]]) { box('#ff7a22', x, 19 - h, 2, h); box('#ffd15a', x, 17, 2, 2); } }
  }[id];
  food();
  // The dark line: every empty dot next to a painted one.
  const px = c.getImageData(0, 0, 24, 20), full = (x, y) => x >= 0 && y >= 0 && x < 24 && y < 20 && px.data[(y * 24 + x) * 4 + 3] > 0, edge = [];
  for (let y = 0; y < 20; y++) for (let x = 0; x < 24; x++) if (!full(x, y) && (full(x - 1, y) || full(x + 1, y) || full(x, y - 1) || full(x, y + 1))) edge.push([x, y]);
  edge.forEach(([x, y]) => box('#14101d', x, y, 1, 1));
})), 'food');
const purse = j => '<p class="purse-line"><i class="dong"></i><b>' + j.dong + '</b> Đồng Cổ</p>';
const buy = (j, kind, id, cost) => '<button type="button" data-do="mua" data-kind="' + kind + '" data-id="' + id + '"' + (j.dong < cost ? ' disabled' : '') + '><i class="dong"></i>' + cost + (j.dong < cost ? ' · thiếu ' + (cost - j.dong) : '') + '</button>';
const card = (art, title, text, foot, cls = '') => '<div class="inn-card ' + cls + '"><span class="inn-art">' + art + '</span><div><strong>' + title + '</strong><p>' + text + '</p>' + foot + '</div></div>';
const mmss = v => Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0');

// Choosing who to be. kit: [picture, name, what it does] for the attack and for Q, in plain words.
const KIT = {
  red: {tag: 'Bắn xa, lăn né', kit: [['gun', 'Súng lục', 'Giữ để bắn, đạn nảy tường. Năm viên một băng.'], ['roll', 'Lăn Né', 'Lăn xuyên qua đạn, lăn xong súng đầy lại.']]},
  green: {tag: 'Bắn xa, lăn né', kit: [['gun', 'Tiểu liên', 'Giữ để bắn, đạn nảy tường. Năm viên một băng.'], ['roll', 'Lăn Né', 'Lăn xuyên qua đạn, lăn xong súng đầy lại.']]},
  hunter: {tag: 'Chém gần, ném xa', kit: [['javelin', 'Lao', 'Nhấp để chém. Giữ để gồng, thả ra là ném.'], ['leap', 'Thiên Thương Giáng', 'Bay lên trời, bấm Q nữa để đâm xuống.']]},
  engineer: {tag: 'Nổ diện rộng', kit: [['orb', 'Cầu điện', 'Bốn quả một băng, chạm là nổ.'], ['drone', 'Lái Drone', 'Đứng yên lái drone bắn, bấm Q nữa cho nó nổ.']]},
  blade: {tag: 'Áp sát', kit: [['swords', 'Song kiếm', 'Ba nhát liền, nhát ba xoay tròn chém rơi đạn.'], ['dash', 'Ảnh Bộ', 'Lướt hai lần, lần ba về lại chỗ cũ.']]},
  puppeteer: {tag: 'Gọi rối', kit: [['knife', 'Dao', 'Nhấp để chém gần. Giữ rồi thả để ném.'], ['puppet', 'Lên Dây', 'Gọi rối đánh cùng 20 giây. Q nữa để lao vào.']]},
  knight: {tag: 'Chắn đạn', kit: [['sword', 'Kiếm khí', 'Ba nhát, nhát ba chém ra một luồng thẳng.'], ['guard', 'Khiên', 'Hứng đạn 4 giây, hứng càng nhiều nổ càng to.']]},
  chakram: {tag: 'Ném rồi bay về', kit: [['rings', 'Vòng đao', 'Hai vòng, ném đi tự quay về, khỏi nạp.'], ['orbit', 'Hộ Thân', 'Ba vòng xoay chặn đạn, bấm Q nữa để ném ra.']]}
};
const go = (id, text, cls = '', more = '') => '<button type="button" data-go="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + more + '>' + text + '</button>';
// Everybody in sight: what to do, and a short cut to whoever you were last time.
const choose = (last, touch, runs) => go('truoc', '‹', 'turn', ' aria-label="Tướng bên trái"') + '<p><b>' + (touch ? 'Chạm' : 'Bấm') + ' vào một tướng để chọn</b><small>' + (runs ? 'Chuyến thứ ' + (runs + 1) + ' · mọi người vẫn đợi' : 'Mỗi người đánh một kiểu, cứ xem hết đã') + '</small><small class="drag">Kéo ngang để xem hết quán</small></p>' + go('sau', '›', 'turn', ' aria-label="Tướng bên phải"') + (last ? go('cu', 'Vẫn đi với ' + last, 'same') : '');
// One of them, close up. st: name and colour; body: the numbers of the engine; open: can be taken.
function hero(j, st, body, open = true) {
  const {tag, kit} = KIT[st.id] || {tag: '', kit: []}, h = j.heroes[st.id], move = body.move || 1, r = J.rank(j, st.id);
  const row = (name, share, value, color) => '<div><span>' + name + '</span><i class="gauge"><i style="width:' + Math.round(Math.min(1, share) * 100) + '%;background:' + color + '"></i></i><b>' + value + '</b></div>';
  return '<div class="head">' + go('truoc', '‹', 'turn', ' aria-label="Tướng bên trái"') + '<div><h3 style="color:' + st.accent + '">' + st.name + '</h3><small>' + tag + ' · đang ' + Camp.JOBS[st.id].job + '</small></div>' + go('sau', '›', 'turn', ' aria-label="Tướng bên phải"') + '</div>' +
    '<div class="body">' + row('Máu', body.hp / 120, body.hp, '#5fd35a') + row('Giáp', body.armor / 60, body.armor, '#8fd3ff') + row('Chạy', (move - .6) / .5, move > 1.04 ? 'nhanh' : move < .96 ? 'chậm' : 'vừa', '#ffcf40') + '</div>' +
    '<ul>' + kit.map(([icon, name, text], k) => '<li><canvas width="24" height="24" data-art="' + icon + '"></canvas><div><strong>' + (k ? '<kbd>Q</kbd>' : '') + name + '</strong><span>' + text + '</span></div></li>').join('') + '</ul>' +
    '<p class="past"><b>' + r.name + '</b>' + (h?.runs ? ' · ' + h.runs + ' chuyến' + (h.wins ? ', ' + h.wins + ' lần tới đáy' : '') : ' · chưa đi chuyến nào') + '</p>' +
    '<div class="foot">' + go('lai', 'Xem cả quán') + go('chon', open ? 'Chọn ' + st.name : 'Sắp mở', 'yellow', open ? '' : ' disabled') + '</div>';
}

// The way down: how hard, what was eaten, who waits there, who comes along.
function gate(j) {
  const chips = TIERS.map((t, k) => '<button type="button" data-do="bac" data-id="' + k + '" class="tier' + (k === j.lvl ? ' on' : '') + '"' + (k > j.tier ? ' disabled title="Phá đảo Bậc ' + (k - 1) + ' để mở"' : ' title="' + t.name + '"') + '>' + k + '</button>').join('');
  const rules = j.lvl ? '<ul class="rules">' + TIERS.slice(1, j.lvl + 1).map(t => '<li><b>' + t.name + '</b> ' + t.text + '</li>').join('') + '</ul>' : '<p class="note">Bậc 0: hầm như mọi ngày.' + (j.tier ? '' : ' Phá đảo để mở Bậc 1.') + '</p>';
  const meals = Object.keys(MEALS).filter(id => J.mealOpen(j, id));
  const food = meals.length > 1 ? '<div class="chips" role="group" aria-label="Món ăn">' + meals.map(id => '<button type="button" data-do="an" data-id="' + id + '" class="chip' + (j.meal === id ? ' on' : '') + '">' + dish(id) + MEALS[id].name + '</button>').join('') + '</div><p class="note"><b class="good">' + MEALS[j.meal].good + '</b> · <b class="bad">' + MEALS[j.meal].bad + '</b></p>' : '';
  const route = '<div class="route">' + FLOORS.map((pair, k) => '<span><small>Tầng ' + (k + 1) + '</small>' + pair.map(id => trophy(id, !j.met[id]?.won)).join('<i>hoặc</i>') + '</span>').join('') + '</div>';
  return route + '<div class="gate"><section><h3>Bậc khó</h3><div class="chips">' + chips + '</div>' + rules + (j.lvl ? '<p class="note">Đồng Cổ nhận thêm ' + j.lvl * 10 + '%</p>' : '') + '</section>' +
    (food ? '<section><h3>Ăn gì trước khi đi</h3>' + food + '</section>' : '<section><h3>Nhắc nhau</h3><p class="note">Cửa khoá tới khi phòng sạch quái. Vệt đỏ dưới đất: bước ra ngoài.</p><p class="note">Bạn gục: đứng cạnh vài giây là bạn dậy. Cả đội gục mới thua.</p></section>') + '</div>' +
    '<div class="dungeon-go"><button class="yellow" id="dungeon-mates">Đi cùng 2 đồng đội máy</button><button class="match-btn" id="dungeon-room">Rủ bạn bè (tạo phòng)</button><button id="dungeon-solo">Đi một mình</button></div>';
}

function bosses(j) {
  return '<div class="inn-grid two">' + J.BOSSES.map(id => {
    const m = j.met[id], d = DEFS[id], floor = FLOORS.findIndex(p => p.includes(id)) + 1, relics = Object.values(TALENTS).filter(t => t.boss === id);
    if (!m) return card(trophy(id, true), '???', 'Ở tầng ' + floor + '. Chưa ai gặp mà về kể lại.', '', 'dim');
    const medals = '<span class="medals">' + DEEDS.slice(1).map((q, k) => '<i class="' + (m.bits >> k + 1 & 1 ? 'on' : '') + '" title="' + q.name + ': ' + q.text + '">' + q.name + '</i>').join('') + '</span>';
    return card(trophy(id, !m.won), d.name + ' <small>' + d.title + '</small>', '<b class="tip">Bài:</b> ' + d.tip,
      (m.won ? '<p class="note">Hạ ' + m.won + ' lần · nhanh nhất ' + mmss(m.secs) + '</p>' + medals + '<p class="note">Di vật: ' + relics.map(t => '<b>' + t.name + '</b>').join(', ') + '</p>' : '<p class="note bad">Tầng ' + floor + ' · gặp ' + m.seen + ' lần, chưa hạ được</p>'));
  }).join('') + '</div><p class="note">' + DEEDS.slice(1).map(q => '<b>' + q.name + '</b>: ' + q.text.toLowerCase()).join(' · ') + '</p>';
}

const bar = (from, to, need) => '<span class="bar"><i style="width:' + to / need * 100 + '%"></i><b style="width:' + from / need * 100 + '%"></b></span>';
function jobs(j) {
  return '<p>Ba việc một lúc. Xong việc nào trả Đồng Cổ việc đó, không hết hạn.</p><div class="jobs">' + j.goals.map(g => { const G = J.GOALS[g.k];
    return '<div class="job"><div><strong>' + G.name + '</strong><p>' + J.goalText(g) + '</p>' + bar(g.n, g.n, G.need) + '</div><span class="pay"><i class="dong"></i>' + G.dong + '<small>' + g.n + '/' + G.need + '</small></span>' + (j.swaps ? '<button type="button" data-do="doi" data-id="' + g.k + '" class="small-text">Đổi việc</button>' : '') + '</div>'; }).join('') + '</div>' +
    '<p class="note">' + (j.swaps ? 'Đổi được 1 việc cho tới chuyến sau.' : 'Đã đổi việc. Đi một chuyến rồi đổi tiếp.') + '</p>' +
    '<div class="stats"><span><b>' + j.runs + '</b>chuyến</span><span><b>' + j.wins + '</b>phá đảo</span><span><b>' + j.done + '</b>việc xong</span><span><b>' + j.earned + '</b>Đồng Cổ đã kiếm</span>' + (j.best.time ? '<span><b>' + mmss(j.best.time) + '</b>nhanh nhất · Bậc ' + j.best.tier + '</span>' : '') + '</div>';
}

function kitchen(j) {
  return purse(j) + '<p>Mỗi chuyến ăn một món. Món nào cũng được cái này mất cái kia.</p><div class="inn-grid two">' + Object.entries(MEALS).map(([id, m]) => {
    const open = J.mealOpen(j, id), on = j.meal === id;
    return card(dish(id), m.name, '<b class="good">' + m.good + '</b><br><b class="bad">' + m.bad + '</b>', open ? '<button type="button" data-do="an" data-id="' + id + '"' + (on ? ' disabled' : '') + '>' + (on ? 'Đang chọn' : 'Ăn món này') + '</button>' : buy(j, 'mon', id, m.cost), (on ? 'on' : '') + ' plain');
  }).join('') + '</div>';
}

function forge(j) {
  const list = Object.keys(TALENTS).filter(id => TALENTS[id].cost);
  return purse(j) + '<p>Rèn xong thì Tài Lẻ đó có thể xuất hiện dưới hầm. Thêm cách chơi, không thêm máu.</p><div class="inn-grid two">' + list.map(id => { const t = TALENTS[id], got = j.open.includes(id), mates = PAIRS.filter(p => p.includes(id)).map(p => TALENTS[p[0] === id ? p[1] : p[0]].name);
    return card(icon(id), t.name, t.text + (mates.length ? '<br><small>Hợp với ' + mates.join(', ') + '</small>' : ''), got ? '<em class="done">Đã rèn</em>' : buy(j, 'tai', id, t.cost), got ? 'on' : ''); }).join('') + '</div>' +
    '<h3>Sổ tay: những cặp hợp nhau</h3><div class="pairs">' + PAIRS.map(([a, b, name]) => '<span title="' + TALENTS[a].name + ' + ' + TALENTS[b].name + '">' + icon(a) + icon(b) + '<b>' + name + '</b></span>').join('') + '</div>';
}

function pets(j) {
  return purse(j) + '<p>Chúng đi theo bạn cả dưới hầm. Không đánh nhau, không cản đường.</p><div class="inn-grid two">' + Object.entries(J.PETS).map(([id, p]) => {
    const got = j.pets.includes(id), on = j.pet === id;
    return card(sheetCell('thu', id, got ? 0 : 0), p.name, p.boss && !got ? p.text + ' (' + Math.min(p.times, j.met[p.boss]?.won || 0) + '/' + p.times + ')' : p.boss ? 'Tự theo về' : p.text,
      got ? '<button type="button" data-do="dat" data-id="' + (on ? '' : id) + '">' + (on ? 'Cho nghỉ' : 'Dắt đi') + '</button>' : p.boss ? '' : buy(j, 'thu', id, p.cost), (on ? 'on' : '') + (got || !p.boss ? '' : ' dim'));
  }).join('') + '</div>';
}

function stall(j) {
  const art = {den: 'den', hoa: 'hoa', tham: '', tranh: 'tranh', trong: 'trong', ca: 'ca', cau: 'cau', lan: 'lan'};
  return purse(j) + '<p>Đồ bày trong quán. Đẹp thôi, không mạnh thêm.</p><div class="inn-grid two">' + Object.entries(J.DECOR).map(([id, d]) =>
    card(art[id] ? thing(art[id]) : '<span class="rug"></span>', d.name, d.text, j.decor.includes(id) ? '<em class="done">Đã bày</em>' : buy(j, 'do', id, d.cost), j.decor.includes(id) ? 'on' : '')).join('') + '</div>';
}

// After a run: what it paid, line by line, the jobs that moved, who came home, what to save for.
function receipt(r, j) {
  if (!r) return '';
  const news = r.news.filter(n => n.k !== 'chuong').map(n => n.k === 'nguoi' ? sheetCell('nguoi', n.id, 6) + '<div><strong>' + NAMES[n.id] + ' đã về quán!</strong><p>' + HOME[n.id] + '</p></div>' :
    n.k === 'thu' ? sheetCell('thu', n.id, 0) + '<div><strong>' + n.text + '</strong><p>Tới chuồng thú để dắt đi.</p></div>' :
    n.k === 'bac' ? '<span class="rank">' + n.id + '</span><div><strong>Mở ' + n.text + '</strong><p>' + TIERS[+n.id].text + '. Chọn ở cửa hầm.</p></div>' :
    '<span class="rank">★</span><div><strong>' + J.heroName(n.id) + ': ' + n.text + '</strong><p>Danh hiệu mới, ghi dưới tên trong quán.</p></div>').map(h => '<div class="news">' + h + '</div>').join('');
  const lines = r.paid.map((q, k) => '<li style="--k:' + k + '"><span>' + q.text + '</span><b>+' + q.n + '</b></li>').join('');
  const goals = r.goals.map(g => '<div class="job' + (g.done ? ' done' : g.to > g.from ? ' moved' : '') + '"><div><strong>' + g.name + '</strong><p>' + g.text + '</p>' + bar(g.from, g.to, g.need) + '</div><span class="pay">' + (g.done ? 'Xong!' : g.to + '/' + g.need) + '</span></div>').join('');
  const next = r.next ? '<p class="next">Đang để dành: <b>' + r.next.name + '</b> <span class="bar"><i style="width:' + Math.min(100, j.dong / r.next.cost * 100) + '%"></i></span> ' + Math.min(j.dong, r.next.cost) + '/' + r.next.cost + (j.dong >= r.next.cost ? ' · đủ rồi!' : '') + '</p>' : '';
  return news + '<div class="receipt"><section><h3>Đồng Cổ mang về</h3><ul>' + (lines || '<li><span>Chưa dọn được phòng nào</span><b>0</b></li>') + '</ul><p class="sum"><i class="dong"></i>+' + r.total + ' <small>có ' + j.dong + '</small></p></section><section><h3>Việc đang làm</h3><div class="jobs">' + goals + '</div></section></div>' + next;
}
globalThis.CampUI = {gate, bosses, jobs, kitchen, forge, pets, stall, receipt, NAMES, choose, hero};
})();
