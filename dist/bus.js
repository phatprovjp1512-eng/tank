// Hội Thợ Săn: "Chuyến Xe Không Điểm Đến", the opening of the game, part 1: a night train, somebody who calls, and a bus in the fog.
// A brother (red) and a sister (green) wake up among eleven strangers. What is true, who answered whom and which clue means what:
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
    cavat: {name: 'Ông Đeo Cà Vạt', pic: ['f', 'cavat'], color: '#ffb48a'}, cavatn: {name: 'Ông Đeo Cà Vạt, Ngoài Xe', pic: ['f', 'cavat'], shade: true, color: '#cfd6e4'}, hanh: {name: 'Chị Hạnh', pic: ['f', 'hanh'], color: '#ffd0dc'},
    banam: {name: 'Bà Năm Vé Số', pic: ['f', 'banam'], color: '#ffe0a0'}, khoa: {name: 'Khoa', pic: ['f', 'khoa'], color: '#a8d8ff'}, thanh: {name: 'Chú Thành Bảo Vệ', pic: ['f', 'thanh'], color: '#9fc4ff'}, tu: {name: 'Tú Giao Hàng', pic: ['f', 'tu'], color: '#ffc27a'},
    men: {name: 'Chị Đắp Mền', pic: ['f', 'men'], color: '#d8c8f0'}, bactai: {name: 'Bác Tài', pic: ['f', 'bactai'], color: '#c8e0c8'}, hka: {name: 'Hành Khách', pic: ['f', 'hka'], color: '#e8e0d0'}, hkb: {name: 'Hành Khách', pic: ['f', 'hkb'], color: '#e8e0d0'}, hkc: {name: 'Hành Khách', pic: ['f', 'hkc'], color: '#e8e0d0'}, hkd: {name: 'Hành Khách', pic: ['f', 'hkd'], color: '#e8e0d0'},
    vong: {name: 'Tiếng Trong Sương', pic: ['m', 'vong'], color: '#cfe4ea'}, cuoitoa: {name: 'Tiếng Gọi Cuối Toa', pic: ['f', 'hkc'], shade: true, color: '#cfd6e4'}
  });
  const NAME = {cavat: 'Ông Đeo Cà Vạt', hanh: 'Hạnh', banam: 'Bà Năm', khoa: 'Khoa', thanh: 'Chú Thành', tu: 'Tú', men: 'Chị Đắp Mền', bactai: 'Bác Tài', hka: 'Hành khách', hkb: 'Hành khách', hkc: 'Hành khách', hkd: 'Hành khách'};
  // Somebody of the story in a room. x, y: cells.
  const person = (t, h, room, kind, x, y, o = {}) => { const p = h.pt(room, x, y); return t.folk(kind, p.x, p.y, {kind, name: NAME[kind] || '', ...o}); };

  Saga.CLUES.mo = [
    {id: 'bangviet', name: 'Bác Tài chỉ viết, không nói', means: 'Hỏi gì bác cũng viết ra giấy. Chưa ai nghe bác nói tiếng nào.', where: 'Ghế lái'},
    {id: 'muc', name: 'Gói hàng của Tú', means: 'Địa chỉ ghi “Quán Trọ Miệng Hầm”. Tú tìm hoài mà không ra.', where: 'Hỏi Tú'},
    {id: 'traloi', name: 'Tiếng gọi ngoài sương', means: 'Ông Đeo Cà Vạt trả lời ai đó ngoài xe, rồi chết trên cột điện.', where: 'Trên xe'},
    {id: 'goinho', name: 'Tiếng gọi không ai trả lời', means: 'Ai trên xe cũng vừa có người thân gọi mà không trả lời, rồi ngủ quên ngay sau đó.', where: 'Hỏi người trên xe'}
  ];
  ITEMS.kepcavat = {name: 'Cái kẹp cà vạt', means: 'Đứt ra trong tay mình, lúc kéo ông ấy lại.'};
  Object.assign(DOCS, {
    giaytai: {k: 'tay', name: 'Giấy của Bác Tài', t: 'Xe đang chạy', l: ['Đừng mở cửa.', 'Đừng trả lời ai ở ngoài.', '', 'Tới trạm thì tôi dừng.'], note: ['Bác tài không nói tiếng nào. Bác viết ra giấy rồi đưa cho mình.', '“Đừng trả lời ai ở ngoài.” Ngoài kia chỉ có sương, có ai đâu mà trả lời?'], find: 'bangviet'},
    giaytai2: {k: 'tay', name: 'Tờ giấy thứ hai của Bác Tài', t: 'Tới trạm rồi', l: ['Sáu giờ sáng cửa mới mở.', 'Tôi chờ ở đây.', '', 'Nhớ đếm cho đủ người.', 'Đếm cho đủ.'], note: ['Câu “đếm cho đủ” viết tới hai lần. Lần sau bác đè bút mạnh quá, rách cả giấy.', 'Hình như có lần xe này về mà thiếu người.']}
  });

  // ==== What people say =================================================================================
  // a: before anybody has got off. a2: once more. b: after the windows, when one knows what to ask.
  const TALK = {
    hanh: {a: [['hanh', 'Tối nay chị ngồi trên gác làm sổ sách. Chị gục xuống bàn có năm phút, mở mắt ra đã ngồi ở đây.'], ['toi', 'Chị có thấy ai đưa mình lên xe không?'], ['hanh', 'Không thấy ai hết. Tay chị còn dính mực con dấu đây.']],
      a2: [['hanh', 'Mẹ chị mà lên gác không thấy chị thì mẹ lo lắm. Chị phải về cho sớm.']], b2: [['hanh', 'Mẹ chị ăn cơm sớm lắm. Tối nay chắc mẹ dọn sẵn chén của chị rồi ngồi chờ.']]},
    banam: {a: [['banam', 'Bà bán vé số ở bến xe. Ngồi dựa cột nghỉ chân, ngủ quên lúc nào không hay.', 'Ở quê bà hay dặn: ban đêm nghe ai kêu tên mình thì đừng có thưa.'], ['toi', 'Sao lại không được thưa vậy bà?'], ['banam', 'Thưa một tiếng là nó biết mình ở đâu. Hồi nhỏ má bà nói vậy.']],
      a2: [['banam', 'Hai anh em đói không? Bà còn nửa ổ bánh mì, ăn đỡ đi con.']], b: [['toi', 'Bà ơi, tối nay có ai gọi bà không?'], ['banam', 'Có, thằng cháu nội ra bến xe đón bà. Nó kêu “Nội ơi, về thôi”, mà bà buồn ngủ quá nên không thưa.']], b2: [['banam', 'Nó mới có mười tuổi. Đêm nào nó cũng chờ bà về rồi mới chịu đi ngủ.']]},
    khoa: {a: [['khoa', 'Mình tên Khoa. Mình đang đi xe về quê để giỗ má.'], ['ut', 'Tụi em cũng đang về giỗ ba má. Quê anh Khoa ở đâu?'], ['khoa', 'Ở gần Cầu Số 9. Má mình mất hồi mình bảy tuổi, năm có trận lụt lớn.'], ['ut', 'Xe của ba má em người ta cũng tìm thấy ở Cầu Số 9.']],
      a2: [['toi', 'Sao bạn đeo tai nghe hoài vậy? Dây có cắm vào đâu đâu.'], ['khoa', 'Mình sợ nghe tiếng người gọi ban đêm. Đeo vậy thì đỡ nghe.']],
      b: [['toi', 'Khoa ơi, tối nay có ai gọi bạn không?'], ['khoa', 'Có dì mình. Mình ra tới cổng rồi thì dì gọi theo, mình nghe mà không quay lại.', 'Hồi nhỏ có một đêm mình đứng gọi má hoài mà má không trả lời. Từ đó mình sợ nghe tiếng gọi.']], b2: [['khoa', 'Đêm đó mình gọi tới khan cổ. Mình chỉ muốn má về thôi.']]},
    tu: {a: [['tu', 'Tui đang chạy giao hàng, tấp vô lề nghỉ một chút. Mở mắt ra thì mất xe máy, còn mỗi gói hàng này.'], ['toi', 'Gói gì vậy anh?'], ['tu', 'Khách chỉ dặn đừng làm đổ. Địa chỉ ghi “Quán Trọ Miệng Hầm”, tui chạy ba vòng mà không thấy quán nào tên đó.']], find: 'muc',
      a2: [['tu', 'Giao trễ là khách cho một sao. Kiểu này chắc trễ tới sáng.']], b: [['toi', 'Anh Tú, tối nay có ai gọi anh không?'], ['tu', 'Có một chị đứng bên đường kêu: “Em ơi, gói hàng của chị đâu rồi?” Tui tưởng chị kêu người khác nên chạy luôn.']], b2: [['tu', 'Nghĩ lại thì chắc chị đó là người đặt gói hàng này. Tui thấy có lỗi quá.']]},
    thanh: {a: [['thanh', 'Tôi làm bảo vệ hai mươi năm rồi. Gặp chuyện thì phải có một người chỉ huy, người đó là tôi.'], ['toi', 'Vậy theo chú thì giờ mình nên làm gì?'], ['thanh', 'Ngồi yên, chờ tôi nghĩ.']],
      a2: [['thanh', 'Tôi đang nghĩ. Hỏi hoài sao mà nghĩ được.']], b: [['toi', 'Chú Thành, tối nay có ai gọi chú không?'], ['thanh', 'Con gái tôi về, nó đứng ngoài cổng gọi. Hai cha con đang giận nhau nên tôi không ra.', 'Nó lấy chồng xa, lâu lâu mới về được một lần.']], b2: [['thanh', 'Vụ mở cửa sổ là lỗi của tôi. Tôi cứ tưởng la lên thì có người tới giúp.']]},
    men: {a: [['men', 'Đêm nào khách mới lên cũng la y như vậy. Cho tôi ngủ một chút đi.'], ['toi', 'Chị đi xe này rồi hả? Nó chạy đi đâu vậy chị?'], ['men', 'Tôi đi ba đêm rồi. Nó chạy tới trạm rồi chạy về bến, đêm sau lại chạy nữa.', 'Xe đang chạy thì đừng bước ra. Bác tài không hù ai đâu.']],
      a2: [['men', 'Tới trạm thì xe tự dừng. Ngồi xuống đi, đi qua đi lại chóng mặt quá.']], b: [['toi', 'Chị có nhớ ai gọi chị không?'], ['men', 'Tôi quên mất rồi. Ngồi trên xe này lâu thì quên dần.', 'Tôi chỉ nhớ có người đứng ngoài cửa kêu tên tôi, mà tôi không lên tiếng.']], b2: [['men', 'Cái mền này là của ai tôi cũng quên luôn. Chỉ nhớ là nó ấm.']]},
    cavat: {a: [['cavat', 'Tám giờ sáng tôi có cuộc họp. Trễ là mất hợp đồng.'], ['toi', 'Nhưng cái bảng ghi bước ra sẽ chết mà chú.'], ['cavat', 'Bảng viết tay thì ai viết mà không được. Hết mười phút là tôi xuống.']], a2: [['cavat', 'Còn mấy phút nữa thôi. Xe không dừng thì tôi tự mở cửa.']]},
    hka: {a: [['hka', 'Tôi bấm chuông xin xuống xe nãy giờ mà bác tài không dừng.']]}, hkb: {a: [['hkb', 'Tôi ngồi chờ khám bệnh rồi ngủ gục. Số của tôi là số 52.']]}, hkc: {a: [['hkc', 'Con tôi ở nhà có một mình. Tôi phải về trước khi nó dậy.']]}, hkd: {a: [['hkd', 'Tôi đếm rồi, trên xe có mười ba người khách. Bác tài thì không tính.']]}
  };
  // Four of these six make a picture of where one is; three of them, asked again, make the pattern.
  const MAIN = ['hanh', 'banam', 'khoa', 'tu', 'thanh', 'men'], count = (h, n) => MAIN.filter(k => h.has('n' + n + k)).length;
  const NOI = id => function* (t, h) {
    const Q = TALK[id], late = h.has('vongxong'), key = late && Q.b ? 'n2' + id : 'n1' + id;
    if (h.has(key) || late && !Q.b) { yield* talk(t, late ? Q.b2 || Q.a : Q.a2 || Q.a); return; }
    yield* talk(t, late ? Q.b : Q.a); if (Q.find && !late) t.find(Q.find); h.set(key);
    if (late ? count(h, 2) >= 3 : count(h, 1) >= 4 && h.has('n1cavat') || count(h, 1) >= 5) h.set(late ? 'du2' : 'du1');
  };

  // ==== The two rooms ===================================================================================
  for (const [w, h, l] of [[1, 1, 'ghetau ghexe']]) for (const k of l.split(' ')) KINDS[k] = {w, h};
  KINDS.khungkinh = KINDS.anhquay = {wall: true};
  const seat = (kind, x, y, o = {}) => [[kind, x, y, o], [kind + 'truoc', x + 0.5, y + 1, {}]], free = (kind, x, y, o = {}) => [[kind + '2', x, y, o], [kind + 'truoc', x, y, {}]];
  // Whoever sits somewhere: [kind of person, seat, act]. The seat is where one stands to talk to them.
  const SEATS = {hkc: [1, 0], hkb: [3, 0], khoa: [5, 0], men: [1, 4], hka: [3, 4], banam: [5, 4], hanh: [7, 4], tu: [9, 4], hkd: [11, 4]}, STAND = {thanh: [11.2, 2.3], cavat: [11.9, 3.2]};
  const speak = {hanh: 'Nói chuyện với chị Hạnh', banam: 'Nói chuyện với Bà Năm', khoa: 'Nói chuyện với Khoa', tu: 'Nói chuyện với Tú', thanh: 'Nói chuyện với chú Thành', men: 'Gọi chị đắp mền', cavat: 'Nói chuyện với ông đeo cà vạt', hka: 'Hỏi thăm', hkb: 'Hỏi thăm', hkc: 'Hỏi thăm', hkd: 'Hỏi thăm'};
  const sitting = Object.entries(SEATS).flatMap(([k, [x, y]]) => [...seat('ghexe', x, y), ['nguoi', x + 0.5, y + 1, {id: 'n' + k, ai: k, at: [x + 0.5, y ? 3.72 : 1.32], act: speak[k], run: NOI(k), if: '!cuaso !dung'}]]);
  const shut = n => ({id: 'cs' + n, if: 'mo' + n, act: 'Đóng cửa sổ', secs: 1.1, run: function* (t, h, by) { h.clear('mo' + n); h.clear('u_cs' + n); t.d.e.emit('dongcua', by, -1); }});

  Explore.house('xesuong', {
    name: 'Chuyến Xe Không Điểm Đến', start: 'toa', bed: {room: 'xe', x: 8, y: 2.4, *say(t) { yield* talk(t, [['anh', 'Dậy đi Út. Thứ đó mà quật trúng là mình ngã liền.'], ['ut', 'Em chưa sao. Cửa sổ vẫn còn mở kìa anh Hai!']]); }},
    rooms: {
      toa: {name: 'Toa Tàu Đêm', w: 14, h: 4, look: 'toatau', things: [
        ['canhtau', 0, 0, {}], ...[2, 6, 10].map(x => ['gia', x + 1, -1.5, {}]), ...[2, 6, 10].map(x => ['dentau', x, -0.72, {}]),
        ...[5.5, 7.5, 9.5, 11.5].flatMap(x => free('ghetau', x, 1)), ...[1, 3].flatMap(x => seat('ghetau', x, 0)), ...[0, 2, 4, 6, 8, 10, 12].flatMap(x => seat('ghetau', x, 3)),
        ['balo', 9.5, 0.78, {id: 'balo', if: '!nghegoi', at: [9.5, 1.5], act: 'Mở ba lô', d: {say: [['anh', 'Hai cây súng của quầy bắn bong bóng vẫn còn đây. Đạn cao su, chạm tường là nảy.'], ['ut', 'Cây của em ba sơn màu xanh. Hồi đó em đòi hoài ba mới chịu sơn.']], again: 'Hai cây súng với bộ đồ mặc sáng mai. Đủ hết rồi.'}}],
        ['hoa', 11.6, 0.74, {id: 'hoa', if: '!nghegoi', at: [11.6, 1.5], act: 'Xem bó hoa', d: {say: [['ut', 'Hoa cúc vẫn còn tươi. Mua hồi chiều ở chợ ga, bó này mười hai bông.'], ['anh', 'Má thích hoa cúc trắng. Ngày xưa ở quầy lúc nào cũng có một bình.']], again: 'Hoa cúc trắng, mười hai bông.'}}],
        ['khungkinh', 7, 0, {id: 'kinhtau', at: [6.5, 1.2], act: 'Nhìn ra cửa sổ', pop: 'Ngoài kia tối thui. Trong kính chỉ thấy bóng hai anh em mình với mấy hàng ghế trống.'}],
        ['anhquay', 8.45, 0, {id: 'anhquay', if: '!nghegoi', at: [8.45, 1.2], act: 'Xem tấm ảnh', run: function* (t) { yield* t.look('quaybong', 'ut', 'Ảnh cả nhà mình ở quầy bắn bong bóng. Lúc đó em mới ba tuổi.', 'Em chỉ nhớ mỗi cái quầy này. Mặt ba má thì em phải nhìn ảnh mới nhớ ra.'); yield* t.say('anh', 'Vậy nên đi đâu anh cũng đem tấm ảnh theo.'); }}]
      ]},
      xe: {name: 'Chuyến Xe', w: 16, h: 5, look: 'xesuong', things: [
        ['canhxe', 0, 0, {}], ['kinhtruoc', 16, 2.6, {}], ...[2, 6, 10].map(x => ['tayvin', x, -1.5, {}]), ...[2.55, 6.55, 10.6].map(x => ['cotvin', x, 1.12, {}]), ['goihang', 8.85, 4.6, {}], ['giovai', 4.75, 4.7, {}], ...[3.4, 7.4, 11].map(x => ['denxe', x, -1.62, {}]), ...sitting, ...free('ghexe', 7.6, 1), ...free('ghexe', 9.7, 1),
        ...free('ghexe', 14.4, 3), ['voilai', 15.2, 3, {id: 'bactai', at: [13.6, 3], ai: 'bactai', if: '!cuaso', act: 'Hỏi bác tài', run: function* (t, h) { if (!h.has('d_giaytai')) { yield* t.say('toi', 'Bác tài ơi, xe này đi đâu vậy bác?'); yield* h.read('giaytai'); } else t.pop(t.me, h.has('dung') ? 'Bác tài chỉ tay vào trạm, rồi giơ sáu ngón.' : 'Bác tài chỉ lên cái bảng trên cửa rồi lái tiếp.'); }}],
        ...Object.entries(STAND).map(([k, [x, y]]) => ['nguoi', x, y, {id: 'n' + k, ai: k, act: speak[k], run: NOI(k), if: k === 'cavat' ? '!dirot' : '!cuaso !dung'}]),
        ['cuaxe', 13, 0, {id: 'cua', at: [13, 0.5], d: {act: 'Xem cửa xe', if: '!cuaso !xuong', pop: 'Cửa có cần kéo tay, ai cũng mở được. Vậy là không ai nhốt mình trên xe này hết.'}, n: false}],
        ['cuaxe', 13, 0, {id: 'xuongxe', at: [13, 0.5], if: 'xuong', act: 'Bước xuống xe', run: XUONG}],
        ['bangxe', 13, -1.35, {id: 'bang', at: [11.9, 0.5], act: 'Đọc cái bảng', if: '!cuaso', run: function* (t, h) { if (h.has('dung')) { yield* t.say('toi', 'Bảng ghi: “TỚI TRẠM. XUỐNG ĐƯỢC.”'); return; } yield* talk(t, [['toi', 'Bảng viết tay bằng sơn: “BƯỚC RA SẼ CHẾT”. Sơn tróc hết rồi, chắc treo ở đây lâu lắm.'], ['ban', 'Cái bảng có hai mặt. Mặt kia cũng có chữ, mà nó úp vào cửa nên không đọc được.']]); }}],
        ...[3, 5, 9].map((x, k) => ['khungkinh', x, 0, {id: 'kinh' + k, if: '!cuaso', act: 'Nhìn ra ngoài', pop: ['Sương dày quá, không thấy đường sá gì hết.', 'Lâu lâu có một cây cột điện chạy ngang. Dây điện trên đó đứt hết rồi.', 'Kính lạnh ngắt. Bên ngoài có vệt nước chảy xuống, giống như ngón tay vuốt.'][k]}]),
        ...[3, 5, 9, 11].map((x, k) => ['khungkinh', x, 0, shut(k + 1)])
      ]}
    },
    doors: [], plan: {xe: [0, 0, 16, 5]},
    path: ['balo', 'hoa', 'anhquay', 'kinhtau:nghegoi', 'nhanh', 'nbanam', 'bang', 'nkhoa', 'ntu', 'ncavat:du1', 'bactai', 'cs1:x1', 'cs2:x2', 'cs3:x3', 'cs4:x4', 'nbanam:n2banam', 'nkhoa:n2khoa', 'nthanh:n2thanh', 'xuongxe:het'],
    goal: h => h.room() === 'toa' ? h.has('tau') && !h.has('nghegoi') ? ['Xem lại đồ trước khi ngủ', 'Sáng sớm tới nơi là hai anh em ra mộ ba má luôn.'] : ['', '']
      : h.has('xuong') ? ['Bước xuống trạm', 'Người nhà của mọi người đang gọi ở trong đó. Phải tìm lại tiếng gọi của mình thì mới về nhà được.'] : h.has('hieu') ? ['Chờ xe tới trạm', 'Chị đắp mền nói muốn về nhà thì phải tìm lại tiếng gọi của mình.']
      : h.has('vongxong') ? ['Hỏi xem tối nay ai gọi họ', 'Thứ trong sương nói đúng câu của mẹ chị Hạnh. Có thể nó cũng biết chuyện của những người khác.'] : h.has('cuaso') ? ['Đóng bốn cửa sổ lại', 'Sương tràn vào tới đâu thì thứ đó chui vào tới đó.']
      : h.has('dirot') ? ['Nghe xem ông đeo cà vạt đi tới đâu', 'Ông ấy nói chuyện với ai đó ngoài sương rồi im luôn.'] : h.has('day') ? ['Hỏi thăm người trên xe', 'Ai cũng tự nhiên tỉnh dậy ở đây. Hỏi rõ thì mới biết xe này là xe gì.'] : null,
    scenes: [
      {id: 'nghegoi', in: 'toa', if: 'tau xemdu', run: GOI}, {id: 'cavat', in: 'xe', if: 'day du1', run: CAVAT}, {id: 'cot', in: 'xe', if: 'dirot toicot', run: COT},
      {id: 'vx', in: 'xe', if: 'hetvong', run: VONGXONG}, {id: 'hieu', in: 'xe', if: 'du2', run: HIEU}, {id: 'tram', in: 'xe', if: 'hieu toitram', run: TRAM}
    ]
  });

  // ==== 1 · The train ===================================================================================
  function* TAU(t, h) {
    const d = t.d; sit(t, h, 'toa'); yield* t.wait(0.8); d.e.emit('tautoa', t.me, -1); yield* t.wait(1); yield* t.lids(0, 1.6);
    yield* talk(t, [['ut', 'Anh Hai ơi, còn mấy trạm nữa mới tới quê mình?'], ['anh', 'Còn bốn trạm. Khoảng năm giờ sáng là tới.'], ['ut', 'Năm nay là giỗ ba má lần thứ mấy rồi anh?'], ['anh', 'Lần thứ mười hai.'],
      ['ut', 'Vậy lúc đó em mới có bốn tuổi. Hồi đó anh Hai nấu cơm cho em ăn hoài, toàn cơm khét.'], ['anh', 'Khét mà em cũng ăn hết đó thôi. Coi lại đồ đạc đi rồi ngủ, mai phải dậy sớm.']]);
    rise(t, h); h.set('tau');
  }
  // Each in their own seat: the brother nearer to the aisle side the bus is driving to.
  const SIT = {toa: {ut: [5.5, 1], anh: [7.5, 1]}, xe: {ut: [7.6, 1], anh: [9.7, 1]}};
  function sit(t, h, room) {
    rise(t, h); for (const who of ['ut', 'anh']) { const kind = who === 'anh' ? 'red' : 'green', p = t.d.heroes.find(o => o.tankId === kind); if (!p) continue; const q = h.pt(room, ...SIT[room][who]); h.put(p, q.x, q.y + 12); p.aimAngle = 0; p.away = true; const f = t.folk(kind, q.x, q.y - 14, {sheet: 'h', kind, act: 'ngoi', a: 0, name: ''}); (h.sat ||= {})[who] = f; }
  }
  function rise(t, h) { for (const k in h.sat || {}) t.gone(h.sat[k]); h.sat = null; for (const p of t.d.heroes) p.away = false; }
  // Whoever feels something: the one in the seat, as long as they sit.
  const body = (t, who) => t.house.sat?.[who] || hero(t, who);
  // Somebody stands at the end of the carriage, in the glass only, and calls them both by name. He looks round and there is nobody; he
  // tells her nobody has called. She was four when she last heard that voice, and does not know it any more.
  function* GOI(t, h) {
    const d = t.d; yield* t.lids(1, 0.4); sit(t, h, 'toa'); const A = body(t, 'anh'), U = body(t, 'ut'), far = h.pt('toa', 13.4, 2); h.set('nghegoi'); t.goal(''); yield* t.wait(0.4); yield* t.lids(0, 0.6);
    yield* t.say('ut', 'Em ngủ trước đây. Gần tới thì anh gọi em dậy.'); yield* t.wait(1.8); d.e.emit('goixa', far, -1); yield* t.wait(1.2); yield* t.say('cuoitoa', 'Hai ơi. Út ơi.');
    if (lead(t) === 'anh') {
      t.emote('giat', [A], 1.4); yield* t.look('bongkinh', 'anh', 'Trong kính có bóng một người phụ nữ đứng cuối toa, đang giơ tay gọi hai anh em mình.', 'Giọng đó giống hệt giọng của má. Mà má mất mười hai năm rồi.');
      const k = yield* t.ask('anh', 'Người trong kính vẫn đang gọi. Làm gì bây giờ?', ['Quay lại nhìn cuối toa', 'Nhắm mắt lại, không trả lời'], 9); t.bag.nghe = k ? 2 : 1;
      yield* t.say('anh', k ? 'Không phải đâu. Chắc mình mệt quá nên nghe nhầm thôi.' : 'Cuối toa không có ai hết. Nhìn lại vào kính thì bóng người đó cũng mất rồi.');
      yield* talk(t, [['ut', 'Hình như có ai gọi em, phải không anh Hai?'], ['anh', 'Không có ai hết. Em ngủ đi.']]);
    } else {
      t.emote('hoi', [U], 1.4); yield* t.say('ut', 'Mình đang lơ mơ ngủ thì nghe có người gọi tên mình. Giọng này mình không nhớ là của ai.');
      yield* t.look('bongkinh', 'ut', 'Mình mở hé mắt ra. Anh Hai đang nhìn vào kính cửa sổ.', 'Trong kính có bóng một người đứng cuối toa.');
      const k = yield* t.ask('ut', 'Anh Hai nhìn vào kính mà không nói gì. Làm gì bây giờ?', ['Hỏi xem ai gọi', 'Giả vờ ngủ tiếp'], 9); t.bag.nghe = 2; t.emote('run', [A], 3);
      yield* talk(t, k ? [['ut', 'Anh Hai kéo áo khoác đắp cho mình rồi quay mặt đi. Hình như tay anh Hai đang run.']] : [['ut', 'Có ai gọi em phải không anh Hai?'], ['anh', 'Không có ai hết. Em ngủ đi.'], ['ut', 'Vậy sao tay anh run?'], ['anh', 'Trên tàu lạnh quá thôi.']]);
    }
    yield* t.wait(1.2); yield* t.say('anh', 'Còn lâu mới tới nơi. Mình cũng chợp mắt một chút vậy.'); yield* t.wait(0.8); yield* t.sleep(1); d.e.emit('goixa', t.me, -1); yield* t.wait(1.8); yield* DAY(t, h);
  }

  // ==== 2 · The bus =====================================================================================
  const all = t => t.v.folk.filter(f => !f.hide);
  // Everybody in the bus, as the story has left them.
  function people(t, h) {
    for (const f of [...t.v.folk]) t.gone(f);
    const stay = !h.has('xuong');
    for (const k in SEATS) if (stay || ['men', 'hka', 'hkb', 'hkc', 'hkd'].includes(k)) { const f = person(t, h, 'xe', k, SEATS[k][0] + 0.5, SEATS[k][1] + 1, {act: 'ngoi', look: 'ben'}); f.y -= 14; }
    if (stay) person(t, h, 'xe', 'thanh', ...STAND.thanh); if (!h.has('dirot')) person(t, h, 'xe', 'cavat', ...STAND.cavat, {a: Math.PI}); const w = person(t, h, 'xe', 'bactai', 14.4, 3, {act: 'ngoi', look: 'ben'}); w.y -= 14;
  }
  const who = (t, k) => t.v.folk.find(f => f.kind === k), feel = (t, k, secs = 1.6) => t.emote(k, all(t).filter(f => f.kind !== 'bactai' && f.kind !== 'men'), secs);
  function* DAY(t, h) {
    const d = t.d; people(t, h); sit(t, h, 'xe'); d.e.emit('xechay', t.me, -1); yield* t.wake(1); yield* t.wait(0.3); t.emote('hoi', [body(t, lead(t))], 1.6); yield* t.wait(0.6);
    yield* talk(t, lead(t) === 'anh' ? [['anh', 'Mình đang ở đâu vậy? Lúc nãy mình còn ngồi trên tàu mà.', 'Út, dậy đi em. Em có sao không?'], ['ut', 'Em không sao. Ủa, mình đổi qua đi xe hồi nào vậy anh Hai?'], ['anh', 'Anh không biết. Anh chỉ vừa chợp mắt có một chút thôi.']]
      : [['ut', 'Mình đang ở đâu vậy? Lúc nãy mình còn ngồi trên tàu mà.', 'Anh Hai, dậy đi! Mình đang ở trên xe nào vậy anh?'], ['anh', 'Anh không biết. Anh chỉ vừa chợp mắt có một chút thôi.', 'Em ngồi sát vào anh, đừng đi đâu hết.']]);
    yield* t.wait(0.5); feel(t, 'hoi', 2); yield* t.wait(0.7); d.e.emit('xechay', t.me, -1);
    yield* talk(t, [['tu', 'Sao tui ở đây? Tui đang chạy xe máy đi giao hàng mà. Xe của tui đâu rồi?'], ['hanh', 'Tôi thì đang ngồi trong phòng của mình. Sao ai cũng ở đây hết vậy?'], ['cavat', 'Bác tài! Xe này đi đâu đây? Dừng lại cho tôi xuống!']]);
    const w = who(t, 'bactai'), p = h.pt('xe', 13, 1); t.v.look = {x: w.x - 60, y: w.y - 30}; yield* t.wait(0.7); t.emote('im', w, 2); yield* t.wait(1); t.v.look = {x: p.x, y: p.y - 40}; yield* t.wait(0.7);
    yield* talk(t, [['ut', 'Bác tài không trả lời, chỉ đưa tay chỉ lên cái bảng trên cửa.', 'Bảng ghi là: “BƯỚC RA SẼ CHẾT”.'], ['hanh', 'Giỡn kiểu gì vậy? Để tôi gọi công an.']]); t.v.look = null; yield* t.wait(0.9);
    const hn = who(t, 'hanh'); t.emote('giat', hn, 1.6); yield* talk(t, [['hanh', 'Khoan, điện thoại của tôi đâu rồi? Lúc nãy tôi để ngay trong túi mà.'], ['khoa', 'Máy của mình cũng mất. Tai nghe thì vẫn còn, mà máy thì không thấy đâu.'], ['tu', 'Của tui cũng vậy. Có ai còn điện thoại không?']]);
    feel(t, 'giat', 1.4); yield* t.wait(1); yield* talk(t, [['anh', 'Của anh cũng không còn. Lúc ở trên tàu anh cất trong ba lô mà.'], ['hka', 'Mất hết rồi! Mở cửa ra, cho tôi xuống!']]);
    for (const f of all(t)) if (['hka', 'hkb', 'hkc', 'hkd'].includes(f.kind)) f.act = 'so'; feel(t, 'run', 3); yield* t.wait(0.8);
    const k = yield* t.ask('toi', 'Cả xe đang la hét đòi xuống. Nói gì với mọi người bây giờ?', ['“Khoan đã, xem xe này chạy đi đâu trước.”', '“Ai đó treo cái bảng này lên thì phải có lý do.”', '“Xe đang chạy, nhảy xuống là gãy chân đó.”']); t.bag.khuyen = k + 1;
    yield* talk(t, [[['banam', 'Nói phải đó. Ngoài kia trắng xoá, xuống rồi biết đường nào mà đi.']], [['tu', 'Ừ, treo ngay chỗ ai cũng thấy. Chắc là muốn dặn mình thật.']], [['thanh', 'Đúng rồi. Xe đang chạy, ngồi yên hết đi.']]][k]);
    yield* t.say('cavat', 'Tám giờ sáng tôi có cuộc họp. Tôi chờ thêm mười phút, xe không dừng thì tôi tự xuống.'); for (const f of all(t)) if (f.act === 'so') f.act = 'ngoi';
    rise(t, h); t.shush(); h.set('day', 'u_balo', 'u_hoa', 'u_anhquay');   /* the train is behind them: nothing there is waited for */ t.also(WAIT(t, h, 150, 'du1'));
  }
  // Something happens after a while, whatever anybody does. The clock stands still while people talk.
  function* WAIT(t, h, secs, flag) { for (let k = 0; k < secs && !h.has(flag); k += h.busy ? 0 : t.dt) yield; h.set(flag); }

  // He has read the sign. He has a meeting at eight.
  function* CAVAT(t, h) {
    const d = t.d, f = who(t, 'cavat'), p = h.pt('xe', 13, 0.7), w = who(t, 'bactai'); t.goal(''); f.act = 'dung'; yield* t.walk(f, p.x, p.y, 96); f.a = Math.PI / 2; t.v.look = {x: p.x, y: p.y + 30}; yield* t.wait(0.4);
    yield* talk(t, [['cavat', 'Hết mười phút rồi. Tôi xuống đây.'], ['hanh', 'Anh không đọc cái bảng hả?'], ['cavat', 'Đọc rồi. Đường nhựa ngay dưới chân, tôi đi bộ ra ngoài đó là gọi được xe.']]);
    if (h.has('n1men')) yield* talk(t, [['toi', 'Chị đắp mền đi xe này ba đêm rồi. Chị ấy dặn xe đang chạy thì đừng bước ra.'], ['cavat', 'Ba đêm mà chưa về tới nhà, vậy thì nghe chị đó làm gì?']]);
    else if (h.has('d_giaytai')) yield* talk(t, [['toi', 'Bác tài có viết giấy dặn đừng mở cửa mà chú.'], ['cavat', 'Hỏi thì không nói, chỉ biết viết. Người như vậy tôi không tin.']]);
    else yield* talk(t, [['toi', 'Khoan đã chú. Mình chưa biết ngoài đó có gì mà.'], ['cavat', 'Có đường, có cột điện. Vậy là đủ rồi.']]);
    t.emote('run', w, 2); d.e.emit('keotu', p, -1); yield* t.wait(0.5); h.set('cuamo'); d.e.emit('mocua', p, -1); feel(t, 'giat', 1.2); yield* t.wait(0.8);
    const k = yield* t.ask('toi', 'Ông ấy kéo cần mở cửa rồi. Làm gì bây giờ?', ['Níu áo ông ấy lại', 'Kêu ông ấy nghĩ lại đi', 'Để ông ấy tự quyết định'], 7);
    if (k === 0) { t.bag.giu = 1; t.emote('giat', f, 1); yield* t.say('cavat', 'Buông ra! Áo này tôi mặc đi họp đó.'); h.give('kepcavat', t.me, true); yield* t.say('toi', 'Ông ấy giật mạnh quá. Cái kẹp cà vạt đứt ra, nằm lại trong tay mình.'); }
    else if (k === 1) yield* talk(t, [['toi', 'Chú chờ tới trạm rồi hẵng xuống, có được không?'], ['cavat', 'Tám giờ là tám giờ. Không ai chờ tôi hết.']]);
    else yield* t.say('cavat', 'Vậy đi. Ai sợ thì cứ ngồi lại.');
    f.to = {x: p.x, y: p.y - 40}; yield* t.wait(0.5); t.gone(f, true); yield* t.wait(0.9); h.clear('cuamo'); d.e.emit('dongcua', p, -1); t.v.look = null; yield* t.wait(0.8); for (let k = 0; k < 3; k++) { d.e.emit('buocxa', p, -1); yield* t.wait(0.4); }
    yield* t.say('cavatn', 'Thấy chưa? Có chết chóc gì đâu. Đường đi đàng hoàng.'); yield* t.wait(1.4); d.e.emit('goixa', p, -1); yield* t.wait(1.5); yield* t.say('ut', 'Ngoài sương có tiếng phụ nữ gọi ai đó.'); yield* t.wait(0.8);
    yield* t.say('cavatn', 'Em hả? Anh đang họp mà.'); h.set('dentat'); d.e.emit('dentat', t.me, -1); yield* t.wait(1.5); h.clear('dentat'); feel(t, 'im', 1.8); yield* t.wait(1.2);
    yield* talk(t, [['hanh', 'Anh gì ơi! Anh còn ở đó không?']]); yield* t.wait(1.6); yield* talk(t, [['khoa', 'Im luôn rồi.'], ['toi', 'Trong sương có ai đâu. Vậy ông ấy vừa trả lời ai?'], ['tu', 'Chắc ổng gặp người quen. Có người quen thì gần đây phải có nhà chứ.']]);
    t.find('traloi'); h.set('dirot'); t.also(WAIT(t, h, 13, 'toicot'));
  }
  // The bus has never turned round, and there he is in front of it.
  function* COT(t, h) {
    const d = t.d, p = h.pt('xe', 14.6, 1.8); yield* t.say('khoa', 'Phía trước có cái gì treo trên cột điện kìa.'); t.v.look = {x: p.x, y: p.y}; yield* t.wait(1.2); t.emote('hoi', [t.me], 1); yield* t.wait(0.7); d.e.emit('batgap', t.me, -1);
    yield* t.look('cotdien', 'toi', 'Trên cột điện có người. Người đó đeo cà vạt.', 'Là ông lúc nãy. Tay ông ấy vẫn còn xách cái cặp.'); feel(t, 'giat', 1.5); t.emote('giat', undefined, 1.2); d.e.emit('ngado', t.me, -1); yield* t.wait(1); t.v.look = null;
    yield* talk(t, [['hanh', 'Không phải đâu! Anh ấy mới nói chuyện với tụi mình đây mà!'], ['anh', 'Út, quay mặt lại đây. Đừng nhìn ra đó nữa.'], ['thanh', 'Xe mình chạy thẳng từ nãy tới giờ. Sao ổng lại ở phía trước được?'], ['banam', 'Bà nói rồi mà không ai nghe. Ban đêm có ai kêu thì đừng có thưa.']]);
    if (h.got('kepcavat')) yield* t.say('toi', 'Cái kẹp cà vạt của ông ấy vẫn còn trong tay mình.');
    for (const f of all(t)) if (!['bactai', 'men', 'thanh'].includes(f.kind)) f.act = 'so'; feel(t, 'run', 6); yield* talk(t, [['hka', 'Tôi không muốn chết trên cái xe này! Có ai cứu tôi không?'], ['thanh', 'Phải có người nghe thấy mình chứ. Mở hết cửa sổ ra, la lên!'], ['toi', 'Đừng mở! Chú Thành, khoan đã!']]);
    const f = who(t, 'thanh'), q = h.pt('xe', 10.6, 0.8); f.to = {x: q.x, y: q.y}; yield* t.wait(0.5); for (const n of [4, 3, 2, 1]) { h.set('mo' + n); d.e.emit('keotu', t.me, -1); yield* t.wait(0.35); }
    yield* t.say('hkb', 'Có ai không? Cứu tụi tôi với!'); yield* t.wait(1.5); d.e.emit('gio', t.me, -1); yield* t.say('vong', 'Có ai không? Cứu tụi tôi với!'); t.emote('giat', undefined, 1.2); yield* t.wait(0.5);
    yield* talk(t, [['ut', 'Ngoài đó có tiếng ai lặp lại y nguyên câu của mình.'], ['anh', 'Đó không phải người đâu. Út, lấy súng ra!']]); f.to = null; const o = h.pt('xe', ...STAND.thanh); f.to = {x: o.x, y: o.y}; h.set('cuaso'); t.also(VONG(t, h));
  }
  // Out of every open window something climbs in. It stops when all four are shut and nothing is left inside.
  const NOI_VONG = ['Hạnh ơi, xuống ăn cơm đi con!', 'Ba ơi, ba còn giận con hả?', 'Nội ơi, về thôi nội ơi!', 'Khoa ơi, có đem áo ấm không con?', 'Em ơi, gói hàng của chị đâu rồi?', 'Sao gọi hoài mà không ai trả lời?'];
  const WIN = [0, 3, 5, 9, 11];
  function* VONG(t, h) {
    const d = t.d; let next = 0.2, word = 1.5, n = 0, k = 0, late = 0; h.fell = false;
    const open = () => [1, 2, 3, 4].filter(k => h.has('mo' + k));
    for (;;) {
      if (h.fell) { d.s.dg.flags = 3; yield* h.bed('nga'); h.fell = false; next = 1.5; for (const k of [1, 2]) h.set('mo' + k); }
      const l = open(), left = d.mobs.filter(m => !m.gone).length; for (const k of [1, 2, 3, 4]) if (!l.includes(k)) h.set('x' + k); else h.clear('x' + k);
      if (!l.length && !left && !d.later.length) break;
      // The one who had them opened shuts one himself, once he has got over the shock.
      // The last one is left to the player, and if there are too few hands for it Tú gets up.
      if ((late += t.dt) > (l.length > 1 ? 15 : 24) && l.length) { late = 0; const last = l.length < 2, f = who(t, last ? 'tu' : 'thanh'), w = l[l.length - 1], p = h.pt('xe', WIN[w], 0.9); if (f) { f.act = 'dung'; f.to = {x: p.x, y: p.y}; f.pace = 170; } t.bark(last ? 'tu' : 'thanh', last ? 'Bạn lo đánh đi, để tui đóng cái cuối cho!' : pick(['Để tôi đóng cái này!', 'Tôi mở thì tôi đóng!'])); t.also((function* () { yield* t.wait(1.4); if (h.has('mo' + w)) { h.clear('mo' + w); d.e.emit('dongcua', p, -1); } })()); }
      if (l.length && (next -= t.dt) <= 0 && left < 3 + t.many * 2) { const p = h.pt('xe', WIN[pick(l)], 0.75), m = d.spawn('vong', p.x, p.y); if (m) { m.hot = true; d.e.emit('xihoi', p, -1); n++; } next = n < 3 ? 0.4 : roll(1.9, 2.8); }
      if (left && (word -= t.dt) <= 0) { t.bark('vong', NOI_VONG[k++ % NOI_VONG.length]); word = roll(4.4, 6); }
      yield;
    }
    d.heal(0.5); h.set('hetvong');
  }
  function* VONGXONG(t, h) {
    const d = t.d; h.sweep(); h.up(); t.shush(); yield* t.wait(0.6); for (const f of all(t)) if (f.act === 'so') f.act = 'ngoi';
    // Whoever got up to shut a window goes back to where he was.
    t.also((function* () { const a = who(t, 'thanh'), b = who(t, 'tu'), p = h.pt('xe', ...STAND.thanh), q = h.pt('xe', SEATS.tu[0] + 0.5, SEATS.tu[1] + 1); if (a) { a.to = {x: p.x, y: p.y}; a.pace = 150; } if (b && b.act !== 'ngoi') { b.pace = 170; b.to = {x: q.x, y: q.y - 14}; yield* t.until(() => !b.to, 6); b.act = 'ngoi'; } })());
    yield* talk(t, [['tu', 'Mấy con đó là con gì vậy? Có mỗi cái mặt trắng, miệng há hoài, mà lại đi bằng tóc.'], ['hanh', 'Lúc nãy có một con kêu: “Hạnh ơi, xuống ăn cơm đi con!”', 'Đó là giọng mẹ tôi. Tối nay mẹ đứng dưới nhà gọi đúng câu đó, mà tôi bận quá nên không trả lời.'],
      ['toi', 'Vậy là nó nói lại tiếng gọi mà chị không trả lời.'], ['ban', 'Mấy câu kia chắc cũng là của người trên xe này. Mình đi hỏi thử xem.']]);
    t.find('goinho') ; h.set('vongxong', 'n2hanh'); h.clear('cuaso');
  }
  // Everybody has let somebody call in vain tonight. Him too.
  function* HIEU(t, h) {
    const A = hero(t, 'anh'), U = hero(t, 'ut'); yield* t.say('toi', 'Ai trên xe này cũng vừa có người thân gọi mà không trả lời, rồi ngủ quên ngay sau đó.'); t.emote('im', [A], 2.4); yield* t.wait(0.8); let told = false;
    if (lead(t) === 'anh') { yield* t.say('ut', 'Vậy lúc ở trên tàu, có ai gọi anh Hai không?'); told = (yield* t.ask('anh', 'Út đang nhìn mình. Trả lời sao bây giờ?', ['“Có người gọi bằng giọng của má.”', '“Không có ai hết.”'])) === 0; }
    else { yield* t.say('ut', 'Lúc ở trên tàu, em cũng nghe có người gọi tên hai đứa mình mà.'); told = (yield* t.ask('ut', 'Anh Hai đang nhìn đi chỗ khác. Làm gì bây giờ?', ['“Lúc đó ai gọi vậy anh Hai?”', 'Chờ anh Hai tự nói'])) === 0; }
    if (told) { t.bag.noi = 1; t.emote('giat', [U], 1.4); yield* talk(t, [...(lead(t) === 'ut' ? [['anh', 'Người đó gọi bằng giọng của má.']] : []), ['ut', 'Giọng của má thật hả anh? Em không nhớ giọng má ra sao nữa.'], ['anh', 'Anh thì nhớ. Vậy nên anh không dám trả lời.']]); }
    else yield* talk(t, lead(t) === 'anh' ? [['ut', 'Không có ai thì anh đâu có bị kéo lên xe này. Khi nào muốn nói thì anh nói cho em biết.']] : [['ut', 'Anh Hai cúi xuống cột dây giày. Mà dây giày của anh Hai có bị tuột đâu.']]);
    yield* talk(t, [['men', 'Mấy người hiểu ra rồi đó. Tiếng gọi không ai trả lời thì rơi xuống sương.', 'Xe này chở mình tới chỗ nó rơi. Muốn về nhà thì phải xuống đó, tìm lại cho được.'], ['toi', 'Vậy sao chị không xuống?'], ['men', 'Đêm đầu tôi thấy chín người xuống. Sáng ra có bốn người quay lên.']]); feel(t, 'im', 1.6);
    h.set('hieu'); t.also(WAIT(t, h, 7, 'toitram'));
  }
  // The sign has another side. Everybody wanted to get out, and now nobody does.
  function* TRAM(t, h) {
    const d = t.d, p = h.pt('xe', 13, 1); d.e.emit('phanhxe', t.me, -1); yield* t.wait(0.4); h.set('dung'); feel(t, 'giat', 1); yield* t.wait(1.3); t.v.look = {x: p.x, y: p.y - 40}; d.e.emit('giay', p, -1); yield* t.wait(0.8);
    yield* talk(t, [['khoa', 'Xe dừng rồi.'], ['toi', 'Bác tài lật cái bảng lại. Mặt này ghi: “TỚI TRẠM. XUỐNG ĐƯỢC.”'], ['ban', 'Ngoài cửa là một cái bệnh viện cũ. Bên trong vẫn còn sáng đèn.']]); t.v.look = null; for (let k = 0; k < 3; k++) { d.e.emit(k % 2 ? 'goiten' : 'goixa', p, -1); yield* t.wait(0.8); }
    yield* talk(t, [['hanh', 'Giọng mẹ tôi! Mẹ đang gọi tôi ở trong đó!'], ['tu', 'Có cả chị khách của tui nữa. Chị đang hỏi gói hàng kìa.'], ['thanh', 'Lúc nãy ai cũng đòi xuống. Giờ được xuống rồi kìa, đi đi.'], ['hka', 'Cho vàng tôi cũng không xuống! Tôi ngồi chờ xe chạy về bến.']]); feel(t, 'im', 2); yield* t.wait(0.8);
    const k = yield* t.ask('toi', 'Ai cũng nhìn cái bảng, không ai dám đứng dậy. Nói gì bây giờ?', ['“Bảng lúc nãy ghi đúng. Vậy bảng này chắc cũng đúng.”', '“Người nhà của mình đang gọi ở trong đó.”', '“Ngồi lại thì đêm mai cũng quay về đây thôi.”']); t.bag.ly = k + 1;
    yield* talk(t, [[['hanh', 'Ừ, nó ghi chết là có người chết thật. Vậy nó ghi xuống được thì chị tin.']], [['khoa', 'Ngồi đây thì không trả lời được ai hết. Mình đi chung với hai bạn.']], [['banam', 'Bà già rồi, ngồi thêm ba đêm nữa chắc không nổi. Cho bà đi với.']]][k]);
    yield* talk(t, [['tu', 'Tui cũng đi. Hàng chưa giao thì ngồi đây sao yên.'], ['thanh', 'Phải có tôi đi cùng thì mấy người mới an toàn.'], ['hkd', 'Tụi tôi bốn người ở lại, thêm chị đắp mền là năm. Vậy là bảy người xuống.']]);
    yield* t.say('toi', 'Bác tài lại đưa cho mình một tờ giấy nữa.'); yield* h.read('giaytai2'); h.set('cuamo'); d.e.emit('mocua', p, -1);
    for (const k of ['thanh', 'tu', 'hanh', 'khoa', 'banam']) { const f = who(t, k); if (!f) continue; f.act = 'dung'; f.look = undefined; if (f.y > h.pt('xe', 0, 4).y) f.y = h.pt('xe', 0, 3.6).y; else if (k === 'khoa') f.y = h.pt('xe', 0, 1.5).y; f.to = {x: p.x, y: p.y - 20}; f.pace = 130; t.also((function* () { yield* t.until(() => !f.to, 6); t.gone(f, true); })()); yield* t.wait(0.35); }
    yield* t.wait(1.2); h.set('xuong');
  }
  function* XUONG(t, h, by) { t.d.e.emit('buocxa', by, -1); yield* t.say('men', 'Hai anh em cẩn thận. Có ai kêu thì nhớ đừng trả lời.'); yield* t.lids(1, 0.9); h.set('het'); yield* t.wait(0.4); yield* t.turn(1); }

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
    begin(t); const h = new Explore.House(t, d, 'xesuong'); d.s.dg.flags = 3;
    // Whoever comes back finds the bus as they left it; what was in the middle of happening happens again.
    if (h.has('day') || h.has('nghegoi')) {
      if (!h.has('day')) { h.gather('xe', 8, 2.4); h.busy++; t.also((function* () { yield* DAY(t, h); h.busy--; })()); }
      else {
        if (h.has('cuaso') && !h.has('vongxong')) { h.clear('cuaso', 'hetvong', 'e_cot', 'mo1', 'mo2', 'mo3', 'mo4', 'x1', 'x2', 'x3', 'x4'); h.set('toicot'); } h.clear('cuamo', 'dentat'); if (h.has('xuong')) h.set('cuamo', 'dung');
        people(t, h); h.gather('xe', 8, 2.4); yield* t.wait(0.6); yield* t.lids(0, 0.9); yield* t.say('toi', 'Mình vẫn còn ở trên xe. Bên ngoài toàn là sương.');
        for (const [on, off, secs, flag] of [['day', 'du1', 90, 'du1'], ['dirot', 'toicot', 8, 'toicot'], ['hieu', 'toitram', 5, 'toitram']]) if (h.has(on) && !h.has(off)) t.also(WAIT(t, h, secs, flag));
      }
    }
    else { h.gather('toa', 6.6, 2.2); yield* TAU(t, h); t.also(LOOK(t, h)); }
    yield* h.run();
  };
  // Three things looked at, or a while gone by: then somebody calls.
  function* LOOK(t, h) { let k = 0; for (;;) { const n = ['balo', 'hoa', 'anhquay', 'kinhtau'].filter(w => h.has('u_' + w)).length; if (h.has('nghegoi')) return; if (!h.busy && ((k += t.dt) > 60 || n >= 3)) break; yield; } yield* t.wait(1.2); h.set('xemdu'); }

  // From one part to the next: what was read and wondered goes along, and what is kept as a memory. What happened in the last house stays there
  // (or the next one would be over before it began: 'het'). mark: this part has been begun, so whoever comes back to it keeps everything.
  const KEPT = ['kepcavat', 'phieugui'];
  const carry = (t, mark) => { const had = String(t.bag.x || '').split(',').filter(Boolean); if (!had.includes(mark)) t.bag.x = [...had.filter(w => /^[adq]_/.test(w) || w.startsWith('i_') && KEPT.includes(w.slice(2))), mark].join(); };
  globalThis.Opening = {lead, hero, talk, begin, person, pick, roll, gap, carry, WAIT, NAME};
})();
