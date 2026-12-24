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
    cau: {k: 'lancan', riddle: 'Nước chảy dưới chân, mà chân vẫn khô', hint: 'Dưới chân có nước mà chân khô: cây cầu gỗ.', none: 'Dưới gầm cầu chỉ có con cá đang ngủ.'},
    bunhin: {k: 'bunhin', riddle: 'Ông này dang tay cả ngày mà không ôm ai', hint: 'Dang tay cả ngày: con bù nhìn ngoài ruộng bắp.', none: 'Trong túi bù nhìn có nửa trái bắp, chim ăn dở.'},
    gieng: {k: 'gieng', riddle: 'Cúi xuống thì có một cụ rùa già ngó lên', hint: 'Cúi xuống thấy mặt mình: cái giếng cũ.', none: 'Dưới giếng chỉ thấy bóng mình.'},
    cayda: {k: 'cayda', riddle: 'Một cụ còn già hơn ta, râu dài chạm đất', hint: 'Râu dài chạm đất: rễ cây đa.', none: 'Trong hốc cây là tổ chim. Bị chim mẹ mổ một cái.'},
    mieu: {k: 'mieu', riddle: 'Nhà nhỏ, ta chui không lọt, mà trước cửa lúc nào cũng có trái cây', hint: 'Nhà nhỏ, trước cửa có trái cây: cái miếu.', none: 'Chỉ có ba trái chuối người ta cúng.'},
    thuyen: {k: 'thuyenup', riddle: 'Sinh ra để nằm ngửa dưới nước, mà nằm sấp trên bờ', hint: 'Nằm sấp trên bờ: chiếc thuyền úp.', none: 'Dưới thuyền chỉ có một chiếc dép.'}
  };
  S.kinh = function* (t, d) {
    const P = d.pt, all = Object.keys(NOOKS), order = mix(all).slice(0, 3);
    const rua = t.folk('rua', P.rua.x, P.rua.y, {sheet: 'q', kind: 'rua', name: 'Cụ Rùa', scale: 0.72});
    for (const id of all) d.thing(NOOKS[id].k, P[id].x, P[id].y);
    d.thing('nha', 8 * T + 32, 18 * T + 40); d.thing('banda', 18 * T + 32, 21 * T + 32); for (const [x, y] of [[37, 16], [43, 15], [52, 14], [58, 16], [30, 21], [66, 22], [34, 31], [44, 32], [54, 32], [48, 24]]) pond(d, x, y, (x + y) % 3);
    for (let y = 21; y <= 32; y += 2) for (let x = 77; x <= 87; x += 1.2) if ((y < 25 || y > 28 || x > 84.5) && Math.random() < 0.86) stalk(d, x, y);
    for (const [x, y, l] of [[20, 14, ['nhot', 'nhot']], [36, 9, ['nam', 'nhot']], [61, 9, ['nhot', 'nhot', 'doi']], [78, 18, ['nam', 'nam']], [72, 34, ['nhot', 'nhot']], [48, 38, ['nam', 'nhot']], [24, 33, ['nhot', 'doi']]]) d.live(l, {x: x * T, y: y * T}, 1);
    yield* t.wait(0.4);
    yield* t.say('rua', 'Ta đi một vòng hồ, về tới nhà thì thiếu ba món: cây gậy, gói trà, cặp kính.', 'Trà sen đó ta mang cho một ông bạn già. Ông ấy gác đêm ngoài đền.', 'Ghé chỗ nào ta cũng ghi lại. Có điều ta không ghi tên, chỉ tả thôi. Đọc rồi tìm giùm ta.');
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
      if (n === 0) { d.e.emit('go', at, 0, shout); t.bark('toi', 'Cây gậy đây rồi. Trên cán có khắc: “Của Rùa. Nhặt được xin trả lại”.'); }
      else if (n === 1) {
        t.bark('toi', 'Gói trà đây, mà bị bầy nhớt vây rồi.'); t.goal('Giành lại gói trà từ lũ nhớt', at);
        yield* t.fight(['nhot', 'nhot', 'nhot', 'nam', 'nhot'], at, {lo: 60, hi: 190});
        d.e.emit('go', at, 0, shout); t.bark('toi', 'Gói trà chưa rách. Hơi dính nhớt.');
      } else {
        d.e.emit('go', at, 0, shout);
        yield* t.say('toi', 'Có cái bao mà không có kính. Trong bao kẹp một tờ giấy.');
        yield* t.say('nhatky', '“Nếu lại quên: ở trên trán.”');
      }
      if (right === 'gieng' && !purple++) t.also(well());
      yield* t.wait(0.4);
    }
    function* well() {   // the purple slip is at the bottom, whoever looks twice gets it
      yield* t.wait(1); t.bark('toi', 'Dưới giếng có tờ giấy màu tím mắc vào vách. Giếng này sâu quá, nhìn không thấy đáy.');
      t.put({x: P.gieng.x + 46, y: P.gieng.y + 40, act: 'Thả gàu xuống vớt', secs: 1.4, r: 78, run: function* () { yield* t.purple('Một mảnh giấy tím, khô ráo. Trên đó ghi một cái tên, cái tên Cụ Rùa vẫn gọi xuống giếng mỗi chiều.'); }});
    }
    const home = {x: P.rua.x + 10, y: P.rua.y + 60};
    t.goal('Mang đồ về cho Cụ Rùa', home); yield* t.arrive(home, 170);
    yield* t.say('rua', 'Gậy đủ, trà đủ. Còn cặp kính đâu? Không có nó ta chẳng thấy gì.');
    const k = yield* t.ask('toi', 'Cặp kính đang nằm trên trán Cụ Rùa.', [{t: 'Nói thật: “Kính ở trên trán cụ”', s: 'Cụ sẽ hơi quê'}, {t: 'Lén lấy xuống, coi như vừa tìm ra', s: 'Cụ khỏi quê'}]);
    rua.act = 'vui';
    if (k === 0) yield* t.say('rua', 'Trên trán ta? …Ờ. Đúng là có đây.', 'Ta còn viết giấy dặn mình nữa mà vẫn quên. Chuyện này đừng kể ai nghe.');
    else yield* t.say('rua', 'Tìm ra rồi à? Chắc ta làm rớt xuống hồ. {Cậu|Mấy cậu} lặn giỏi thật.');
    yield* t.say('rua', t.many > 1 ? 'Đeo vào thấy rõ rồi. {N} người, đủ cả. Còn bầy nhớt sau lưng là đi chung với mấy cậu à?' : 'Đeo vào thấy rõ rồi. Còn bầy nhớt sau lưng là đi chung với cậu à?'); rua.act = 'dung';
    if (k === 0) { d.bite(rua, {dmg: 26, every: 1, reach: 76, range: 380, speed: 120}); t.bark('rua', 'Đưa ta cây gậy.'); }
    const w = d.wave(['nhot', 'nhot', 'nam', 'nhot', 'nam', 'doi', 'nhot'], home, {lo: 170, hi: 320, gap: 0.16});
    yield* t.count(k === 0 ? 'Cùng Cụ Rùa đuổi bầy nhớt' : 'Đuổi bầy nhớt đi', w, home); rua.act = 'vui';
    if (!wrong) t.earn('Không lục nhầm chỗ nào', 10);
    t.home({x: P.rua.x + 40, y: P.rua.y + 130}, k === 0 ? 'Cụ Rùa pha trà, rót {hai chén|đủ chén cho cả đám}, rồi rót dư một chén để riêng ra. Trà nguội, cụ gói phần còn lại, chống gậy đi về phía đền.' : 'Cụ Rùa đi quanh hồ, gặp ai cũng kể có {người|cả một đội} lặn xuống đáy hồ tìm kính cho cụ. {Bạn không biết bơi|Cả đội không ai biết bơi}.', k === 0 ? 'that' : 'gia');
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
    yield* t.say('bahai', 'Ông Sáu gác đèn ngoài đó bốn mươi năm rồi, tối nào cũng ăn một tô phở của tôi.', '{Đội lên đầu cho chắc|Một người bưng, còn lại dọn đường}. Gió lớn thì nép vào giàn lưới, nguội thì ghé bếp than của dân chài.');
    ba.act = 'vui';
    const bar = t.bar('ĐỘ NÓNG', () => heat, '#ff8a3a');
    let carry = true;
    t.also((function* () {
      while (carry) {
        const me = t.lead()();
        if (me !== holder) { holder = me; last = me.hp; }
        if (me.hp < last - 0.5 && me.alive) { heat = Math.max(0, heat - 0.07); spilt++; d.e.emit('sanh', {x: me.x, y: me.y - 40}, -1); if (spilt === 1) t.bark('toi', 'Đổ mất một ít rồi. Bị đánh trúng là phở đổ.'); }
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
    const warmers = stoves.map((q, k) => t.put({x: q.x, y: q.y + 38, act: 'Hâm lại tô phở', secs: 1.5, r: 86, main: true, run: function* () { heat = 1; q.used = 1; d.e.emit('sotnong', q, -1); d.heal(0.3); if (!k) t.bark('toi', 'Nóng lại rồi. Đi tiếp thôi.'); }}));
    t.goal('Bưng tô phở ra Mũi Gió', P.ong);
    // Everybody on the cape has a nose.
    d.live(['haitac', 'doi'], {x: 33 * T, y: 20 * T}, 1); d.live(['haitac', 'haisung'], {x: 51 * T, y: 26 * T}, 1); d.live(['doi', 'doi', 'haitac'], {x: 76 * T, y: 26 * T}, 1);
    // Three places where they lie in wait. Whoever finds a way round one has earned it: the next place opens all the same.
    const there = () => t.near(P.ong, 150);
    let w0 = null; yield* t.until(() => t.near(P.doc, 260) || t.near(P.eo, 260) || t.near(P.so, 300) || there());
    if (t.near(P.doc, 260)) { t.bark('haitac', 'Đứng lại. Trong tô là phở phải không? Để lại đây!'); w0 = d.wave(['haitac', 'haitac', 'haitac'], P.doc, {lo: 60, hi: 220}); }
    yield* t.until(() => t.near(P.eo, 260) || w0 && d.done(w0) && t.near(P.bep1, 200) || t.near(P.so, 300) || there());
    if (!there()) d.rest({x: P.bep1.x, y: P.bep1.y + 60}, 'Xóm Chài');
    yield* t.until(() => t.near(P.eo, 280) || t.near(P.so, 300) || there()); if (t.near(P.eo, 280)) d.wave(['doi', 'doi', 'haisung', 'doi'], P.eo, {lo: 40, hi: 220});
    yield* t.until(() => t.near(P.so, 300) || there()); if (t.near(P.so, 300)) { t.bark('haitac', 'Giật tô phở đi! Thuyền trưởng Nóc lo tìm bản đồ, hai ngày rồi không ai phát cơm!'); d.wave(['haitac', 'haitac', 'haisung', 'haitac'], P.so, {lo: 40, hi: 230}); }
    yield* t.until(() => t.near(P.ong, 150));
    carry = false; for (const q of warmers) t.drop(q); hot = heat > 0.55; const warm = heat > 0.2; t.unbar(bar); t.note(''); Object.assign(bowl, {x: P.ong.x + 58, y: P.ong.y + 14, up: 20, table: 1});
    d.rest({x: P.san.x, y: P.san.y + 40}, 'Mũi Gió'); d.owe(); d.heal(0.5); ong.act = 'vui';
    yield* t.say('ong', hot ? 'Còn bốc khói à? Bốn mươi năm nay ta toàn ăn phở nguội.' : warm ? 'Còn ấm. Vậy là đi nhanh lắm rồi.' : 'Nguội rồi. Không sao, ta ăn quen phở nguội.');
    t.earn(hot ? 'Phở còn bốc khói' : warm ? 'Phở còn âm ấm' : 'Phở nguội, ông vẫn khen ngon', hot ? 10 : warm ? 5 : 1); ong.act = 'dung';
    yield* t.say('ong', 'Khoan ăn đã. Đèn tắt từ chiều, ngoài kia còn thuyền chưa về.', 'Đèn tắt là hải tặc mò tới. {Cậu|Mấy cậu} giữ sân, để ta thắp lại.');
    // The yard, until the lamp is lit.
    ong.act = 'lam'; let lit = 0; const yard = {x: P.san.x, y: P.san.y, guard: 420}, near = () => d.standing().some(h => gap(h, yard) < 560), lamp = t.bar('THẮP ĐÈN', () => lit, '#ffe27a'), WAVES = [[0, ['haitac', 'haitac', 'haitac']], [9, ['haisung', 'haitac', 'haipao']], [19, ['haitac', 'haisung', 'haitac', 'haitac']]], sent = [];
    t.goal('Giữ sân cho ông Sáu thắp đèn', yard);
    for (let c = 0; lit < 1;) { if (near()) { lit += t.dt / 27; c += t.dt; } hunt.dark = Math.min(1, hunt.dark + t.dt * 0.05); while (sent.length < 3 && c >= WAVES[sent.length][0]) { if (sent.length === 1) t.bark('haitac', 'Đừng để lão thắp đèn! Đèn sáng là thuyền né hết!'); sent.push(d.wave(WAVES[sent.length][1], yard, {lo: 190, hi: 380})); } yield; }
    t.unbar(lamp); den.lit = 1; ong.act = 'vui'; d.e.emit('dem', P.den, -1, 'ĐÈN SÁNG RỒI!');
    for (const w of sent) w.left = 0; d.later = [];
    for (const m of [...d.mobs]) if (m.hot && !m.def.big && m.kind !== 'doi') { const f = t.folk('chay', m.p.x, m.p.y, {sheet: 'm', kind: m.kind, speed: 250, wing: true}); d.remove(m); t.also((function* () { yield* t.walk(f, f.x + (f.x < P.den.x ? -520 : 420), f.y + 260); t.gone(f); })()); }
    t.bark('haitac', 'Đèn sáng rồi! Rút!'); t.goal('Ba chiếc thuyền ngoài khơi đang quay mũi vào bờ'); yield* t.wait(2.6);
    yield* t.say('ong', 'Ba đốm sáng ngoài kia là thuyền đang về. Cảm ơn {cậu|mấy cậu}.');
    yield* t.say('ong', t.past('dao') === 'that' ? 'Hôm rồi có chiếc thuyền nhỏ ra khỏi sương, đi về năm chuyến, nhắm đúng đèn của ta. Ta chờ bảy năm rồi.' : 'Bảy năm trước có chiếc máy bay vào vùng sương đằng kia, không thấy ra. Đêm nào ta cũng quét đèn qua đó một vòng.');
    const k = yield* t.ask('ong', 'Tô này nhiều, một mình ta ăn không hết. Ở lại ăn với ta không?', [{t: 'Ngồi xuống ăn chung', s: 'Lâu rồi ông mới có người ăn cùng'}, {t: '“Ông ăn đi, {con|tụi con} còn phải về”', s: 'Ông gói cho chút quà đi đường'}]);
    if (k === 0) { yield* t.say('ong', 'Để ta lấy thêm {đôi đũa|' + t.so(t.many) + ' đôi đũa}. Đũa trong tủ lâu không dùng, chờ ta rửa lại.'); d.heal(1); } else { yield* t.say('ong', 'Ừ, đường xa. Cầm theo gói này, thuyền về hay cho ta.'); t.earn('Quà của ông Sáu', 6); }
    t.home({x: P.san.x - 90, y: P.san.y + 70}, k === 0 ? '{Hai người|Cả đám} ăn chung một tô, {ngồi|mỗi người được hai đũa, ngồi} nhìn ba chiếc thuyền cập bến. Ông Sáu rửa tô, bỏ vào đó một con ốc biển.' : 'Đi tới cổng quay lại nhìn, đèn vẫn quét đều. Ông Sáu ngồi ăn bên cửa sổ, mắt vẫn nhìn ra biển.', k === 0 ? 'an' : 've');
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
    yield* t.say('beti', 'Em mở cửa chuồng để tìm chỗ giấu… để tìm đồ. Quay lại thì sáu con vịt chạy hết rồi.', 'Tụi nó trốn trong lúa. Lại gần sẽ nghe “cạp cạp”. Thấy người là tụi nó đi theo.'); ti.act = 'dung';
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
          if (f !== toad && !done && danger(f, 118)) { f.state = 'so'; f.to = null; f.act = 'so'; scared++; line.splice(line.indexOf(f), 1); d.e.emit('capcap', f, -1, 'CẠP!'); if (scared === 1) t.bark('beti', 'Nó sợ quái nên nằm bẹp xuống rồi. Đuổi quái đi, rồi quay lại đón nó!'); }
        });
        for (const f of ducks) if (f.state === 'so') { f.act = 'so'; f.to = null; if (t.near(f, 84) && !danger(f, 200)) { f.state = 'theo'; f.jump = 0.35; join(f); d.e.emit('capcap', f, -1, 'cạp!'); } }
        for (const f of ducks) if (f.state === 'tron' && t.near(f, 88)) { f.state = 'theo'; f.hide = false; f.jump = 0.4; found++; join(f); d.e.emit('capcap', f, -1, 'CẠP CẠP!'); d.e.emit('go', f, 0, 'VỊT ' + found + '/6'); d.heal(0.15); if (found === 3) d.owe(); if (found === 1) t.bark('beti', 'Con đó là con Út, lúc nào cũng đi sau cùng.'); }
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
    t.put({x: P.trau.x, y: P.trau.y + 40, act: 'Vỗ lưng con trâu', stay: true, r: 84, run: function* () { trau.moo = 1.2; d.e.emit('trau', trau, -1); const f = hiding().sort((a, b) => gap(a, trau) - gap(b, trau))[0]; t.bark('toi', f ? 'Con trâu cứ ngoảnh ' + side(trau, f) + '. Chắc có con vịt bên đó.' : 'Con trâu nhai cỏ, không nhìn đi đâu nữa.'); }});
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
    t.bark('beti', 'Đủ sáu con rồi! Dắt về chuồng giùm em!');
    d.wave(['nhot', 'nhot', 'nam'], P.trau, {lo: 200, hi: 420});
    for (;;) { const back = lost(); if (!back.length && t.near(gate, 150) && !d.mobs.some(m => m.hot && !m.gone && gap(m.p, gate) < 420)) break; t.goal(back.length ? 'Quay lại đón ' + back.length + ' con đang sợ' : 'Dắt cả đàn về chuồng · đi đầu cho vịt theo', ...(back.length ? back : [gate])); yield; }
    done = true; ti.x = gate.x + 90; ti.y = gate.y - 10; ti.a = Math.PI;
    yield* t.wait(0.5);
    yield* t.say('beti', 'Một, hai, ba, bốn, năm, sáu…', 'Bảy?'); d.e.emit('capcap', toad, -1, 'ộp… cạp.');
    yield* t.say('coc', 'Cạp.');
    const k = yield* t.ask('beti', 'Con này là con cóc mà. Giờ tính sao với nó?', [{t: 'Cho nó ở chung', s: 'Nó xếp hàng thẳng nhất đàn'}, {t: 'Dắt nó ra ao', s: 'Ngoài đó có cóc khác'}]);
    const pen = [...line].filter(f => f !== toad); line.length = 0;
    pen.forEach((f, n) => { t.also((function* () { yield* t.wait(n * 0.22); yield* t.walk(f, P.chuong.x - 60 + n * 26, P.chuong.y + 78 + (n % 2) * 12, 190); f.act = 'vui'; })()); });
    let at = gate;
    if (k === 0) { t.also((function* () { yield* t.walk(toad, gate.x - 40, gate.y + 20, 190); toad.act = 'vui'; toad.name = 'Vịt Thứ Bảy'; })()); yield* t.say('beti', 'Vậy gọi nó là Bảy. Bảy, vào chuồng!'); }
    else { at = {x: P.ao.x - 40, y: P.ao.y - 70}; line.push(toad); t.goal('Dắt con cóc ra Ao Sen', at); yield* t.arrive(at, 130); line.length = 0; yield* t.walk(toad, P.ao.x + 40, P.ao.y + 60, 220); d.e.emit('sup', toad, -1); toad.act = 'vui'; yield* t.say('coc', 'Ộp!'); for (let n = 0; n < 2; n++) t.folk('ban' + n, P.ao.x + 90 + n * 70, P.ao.y + 40 + n * 40, {sheet: 't', kind: 'coc', scale: 0.9}); t.bark('coc', 'ỘP! ỘP! ỘP!'); }
    // Thieves like ducks too.
    yield* t.wait(0.8); t.bark('trom', k === 0 ? 'Bảy con vịt! Bắt hết đi!' : 'Bắt mấy con cóc trước! Vịt tính sau!');
    const w = d.wave(['cuop', 'cuop', 'cuopna', 'cuop', 'cuopna'], at, {lo: 230, hi: 400, gap: 0.25});
    for (const f of t.v.folk.filter(q => q.kind === 'coc')) d.bite(f, {dmg: 15, every: 1, reach: 70, range: 420, speed: 210});
    t.bark('beti', 'Con cóc đánh trộm kìa! Lưỡi nó dính mặt tên đó rồi!');
    yield* t.count('Đuổi bọn trộm vịt', w, at); ti.act = 'vui';
    if (!scared) t.earn('Không con nào phải sợ', 10);
    t.home({x: at.x + 90, y: at.y + 70}, k === 0 ? 'Bé Tí cài cửa chuồng hai lần cho chắc. Đêm đó trong chuồng có sáu tiếng cạp cạp và một tiếng ộp.' : 'Tối đó ngoài ao ộp ộp tới khuya. Trong chuồng, sáu con vịt con cạp cạp đáp lại.', k === 0 ? 'coc' : 'ao');
  };
})();
