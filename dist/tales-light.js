// Hội Thợ Săn: the light work of rank B, for one pair of hands or for eight. Finding three lost
// things round a lake, carrying a bowl of soup along a windy cape, walking six ducklings home.
// Same rules as tales.js; nothing in here can really be failed, only done badly.
(() => {
  'use strict';
  const S = Tale.SCRIPTS, T = 64, TAU = Math.PI * 2, WHO = Tale.WHO;
  const rand = n => Math.floor(Math.random() * n), roll = (lo, hi) => lo + Math.random() * (hi - lo), gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const mix = l => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = rand(i + 1); [q[i], q[j]] = [q[j], q[i]]; } return q; };
  // Lotus only where there is water, maize only on grass.
  const at = (d, x, y) => d.s.terrain[Math.floor(x) + Math.floor(y) * 96], pond = (d, x, y, look) => { if (at(d, x, y) === 'w') d.thing('sen', (x + 0.5) * T, (y + 0.5) * T, {look}); }, stalk = (d, x, y) => { if (at(d, x + 0.5, y + 0.5) === '.' && !d.cells()[Math.floor(x + 0.5) + Math.floor(y + 0.5) * 96]) d.thing('bap', (x + 0.5) * T, (y + 0.5) * T); };
  // Where something is, said the way you would say it to a friend looking at the same screen.
  const side = (p, q) => { const a = Math.atan2(q.y - p.y, q.x - p.x), k = Math.round(a / (Math.PI / 4)); return ['bên phải', 'góc dưới bên phải', 'phía dưới', 'góc dưới bên trái', 'bên trái', 'góc trên bên trái', 'phía trên', 'góc trên bên phải'][(k + 8) % 8]; };
  Object.assign(WHO, {
    bahai: {name: 'Bà Hai Chủ Quán', pic: ['n', 'chu'], color: '#ffc27a'}, ong: {name: 'Ông Sáu Gác Đèn', pic: ['f', 'gacden'], color: '#ffe27a'},
    coc: {name: 'Con Vịt Thứ Bảy', pic: ['t', 'coc'], color: '#c0e97c'}, trom: {name: 'Trộm Vịt', pic: ['f', 'cuop'], color: '#ff9a7a'}
  });

  // ==== Cụ Rùa Để Quên Đồ · B · tìm đồ ====================================================================
  // Six places round the lake. She describes one; you read, look about, and go there.
  const NOOKS = {
    cau: {k: 'lancan', riddle: 'Nước chảy dưới chân, mà chân vẫn khô', hint: 'Chân khô mà dưới là nước… Chắc là cây cầu gỗ!', none: 'Dưới gầm cầu có con cá đang ngủ. Mình rón rén đi ra.'},
    bunhin: {k: 'bunhin', riddle: 'Ông này dang tay cả ngày mà không ôm ai', hint: 'Dang tay cả ngày… Con bù nhìn ngoài ruộng bắp!', none: 'Trong túi bù nhìn có nửa trái bắp. Nó nhìn mình hơi buồn.'},
    gieng: {k: 'gieng', riddle: 'Cúi xuống thì có một cụ rùa già ngó lên', hint: 'Cúi xuống thấy chính mình… Cái giếng cũ!', none: 'Dưới giếng có người đang cúi nhìn lên. Là mình.'},
    cayda: {k: 'cayda', riddle: 'Một cụ còn già hơn ta, râu dài chạm đất', hint: 'Râu dài chạm đất… Rễ cây đa!', none: 'Trong hốc cây là tổ chim. Chim mẹ mổ cho một cái.'},
    mieu: {k: 'mieu', riddle: 'Nhà nhỏ xíu, ta chui không lọt, mà trước cửa luôn có trái cây', hint: 'Nhà nhỏ, có trái cây… Cái miếu!', none: 'Có ba trái chuối. Không phải của cụ thì đừng đụng.'},
    thuyen: {k: 'thuyenup', riddle: 'Sinh ra để nằm ngửa dưới nước, mà nằm sấp trên bờ', hint: 'Nằm sấp trên bờ… Chiếc thuyền úp!', none: 'Dưới thuyền có một chiếc dép. Đúng một chiếc.'}
  };
  S.kinh = function* (t, d) {
    const P = d.pt, all = Object.keys(NOOKS), order = mix(all).slice(0, 3);
    const rua = t.folk('rua', P.rua.x, P.rua.y, {sheet: 'q', kind: 'rua', name: 'Cụ Rùa', scale: 0.72});
    for (const id of all) d.thing(NOOKS[id].k, P[id].x, P[id].y);
    d.thing('nha', 8 * T + 32, 18 * T + 40); d.thing('banda', 18 * T + 32, 21 * T + 32); for (const [x, y] of [[37, 16], [43, 15], [52, 14], [58, 16], [30, 21], [66, 22], [34, 31], [44, 32], [54, 32], [48, 24]]) pond(d, x, y, (x + y) % 3);
    for (let y = 21; y <= 32; y += 2) for (let x = 77; x <= 87; x += 1.2) if ((y < 25 || y > 28 || x > 84.5) && Math.random() < 0.86) stalk(d, x, y);
    for (const [x, y, l] of [[20, 14, ['nhot', 'nhot']], [36, 9, ['nam', 'nhot']], [61, 9, ['nhot', 'nhot', 'doi']], [78, 18, ['nam', 'nam']], [72, 34, ['nhot', 'nhot']], [48, 38, ['nam', 'nhot']], [24, 33, ['nhot', 'doi']]]) d.live(l, {x: x * T, y: y * T}, 1);
    yield* t.wait(0.4);
    yield* t.say('rua', 'Ta đi dạo một vòng hồ, về tới nhà thì thiếu ba món: cây gậy, gói trà, với cặp kính.', 'Trà sen đó để mang cho một ông bạn già hay đứng ngoài đền. Ổng gác đêm mà.', 'Chỗ nào ta ghé, ta có ghi lại cả. Mà lúc ghi không đeo kính, thành ra câu đố hồi nào không hay.');
    const LOST = [['gay', 'cây gậy', 'CÂY GẬY'], ['tra', 'gói trà', 'GÓI TRÀ SEN'], ['bao', 'cặp kính', 'BAO KÍNH']];
    let wrong = 0, purple = 0;
    for (let n = 0; n < 3; n++) {
      const [k, what, shout] = LOST[n], right = order[n], N = NOOKS[right];
      let found = false, waited = 0;
      t.goal('Tìm ' + what + ' của Cụ Rùa · ' + n + '/3'); t.note('“' + N.riddle + '”');
      const spots = all.map(id => t.put({x: P[id].x, y: P[id].y + 34, act: 'Lục thử', secs: 1, main: true, stay: true, r: 84, run: function* () {
        spots.find(q => q.id === id).off = true;
        if (id === right) { found = true; return; }
        wrong++; t.bark('toi', NOOKS[id].none);
        if (id === 'gieng' && !purple++) t.also(well());
        else if (rand(3) === 0) d.coins(P[id], 6); else if (rand(3) === 0) d.wave(['nhot', 'nhot'], P[id], {lo: 60, hi: 160});
      }}));
      all.forEach((id, i) => { spots[i].id = id; });
      while (!found) { waited += t.dt; if (waited > 48 && waited - t.dt <= 48) { t.bark('toi', N.hint); t.goal('Tìm ' + what + ' của Cụ Rùa · ' + n + '/3', {x: P[right].x, y: P[right].y + 34}); } yield; }
      for (const q of spots) t.drop(q);
      t.note('');
      const at = P[right]; d.owe(n === 1 ? 1 : 0); d.heal(0.3);
      if (n === 0) { d.e.emit('go', at, 0, shout); t.bark('toi', 'Cây gậy đây rồi. Trên cán khắc: “Thấy cây này tức là ta quên”.'); }
      else if (n === 1) {
        t.bark('toi', 'Ủa, mấy con nhớt đang ngửi gói trà!'); t.goal('Giành lại gói trà từ lũ nhớt', at);
        yield* t.fight(['nhot', 'nhot', 'nhot', 'nam', 'nhot'], at, {lo: 60, hi: 190});
        d.e.emit('go', at, 0, shout); t.bark('toi', 'Trà còn nguyên. Chỉ hơi dính.');
      } else {
        d.e.emit('go', at, 0, shout);
        yield* t.say('toi', 'Cái bao thì có, kính thì không. Trong bao có tờ giấy.');
        yield* t.say('nhatky', '“Nếu lại quên: ở trên trán.”');
      }
      if (right === 'gieng' && !purple++) t.also(well());
      yield* t.wait(0.4);
    }
    function* well() {   // the purple slip is at the bottom, whoever looks twice gets it
      yield* t.wait(1); t.bark('toi', 'Khoan, dưới đáy giếng có gì tim tím… Mà giếng gì sâu dữ, nhìn không thấy đáy.');
      t.put({x: P.gieng.x + 46, y: P.gieng.y + 40, act: 'Thả gàu xuống vớt', secs: 1.4, r: 78, run: function* () { yield* t.purple('Một mảnh giấy tím, khô ráo. Trên đó có đúng một cái tên, do Cụ Rùa gọi xuống giếng mỗi chiều.'); }});
    }
    const home = {x: P.rua.x + 10, y: P.rua.y + 60};
    t.goal('Mang đồ về cho Cụ Rùa', home); yield* t.arrive(home, 170);
    yield* t.say('rua', 'Gậy đây, trà đây. Còn kính đâu? Không có nó ta chẳng thấy gì hết.');
    const k = yield* t.ask('toi', 'Cặp kính nằm chình ình trên trán Cụ Rùa.', [{t: 'Nói thật: “Trên trán cụ kìa”', s: 'Cụ sẽ quê một chút'}, {t: 'Lén lấy xuống, giả vờ vừa tìm ra', s: 'Cụ sẽ khen {mình|cả đám} tinh mắt'}]);
    rua.act = 'vui';
    if (k === 0) yield* t.say('rua', 'Hả? …Hèn gì nãy giờ nhìn trời thấy rõ ghê!', 'Ha ha ha! Thôi đừng kể ai nghe nghen.');
    else yield* t.say('rua', 'Trời, tìm được luôn hả? Ở đâu vậy? Dưới đáy hồ? {Cậu|Mấy cậu} lặn giỏi quá!');
    yield* t.say('rua', t.many > 1 ? 'Đeo vô thấy rõ rồi. {N} đứa, đủ hết. Ủa… mà cái bầy nhão nhão sau lưng là bạn mấy cậu hả?' : 'Đeo vô thấy rõ rồi. Ủa… mà cái bầy sau lưng cậu là bạn cậu hả?'); rua.act = 'dung';
    if (k === 0) { d.bite(rua, {dmg: 26, every: 1, reach: 76, range: 380, speed: 120}); t.bark('rua', 'Đưa cây gậy đây. Để ta!'); }
    const w = d.wave(['nhot', 'nhot', 'nam', 'nhot', 'nam', 'doi', 'nhot'], home, {lo: 170, hi: 320, gap: 0.16});
    yield* t.count(k === 0 ? 'Cùng Cụ Rùa đuổi bầy nhớt' : 'Đuổi bầy nhớt đi', w, home); rua.act = 'vui';
    if (!wrong) t.earn('Không lục nhầm chỗ nào', 10);
    t.home({x: P.rua.x + 40, y: P.rua.y + 130}, k === 0 ? 'Cụ Rùa pha trà, rót {hai chén|đủ chén cho cả đám}, rồi rót dư một chén để đó. Uống xong cụ hỏi: “Mà {cậu|mấy cậu} là ai vậy?” Rồi cụ cười, là cụ giỡn.' : 'Cụ Rùa đi khoe khắp hồ là có {người|cả một đội} lặn giỏi lắm. {Bạn thì không biết bơi|Mà có ai biết bơi đâu}.', k === 0 ? 'that' : 'gia');
  };

  // ==== Tô Phở Còn Nóng · B · giao hàng ===================================================================
  // The bowl rides on your head. It cools by itself, faster in the wind, and every blow spills some.
  S.pho = function* (t, d) {
    const P = d.pt, hunt = d.s.dg.hunt; hunt.dark = 0.5;
    const ba = t.folk('ba', P.ba.x, P.ba.y, {sheet: 'n', kind: 'chu', name: 'Bà Hai Chủ Quán'}), ong = t.folk('ong', P.ong.x, P.ong.y, {kind: 'gacden', name: 'Ông Sáu Gác Đèn'});
    const stoves = [P.bep0, P.bep1, P.bep2].map(p => d.thing('bepthan', p.x, p.y)), nets = [P.luoi0, P.luoi1, P.luoi2].map(p => d.thing('luoi', p.x, p.y)), den = d.thing('den', P.den.x, P.den.y, {lit: 0});
    d.thing('thuyenup', 44 * T + 32, 41 * T + 32); d.thing('nha', 5 * T + 32, 8 * T + 40); d.thing('nha', 55 * T + 32, 29 * T + 40);
    const lee = [...stoves, ...nets, den, {x: 5.5 * T, y: 9 * T}, {x: 55.5 * T, y: 30 * T}], gust = d.s.dg.trek.gust = {on: 0, a: 0.2, warn: 0};
    let heat = 1, hot = true, holder = null, last = 0, spilt = 0;
    const bowl = d.thing('to', ba.x, ba.y, {heat: 1, up: 66});
    yield* t.wait(0.4);
    yield* t.say('bahai', 'Ông Sáu gác đèn bốn mươi năm rồi, bữa nào cũng đòi đúng một tô.', '{Bưng trên đầu cho chắc|Một người bưng, còn lại dọn đường}. Gió lùa thì nép vô giàn lưới, nguội thì ghé bếp than của dân chài.');
    ba.act = 'vui';
    const bar = t.bar('ĐỘ NÓNG', () => heat, '#ff8a3a');
    let carry = true;
    t.also((function* () {
      while (carry) {
        const me = t.lead()();
        if (me !== holder) { holder = me; last = me.hp; }
        if (me.hp < last - 0.5 && me.alive) { heat = Math.max(0, heat - 0.07); spilt++; d.e.emit('sanh', {x: me.x, y: me.y - 40}, -1); if (spilt === 1) t.bark('toi', 'Á, sánh ra rồi! Ăn đòn là đổ phở.'); }
        last = me.hp;
        const safe = lee.some(q => gap(q, me) < 150), blow = gust.on > 0 && !safe;
        heat = Math.max(0, heat - t.dt * (blow ? 1 / 19 : 1 / 105));
        if (gust.on > 0) t.note(safe ? 'Khuất gió rồi, đứng yên một chút' : 'Gió lùa! Nép vào giàn lưới, bếp than hoặc hiên nhà');
        bar.color = heat > 0.55 ? '#ff8a3a' : heat > 0.25 ? '#ffcf40' : '#8fc4ff';
        Object.assign(bowl, {x: me.x, y: me.y, heat, up: 66 + (me.hop?.lift || 0)});
        yield;
      }
    })());
    t.also((function* () {   // the wind: a warning first, then a long breath of it
      yield* t.wait(9);
      while (carry) { gust.warn = 1; d.e.emit('gio', t.me, -1, 1); t.note('Gió sắp lùa tới…'); yield* t.wait(1.7); gust.warn = 0; gust.on = 1; d.e.emit('gio', t.me, -1, 2); yield* t.wait(3); gust.on = 0; t.note(''); yield* t.wait(roll(8, 11)); }
      gust.on = gust.warn = 0;
    })());
    const warmers = stoves.map((q, k) => t.put({x: q.x, y: q.y + 38, act: 'Hâm lại tô phở', secs: 1.5, r: 86, main: true, run: function* () { heat = 1; q.used = 1; d.e.emit('sotnong', q, -1); d.heal(0.3); if (!k) t.bark('toi', 'Nóng lại rồi. Thơm quá, đói bụng quá.'); }}));
    t.goal('Bưng tô phở ra Mũi Gió', P.ong);
    // Everybody on the cape has a nose.
    d.live(['haitac', 'doi'], {x: 33 * T, y: 20 * T}, 1); d.live(['haitac', 'haisung'], {x: 51 * T, y: 26 * T}, 1); d.live(['doi', 'doi', 'haitac'], {x: 76 * T, y: 26 * T}, 1);
    // Three places where they lie in wait. Whoever finds a way round one has earned it: the next place opens all the same.
    const there = () => t.near(P.ong, 150);
    let w0 = null; yield* t.until(() => t.near(P.doc, 260) || t.near(P.eo, 260) || t.near(P.so, 300) || there());
    if (t.near(P.doc, 260)) { t.bark('haitac', 'Khoan! Mùi gì thơm quá… PHỞ! Đưa tô đây!'); w0 = d.wave(['haitac', 'haitac', 'haitac'], P.doc, {lo: 60, hi: 220}); }
    yield* t.until(() => t.near(P.eo, 260) || w0 && d.done(w0) && t.near(P.bep1, 200) || t.near(P.so, 300) || there());
    if (!there()) d.rest({x: P.bep1.x, y: P.bep1.y + 60}, 'Xóm Chài');
    yield* t.until(() => t.near(P.eo, 280) || t.near(P.so, 300) || there()); if (t.near(P.eo, 280)) d.wave(['doi', 'doi', 'haisung', 'doi'], P.eo, {lo: 40, hi: 220});
    yield* t.until(() => t.near(P.so, 300) || there()); if (t.near(P.so, 300)) { t.bark('haitac', 'Tô phở kìa! Thuyền trưởng Nóc mải đi kiếm bản đồ, hai ngày rồi tụi tao chưa ăn gì!'); d.wave(['haitac', 'haitac', 'haisung', 'haitac'], P.so, {lo: 40, hi: 230}); }
    yield* t.until(() => t.near(P.ong, 150));
    carry = false; for (const q of warmers) t.drop(q); hot = heat > 0.55; const warm = heat > 0.2; t.unbar(bar); t.note(''); Object.assign(bowl, {x: P.ong.x + 58, y: P.ong.y + 14, up: 20, table: 1});
    d.rest({x: P.san.x, y: P.san.y + 40}, 'Mũi Gió'); d.owe(); d.heal(0.5); ong.act = 'vui';
    yield* t.say('ong', hot ? 'Còn bốc khói! Bốn mươi năm nay chưa tô nào tới đây mà còn bốc khói.' : warm ? 'Còn âm ấm. Vậy là đi nhanh lắm rồi đó.' : 'Nguội ngắt… Mà vẫn ngon. Bả nấu lúc nào cũng ngon.');
    t.earn(hot ? 'Phở còn bốc khói' : warm ? 'Phở còn âm ấm' : 'Phở nguội, ông vẫn khen ngon', hot ? 10 : warm ? 5 : 1); ong.act = 'dung';
    yield* t.say('ong', 'Khoan ăn đã. Đèn tắt từ chiều, ngoài kia còn thuyền chưa về.', 'Tụi hải tặc thích biển tối lắm. {Cậu|Mấy cậu} giữ sân giùm, ta thắp đèn!');
    // The yard, until the lamp is lit.
    ong.act = 'lam'; let lit = 0; const yard = {x: P.san.x, y: P.san.y, guard: 420}, near = () => d.standing().some(h => gap(h, yard) < 560), lamp = t.bar('THẮP ĐÈN', () => lit, '#ffe27a'), WAVES = [[0, ['haitac', 'haitac', 'haitac']], [9, ['haisung', 'haitac', 'haipao']], [19, ['haitac', 'haisung', 'haitac', 'haitac']]], sent = [];
    t.goal('Giữ sân cho ông Sáu thắp đèn', yard);
    for (let c = 0; lit < 1;) { if (near()) { lit += t.dt / 27; c += t.dt; } hunt.dark = Math.min(1, hunt.dark + t.dt * 0.05); while (sent.length < 3 && c >= WAVES[sent.length][0]) { if (sent.length === 1) t.bark('haitac', 'Đèn mà sáng là tàu bè né hết! Đập nó!'); sent.push(d.wave(WAVES[sent.length][1], yard, {lo: 190, hi: 380})); } yield; }
    t.unbar(lamp); den.lit = 1; ong.act = 'vui'; d.e.emit('dem', P.den, -1, 'ĐÈN SÁNG RỒI!');
    for (const w of sent) w.left = 0; d.later = [];
    for (const m of [...d.mobs]) if (m.hot && !m.def.big && m.kind !== 'doi') { const f = t.folk('chay', m.p.x, m.p.y, {sheet: 'm', kind: m.kind, speed: 250, wing: true}); d.remove(m); t.also((function* () { yield* t.walk(f, f.x + (f.x < P.den.x ? -520 : 420), f.y + 260); t.gone(f); })()); }
    t.bark('haitac', 'Chói quá! Chói quá! Chạy!'); t.goal('Ba chiếc thuyền ngoài khơi đang quay mũi vào bờ'); yield* t.wait(2.6);
    yield* t.say('ong', 'Thấy ba đốm sáng ngoài kia không? Thuyền về đó. Nhờ {cậu|mấy cậu} hết.');
    yield* t.say('ong', t.past('dao') === 'that' ? 'Hôm rồi có chiếc thuyền nhỏ ra khỏi sương, đi về năm chuyến, nhắm đúng đèn của ta. Bảy năm, ta biết mà.' : 'Bảy năm trước có chiếc máy bay vô vùng sương đằng kia, không thấy ra. Đêm nào ta cũng chừa cho nó một vòng đèn.');
    const k = yield* t.ask('ong', 'Tô này nhiều quá, một mình ta ăn không hết đâu.', [{t: 'Ngồi xuống ăn chung', s: 'Bốn mươi năm ông toàn ăn một mình'}, {t: '“Ông ăn đi, {con|tụi con} còn phải về”', s: 'Ông gói cho chút quà đường'}]);
    if (k === 0) { yield* t.say('ong', 'Vậy thì… để ta lấy thêm {đôi đũa|' + t.so(t.many) + ' đôi đũa}. Lâu rồi mới lấy {đôi thứ hai|tới nhiêu đó}.'); d.heal(1); } else { yield* t.say('ong', 'Ừ, đường xa. Cầm theo cái này, ngoài khơi người ta hay tặng ta.'); t.earn('Quà của ông Sáu', 6); }
    t.home({x: P.san.x - 90, y: P.san.y + 70}, k === 0 ? '{Hai người|Cả đám} ăn chung một tô, {ngồi|mỗi người được hai đũa, ngồi} nhìn ba chiếc thuyền cập bến. Không ai nói gì, mà vui.' : 'Đi tới cổng, quay lại nhìn, đèn vẫn quét đều. Trong nhà có tiếng húp phở rất to.', k === 0 ? 'an' : 've');
  };

  // ==== Sáu Con Vịt Con · B · dắt đàn ====================================================================
  // They hide in the rice and quack. Found ones walk behind you in a line, and lie down when a monster is near.
  S.vit = function* (t, d) {
    const P = d.pt, hunt = d.s.dg.hunt; hunt.dark = 0.56;
    const ti = t.folk('beti', P.ti.x, P.ti.y, {name: 'Bé Tí', act: 'so'}); d.thing('chuong', P.chuong.x, P.chuong.y); const trau = d.thing('traunam', P.trau.x, P.trau.y);
    for (const k of [0, 1, 2]) d.thing('dongrom', P['rom' + k].x, P['rom' + k].y, {look: k}); for (const [x, y, l] of [[72, 34, 0], [78, 34, 1], [75, 35, 2], [73, 36, 1], [79, 36, 0], [20, 19, 1], [18, 19, 2]]) pond(d, x, y, l);
    // Six nests out of fourteen, not two in one field.
    const nests = []; for (const n of mix(Array.from({length: d.plan.nests}, (_, k) => k))) { const p = P['vit' + n]; if (nests.length < 6 && d.piece(p) === d.piece(d.camp) && gap(p, d.camp) > 420 && nests.every(q => gap(q, p) > 440)) nests.push(p); }
    const ducks = nests.map((p, k) => t.folk('vit' + k, p.x, p.y, {sheet: 't', kind: 'vit', scale: 0.86, hide: true, speed: 230, wing: true, state: 'tron'}));
    for (const [x, y, l] of [[45, 16, ['nhen', 'nhen']], [59, 17, ['nhot', 'nam']], [39, 30, ['nhot', 'nhot']], [51, 32, ['nam', 'nhen']], [27, 27, ['nhot', 'nhot']], [66, 20, ['doi', 'doi', 'nhen']], [71, 27, ['nam', 'nhot', 'nhot']]]) d.live(l, {x: x * T, y: y * T}, 1);
    yield* t.wait(0.4);
    yield* t.say('beti', 'Em tính giấu… ý, em mở cửa có chút xíu à! Mà tụi nó chạy hết trơn, sáu con!', 'Tụi nó trốn trong lúa. Đứng gần là nghe “cạp cạp”. Thấy người là tụi nó đi theo liền!'); ti.act = 'dung';
    const line = [], trail = []; let found = 0, scared = 0, toad = null, done = false;
    const got = () => ducks.filter(f => f.state === 'theo').length, lost = () => ducks.filter(f => f.state === 'so'), hiding = () => ducks.filter(f => f.state === 'tron');
    const danger = (f, r) => d.mobs.some(m => m.hot && !m.calm && !m.yielded && !m.gone && gap(m.p, f) < r) || d.mobs.some(m => !m.gone && gap(m.p, f) < 90);
    t.also((function* () {   // the line behind you
      for (;;) {
        const me = t.lead()(), p = trail[trail.length - 1];
        if (!p || gap(p, me) > 9) { if (p && gap(p, me) > 700) trail.length = 0; trail.push({x: me.x, y: me.y + 4}); if (trail.length > 90) trail.shift(); }
        line.forEach((f, k) => {
          if (f.state === 'so') return;
          const q = trail[Math.max(0, trail.length - 5 - k * 4)]; if (!q) return;
          const g = gap(f, q); if (g > 900) { f.x = q.x; f.y = q.y; } else if (g > 8) { f.to = {x: q.x, y: q.y}; f.pace = Math.min(400, 130 + g * 2.6); } else f.to = null;
          if (f !== toad && !done && danger(f, 118)) { f.state = 'so'; f.to = null; f.act = 'so'; scared++; line.splice(line.indexOf(f), 1); d.e.emit('capcap', f, -1, 'CẠP!'); if (scared === 1) t.bark('beti', 'Nó sợ quái, nó nằm bẹp xuống rồi! Đuổi quái đi, rồi quay lại đón nó!'); }
        });
        for (const f of ducks) if (f.state === 'so') { f.act = 'so'; f.to = null; if (t.near(f, 84) && !danger(f, 200)) { f.state = 'theo'; f.jump = 0.35; join(f); d.e.emit('capcap', f, -1, 'cạp!'); } }
        for (const f of ducks) if (f.state === 'tron' && t.near(f, 88)) { f.state = 'theo'; f.hide = false; f.jump = 0.4; found++; join(f); d.e.emit('capcap', f, -1, 'CẠP CẠP!'); d.e.emit('go', f, 0, 'VỊT ' + found + '/6'); d.heal(0.15); if (found === 3) d.owe(); if (found === 1) t.bark('beti', 'Con Út đó! Nó hay đi sau cùng lắm.'); }
        yield;
      }
    })());
    const join = f => { if (line.includes(f)) return; const k = toad ? line.indexOf(toad) : -1; if (k >= 0) line.splice(k, 0, f); else line.push(f); };
    t.also((function* () {   // listen: the nearest one quacks, and you can tell from where
      let rest = 1.5;
      while (!done) {
        const me = t.lead()(), f = hiding().sort((a, b) => gap(a, me) - gap(b, me))[0]; rest -= t.dt;
        if (f) { const g = gap(f, me); if (rest <= 0) { rest = g < 500 ? 1.7 : 3; d.e.emit('capcap', f, -1, g < 1000 ? 'cạp cạp' : ''); } t.note('Nghe “cạp cạp” ' + (g < 330 ? 'ngay ' : '') + side(me, f) + (t.people().length > 1 ? ' ' + (me.name || '') : '') + (g < 330 ? ', sát bên rồi' : g < 900 ? ', gần thôi' : ', còn xa')); trau.left = f.x < trau.x; } else t.note('');
        yield;
      }
    })());
    t.put({x: P.trau.x, y: P.trau.y + 40, act: 'Vỗ lưng con trâu', stay: true, r: 84, run: function* () { trau.moo = 1.2; d.e.emit('trau', trau, -1); const f = hiding().sort((a, b) => gap(a, trau) - gap(b, trau))[0]; t.bark('toi', f ? 'Con trâu ngoảnh ' + side(trau, f) + ', nhìn hoài không chớp mắt.' : 'Con trâu thở ra một cái, dài và rất hài lòng.'); }});
    const gate = {x: P.chuong.x + 70, y: P.chuong.y + 110};
    while (got() < 6) {
      hunt.dark = Math.min(0.78, hunt.dark + t.dt * 0.0012);
      const back = lost();
      t.goal(back.length ? 'Đón ' + back.length + ' con vịt đang nằm bẹp vì sợ' : 'Tìm vịt trong ruộng lúa · ' + found + '/6', ...(back.length ? back : t.auto ? hiding() : []));
      if (found >= 5 && !toad) {   // somebody else likes walking in a line
        const tail = line[line.length - 1] || t.me; toad = t.folk('coc', tail.x - 60, tail.y + 30, {sheet: 't', kind: 'coc', scale: 0.9, speed: 230, wing: true}); toad.state = 'theo'; line.push(toad);
      }
      yield;
    }
    t.bark('beti', 'Đủ rồi! Dắt tụi nó về chuồng đi!');
    d.wave(['nhot', 'nhot', 'nam'], P.trau, {lo: 200, hi: 420});
    for (;;) { const back = lost(); if (!back.length && t.near(gate, 150) && !d.mobs.some(m => m.hot && !m.gone && gap(m.p, gate) < 420)) break; t.goal(back.length ? 'Quay lại đón ' + back.length + ' con đang sợ' : 'Dắt cả đàn về chuồng · đi đầu cho vịt theo', ...(back.length ? back : [gate])); yield; }
    done = true; ti.x = gate.x + 90; ti.y = gate.y - 10; ti.a = Math.PI;
    yield* t.wait(0.5);
    yield* t.say('beti', 'Một, hai, ba, bốn, năm, sáu…', '…bảy?'); d.e.emit('capcap', toad, -1, 'ộp… à, cạp.');
    yield* t.say('coc', '…Cạp.');
    const k = yield* t.ask('beti', 'Con này… sao nó sần sùi vậy ta?', [{t: 'Cho nó ở chung', s: 'Nó xếp hàng thẳng nhất đàn'}, {t: 'Dắt nó ra ao', s: 'Ngoài đó nó có bạn'}]);
    const pen = [...line].filter(f => f !== toad); line.length = 0;
    pen.forEach((f, n) => { t.also((function* () { yield* t.wait(n * 0.22); yield* t.walk(f, P.chuong.x - 60 + n * 26, P.chuong.y + 78 + (n % 2) * 12, 190); f.act = 'vui'; })()); });
    let at = gate;
    if (k === 0) { t.also((function* () { yield* t.walk(toad, gate.x - 40, gate.y + 20, 190); toad.act = 'vui'; toad.name = 'Vịt Thứ Bảy'; })()); yield* t.say('beti', 'Vậy nó tên là Bảy! Bảy ơi, vô đây!'); }
    else { at = {x: P.ao.x - 40, y: P.ao.y - 70}; line.push(toad); t.goal('Dắt con cóc ra Ao Sen', at); yield* t.arrive(at, 130); line.length = 0; yield* t.walk(toad, P.ao.x + 40, P.ao.y + 60, 220); d.e.emit('sup', toad, -1); toad.act = 'vui'; yield* t.say('coc', 'Ộp!'); for (let n = 0; n < 2; n++) t.folk('ban' + n, P.ao.x + 90 + n * 70, P.ao.y + 40 + n * 40, {sheet: 't', kind: 'coc', scale: 0.9}); t.bark('coc', 'ỘP! ỘP! ỘP!'); }
    // Thieves like ducks too.
    yield* t.wait(0.8); t.bark('trom', k === 0 ? 'Bảy con vịt béo! Hốt hết!' : 'Chủ đi vắng rồi! Ghé ao bắt cóc trước, vịt tính sau!');
    const w = d.wave(['cuop', 'cuop', 'cuopna', 'cuop', 'cuopna'], at, {lo: 230, hi: 400, gap: 0.25});
    for (const f of t.v.folk.filter(q => q.kind === 'coc')) d.bite(f, {dmg: 15, every: 1, reach: 70, range: 420, speed: 210});
    t.bark('beti', 'Coi con cóc kìa! Nó phóng lưỡi dính mặt tên trộm luôn!');
    yield* t.count('Đuổi bọn trộm vịt', w, at); ti.act = 'vui';
    if (!scared) t.earn('Không con nào phải sợ', 10);
    t.home({x: at.x + 90, y: at.y + 70}, k === 0 ? 'Bé Tí đóng cửa chuồng hai lần cho chắc. Bên trong có sáu tiếng cạp cạp và một tiếng ộp, cố nói cho giống.' : 'Tối đó ngoài ao kêu ộp ộp vang cả đồng. Trong chuồng, sáu con vịt con trả lời lại.', k === 0 ? 'coc' : 'ao');
  };
})();
