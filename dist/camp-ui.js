'use strict';
// The boards and counters of the inn as HTML, and the receipt after a run. Nothing here changes the
// journey: buttons carry data-do="..." and app.js does it. See camp.js, journey.js.
(() => {
const {MEALS, TIERS} = DungeonPrep, {DEFS, FLOORS, DEEDS} = DungeonBosses, J = Journey;
const NAMES = {bep: 'Bác Bếp Mập', tho: 'Cô Thợ Rèn', thu: 'Thằng Bé Chăn Thú'}, HOME = {bep: 'Bếp đỏ lửa lại: ăn một món trước khi đi.', tho: 'Lò rèn đỏ lửa lại. Ghé xưởng nói chuyện với cô ấy.', thu: 'Chuồng thú mở cửa: nuôi một con đi theo bạn.'};
const url = (key, make) => cache[key] ??= (make()?.toDataURL() || ''), cache = {};
const pic = (src, cls = '') => src ? '<img alt="" class="px ' + cls + '" src="' + src + '">' : '';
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
// ten: the name one was given and what it means (skill tank-rush-names).
const KIT = {
  red: {ten: ['Hoài Nam', 'nhớ về phương Nam'], tag: 'Bắn xa, lăn né', kit: [['gun', 'Súng lục', 'Giữ để bắn, đạn nảy tường. Năm viên một băng.'], ['roll', 'Lăn Né', 'Lăn xuyên qua đạn, lăn xong súng đầy lại.']]},
  green: {ten: ['Hoài An', 'mong được bình yên'], tag: 'Bắn xa, lăn né', kit: [['gun', 'Tiểu liên', 'Giữ để bắn, đạn nảy tường. Năm viên một băng.'], ['roll', 'Lăn Né', 'Lăn xuyên qua đạn, lăn xong súng đầy lại.']]},
  hunter: {ten: ['Vân Thương', 'ngọn thương từ trên mây'], tag: 'Chém gần, ném xa', kit: [['javelin', 'Lao', 'Nhấp để chém. Giữ để gồng, thả ra là ném.'], ['leap', 'Thiên Thương Giáng', 'Bay lên trời, bấm Q nữa để đâm xuống.']]},
  engineer: {ten: ['Thiết Yến', 'chim én bằng sắt'], tag: 'Nổ diện rộng', kit: [['orb', 'Cầu điện', 'Bốn quả một băng, chạm là nổ.'], ['drone', 'Lái Drone', 'Đứng yên lái drone bắn, bấm Q nữa cho nó nổ.']]},
  blade: {ten: ['Nguyệt Ảnh', 'bóng trăng'], tag: 'Áp sát', kit: [['swords', 'Song kiếm', 'Ba nhát liền, nhát ba xoay tròn chém rơi đạn.'], ['dash', 'Ảnh Bộ', 'Lướt hai lần, lần ba về lại chỗ cũ.']]},
  puppeteer: {ten: ['Mộc Linh', 'linh hồn trong gỗ'], tag: 'Gọi rối', kit: [['knife', 'Dao', 'Nhấp để chém gần. Giữ rồi thả để ném.'], ['puppet', 'Lên Dây', 'Gọi rối đánh cùng 20 giây. Q nữa để lao vào.']]},
  knight: {ten: ['Kiên Sơn', 'ngọn núi vững'], tag: 'Chắn đạn', kit: [['sword', 'Kiếm khí', 'Ba nhát, nhát ba chém ra một luồng thẳng.'], ['guard', 'Khiên', 'Hứng đạn 4 giây, hứng càng nhiều nổ càng to.']]},
  chakram: {ten: ['Hồi Phong', 'cơn gió quay về'], tag: 'Ném rồi bay về', kit: [['rings', 'Vòng đao', 'Hai vòng, ném đi tự quay về, khỏi nạp.'], ['orbit', 'Hộ Thân', 'Ba vòng xoay chặn đạn, bấm Q nữa để ném ra.']]}
};
const go = (id, text, cls = '', more = '') => '<button type="button" data-go="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + more + '>' + text + '</button>';
// Everybody in sight: what to do, and a short cut to whoever you were last time.
const choose = (last, touch, runs) => go('truoc', '‹', 'turn', ' aria-label="Tướng bên trái"') + '<p><b>' + (touch ? 'Chạm' : 'Bấm') + ' vào một tướng để chọn</b><small>' + (runs ? 'Chuyến thứ ' + (runs + 1) + ' · mọi người vẫn đợi' : 'Mỗi người đánh một kiểu, cứ xem hết đã') + '</small><small class="drag">Kéo ngang để xem hết quán</small></p>' + go('sau', '›', 'turn', ' aria-label="Tướng bên phải"') + (last ? go('cu', 'Vẫn đi với ' + last, 'same') : '');
// One of them, close up. st: name and colour; body: the numbers of the engine; open: can be taken.
function hero(j, st, body, open = true) {
  const {ten, tag, kit} = KIT[st.id] || {tag: '', kit: []}, h = j.heroes[st.id], move = body.move || 1, r = J.rank(j, st.id);
  const row = (name, share, value, color) => '<div><span>' + name + '</span><i class="gauge"><i style="width:' + Math.round(Math.min(1, share) * 100) + '%;background:' + color + '"></i></i><b>' + value + '</b></div>';
  return '<div class="head">' + go('truoc', '‹', 'turn', ' aria-label="Tướng bên trái"') + '<div><h3 style="color:' + st.accent + '">' + st.name + '</h3>' + (ten ? '<small class="ten">Tên <b>' + ten[0] + '</b>, nghĩa là ' + ten[1] + '</small>' : '') + '<small>' + tag + ' · đang ' + Camp.JOBS[st.id].job + '</small></div>' + go('sau', '›', 'turn', ' aria-label="Tướng bên phải"') + '</div>' +
    '<div class="body">' + row('Máu', body.hp / 120, body.hp, '#5fd35a') + row('Giáp', body.armor / 60, body.armor, '#8fd3ff') + row('Chạy', (move - .6) / .5, move > 1.04 ? 'nhanh' : move < .96 ? 'chậm' : 'vừa', '#ffcf40') + '</div>' +
    '<ul>' + kit.map(([icon, name, text], k) => '<li><canvas width="24" height="24" data-art="' + icon + '"></canvas><div><strong>' + (k ? '<kbd>Q</kbd>' : '') + name + '</strong><span>' + text + '</span></div></li>').join('') + '</ul>' +
    '<p class="past"><b>' + r.name + '</b>' + (h?.runs ? ' · ' + h.runs + ' chuyến' + (h.wins ? ', ' + h.wins + ' lần tới đáy' : '') : ' · chưa đi chuyến nào') + '</p>' +
    '<div class="foot">' + go('lai', 'Xem cả quán') + go('chon', open ? 'Chọn ' + st.name : 'Sắp mở', 'yellow', open ? '' : ' disabled') + '</div>';
}

// How hard the old dungeon is, for whoever has been to the bottom of it: nobody else has a choice yet.
function levels(j) {
  if (!j.tier) return '';
  const chips = TIERS.map((t, k) => '<button type="button" data-do="bac" data-id="' + k + '" class="tier' + (k === j.lvl ? ' on' : '') + '"' + (k > j.tier ? ' disabled title="Phá đảo Bậc ' + (k - 1) + ' để mở"' : ' title="' + t.name + '"') + '>' + k + '</button>').join('');
  const rules = j.lvl ? '<ul class="rules">' + TIERS.slice(1, j.lvl + 1).map(t => '<li><b>' + t.name + '</b> ' + t.text + '</li>').join('') + '</ul>' : '<p class="note">Bậc 0: hầm như mọi ngày.</p>';
  return '<div class="levels"><p class="ask">Bậc khó' + (j.lvl ? ' · Đồng Cổ nhận thêm ' + j.lvl * 10 + '%' : '') + '</p><div class="chips">' + chips + '</div>' + rules + '</div>';
}

function bosses(j) {
  return '<div class="inn-grid two">' + J.BOSSES.map(id => {
    const m = j.met[id], d = DEFS[id], floor = FLOORS.findIndex(p => p.includes(id)) + 1;
    if (!m) return card(trophy(id, true), '???', 'Ở tầng ' + floor + '. Bạn chưa gặp.', '', 'dim');
    const medals = '<span class="medals">' + DEEDS.slice(1).map((q, k) => '<i class="' + (m.bits >> k + 1 & 1 ? 'on' : '') + '" title="' + q.name + ': ' + q.text + '">' + q.name + '</i>').join('') + '</span>';
    return card(trophy(id, !m.won), d.name + ' <small>' + d.title + '</small>', '<b class="tip">Bài:</b> ' + d.tip,
      (m.won ? '<p class="note">Hạ ' + m.won + ' lần · nhanh nhất ' + mmss(m.secs) + '</p>' + medals : '<p class="note bad">Tầng ' + floor + ' · gặp ' + m.seen + ' lần, chưa hạ được</p>'));
  }).join('') + '</div><p class="note">' + DEEDS.slice(1).map(q => '<b>' + q.name + '</b>: ' + q.text.toLowerCase()).join(' · ') + '</p>';
}

const bar = (from, to, need) => '<span class="bar"><i style="width:' + to / need * 100 + '%"></i><b style="width:' + from / need * 100 + '%"></b></span>';
function jobs(j) {
  const nhat = Quests.diary(j.guild);
  return (nhat.length ? '<div class="news nhat"><div><strong>Nhật ký</strong><p>' + nhat.join('<br>') + '</p></div></div>' : '') + '<p>Ba việc một lúc. Xong việc nào trả Đồng Cổ việc đó, không hết hạn.</p><div class="jobs">' + j.goals.map(g => { const G = J.GOALS[g.k];
    return '<div class="job"><div><strong>' + G.name + '</strong><p>' + J.goalText(g) + '</p>' + bar(g.n, g.n, G.need) + '</div><span class="pay"><i class="dong"></i>' + G.dong + '<small>' + g.n + '/' + G.need + '</small></span>' + (j.swaps ? '<button type="button" data-do="doi" data-id="' + g.k + '" class="small-text">Đổi việc</button>' : '') + '</div>'; }).join('') + '</div>' +
    '<p class="note">' + (j.swaps ? 'Đổi được 1 việc cho tới chuyến sau.' : 'Đã đổi việc. Đi một chuyến rồi đổi tiếp.') + '</p>' +
    '<div class="stats"><span><b>' + j.runs + '</b>chuyến</span><span><b>' + j.wins + '</b>chuyến xong</span><span><b>' + j.done + '</b>việc xong</span><span><b>' + j.earned + '</b>Đồng Cổ đã kiếm</span>' + (j.best.time ? '<span><b>' + mmss(j.best.time) + '</b>nhanh nhất · Bậc ' + j.best.tier + '</span>' : '') + '</div>';
}

function kitchen(j) {
  return purse(j) + '<p>Mỗi chuyến ăn một món. Món nào cũng được cái này mất cái kia.</p><div class="inn-grid two">' + Object.entries(MEALS).map(([id, m]) => {
    const open = J.mealOpen(j, id), on = j.meal === id;
    return card(dish(id), m.name, '<b class="good">' + m.good + '</b><br><b class="bad">' + m.bad + '</b>', open ? '<button type="button" data-do="an" data-id="' + id + '"' + (on ? ' disabled' : '') + '>' + (on ? 'Đang chọn' : 'Ăn món này') + '</button>' : buy(j, 'mon', id, m.cost), (on ? 'on' : '') + ' plain');
  }).join('') + '</div>';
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

// What is new after a trip, and how far the goals on the wall got.
function tidings(news) {
  return news.filter(n => n.k !== 'chuong').map(n => n.k === 'nguoi' ? sheetCell('nguoi', n.id, 6) + '<div><strong>' + NAMES[n.id] + ' đã về Hội!</strong><p>' + HOME[n.id] + '</p></div>' :
    n.k === 'thu' ? sheetCell('thu', n.id, 0) + '<div><strong>' + n.text + '</strong><p>Tới chuồng thú để dắt đi.</p></div>' :
    n.k === 'bac' ? '<span class="rank">' + n.id + '</span><div><strong>Mở ' + n.text + '</strong><p>' + TIERS[+n.id].text + '. Chọn ở cổng, khi nhận việc U Minh Địa Lao.</p></div>' :
    '<span class="rank">★</span><div><strong>' + J.heroName(n.id) + ': ' + n.text + '</strong><p>Danh hiệu mới, ghi dưới tên trong Hội.</p></div>').map(h => '<div class="news">' + h + '</div>').join('');
}
const moved = goals => goals.map(g => '<div class="job' + (g.done ? ' done' : g.to > g.from ? ' moved' : '') + '"><div><strong>' + g.name + '</strong><p>' + g.text + '</p>' + bar(g.from, g.to, g.need) + '</div><span class="pay">' + (g.done ? 'Xong!' : g.to + '/' + g.need) + '</span></div>').join('');
// After a run: what it paid, line by line, the jobs that moved, who came home, what to save for.
function receipt(r, j) {
  if (!r) return '';
  const lines = r.paid.map((q, k) => '<li style="--k:' + k + '"><span>' + q.text + '</span><b>+' + q.n + '</b></li>').join('');
  const goals = moved(r.goals);
  const next = r.next ? '<p class="next">Đang để dành: <b>' + r.next.name + '</b> <span class="bar"><i style="width:' + Math.min(100, j.dong / r.next.cost * 100) + '%"></i></span> ' + Math.min(j.dong, r.next.cost) + '/' + r.next.cost + (j.dong >= r.next.cost ? ' · đủ rồi!' : '') + '</p>' : '';
  return tidings(r.news) + '<div class="receipt"><section><h3>Đồng Cổ mang về</h3><ul>' + (lines || '<li><span>Chưa dọn được phòng nào</span><b>0</b></li>') + '</ul><p class="sum"><i class="dong"></i>+' + r.total + ' <small>có ' + j.dong + '</small></p></section><section><h3>Việc đang làm</h3><div class="jobs">' + goals + '</div></section></div>' + next;
}
// ---- Hội Thợ Săn: the desk of Cô Mận, a job in full, the gate, the slip after a trip ------------------
const LOOK = {nhapmon: ['#c9d3c0', '#5d6b74'], mo: ['#5a6c96', '#8fa0c0'], ho: ['#7fc0b0', '#3a6a5a'], mui: ['#8a98c8', '#2a3a68'], dong: ['#e0b860', '#6a8a3a'], rung: ['#4d8a4a', '#1b3f2a'], dam: ['#3f7d6e', '#1a3b3c'], samac: ['#d0a860', '#8c5633'], nhot: ['#8c86c0', '#bf5c84'], duong: ['#7aa858', '#5a4a30'], bien: ['#3d7fb0', '#102650'], lang: ['#d08a50', '#3a2e50'], phu: ['#4a5a8a', '#1b1a2c'], guong: ['#7a70b8', '#171332'], ham: ['#6a5a78', '#1c1630'], nhakhach: ['#f2b880', '#b0586a']};
// A story in parts looks like the job it pretends to be, until somebody has told it to the end (quests.js: seen).
const R_ = q => Quests.RANKS[q.rank], sealOf = q => q.rank === 'X' ? '?' : q.rank, look = q => { const [a, b] = LOOK[q.pair ? q.id : q.land || q.id]; return '--rank:' + R_(q).color + ';--a:' + a + ';--b:' + b; };
const artOf = q => q.kind === 'hunt' ? trophy(q.boss, false) : '<canvas width="64" height="64" data-face="' + q.face.join() + (q.shade ? ',1' : '') + '"></canvas>';
// Pictures of people cannot go through innerHTML: fill them in once the panel is up.
const faces = root => { for (const el of root.querySelectorAll('canvas[data-face]')) { const [sheet, kind, shade] = el.dataset.face.split(','); TaleUI.show(el, TaleUI.portrait([sheet, kind], !!shade, kind)); } };
const words = (html, on = true) => { let k = 0; return on ? html.split(/(<[^>]+>|\s+)/).map(w => !w || /^(<|\s)/.test(w) ? w : '<span style="--k:' + k++ + '">' + w + '</span>').join('') : html; };
const talk = (html, shade) => '<div class="talk"><canvas width="64" height="64" data-face="f,man' + (shade ? ',1' : '') + '"></canvas><div class="bubble" id="man-says">' + html + '</div></div>';
const LEVEL = {B: 'việc nhẹ', A: 'coi chừng', S: 'nguy hiểm'};
// So many heads: solid for the ones a job needs.
const heads = n => '<i class="heads">' + '<b></b>'.repeat(n) + '</i>', needs = R => R.need > 1 ? 'từ ' + R.need + ' người' : 'một mình cũng được';
// The most a trip takes: said wherever the least is said, so a big party knows it can come whole.
const upTo = n => n + ' tới ' + Quests.PARTY + ' người';
function jobCard(j, q, k) {
  const G = j.guild, on = j.quest === q.id, done = G.done.includes(q.id);
  return '<button type="button" class="job-card' + (on ? ' on' : '') + '" data-job="' + q.id + '" style="--k:' + k + ';' + look(q) + '"><span class="art">' + artOf(q) + '</span><span><em>' + q.type + '</em><strong>' + q.title + '</strong><small>' + q.time + ' · ' + R_(q).pay + ' Đồng Cổ</small><small class="crowd">' + heads(q.seats || R_(q).need) + (q.seats ? 'vé từ ' + q.seats + ' người' : needs(R_(q))) + '</small></span><b class="seal">' + sealOf(q) + '</b>' + (on ? '<i class="stamp" style="border-color:#2b8a3e;color:#2b8a3e">ĐANG NHẬN</i>' : done ? '<i class="stamp">XONG</i>' : '') + '</button>';
}
// A story of the two: a brother and a sister. The opening, from its own button; or the dark one, which is taken at the desk like any other job
// and begins at the gate: there one says which of the two one is, and steps through (app.js: openOpening).
const SIBS = {red: {name: 'Anh Hai', words: 'Hai mươi bốn tuổi. Ít nói, lo xa, chuyện khó thì hay giấu một mình.'}, green: {name: 'Út', words: 'Mười bảy tuổi. Để ý từng chi tiết nhỏ, thấy lạ là hỏi liền.'}};
function opening(j, me, name = '', q = Quests.OPENING) {
  const at = j.guild.saga?.[q.id], far = !!(at?.part || at?.bag?.x), seen = !!j.guild.count?.[q.id] || q.opening && j.guild.mo === 'xong', go = (label, rest) => '<div class="go' + (q.opening ? '' : ' three') + '"><button type="button" class="yellow" id="open-go">' + label + '</button>' + rest + '</div>';
  if (q.opening) return '<div class="desk opening" style="' + look(q) + '"><p>' + q.text + '</p><p class="ask">Bạn điều khiển Nam (Anh Hai). Út đi cùng.</p>' + halfway(j, q.id).replace('qua cổng là đi tiếp từ đó', 'bấm chơi là đi tiếp từ đó') +
    go(far ? 'Chơi tiếp' : seen ? 'Chơi lại từ đầu' : 'Bắt đầu câu chuyện', '<button type="button" id="open-skip">' + (seen ? 'Vào Hội luôn' : 'Để sau, vào Hội luôn') + '</button>') + '<p class="fine">Khoảng ' + q.time + ', tự lưu giữa chừng. Muốn chơi hai người thì tạo phòng, chọn Hội Thợ Săn rồi đổi việc sang “' + q.title + '”.</p></div>';
  return '<div class="desk opening" style="' + look(q) + '">' + talk(words('Hai đứa đi đâu cũng đi chung với nhau, đừng để lạc. Cô ngồi đây chờ tới sáng.')) + '<p class="ask">Bạn vào vai ai? Người còn lại do máy chơi.</p><div class="sibs">' + q.pair.map(id => '<button type="button" data-vai="' + id + '" class="' + (id === me ? 'on' : '') + '" aria-pressed="' + (id === me) + '"><canvas width="96" height="96" data-face="h,' + id + '"></canvas><span><strong>' + SIBS[id].name + '</strong><small>' + SIBS[id].words + '</small></span></button>').join('') + '</div><label class="called"><span>Tên của bạn trong truyện</span><input id="open-name" maxlength="14" autocomplete="off" spellcheck="false" value="' + name + '" placeholder="' + Tale.OWN[me] + '"></label>' + halfway(j, q.id) +
    go(far ? 'Bước qua cổng, đi tiếp' : 'Bước qua cổng', '<button type="button" id="call-friends">Mời một người bạn</button><button type="button" id="other-quest">Đổi việc khác</button>') + '<p class="fine">' + DARK + ' Mời bạn thì mở một phòng, bạn vào bằng mã và vào vai người còn lại.</p></div>';
}
// Said before one takes it, and once more at the gate.
const DARK = 'Thử thách này kinh dị, có cảnh hù giật mình và phải giải đố. Ai sợ ma thì cứ bỏ qua, không ảnh hưởng gì tới việc khác.';
// The jobs somebody can take now, ids: today's, the one already held, the purple one once it can be read.
function jobsOf(j) {
  const G = j.guild, ids = G.all ? Quests.LIST.map(q => q.id) : Quests.board(G);
  if (!G.all && G.shards.length >= Quests.NEED) ids.push('guong');
  if (j.quest && !ids.includes(j.quest)) ids.unshift(j.quest);
  return ids;
}
// In a room of friends: the job of the whole party; the host taps it for the others there are.
// The stories of the two are for two: a room with more people does not get to see them.
function roomJob(j, id, host, open, n = 1) {
  const q = Quests.seen(id, j.guild), R = R_(q), tag = host ? 'button type="button" id="room-job"' : 'div';
  return '<' + tag + ' class="job-card room' + (open ? ' open' : '') + '" style="' + look(q) + '"><span class="art">' + artOf(q) + '</span><span><em>' + q.type + ' · ' + R.word + '</em><strong>' + q.title + '</strong><small>' + q.time + ' · ' + (q.pair ? 'hai người: Anh Hai và Út, thiếu thì máy đi thay' : q.seats ? 'vé cho ' + upTo(q.seats) + ', thiếu thì thợ săn máy đi thay' : R.need > 1 ? upTo(R.need) + ', thiếu thì thợ săn máy đi thay' : upTo(1)) + '</small></span><b class="seal">' + (q.rank === 'X' ? '?' : q.rank) + '</b>' + (host ? '<i class="more">' + (open ? 'Đóng' : 'Đổi việc') + '</i>' : '') + '</' + tag.split(' ')[0] + '>' +
    (open ? '<div class="job-list">' + [...(n <= 2 ? Quests.PAIR.map(o => o.id) : []), ...jobsOf(j).filter(i => !Quests.get(i).pair)].map(i => Quests.seen(i, j.guild)).map(o => '<button type="button" data-job="' + o.id + '"' + (o.id === id ? ' class="on"' : '') + ' style="' + look(o) + '"><b class="seal">' + (o.rank === 'X' ? '?' : o.rank) + '</b><span><strong>' + o.title + '</strong><small>' + o.type + ' · ' + o.time + '</small></span></button>').join('') + '</div>' : '');
}
// What ties the jobs together (Quests.THREADS): the ones you have seen both ends of, and where a loose end hangs.
function ties(j) {
  const G = j.guild, ways = G.ways || {}, got = Quests.threads(G), T = Quests.THREADS, name = id => Quests.seen(id, G).title; if (!Object.keys(ways).length) return '';
  const loose = T.filter(o => !got.includes(o) && (o[0] in ways || o[1] in ways)).map(([a, b]) => a in ways ? a : b).filter((id, k, all) => all.indexOf(id) === k).slice(-3);
  return '<details class="ties"><summary>Sổ mối nối <b>' + got.length + '/' + T.length + '</b><small>việc này dính với việc kia chỗ nào</small></summary><ul>' + got.map(([a, b, text]) => '<li><em>' + name(a) + ' <i></i> ' + name(b) + '</em>' + text + '</li>').join('') +
    loose.map(id => '<li class="loose"><em>' + name(id) + ' <i></i> ?</em>' + (got.length ? 'Còn dính với một việc nữa, chưa rõ việc nào.' : 'Có chi tiết dính với một việc khác. Làm thêm vài việc sẽ rõ.') + '</li>').join('') + '</ul></details>';
}
// The trial of the brother and the sister: a slip under the others, once somebody has done a few jobs. Nobody has to take it.
function night(j, k) {
  const q = Quests.NIGHT, G = j.guild, at = G.saga?.[q.id]; if (!Quests.dark(G)) return '';
  return '<button type="button" class="job-card secret night" data-job="' + q.id + '" style="--k:' + k + ';' + look(q) + '"><span class="art">' + artOf(q) + '</span><span><em>Thử thách sau cổng · ' + q.type + '</em><strong>' + q.title + '</strong><small>Hai người, ' + q.time + '. ' + (at?.part ? 'Đang dở ' + q.parts[at.part].at.toLowerCase() + '.' : G.count?.[q.id] ? 'Muốn đi lại thì cổng vẫn mở.' : 'Tờ này không ghi ai nhờ, treo chín đêm rồi chưa ai nhận.') + '</small></span>' + (j.quest === q.id ? '<i class="stamp" style="border-color:#2b8a3e;color:#2b8a3e">ĐANG NHẬN</i>' : G.count?.[q.id] ? '<i class="stamp">XONG</i>' : '') + '</button>';
}
// first: she has not read today's list to you yet: word by word, card by card.
function counter(j, first) {
  const G = j.guild, ids = G.all ? Quests.LIST.filter(q => q.rank !== 'X').map(q => q.id) : Quests.board(G), jobs = ids.map(i => Quests.seen(i, G)), left = jobs.filter(q => !G.done.includes(q.id)).length, n = G.shards.length, open = n >= Quests.NEED || G.all; let k = 0;
  const hello = first ? 'Chào bạn. Nhiệm vụ của ngày hôm nay, <b>' + Quests.dayName() + '</b>, là:' : !left ? 'Bạn làm hết việc hôm nay rồi. Muốn đi lại việc nào thì tôi vẫn mở cổng.' : j.quest ? 'Bạn đang nhận “<b>' + Quests.seen(j.quest, G).title + '</b>”. Muốn đổi thì chọn việc khác.' : 'Hôm nay còn <b>' + left + '</b> việc. Chọn tờ nào tôi đọc tờ đó.';
  const missing = Object.keys(Quests.SHARDS).filter(id => !G.shards.includes(id)), rumour = missing[(new Date().getDate() + n) % missing.length], X = Quests.get('guong');
  return '<div class="desk">' + talk(words(hello, first)) +
    '<div class="board">' + ['B', 'A', 'S'].map(r => '<div class="col" style="--rank:' + Quests.RANKS[r].color + '"><h3>' + Quests.RANKS[r].name + '<small>' + LEVEL[r] + ' · ' + 'từ ' + Quests.RANKS[r].need + ' người <i class="gate-dot"></i>' + '</small></h3>' + jobs.filter(q => Quests.get(q.id).rank === r).map(q => jobCard(j, q, first ? 1 + k++ : 0)).join('') + '</div>').join('') +
    '<button type="button" class="job-card secret" data-job="guong"' + (open ? '' : ' data-shut="1"') + ' style="--k:' + (first ? 2 + k : 0) + ';' + look(X) + '"><span class="art">' + (open ? artOf(X) : '<b style="font-size:1.9rem;color:#c08bff">?</b>') + '</span><span><em>Bí mật · cổng tím</em><strong>' + (open ? X.title : '? ? ?') + '</strong><small>' +
      (open ? 'Ba mảnh thư ghép khớp rồi. Nét chữ này là của tôi, mà tôi không viết.' : 'Cần ba mảnh thư tím' + (rumour ? '. Nghe đồn có một mảnh ' + Quests.SHARDS[rumour] + '.' : '.')) + '</small></span><span class="shards">' + [0, 1, 2].map(q => '<i class="' + (q < n ? 'on' : '') + '"></i>').join('') + '</span></button>' + night(j, first ? 3 + k : 0) + '</div>' + ties(j) +
    '<div class="foot-row"><label><input type="checkbox" id="all-jobs"' + (G.all ? ' checked' : '') + '>Mở hết ' + Quests.LIST.length + ' việc (để thử), kể cả việc bí mật</label>' + purse(j) + '</div></div>';
}
// At the gate: who is coming. me: your hero; crew: the others, ids; name(id).
function party(j, id, me, crew, name) {
  const q = Quests.seen(id, j.guild), R = Quests.RANKS[Quests.get(id).rank], have = 1 + crew.length, short = Math.max(0, R.need - have), all = [me, ...crew], rest = Camp.ORDER.filter(h => h !== me);
  const says = short ? 'Việc cấp ' + (q.rank === 'X' ? 'này' : q.rank) + ' phải đủ <b>' + R.need + '</b> người cổng mới mở hết. ' + 'Còn thiếu <b>' + short + '</b> người' + (short === R.need - 1 ? ', bạn tự rủ hoặc tôi gọi giúp.' : '.') :
    q.rank === 'X' ? 'Đi cẩn thận. Tôi ngồi ở bàn này tới khi mấy bạn về đủ.' : q.seats && have < q.seats ? 'Vé này ít nhất <b>' + q.seats + '</b> người mới bay. Thiếu thì hãng bay tự xếp người ngồi cho đủ. Họ ghi rõ chỗ đó.' : R.need === 1 && have === 1 ? 'Việc này đi một mình cũng được. Muốn rủ thêm thì chọn ở dưới.' : 'Đủ người rồi. ' + {B: 'Xong việc thì về bàn này tôi ghi sổ.', A: 'Đi sát nhau, đừng để ai lạc.', S: 'Việc này nguy hiểm thật. Đi mấy người thì về mấy người.'}[Quests.get(id).rank];
  const seat = k => { const h = all[k], must = k < R.need; return '<div class="seat' + (h ? ' on' : must ? ' must' : '') + '">' + (h ? '<canvas width="64" height="64" data-face="h,' + h + '"></canvas><strong>' + name(h) + '</strong><small>' + (k ? 'đi cùng' : 'bạn') + '</small>' : '<span>' + (must ? '!' : '+') + '</span><strong>' + (must ? 'Còn thiếu' : 'Trống') + '</strong><small>' + (must ? 'phải có người' : 'rủ thêm cũng được') + '</small>') + '</div>'; };
  return '<div class="desk gate-desk" style="' + look(q) + '">' + talk(words(says)) + '<div class="party"><p class="kind"><b class="seal">' + sealOf(q) + '</b><strong>' + q.title + '</strong><span>' + q.type + ' · ' + q.time + ' · ' + (short ? have + '/' + R.need : have) + ' người</span></p><div class="seats' + (have > 3 ? ' many' : '') + '">' + Array.from({length: Math.max(4, Math.min(Quests.PARTY, have + 1))}, (_, k) => seat(k)).join('') + '</div>' +
    (q.kind === 'dungeon' ? levels(j) : '') +
    halfway(j, id) +
    '<p class="ask">Chạm vào ai để rủ, chạm lần nữa thì thôi:</p><div class="mates">' + rest.map(h => '<button type="button" data-mate="' + h + '" class="' + (crew.includes(h) ? 'on' : '') + '"' + (!crew.includes(h) && have >= Quests.PARTY ? ' disabled' : '') + ' aria-pressed="' + crew.includes(h) + '"><canvas width="64" height="64" data-face="h,' + h + '"></canvas><span>' + name(h) + '</span></button>').join('') + '</div></div>' +
    '<div class="go three">' + (short ? '<button type="button" class="yellow" id="call-mates">Nhờ Cô Mận gọi thêm ' + short + ' người</button>' : '<button type="button" class="yellow" id="go-trip">Bước qua cổng · ' + have + ' người</button>') + '<button type="button" id="call-friends">Mời bạn bè đi cùng</button><button type="button" id="other-quest">Đổi việc khác</button></div><p class="fine">Thợ săn trong Hội do máy chơi. Mời bạn bè thì mở một phòng, bạn vào bằng mã và thế chỗ máy.</p></div>';
}
// Somebody stopped in the middle of a story: they wake up where they left it, unless they want it told anew.
function halfway(j, id) {
  const q = Quests.get(id), at = j.guild.saga?.[id]; if (!q.parts || !at) return '';
  // They took the short way home once: the story begins at the bed again, but nobody has to walk the whole road twice.
  if (!at.part) return at.fork ? '<p class="halfway"><span>Lần trước bạn về giữa chừng và quên hết. Qua cổng thì lại tỉnh dậy <b>' + q.parts[0].at + '</b>.</span><button type="button" id="tofork">Vào lại lúc ' + q.parts[at.fork.part].at + '</button></p>' : '';
  return '<p class="halfway"><span>Đang dở <b>' + q.parts[at.part].at + '</b>, qua cổng là đi tiếp từ đó. ' + q.parts[at.part].soFar + '</span><button type="button" id="afresh">Kể lại từ đầu</button></p>';
}
// What a story had to be understood from: found, or where to look next time.
function clues(r) {
  if (!r.clues) return ''; const [got, all] = r.clues; if (!all?.length) return '';
  return '<section class="clues"><h3>Manh mối <b>' + got.length + '/' + all.length + '</b></h3><ul>' + all.map(c => got.includes(c.id) ? '<li class="on">' + c.name + '<small>' + c.means + '</small></li>' : '<li><i>?</i> ' + c.where + '</li>').join('') + '</ul></section>';
}
// One job in full, at the desk.
function sheet(j, id) {
  const q = Quests.seen(id, j.guild), R = R_(q), on = j.quest === id, done = j.guild.done.includes(id), n = j.guild.count[id] || 0;
  const go = '<div class="go"><button type="button" class="yellow" id="take-job">' + (on ? 'Tới cổng thôi' : 'Nhận việc này') + '</button><button type="button" id="other-quest">Xem việc khác</button></div>';
  return '<div class="desk">' + talk(words(q.say)) + '<div class="sheet" style="' + look(q) + '"><h3>' + q.title + '</h3><b class="seal">' + sealOf(q) + '</b><p class="kind">' + q.type + ' · người nhờ: ' + q.from + '</p><p>' + q.text + '</p><ul>' + q.todo.map(v => '<li>' + v + '</li>').join('') + '</ul>' +
    '<div class="pay-row"><span><i class="dong"></i> ' + (done ? Math.round(R.pay / 2) + ' (làm lại trong ngày)' : R.pay + (n ? '' : ' +10 lần đầu')) + '</span><span>⏱ ' + q.time + '</span><span>' + heads(q.seats || R.need) + (q.pair ? 'Hai người: Anh Hai và Út' : (q.seats ? 'Vé cho ' : 'Đi ') + upTo(q.seats || R.need)) + '</span><span><i class="gate-dot"></i>' + R.word + '</span>' + (Quests.SHARDS[id] && !q.parts && !j.guild.shards.includes(id) ? '<span style="color:#7a3cc0">Nghe đồn ở đó có thứ gì màu tím</span>' : '') + '</div></div>' + (q.pair ? '<p class="warn">' + DARK + '</p>' : '') + halfway(j, id) + go + '</div>';
}
// After a trip: how it ended, what it paid.
function spoils(r, j) {
  if (!r) return '';
  const q = r.quest, need = Quests.NEED - j.guild.shards.length, wall = (r.goals || []).filter(g => g.to > g.from);
  return (r.end ? '<div class="ending" style="--rank:' + R_(q).color + '">' + (q.kind === 'hunt' ? '<canvas width="64" height="64" data-face="q,' + q.boss + '"></canvas>' : '<canvas width="64" height="64" data-face="' + q.face.join() + '"></canvas>') + '<div><p>' + r.end + '</p>' + (r.keep ? '<small>Lên kệ của Hội: ' + r.keep + '</small>' : '') + '</div></div>' : '') +
    (r.shard ? '<div class="news violet"><div class="shards">' + [0, 1, 2].map(k => '<i class="' + (k < j.guild.shards.length ? 'on' : '') + '"></i>').join('') + '</div><div><strong>Một mảnh thư tím</strong><p>' + (need > 0 ? 'Còn ' + need + ' mảnh nữa là đọc được.' : 'Đủ ba mảnh. Đem cho Cô Mận xem.') + '</p></div></div>' : '') +
    (r.threads || []).map(([a, b, text]) => '<div class="news tie"><div class="knot"></div><div><strong>Nối được: ' + Quests.seen(a, j.guild).title + ' và ' + Quests.seen(b, j.guild).title + '</strong><p>' + text + '</p></div></div>').join('') +
    clues(r) + tidings(r.news || []) +
    (r.friend ? '<div class="news">' + sheetCell('nguoi', r.friend, 6) + '<div><strong>' + NAMES[r.friend] + ' đã về Hội!</strong><p>' + HOME[r.friend] + '</p></div></div>' : '') +
    '<div class="receipt"' + (wall.length ? '' : ' style="grid-template-columns:1fr"') + '><section><h3>Đồng Cổ mang về</h3><ul>' + (r.paid.map((v, k) => '<li style="--k:' + k + '"><span>' + v.text + '</span><b>+' + v.n + '</b></li>').join('') || '<li><span>Chuyến này không có gì</span><b>0</b></li>') + '</ul><p class="sum"><i class="dong"></i>+' + r.total + ' <small>có ' + j.dong + '</small></p></section>' + (wall.length ? '<section><h3>Việc đang treo</h3><div class="jobs">' + moved(wall) + '</div></section>' : '') + '</div>';
}
globalThis.CampUI = {opening, SIBS, jobsOf, roomJob, counter, sheet, party, spoils, faces, words, levels, bosses, jobs, kitchen, pets, stall, receipt, NAMES, choose, hero};
})();
