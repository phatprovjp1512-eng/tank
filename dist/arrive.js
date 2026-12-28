// Hội Thợ Săn: "Rơi Sang Thế Giới Khác", the opening of the game. A brother (red) and a sister (green) fall asleep on an ordinary night
// bus, the bus has an accident, and they wake up in a clearing of giant mushrooms in broad daylight. Cụ Rùa finds them, lends them two old
// guns, and an easy dungeon (rank B) is the way to the guild. Light and short: nobody is hurt, nothing has to be puzzled out. The dark story
// of the same two comes later, for whoever wants it (bus.js). What is true: prototypes/hoi-tho-san/truyen/roi-sang-the-gioi-khac.md.
// The rules of a place one searches: explore.js. How it looks: arrive-art.js.
(() => {
  'use strict';
  const S = Tale.SCRIPTS, {KINDS} = Explore, {lead, hero, talk, begin, person, pair, one} = Opening, KID = {anh: 'red', ut: 'green'};
  Object.assign(Tale.WHO, {taixe: {name: 'Bác Tài Xế', pic: ['f', 'bactai'], color: '#ffe0a0'}});
  Saga.CLUES.roi = [];
  for (const [w, h, l] of [[2, 1, 'namto ruongsung'], [1, 1, 'namnho']]) for (const k of l.split(' ')) KINDS[k] = {w, h};
  KINDS.miengda = {wall: true};

  // ==== The rooms: the bus, and the clearing on the other side ============================================
  const seat = (x, y) => [['ghexe', x, y, {}], ['ghexetruoc', x + 0.5, y + 1, {}]], free = (x, y, o = {}) => [['ghexe2', x, y, o], ['ghexetruoc', x, y, {}]];
  // Everybody else on the bus is awake: only the two of them sleep when it happens.
  const SEATS = {hkc: [1, 0], khacha: [3, 0], hkb: [1, 4], hka: [3, 4], bacu: [5, 4], hkd: [9, 4], khache: [11, 4]};
  const TALK = {
    hkb: {act: 'Hỏi ông đội mũ nồi', pop: 'Ông ngồi xe này hoài mà. Đường khúc này xóc lắm, ngủ không được đâu.'}, bacu: {act: 'Hỏi bà cụ đan len', pop: 'Bà đan cho đứa cháu cái khăn. Tới nơi chắc là vừa xong.'},
    hkd: {act: 'Hỏi cô áo vàng', pop: 'Còn sáu tiếng nữa mới tới bến. Hai em mệt thì ngủ đi, tới nơi cô gọi cho.'}
  };
  const SIT = {ut: [7.6, 1], anh: [9.7, 1]};
  const people = Object.entries(SEATS).flatMap(([k, [x, y]]) => [...seat(x, y), ...(TALK[k] ? [['nguoi', x + 0.5, y + 1, {id: 'n' + k, at: [x + 0.5, 3.72], ...TALK[k]}]] : [])]);

  Explore.house('xedem', {
    name: 'Rơi Sang Thế Giới Khác', start: 'xe', bed: {room: 'xe', x: 8, y: 2.4}, bare: '!cosung',
    rooms: {
      xe: {name: 'Xe Khách Đêm', w: 16, h: 5, look: 'xedem', things: [
        ['canhdem', 0, 0, {}], ['kinhdem', 16, 2.6, {}], ...[2, 6, 10].map(x => ['tayvin', x, -1.5, {}]), ...[2.55, 6.55, 10.6].map(x => ['cotvin', x, 1.12, {}]), ['giovai', 4.75, 4.7, {}], ...[3.4, 7.4, 11].map(x => ['denam', x, -1.62, {}]), ...people,
        ...free(...SIT.ut, {id: 'choUt', at: [7.6, 1.9], act: 'Ngồi xuống chợp mắt', run: NGU}), ...free(...SIT.anh, {id: 'choHai', at: [9.7, 1.9], act: 'Ngồi xuống chợp mắt', run: NGU}), ['voilai', 15.2, 3, {id: 'taixe', at: [13.6, 3], act: 'Hỏi bác tài', d: {say: [['toi', 'Bác ơi, mấy giờ thì xe tới nơi?'], ['taixe', 'Khoảng năm giờ sáng. Con về ghế ngủ đi, đứng đây xe thắng là té đó.']], again: 'Bác tài đang nhìn đường. Đừng làm phiền bác.'}}], ...free(14.4, 3),
        ['cuadem', 13, 0, {id: 'cua', at: [13, 0.5], act: 'Xem cửa xe', pop: 'Cửa đóng rồi. Ngoài kia là ruộng, lâu lâu mới có một căn nhà còn sáng đèn.'}],
        ['balo', 8.62, 1.5, {id: 'balo', at: [8.64, 2.1], act: 'Mở ba lô', pop: 'Áo mặc sáng mai, bánh in với nhang để cúng ba má. Đủ hết rồi.'}], ['hoa', 8.64, 0.42, {id: 'hoa', at: [8.64, 1.2], act: 'Xem bó hoa', pop: 'Hoa cúc trắng. Mai đem ra mộ ba má.'}],
        ...[3, 5].map((x, k) => ['khungkinh', x, 0, {id: 'kinh' + k, act: 'Nhìn ra ngoài', pop: ['Trăng tròn quá. Chỉ có một cái thôi, vậy mà sáng hết cả ruộng.', 'Có ngọn đèn đứng giữa ruộng. Chắc người ta đi soi ếch.'][k]}])
      ]},
      bai: {name: 'Bãi Nấm Khổng Lồ', w: 15, h: 8, look: 'bainam', things: [
        ['miengda', 11.5, 0, {id: 'ham', at: [11.5, 0.7], if: 'gaprua !cosung', act: 'Nhìn xuống hầm', pop: 'Dưới đó có tiếng gì kêu lẹp bẹp. Phải lấy súng trước đã.'}], ['miengda', 11.5, 0, {id: 'ham0', at: [11.5, 0.7], if: '!gaprua', act: 'Nhìn xuống hầm', run: function* (t, h, by) { t.pop(by, 'Hầm có đốt đèn. Vậy là ở đây có người!'); h.set('thayham'); }}],
        ['miengda', 11.5, 0, {id: 'ham1', at: [11.5, 0.7], if: 'cosung', act: 'Đi vào hầm', run: XUONG}],
        ['ruongsung', 13, 0.5, {id: 'ruong0', if: '!gaprua', act: 'Xem cái thùng', pop: 'Thùng gỗ đóng dấu “HỘI THỢ SĂN”. Của người ta, mình đừng đụng vào.'}], ['ruongsung', 13, 0.5, {id: 'ruong', if: 'gaprua !cosung', act: 'Lấy súng', run: SUNG}], ['ruongsung', 13, 0.5, {id: 'ruong2', if: 'cosung', mo: 1}],
        ['namto', 1.2, 1.2, {id: 'nam', mau: 0, at: [1.3, 2], act: 'Sờ thử cây nấm', pop: 'Mềm như bánh bông lan. Nấm gì mà cao hơn cả cái nhà!'}], ['namto', 5.4, 0.3, {mau: 1, nho: 1}], ['namnho', 9.2, 0.4, {mau: 2}], ['namnho', 0.4, 5.6, {mau: 2}], ['namto', 12.6, 5.6, {mau: 0, nho: 1}], ['namnho', 11.2, 6.6, {mau: 1}],
        ['bangcau', 3.4, 5.3, {id: 'bang', at: [3.4, 5.7], act: 'Đọc tấm bảng', run: BANG}], ['balo', 9.7, 6.1, {id: 'balo2', at: [9.7, 6.6], act: 'Mở ba lô', pop: 'Bánh in không bể cái nào. Ba lô rơi từ trên xe xuống mà lạ thật.'}], ['hoa', 5.7, 3.7, {id: 'hoa2', at: [5.7, 4.2], act: 'Nhặt bó hoa', pop: 'Bó cúc vẫn còn tươi, không dập cánh nào.'}],
        ...[[2.3, 3.7, 0], [10.2, 3, 1], [6.9, 6.9, 2], [13.8, 3.9, 0], [4.4, 7.3, 1]].map(([x, y, mau]) => ['hoala', x, y, {mau}])
      ]}
    },
    doors: [], path: ['balo', 'taixe', 'choHai:sangbai', 'nam', 'bang', 'ham0:gaprua', 'ruong:cosung', 'ham1:het'],
    goal: h => !h.has('sangbai') ? h.has('di') ? ['Về ghế ngồi chợp mắt', 'Năm giờ sáng xe mới tới nơi. Mai còn phải ra mộ sớm.'] : ['', ''] : !h.has('day') ? ['', '']
      : h.has('cosung') ? ['Đi vào hầm', 'Đi hết cái hầm này là tới Hội Thợ Săn. Ở đó có cổng về nhà.'] : h.has('gaprua') ? ['Lấy súng trong thùng gỗ', 'Trong hầm có quái. Cụ Rùa cho mượn hai cây súng cũ của Hội.'] : ['Xem quanh đây có ai không', 'Xe mất rồi, đường cũng không có. Phải tìm người để hỏi.'],
    scenes: [{id: 'rua', in: 'bai', if: 'day thayham', run: RUA}]
  });

  // ==== 1 · The night bus ================================================================================
  // Who sits is somebody of the story, the hero is put aside (as in bus.js).
  function sit(t, h, act = 'ngoi') { rise(t, h); for (const who of ['ut', 'anh']) { const p = one(t, who); if (!p) continue; const q = h.pt('xe', ...SIT[who]); h.put(p, q.x, q.y + 12); p.away = true; (h.sat ||= {})[who] = t.folk(KID[who], q.x, q.y - 14, {sheet: 'h', kind: KID[who], act, a: 0, name: ''}); } }
  function rise(t, h) { for (const k in h.sat || {}) t.gone(h.sat[k]); h.sat = null; for (const p of t.d.heroes) p.away = false; }
  function riders(t, h) { for (const f of [...t.v.folk]) t.gone(f); for (const k in SEATS) { const f = person(t, h, 'xe', k, SEATS[k][0] + 0.5, SEATS[k][1] + 1, {act: 'ngoi', look: 'ben', name: ''}); f.y -= 14; } const f = person(t, h, 'xe', 'bactai', 14.4, 3, {act: 'ngoi', look: 'ben', name: ''}); f.y -= 14; }
  // Something happens after a while, whatever anybody does. The clock stands still while people talk.
  function* later(t, h, secs, off, run) { for (let k = 0; k < secs; k += h.busy ? 0 : t.dt) { if (h.has(off)) return; yield; } run(); }

  function* XE(t, h) {
    const d = t.d; riders(t, h); sit(t, h); d.e.emit('xechay', t.me, -1); yield* t.wait(1.2); yield* t.lids(0, 1.4); yield* t.wait(0.6);
    yield* t.say('ke', 'Đêm đó, hai anh em ngồi xe khách về quê. Ngày mai là giỗ ba má.'); yield* t.wait(0.6);
    yield* talk(t, [['ut', 'Anh Hai ơi, còn bao lâu nữa mới tới quê mình?'], ['anh', 'Năm giờ sáng là tới. Giờ còn sớm, em ngủ một chút đi.'], ['ut', 'Em không buồn ngủ đâu. Em phải coi chừng bó hoa, xe xóc là dập hết.']]);
    yield* t.wait(0.7); yield* t.say('taixe', 'Sắp qua Cầu Số 9. Đường chỗ này xấu lắm, bà con ngồi cho vững.');
    const w = h.pt('xe', 6.6, 0.4); t.v.look = {x: w.x, y: w.y}; h.set('quacau'); d.e.emit('phanhnhe', t.me, -1); yield* t.wait(3.1); t.v.look = null; h.clear('quacau');
    yield* talk(t, [['anh', 'Mười hai năm trước, người ta tìm thấy xe của ba má ở cây cầu này.'], ['ut', 'Hồi đó em mới bốn tuổi, em không nhớ gì hết.'], ['anh', 'Không sao. Mai ra mộ anh kể cho nghe.']]);
    yield* t.wait(0.4); rise(t, h); h.set('di'); t.also(later(t, h, 26, 'ngu', () => t.bark('ut', 'Anh Hai ơi, em buồn ngủ rồi. Về ghế ngồi đi anh.')));
  }
  // Both of them nod off. She hears somebody call, he says there is nobody: neither of them answers.
  function* NGU(t, h) {
    if (h.has('ngu')) return; const d = t.d; h.set('ngu'); t.goal(''); yield* t.lids(1, 0.3); sit(t, h); yield* t.wait(0.3); yield* t.lids(0, 0.5); yield* t.wait(0.4);
    yield* t.say('ut', 'Em chỉ chợp mắt một chút thôi. Gần tới thì anh gọi em dậy.'); h.sat.ut.act = 'ngu'; yield* t.wait(1.3); d.e.emit('goixa', t.me, -1); yield* t.wait(1.2);
    yield* talk(t, [['ut', 'Hình như có ai gọi hai anh em mình.'], ['anh', 'Khuya rồi, đâu có ai. Em ngủ đi.']]); yield* t.wait(0.9); h.sat.anh.act = 'ngu'; yield* t.say('ke', 'Nói vậy thôi, một lát sau Anh Hai cũng ngủ gục theo.');
    yield* t.sleep(1); yield* t.wait(0.7); d.e.emit('xechay', t.me, -1); yield* t.wait(0.8);
    // The light comes first, then the horn, then the brakes, then nothing.
    h.set('chop'); d.e.emit('coixe', t.me, -1); yield* t.lids(0.3, 0.25); yield* t.wait(0.4); h.sat.ut.act = h.sat.anh.act = 'ngoi'; t.emote('giat', Object.values(h.sat), 1.4); t.v.look = {x: h.pt('xe', 13, 2).x, y: h.pt('xe', 13, 2).y}; yield* t.lids(0, 0.15); yield* t.wait(0.3);
    yield* t.say('taixe', 'Có xe chạy ngược chiều! Bám chặt vào ghế!'); d.e.emit('phanhxe', t.me, -1); yield* t.wait(0.95); d.e.emit('vacham', t.me, -1); yield* t.lids(1, 0.07); t.v.look = null; yield* t.wait(1.8);
    yield* BAI(t, h);
  }

  // ==== 2 · The other side ===============================================================================
  // On the grass, eyes shut; whoever plays may be either of them. She is up first, whoever plays her.
  const LIE = {ut: [6.4, 4.6], anh: [8.1, 4.8]};
  function lie(t, h) { for (const f of [...t.v.folk]) t.gone(f); h.sat = null; h.gather('bai', 7.4, 4.6); h.laid = {}; h.apart = new Set(t.d.heroes); for (const who of ['ut', 'anh']) { const p = one(t, who), q = h.pt('bai', ...LIE[who]); if (!p) continue; h.put(p, q.x, q.y); p.away = true; h.laid[who] = t.folk(KID[who], q.x, q.y, {sheet: 'h', kind: KID[who], act: 'guc', a: who === 'ut' ? 0 : Math.PI, name: ''}); } }
  function up(t, h, who) { const p = one(t, who), f = h.laid?.[who]; if (f) { t.gone(f); delete h.laid[who]; } if (p) { p.away = false; h.apart.delete(p); const q = h.pt('bai', ...LIE[who]); h.put(p, q.x, q.y); p.aimAngle = p.a = Math.PI / 2; } }
  function* BAI(t, h) {
    const d = t.d; lie(t, h); h.clear('chop'); h.set('sangbai'); d.e.emit('chimhot', t.me, -1); yield* t.wait(1); yield* t.say('ke', 'Không còn nghe tiếng xe nữa. Chỉ có tiếng chim hót.'); yield* t.wait(0.5);
    const U = one(t, 'ut'), A = one(t, 'anh'), a = h.pt('bai', ...LIE.anh); yield* t.wake(0.8); yield* t.wait(0.5); up(t, h, 'ut'); t.pin(U, 30); t.emote('hoi', U, 1.2); yield* t.wait(1.1);
    t.emote('giat', U, 1.2); yield* t.wait(0.4); yield* t.run(U, a.x - 34, a.y + 2, 300); t.grip(U, 'nam', h.laid.anh); yield* t.wait(0.3); yield* t.say('ut', 'Anh Hai! Dậy đi, anh Hai ơi!'); yield* t.wait(0.9); t.let(U); t.pin(U, 20);
    // He opens his eyes, gets to his feet, and has her round his neck.
    up(t, h, 'anh'); h.put(A, a.x, a.y); t.pin(A, 30); t.emote('hoi', A, 1); yield* t.wait(0.7); t.closeUp({x: a.x - 10, y: a.y - 16}, 1.7); yield* t.run(U, a.x - 21, a.y + 1, 260); t.grip(U, 'om', A); d.e.emit('omnhau', U, -1); yield* t.wait(0.5); A.aimAngle = A.a = Math.PI; t.grip(A, 'om', U); yield* t.wait(0.7);
    yield* t.say('ut', 'Anh có sao không?'); yield* t.wait(0.5); yield* t.say('anh', 'Anh không sao. Còn em, có đau chỗ nào không?'); yield* t.say('ut', 'Em không đau. Em gọi hoài mà anh không dậy, em sợ lắm.'); t.emote('khoc', U, 2.4); yield* t.wait(2.2); t.let(U); t.let(A); t.backOff(); t.v.emos = [];
    yield* t.wait(0.5); t.pin(A, 20); t.pin(U, 20); A.aimAngle = -Math.PI / 2; A.a = -Math.PI / 2; const sky = h.pt('bai', 7.2, -0.6); t.v.look = {x: sky.x, y: sky.y}; yield* t.wait(1.8); t.emote('hoi', [A], 1.6);
    yield* t.say('anh', 'Đây là đâu vậy?'); yield* talk(t, [['ut', 'Em không biết. Lúc nãy còn là ban đêm, sao giờ trời sáng trưng rồi?'], ['anh', 'Xe cũng mất, đường cũng mất. Chung quanh toàn là nấm.'], ['ut', 'Anh Hai nhìn lên trời kìa. Có tới hai mặt trăng!']]);
    t.emote('giat', [A, U], 1.4); yield* t.wait(1.5); t.v.look = null;
    const k = yield* t.ask('toi', 'Không có chỗ nào giống quê mình hết. Nói gì bây giờ?', ['“Hay là mình đang nằm mơ?”', '“Hình như hai anh em mình xuyên không rồi.”', '“Đi một vòng xem có ai không đã.”']);
    yield* talk(t, [[['ban', 'Mình nhéo thử rồi, đau thật. Không phải nằm mơ đâu.']], [['ban', 'Xuyên không là chuyện trong truyện thôi mà! Nhưng hai mặt trăng kia thì đúng là có thật.']], [['ban', 'Ừ. Có người thì mới hỏi đường về được.']]][k]);
    t.let(A); t.let(U); h.set('day'); t.also(later(t, h, 50, 'thayham', () => h.set('thayham')));
  }
  // It was new when they drove past it, a moment ago.
  function* BANG(t, h, by, first) {
    if (!first) { t.pop(by, 'Bảng ghi “CẦU SỐ 9”. Rỉ sét hết rồi.'); return; }
    yield* talk(t, [['ut', 'Bảng này ghi “CẦU SỐ 9”. Lúc nãy xe mình mới chạy ngang nó mà.'], ['anh', 'Tấm lúc nãy còn mới tinh. Tấm này rỉ hết rồi, chắc nằm ở đây lâu lắm.']]);
  }
  // Somebody lives here after all, and has heard them come down.
  function* RUA(t, h) {
    const d = t.d, q = h.pt('bai', 11.5, 0.7), to = h.pt('bai', 11.3, 1.9); yield* t.wait(0.5); t.goal(''); const f = h.rua = t.folk('rua', q.x, q.y, {sheet: 'q', kind: 'rua', name: '', speed: 46, fade: 0, a: Math.PI / 2}); d.e.emit('buocxa', q, -1); t.v.look = {x: to.x, y: to.y}; t.emote('giat', t.party, 1.2); { const near = Math.hypot(t.me.x - to.x, t.me.y - to.y) < 130 ? t.beside(t.me, f, 62, 2) : to; yield* t.walk(f, near.x, near.y, 52); f.a = Math.atan2(t.me.y - f.y, t.me.x - f.x); } yield* t.wait(0.4);
    yield* t.say('rua', 'Ta nghe cái rầm ngoài này nên lên coi. Lại có người rơi qua đây nữa rồi.'); f.name = 'Cụ Rùa'; yield* t.wait(0.4); t.v.look = null;
    yield* talk(t, [['ut', 'Anh Hai, con rùa biết nói!'], ['toi', 'Dạ, cụ cho con hỏi. Đây là đâu vậy cụ?'], ['rua', 'Đây là đất của Hội Thợ Săn. Chỗ hai đứa ở thì bên này gọi là “bên kia”.', 'Lâu lâu lại có người ngủ gục trên đường, mở mắt ra thì nằm ở đây.']]); t.emote('im', t.party, 1.6); yield* t.wait(1);
    yield* talk(t, [['anh', 'Vậy mấy người đi chung xe với tụi con đâu rồi cụ?'], ['rua', 'Ai còn thức thì ở lại bên đó, không rơi qua được. Con đừng lo cho họ.'], ['ut', 'Tụi con muốn về nhà thì phải làm sao?'], ['rua', 'Hội có một cái cổng về bên đó. Muốn tới Hội thì đi qua hầm này, ta dẫn đường cho.']]);
    if (h.has('u_bang')) yield* talk(t, [['anh', 'Cụ ơi, tấm bảng cầu đằng kia rơi xuống đây hồi nào vậy?'], ['rua', 'Mười hai năm rồi. Đêm đó cũng có cái rầm y như vầy.']]), t.emote('im', hero(t, 'anh'), 2), yield* t.wait(1.2);
    yield* talk(t, [['rua', 'Hầm này cấp B, dễ thôi. Mà trong đó có quái, đi tay không là không được.', 'Súng cũ của Hội nằm trong thùng gỗ cạnh cửa hầm. Hai đứa lấy mà dùng.']]); h.set('gaprua'); f.to = h.pt('bai', 10, 1.9); f.pace = 46;
  }
  function* SUNG(t, h, by) {
    const d = t.d; t.grip(by, 'cao'); d.e.emit('keotu', by, -1); yield* t.wait(0.5); h.set('cosung'); d.e.emit('nhatdo', by, -1, 'sung'); t.let(by); for (const p of t.party) if (p.mag) p.ammo = p.mag; yield* t.wait(0.5);
    yield* talk(t, [['ut', 'Một cây đỏ, một cây xanh. Nhìn giống súng ở quầy bắn bong bóng của ba má quá.'], ['anh', 'Ừ. Hồi đó tối nào anh cũng bắn ké vài phát, chắc giờ tay anh còn nhớ.'], ['rua', 'Bắn trúng bong bóng thì bắn trúng con nhớt. Nó cũng tròn y vậy.']]);
  }
  function* XUONG(t, h, by) { t.d.e.emit('buocxa', by, -1); yield* t.lids(1, 0.7); h.set('het'); yield* t.wait(0.3); yield* t.turn(1); }

  // ==== The ground, and part 1 ==========================================================================
  Places.MAKE.xedem = () => Explore.board('xedem', 'xedem'); Land.LANDS.xedem = {name: 'Rơi Sang Thế Giới Khác', theme: 'xedem', trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true};
  S.roi1 = function* (t, d) {
    begin(t); const h = new Explore.House(t, d, 'xedem'); d.s.dg.flags = 3; h.clear('quacau', 'chop', 'ngu', 'thayham', 'e_rua');
    // Come back to it: from where they were.
    if (h.has('day')) { h.gather('bai', 7.4, 4.6); if (h.has('gaprua')) { const q = h.pt('bai', 10, 1.9); t.folk('rua', q.x, q.y, {sheet: 'q', kind: 'rua', name: 'Cụ Rùa', a: Math.PI / 2}); h.set('e_rua'); } else t.also(later(t, h, 40, 'thayham', () => h.set('thayham'))); yield* t.wait(0.5); yield* t.lids(0, 0.9); }
    else if (h.has('sangbai')) { h.busy++; yield* BAI(t, h); h.busy--; }
    else { h.gather('xe', 8.6, 2.4); h.clear('di'); h.busy++; yield* XE(t, h); h.busy--; }
    yield* h.run();
  };

  // ==== 3 · Hầm Đá, a dungeon of rank B: three rooms ======================================================
  // The rooms, doors and waves are the dungeon's own (dungeon.js; quests.js: small); this only says what the two make of it.
  S.roi2 = function* (t, d) {
    const s = d.s; begin(t); s.dg.flags = 3; yield* t.until(() => d.rooms?.length && s.phase === 'play');
    const [start, r1, r2, last] = d.rooms, a = d.middleOf(start), rua = t.folk('rua', a.x - 84, a.y - 50, {sheet: 'q', kind: 'rua', name: 'Cụ Rùa', speed: 50, a: 0}), alive = () => d.heroes.find(p => p.alive) || t.me;
    yield* t.wait(0.4); yield* t.lids(0, 0.9); yield* t.wait(0.5);
    yield* t.say('rua', 'Phòng nào có quái thì cửa tự khoá lại. Hạ hết quái là cửa mở ra.', 'Thấy vệt đỏ dưới đất thì né qua một bên. Ta đi chậm, hai đứa cứ đi trước đi.');
    const go = () => { t.goal('Đi tới cuối hầm'); t.why('Cuối hầm có cổng qua Hội Thợ Săn. Muốn về nhà thì phải tới đó trước.'); }; go();
    yield* t.until(() => d.fight === r1); t.goal('Hạ hết quái trong phòng'); t.bark('ut', 'Con gì tròn tròn mà biết nhảy kìa anh Hai!');
    yield* t.until(() => r1.state === 'done'); go(); t.bark('anh', 'Cửa mở rồi. Bắn mấy con này cũng giống bắn bong bóng thôi.');
    yield* t.until(() => d.fight === r2); t.goal('Hạ hết quái trong phòng'); t.bark('anh', 'Coi chừng dưới chân! Sàn phòng này có chông.');
    yield* t.until(() => r2.state === 'done'); go(); t.bark('ut', 'Hết hai phòng rồi. Chắc còn một phòng nữa thôi.');
    yield* t.until(() => d.fight === last); t.goal('Hạ Cai Ngục'); t.bark('anh', 'Con này to quá! Nó giơ tay lên là phải né liền đó Út.');
    yield* t.until(() => last.state === 'done'); t.goal(''); yield* t.wait(1.6);
    // He has come after them, at his own pace; the gate is his to open.
    const m = d.middleOf(last), P = alive(), side = P.x < m.x ? 1 : -1, w = {x: m.x, y: m.y - 116}; Object.assign(rua, {x: m.x + side * 150, y: m.y - 20, a: side > 0 ? Math.PI : 0, fade: 0}); yield* t.wait(0.6);
    yield* t.say('rua', 'Dọn sạch hết rồi hả? Lâu rồi ta mới thấy người mới bắn giỏi như vậy.'); yield* t.walk(rua, m.x + side * 74, m.y - 84, 80); rua.act = 'vui'; yield* t.wait(0.5);
    t.v.things.push({k: 'congxanh', x: w.x, y: w.y}); d.e.emit('congmo', w, -1); t.emote('giat', t.party, 1.2); yield* t.wait(1.3); rua.act = 'dung';
    yield* talk(t, [['rua', 'Cổng màu xanh lá là việc cấp B. Bước qua là tới Hội Thợ Săn.'], ['ut', 'Qua đó rồi tụi con về nhà được liền không cụ?'], ['rua', 'Cổng về bên kia mấy hôm nữa mới mở. Cứ vào Hội ăn cơm, nghỉ ngơi trước đã.']]);
    t.goal('Bước qua cổng'); t.why('Bên kia cổng là Hội Thợ Săn. Muốn về nhà thì phải chờ ở đó.'); if (t.auto || t.me.bot) yield* t.run(t.me, w.x, w.y + 40, 260); yield* t.use({id: 'qua', x: w.x, y: w.y + 34, r: 70, act: 'Bước qua cổng'}); t.goal(''); yield* t.lids(1, 0.6);
    t.close('Hai anh em bước qua cánh cổng xanh, tới Hội Thợ Săn. Cổng về nhà phải chờ mấy hôm nữa mới mở.', 'toi', true); d.finish('thang');
  };

  // ==== 4 · In the hall (app.js: welcome) ================================================================
  // The inn itself, no trip and no dungeon. The old guns go into the book together with the two names; whoever stands in that book and takes a
  // weapon in the hand feels what the hand before knew: this is where the skill (Q) begins, for them as for every hero one may choose later.
  Object.assign(Tale.WHO, {knight: {name: 'Hiệp Sĩ Khiên', pic: ['h', 'knight'], color: '#f2d27a'}, hunter: {name: 'Lao Thủ', pic: ['h', 'hunter'], color: '#8fe0d0'}});
  // What the two are called: the one who plays by the name they gave, the other by what they are at home.
  const TEN = t => lead(t) === 'anh' ? ['anh', `Dạ, em tên ${Tale.called(t.me)}. Còn đây là em gái em.`] : ['ut', `Dạ, em tên ${Tale.called(t.me)}. Còn đây là anh của em.`];
  S.don = function* (t) {
    begin(t); const C = globalThis.Camp, me = t.me, v = t.v, hai = lead(t) === 'anh', kid = hai ? 'green' : 'red', NAME = hai ? 'Anh Hai' : 'Út', T = C.TALL; v.chua = true; v.lids = 1; t.v.look = null;
    const sib = t.folk(kid, C.DOOR + 34, 246, {sheet: 'h', kind: kid, a: Math.PI / 2, scale: T, name: '', straight: true}), at = (id, k = 0.55) => { const q = C.FOLK[id] || (id === 'rua' ? C.KEEPER : [C.JOBS[id].x, C.JOBS[id].y]); v.look = {x: me.x + (q[0] - me.x) * k, y: me.y + (q[1] - me.y) * k}; };
    const says = function* (id, ...l) { at(id); sib.a = Math.atan2((C.FOLK[id] || C.KEEPER)[1] - sib.y, (C.FOLK[id]?.[0] ?? C.JOBS[id]?.x ?? C.KEEPER[0]) - sib.x); yield* t.wait(0.45); yield* t.say(id === 'chu' ? 'bahai' : id, ...l); };
    yield* t.wait(0.5); yield* t.lids(0, 1.2); yield* t.wait(0.5);
    yield* t.say('ke', 'Sau cánh cổng là một căn phòng ấm, có bếp lửa. Mọi người trong phòng ngừng tay, quay lại nhìn hai anh em.'); yield* t.wait(0.4);
    yield* says('knight', 'Lại có người mới à?'); yield* says('chu', 'Lâu lắm rồi mới có người mới tới đấy. Hai đứa đói chưa, để tôi múc canh.');
    yield* says('hunter', 'Tôi cũng ngủ gục một cái rồi rơi qua đây. Hồi đó tôi rơi trúng bụi gai.'); v.look = null; t.emote('giat', [me, sib], 1.3); yield* t.wait(0.7);
    yield* t.say('ut', 'Tụi em muốn về nhà. Cụ Rùa nói ở đây có cổng đi về bên kia.'); yield* says('man', 'Có, mà mấy hôm nữa cổng đó mới mở. Trong lúc chờ thì hai bạn ở lại đây, làm việc với Hội.', 'Lại bàn đi, tôi ghi tên cho.'); v.look = null;
    // Over to the desk, on one's own feet.
    t.goal('Lại bàn Cô Mận ghi tên'); t.also((function* () { yield* t.wait(0.5); yield* t.walk(sib, 548, 326, 130); yield* t.walk(sib, 440, 326, 130); sib.a = Math.PI; })()); const [mx, my] = [C.FOLK.man[0], 300]; yield* t.use({id: 'bang', x: mx, y: my, r: 62, name: 'Cô Mận · Tiếp Tân', act: 'Ghi tên'}); t.goal('');
    yield* t.until(() => Math.hypot(sib.x - 440, sib.y - 326) < 8, 3); sib.a = Math.PI; if (Math.hypot(me.x - mx, me.y - my) > 26) yield* t.run(me, mx, my, 170); me.a = -Math.PI / 2; me.aimAngle = -Math.PI / 2; yield* t.wait(0.3);
    yield* t.say('man', 'Hai bạn tên gì?'); yield* t.say(...TEN(t)); yield* t.say('ut', 'Còn ở nhà thì kêu tụi em là Hai với Út.'); t.e.emit('giay', me, 0); yield* t.wait(0.6); yield* t.say('man', 'Ở nhà kêu sao thì tôi ghi vậy. Súng mượn cũng để lên bàn, tôi ghi số luôn.');
    t.grip(me, 'cao'); t.e.emit('datxuong', me, 0); v.bare = true; v.sung = 2; yield* t.wait(0.8); yield* t.say('man', 'Xong rồi. Từ giờ hai cây này là của hai bạn, cây của ai thì người đó cầm.'); v.sung = 0; t.e.emit('nhatdo', me, 0, 'sung'); if (me.mag) me.ammo = me.mag; t.let(me); v.bare = false; v.chua = false; yield* t.wait(0.5);
    // The hands have it, and the feet move by themselves: the first roll of the game is not the player's.
    t.e.emit('timdap', me, 0); yield* t.lids(0.45, 0.35); yield* t.wait(0.25); yield* t.lids(0, 0.2); me.skillCd = 0; me.recover = 0; t.e.useSkill(me, t.s.players.indexOf(me), {skillA: Math.PI / 2}); yield* t.wait(0.9); t.emote('giat', [me, sib], 1.5); yield* t.wait(0.8);
    yield* t.say('ke', 'Vừa cầm súng lên, ' + NAME + ' tự nhiên lăn một vòng ra sau, như đang né thứ gì.');
    yield* t.say('toi', hai ? 'Khoan, anh có định lăn đâu! Chân anh tự né trước khi anh kịp nghĩ.' : 'Khoan, em có định lăn đâu! Chân em tự né trước khi em kịp nghĩ.');
    yield* t.say('ban', hai ? 'Em cũng thấy lạ lắm. Vẫn là cây súng lúc nãy, mà giờ cầm nhẹ hẳn.' : 'Anh cũng thấy lạ. Vẫn là cây súng lúc nãy, mà giờ cầm nhẹ hẳn.');
    yield* says('knight', 'Ai có tên trong sổ của Hội rồi mới cầm vũ khí thì cũng bị vậy. Lần đầu cầm khiên, tôi té luôn một cái.');
    yield* says('rua', 'Vũ khí nhớ tay của người cầm nó trước. Con cứ để nó chỉ cho.'); v.look = null; t.emote('im', [me, sib], 1.5); yield* t.wait(1.1);
    // Bà Hai remembers who made them. The two do not know yet whom she is talking about (wharf.js: MAN).
    yield* t.say('ut', 'Người cầm trước là ai vậy cụ?'); yield* says('chu', 'Hai cây này tôi nhớ. Có người ngồi gọt báng súng ở bàn bếp, mạt gỗ rơi đầy nồi canh của tôi.'); yield* t.say('anh', 'Người đó giờ ở đâu vậy bà?'); yield* says('chu', 'Không biết. Mười hai năm rồi chưa thấy về trả tiền cơm.'); v.look = null; yield* t.wait(0.6);
    // Once more, and this time because one wants to.
    yield* says('knight', 'Giờ thử lại đi. Lần này tự mình lăn.'); v.look = null; me.skillCd = 0; t.goal('Thử Lăn Né một lần'); let done = false; yield* t.until(() => (done ||= me.skillTime > 0), t.auto ? 1 : 25); t.goal(''); if (done) { yield* t.wait(0.9); yield* says('knight', 'Được đó. Đi làm việc mà thấy đạn bay tới thì cứ vậy mà né.'); }
    yield* says('man', 'Sáng nào tôi cũng đọc việc trong ngày. Khi nào hai bạn sẵn sàng thì lại bàn tôi chọn.');
    // The other one finds a place of their own in the hall, and it is an inn like any other from here on.
    const home = C.JOBS[kid]; v.look = null; t.pop(me, hai ? 'Út đi đâu đó?' : 'Anh Hai đi đâu đó?', 1.6); for (const [x, y] of hai ? [[492, 380], [500, 500], [home.x, home.y - 12]] : [[290, 372], [214, 468], [home.x, home.y - 12]]) yield* t.walk(sib, x, y, 210); t.gone(sib);
  };
})();
