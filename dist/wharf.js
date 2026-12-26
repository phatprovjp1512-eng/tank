// Hội Thợ Săn: "Chuyến Xe Không Điểm Đến", the opening of the game, part 3: Bến Tàn Canh. Through a gate and out of the fog: those who
// lived through other nights, the law of the fog, families who call once more from the other side, guilds that take one in or do not,
// one lamp too many, and the guild that goes when somebody calls.
// What is true: prototypes/hoi-tho-san/truyen/chuyen-xe-khong-diem-den.md, 4, 5 and 6. Part 2: ward.js. How it looks: bus-art.js.
(() => {
  'use strict';
  const S = Tale.SCRIPTS, {KINDS, DOCS} = Explore, {lead, hero, talk, begin, person, carry, pair, one} = Opening;
  Object.assign(Tale.WHO, {
    kyluc: {name: 'Cô Ký Lục', pic: ['f', 'chepluat'], color: '#c9b8ff'}, gac: {name: 'Người Gác Cổng', pic: ['f', 'gaccong'], color: '#b8d8b0'}, laibuon: {name: 'Lái Buôn Sương', pic: ['f', 'laibuon'], color: '#ffc27a'}, dichao: {name: 'Dì Ba Cháo', pic: ['f', 'bachao'], color: '#ffb8a0'},
    benbo: {name: 'Cô Đội Nón Lá', pic: ['f', 'benbo'], color: '#a8d8ff'}, bencha: {name: 'Anh Áo Nâu', pic: ['f', 'bencha'], color: '#e0c0a0'}, bengia: {name: 'Bà Áo Tím', pic: ['f', 'bengia'], color: '#d8c0f0'}, tiengden: {name: 'Tiếng Gọi Bên Kia Sông', pic: ['x', 'den'], color: '#ffd9a0'}
  });
  Saga.CLUES.mo.push(
    {id: 'luatsuong', name: 'Luật của sương', means: 'Ai bỏ lỡ một tiếng gọi thì bị sương kéo vào. Trả lời được tiếng gọi đó thì về nhà được.', where: 'Quầy ghi sổ ở bến'},
    {id: 'caimen', name: 'Cái mền của Đậu', means: 'Chị đắp mền đi chung chuyến 32 với Đậu, sáng ra lên xe trước nên bỏ sót con bé. Đêm nào chị cũng quay lại tìm, mà ngồi xe lâu quá nên quên mất.', where: 'Bến Tàn Canh'},
    {id: 'cau9', name: 'Cầu Số 9, chưa xong', means: 'Ba má là thợ săn của Hội. Việc cuối cùng hai người nhận tới giờ vẫn chưa có dấu xong.', where: 'Sổ của Cô Mận'}
  );
  Object.assign(DOCS, {
    giayvay: {k: 'may', name: 'Giấy vay của Phủ Bá Hộ', t: 'GIẤY VAY', l: ['Cho vay:     hai chỗ về nhà', 'Người vay:   …………………', 'Trả bằng:    công việc', 'Thời hạn:    tới khi trả hết', '', 'Ký tên là về được ngay.', '', 'người vay trả không hết', 'thì con cháu trả tiếp'], note: ['Giấy vay của Phủ Bá Hộ. Chỗ “trả bao nhiêu” thì không thấy ghi.', 'Dòng cuối viết rất nhỏ: người vay trả không hết thì con cháu trả tiếp.']},
    giayhoi: {k: 'may', name: 'Bảng tin ở chợ', t: 'CÁC HỘI Ở BẾN', l: ['Luật Thư Các: chép luật, ghi sổ xe', 'Trấn Môn Đường: giữ cổng, gác đêm', 'Sương Thương Hội: mua bán tiếng gọi', 'Phủ Bá Hộ: cho vay', 'Hội Thợ Săn: (hết mực, viết sau)'], note: ['Bảng tin ghi tên các hội ở bến, hội nào làm việc gì.', 'Hội Thợ Săn thì chỉ ghi “hết mực, viết sau”. Vậy là họ chưa kịp ghi họ làm gì.']}
  });

  // ==== Who calls whom from the other side =============================================================
  // The wind takes the name away: only the sentence comes over. no: what they say to a voice that is not theirs. ve: what they answer, and what they leave the two.
  const NAMES = {khoa: 'Khoa', hanh: 'Chị Hạnh', dau: 'Bé Đậu', thanh: 'Chú Thành', banam: 'Bà Năm', tu: 'Tú', cavat: 'Ông Đeo Cà Vạt', men: 'Chị Đắp Mền'};
  const DEN = [
    {who: 'khoa', call: 'Có đem áo ấm theo không con? Dì chạy ra tới cổng mà con đi mất rồi.', ve: [['khoa', 'Dì mình đó! Dạ, con có đem áo ấm rồi dì ơi!', 'Tối nào mình cũng sẽ lên dây cái đồng hồ này. Cảm ơn hai bạn đã đưa mình tới gặp má.']]},
    {who: 'hanh', call: 'Xuống ăn cơm đi con! Mẹ hâm lại hai lần rồi.', ve: [['hanh', 'Đúng giọng mẹ chị rồi! Dạ, con xuống liền mẹ ơi!', 'Hai em về được nhà thì nhớ ăn cơm cho đàng hoàng. Đừng để cơm khét nữa.']]},
    {who: 'dau', call: 'Con ở đâu rồi? Chín đêm nay má đi tìm con khắp nơi.', ve: [['dau', 'Má ơi, con đây! Con về với má liền!', 'Con để dành cho cô tóc dài một cái bánh. Anh chị gặp cô thì đưa giùm con.']]},
    {who: 'thanh', call: 'Con đứng ngoài cổng từ tối tới giờ. Ba còn giận con hả?', ve: [['thanh', 'Ba hết giận lâu rồi! Con đứng đó, ba ra mở cổng liền!', 'Tôi làm bảo vệ hai mươi năm, tối nào cũng đi khoá cửa. Giờ tôi về mở cửa cho con tôi.']]},
    {who: 'banam', call: 'Về thôi nội ơi! Con đem xe đạp ra bến đón nội rồi.', ve: [['banam', 'Ơi, nội đây! Nội về liền đây con!', 'Bà cho hai đứa tờ vé số này. Trúng thì nhớ mua cho bà ổ bánh mì.']]}
  ];
  const HOME = DEN.map(o => o.who), NO = {khoa: 'Không phải giọng dì mình. Chắc là của người khác.', hanh: 'Mẹ chị không nói như vậy. Hai em nghe lại giùm chị.', dau: 'Má con không có nói vậy đâu.', thanh: 'Không phải con gái tôi. Con tôi thì tôi nghe là biết liền.', banam: 'Thằng cháu bà không kêu kiểu đó. Nghe lại đi con.', tu: 'Người nhà tui ở xa lắm, chưa ai biết tui đi lạc đâu.'};
  const who = (t, k) => t.v.folk.find(f => f.kind === k), feel = (t, k, secs = 1.6) => t.emote(k, t.v.folk.filter(f => !f.hide), secs);

  // ==== Where everybody is ==============================================================================
  const CAU = {khoa: [2.3, 3.7], hanh: [4.1, 4.3], dau: [5.6, 3.6], thanh: [7.4, 4.2], banam: [9.1, 3.7], tu: [10.6, 4.5]}, OF = {khoa: 'Khoa', hanh: 'Hạnh', dau: 'Đậu', thanh: 'Chú Thành', banam: 'Bà Năm', tu: 'Tú'}, KIND = k => k === 'dau' ? 'bedau' : k;
  function people(t, h) {
    for (const f of [...t.v.folk]) t.gone(f); const at = (room, kind, x, y, name, o = {}) => person(t, h, room, kind, x, y, {name, a: Math.PI / 2, ...o});
    at('benxe', 'men', 3, 5.06, 'Chị Đắp Mền', {act: 'ngoi'}); at('benxe', 'hkb', 4.9, 3.1, 'Hành khách'); at('benxe', 'chepluat', 11.5, 0.72, 'Cô Ký Lục', {act: 'lam'});
    at('cho', 'gaccong', 2.4, 0.72, 'Người Gác Cổng'); at('cho', 'laibuon', 6.4, 0.72, 'Lái Buôn Sương'); at('cho', 'aoxam', 10.4, 0.72, 'Ông Khách Áo Xám'); at('cho', 'bachao', 14.2, 0.72, 'Dì Ba Cháo', {act: 'lam'});
    at('cho', 'benbo', 4.7, 4.5, 'Cô đội nón lá'); at('cho', 'bengia', 12, 5.66, 'Bà áo tím', {act: 'ngoi'}); const w = at('cho', 'bencha', 8.4, 3.4, ''); if (!h.walks) { h.walks = true; t.also(STROLL(t, h)); }
    if (!h.has('toiben')) return; for (const k of HOME) if (!h.has('ve_' + k)) at('cau', KIND(k), ...CAU[k], OF[k]);
    if (!h.has('ve_tu')) { if (h.has('ve5')) at('cho', 'tu', 12.7, 2.3, 'Tú', {a: 0}); else at('cau', 'tu', ...CAU.tu, 'Tú'); }
    if (h.has('mocong') && !h.has('vaoso')) at('cau', 'man', 11.6, 2.3, 'Cô Mận');
    return w;
  }
  // Somebody who has nothing to do goes from stall to stall.
  function* STROLL(t, h) { for (let n = 0; !h.has('het'); n++) { const f = who(t, 'bencha'), q = h.pt('cho', ...[[4.4, 2.5], [8.4, 2.5], [11.8, 3.6], [7, 5.3]][n % 4]); if (f && !h.has('goi6')) { f.to = q; f.pace = 70; yield* t.until(() => !f.to || !t.v.folk.includes(f), 9); } yield* t.wait(2.6); } }

  // ==== 1 · Out of the fog ==============================================================================
  function* VAO(t, h) {
    const d = t.d; people(t, h); d.e.emit('xechay', t.me, -1); yield* t.wait(1.2);
    yield* talk(t, [['khoa', 'Trước đầu xe có một cánh cổng, sáng lắm. Xe đang chạy thẳng vào đó!'], ['men', 'Qua cổng đó là hết sương. Sáng nào xe cũng chạy về cái bến này.']]); d.e.emit('phanhxe', t.me, -1); yield* t.wait(1); yield* t.look('bensuong', 'ut', 'Ra khỏi sương rồi anh Hai ơi! Ngoài này đông người quá trời.');
    const kh = HOME.map((k, i) => person(t, h, 'benxe', KIND(k), 3.6 + i * 1.15, 2.2 + i % 2 * 0.7, {name: OF[k], a: 0})), tu = person(t, h, 'benxe', 'tu', 9.3, 2.5, {name: 'Tú', a: 0}), men = who(t, 'men'), dau = who(t, 'bedau'); { const q = h.pt('benxe', 7.1, 1.9); Object.assign(men, {x: q.x, y: q.y, act: 'dung', a: Math.PI}); } yield* t.lids(0, 1.1); yield* t.wait(0.6);
    // The one with the blanket has forgotten whose it is, and whom she gets on this bus for every night. Somebody small has not.
    { const q = {x: men.x - 46, y: men.y + 10}; yield* t.walk(dau, q.x, q.y, 130); dau.a = 0; } t.emote('hoi', dau, 1.2); yield* t.wait(0.8); yield* talk(t, [['dau', 'Cô ơi, cái mền này là của con mà.']]); t.emote('giat', men, 1.6); feel(t, 'hoi', 1.2); yield* t.wait(0.9);
    yield* talk(t, [['men', 'Của con hả? Mấy đêm nay cô nghĩ hoài mà không nhớ ra nó là của ai.'], ['dau', 'Bữa đó con lạnh nên cô với con đắp chung. Rồi xe tới trạm, con đi lạc mất cô.']]); t.emote('im', men, 2.2); yield* t.wait(1.6);
    yield* talk(t, [['men', 'Đậu… Con tên Đậu. Cô nhớ ra rồi!', 'Sáng đó tôi chạy lên xe trước, ngồi xuống rồi mới thấy thiếu con bé. Lúc đó xe chạy mất rồi.', 'Đêm nào tôi cũng lên xe quay lại tìm nó. Mà ngồi xe lâu quá, tôi quên luôn là mình đi tìm ai.']]); t.emote('khoc', men, 4); t.find('caimen'); yield* t.wait(0.8);
    if (h.has('d_giaytai')) yield* talk(t, [['toi', 'Vậy tờ giấy trên ghế lái là chị viết hả? Trong đó dặn “đếm cho đủ” tới hai lần.'], ['men', 'Chắc là tôi viết. Tôi sợ người lên sau cũng bỏ sót ai giống như tôi.']]); else yield* talk(t, [['toi', 'Nó gọi chín đêm rồi mới có người trả lời.'], ['men', 'Chín đêm rồi sao? Tôi cứ tưởng mình mới đi có ba đêm.']]);
    yield* talk(t, [['men', 'Cô trả mền lại cho con. Cảm ơn hai em đã đi tìm nó.'], ['dau', 'Cô giữ đi, cô còn phải đi xe nữa. Về nhà con có mền rồi.']]); yield* t.wait(0.5);
    yield* talk(t, [['kyluc', 'Tới Bến Tàn Canh rồi, mọi người xuống hết đi. Chuyến 41, lại đây cho tôi ghi sổ.', 'Xuống bảy người, lên được…', 'Tám người? Tôi ghi sổ ở đây mười năm, chưa thấy chuyến nào lên nhiều hơn xuống.'], ['banam', 'Bé Đậu đó cô. Nó bị bỏ quên dưới đó chín đêm, hai anh em này đi tìm nó lên.'], ['kyluc', 'Vậy là có người trả lời giường số 09 rồi.']]);
    yield* GUI(t, h); yield* t.say('kyluc', 'Hai em muốn hỏi gì thì hỏi đi.');
    yield* HOI(t, h); for (let n = 1; n <= 5; n++) h.set('goi' + n); d.e.emit('goiten', h.pt('benxe', 14, 3), -1); yield* t.wait(0.7);
    yield* talk(t, [['kyluc', 'Đèn ngoài cầu tàu sáng rồi đó. Ngoài đó gió lớn, nghe được câu nói chứ không nghe được tên.'], ['hanh', 'Tụi chị sợ thưa nhầm giống ông đeo cà vạt lắm. Hai em ra nghe giùm coi tiếng nào gọi ai.']]);
    const q = h.pt('benxe', 14.6, 3); for (const f of [...kh, tu]) { f.to = {x: q.x, y: q.y}; f.pace = 190; } yield* t.wait(1.8); { const q = h.pt('benxe', 3, 5.06); men.to = q; men.pace = 160; } h.set('toiben'); people(t, h);
  }
  // The law of the wharf: nobody carries a weapon among the stalls. The two put theirs on the counter, and it goes under it.
  function* GUI(t, h) {
    yield* t.say('kyluc', 'Ở bến này không ai được cầm vũ khí. Hai em để súng lên quầy cho tôi giữ.'); t.emote('im', undefined, 1); const q = h.pt('benxe', 11.5, 2.2), me = t.me, o = t.party.find(p => p !== me);
    if (o) t.also((function* () { yield* t.run(o, q.x - 46, q.y + 10, 250); yield* t.wait(0.8); t.let(o); })()); yield* t.run(me, q.x, q.y, 250); yield* t.wait(0.4); t.d.e.emit('datxuong', me, -1); h.set('guisung'); yield* t.wait(0.7); t.let(me); yield* t.say('kyluc', 'Tôi ghi vào sổ rồi. Khi nào ra khỏi bến thì tôi trả lại.');
  }
  // And one more: when the fog comes up to the pier nobody is sent out there with empty hands.
  function* TRA(t, h) {
    const me = t.me, f = person(t, h, 'cho', 'chepluat', 0.5, 3.4, {name: 'Cô Ký Lục', fade: 0, a: 0}), q = t.beside(me, f, 44, 2); yield* t.walk(f, q.x, q.y, 330); f.a = Math.atan2(me.y - f.y, me.x - f.x); yield* t.say('kyluc', 'Khoan đã! Sương lên tới cầu rồi, hai em cầm súng theo đi.');
    t.d.e.emit('nhatdo', me, -1, 'sung'); h.set('laysung'); for (const p of t.party) if (p.mag) p.ammo = p.mag; yield* t.wait(0.5); yield* t.say('kyluc', 'Luật của bến chỉ cho cầm vũ khí lúc này thôi. Sương tan thì phải cất đi liền.'); const e = h.pt('cho', 0.5, 3.4); f.to = e; f.pace = 220; t.also((function* () { yield* t.until(() => !f.to, 5); t.gone(f, true); })());
  }
  // Three questions, in whatever order one likes: the law everything here runs on.
  const HOICAU = [
    ['“Đây là đâu vậy chị?”', [['kyluc', 'Đây là Bến Tàn Canh. Xe nào ra khỏi được sương thì sáng sớm cũng về đây.', 'Tiếng gọi mà không ai trả lời thì rơi xuống sương. Người bỏ lỡ nó cũng bị sương kéo vào theo.'], ['ban', 'Vậy nên ai trên xe cũng vừa có người gọi mà không thưa.']]],
    ['“Làm sao để về nhà?”', [['kyluc', 'Trời sáng thì đèn ngoài cầu tàu sáng lên. Mỗi ngọn đèn là một người nhà đang gọi lại.', 'Trả lời đúng người gọi mình thì về được nhà. Về rồi thì chuyện ở đây chỉ còn nhớ như nằm mơ.'], ['tu', 'Lỡ không có ai gọi thì sao?'], ['kyluc', 'Thì tối nay lên xe đi tiếp, hoặc là xin vào một hội.']]],
    ['“Mấy người ở bến này là ai?”', [['kyluc', 'Họ cũng sống sót từ mấy chuyến trước. Ở nhà không còn ai gọi họ nữa nên họ ở lại đây.', 'Đông người quá nên chia ra thành nhiều hội. Hội nào cũng có một cái cổng riêng để đi về hai bên.', 'Tôi là người của Luật Thư Các, chuyên chép luật và ghi sổ. Mấy hội kia có sạp ở trong chợ.']]],
    ['“Sao chiếc xe đó không có ai lái vậy chị?”', [['kyluc', 'Từ đầu tới giờ chưa ai thấy người lái. Có người bị kéo vào sương là nó tự chạy đi đón.', 'Tới trạm nào thì đọc bảng của trạm đó. Điều nào trên bảng cũng có người chết rồi tụi tôi mới biết mà ghi.'], ['toi', 'Trên xe cũng vậy. Ông đeo cà vạt không tin nên bước ra.'], ['kyluc', 'Vậy là chuyến 41 mất một người. Để tôi ghi thêm vào.']]]
  ];
  function* HOI(t, h) { const l = HOICAU.map((_, i) => i); while (l.length) { const k = l.splice(yield* t.ask('toi', l.length === HOICAU.length ? 'Có nhiều chuyện muốn hỏi quá. Hỏi chuyện gì trước đây?' : 'Hỏi thêm chuyện gì nữa?', l.map(i => HOICAU[i][0])), 1)[0]; yield* talk(t, HOICAU[k][1]); } t.find('luatsuong'); }

  // ==== 2 · The lamps on the pier =======================================================================
  const HOIDEN = ['Gió thổi mất cái tên rồi. Câu này là gọi ai?', 'Tiếng này là của người nhà ai?', 'Còn ngọn đèn này đang gọi ai đây?', 'Ngọn này cũng không nghe được tên. Gọi ai vậy?', 'Còn ngọn đèn cuối cùng. Đang gọi ai đây?'];
  const LAMP = n => [1.4 + (n - 1) * 1.8, 1.05];
  const NGHE = n => function* (t, h, by) {
    const d = t.d, L = DEN[n - 1], p = h.pt('cau', ...LAMP(n)), left = HOME.filter(k => !h.has('ve_' + k)), i = left.indexOf(L.who), l = [...new Set([L.who, ...[1, 2, 3].map(k => left[(i + k) % left.length]), 'tu'])].slice(0, 4).sort((a, b) => [...HOME, 'tu'].indexOf(a) - [...HOME, 'tu'].indexOf(b));
    d.e.emit('goixa', p, -1); yield* t.wait(0.6); yield* t.say('tiengden', L.call); const k = l[yield* h.pick('toi', HOIDEN[5 - left.length], l.map(o => NAMES[o]), l.indexOf(L.who))];
    if (k !== L.who) { t.bag.nham = (t.bag.nham || 0) + 1; yield* t.say(k, NO[k]); h.clear('goi' + n); d.e.emit('gio', p, -1); yield* t.wait(1.6); h.set('goi' + n); t.pop(by, 'Đèn chập chờn một lúc rồi sáng lại.'); return; }
    const f = who(t, KIND(k)) || person(t, h, 'cau', KIND(k), ...CAU[k]); yield* t.walk(f, p.x + 6, p.y + 20, 150); f.a = -Math.PI / 2; yield* t.wait(0.4); f.act = 'vui'; yield* t.say(L.ve[0][0], L.ve[0][1]); d.e.emit('trave', p, -1); f.a = Math.PI / 2; yield* t.wait(0.7); f.act = 'dung'; yield* t.say(L.ve[0][0], L.ve[0][2]);
    t.gone(f, true); d.e.emit('yen', p, -1); yield* t.wait(1.1); h.clear('goi' + n); h.set('ve_' + k);
  };
  // Five lamps are out. None of them was for these two.
  function* HET(t, h) {
    const d = t.d, q = h.pt('cau', 0.8, 3); t.goal(''); yield* t.wait(1.3); yield* t.say('ut', 'Năm ngọn đèn tắt hết rồi. Không có ngọn nào gọi tụi mình hả anh Hai?'); t.emote('im', undefined, 1.6); yield* t.wait(0.9);
    yield* talk(t, [['anh', 'Nhà mình chỉ có hai anh em, mà hai đứa đều ở đây rồi. Ở nhà đâu còn ai để gọi.'], ['tu', 'Cũng không ai gọi tui. Chị khách không biết còn chờ gói hàng này không nữa.']]);
    const f = person(t, h, 'cau', 'chepluat', 0.8, 3, {name: 'Cô Ký Lục', fade: 0, a: 0}); yield* t.walk(f, q.x + 90, q.y + 10, 130); yield* talk(t, [['kyluc', 'Chuyến 41 về được năm người. Còn ba người thì phải xin đi nhờ cổng của một hội.', 'Hai em vào chợ hỏi thử đi. Ai đưa giấy cho ký thì nhớ đọc cho hết rồi mới ký.'], ['tu', 'Vậy tui vào chợ trước, hỏi luôn đường tới Quán Trọ Miệng Hầm.']]);
    h.set('ve5'); people(t, h);
  }

  // ==== 3 · Three guilds ================================================================================
  // before: while their people are still being called. again: when the matter is settled. last: when the two have a guild.
  const HOIDAP = {
    gac: {before: [['gac', 'Đứng lại. Trấn Môn Đường chỉ mở cổng cho người không còn ai gọi. Hai đứa ra cầu tàu coi trước đi.']], again: [['gac', 'Tôi nói rồi, người đã thưa thì tôi không cho qua cổng.']], last: [['gac', 'Lần sau có đèn sáng mà không ai ra, tôi sẽ mở cửa cho hai đứa đi. Còn tôi thì vẫn đứng đây gác.']]},
    laibuon: {before: [['laibuon', 'Mời hai cô cậu xem hàng. Mỗi hũ là một tiếng gọi vớt ở dưới sương lên, giọng càng cũ càng đắt.']], again: [['laibuon', 'Lời nhắn đó tôi vẫn mua. Khi nào đổi ý thì hai cô cậu cứ tới đây.']], last: [['laibuon', 'Vào Hội Thợ Săn rồi thì ghé tôi thường xuyên. Mấy người đó hay đem về nhiều tiếng gọi lạ lắm.']]},
    xam: {before: [['xam', 'Phủ Bá Hộ cho vay đủ thứ. Hai người chưa cần thì tôi chờ.']], again: [['xam', 'Giấy vẫn để đây. Khi nào túng quá thì hai người sẽ tự quay lại thôi.']], last: [['xam', 'Hội Thợ Săn à? Tên hai người tôi ghi nhớ rồi.']]}
  };
  const SAP = (k, main) => function* (t, h) { const Q = HOIDAP[k]; if (!h.has('ve5')) yield* talk(t, Q.before); else if (h.has('vaoso')) yield* talk(t, Q.last); else if (h.has('w_' + k)) yield* talk(t, Q.again); else { yield* main(t, h); h.set('w_' + k); } };
  function* GAC(t, h) {
    const k = yield* t.ask('gac', 'Muốn qua cổng của Trấn Môn Đường thì khai thật. Ở trong sương hai đứa có thưa tiếng nào không?', ['“Dạ có. Tụi em thưa mấy lần.”', '“Dạ không, tụi em không thưa.”']);
    yield* talk(t, k ? [['gac', 'Nói dối. Sổ ghi xuống bảy lên tám. Không thưa thì đứa thứ tám ở đâu ra?']] : [['gac', 'Vậy thì không được. Thưa một tiếng là thứ trong sương biết đường đi theo mình.']]);
    yield* talk(t, [['ut', 'Nhưng mà không ai thưa thì Đậu vẫn còn ở dưới đó.'], ['gac', 'Tôi biết. Chín đêm nay đứng ở cổng tôi cũng nghe nó gọi.', 'Trong nhà tôi còn bốn mươi người. Tôi không dám mở cửa vì một tiếng gọi được.']]); t.emote('im', undefined, 1.4);
  }
  function* THUONG(t) {
    yield* t.say('laibuon', 'Tôi nghe nói cô Oanh trả lại lời nhắn gửi cho Hai với Út. Là hai cô cậu đúng không?'); const k = yield* t.ask('laibuon', 'Hai cô cậu bán lời nhắn đó cho tôi thì tôi cho qua cổng về nhà. Đồng ý không?', ['“Tụi em không bán.”', '“Bán rồi thì sao ạ?”']);
    if (k) yield* talk(t, [['laibuon', 'Thì lời đó nằm trong hũ của tôi. Hai cô cậu sẽ không nhớ được câu nào nữa.'], ['ut', 'Vậy thì không bán được đâu. Em chờ mười hai năm mới nghe được má nói.']]); else yield* talk(t, [['anh', 'Tụi em chờ mười hai năm mới nghe được má nói. Đổi cái gì cũng không bán.']]);
    yield* t.say('laibuon', 'Tiếc quá. Ở đây ai cũng nói vậy, được vài năm rồi cũng tới tìm tôi.');
  }
  function* VAY(t, h) {
    yield* t.say('xam', 'Phủ Bá Hộ cho hai người vay hai chỗ về nhà. Ký tên vào tờ giấy này là đi được liền.'); yield* h.read('giayvay'); const k = yield* t.ask('toi', 'Tờ giấy đặt trước mặt, bút để sẵn bên cạnh. Trả lời sao đây?', ['“Dòng nhỏ dưới cùng là sao vậy chú?”', '“Tụi em không ký.”', 'Cầm bút lên']);
    if (k === 2) yield* talk(t, [['ban', 'Khoan đã! Trả không hết thì con cháu phải trả tiếp đó. Bỏ bút xuống đi!']]); if (k !== 1) yield* talk(t, [['xam', 'Chữ nhỏ thì cần gì đọc. Cả vùng này ai cũng ký rồi mà.'], ['toi', 'Vậy tụi em không ký.']]); yield* t.say('xam', 'Được thôi, Phủ Bá Hộ không ép ai. Tôi ghi nhớ mặt hai người rồi.');
  }

  // ==== 4 · One lamp too many ===========================================================================
  const HOP = 'Anh họp xong chưa? Em chờ cửa cả đêm rồi.';
  function* DEN6(t, h) {
    const d = t.d, p = h.pt('cho', 15.4, 3.6); t.goal(''); yield* t.wait(1); d.e.emit('goixa', p, -1); h.set('goi6'); feel(t, 'giat', 1.4); yield* t.wait(1); yield* talk(t, [['benbo', 'Ngoài cầu còn một ngọn đèn vừa sáng lên kìa! Chuyến 41 về hết rồi mà?'], ['gac', 'Không còn ai để thưa thì sương sẽ lên. Đóng sạp lại, đừng ai lên tiếng!']]);
    for (const f of t.v.folk) if (h.room(f) === 'cho') f.act = 'so'; d.e.emit('dongcua', t.me, -1); yield* t.wait(0.6); yield* talk(t, [['ban', 'Có người đang gọi mà không ai chịu ra hết.'], ['gac', 'Ở đây lần nào cũng vậy. Hai đứa mà ra đó thì tôi phải gài cửa lại.'], ['toi', 'Vậy chú gài đi. Tụi em ra coi thử.']]); yield* TRA(t, h); h.set('den6');
  }
  function* CAU6(t, h) {
    const d = t.d, p = h.pt('cau', ...LAMP(6)); d.e.emit('dongcua', h.pt('cau', 0, 3), -1); yield* t.wait(0.6); t.v.look = {x: p.x, y: p.y - 30}; d.e.emit('goixa', p, -1); yield* t.wait(0.8); yield* t.say('tiengden', HOP); yield* t.wait(0.6); yield* t.say('tiengden', HOP); t.v.look = null; d.e.emit('gio', p, -1); t.emote('giat', undefined, 1.2);
    yield* t.say('ut', 'Sương lên tới cầu rồi! Có mấy cái bóng đang nhắc lại câu của cô ấy!'); if (!(yield* h.fight('cau', ['vong', 'vong', 'vong', 'vong', 'vong', 'vong'], {text: 'Đánh tan đám Vong Âm', why: 'Chúng nó hiện ra từ tiếng gọi không ai trả lời', gap: 0.7}))) return false; h.set('vong6');
    yield* talk(t, [['ban', 'Đánh tan rồi mà đèn vẫn còn sáng. Cô ấy còn gọi thì chúng nó còn quay lại.']]);
  }
  function* TRALOI(t, h, by) {
    const d = t.d, p = h.pt('cau', ...LAMP(6)); d.e.emit('goixa', p, -1); yield* t.wait(0.5); yield* t.say('tiengden', HOP);
    if (!h.has('biet6')) {
      const l = ['tu', 'cavat', 'men'], k = yield* h.pick('toi', 'Trên cầu không còn ai hết. Cô ấy đang gọi ai vậy?', l.map(o => NAMES[o]), 1); if (k !== 1) { t.bag.nham = (t.bag.nham || 0) + 1; yield* t.say('ban', k ? 'Chị đắp mền ngồi trên xe suốt đêm, đâu có đi họp.' : 'Anh Tú đi giao hàng, đâu có họp hành gì.'); d.e.emit('gio', p, -1); yield* t.wait(1); return; }
      h.set('biet6'); yield* talk(t, [['ut', 'Cô ấy gọi ông đeo cà vạt. Mà ông ấy mất rồi, còn ai đâu mà trả lời.'], ['anh', 'Không ai trả lời thì cô ấy sẽ đứng gọi hoài, giống như cô Oanh.']]);
    }
    const k = yield* h.pick('toi', 'Phải làm sao với cô ấy bây giờ?', ['“Chị ơi, ông ấy không về được nữa.”', 'Đứng im, chờ đèn tự tắt', '“Anh đang họp. Em ngủ trước đi.”'], 0);
    if (k) {
      t.bag.im = 1; if (k === 1) { yield* t.wait(1.6); d.e.emit('goixa', p, -1); yield* t.say('tiengden', 'Anh ơi? Sao anh không trả lời em?'); } else yield* talk(t, [['tiengden', 'Đây đâu phải giọng của chồng tôi. Ai vậy? Anh ơi?'], ['ban', 'Mình nhắc lại câu của ông ấy thì có khác gì Kẻ Nhại đâu.']]);
      d.e.emit('gio', p, -1); yield* t.say('ut', 'Sương lại lên rồi! Phải trả lời cô ấy cho đàng hoàng thôi.'); yield* h.fight('cau', ['vong', 'vong', 'vong', 'vong'], {text: 'Đánh tan đám Vong Âm', why: 'Cô ấy gọi mà vẫn chưa có ai trả lời thật', gap: 0.6}); return;
    }
    yield* talk(t, [['tiengden', 'Không về được là sao? Ảnh nói họp xong là về mà.'], ['toi', t.bag.giu ? 'Ông ấy bước xuống xe lúc đang có sương. Tụi em có kéo lại mà không giữ được.' : 'Ông ấy bước xuống xe lúc đang có sương. Tụi em có can mà ông ấy không nghe.']]); yield* t.wait(1.7);
    yield* talk(t, [['tiengden', 'Tính của ảnh là vậy đó. Ai nói gì cũng không chịu nghe.']]); if (t.bag.giu) yield* talk(t, [['toi', 'Tụi em còn giữ cái kẹp cà vạt của ông ấy. Em để ở chân đèn này cho chị.'], ['tiengden', 'Cái kẹp đó tôi mua cho ảnh hồi mới cưới.']]); yield* t.wait(1.1);
    yield* t.say('tiengden', 'Cảm ơn em đã nói cho tôi biết. Vậy là tôi khỏi phải chờ cửa nữa.'); d.e.emit('yen', p, -1); yield* t.wait(1.2); h.clear('goi6'); h.set('daptra'); yield* t.wait(0.9); yield* t.say('ke', 'Ngọn đèn tắt. Lần này không có cái bóng nào hiện ra nữa.');
  }

  // What the two are called: the one who plays by the name they gave, the other by what they are at home.
  const TEN = t => { const A = one(t, 'anh'), U = one(t, 'ut'), two = pair(t); return lead(t) === 'anh' ? [['anh', two ? `Dạ, em tên ${Tale.called(A)}. Em gái em tên ${Tale.called(U)}.` : `Dạ, em tên ${Tale.called(A)}. Còn đây là em gái em.`]] : [['ut', two ? `Dạ, em tên ${Tale.called(U)}. Anh của em tên ${Tale.called(A)}.` : `Dạ, em tên ${Tale.called(U)}. Còn đây là anh của em.`]]; };

  // ==== 5 · The guild that goes =========================================================================
  function* MAN(t, h) {
    const d = t.d, g = h.pt('cau', 12.6, 1.4); t.goal(''); yield* t.wait(0.9); h.set('mocong'); d.e.emit('mocua', g, -1); t.v.look = {x: g.x, y: g.y}; t.emote('giat', undefined, 1.3); yield* t.wait(1); yield* t.say('ban', 'Cái cổng ở cuối cầu sáng lên rồi. Có người đi ra kìa!'); const f = who(t, 'man') || person(t, h, 'cau', 'man', 12.6, 1.5, {name: 'Cô Mận', fade: 0}); const q = h.pt('cau', 11.6, 2.3); yield* t.walk(f, q.x, q.y, 100); f.a = Math.PI; t.v.look = null;
    yield* talk(t, [['man', 'Tôi là Mận, giữ sổ của Hội Thợ Săn. Ba ngày nay hết mực, không ghi được ai ra ai vào nên tôi đóng cổng.', 'Nãy giờ tôi nghe có người trả lời ngọn đèn thứ sáu nên mở cổng ra coi. Là ai vậy?'], ['toi', 'Dạ, tụi em.']]);
    const door = [0.8, 3], gc = person(t, h, 'cau', 'gaccong', ...door, {name: 'Người Gác Cổng', fade: 0, a: 0}), kl = person(t, h, 'cau', 'chepluat', 0.6, 3.5, {name: 'Cô Ký Lục', fade: 0, a: 0}); for (const o of t.v.folk.filter(o => o.kind === 'tu')) t.gone(o); const tu = person(t, h, 'cau', 'tu', 0.7, 2.6, {name: 'Tú', fade: 0, a: 0});
    for (const [o, x, y] of [[gc, 7.2, 3], [kl, 5.9, 2.7], [tu, 8.7, 2.8]]) { const e = h.pt('cau', x, y); o.to = {x: e.x, y: e.y}; o.pace = 260; } yield* t.wait(1.9);
    yield* talk(t, [['gac', 'Cô Mận, hai đứa này một đêm mà thưa mấy lần liền. Thứ trong sương sẽ theo tụi nó về đây.'], ['man', 'Thứ nào? Cô Oanh tan ca rồi, còn ngọn đèn này thì vừa tắt.']]); t.emote('im', gc, 1.6); yield* t.wait(0.8);
    yield* talk(t, [['man', 'Trên bàn tôi có một tờ giấy treo chín đêm rồi: “Giường số 09, có đứa nhỏ kêu.”', 'Tờ đó do một cô đắp mền hồng nhờ tôi ghi, mà tới giờ chưa ai nhận.', 'Hai bạn chưa vào Hội mà đã làm xong việc của Hội.']]);
    yield* talk(t, [['tu', 'Khoan đã, giọng này tui nhớ! Chị là người đứng bên đường kêu tui phải không?'], ['man', 'Đúng rồi. Cậu đang giữ hũ mực của tôi, mà tôi kêu thì cậu chạy luôn.'], ['tu', 'Tui xin lỗi, tui tưởng chị kêu người khác. Mực còn nguyên, không đổ giọt nào hết!'], ['man', 'Còn nguyên thật. Vậy là cậu trả lời tôi rồi, về nhà được rồi đó.'], ['tu', 'Chị nhớ chấm cho tui năm sao. Hai bạn ở lại mạnh giỏi, tui về trước!']]);
    tu.act = 'vui'; yield* t.wait(0.7); tu.act = 'dung'; yield* t.walk(tu, g.x, g.y + 6, 200); t.gone(tu, true); h.set('ve_tu'); d.e.emit('yen', g, -1); yield* t.wait(0.8);
    const k = yield* t.ask('man', 'Có mực rồi thì tôi ghi tên được. Hai bạn muốn vào Hội Thợ Săn không?', ['“Dạ muốn.”', '“Vào Hội thì phải làm gì vậy chị?”']);
    yield* talk(t, [...(k ? [] : [['man', 'Vậy nghe tôi nói luật của Hội trước đã.']]), ['man', 'Mấy hội kia dặn đừng thưa. Hội Thợ Săn thì có người gọi là đi.', 'Sáng nào tôi cũng đọc việc. Mỗi việc là một tiếng gọi chưa có ai trả lời.', 'Việc cấp B đi cổng xanh lá, một người đi cũng được. Cấp A đi cổng xanh dương, phải đủ hai người.', 'Cấp S đi cổng đỏ, phải đủ bốn người. Còn cổng tím thì tôi cũng không biết trước bên trong có gì.'], ['anh', 'Tụi em đang về quê giỗ ba má. Vào Hội rồi thì có về quê được không chị?'], ['man', 'Được. Cổng này đi về hai bên, hôm nào muốn đi thì nói tôi ghi sổ.', 'Hai bạn tên gì?'], ...TEN(t), ['ut', 'Còn ở nhà thì kêu tụi em là Hai với Út.'], ['man', 'Tôi ghi tên là để còn kêu người ta về. Ở nhà kêu sao thì tôi ghi vậy.']]);
    d.e.emit('giay', f, -1); yield* t.wait(0.7); yield* t.look('somo', 'man', 'Xong rồi. Trang bên phải là của hai bạn, trang bên trái là của mười hai năm trước.'); t.emote('giat', undefined, 1.5); yield* talk(t, [['ut', 'Anh Hai nhìn trang bên trái đi! Đây là chữ của má, giống y dòng thứ năm trên bảng nội quy!'], ['anh', '“Cầu Số 9. Có đứa nhỏ kêu. Hai người đi.”']]); t.emote('im', undefined, 1.4); yield* t.wait(1);
    yield* talk(t, [['man', 'Hai người đó là ba má của hai bạn sao? Hồi đó tôi chưa giữ sổ, chỉ biết họ là thợ săn của Hội.'], ['anh', 'Mộ ở quê chỉ chôn hai bộ đồ thôi. Người ta vớt được chiếc xe mà không thấy ba má đâu.'], ['man', 'Việc nào làm xong thì có dấu. Ô của họ vẫn còn trống, vậy là việc đó chưa xong.'], ['ut', 'Có lẽ ba má vẫn còn đang đi đâu đó trong sương.']]); t.find('cau9'); yield* t.wait(0.8);
    yield* talk(t, [['anh', 'Út, mình vào Hội đi. Việc của ba má thì để hai anh em mình làm cho xong.'], ['ut', 'Dạ.']]); yield* t.wait(0.9);
    // The law of the wharf again: the fog is gone. She takes the two along, and in the hall they are handed over (app.js: welcome).
    { const q = t.beside(t.me, f, 40, 2); yield* t.walk(f, q.x, q.y, 130); f.a = Math.atan2(t.me.y - f.y, t.me.x - f.x); } yield* t.say('man', 'Sương tan rồi thì ở bến không được cầm súng nữa. Hai cây đó đưa tôi đem về Hội trước.'); d.e.emit('nhatdo', f, -1, 'sung'); h.clear('laysung'); yield* t.wait(0.5); yield* t.say('anh', 'Dạ, chị giữ giùm tụi em.'); yield* t.say('man', 'Vậy tôi về thắp đèn trước. Qua cổng thì hai bạn nắm tay nhau cho khỏi lạc.'); yield* t.walk(f, g.x, g.y + 6, 110); t.gone(f, true); yield* t.wait(0.5); h.set('vaoso'); people(t, h);
  }
  function* RA(t, h) {
    t.d.e.emit('yen', t.me, -1); yield* t.lids(1, 1.1); h.set('het');
  }
  function QUATCONG(t) {
    t.earn('Đưa bé Đậu ra khỏi Dạ Vọng Y Viện', 10); t.earn('Trả lời ngọn đèn thứ sáu', 10);
    t.close('Hai anh em bước qua cổng, tới Quán Trọ Miệng Hầm. Trong sổ của Cô Mận có thêm hai cái tên: Hai với Út. Ở trang bên trái, dòng “Cầu Số 9” vẫn chưa có dấu xong.', t.bag.im ? 'cho' : 'that', true);
  }

  // ==== What people say while one walks about ===========================================================
  const NOI = {
    men: h => h.has('vaoso') ? [['men', 'Hai em vào Hội Thợ Săn rồi hả? Trên xe mà có ai bị bỏ lại thì tôi ra nhắn cho hai em liền.']] : h.has('ve5') ? [['men', 'Đậu về được nhà rồi, vậy là tôi yên tâm. Tối nay tới trạm thì tôi cũng xuống.', 'Có người đứng ngoài cửa kêu tên tôi, tôi phải biết đó là ai mới được.']] : [['men', 'Tôi ngồi đây thôi. Hai em ra cầu tàu coi giùm con bé Đậu, trễ là đèn tắt đó.']],
    hkb: h => h.has('ve5') ? [['hkb', 'Mấy người đi xuống đó rồi về được thật. Tối nay chân tôi còn đi được thì tôi cũng xuống.']] : [['hkb', 'Tụi tôi ngồi trên xe nên không được gọi lại. Tối nay phải đi thêm một vòng nữa rồi.']],
    kyluc: h => h.has('vaoso') ? [['kyluc', 'Tờ giấy che dòng thứ năm là do Luật Thư Các dán. Tôi sẽ cho người xuống gỡ ra.']] : h.has('ve5') ? [['kyluc', 'Chuyến 41 lên xe mười ba người, giờ chỉ còn mười hai. Người thứ mười ba chắc cũng có người nhà đang chờ.']] : [['kyluc', 'Đèn ngoài cầu tàu chỉ sáng tới lúc mặt trời lên. Hai em ra giúp mọi người đi.']],
    dichao: h => h.has('vaoso') ? [['dichao', 'Ăn chén cháo rồi đi con. Qua bên Quán Trọ thì có Bà Hai nấu, dì khỏi lo.']] : h.has('ve5') ? [['dichao', 'Quán Trọ Miệng Hầm hả? Cô Mận bên đó hay ra đây ăn cháo, mà ba bữa nay không thấy.', 'Cổng của Hội Thợ Săn ở cuối cầu tàu. Hết mực ghi sổ nên cô ấy đóng cổng rồi.']] : [['dichao', 'Người mới tới thì dì không lấy tiền. Ăn chén cháo cho ấm bụng đã, hai đứa.']],
    benbo: h => h.has('vaoso') ? [['benbo', 'Nãy tôi trốn dưới gầm sạp mà vẫn nghe hai bạn trả lời cô ấy. Tôi cũng muốn vào Hội quá.']] : [['benbo', 'Tôi ở đây hai năm rồi. Đêm nào cũng có xe về, có đêm xe về mà không còn người nào.']],
    bengia: h => h.has('vaoso') ? [['bengia', 'Hồi xưa Hội Thợ Săn đông lắm. Họ nghe tiếng gọi là đi, nên người về ít dần.']] : [['bengia', 'Hội nào ở đây cũng dặn đừng thưa. Chỉ có Hội Thợ Săn là làm ngược lại thôi.']],
    tu: () => [['tu', 'Dì Ba chỉ rồi, Quán Trọ Miệng Hầm nằm sau cái cổng cuối cầu. Mà cổng đóng, tui chờ ở đây thôi.']],
    khoa: () => [['khoa', 'Mình nghe thấy nhiều giọng quá mà không dám chắc giọng nào là của dì.']], hanh: () => [['hanh', 'Lần này thì mẹ gọi là chị thưa liền. Hai em nghe giùm chị coi mẹ ở đèn nào.']], dau: () => [['dau', 'Má con có gọi con không? Con đi lạc lâu quá, chắc má giận con rồi.']], thanh: () => [['thanh', 'Tôi đứng đây chờ. Con tôi mà gọi thì hai đứa báo tôi liền, đừng để nó chờ.']], banam: () => [['banam', 'Tai bà lãng rồi. Hai đứa nghe thử coi có tiếng thằng cháu của bà không.']]
  };
  const NOIAI = k => function* (t, h) { if (k === 'dichao') { t.d.heal(1); t.d.e.emit('uong', t.me, -1); } yield* talk(t, NOI[k](h)); };

  // ==== The three places =================================================================================
  for (const [w, h, l] of [[6, 1, 'xedo'], [2, 1, 'quayso sapgac sapsuong sapvay sapan bangtin ghego congve']]) for (const k of l.split(' ')) KINDS[k] = {w, h};
  KINDS.bangben = {wall: true};
  const speak = (id, ai, x, y, act, k = id, o = {}) => ['nguoi', x, y, {id: 'n' + id, ai, act, run: NOIAI(k), ...o}];
  Explore.house('ben', {
    name: 'Bến Tàn Canh', start: 'benxe', bare: 'guisung !laysung', bed: {room: 'cho', x: 13.4, y: 2.5, *say(t) { yield* talk(t, [['dichao', 'Hai đứa bị ngã ngoài cầu, dì với cậu giao hàng khiêng vào đây. Ăn chén cháo đi rồi tính tiếp.'], ['ut', 'Cô ấy vẫn còn đang gọi ngoài đó. Mình ra lại đi anh Hai.']]); }},
    rooms: {
      benxe: {name: 'Bến Xe', w: 15, h: 6, look: 'benxe', things: [
        ['xedo', 1.2, 0, {id: 'xedo', act: 'Xem chiếc xe', pop: 'Xe vẫn nổ máy mà ghế lái không có ai. Chắc tối nay nó lại tự chạy đi đón người.'}], ['quayso', 10.5, 0.9, {id: 'quayso', at: [11.5, 2.4], ai: 'chepluat', act: 'Hỏi cô Ký Lục', run: NOIAI('kyluc')}], ['bangben', 13.4, 0, {id: 'bangben', act: 'Xem bảng tên bến', pop: 'Bến Tàn Canh. Tàn canh là lúc đêm sắp hết, trời sắp sáng.'}],
        ['ghego', 2, 4, {}], speak('men', 'men', 3, 5.06, 'Nói chuyện với chị đắp mền', 'men', {at: [3, 5.6]}), speak('hkb', 'hkb', 4.9, 3.1, 'Hỏi thăm', 'hkb'), ['denlong', 0.6, 5.4, {}], ['kien1', 12.4, 4.7, {}], ['kien0', 13.3, 4.6, {}], ['denlong', 9.4, 5.5, {}], ['denlong', 14.4, 1.4, {}], ['denlong', 14.4, 5.4, {}]
      ]},
      cho: {name: 'Chợ Trên Bến', w: 16, h: 7, look: 'bencho', things: [
        ['sapgac', 1.4, 0.9, {id: 'sapgac', at: [2.4, 2.4], ai: 'gaccong', act: 'Hỏi Trấn Môn Đường', run: SAP('gac', GAC)}], ['sapsuong', 5.4, 0.9, {id: 'sapsuong', at: [6.4, 2.4], ai: 'laibuon', act: 'Hỏi Sương Thương Hội', run: SAP('laibuon', THUONG)}], ['sapvay', 9.4, 0.9, {id: 'sapvay', at: [10.4, 2.4], ai: 'aoxam', act: 'Hỏi Phủ Bá Hộ', run: SAP('xam', VAY)}], ['sapan', 13.2, 0.9, {id: 'sapan', at: [14.2, 2.4], ai: 'bachao', act: 'Ăn cháo', run: NOIAI('dichao')}],
        ['bangtin', 1.2, 4.3, {id: 'bangtin', act: 'Đọc bảng tin', doc: 'giayhoi', at: [2.2, 5.8]}], speak('benbo', 'benbo', 4.7, 4.5, 'Nói chuyện với cô đội nón'), ['ghego', 11, 4.6, {}], speak('bengia', 'bengia', 12, 5.66, 'Nói chuyện với bà áo tím', 'bengia', {at: [12, 6.2]}), speak('tu', 'tu', 12.7, 2.3, 'Nói chuyện với Tú', 'tu', {if: 've5 !ve_tu', at: [12.4, 2.9]}),
        ['denlong', 4.2, 1.7, {}], ['denlong', 8.2, 1.7, {}], ['denlong', 12.2, 1.7, {}], ['denlong', 7.6, 6.4, {}], ['denlong', 15.3, 5.8, {}]
      ]},
      cau: {name: 'Cầu Tàu', w: 14, h: 6, look: 'bencau', things: [
        ...[1, 2, 3, 4, 5].flatMap(n => [['dencau', ...LAMP(n), {so: n, id: 'den' + n, if: 'toiben goi' + n, act: 'Nghe tiếng gọi', run: NGHE(n), at: [LAMP(n)[0] + 0.2, 1.5]}], ['dencau', ...LAMP(n), {so: n, if: '!goi' + n}]]), ['dencau', ...LAMP(6), {so: 6, id: 'den6', if: 'goi6 vong6', act: 'Nghe tiếng gọi', run: TRALOI, at: [LAMP(6)[0] + 0.2, 1.5]}], ['dencau', ...LAMP(6), {so: 6, if: '!goi6'}], ['dencau', ...LAMP(6), {so: 6, if: 'goi6 !vong6'}],
        ...HOME.map(k => speak(k, KIND(k), ...CAU[k], 'Nói chuyện với ' + ({khoa: 'Khoa', hanh: 'chị Hạnh', dau: 'Đậu', thanh: 'chú Thành', banam: 'Bà Năm'})[k], k, {if: 'toiben !ve_' + k})),
        ['congve', 11.6, 0.4, {id: 'cong0', if: '!mocong', at: [12.6, 1.8], act: 'Xem cánh cổng', pop: 'Trên cổng ghi “Hội Thợ Săn”. Bên trong tối thui, gõ hoài mà không ai mở.'}], ['congve', 11.6, 0.4, {if: 'mocong !vaoso'}], ['congve', 11.6, 0.4, {id: 'cong', if: 'vaoso', at: [12.6, 1.8], act: 'Bước qua cổng', run: RA}],
        ['kien2', 12.2, 4.6, {}], ['kien0', 11.3, 4.8, {}], ['denlong', 0.5, 5.5, {}], ['denlong', 13.5, 5.5, {}]
      ]}
    },
    doors: [['dcho', 'benxe', 3.4, 'cho', 3.6, 'e', {}], ['dcau', 'cho', 3.6, 'cau', 3, 'e', {}]],
    plan: {benxe: [0, 1, 15, 6], cho: [16, 0.5, 16, 7], cau: [33, 1, 14, 6]},
    path: ['den1:ve_khoa', 'den2:ve_hanh', 'den3:ve_dau', 'den4:ve_thanh', 'den5:ve_banam', '@cau:ve5', 'sapgac:w_gac', 'sapsuong:w_laibuon', 'sapvay:w_xam', '@cau:vong6', 'den6:daptra', '@cau:vaoso', 'cong:het'],
    goal: h => !h.has('toiben') ? null : h.has('vaoso') ? ['Bước qua cổng của Hội Thợ Săn', 'Cô Mận đã ghi tên hai anh em vào sổ và về thắp đèn trước.']
      : h.has('vong6') ? ['Trả lời ngọn đèn thứ sáu', 'Có một cô gọi cả đêm mà không ai thưa. Sương lên là vì vậy.'] : h.has('den6') ? ['Ra cầu tàu coi ngọn đèn thứ sáu', 'Người trong chợ đóng cửa trốn hết. Không ai ra thì cô ấy cứ gọi hoài.']
      : h.has('ve5') ? ['Vào chợ xin đi nhờ cổng của một hội', 'Không có ai gọi hai anh em mình. Muốn về thì phải nhờ một hội cho đi qua cổng.'] : ['Nghe giùm mấy ngọn đèn ngoài cầu tàu', 'Mỗi ngọn đèn là một người nhà đang gọi. Phải nghe đúng tiếng của mình thì mới về nhà được.'],
    scenes: [{id: 'het5', in: 'cau', if: HOME.map(k => 've_' + k).join(' '), run: HET}, {id: 'den6', in: 'cho', if: 've5 w_gac w_laibuon w_xam', run: DEN6}, {id: 'cau6', in: 'cau', if: 'den6', run: CAU6}, {id: 'man', in: 'cau', if: 'daptra', run: MAN}]
  });

  Places.MAKE.bensuong = () => Explore.board('ben', 'bensuong'); Land.LANDS.bensuong = {name: 'Bến Tàn Canh', theme: 'bensuong', trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true};
  S.mo3 = function* (t, d) {
    begin(t); carry(t, 'phan3'); const h = new Explore.House(t, d, 'ben'); d.s.dg.flags = 3; const back = h.has('toiben');
    if (back) h.set('guisung'); if (h.has('den6') && !h.has('vaoso')) h.set('laysung');   // handed in, and got back (also for somebody who stopped here before there was such a law)
    if (h.has('mocong') && !h.has('vaoso')) h.clear('mocong', 've_tu'); if (h.has('goi6') && !h.has('den6')) h.clear('goi6'); if (!back) h.clear('goi1', 'goi2', 'goi3', 'goi4', 'goi5'); else DEN.forEach((o, i) => { if (!h.has('ve_' + o.who)) h.set('goi' + (i + 1)); }); people(t, h); h.gather('benxe', 8.6, 3.2);
    if (!back) { h.busy++; yield* VAO(t, h); h.busy--; } else { yield* t.wait(0.5); yield* t.lids(0, 0.9); yield* t.say('ke', 'Hai anh em vẫn còn ở Bến Tàn Canh. Trời sắp sáng hẳn rồi.'); }
    yield* h.run(); yield* t.wait(0.6); QUATCONG(t); d.finish('thang');
  };

  // ==== 6 · In the hall (app.js: welcome) ================================================================
  // The inn itself, no trip and no dungeon: the two come out of the gate with nothing in their hands. Newcomers only come out of a night like
  // that one, and few of them do. The guns their father made lie on Cô Mận's desk. Whoever stands in the book of the guild and takes a weapon in
  // the hand feels what the hand before knew: this is where the skill (Q) begins, for them as for every hero one may choose later.
  Object.assign(Tale.WHO, {knight: {name: 'Hiệp Sĩ Khiên', pic: ['h', 'knight'], color: '#f2d27a'}, hunter: {name: 'Lao Thủ', pic: ['h', 'hunter'], color: '#8fe0d0'}});
  S.don = function* (t) {
    begin(t); const C = globalThis.Camp, me = t.me, v = t.v, hai = lead(t) === 'anh', kid = hai ? 'green' : 'red', NAME = hai ? 'Anh Hai' : 'Út', T = C.TALL; v.bare = true; v.sung = 2; v.lids = 1; t.v.look = null;
    const sib = t.folk(kid, C.DOOR + 34, 246, {sheet: 'h', kind: kid, a: Math.PI / 2, scale: T, name: '', straight: true}), at = (id, k = 0.55) => { const q = C.FOLK[id] || (id === 'rua' ? C.KEEPER : [C.JOBS[id].x, C.JOBS[id].y]); v.look = {x: me.x + (q[0] - me.x) * k, y: me.y + (q[1] - me.y) * k}; };
    const says = function* (id, ...l) { at(id); sib.a = Math.atan2((C.FOLK[id] || C.KEEPER)[1] - sib.y, (C.FOLK[id]?.[0] ?? C.JOBS[id]?.x ?? C.KEEPER[0]) - sib.x); yield* t.wait(0.45); yield* t.say(id === 'chu' ? 'bahai' : id, ...l); };
    yield* t.wait(0.5); yield* t.lids(0, 1.2); yield* t.wait(0.5);
    yield* t.say('ke', 'Sau cánh cổng là một căn phòng ấm, có bếp lửa. Mọi người trong phòng ngừng tay, quay lại nhìn hai anh em.'); yield* t.wait(0.4);
    yield* says('knight', 'Lại có người mới à?'); yield* says('chu', 'Lâu rồi mới có người mới sống sót qua được Dạ Vọng Y Viện đấy.');
    yield* says('hunter', 'Chuyến xe của tôi có mười bốn người, tới sáng còn hai.'); v.look = null; t.emote('giat', [me, sib], 1.3); yield* t.wait(0.7);
    yield* t.say('ut', 'Ở đây ai cũng từng lên chuyến xe đó hết sao?'); yield* says('knight', 'Thợ săn nào ở đây cũng từng lên, mỗi người một đêm khác nhau. Qua được đêm đó thì mới tới được đây.');
    yield* says('man', 'Súng của hai bạn tôi để sẵn trên bàn rồi. Lại đây nhận đi.'); v.look = null;
    // Over to the desk, on one's own feet.
    t.goal('Lại bàn Cô Mận nhận súng'); t.also((function* () { yield* t.wait(0.5); yield* t.walk(sib, 548, 326, 130); yield* t.walk(sib, 440, 326, 130); sib.a = Math.PI; })()); const [mx, my] = [C.FOLK.man[0], 300]; yield* t.use({id: 'bang', x: mx, y: my, r: 62, name: 'Cô Mận · Tiếp Tân', act: 'Nhận súng'}); t.goal('');
    yield* t.until(() => Math.hypot(sib.x - 440, sib.y - 326) < 8, 3); sib.a = Math.PI; if (Math.hypot(me.x - mx, me.y - my) > 26) yield* t.run(me, mx, my, 170); me.a = -Math.PI / 2; me.aimAngle = -Math.PI / 2; t.grip(me, 'cao'); yield* t.wait(0.5);
    yield* t.say('man', 'Một cây đỏ, một cây xanh, đủ hai cây. Cây của ai thì người đó cầm.'); v.sung = 0; t.e.emit('nhatdo', me, 0, 'sung'); if (me.mag) me.ammo = me.mag; t.let(me); v.bare = false; yield* t.wait(0.5);
    // The hands have it, and the feet move by themselves: the first roll of the game is not the player's.
    t.e.emit('timdap', me, 0); yield* t.lids(0.45, 0.35); yield* t.wait(0.25); yield* t.lids(0, 0.2); me.skillCd = 0; me.recover = 0; t.e.useSkill(me, t.s.players.indexOf(me), {skillA: Math.PI / 2}); yield* t.wait(0.9); t.emote('giat', [me, sib], 1.5); yield* t.wait(0.8);
    yield* t.say('ke', 'Vừa cầm súng lên, ' + NAME + ' tự nhiên lăn một vòng ra sau, như đang né thứ gì.');
    yield* t.say('toi', hai ? 'Khoan, anh có định lăn đâu! Chân anh tự né trước khi anh kịp nghĩ.' : 'Khoan, em có định lăn đâu! Chân em tự né trước khi em kịp nghĩ.');
    yield* t.say('ban', hai ? 'Em cũng thấy lạ lắm. Vẫn là cây súng hồi ở y viện, mà giờ cầm nhẹ hẳn.' : 'Anh cũng thấy lạ. Vẫn là cây súng hồi ở y viện, mà giờ cầm nhẹ hẳn.');
    yield* says('knight', 'Ai có tên trong sổ của Hội rồi mới cầm vũ khí thì cũng bị vậy. Lần đầu cầm khiên, tôi té luôn một cái.');
    yield* says('rua', 'Vũ khí nhớ tay của người cầm nó trước. Con cứ để nó chỉ cho.'); v.look = null; t.emote('im', [me, sib], 1.5); yield* t.wait(1.1);
    yield* t.say('ut', 'Người cầm trước là ba mình mà, anh Hai.'); yield* t.wait(0.5);
    yield* says('chu', 'Hai cây này tôi nhớ. Ba hai đứa ngồi gọt báng súng ở bàn bếp, mạt gỗ rơi đầy nồi canh của tôi.'); yield* t.say('anh', 'Bà có biết ba má tụi con giờ ở đâu không?'); yield* says('chu', 'Không. Mười hai năm rồi chưa thấy về trả tiền cơm. Có gặp thì nhắc giùm tôi.'); v.look = null; yield* t.wait(0.6);
    // Once more, and this time because one wants to.
    yield* says('knight', 'Giờ thử lại đi. Lần này tự mình lăn.'); v.look = null; me.skillCd = 0; t.goal('Thử Lăn Né một lần'); let done = false; yield* t.until(() => (done ||= me.skillTime > 0), t.auto ? 1 : 25); t.goal(''); if (done) { yield* t.wait(0.9); yield* says('knight', 'Được đó. Xuống dưới kia, thấy đạn bay tới thì cứ vậy mà né.'); }
    // The other one finds a place of their own in the hall, and it is an inn like any other from here on.
    const home = C.JOBS[kid]; v.look = null; t.pop(me, hai ? 'Út đi đâu đó?' : 'Anh Hai đi đâu đó?', 1.6); for (const [x, y] of hai ? [[492, 380], [500, 500], [home.x, home.y - 12]] : [[290, 372], [214, 468], [home.x, home.y - 12]]) yield* t.walk(sib, x, y, 210); t.gone(sib);
  };
})();
