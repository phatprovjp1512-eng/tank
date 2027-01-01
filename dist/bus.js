// Hội Thợ Săn: "Chuyến Xe Không Điểm Đến", a trial behind the gate that one takes at the desk of the guild, part 1: the gate opens on a
// night train, the slip says to lie down and sleep, somebody calls from the last carriage, and then there is a bus in the fog that nobody
// drives. A brother (red) and a sister (green) wake up among eleven strangers, with empty hands: the threshold has taken their guns. Whoever stays in the bus is safe; what waits at the station has its rules on a board (ward.js). What is true, who answered whom and which clue means what:
// prototypes/hoi-tho-san/truyen/chuyen-xe-khong-diem-den.md. The rules of a place one searches: explore.js. How it looks: bus-art.js.
(() => {
  'use strict';
  const T = 64, S = Tale.SCRIPTS, {KINDS, ITEMS, DOCS} = Explore, {MOBS, ACT, Mob} = Dungeon;
  const roll = (lo, hi) => lo + Math.random() * (hi - lo), gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), pick = l => l[Math.floor(Math.random() * l.length)];

  // ==== The brother and the sister =======================================================================
  // Their words are their own, whoever plays them (tale.js: role). What one chooses is written for the one who leads.
  const lead = t => t.me.tankId === 'red' ? 'anh' : 'ut', hero = (t, who) => t.d.heroes.find(p => p.tankId === (who === 'anh' ? 'red' : 'green')) || t.me;
  // A conversation as a list: [who, ...lines] one after another.
  function* talk(t, list) { for (const [who, ...l] of list) yield* t.say(who, ...l); }
  const begin = t => { t.cast = {red: 'anh', green: 'ut'}; };
  Object.assign(Tale.WHO, {
    anh: {name: 'Anh Hai', pic: ['h', 'red'], color: '#ff9f8a'}, ut: {name: 'Út', pic: ['h', 'green'], color: '#a8ec86'},
    cavat: {name: 'Ông Đeo Cà Vạt', pic: ['f', 'cavat'], color: '#ffb48a'}, cavatn: {name: 'Hành Khách Ngoài Xe', pic: ['f', 'cavat'], shade: true, color: '#cfd6e4'}, hanh: {name: 'Chị Thảo', pic: ['f', 'hanh'], color: '#ffd0dc'},
    banam: {name: 'Bà Năm Vé Số', pic: ['f', 'banam'], color: '#ffe0a0'}, khoa: {name: 'Khoa', pic: ['f', 'khoa'], color: '#a8d8ff'}, thanh: {name: 'Chú Thành Bảo Vệ', pic: ['f', 'thanh'], color: '#9fc4ff'}, tu: {name: 'Tú Giao Hàng', pic: ['f', 'tu'], color: '#ffc27a'},
    men: {name: 'Chị Đắp Mền', pic: ['f', 'men'], color: '#d8c8f0'}, hka: {name: 'Hành Khách', pic: ['f', 'hka'], color: '#e8e0d0'}, hkb: {name: 'Hành Khách', pic: ['f', 'hkb'], color: '#e8e0d0'}, hkc: {name: 'Hành Khách', pic: ['f', 'hkc'], color: '#e8e0d0'}, hkd: {name: 'Hành Khách', pic: ['f', 'hkd'], color: '#e8e0d0'},
    vong: {name: 'Tiếng Trong Sương', pic: ['m', 'vong'], color: '#cfe4ea'}, cuoitoa: {name: 'Tiếng Gọi', pic: ['f', 'hkd'], shade: true, color: '#cfd6e4'}
  });
  // Nobody on the bus knows anybody: until they have told their names, every one of them is a passenger (tale.js: mask).
  const STRANGERS = ['cavat', 'hanh', 'banam', 'khoa', 'thanh', 'tu', 'men']; for (const k of STRANGERS) Tale.WHO['k_' + k] = {...Tale.WHO[k], name: 'Hành Khách'};
  const strangers = (t, but = []) => { t.mask = Object.fromEntries(STRANGERS.filter(k => !but.includes(k)).map(k => [k, 'k_' + k])); };
  // They say who they are: from here on they are called by it.
  const meet = (t, k) => { if (t.mask) delete t.mask[k]; const f = t.v.folk.find(o => o.kind === k); if (f) f.name = NAME[k]; };
  const NAME = {cavat: 'Ông Đeo Cà Vạt', hanh: 'Thảo', banam: 'Bà Năm', khoa: 'Khoa', thanh: 'Chú Thành', tu: 'Tú', men: 'Chị Đắp Mền', hka: 'Hành khách', hkb: 'Hành khách', hkc: 'Hành khách', hkd: 'Hành khách'};
  // Somebody of the story in a room. x, y: cells.
  const person = (t, h, room, kind, x, y, o = {}) => { const p = h.pt(room, x, y); return t.folk(kind, p.x, p.y, {kind, name: NAME[kind] || '', ...(o.act === 'ngoi' && !o.look ? {a: Math.PI / 2} : {}), ...o}); };   // who sits down looks at us unless told otherwise

  Saga.CLUES.mo = [
    {id: 'khongai', name: 'Xe không có ai lái', means: 'Ghế lái trống không, vô lăng tự quay. Có người đi xe này trước mình để lại một tờ giấy dặn.', where: 'Ghế lái'},
    {id: 'khoelai', name: 'Lên xe thì khoẻ lại', means: 'Người đang bệnh nặng lên xe này cũng đứng dậy đi được. Thứ ở dưới trạm không thích bắt người không chạy được.', where: 'Hỏi người trên xe'},
    {id: 'muc', name: 'Gói hàng của Tú', means: 'Địa chỉ ghi “Quán Trọ Miệng Hầm”, là chỗ hai anh em đang ở. Phải đi qua cổng nên Tú tìm hoài mà không ra.', where: 'Hỏi anh giao hàng'},
    {id: 'traloi', name: 'Tiếng gọi ngoài sương', means: 'Ông đeo cà vạt trả lời ai đó ngoài xe, rồi chết trên cột điện.', where: 'Trên xe'},
    {id: 'goinho', name: 'Tiếng gọi không ai trả lời', means: 'Ai trên xe cũng vừa có người thân gọi mà không trả lời, rồi ngủ quên ngay sau đó.', where: 'Hỏi người trên xe'}
  ];
  ITEMS.kepcavat = {name: 'Cái kẹp cà vạt', means: 'Đứt ra trong tay mình, lúc kéo ông ấy lại.'};
  DOCS.giaytai = {k: 'tay', name: 'Tờ giấy trên ghế lái', t: 'Dặn người lên sau', l: ['Xe này không có ai lái.', 'Xe đang chạy thì đừng bước ra.', 'Đừng trả lời ai ở ngoài xe.', 'Ngồi yên trên xe thì không sao.', 'Tới trạm thì xe tự dừng.', 'Xuống trạm nhớ đọc bảng trước.', 'Đếm cho đủ người. Đếm cho đủ.'],
    note: ['Giấy viết tay, cũ lắm rồi. Có người đi xe này trước mình nên để lại lời dặn.', 'Câu “đếm cho đủ” viết tới hai lần. Lần sau người đó đè bút mạnh quá, rách cả giấy.'], find: 'khongai'};

  // ==== What people say =================================================================================
  // a: before anybody has got off. a2: once more. b: after the pole, when one knows what to ask.
  const TALK = {
    hanh: {a: [['hanh', 'Tối nay chị ngồi trên gác làm sổ sách. Chị gục xuống bàn có năm phút, mở mắt ra đã ngồi ở đây.'], ['toi', 'Chị có thấy ai đưa mình lên xe không?'], ['hanh', 'Không thấy ai hết. Tay chị còn dính mực con dấu đây.']],
      a2: [['hanh', 'Mẹ chị mà lên gác không thấy chị thì mẹ lo lắm. Chị phải về cho sớm.']], b: [['toi', 'Chị ơi, tối nay có ai gọi chị không?'], ['hanh', 'Có, mẹ chị đứng dưới nhà gọi: “Thảo ơi, xuống ăn cơm đi con!” Lúc đó chị bận quá nên không trả lời.']], b2: [['hanh', 'Mẹ chị ăn cơm sớm lắm. Tối nay chắc mẹ dọn sẵn chén của chị rồi ngồi chờ.']]},
    banam: {a: [['banam', 'Bà bán vé số ở bến xe. Ngồi dựa cột nghỉ chân, ngủ quên lúc nào không hay.', 'Ở quê bà hay dặn: ban đêm nghe ai kêu tên mình thì đừng có thưa.'], ['toi', 'Sao lại không được thưa vậy bà?'], ['banam', 'Thưa một tiếng là nó biết mình ở đâu. Hồi nhỏ má bà nói vậy.']],
      a2: [['banam', 'Lưng bà đau mấy năm nay, lên xe này tự nhiên hết đau. Hai anh em đói không, bà còn nửa ổ bánh mì đây.']], b: [['toi', 'Bà ơi, tối nay có ai gọi bà không?'], ['banam', 'Có, thằng cháu nội ra bến xe đón bà. Nó kêu “Nội ơi, về thôi”, mà bà buồn ngủ quá nên không thưa.']], b2: [['banam', 'Nó mới có mười tuổi. Đêm nào nó cũng chờ bà về rồi mới chịu đi ngủ.']]},
    khoa: {a: [['khoa', 'Mình đang đi xe về quê giỗ má, trễ mất hơn một tuần rồi. Ngủ quên một chút, dậy thì thành xe này.'], ['ut', 'Tối nay cũng là giỗ ba má tụi em, mà tụi em chưa về được. Quê anh ở đâu?'], ['khoa', 'Ở sát bờ sông. Má mình mất hồi mình bảy tuổi, năm có trận lụt lớn.'], ['ut', 'Ba má em cũng mất năm đó, sau trận lụt có mấy bữa.']],
      a2: [['toi', 'Sao bạn đeo tai nghe hoài vậy? Dây có cắm vào đâu đâu.'], ['khoa', 'Mình sợ nghe tiếng người gọi ban đêm. Đeo vậy thì đỡ nghe.']],
      b: [['toi', 'Bạn ơi, tối nay có ai gọi bạn không?'], ['khoa', 'Có dì mình. Mình ra tới cổng rồi thì dì gọi theo, mình nghe mà không quay lại.', 'Hồi nhỏ có một đêm mình đứng gọi má hoài mà má không trả lời. Từ đó mình sợ nghe tiếng gọi.']], b2: [['khoa', 'Đêm đó mình gọi tới khan cổ. Mình chỉ muốn má về thôi.']]},
    tu: {a: [['tu', 'Tui đang chạy giao hàng, tấp vô lề nghỉ một chút. Mở mắt ra thì mất xe máy, còn mỗi gói hàng này.'], ['toi', 'Gói gì vậy anh?'], ['tu', 'Khách chỉ dặn đừng làm đổ. Địa chỉ ghi “Quán Trọ Miệng Hầm”, tui chạy ba vòng mà không thấy quán nào tên đó.'], ['ut', 'Quán đó là chỗ tụi em ở mà! Phải đi qua cổng mới tới được, chạy xe máy thì không thấy đâu.'], ['tu', 'Vậy ra khỏi đây hai bạn dẫn tui đi với. Tui phải giao cho xong gói này.']], find: 'muc',
      a2: [['tu', 'Giao trễ là khách cho một sao. Kiểu này chắc trễ tới sáng.']], b: [['toi', 'Anh ơi, tối nay có ai gọi anh không?'], ['tu', 'Có một chị đứng bên đường kêu: “Em ơi, gói hàng của chị đâu rồi?” Tui tưởng chị kêu người khác nên chạy luôn.']], b2: [['tu', 'Nghĩ lại thì chắc chị đó là người đặt gói hàng này. Tui thấy có lỗi quá.']]},
    thanh: {a: [['thanh', 'Tôi làm bảo vệ hai mươi năm rồi. Gặp chuyện thì phải có một người chỉ huy, hãy để tôi làm người đó.'], ['toi', 'Vậy theo chú thì giờ mình nên làm gì?'], ['thanh', 'Ngồi yên, chờ tôi nghĩ.']],
      a2: [['thanh', 'Tôi đang nghĩ. Hỏi hoài sao mà nghĩ được.']], b2: [['thanh', 'Con gái tôi lấy chồng xa, lâu lâu mới về được một lần. Vậy mà tôi để nó đứng ngoài cổng.']]},
    men: {a: [['men', 'Đêm nào khách mới lên cũng la y như vậy. Cho tôi ngủ một chút đi.'], ['toi', 'Chị đi xe này rồi hả? Nó chạy đi đâu vậy chị?'], ['men', 'Tôi đi ba đêm rồi. Nó chạy tới trạm rồi chạy về bến, đêm sau lại chạy nữa.', 'Xe đang chạy thì đừng bước ra. Ngồi yên trên này thì không có gì đụng tới mình được.']],
      a2: [['men', 'Tới trạm thì xe tự dừng. Ngồi xuống đi, đi qua đi lại chóng mặt quá.']], b: [['toi', 'Chị có nhớ ai gọi chị không?'], ['men', 'Tôi quên mất rồi. Ngồi trên xe này lâu thì quên dần.', 'Tôi chỉ nhớ có người đứng ngoài cửa kêu tên tôi, mà tôi không lên tiếng.']], b2: [['men', 'Cái mền này là của ai tôi cũng quên luôn. Chỉ nhớ là nó ấm.']]},
    cavat: {a: [['cavat', 'Tám giờ sáng tôi có cuộc họp. Trễ là mất hợp đồng.'], ['toi', 'Nhưng cái bảng ghi bước ra sẽ chết mà chú.'], ['cavat', 'Bảng viết tay thì ai viết mà không được. Hết mười phút là tôi xuống.']], a2: [['cavat', 'Còn mấy phút nữa thôi. Xe không dừng thì tôi tự mở cửa.']]},
    hka: {a: [['hka', 'Tôi bấm chuông xin xuống mấy lần rồi mà xe không chịu dừng.']]},
    hkb: {a: [['hkb', 'Tôi bị bệnh nặng, không còn di chuyển được, đang nằm chờ khám bệnh thì ngủ gục.'], ['toi', 'Nhưng con thấy ông đang ngồi thẳng, nói chuyện cũng khoẻ mà.'], ['hkb', 'Tôi cũng không hiểu. Lên xe này tự nhiên tôi khoẻ lại, lúc nãy còn đứng dậy đi được mấy bước.'], ['men', 'Ai lên xe này cũng khoẻ lại hết. Thứ ở dưới trạm không thích bắt người không chạy được.']], find: 'khoelai',
      a2: [['hkb', 'Hai năm rồi tôi mới tự đứng dậy được. Vậy mà tôi không thấy mừng.']]},
    hkc: {a: [['hkc', 'Con tôi ở nhà có một mình. Tôi phải về nấu cho nó ăn.']]}, hkd: {a: [['hkd', 'Tôi đếm rồi, trên xe có mười ba người. Không có ai lái hết, vậy mà xe vẫn chạy.']]}
  };
  // Four of these six make a picture of where one is; four of them, asked again, make the pattern.
  const MAIN = ['hanh', 'banam', 'khoa', 'tu', 'thanh', 'men'], count = (h, n) => MAIN.filter(k => h.has('n' + n + k)).length;
  const NOI = id => function* (t, h) {
    const Q = TALK[id], late = h.has('hoigoi') && MAIN.includes(id), key = (late ? 'n2' : 'n1') + id;
    if (h.has(key)) { yield* talk(t, late ? Q.b2 : Q.a2 || Q.a); return; }
    yield* talk(t, late ? Q.b : Q.a); if (Q.find && !late) t.find(Q.find); h.set(key);
    if (late ? count(h, 2) >= 4 : count(h, 1) >= 4 && h.has('n1cavat') || count(h, 1) >= 5) h.set(late ? 'du2' : 'du1');
  };

  // ==== The rooms: a compartment with two berths, the corridor outside, and the bus ======================
  for (const [w, h, l] of [[1, 1, 'ghetau ghexe'], [1, 2, 'giuongtau'], [2, 1, 'bantau']]) for (const k of l.split(' ')) KINDS[k] = {w, h};
  KINDS.khungkinh = KINDS.cuakhoang = {wall: true};
  const seat = (kind, x, y, o = {}) => [[kind, x, y, o], [kind + 'truoc', x + 0.5, y + 1, {}]], free = (kind, x, y, o = {}) => [[kind + '2', x, y, o], [kind + 'truoc', x, y, {}]];
  // Whoever sits somewhere: [kind of person, seat, act]. The seat is where one stands to talk to them.
  const SEATS = {hkc: [1, 0], hkb: [3, 0], khoa: [5, 0], men: [1, 4], hka: [3, 4], banam: [5, 4], hanh: [7, 4], tu: [9, 4], hkd: [11, 4]}, STAND = {thanh: [11.2, 2.3], cavat: [11.9, 3.2]};
  const speak = {hanh: 'Hỏi chị tóc dài', banam: 'Hỏi bà đội nón lá', khoa: 'Hỏi bạn đeo tai nghe', tu: 'Hỏi anh giao hàng', thanh: 'Hỏi chú bảo vệ', men: 'Gọi chị đắp mền', cavat: 'Hỏi ông đeo cà vạt', hka: 'Hỏi cô trùm khăn', hkb: 'Hỏi ông đội mũ nồi', hkc: 'Hỏi chú đội nón xanh', hkd: 'Hỏi cô áo vàng'};
  const sitting = Object.entries(SEATS).flatMap(([k, [x, y]]) => [...seat('ghexe', x, y), ['nguoi', x + 0.5, y + 1, {id: 'n' + k, ai: k, at: [x + 0.5, y ? 3.72 : 1.32], act: speak[k], run: NOI(k), if: '!dung'}]]);
  const berth = (id, x) => ['giuongtau', x, 0, {id, at: [x ? 4.62 : 1.38, 1.5], act: 'Nằm xuống giường', if: 'tau', run: NAM}];

  Explore.house('xesuong', {
    name: 'Chuyến Xe Không Điểm Đến', start: 'khoang', bed: {room: 'xe', x: 8, y: 2.4}, bare: '',
    rooms: {
      khoang: {name: 'Khoang Giường Nằm', w: 6, h: 4, look: 'khoangtau', things: [
        ['canhtau', 3, 0, {id: 'kinhtau', at: [2.3, 1.3], act: 'Nhìn ra cửa sổ', if: 'tau', pop: 'Ngoài kia tối thui, lâu lâu mới có một căn nhà còn sáng đèn. Nhìn giống đường về quê mình quá.'}], ['canhtau', 3, 0, {if: '!tau'}], berth('giuongut', 0), berth('giuonganh', 5), ['giuongtau', 0, 0, {if: '!tau'}], ['giuongtau', 5, 0, {if: '!tau'}], ['bantau', 2, 0, {}],
        ['hoa', 3.14, 0.42, {id: 'hoa', at: [3.6, 1.3], act: 'Xem bó hoa', d: {say: [['ut', 'Hoa cúc trắng em xin của Bà Hai. Tối nay là ngày 28, giỗ ba má đó anh Hai.'], ['anh', 'Má thích hoa cúc trắng. Năm nay mình chưa về được, vậy thì cúng ba má ở đây.']], again: 'Hoa cúc trắng, để cúng ba má.'}}],
        ['balo', 4.6, 2.62, {id: 'balo', at: [4.2, 3], act: 'Mở ba lô', run: function* (t, h, by, first) {
          if (!first) { t.pop(by, 'Chỉ còn quần áo với chai nước thôi. Tấm ảnh thì anh Hai cất vào túi vải dầu rồi.'); return; }
          yield* t.look('anhnha', 'ut', 'Tấm ảnh cả nhà mình, tối khai trương quầy bắn bong bóng. Lúc đó em mới lên năm.', 'Mặt ba má thì em nhìn ảnh là nhớ ra. Còn giọng má thì em ráng hoài mà không nhớ được.');
          yield* talk(t, [['ut', 'Hai vé xe về quê anh còn giữ không?'], ['anh', 'Còn, anh để trong túi vải dầu. Đưa tấm ảnh đây, anh cất chung cho khỏi rớt.'], ['ut', 'Vé hết hạn lâu rồi mà em cũng không nỡ bỏ.']]);
        }}]
      ]},
      hanhtau: {name: 'Hành Lang Toa Tàu', w: 18, h: 3, look: 'hanhtau', things: [
        ...[2.7, 5.4, 8.1, 10.8].map(x => ['dentoa', x, -0.72, {}]), ['khoptoa', 14, 0, {id: 'toacuoi', at: [13, 1.4], act: 'Nhìn vào toa cuối', if: '!bong', pop: h => h.has('xongbong') ? 'Toa cuối tối thui. Không có ai đứng ở đó hết.' : 'Toa cuối tắt hết đèn. Chắc là toa trống, không có khách.'}], ['khoptoa', 14, 0, {if: 'bong'}], ['sangcuoi', 16.3, 1.6, {}],
        ['cuakhoang', 1.35, 0, {id: 'k2', so: 2, at: [1.35, 0.6], act: 'Nghe thử', pop: 'Cửa đóng kín. Bên trong có tiếng người ngáy đều đều.'}], ['cuakhoang', 6.75, 0, {id: 'k4', so: 4, sang: 1, at: [6.75, 0.6], act: 'Nghe thử', pop: 'Khe cửa còn sáng đèn. Có người đang kể chuyện cho con nít nghe.'}],
        ['cuakhoang', 9.45, 0, {id: 'k5', so: 5, at: [9.45, 0.6], act: 'Nghe thử', pop: 'Cửa đóng kín. Chắc người ta ngủ hết rồi.'}], ['cuakhoang', 12, 0, {id: 'k6', so: 6, sang: 1, at: [12, 0.6], act: 'Nghe thử', pop: 'Có hai người đang nói chuyện nhỏ, nghe không rõ.'}]
      ]},
      xe: {name: 'Chuyến Xe', w: 16, h: 5, look: 'xesuong', things: [
        ['canhxe', 0, 0, {}], ['kinhtruoc', 16, 2.6, {}], ...[2, 6, 10].map(x => ['tayvin', x, -1.5, {}]), ...[2.55, 6.55, 10.6].map(x => ['cotvin', x, 1.12, {}]), ['goihang', 8.85, 4.6, {if: '!xuong'}], ['giovai', 4.75, 4.7, {if: '!xuong'}], ...[3.4, 7.4, 11].map(x => ['denxe', x, -1.62, {}]), ...sitting, ...free('ghexe', 7.6, 1), ...free('ghexe', 9.7, 1),
        ...free('ghexe', 14.4, 3), ['giayghe', 14.5, 3, {if: '!d_giaytai'}], ['voilai', 15.2, 3, {id: 'ghelai', at: [13.6, 3], act: 'Xem ghế lái', run: function* (t, h, by) {
          if (!h.has('d_giaytai')) { yield* t.say('ke', 'Ghế lái không có ai, mà vô lăng vẫn tự quay. Trên ghế có một tờ giấy.'); yield* h.read('giaytai'); } else t.pop(by, h.has('dung') ? 'Xe dừng rồi, vô lăng cũng đứng yên.' : 'Vô lăng vẫn tự quay. Mình giữ lại cũng không được.');
        }}],
        ...Object.entries(STAND).map(([k, [x, y]]) => ['nguoi', x, y, {id: 'n' + k, ai: k, act: speak[k], run: NOI(k), if: k === 'cavat' ? '!dirot' : '!dung'}]),
        ['cuaxe', 13, 0, {id: 'cua', at: [13, 0.5], d: {act: 'Xem cửa xe', if: '!xuong', pop: 'Cửa có cần kéo tay, ai cũng mở được. Vậy là không ai nhốt mình trên xe này hết.'}, n: false}],
        ['cuaxe', 13, 0, {id: 'xuongxe', at: [13, 0.5], if: 'xuong', act: 'Bước xuống xe', run: XUONG}],
        ['bangxe', 13, -1.35, {id: 'bang', at: [11.9, 0.5], act: 'Đọc cái bảng', run: function* (t, h) { if (h.has('dung')) { yield* t.say('toi', 'Bảng ghi: “TỚI TRẠM. XUỐNG ĐƯỢC.”'); return; } yield* talk(t, [['toi', 'Bảng viết tay bằng sơn: “BƯỚC RA SẼ CHẾT”. Sơn tróc hết rồi, chắc treo ở đây lâu lắm.'], ['ban', 'Cái bảng có hai mặt. Mặt kia cũng có chữ, mà nó úp vào cửa nên không đọc được.']]); }}],
        ...[3, 5, 9].map((x, k) => ['khungkinh', x, 0, {id: 'kinh' + k, r: 70, act: 'Nhìn ra ngoài', pop: ['Sương dày quá, không thấy đường sá gì hết.', 'Lâu lâu có một cây cột điện chạy ngang. Dây điện trên đó đứt hết rồi.', 'Kính lạnh ngắt. Bên ngoài có vệt nước chảy xuống, giống như ngón tay vuốt.'][k]}])
      ]}
    },
    doors: [['ckhoang', 'hanhtau', 4, 'khoang', 3, 'n', {look: 'cuago', day: 'tau'}]], plan: {xe: [0, 0, 16, 5]},
    path: ['balo', 'hoa', 'kinhtau', 'giuonganh:goi', '@hanhtau:e_bong', 'giuonganh:day', 'nhanh', 'nbanam', 'bang', 'nkhoa', 'ntu', 'nhkb', 'ncavat:du1', 'ghelai', '@xe:hoigoi', 'nbanam:n2banam', 'nkhoa:n2khoa', 'nhanh:n2hanh', 'xuongxe:het'],
    goal: h => !h.has('day') ? !h.has('tau') || h.has('ngu') ? ['', ''] : h.has('xongbong') ? ['Về giường ngủ tiếp', 'Toa cuối không có ai hết. Chắc mình mệt quá nên nhìn nhầm.'] : h.has('goi') ? h.has('timanh') ? ['Ra ngoài tìm anh Hai', 'Giường bên kia trống không, cửa khoang thì đang mở.'] : ['Ra ngoài xem ai gọi', 'Tiếng gọi ở ngoài hành lang. Người đó biết tên hai anh em mình.'] : ['Nằm nghỉ một chút', 'Tờ việc dặn lên tàu thì nằm ngủ, sẽ có xe tới đón.']
      : h.has('xuong') ? ['Bước xuống trạm', 'Người nhà của mọi người đang gọi ở trong đó. Đứa nhỏ ở giường số 09 chắc cũng ở trong này.'] : h.has('hieu') ? ['Chờ xe tới trạm', 'Chị đắp mền nói muốn về nhà thì phải tìm lại tiếng gọi của mình.']
      : h.has('hoigoi') ? ['Hỏi xem tối nay ai gọi họ', 'Thứ trong sương nói đúng câu của con gái chú bảo vệ. Có thể nó cũng biết chuyện của những người khác.']
      : h.has('dirot') ? ['Nghe xem ông đeo cà vạt đi tới đâu', 'Ông ấy nói chuyện với ai đó ngoài sương rồi im luôn.'] : ['Hỏi thăm người trên xe', 'Ai cũng tự nhiên tỉnh dậy ở đây. Hỏi rõ thì mới biết xe này là xe gì.'],
    scenes: [
      {id: 'bong', in: 'hanhtau', if: 'goi', run: BONG}, {id: 'cavat', in: 'xe', if: 'day du1', run: CAVAT}, {id: 'cot', in: 'xe', if: 'dirot toicot', run: COT},
      {id: 'hieu', in: 'xe', if: 'du2', run: HIEU}, {id: 'tram', in: 'xe', if: 'hieu toitram', run: TRAM}
    ]
  });

  // ==== 1 · The train ===================================================================================
  // Two real players do everything together; with one, the other of the two sleeps, or is not in their berth any more.
  const pair = t => t.d.heroes.filter(p => !p.bot).length > 1, KID = {anh: 'red', ut: 'green'}, one = (t, who) => t.d.heroes.find(p => p.tankId === KID[who]);
  function* TAU(t, h) {
    const d = t.d; yield* t.wait(0.8); d.e.emit('tautoa', t.me, -1); yield* t.wait(1); yield* t.lids(0, 1.6);
    yield* t.say('ke', 'Qua cổng là một chuyến tàu đêm đang chạy. Trong khoang hai giường nằm chỉ có hai anh em.'); yield* t.wait(0.4);
    yield* talk(t, [['ut', 'Tờ việc ghi sao nữa anh Hai?'], ['anh', '“Giường số 09, có đứa nhỏ kêu. Lên tàu thì nằm ngủ, sẽ có xe tới đón.” Hết rồi, không ghi ai nhờ.'], ['ut', 'Nhận việc mà lại kêu mình đi ngủ. Em thấy lạ quá.'], ['anh', 'Cô Mận nói treo chín đêm rồi mà chưa ai dám nhận. Có đứa nhỏ kêu thì mình phải đi thôi.'],
      ['ut', 'Súng vào tủ hết rồi, đi tay không em thấy thiếu thiếu.'], ['anh', 'Qua đó kiếm được cái gì thì mình xài cái đó.'], ['ut', 'Tối nay 28 rồi đó anh Hai. Giờ này mọi năm mình đang phụ ngoại dọn mâm cúng.'], ['anh', 'Ừ. Ngoại giao nồi cơm cho anh, mà năm nào anh cũng nấu khét.'],
      ['ut', 'Hồi đó anh Hai nấu cơm khét hoài, mà em vẫn ăn hết.'], ['anh', 'Thôi, nằm nghỉ một chút đi Út. Mình làm đúng theo tờ việc trước đã.']]);
    h.set('tau');
  }
  // In a berth: who lies there is somebody of the story, with the face of the hero (trek-art.js: lyingHero).
  const BERTH = {ut: [0.5, 2, 1.38], anh: [5.5, 2, 4.62]}, laid = f => f && f.act === 'nam';
  function lie(t, h, who) { const p = one(t, who); h.abed ||= {}; if (h.abed[who]) t.gone(h.abed[who]); const [x, y, side] = BERTH[who], q = h.pt('khoang', x, y), o = h.pt('khoang', side, 1.8); if (p) { h.put(p, o.x, o.y); p.away = true; } h.abed[who] = t.folk(KID[who], q.x, q.y - 26, {sheet: 'h', kind: KID[who], act: 'nam', a: Math.PI / 2, name: ''}); }
  function wake(t, h, who) { const p = one(t, who), f = h.abed?.[who]; if (f) { t.gone(f); delete h.abed[who]; } if (p) { p.away = false; h.apart?.delete(p); } }
  // The first time one falls asleep, somebody calls. Then one has to go and look; and only then one sleeps.
  function* NAM(t, h, by) {
    const d = t.d, L = lead(t), other = L === 'anh' ? 'ut' : 'anh', two = pair(t); h.apart ||= new Set();
    if (h.has('goi') && !h.has('xongbong')) { t.pop(by, h.has('timanh') ? 'Anh Hai chưa về thì mình không ngủ được.' : 'Tiếng gọi đó vẫn còn. Phải ra xem mới ngủ được.'); return; }
    yield* t.lids(1, 0.4); h.set('ngu'); if (!h.has('goi') || !laid(h.abed?.[other])) lie(t, h, other); lie(t, h, L); yield* t.wait(0.4); yield* t.lids(0, 0.6);
    if (!h.has('goi')) {
      yield* t.say('ut', 'Em ngủ trước đây. Có xe tới thì anh gọi em dậy.'); yield* t.wait(1); yield* t.lids(0.72, 1.6); d.e.emit('goixa', h.pt('khoang', 3, 4), -1); yield* t.wait(1.3); yield* t.say('cuoitoa', 'Hai ơi. Út ơi.'); yield* t.lids(0, 0.35);
      t.emote('giat', [h.abed[L]], 1.4); yield* t.wait(0.6);
      if (L === 'anh' || two) yield* t.say(L, 'Có ai đang gọi hai anh em mình. Khuya vậy rồi, ai mà gọi?');
      else { yield* t.say('ut', 'Có ai đang gọi tên mình. Giọng này mình không nhớ là của ai.'); t.gone(h.abed.anh); delete h.abed.anh; const p = one(t, 'anh'), q = h.pt('hanhtau', 10.2, 1.7); if (p) { h.put(p, q.x, q.y); p.away = true; h.apart.add(p); } h.abed.anh = t.folk('red', q.x, q.y, {sheet: 'h', kind: 'red', act: 'dung', a: 0, name: ''}); d.e.emit('mocua', h.pt('khoang', 3, 4), -1); yield* t.wait(0.7); t.emote('hoi', [h.abed.ut], 1.4); yield* t.say('ut', 'Giường bên kia trống không. Anh Hai đi đâu rồi?'); h.set('timanh'); }
      wake(t, h, L); if (two) wake(t, h, other); else h.apart.add(one(t, other)); h.set('goi'); h.clear('ngu'); return;
    }
    // Back in the berth. He tells her nobody has called.
    if (!h.has('timanh') && !two) yield* CHOI(t, h, 'Ngoài hành lang lạnh quá thôi.');
    yield* t.wait(0.5); yield* t.say(L, 'Tờ việc dặn phải ngủ thì mới có xe tới đón. Mình chợp mắt một chút vậy.'); yield* t.wait(0.8); yield* t.sleep(1); d.e.emit('goixa', t.me, -1); yield* t.wait(1.8); yield* DAY(t, h);
  }
  function* CHOI(t, h, why) { const A = h.abed?.anh || one(t, 'anh'); yield* talk(t, [['ut', 'Có ai gọi em phải không anh Hai?'], ['anh', 'Không có ai hết. Em ngủ đi.']]); t.emote('run', [A], 3); yield* t.wait(0.7); yield* talk(t, [['ut', 'Vậy sao tay anh run?'], ['anh', why]]); }
  // Somebody stands in the last carriage and calls them both by name. One rubs one's eyes, and there is nobody. She was five when she
  // last heard that voice, and does not know it any more; he does, and keeps it to himself.
  function* BONG(t, h) {
    const d = t.d, L = lead(t), two = pair(t), q = h.pt('hanhtau', 16.1, 1.6), A = h.abed?.anh; t.goal(''); yield* t.wait(0.5); d.e.emit('dentat', t.me, -1); h.set('bong');
    const f = t.folk('hkd', q.x, q.y, {shade: true, act: 'dung', a: Math.PI, name: ''}); t.v.look = {x: h.pt('hanhtau', 10.4, 1.6).x, y: q.y}; yield* t.wait(1.3); f.act = 'vui'; d.e.emit('goixa', q, -1); yield* t.wait(1); yield* t.say('cuoitoa', 'Hai ơi. Út ơi.');
    if (A) yield* t.say('ke', 'Anh Hai đứng một mình ngoài hành lang, nhìn chằm chằm về phía toa cuối.');
    yield* t.say(L, 'Có bóng một người phụ nữ đứng ở toa cuối, đang giơ tay gọi hai anh em mình.'); if (L === 'anh' || two) yield* t.say('anh', 'Giọng đó giống hệt giọng của má. Mà má mất mười hai năm rồi.');
    const k = yield* t.ask(L, A ? 'Anh Hai đứng im, không trả lời người đó. Làm gì bây giờ?' : 'Người đó vẫn đứng yên gọi. Làm gì bây giờ?', A ? ['Đứng yên, nhìn cho kỹ', 'Bước tới chỗ anh Hai'] : ['Đứng yên, nhìn cho kỹ', 'Bước tới gần hơn'], 9);
    if (k) { const to = h.pt('hanhtau', A ? 8.8 : 11, 1.7), p = t.me, from = {x: p.x, y: p.y}; for (let u = 0; u < 1; u = Math.min(1, u + t.dt / 1.1)) { const s = {x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u}; if (d.free(s.x, s.y)) { p.x = s.x; p.y = s.y; } yield; } }
    // A hand over the eyes, twice.
    yield* t.lids(1, 0.18); yield* t.wait(0.15); yield* t.lids(0.25, 0.16); yield* t.lids(1, 0.14); t.gone(f); h.clear('bong'); d.e.emit('dentat', t.me, -1); yield* t.wait(0.35); yield* t.lids(0, 0.4); t.emote('hoi', [t.me], 1.4); yield* t.wait(1);
    yield* t.say(L, 'Mình dụi mắt một cái, nhìn lại thì không còn ai hết.'); t.v.look = null;
    if (A) { yield* CHOI(t, h, 'Ngoài này lạnh quá thôi. Vào ngủ đi em.'); const p = one(t, 'anh'); if (p) h.put(p, A.x, A.y); wake(t, h, 'anh'); } else if (two) yield* CHOI(t, h, 'Ngoài này lạnh quá thôi. Vào ngủ đi em.');
    h.set('xongbong');
  }
  // Nobody is made to lie down; whoever looks round for long is told how late it is.
  function* LOOK(t, h) { for (const [secs, who, text] of [[45, 'anh', 'Khuya rồi, nằm xuống ngủ đi Út.'], [80, 'ut', 'Em buồn ngủ quá rồi. Tắt đèn nằm nghỉ thôi anh Hai.']]) { for (let k = 0; k < secs; k += h.busy ? 0 : t.dt) { if (h.has('goi')) return; yield; } t.bark(who, text); } }

  // ==== 2 · The bus =====================================================================================
  // Each in their own seat: the brother nearer to the side the bus is driving to.
  const SIT = {ut: [7.6, 1], anh: [9.7, 1]};
  function sit(t, h) { rise(t, h); for (const who of ['ut', 'anh']) { const p = one(t, who); if (!p) continue; const q = h.pt('xe', ...SIT[who]); h.put(p, q.x, q.y + 12); p.aimAngle = 0; p.away = true; (h.sat ||= {})[who] = t.folk(KID[who], q.x, q.y - 14, {sheet: 'h', kind: KID[who], act: 'ngoi', a: 0, name: ''}); } }
  function rise(t, h) { for (const who of ['ut', 'anh']) if (h.abed?.[who]) wake(t, h, who); for (const k in h.sat || {}) t.gone(h.sat[k]); h.sat = null; h.apart?.clear(); for (const p of t.d.heroes) p.away = false; }
  // Whoever feels something: the one in the seat, as long as they sit.
  const body = (t, who) => t.house.sat?.[who] || hero(t, who);
  const all = t => t.v.folk.filter(f => !f.hide);
  // Everybody in the bus, as the story has left them.
  function people(t, h) {
    for (const f of [...t.v.folk]) t.gone(f); const stay = !h.has('xuong'), known = k => h.has('biet') && !['men', 'cavat'].includes(k) ? NAME[k] : '';
    for (const k in SEATS) if (stay || ['men', 'hka', 'hkb', 'hkc', 'hkd'].includes(k)) { const f = person(t, h, 'xe', k, SEATS[k][0] + 0.5, SEATS[k][1] + 1, {act: 'ngoi', look: 'ben', name: known(k)}); f.y -= 14; }
    if (stay) person(t, h, 'xe', 'thanh', ...STAND.thanh, {name: known('thanh')}); if (!h.has('dirot')) person(t, h, 'xe', 'cavat', ...STAND.cavat, {a: Math.PI, name: ''});
  }
  const who = (t, k) => t.v.folk.find(f => f.kind === k), feel = (t, k, secs = 1.6) => t.emote(k, all(t).filter(f => f.kind !== 'men'), secs);
  function* DAY(t, h) {
    const d = t.d; rise(t, h); people(t, h); sit(t, h); d.e.emit('xechay', t.me, -1); yield* t.wake(1); yield* t.wait(0.3); t.emote('hoi', [body(t, lead(t))], 1.6); yield* t.wait(0.6);
    yield* talk(t, lead(t) === 'anh' ? [['anh', 'Mình đang ở đâu vậy? Lúc nãy mình còn nằm trên giường tàu mà.', 'Út, dậy đi em. Em có sao không?'], ['ut', 'Em không sao. Đây là chiếc xe tới đón mình hả anh Hai?'], ['anh', 'Chắc vậy. Mà anh chỉ vừa chợp mắt có một chút, có thấy mình bước lên xe hồi nào đâu.'], ['ut', 'Sao trên xe đông người vậy? Ai cũng như mới ngủ dậy.']]
      : [['ut', 'Mình đang ở đâu vậy? Lúc nãy mình còn nằm trên giường tàu mà.', 'Anh Hai, dậy đi! Đây có phải chiếc xe tới đón mình không?'], ['anh', 'Chắc vậy. Mà anh có thấy mình bước lên xe hồi nào đâu.', 'Em ngồi sát vào anh, đừng đi đâu hết.'], ['ut', 'Trên xe đông người quá. Ai cũng như mới ngủ dậy.']]);
    yield* t.wait(0.5); feel(t, 'hoi', 2); yield* t.wait(0.7); d.e.emit('xechay', t.me, -1);
    yield* talk(t, [['tu', 'Sao tui ở đây? Tui đang chạy xe máy đi giao hàng mà. Xe của tui đâu rồi?'], ['hanh', 'Tôi đang ngồi trong phòng của mình mà. Các người là ai vậy?'], ['cavat', 'Bác tài! Xe này đi đâu đây? Dừng lại cho tôi xuống!']]);
    // There is nobody to be shouted at.
    const w = h.pt('xe', 14.6, 2.6), p = h.pt('xe', 13, 1), th = who(t, 'thanh'), at = {x: th.x, y: th.y}; t.v.look = {x: w.x - 60, y: w.y - 20}; yield* t.wait(0.9); const seatAt = h.pt('xe', 13.6, 3.1); yield* t.walk(th, seatAt.x, seatAt.y, 150); th.a = 0; t.emote('giat', th, 1.6); yield* t.wait(0.8);
    yield* t.say('thanh', 'Làm gì có bác tài nào! Ghế lái trống không, mà vô lăng đang tự quay kìa!'); feel(t, 'giat', 1.6); yield* t.wait(0.6); th.act = 'lam'; d.e.emit('keotu', w, -1); yield* t.wait(1.2); th.act = 'dung'; yield* t.say('thanh', 'Tôi đạp thắng rồi mà xe không chịu dừng. Vô lăng cũng không giữ lại được.'); th.to = {...at}; th.pace = 120;
    const kh = who(t, 'khoa'); t.v.look = {x: kh.x + 60, y: kh.y}; yield* t.wait(0.5); kh.act = 'vui'; yield* t.say('khoa', 'Mọi người nhìn lên trên cửa kìa. Ở đó có một cái bảng.'); kh.act = 'ngoi'; t.v.look = {x: p.x, y: p.y - 40}; yield* t.wait(1.1);
    yield* t.say('hanh', '“BƯỚC RA SẼ CHẾT”? Ai bày ra trò này vậy? Tôi phải gọi cảnh sát mới được.'); t.v.look = null; yield* t.wait(0.8);
    const hn = who(t, 'hanh'); t.emote('giat', hn, 1.6); yield* talk(t, [['hanh', 'Điện thoại của tôi đâu mất rồi? Lúc nãy tôi để ngay trong túi mà.'], ['khoa', 'Máy của mình cũng mất. Tai nghe thì vẫn còn, mà máy thì không thấy đâu.'], ['tu', 'Của tui cũng vậy. Có ai còn điện thoại không?']]);
    feel(t, 'giat', 1.4); yield* t.wait(1); yield* talk(t, [['anh', 'Ba lô với bó hoa để trên tàu cũng mất rồi. May mà cái túi vải dầu anh đeo trong áo.'], ['hka', 'Mất hết rồi! Mở cửa ra, cho tôi xuống!']]);
    for (const f of all(t)) if (['hka', 'hkb', 'hkc', 'hkd'].includes(f.kind)) f.act = 'so'; feel(t, 'run', 3); yield* t.wait(0.8);
    const k = yield* t.ask('toi', 'Cả xe đang la hét đòi xuống. Nói gì với mọi người bây giờ?', ['“Khoan đã, xem xe này chạy đi đâu trước.”', '“Ai đó treo cái bảng này lên thì phải có lý do.”', '“Xe đang chạy, nhảy xuống là gãy chân đó.”']);
    yield* talk(t, [[['banam', 'Nói phải đó. Ngoài kia trắng xoá, xuống rồi biết đường nào mà đi.']], [['tu', 'Ừ, treo ngay chỗ ai cũng thấy. Chắc là muốn dặn mình thật.']], [['thanh', 'Đúng rồi. Xe đang chạy, ngồi yên hết đi.']]][k]);
    yield* t.say('cavat', 'Tám giờ sáng tôi có cuộc họp. Tôi chờ thêm mười phút, xe không dừng thì tôi tự xuống.'); for (const f of all(t)) if (f.act === 'so') f.act = 'ngoi';
    rise(t, h); t.shush(); h.clear('ngu', 'timanh'); h.set('day', 'goi', 'xongbong', 'e_bong', 'u_balo', 'u_hoa', 'u_kinhtau');   /* the train is behind them: nothing there is waited for */ t.also(WAIT(t, h, 150, 'du1'));
  }
  // Something happens after a while, whatever anybody does. The clock stands still while people talk.
  function* WAIT(t, h, secs, flag) { for (let k = 0; k < secs && !h.has(flag); k += h.busy ? 0 : t.dt) yield; h.set(flag); }

  // Across the bus and on to his coat, just as he turns to the open door. He strains to get out, is pulled back, and tears himself loose.
  function* NIU(t, h, f) {
    const d = t.d, me = t.me, q = t.beside(me, f, 31, 5); t.bag.giu = 1; f.act = 'dung'; f.look = 'sau'; f.a = -Math.PI / 2; t.also(function* () { yield* t.wait(0.15); f.to = {x: f.x, y: f.y - 7}; f.pace = 40; }());
    const o = d.heroes.find(p => p !== me && p.bot && p.alive); if (o) t.also(t.run(o, q.x + (q.x < f.x ? -12 : 12), q.y + 50, 250));   // the other one comes running too, a step behind
    t.closeUp({x: f.x - (me.x < f.x ? 16 : -16), y: f.y + 20}); yield* t.run(me, q.x, q.y, 330); f.to = null; f.look = undefined; f.a = -Math.PI / 2; f.pull = me.x < f.x ? 1 : -1; f.act = 'giang'; f.pace = 130; t.grip(me, 'niu', f); d.e.emit('niuao', me, -1); t.emote('giat', f, 1); feel(t, 'giat', 1.2); yield* t.wait(1.7);
    d.e.emit('niuao', me, -1); yield* t.say('cavat', 'Buông ra! Áo này tôi mặc đi họp đó.'); yield* t.wait(0.9);
    // One hard pull: he is free, and whoever held him sits down two steps further back with what came off in the hand.
    f.act = 'dung'; f.a = Math.PI / 2; d.e.emit('xeao', me, -1); t.shove(me, -f.pull * 40, 14); yield* t.until(() => !me.hop, 1); d.e.emit('ngado', me, -1); t.emote('giat', me, 1); yield* t.wait(0.9); t.let(me);
    h.give('kepcavat', me, true); t.grip(me, 'cam'); yield* t.wait(0.5); yield* t.say('ke', 'Ông khách giật mạnh tay ra. Cái kẹp cà vạt bị đứt, nằm lại trong tay ' + (lead(t) === 'anh' ? 'Anh Hai.' : 'Út.')); t.let(me); if (o) t.let(o); t.v.look = {x: f.x, y: f.y + 30}; yield* t.wait(0.3);
  }

  // He has read the sign. He has a meeting at eight.
  function* CAVAT(t, h) {
    const d = t.d, f = who(t, 'cavat'), p = h.pt('xe', 13, 0.7); t.goal(''); f.act = 'dung'; yield* t.walk(f, p.x, p.y, 96); f.a = Math.PI / 2; t.v.look = {x: p.x, y: p.y + 30}; yield* t.wait(0.4);
    yield* t.say('cavat', 'Hết mười phút rồi. Tôi xuống đây.'); h.set('cham'); d.e.emit('phanhxe', p, -1); yield* t.wait(0.9);
    yield* talk(t, [['hanh', 'Anh không đọc cái bảng hả?'], ['cavat', 'Đọc rồi. Mà xe chạy chậm lại rồi kìa, tôi xuống đi bộ là gọi được xe khác.']]);
    if (h.has('n1men')) yield* talk(t, [['toi', 'Chị đắp mền kia đi xe này ba đêm rồi. Chị ấy dặn xe đang chạy thì đừng bước ra.'], ['cavat', 'Ba đêm mà chưa về tới nhà, vậy thì nghe chị đó làm gì?']]);
    else if (h.has('d_giaytai')) yield* talk(t, [['toi', 'Trên ghế lái có tờ giấy dặn đừng bước ra mà chú.'], ['cavat', 'Giấy không ký tên thì ai mà tin được.']]);
    else yield* talk(t, [['toi', 'Khoan đã chú. Mình chưa biết ngoài đó có gì mà.'], ['cavat', 'Có đường, có cột điện. Vậy là đủ rồi.']]);
    d.e.emit('keotu', p, -1); yield* t.wait(0.5); h.set('cuamo'); d.e.emit('mocua', p, -1); feel(t, 'giat', 1.2); yield* t.wait(0.8);
    const k = yield* t.ask('toi', 'Ông ấy kéo cần mở cửa rồi. Làm gì bây giờ?', ['Níu áo ông ấy lại', 'Kêu ông ấy nghĩ lại đi', 'Để ông ấy tự quyết định'], 7);
    if (k === 0) yield* NIU(t, h, f);
    else if (k === 1) { const q = t.beside(t.me, f, 46, 8); yield* t.run(t.me, q.x, q.y); t.let(t.me); }
    if (k === 1) yield* talk(t, [['toi', 'Chú chờ tới trạm rồi hẵng xuống, có được không?'], ['cavat', 'Tám giờ là tám giờ. Không ai chờ tôi hết.']]);
    if (k === 2) yield* t.say('cavat', 'Vậy đi. Ai sợ thì cứ ngồi lại.');
    f.to = {x: p.x, y: p.y - 40}; yield* t.wait(0.5); t.gone(f, true); yield* t.wait(0.9); h.clear('cuamo'); d.e.emit('dongcua', p, -1); t.v.look = null; yield* t.wait(0.8); for (let k = 0; k < 3; k++) { d.e.emit('buocxa', p, -1); yield* t.wait(0.4); }
    yield* t.say('cavatn', 'Thấy chưa? Có chết chóc gì đâu. Đường đi đàng hoàng.'); yield* t.wait(1.4); d.e.emit('goixa', p, -1); yield* t.wait(1.5); yield* t.say('ke', 'Ngoài sương có tiếng một người phụ nữ đang gọi ai đó.'); yield* t.wait(0.8);
    yield* t.say('cavatn', 'Em hả? Anh đang họp mà.'); h.set('dentat'); d.e.emit('dentat', t.me, -1); yield* t.wait(1.5); h.clear('dentat', 'cham'); d.e.emit('xechay', t.me, -1); feel(t, 'im', 1.8); yield* t.wait(1.2);
    yield* talk(t, [['hanh', 'Anh gì ơi! Anh còn ở đó không?']]); yield* t.wait(1.6); yield* talk(t, [['khoa', 'Im luôn rồi.'], ['toi', 'Trong sương có ai đâu. Vậy ông ấy vừa trả lời ai?'], ['tu', 'Chắc ổng gặp người quen. Có người quen thì gần đây phải có nhà chứ.']]);
    t.find('traloi'); h.set('dirot'); t.also(WAIT(t, h, 13, 'toicot'));
  }
  // The bus has never turned round, and there he is in front of it.
  function* COT(t, h) {
    const d = t.d, p = h.pt('xe', 14.6, 1.8); t.goal(''); yield* t.say('khoa', 'Phía trước có cái gì treo trên cột điện kìa.'); t.v.look = {x: p.x, y: p.y}; yield* t.wait(1.2); t.emote('hoi', [t.me], 1); yield* t.wait(0.7);
    yield* t.look('cotdien', 'toi', 'Trên cột điện có người. Người đó đeo cà vạt.', 'Mấy cột phía sau cũng có người nữa. Cột nào cũng có.'); d.e.emit('batgap', t.me, -1); yield* t.scare('kinh'); yield* t.look('matkinh', 'toi', 'Là ông lúc nãy. Mắt ông ấy vẫn còn mở.'); feel(t, 'giat', 1.5); t.emote('giat', undefined, 1.2); d.e.emit('ngado', t.me, -1); yield* t.wait(1); t.v.look = null;
    // He is beside her at once, with a hand over her eyes.
    const A = hero(t, 'anh'), U = hero(t, 'ut'), by = t.beside(A, U, 18, 3); yield* t.say('hanh', 'Không phải đâu! Anh ấy mới nói chuyện với tụi mình đây mà!'); t.pin(U, 12); t.closeUp({x: U.x, y: U.y + 10}, 1.5); yield* t.run(A, by.x, by.y, 300); t.grip(A, 'cao', U); yield* t.wait(0.3);
    yield* t.say('anh', 'Út, quay mặt lại đây. Đừng nhìn ra đó nữa.'); yield* t.wait(1.1); t.let(A); t.let(U); t.backOff(); yield* talk(t, [['thanh', 'Xe mình chạy thẳng từ nãy tới giờ. Sao ổng lại ở phía trước được?'], ['banam', 'Bà nói rồi mà không ai nghe. Ban đêm có ai kêu thì đừng có thưa.']]);
    if (h.got('kepcavat')) yield* t.say('toi', 'Cái kẹp cà vạt của ông ấy vẫn còn trong tay mình.');
    for (const f of all(t)) if (!['men', 'thanh'].includes(f.kind)) f.act = 'so'; feel(t, 'run', 6); yield* talk(t, [['hka', 'Tôi không muốn chết trên cái xe này! Có ai cứu tôi không?'], ['thanh', 'Phải có người nghe thấy mình chứ. Mở hết cửa sổ ra, la lên!']]);
    // The one time she raises her voice. What stands outside may lean against the glass: it cannot come in by itself.
    const m = who(t, 'men'), f = who(t, 'thanh'), q = h.pt('xe', 6.4, 0.95), o = {x: f.x, y: f.y}; f.to = {x: q.x, y: q.y}; f.pace = 150; yield* t.wait(0.7); t.emote('giat', m, 1.2); yield* t.say('men', 'Đừng mở! Ngồi yên trong xe thì không sao hết. Mở ra là chết cả xe đó!'); yield* t.until(() => !f.to, 4); f.a = -Math.PI / 2; f.look = 'sau';
    h.set('dentat'); d.e.emit('dentat', t.me, -1); yield* t.wait(0.7); h.clear('dentat'); h.set('aplen'); t.v.look = {x: q.x, y: q.y + 30}; d.e.emit('gio', q, -1); feel(t, 'giat', 1.4); yield* t.wait(1.1); d.e.emit('goi', q, -1); yield* t.say('vong', 'Ba ơi, ba còn giận con hả?');
    f.look = undefined; f.a = Math.PI / 2; t.emote('run', f, 4); yield* t.wait(0.5); yield* talk(t, [['thanh', 'Đó là giọng con gái tôi. Nhưng nó đang ở nhà mà, sao lại ở ngoài đó được?'], ['men', 'Không phải con chú đâu. Đừng trả lời, nó không tự vào được đâu.']]);
    yield* t.wait(1); h.clear('aplen'); d.e.emit('xechay', t.me, -1); yield* t.wait(0.8); t.v.look = null; for (const k of all(t)) if (k.act === 'so') k.act = 'ngoi'; f.to = o; f.pace = 90;
    yield* talk(t, [['toi', 'Nó đi rồi. Chú ơi, sao thứ đó biết chú đang giận con gái?'], ['thanh', 'Tối nay con tôi về, đứng ngoài cổng gọi đúng câu đó. Tôi còn giận nên không ra, ngồi một lát rồi ngủ quên.'], ['toi', 'Vậy là nó nói lại tiếng gọi mà chú không trả lời.'], ['ban', 'Chắc người khác trên xe cũng có chuyện giống vậy. Mình đi hỏi thử xem.']]);
    t.find('goinho'); h.set('hoigoi', 'n2thanh');
  }
  // Everybody has let somebody call in vain tonight. Him too.
  function* HIEU(t, h) {
    const A = hero(t, 'anh'), U = hero(t, 'ut'); yield* t.say('toi', 'Ai trên xe này cũng vừa có người thân gọi mà không trả lời, rồi ngủ quên ngay sau đó.'); t.emote('im', [A], 2.4); yield* t.wait(0.8); let told = false;
    if (lead(t) === 'anh') { yield* t.say('ut', 'Vậy lúc ở trên tàu, có ai gọi anh Hai không?'); told = (yield* t.ask('anh', 'Út đang nhìn mình. Trả lời sao bây giờ?', ['“Có người gọi bằng giọng của má.”', '“Không có ai hết.”'])) === 0; }
    else { yield* t.say('ut', 'Lúc ở trên tàu, em cũng thấy có người đứng ở toa cuối gọi hai đứa mình mà.'); told = (yield* t.ask('ut', 'Anh Hai đang nhìn đi chỗ khác. Làm gì bây giờ?', ['“Lúc đó ai gọi vậy anh Hai?”', 'Chờ anh Hai tự nói'])) === 0; }
    if (told) { t.bag.noi = 1; t.emote('giat', [U], 1.4); yield* talk(t, [...(lead(t) === 'ut' ? [['anh', 'Người đó gọi bằng giọng của má.']] : []), ['ut', 'Giọng của má thật hả anh? Em không nhớ giọng má ra sao nữa.'], ['anh', 'Anh thì nhớ. Vậy nên anh không dám trả lời.']]); }
    else yield* talk(t, lead(t) === 'anh' ? [['ut', 'Không có ai thì anh đâu có bị kéo lên xe này. Khi nào muốn nói thì anh nói cho em biết.']] : [['ke', 'Anh Hai không trả lời, cúi xuống cột lại dây giày. Mà dây giày có bị tuột đâu.']]);
    yield* talk(t, [['men', 'Mấy người hiểu ra rồi đó. Tiếng gọi không ai trả lời thì rơi xuống sương.', 'Xe này chở mình tới chỗ nó rơi. Muốn về nhà thì phải xuống đó, tìm lại cho được.'], ['toi', 'Vậy sao chị không xuống?'], ['men', 'Đêm đầu tôi thấy chín người xuống. Sáng ra có bốn người quay lên.']]); feel(t, 'im', 1.6);
    h.set('hieu'); t.also(WAIT(t, h, 7, 'toitram'));
  }
  // The sign has another side. Everybody wanted to get out, and now nobody does.
  function* TRAM(t, h) {
    const d = t.d, p = h.pt('xe', 13, 1); d.e.emit('phanhxe', t.me, -1); yield* t.wait(0.4); h.set('dung'); feel(t, 'giat', 1); yield* t.wait(1.3); t.v.look = {x: p.x, y: p.y - 40}; d.e.emit('giay', p, -1); yield* t.wait(0.8);
    yield* talk(t, [['khoa', 'Xe dừng rồi.'], ['toi', 'Cái bảng tự lật lại kìa. Mặt này ghi: “TỚI TRẠM. XUỐNG ĐƯỢC.”'], ['ke', 'Ngoài cửa là một bệnh viện cũ. Bên trong vẫn còn sáng đèn.'], ['ut', 'Bệnh viện thì có giường. Chắc giường số 09 ở trong này đó anh Hai.'], ['anh', 'Ừ. Xuống rồi mình đi tìm đứa nhỏ đó.']]); t.v.look = null; for (let k = 0; k < 3; k++) { d.e.emit(k % 2 ? 'goiten' : 'goixa', p, -1); yield* t.wait(0.8); }
    yield* talk(t, [['hanh', 'Giọng mẹ tôi! Mẹ đang gọi tôi ở trong đó!'], ['tu', 'Có cả chị khách của tui nữa. Chị đang hỏi gói hàng kìa.'], ['thanh', 'Lúc nãy ai cũng đòi xuống. Giờ được xuống rồi kìa, đi đi.'], ['hka', 'Cho vàng tôi cũng không xuống! Tôi ngồi chờ xe chạy về bến.']]); feel(t, 'im', 2); yield* t.wait(0.8);
    const k = yield* t.ask('toi', 'Ai cũng nhìn cái bảng, không ai dám đứng dậy. Nói gì bây giờ?', ['“Bảng lúc nãy ghi đúng. Vậy bảng này chắc cũng đúng.”', '“Người nhà của mình đang gọi ở trong đó.”', '“Ngồi lại thì đêm mai cũng quay về đây thôi.”']);
    yield* talk(t, [[['hanh', 'Ừ, nó ghi chết là có người chết thật. Vậy nó ghi xuống được thì chị tin.']], [['khoa', 'Ngồi đây thì không trả lời được ai hết. Mình đi chung với hai bạn.']], [['banam', 'Bà già rồi, ngồi thêm ba đêm nữa chắc không nổi. Cho bà đi với.']]][k]);
    yield* talk(t, [['tu', 'Tui cũng đi. Hàng chưa giao thì ngồi đây sao yên.'], ['thanh', 'Để tôi đi cùng cho mấy người yên tâm.'], ['hkd', 'Bốn người tụi tôi ở lại, thêm chị đắp mền là năm. Vậy là bảy người xuống.']]);
    // Nobody can be counted who has no name.
    meet(t, 'hanh'); yield* t.say('hanh', 'Xuống đó thì phải biết tên nhau mới đếm cho đủ người được. Chị tên Thảo.'); meet(t, 'tu'); meet(t, 'khoa'); yield* talk(t, [['tu', 'Tui tên Tú. Còn bạn đeo tai nghe tên gì vậy?'], ['khoa', 'Mình tên Khoa.']]);
    { const A = one(t, 'anh'), U = one(t, 'ut'), two = pair(t); yield* t.say(lead(t), lead(t) === 'anh' ? two ? `Tôi tên ${Tale.called(A)}, còn em gái tôi tên ${Tale.called(U)}.` : `Tôi tên ${Tale.called(A)}. Còn đây là Út, em gái tôi.` : two ? `Em tên ${Tale.called(U)}, còn anh Hai của em tên ${Tale.called(A)}.` : `Em tên ${Tale.called(U)}. Còn đây là anh Hai của em.`); }
    meet(t, 'banam'); meet(t, 'thanh'); yield* talk(t, [['banam', 'Kêu bà là Bà Năm được rồi con.'], ['thanh', 'Tôi tên Thành. Xuống bảy người thì lúc về cũng phải đủ bảy.']]); h.set('biet', 'cuamo'); d.e.emit('mocua', p, -1);
    for (const k of ['thanh', 'tu', 'hanh', 'khoa', 'banam']) { const f = who(t, k); if (!f) continue; f.act = 'dung'; f.look = undefined; if (f.y > h.pt('xe', 0, 4).y) f.y = h.pt('xe', 0, 3.6).y; else if (k === 'khoa') f.y = h.pt('xe', 0, 1.5).y; f.to = {x: p.x, y: p.y - 20}; f.pace = 130; t.also((function* () { yield* t.until(() => !f.to, 6); t.gone(f, true); })()); yield* t.wait(0.35); }
    yield* t.wait(1.2); h.set('xuong');
  }
  function* XUONG(t, h, by) { t.d.e.emit('buocxa', by, -1); yield* t.say('men', 'Xuống tới nơi thì đọc bảng trước. Trạm nào cũng có quy tắc riêng, làm đúng hết thì không sao.', 'Hai anh em cẩn thận. Có ai kêu thì nhớ đừng trả lời.'); yield* t.lids(1, 0.9); h.set('het'); yield* t.wait(0.4); yield* t.turn(1); }

  // ==== What comes out of the fog ========================================================================
  Object.assign(MOBS, {vong: {name: 'Vong Âm', hp: 38, r: 15, speed: 104, touch: 5, gold: 1, cost: 1, mass: 0.8, fly: true}});
  if (!Dungeon.KINDS.includes('vong')) Dungeon.KINDS.push('vong');
  Object.assign(Mob.prototype, {
    // It drifts near, fills itself up like somebody about to shout, and shouts: a cone of sound that pushes back. Between two shouts it is only fog.
    *vong() {
      const p = this.p, d = this.d;
      for (let n = 0; ; n++) {
        yield* this.approach(110, {max: roll(1.4, 2.4)}); if (this.far() > 200 || !(yield* this.token())) { yield* this.kite(90, 170, roll(0.4, 0.8)); continue; }
        const a = this.toward(); this.mark({k: 'cone', x: p.x, y: p.y, a, r: 150, w: 0.5, d: 0.62}); yield* this.pose(ACT.wind, 0.62, () => this.face(a)); d.cone(this, p.x, p.y, a, 150, 0.5, 9, 60); d.e.emit('goi', p, this.slot); yield* this.pose(ACT.strike, 0.28); this.free(); yield* this.pose(ACT.stun, 0.55); yield* this.kite(120, 200, roll(0.4, 0.9));
      }
    }
  });

  // ==== The ground, and part 1 ==========================================================================
  Places.MAKE.xesuong = () => Explore.board('xesuong', 'xesuong'); Land.LANDS.xesuong = {name: 'Chuyến Xe Không Điểm Đến', theme: 'xesuong', trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true};
  S.mo1 = function* (t, d) {
    begin(t); const h = new Explore.House(t, d, 'xesuong'); d.s.dg.flags = 3; strangers(t, h.has('biet') ? ['hanh', 'tu', 'khoa', 'banam', 'thanh'] : []);
    // Whoever comes back finds the bus as they left it; what was in the middle of happening happens again.
    if (h.has('day')) {
      h.clear('cuamo', 'dentat', 'cham', 'aplen'); if (h.has('xuong')) h.set('cuamo', 'dung'); else if (!h.has('e_tram')) h.clear('dung', 'biet');
      people(t, h); h.gather('xe', 8, 2.4); yield* t.wait(0.6); yield* t.lids(0, 0.9); yield* t.say('ke', 'Chiếc xe vẫn đang chạy. Bên ngoài toàn là sương.');
      for (const [on, off, secs, flag] of [['day', 'du1', 90, 'du1'], ['dirot', 'toicot', 8, 'toicot'], ['hieu', 'toitram', 5, 'toitram']]) if (h.has(on) && !h.has(off)) t.also(WAIT(t, h, secs, flag));
    }
    else { h.gather('khoang', 3, 2.3); if (h.has('tau')) { h.clear('goi', 'ngu', 'timanh', 'bong', 'xongbong', 'e_bong'); yield* t.wait(0.6); yield* t.lids(0, 0.9); } else yield* TAU(t, h); t.also(LOOK(t, h)); }
    yield* h.run();
  };
  // From one part to the next: what was read and wondered goes along, and what is kept as a memory. What happened in the last house stays there
  // (or the next one would be over before it began: 'het'). mark: this part has been begun, so whoever comes back to it keeps everything.
  const KEPT = ['kepcavat', 'phieugui'];
  const carry = (t, mark) => { const had = String(t.bag.x || '').split(',').filter(Boolean); if (!had.includes(mark)) t.bag.x = [...had.filter(w => /^[adq]_/.test(w) || w.startsWith('i_') && KEPT.includes(w.slice(2))), mark].join(); };
  globalThis.Opening = {lead, hero, talk, begin, person, pick, roll, gap, carry, pair, one, WAIT, NAME};
})();
