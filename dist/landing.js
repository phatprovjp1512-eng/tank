// Hội Thợ Săn: "Chuyến Bay 07", part 6: the island seven years later, where Captain Lâm goes every night, part 7: one last
// morning in the guesthouse, and part 8: flight 07 once more, this time all the way down. What is true, which question is answered where and which key opens
// what: prototypes/hoi-tho-san/truyen/chuyen-bay-07-khach-san.md. The rules of a place one searches: explore.js.
(() => {
  'use strict';
  const T = 64, TAU = Math.PI * 2, S = Tale.SCRIPTS, {KINDS, ITEMS, DOCS, ASKS} = Explore, {MOBS, ACT, Mob} = Dungeon;
  const pick = l => l[Math.floor(Math.random() * l.length)], roll = (lo, hi) => lo + Math.random() * (hi - lo), gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), shuffle = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]);

  for (const [w, h, l] of [[1, 1, 'bangcam hopphao banhmay hopmo onggio tangda0 vongsat cotanten mayghi bosac ghe07 lau07 denduong tuthuoc'], [2, 1, 'noinau tangda1 cayhs bangdu'], [1, 2, 'giuongxep'], [3, 1, 'bandai hangdu bangdung canhmay thuyenve'], [5, 1, 'xac07'], [6, 2, 'batdu'], [7, 2, 'may07']]) for (const k of l.split(' ')) KINDS[k] = {w, h};
  for (const k of 'cuaham mocdu banve giayghim vesao cuaphong tuongdo'.split(' ')) KINDS[k] = {wall: true};

  Object.assign(ITEMS, {
    binhoxy: {name: 'Bình dưỡng khí', means: 'Lấy trong xác máy bay. Còn hơn nửa bình hơi.'}, acquy: {name: 'Ắc quy máy bay', means: 'Bảy năm không sạc, hết sạch điện.'}, acquysac: {name: 'Ắc quy đã sạc', means: 'Sạc bằng quạt gió trên chòi đài. Đủ kéo một cái mô tơ.'},
    trangso: {name: 'Trang sổ bị xé', means: 'Sáo xé ra khỏi sổ trông đài, đem kê chân bàn. Ghi lúc 18:03.'}, bang2: {name: 'Cuộn băng kênh hai', means: 'Tiếng Bé Na gọi ba, từ lúc 18:03 tới lúc chạm đất.'}, chot: {name: 'Xâu hai mươi cái chốt dù', means: 'Chốt chỉ rời ra khi dù đã bung. Đủ hai mươi cái.'},
    daydu: {name: 'Cuộn dây dù', means: 'Dài và chắc. Treo được cả người.'}, luoicua: {name: 'Lưỡi cưa sắt', means: 'Trong hộp đồ nghề trên thuyền. Còn bén.'}, vesau: {name: 'Tấm vé lật mặt sau', means: 'Điều 8: đi chuyến nào thì xuống từ chuyến đó.'}
  });

  Object.assign(ASKS, {
    demdi: {q: 'Đêm nào ông Lâm cũng ra khỏi khách sạn. Ông ấy đi đâu?', a: 'Ông ấy vào nhà chứa máy bay. Bảy năm nay ông ấy ráp lại chiếc 07.'},
    thuyentrong: {q: 'Khách lên thuyền, ra khỏi sương thì biến mất. Vì sao?', a: 'Họ chưa xong chuyến bay. Đi chuyến nào thì phải xuống từ chuyến đó.'},
    mui: {q: 'Mũi, cánh, động cơ của chiếc 07 bị đem đi đâu?', a: 'Ông Lâm đem vào nhà chứa máy bay, ráp lại nguyên một chiếc.'},
    dayan: {q: 'Hai mươi cái ghế trống. Người ngồi đây đi đâu hết?', a: 'Họ tự tháo dây an toàn, móc dù rồi nhảy.'},
    kenhhai: {q: 'Trang sổ trông đài bị xé ghi chuyện gì?', a: '18:03, Bé Na gọi ba trên kênh hai. Con bé xuống tới đất an toàn.'},
    phao: {q: 'Đêm đó Sáo nghe tiếng nổ trên bãi. Ai bắn ai?', a: 'Không ai bắn ai. Khách bắn pháo hiệu để gọi tàu.'},
    camqua: {q: 'Ông Lâm cắm bảng cấm ngoài bãi. Ngoài đó có gì?', a: 'Hai mươi cái dù gấp gọn. Ông ấy tưởng là hai mươi cái mộ nên không dám lại gần.'}
  });

  Object.assign(DOCS, {
    dsvung: {k: 'tay', name: 'Giấy ghim trong xác máy bay', t: 'Đồ của chiếc 07', l: ['Mũi, hai cánh: lấy rồi', 'Động cơ: lấy rồi, nổ được', 'Bánh xe: lấy rồi, bị kẹt', 'Ghế số 9: để yên đó', '', 'Dây an toàn: chưa dám xem'], note: ['Ông Lâm tháo từng phần của chiếc 07 rồi đem đi. Mà ông ấy đem đi đâu?', 'Dòng cuối ghi “Dây an toàn: chưa dám xem”. Mấy sợi dây thì có gì mà không dám xem?'], ask: 'mui'},
    haimuoidu: {k: 'anh', name: 'Bức Sáo vẽ lúc 17:58', pic: 'haimuoidu', note: ['Bức này vẽ hai mươi cái dù trên trời. Sáo ngồi trong chòi này vẽ ngay ngày hôm đó.', 'Vậy là dù nào cũng bung ra được. Mà họ có xuống tới đất không thì bức vẽ không cho biết.'], find: 'du'},
    sodai: {k: 'so', name: 'Sổ trông đài của Sáo', t: 'NGÀY 7 THÁNG 7', l: ['17:30  Gió êm.', '17:50  Sương lên từ phía biển.', '17:58  Hai mươi cái dù.', '', '18:20  Tắt máy.'], note: ['Sổ ghi 17:58 rồi nhảy thẳng tới 18:20. Ở giữa còn sót mép giấy, hình như có một trang bị xé.', 'Mà máy bay nổ lúc 18:06, đúng ngay khoảng đó.'], ask: 'kenhhai'},
    trangso: {k: 'tay', name: 'Trang sổ bị xé', t: '18:03, kênh hai', l: ['Có tiếng con nít gọi ba.', 'Tôi không biết phải trả lời sao.', 'Rồi có tiếng nổ.', 'Tôi tắt máy.', '', 'Tôi không dám nghe hết.'], note: ['Lúc 18:03, Sáo nghe có tiếng con nít gọi ba trên kênh hai. Hay đó là Bé Na?', 'Sáo xé trang này đem kê chân bàn. Có lẽ bạn ấy không muốn ai đọc được.']},
    congthuc: {k: 'tay', name: 'Giấy dán trên thân cây', t: 'Nồi hoa sữa', l: ['Muốn nghỉ một đêm thì:', '1. Dập lửa.', '2. Khoá ống hoa.', '3. Mở nước vào, sau cùng.', '', 'Làm ngược là hơi phụt ra.'], note: ['Đây là chữ của ông Lâm. Ông ấy dặn phải dập lửa, khoá ống hoa, rồi mới mở nước.']},
    bangdu: {k: 'may', name: 'Bảng nhận dù', t: 'DÙ CỦA HÃNG BAY', l: ['Phát ra: 20', 'Trả lại: 20', 'Người trả ký tên: đủ 20', 'Người nhận: nhân viên số 2', 'Giờ nhận: 19:10'], note: ['Bảng này ghi lúc 19:10, hơn một tiếng sau khi máy bay nổ. Đủ hai mươi người ký tên trả dù.', 'Vậy là không ai chết hết! Ghế số 9 còn ký hai chữ to đùng: NA.'], tell: 'chethet', find: 'tradu'},
    vesau: {k: 'may', name: 'Mặt sau tấm vé', t: 'ĐIỀU 8', l: ['Khách đi chuyến nào', 'thì xuống từ chuyến đó.', '', 'Ô “Tới nơi” chỉ được bấm', 'khi bánh xe chạm đất.'], note: ['Đi chuyến nào thì phải xuống từ chuyến đó. Vậy khách mà ra khỏi đảo bằng thuyền thì không được tính.', 'Họ biến mất không phải vì họ chết. Chuyến bay chưa hạ cánh, nên họ bị đưa về lại đầu ngày.'], set: 'q_thuyentrong a_thuyentrong q_thoat a_thoat', find: 'dieu8'},
    banve: {k: 'anh', name: 'Bản vẽ của ông Lâm', pic: 'banve07', note: ['Bản vẽ ghi là máy nổ được rồi, mà bánh xe thì kẹt vì không có tay quay.', 'Chiếc này chỉ chở được hai người. Bên dưới ghi: “Cho con bay một vòng, trước 18:06 thì xuống”.']}
  });
  for (const [id, name, means, where] of [
    ['du', 'Hai mươi cái dù', 'Sáo thấy đủ hai mươi cái dù bung lúc 17:58.', 'Chòi đài'], ['dayan', 'Dây an toàn', 'Hai mươi sợi dây đều mở khoá, không sợi nào đứt. Khách tự rời ghế.', 'Xác máy bay'], ['kenh2', 'Tiếng gọi trên kênh hai', '18:03 Bé Na gọi ba. 18:20 con bé báo đã tới đất.', 'Chòi đài'],
    ['tradu', 'Bảng nhận dù', '19:10, đủ hai mươi người trả dù và ký tên.', 'Bãi cát'], ['dieu8', 'Điều 8', 'Đi chuyến nào thì xuống từ chuyến đó. Chuyến 07 phải hạ cánh.', 'Hang biển'], ['quay', 'Cái tay quay', 'Ông Lâm tìm nó bảy năm. Nó nằm trong túi áo chú Bảy, ngay trong khách sạn.', 'Nhà chứa máy bay']
  ]) Saga.CLUES.dao.push({id, name, means, where});

  // ==== The nine places ==================================================================================
  const cua = (look, o = {}) => ({look, ...o});
  Explore.house('dao6', {
    name: 'Hòn Đảo, Bảy Năm Sau', start: 'mieng', dim: 0.3,
    bed: {room: 'mieng', x: 6.4, y: 4.4, *say(t, h, why) {
      if (why === 'hoasua') yield* t.say('saodai', 'Bạn tỉnh chưa? Tôi thấy bạn gục giữa rừng nên nín thở chạy vào kéo ra.', 'Hoa sữa trong đó nhiều lắm. Không có bình hơi thì đừng vào nữa.');
      else yield* t.say('saodai', 'Tôi kéo mấy bạn ra tới đây. Ngồi thở một chút rồi đi tiếp.');
    }},
    rooms: {
      mieng: {name: 'Vách Đá', w: 14, h: 7, look: 'vach', things: [
        ['cuaham', 7, 0, {act: 'Xem cửa hầm', pop: 'Hầm này dẫn ngược về phòng số 6. Bản lề còn mới tra dầu, chắc đêm nào ông Lâm cũng đi.'}],
        ['denbao', 9, 0, {act: 'Xem cây đèn bão', pop: 'Đèn còn đầy dầu. Ông ấy mới thắp đây thôi.'}],
        ['ungmon', 6.6, 2.6, {act: 'Xem lối mòn', say: ['Chỗ này toàn dấu ủng, đất lõm xuống cả một đoạn.', 'Chắc là ông Lâm đi lối này mỗi đêm, suốt bảy năm nên mới mòn như vậy.']}],
        ['tangda1', 11, 1, {act: 'Xem tảng đá', pop: 'Trên đá có mấy trăm cái vạch. Hình như ông Lâm đếm từng đêm, rồi có lúc ông ấy bỏ không đếm nữa.'}],
        ['banhmay', 1, 5, {act: 'Xem bánh xe', pop: 'Bánh xe này của máy bay, mòn hết rồi. Ai lăn nó tới đây rồi bỏ lại vậy?'}],
        ['tangda0', 11, 5], ['lau07', 0, 1], ['lau07', 4, 6], ['lau07', 13, 5], ['lau07', 9, 6],
        ['xengdung', 2.6, 1.4, {id: 'xeng6', if: '!i_xeng', act: 'Lấy xẻng', once: true, get: 'xeng'}]
      ]},
      dai: {name: 'Chòi Đài', w: 11, h: 6, look: 'choi', things: [
        ['vesao', 1.6, 0, {act: 'Xem bức vẽ', doc: 'haimuoidu'}], ['bangtruc', 8.4, 0, {act: 'Xem sổ trông đài', doc: 'sodai'}], ['bandai', 3, 1, {id: 'may6', act: 'Xem máy đài', pop: 'Máy này bắt được hai kênh. Kênh một là loa khách sạn, kênh hai là bộ đàm.'}],
        ['giaydat', 3.4, 2.4, {id: 'chanban', act: 'Xem chân bàn', if: '!i_trangso', run: CHANBAN}],
        ['mayghi', 7, 1, {id: 'maybang', act: 'Xem máy thu băng', run: BANGHAI}], ['bosac', 9, 1, {id: 'sac', act: 'Xem bộ sạc', run: SAC}],
        ['saodung', 6.2, 3.4, {id: 'sao6', act: 'Hỏi Sáo', run: HOISAO}], ['giuongxep', 0, 3, {act: 'Xem giường', pop: 'Ở đây chỉ có một cái giường với một cái chén. Vậy là Sáo sống một mình suốt bảy năm.'}],
        ['ghean', 9.4, 4.2, {act: 'Xem thùng thư', pop: 'Có một xấp thư Sáo viết để gửi vào bờ. Hình như chưa lá nào gửi đi được.'}]
      ]},
      xac: {name: 'Xác Máy Bay', w: 18, h: 9, look: 'bai', things: [
        ['xac07', 5, 0], ['vetkeo', 13.4, 4.4, {act: 'Xem vết kéo', say: ['Vết kéo dài từ xác máy bay ra phía đường băng, cái mới đè lên cái cũ.', 'Mũi với hai cánh bị tháo đi mất rồi.'], ask: 'mui'}],
        ['tangda1', 1, 2, {act: 'Xem đống sắt', pop: 'Có người gom ốc vít lại, xếp riêng từng cỡ.'}], ['cayhs', 12, 1], ['lau07', 0, 7], ['lau07', 3, 7], ['lau07', 10, 8], ['lau07', 16, 1], ['lau07', 17, 7], ['tangda0', 7, 6],
        ['vali', 9, 6, {act: 'Xem vali', pop: 'Vali trống không. Có lẽ ông Lâm đem đồ bên trong trả về phòng cho khách rồi.'}], ['banhmay', 14, 7, {act: 'Xem bánh xe', pop: 'Đây là bánh trước, bị nổ lốp rồi. Còn hai bánh sau thì mình không thấy đâu.'}]
      ]},
      trong07: {name: 'Trong Khoang Khách', w: 16, h: 5, look: 'khoang', things: [
        ['mocdu', 5, 0, {id: 'mocdu', act: 'Xem móc dù', say: ['Trên trần có hai mươi cái móc dù, mà cái nào cũng trống.', 'Vậy là không ai bị kẹt lại trong này. Họ nhảy hết từ lúc máy bay còn trên trời rồi.'], tell: 'dayan'}],
        ['giayghim', 11.6, 0, {id: 'gv6', act: 'Xem tờ giấy ghim', doc: 'dsvung'}],
        ['ghe07', 1, 1, {id: 'dayan', act: 'Xem dây an toàn', say: ['Dây an toàn đã mở khoá, vắt gọn sang một bên. Ghế kế bên cũng vậy.', 'Không có sợi nào bị đứt. Có lẽ khách tự tháo dây rồi đứng dậy.'], ask: 'dayan', find: 'dayan'}],
        ['ghe07', 3, 1], ['ghe07', 7, 1, {act: 'Xem ghế số 12', pop: 'Đây là ghế của anh Tín. Sau lưng ghế còn tờ hướng dẫn nhảy dù, bị vò nhàu hết.'}], ['ghe07', 9, 1], ['ghe07', 13, 1],
        ['ghe07', 1, 3], ['ghe07', 4, 3, {id: 'ghe9t', act: 'Xem ghế số 9', say: ['Bé Na vẽ kín lưng ghế số 9. Hình có một người lớn với một đứa nhỏ, cùng ngồi trước vô lăng.', 'Bên dưới con bé viết: “Con lái. Ba ngồi kế.”']}], ['ghe07', 6, 3], ['ghe07', 11, 3],
        ['xeday', 14.6, 1.9, {act: 'Xem xe đẩy', pop: 'Đây là xe đẩy trà. Ngăn dưới trống trơn, chắc một đứa nhỏ chui vừa.'}],
        ['tuthuoc', 15, 3, {id: 'binh', act: 'Mở tủ khẩn cấp', once: true, say: [['ban', 'Trong tủ còn một bình dưỡng khí! Vẫn còn hơn nửa bình.'], ['toi', 'Đầu nối này vừa với mặt nạ của mình. Vậy là có hơi để thở rồi.']], get: 'binhoxy'}],
        ['namsan', 8.6, 2.5, {id: 'namsan', act: 'Nạy tấm sàn', if: '!u_namsan', need: 'sat', no: 'Tấm sàn bắt vít hai đầu, ở giữa hơi vênh. Cần thứ gì để nạy.', say: [['toi', 'Nạy lên được rồi. Dưới sàn có cái ắc quy của máy bay!'], ['ban', 'Mà nó hết điện rồi. Bình to cỡ này, nếu sạc đầy thì chắc kéo được cả cánh cửa.']], get: 'acquy'}]
      ]},
      rung: {name: 'Rừng Hoa Sữa', w: 18, h: 8, look: 'rung', things: [
        ['noinau', 9, 2, {id: 'noi', act: 'Xem nồi nấu', run: NOI}], ['cayhs', 1, 1], ['cayhs', 4, 4], ['cayhs', 13, 1], ['cayhs', 15, 5, {id: 'cay15', act: 'Xem thân cây', doc: 'congthuc'}], ['cayhs', 1, 6, {act: 'Xem gốc cây', pop: 'Có ống đồng chạy từ cái nồi ra tới gốc cây này. Hình như cây nào cũng có một ống.'}], ['cayhs', 10, 6],
        ['bangcam', 6, 1, {id: 'bang', act: 'Xem tấm bảng', say: ['Tấm bảng ghi “ĐỪNG ĐI QUA CHỖ NÀY”. Đây là chữ của ông Lâm mà.', 'Dấu ủng tới đây thì quay đầu lại. Vậy là chính ông ấy cũng không dám đi qua.'], ask: 'camqua'}],
        ['lau07', 0, 3], ['lau07', 7, 5], ['lau07', 16, 3], ['tangda0', 12, 4], ['thungphi', 12, 2, {act: 'Xem thùng gỗ', pop: 'Trong thùng ủ đầy cánh hoa sữa. Đừng cúi xuống ngửi.'}]
      ]},
      baidu: {name: 'Bãi Cát', w: 18, h: 9, look: 'cat', things: [
        ['batdu', 5, 3, {id: 'bat', if: '!laybat', act: 'Kéo tấm bạt', secs: 1, run: BAT, at: [8, 5.35]}],
        ['hangdu', 5, 3, {look: 0, if: 'laybat'}], ['hangdu', 8, 3, {look: 1, if: 'laybat'}], ['hangdu', 5, 4, {look: 2, if: 'laybat'}], ['hangdu', 8, 4, {id: 'dongdu', look: 3, if: 'laybat', act: 'Xem đống dù', run: DU}],
        ['bangdu', 12, 2, {id: 'bd6', if: 'laybat', act: 'Xem tấm bảng', doc: 'bangdu'}],
        ['hopphao', 2, 6, {id: 'hopphao', act: 'Xem cái thùng', say: ['Đây là thùng pháo hiệu, bên trong trống không. Trên cát còn ba cái vỏ pháo đã bắn rồi.', 'Tối đó Sáo nghe ba tiếng nổ. Vậy là khách bắn pháo để gọi tàu, chứ không ai bắn ai.'], set: 'q_phao', tell: 'phao'}],
        ['vongsat', 16, 2, {id: 'vong', act: 'Xem vòng sắt', run: VONG}], ['tangda1', 0, 1], ['tangda0', 3, 1], ['tangda0', 14, 7], ['lau07', 1, 8], ['lau07', 17, 7],
        ['duoiden', 11, 6.6, {act: 'Xem chỗ cát cháy', pop: 'Có người từng nhóm lửa ở đây. Chung quanh có hai mươi chỗ cát bị lõm, giống chỗ người ta ngồi.'}]
      ]},
      hang: {name: 'Hang Biển', w: 14, h: 7, look: 'hang', things: [
        ['thuyenve', 5, 2, {id: 'thuyen', act: 'Xem chiếc thuyền', run: THUYEN}], ['tangda1', 0, 1], ['tangda1', 11, 5], ['tangda0', 2, 5], ['tangda0', 10, 1, {act: 'Xem hốc đá', pop: 'Nước chảy vòng vào hốc đá này. Chắc vậy nên thứ gì trôi quanh đảo cũng mắc lại ở đây.'}],
        ['mausap2', 9.4, 4.6, {act: 'Xem vệt vàng', pop: 'Đây là sáp vàng, ngâm nước nên bong ra. Vé trong thuyền tấm nào cũng dính sáp này.'}], ['chaitrua', 3.6, 4.4, {act: 'Xem cái chai', pop: 'Trong chai có mẩu giấy ướt nhoè, chỉ còn đọc được chữ “Sáo”. Bạn ấy thả chai này để kêu cứu hả?'}]
      ]},
      duong: {name: 'Đường Băng', w: 26, h: 6, look: 'duong', things: [
        ['onggio', 2, 1, {act: 'Xem ống gió', pop: 'Vải của ống gió này còn mới. Vậy là vẫn có người cần xem hướng gió để bay.'}], ['denduong', 6, 0], ['denduong', 20, 0], ['denduong', 6, 5], ['denduong', 13, 5], ['denduong', 20, 5],
        ['hopmo', 16, 0, {id: 'hopmo', act: 'Xem hộp mô tơ', run: MOTO}], ['choi07', 9.4, 1.2, {act: 'Xem cây chổi', pop: 'Cây chổi này mòn sát cán rồi. Dựa tường còn mười mấy cây cũng mòn y như vậy.'}],
        ['vachson', 21.6, 3.4, {act: 'Xem vạch sơn', say: ['Vạch sơn trên đường băng còn mới tinh. Ai lại đi sơn đường băng ở một hòn đảo bỏ hoang?', 'Có lẽ ông Lâm định cho máy bay nào đó cất cánh từ đây.']}]
      ]},
      nha: {name: 'Nhà Chứa Máy Bay', w: 20, h: 10, look: 'ton', things: [
        ['may07', 6, 1, {id: 'may07', act: 'Xem chiếc 07', pop: 'Trên thân máy bay có sơn mặt trời với chiếc thuyền, y như trong tranh của Bé Na.'}], ['bangdung', 16, 1, {act: 'Xem bàn đồ nghề', pop: 'Trên bàn có búa với cờ lê đủ cỡ. Cán cái nào cũng bóng, chắc là cầm nhiều lắm.'}],
        ['banve', 14.4, 0, {id: 'banve', act: 'Xem bản vẽ', doc: 'banve'}], ['canhmay', 0, 3, {act: 'Xem tấm cánh', pop: 'Cánh này gò bằng tôn. Hình như là tôn gỡ từ mái khách sạn.'}], ['banhmay', 0, 5], ['sapvang', 17.6, 3.2, {act: 'Xem cục sáp', pop: 'Ông Lâm nấu nến cho chảy ra rồi pha màu vàng. Vậy là ông ấy trám vé bằng sáp này.'}],
        ['dongho', 2, 0, {id: 'gio7', act: 'Xem đồng hồ', pop: 'Đây là đồng hồ chấm công của ông Lâm. Bấm VÀO CA ở đây thì vào thẳng ngày 7 tháng 7.'}], ['thungphi', 19, 5, {act: 'Xem thùng dầu', pop: 'Thùng này đựng dầu máy bay. Bên cạnh có cái phễu, chắc ông Lâm lọc dầu bằng tay.'}], ['banhmay', 0, 7], ['hopphao', 19, 8]
      ]}
    },
    doors: [
      ['cdai', 'mieng', 3, 'dai', 5.5, 'n', cua('cuago')], ['cxac', 'mieng', 3.6, 'xac', 5, 'e', {}],
      ['crung', 'rung', 5, 'mieng', 4, 'e', {day: '-', act: 'Vào rừng', can: 'i_binhoxy', run: VAORUNG}],
      ['ctrong', 'xac', 6.2, 'trong07', 8, 'n', cua('', {low: 64, day: '-', act: 'Xem thân máy bay', can: 'i_xeng', run: DAO})],
      ['cduong', 'xac', 5, 'duong', 3, 'e', {}], ['cbai', 'rung', 7.8, 'baidu', 9, 'n', cua('', {})],
      ['chang', 'baidu', 5, 'hang', 4, 'e', {day: 'daytha', act: 'Xem xuống dưới', nd: 'Dưới này có cái hang, mà vách dựng đứng. Nhảy xuống thì không leo lên lại được.'}],
      ['cnha', 'duong', 12.5, 'nha', 10, 'n', cua('cuanha', {day: 'cuaxich mocap', act: 'Xem cửa', can: 'cuaxich mocap', run: CUANHA})]
    ],
    // Where they lie on the island: the plan on [M].
    plan: {rung: [0, 9, 9, 5], mieng: [9, 9, 7, 5], xac: [16, 8, 9, 6], duong: [25, 9.4, 13, 4], dai: [9, 5.6, 6, 3.4], trong07: [16.4, 4.4, 8, 3.6], nha: [28, 4, 9, 5.4], baidu: [0, 4, 9, 5], hang: [2, 0, 7, 4]},
    path: ['xeng6:i_xeng', 'sao6', '@xac', 'ctrong', 'dayan', 'mocdu', 'ghe9t', 'gv6', 'binh', 'namsan', '@duong', 'sac:acvao', 'chanban:i_trangso', 'maybang:i_bang2', 'crung', 'cay15', 'noi:hethoa', 'bang', 'hopphao', 'bat:laybat', 'bd6', 'dongdu:i_chot', 'vong:daytha', '@hang', 'thuyen', 'cnha:cuaxich', 'hopmo:mocap', '@nha'],
    // What to do, and what for. Never where.
    goal(h) {
      if (h.has('nghe') && !h.has('xonglam')) return null;
      if (h.has('xonglam')) return ['Vào lại ngày 7 tháng 7', 'Chuyến 07 phải hạ cánh thì hai mươi người mới về được'];
      if (h.room() === 'rung' && !h.has('hethoa')) return ['Dập nồi nấu hoa sữa', 'Bình hơi chỉ đủ thở một lúc'];
      if (h.has('cuaxich') && h.has('mocap')) return ['Vào gặp ông Lâm', 'Ông ấy phải thấy tận mắt những thứ mình tìm được'];
      if (h.has('cuaxich')) return ['Kéo cửa nhà chứa máy bay lên', 'Xích đứt rồi, giờ mô tơ cửa cần có điện'];
      if (h.has('mocap')) return ['Cắt sợi xích trên cửa nhà chứa', 'Mô tơ có điện rồi, mà xích vẫn giữ cửa lại'];
      if (h.has('r_duong')) return ['Mở nhà chứa máy bay, kiếm bằng chứng cho ông Lâm coi', 'Ông ấy tin là mọi người đã chết. Nói không thôi thì ông ấy không nghe'];
      return ['Đi theo dấu ủng của ông Lâm', 'Đêm nào ông ấy cũng ra khỏi khách sạn. Phải biết ông ấy ra đây làm gì'];
    },
    scenes: [
      {id: 'dai', in: 'dai', *run(t, h) {
        yield* t.say('saodai', 'Vào đi, coi chừng cái chân bàn. Bảy năm nay chưa có ai ghé chỗ này.'); yield* t.say('toi', 'Bạn từng nói ông Lâm lấy thuyền đi mất rồi. Thật ra đêm nào ông ấy cũng ở ngoài này.');
        yield* t.say('saodai', 'Đêm nào tôi cũng thấy đèn. Tôi tưởng người của hãng bay đi canh, nên tắt đèn ngồi im.', 'Bên nhà chứa máy bay có tiếng búa. Tôi cũng không dám qua coi.'); yield* t.say('ban', 'Hai người ở chung một hòn đảo bảy năm, vậy mà chưa từng nói chuyện với nhau?'); yield* t.say('saodai', 'Chưa. Giờ mới biết là ông ấy.');
      }},
      {id: 'xac', in: 'xac', *run(t, h) {
        yield* t.say('ban', 'Chiếc 07 đây rồi. Nó gãy làm đôi, cây còn mọc xuyên qua thân nữa.'); const a = h.pt('xac', 11, 5), b = h.pt('xac', 17.2, 5), f = t.folk('camden', a.x, a.y, {kind: 'camden', speed: 120, fade: 0}); t.v.look = {x: a.x + 60, y: a.y - 20}; t.emote('giat'); f.to = {...b};
        yield* t.say('toi', 'Đằng kia có đèn. Là ông Lâm đó!'); while (f.to) yield; t.gone(f, true); yield* t.wait(0.6); t.v.look = null; yield* t.say('ban', 'Ông ấy đi về phía đường băng rồi. Khoan, có tiếng gì trong bụi cỏ vậy?'); t.d.e.emit('goi', t.me, -1);
        if (!(yield* h.fight('xac', ['validoi', 'khanuot', 'validoi', 'khanuot', 'khanuot'], {text: 'Đuổi đám vali hoang', why: 'Chúng làm ổ trong xác máy bay, thấy người là cắn'}))) return false;
      }},
      {id: 'trong07', in: 'trong07', *run(t) { yield* t.say('ban', 'Đây là khoang khách mà. Mình từng ngồi ở mấy cái ghế này.'); yield* t.say('toi', 'Mình tìm kỹ đi, biết đâu còn dấu vết của khách. Phải biết lúc đó họ có thoát ra được không.'); }},
      {id: 'duong', in: 'duong', *run(t, h) {
        yield* t.say('ban', 'Đường băng này sạch quá, không có một cọng cỏ nào. Chắc là đêm nào cũng có người ra quét.'); const p = h.pt('duong', 12.5, 1); t.v.look = {x: p.x, y: p.y}; yield* t.wait(0.9); for (let k = 0; k < 3; k++) { t.d.e.emit('ungcop', p, -1, '60'); yield* t.wait(0.5); }
        yield* t.say('toi', 'Có tiếng búa kìa. Hình như ông Lâm đang ở trong nhà chứa máy bay.'); t.v.look = null; yield* t.say('ban', 'Cửa lớn bị xích, cửa nhỏ thì cài chốt bên trong. Mình có nên kêu ông ấy ra không?');
        yield* t.say('toi', 'Khoan đã. Ông ấy tin là hai mươi người chết hết rồi, mình nói không thôi thì ông ấy không nghe đâu.', 'Mình phải tìm bằng chứng trước, rồi mới mở cái cửa này.');
      }},
      {id: 'rung', in: 'rung', *run(t) { yield* t.say('ban', 'Ở đây toàn là cây hoa sữa. Hèn gì khách sạn có nhiều trà hoa sữa như vậy.'); yield* t.say('toi', 'Giữa rừng có hơi nóng bốc lên. Hình như có ai đang nấu thứ gì trong đó.'); }},
      {id: 'baidu', in: 'baidu', *run(t, h) {
        yield* t.wait(0.5); const q = h.pt('baidu', 8, 4); t.v.look = {x: q.x, y: q.y}; yield* t.wait(1.4); yield* t.say('ban', 'Dưới tấm bạt có mấy cái gò kìa. Sao lại xếp thành hàng như vậy?'); yield* t.say('toi', 'Có đúng hai mươi cái gò. Khách trên chuyến 07 cũng là hai mươi người…'); t.emote('im', undefined, 2); yield* t.wait(1.2); t.v.look = null;
        yield* t.say('ban', 'Có lẽ ông Lâm tưởng đây là mộ của khách. Vì vậy ông ấy mới cắm bảng, không dám đi qua.');
      }},
      {id: 'hang', in: 'hang', *run(t, h) {
        yield* t.say('ban', 'Có chiếc thuyền mắc giữa hang kìa! Đây là thuyền chở khách hôm qua mà.'); yield* t.say('toi', 'Trên thuyền không có ai hết. Chỉ còn vé rơi đầy sàn.'); t.d.e.emit('goi', t.me, -1);
        if (!(yield* h.fight('hang', ['cuongve', 'cuongve', 'cuongve', 'cuongve', 'cuongve', 'cuongve'], {text: 'Xé đám cuống vé', why: 'Vé cũ bay lên, vây kín miệng hang'}))) return false;
      }},
      {id: 'nha', in: 'nha', run: NHA}
    ]
  });

  // ==== What happens at the things =======================================================================
  function* VAORUNG(t, h, by) {
    if (h.got('binhoxy')) { h.set('c_crung'); yield* t.say('ban', 'Mình gắn bình hơi vào mặt nạ rồi. Bình không nhiều đâu, phải làm lẹ thôi.'); return; }
    if (!h.has('q_rung')) { h.set('q_rung'); yield* t.say('toi', 'Mùi hoa sữa nồng quá. Mình mới đứng ở bìa rừng mà đã thấy buồn ngủ rồi.'); yield* t.say('ban', 'Dấu ủng của ông Lâm đi vào trong đó. Mà mặt nạ của mình hết hơi từ lúc ở phòng số 6 rồi.'); }
    if (yield* h.pick('ban', 'Hay là nín thở chạy ào qua?', ['Chạy ào qua', 'Không, kiếm bình hơi đã'], 1)) return;
    yield* t.say('toi', 'Mình hít một hơi rồi chạy thật nhanh qua đi!'); t.d.e.emit('xihoi', by, -1); yield* t.wait(0.8); yield* t.say('ban', 'Rừng rộng quá… Chân mình nặng quá, chạy không nổi nữa…'); yield* h.bed('hoasua');
  }
  function* DAO(t, h, by) {
    if (!h.got('xeng')) { yield* t.say('toi', 'Cát lấp kín lối vào rồi. Phải có xẻng thì mới đào được.'); return; }
    t.d.e.emit('dao', by, -1); yield* t.wait(0.9); t.d.e.emit('dao', by, -1); h.set('c_ctrong'); yield* t.say('ban', 'Đào được rồi, chui lọt đó. Trong này vẫn còn nguyên mấy hàng ghế.');
  }
  // ---- The hut: the paper under the leg of the desk, the charger, the tape Sáo never heard to the end
  function* HOISAO(t, h) {
    const l = ['Đêm đó ngoài bãi có chuyện gì?', 'Trong rừng có gì?', 'Thuyền chở khách giờ ở đâu?', 'Không, vậy thôi']; const k = yield* h.pick('saodai', h.has('u_sao6x') ? 'Bạn muốn hỏi gì nữa?' : 'Bạn hỏi đi. Tôi biết gì thì nói đó.', l, 3); h.set('u_sao6x');
    if (k === 0) { yield* t.say('saodai', 'Trời vừa tối thì ngoài bãi có tiếng nổ. Một tiếng, rồi thêm hai tiếng nữa.', 'Tôi tưởng họ bắn nhau giành chỗ. Tôi chui xuống gầm bàn tới sáng, không dám ra coi.'); h.ask('phao'); yield* t.say('toi', h.has('a_phao') ? 'Pháo hiệu đó, họ bắn để gọi tàu chứ không phải súng.' : 'Vậy là chưa ai biết chắc ngoài bãi có chuyện gì.'); if (h.has('a_phao')) yield* t.say('saodai', 'Pháo hiệu… Vậy là họ gọi cứu, mà tôi thì trốn.'); }
    else if (k === 1) yield* t.say('saodai', h.has('hethoa') ? 'Hết mùi rồi. Tối nay chắc tôi mở cửa sổ ngủ được.' : 'Cây hoa sữa, trồng để nấu tinh dầu. Đêm nào khói cũng bay qua đây, tôi phải nhét giẻ kín cửa.', ...(h.has('hethoa') ? [] : ['Có mặt nạ mà không có bình hơi thì cũng ngủ như thường.']));
    else if (k === 2) yield* t.say('saodai', 'Nước quanh đảo chảy vòng. Thứ gì trôi ra ngoài sương rồi cũng dạt về cái hang dưới bãi cát.', 'Tôi thả cả chục cái chai có thư ở trong. Cái nào cũng quay về đó.');
  }
  function* CHANBAN(t, h, by) {
    yield* t.say('ban', 'Cái bàn này bị cập kênh, có người gấp giấy kê dưới chân. Để mình lấy ra xem thử.'); h.give('trangso', by, true); yield* h.read('trangso');
    if (h.has('a_kenhhai')) return; yield* t.say('saodai', 'Bạn lấy nó ra rồi hả. Tôi biết có ngày cũng có người thấy.', 'Tôi giữ cuộn băng của kênh hai, mà chưa từng mở lại.');
  }
  function* SAC(t, h, by) {
    if (h.got('acquysac') || h.has('mocap')) { t.pop(by, 'Bộ sạc trống rồi.'); return; }
    if (h.has('acvao')) { yield* t.say('saodai', 'Ắc quy chưa đầy. Gió yếu nên nó lên chậm lắm.', 'Có điện rồi thì cái máy thu băng cũng chạy được đó.'); return; }
    if (!h.got('acquy')) { t.pop(by, 'Đây là bộ sạc, chạy bằng quạt gió trên mái. Giờ đang bỏ không.'); return; }
    h.lose('acquy'); h.set('acvao', 'u_sac'); t.d.e.emit('cham', by, -1); yield* t.say('ban', 'Mình kẹp hai đầu dây vào ắc quy rồi. Kim đang nhích lên kìa.'); yield* t.say('saodai', 'Quạt gió quay chậm, phải chờ một lúc.', 'Mà có điện thì cái máy thu băng cũng chạy được. Cuộn kênh hai vẫn nằm trong đó.');
  }
  function* BANGHAI(t, h, by) {
    if (h.got('bang2')) { t.pop(by, 'Máy trống rồi, cuộn băng mình đang giữ.'); return; }
    if (!h.has('acvao')) { yield* t.say('toi', 'Máy thu băng này ghi lại kênh hai suốt ngày hôm đó. Mà giờ không có điện để mở.'); yield* t.say('saodai', 'Đừng tốn công. Nó tắt từ hôm đó tới giờ.'); return; }
    const n = yield* t.dial('saodai', 'Băng ghi cả ngày hôm đó. Bạn muốn nghe lúc mấy giờ?', 4, 1803); if (n < 0) return; t.d.e.emit('rotnuoc', by, -1);
    if (n !== 1803) {
      if (n === 1730) { yield* t.say('lam', 'Khoá tay lái. Tôi xuống trước.'); yield* t.say('toi', 'Đây là giọng ông Lâm lúc 17:30. Ông ấy nói y như tờ giấy dán trong buồng lái.'); }
      else if (n === 1758) yield* t.say('toi', 'Nghe như tiếng dù bung, mà nhiều lắm, mình đếm không kịp.');
      else if (n === 1806) { t.d.e.emit('no07', by, -1, 1); yield* t.wait(0.8); yield* t.say('saodai', 'Đó là tiếng nổ. Lúc đó tôi sợ quá nên tắt máy liền.'); }
      else if (n > 1806 && n < 1821) yield* t.say('saodai', 'Chỗ này tôi chưa nghe bao giờ. Mà nghe lưng chừng vầy không hiểu gì hết, tua lại sớm hơn đi.');
      else if (n > 1803 && n < 1806) yield* t.say('toi', 'Có người đang nói dở câu. Phải tua sớm hơn một chút.');
      else if (n % 100 > 59 || n > 2359) t.pop(by, 'Làm gì có giờ đó.'); else yield* t.say('toi', pick(['Lúc này chỉ có tiếng rè thôi.', 'Chỉ nghe tiếng sóng, không ai nói gì hết.', 'Không có gì. Mình phải biết đúng giờ mới được.']));
      return;
    }
    yield* t.say('saodai', 'Khúc này tôi biết. Hôm đó tôi nghe được nửa chừng rồi tắt.', 'Bảy năm nay tôi không dám nghe tiếp. Mấy bạn ngồi đây nghe với tôi được không?');
    const p = h.pt('dai', 6.2, 3.4); t.why('Sáo chưa từng dám nghe hết cuộn băng này'); yield* t.together('Ngồi nghe cùng Sáo', [[-70, 16], [74, 16], [-34, 58], [40, 58]].map(([x, y]) => ({x: p.x + x, y: p.y + y})), {secs: 1.6, r: 44});
    t.d.e.emit('chuong', by, -1); yield* t.wait(0.7); yield* t.say('bena', 'Ba ơi, ba! Con mượn máy bộ đàm trong buồng lái. Trong đó đâu có ai.', 'Con đang bay! Cái dù to lắm. Bà ngoại bay ở dưới con.', 'Con xuống trước rồi đợi ba.');
    t.d.e.emit('no07', by, -1, 1); t.emote('giat'); yield* t.wait(1); yield* t.say('saodai', 'Hôm đó tới đây là tôi tắt máy. Tôi cứ nghĩ con bé chết rồi.'); yield* t.say('toi', 'Bạn đừng tắt. Cứ để cuộn băng chạy tiếp đi.');
    for (let u = 0; u < 3.2; u += t.dt) yield; yield* t.say('bena', '…Con tới đất rồi! Ở đây có cát nữa. Ba đâu rồi?', 'Ba có nghe con không?'); yield* t.wait(0.8); t.emote('khoc', undefined, 3);
    yield* t.say('saodai', 'Con bé còn sống! Nó xuống được tới đất rồi.', 'Vậy mà bảy năm nay tôi không dám nghe thêm một chút nữa.'); h.answer('kenhhai'); t.find('kenh2'); yield* t.say('ban', 'Ông Lâm chỉ tìm thấy cái ba lô nên mới đắp mộ cho Bé Na. Chắc ông ấy chưa từng nghe cuộn băng này.');
    yield* t.say('saodai', 'Bạn đem cho ông ấy nghe đi. Ắc quy cũng đầy rồi, cầm luôn.'); h.give('bang2', by, true); h.give('acquysac', by); h.set('u_maybang');
  }
  // ---- The wood: air for a minute and a half, and a still that wants its three steps in the right order
  function* NOI(t, h, by) {
    if (h.has('hethoa')) { t.pop(by, 'Nồi nguội rồi.'); return; }
    if (!h.has('u_noix')) { h.set('u_noix'); yield* t.say('toi', 'Đây là nồi nấu hoa sữa, lửa vẫn còn cháy. Có cái ống đồng chạy về phía khách sạn.'); }
    const right = ['Dập lửa', 'Khoá ống hoa', 'Mở nước vào']; let left = [right[2], right[0], right[1]], ok = true;
    for (let k = 0; k < 3; k++) { const l = left, w = yield* h.pick('toi', ['Muốn tắt cái nồi này thì phải làm gì trước?', 'Rồi làm gì tiếp theo?', 'Còn một việc cuối cùng.'][k], l, l.indexOf(right[k])); t.d.e.emit(l[w] === right[0] ? 'xihoi' : 'rotnuoc', by, -1); if (l[w] !== right[k]) { ok = false; break; } left = l.filter((_, n) => n !== w); }
    if (!ok) { t.d.e.emit('xihoi', by, -1); t.d.e.emit('khackhoi', by, -1); h.air = Math.max(6, (h.air ?? 60) - 22); yield* t.say('ban', 'Hơi phụt ra mù mịt luôn! Làm sai thứ tự rồi, mà bình hơi thì sắp hết!'); return; }
    h.set('hethoa', 'u_noi'); t.d.e.emit('khackhoi', by, -1); yield* t.wait(0.8); yield* t.say('ban', 'Nồi tắt rồi! Khói đang tan dần kìa.'); yield* t.say('toi', 'Mình tháo mặt nạ ra được rồi. Từ giờ khách sạn không còn hoa sữa để cho khách ngủ nữa.');
  }
  function* HOI(t, h) {
    const ALL = 95; h.air = ALL; let bar = null;
    while (!h.has('hethoa')) {
      if (h.room() === 'rung') { bar ||= t.bar('Hơi trong bình', () => h.air / ALL, '#8fd8ff'); if (!t.held && !h.busy) h.air -= t.dt; if (h.air <= 0) { t.unbar(bar); bar = null; h.air = ALL; while (h.busy) yield; yield* t.say('ban', 'Hết hơi rồi… Mình mở mắt không nổi nữa…'); yield* h.bed('hoasua'); } }
      else { if (bar) t.unbar(bar); bar = null; h.air = Math.min(ALL, h.air + t.dt * 8); } yield;
    }
    if (bar) t.unbar(bar);
  }
  // ---- The beach: what twenty mounds are
  function* BAT(t, h, by) {
    if (yield* h.pick('ban', 'Kéo tấm bạt ra không?', ['Kéo ra, phải biết cho chắc', 'Khoan đã, mình chưa sẵn sàng'], 0)) return;
    t.d.e.emit('keotu', by, -1); yield* t.wait(1); h.set('laybat', 'u_bat'); t.d.e.emit('tinhday', by, -1); yield* t.wait(0.7); yield* t.say('ban', 'Là dù! Toàn là dù được gấp gọn, xếp thành từng chồng!'); yield* t.say('toi', 'Vậy đây không phải là mộ. Ông Lâm đứng từ xa nhìn thấy rồi quay đầu, chưa lần nào dám kéo tấm bạt lên.'); h.set('q_camqua'); h.answer('camqua');
    t.d.e.emit('goi', by, -1); yield* t.say('ban', 'Khoan đã, có mấy cái dù đang phồng lên kìa!');
    yield* h.fight('baidu', ['duhoang', 'duhoang', 'duhoang', 'duhoang', 'duhoang'], {text: 'Giật xuống đám dù hoang', why: 'Dù bỏ ngoài gió bảy năm, thấy người là chụp xuống'});
  }
  function* DU(t, h, by) {
    if (h.got('chot')) { t.pop(by, 'Có hai mươi cái dù gấp ngay ngắn, trong đó có hai cái cột chung với nhau.'); return; }
    yield* t.say('toi', 'Dù nào cũng ghi số ghế. Dù số 9 với số 10 cột chung, chắc là của Bé Na với Bà Ngoại.', 'Chốt dù thì có người tháo ra, xâu lại thành một xâu rồi.'); h.give('chot', by, true); h.give('daydu', by, true); h.set('u_dongdu'); t.d.e.emit('nhatdo', by, -1); yield* t.say('ban', 'Dù có bung thì chốt mới rời ra. Hai mươi cái chốt là hai mươi cái dù đã bung. Lấy luôn cuộn dây này đi.');
  }
  function* VONG(t, h, by) {
    if (h.has('daytha')) { t.pop(by, 'Dây cột chắc rồi, giờ mình leo xuống được.'); return; }
    if (!h.got('daydu')) { yield* t.say('toi', 'Vòng sắt này đóng vào đá, chắc để cột thuyền. Ngay bên dưới là miệng hang.', 'Nếu có sợi dây nào đủ dài thì mình leo xuống được.'); return; }
    h.lose('daydu'); h.set('daytha', 'u_vong'); t.d.e.emit('keotu', by, -1); yield* t.say('ban', 'Mình cột dây dù vào vòng sắt rồi. Dây này chắc lắm, leo xuống được đó.');
  }
  // ---- The cave: where everything comes back to
  function* THUYEN(t, h, by) {
    if (h.got('luoicua') || h.has('cuaxich')) { t.pop(by, 'Vé của khách vẫn còn nằm trên từng chỗ ngồi.'); return; }
    yield* t.say('toi', 'Chỗ ngồi nào cũng còn một tấm vé. Vậy khách đi đâu hết rồi?', 'Vé nào cũng dính sáp vàng. Để mình lật thử mặt sau.'); yield* h.read('vesau'); h.give('vesau', by, true);
    yield* t.say('ban', 'Sáo nói mấy đội tới trước lên thuyền là về được mà. Sao khách thì lại không về được?'); yield* t.say('toi', 'Mấy đội đó tới đây bằng cổng, giống tụi mình. Còn khách thì tới bằng chuyến 07.');
    yield* t.say('ban', 'Vậy là ông Lâm nói thật, ông ấy có thấy thuyền trống. Chỉ là ông ấy hiểu sai lý do thôi.'); yield* t.say('toi', 'Muốn đưa họ về thì chuyến 07 phải hạ cánh, ngay trong ngày đó.', 'Mà chiếc 07 thì gãy làm đôi ngoài bãi rồi…'); yield* t.say('ban', 'Dưới ghế thuyền có hộp đồ nghề. Trong đó có cái lưỡi cưa sắt còn bén lắm.'); h.give('luoicua', by); h.set('u_thuyen');
  }
  // ---- The hangar: a chain, a motor, and what the motor wakes up
  function* CUANHA(t, h, by) {
    if (h.has('cuaxich')) { t.pop(by, 'Xích đứt rồi, mà cửa nặng quá. Phải có mô tơ kéo mới lên.'); return; }
    if (!h.got('luoicua')) { t.d.e.emit('khoacua', by, -1); t.pop(by, 'Sợi xích này to bằng cổ tay, bắn cũng không đứt.'); return; }
    for (let k = 0; k < 3; k++) { t.d.e.emit('caycua', by, -1); yield* t.wait(0.55); } h.set('cuaxich'); h.lose('luoicua'); yield* t.say('ban', 'Cưa đứt xích rồi! Mà cái lưỡi cưa cũng cùn luôn.'); if (!h.has('mocap')) yield* t.say('toi', 'Cả đội đẩy mà cửa cũng không nhúc nhích. Hình như cửa này phải kéo bằng mô tơ.'); else yield* MOCUA(t, h, by);
  }
  function* MOTO(t, h, by) {
    if (h.has('mocap')) { t.pop(by, h.has('cuaxich') ? 'Mô tơ kéo xong rồi, còn nóng.' : 'Mô tơ có điện rồi. Xích còn giữ cửa lại.'); return; }
    if (!h.got('acquysac')) { yield* t.say('toi', h.got('acquy') ? 'Cái ắc quy này lắp vừa, mà nó hết điện rồi. Phải đem đi sạc đã.' : 'Đây là mô tơ kéo cửa, mà chỗ để ắc quy thì trống không. Có lẽ ông Lâm tháo ra để không ai mở được từ bên ngoài.'); return; }
    h.lose('acquysac'); h.set('mocap', 'u_hopmo'); t.d.e.emit('mayno', by, -1); yield* t.wait(0.7); yield* t.say('ban', 'Mô tơ chạy rồi! Đèn đường băng cũng sáng hết lên kìa!'); yield* t.say('toi', 'Khoan đã, trên cột đèn có mấy cái dù bị mắc lại. Hình như chúng thấy đèn nên tỉnh dậy rồi!');
    if (!(yield* h.fight('duong', ['duhoang', 'khanuot', 'duhoang', 'khanuot', 'duhoang', 'duhoang'], {text: 'Dọn đường băng', why: 'Đèn sáng làm chúng tỉnh dậy hết'}))) return; if (h.has('cuaxich')) yield* MOCUA(t, h, by); else yield* t.say('toi', 'Mô tơ chạy mà cửa vẫn không lên. Tại sợi xích còn giữ cửa lại.');
  }
  function* MOCUA(t, h) { const p = h.pt('duong', 12.5, 0.6); t.v.look = p; t.d.e.emit('mocua', p, -1); t.d.e.emit('keotu', p, -1); yield* t.wait(1.2); yield* t.say('ban', 'Cửa mở lên rồi! Bên trong có đèn sáng kìa.'); t.v.look = null; }

  // ==== Captain Lâm =====================================================================================
  function* NHA(t, h) {
    const d = t.d, at = h.pt('nha', 9.6, 5.2); if ((t.bag.lam || 0) > 2) { yield* XONG(t, h, at); return; } const lam = t.folk('colam', at.x, at.y, {kind: 'colam', name: 'Cơ Trưởng Lâm', fade: 0, speed: 80}); lam.a = -Math.PI / 2; lam.look = 'sau'; const plane = h.pt('nha', 9.6, 2.4);
    if (!h.has('gaplam')) {
      t.v.look = plane; yield* t.wait(1.6); yield* t.say('ban', 'Có máy bay kìa! Nguyên một chiếc 07 luôn!'); yield* t.say('toi', 'Mũi máy bay lấy ở cái xác cũ, còn cánh thì gò bằng mái tôn. Ông ấy ráp lại từng miếng, suốt bảy năm.'); h.answer('demdi'); h.set('q_mui'); h.answer('mui'); t.v.look = {x: lam.x, y: lam.y}; yield* t.wait(0.5); lam.look = undefined; lam.a = Math.PI / 2; t.emote('giat', [lam]); yield* t.wait(0.7);
      yield* t.say('lam', 'Quý khách đi xa quá rồi. Chỗ này không có trong chương trình tham quan.'); yield* t.say('toi', 'Ông ráp chiếc này lại để làm gì?'); yield* t.say('lam', 'Để đẩy nó qua cái đồng hồ kia, vào lại ngày 7 tháng 7. Cho con bé bay một vòng với tôi.', 'Bay một vòng thôi, trước 18:06 thì xuống. Mà bánh xe kẹt, tôi chưa dám cất cánh.');
      yield* t.say('ban', 'Rồi hai mươi người kia thì sao?'); yield* t.say('lam', 'Họ chết rồi. Ít ra ở trong ngày đó thì họ vẫn còn được ăn, được ngủ.', 'Tôi còn một chiếc thuyền, chìa khoá đây. Quý khách cứ về đi, và để yên cho ngày này.'); t.v.look = null;
      const k = yield* h.pick('lam', 'Ông Lâm chìa ra một chùm chìa khoá. Cầm lấy là về được tới nhà.', ['Không về, ông phải xem mấy thứ này', 'Cầm chìa khoá rồi đi về'], 0);
      if (k) { yield* IM(t, h, lam); return false; }
      h.set('gaplam'); yield* t.say('toi', 'Hai mươi người đó còn sống! Mình có đem bằng chứng theo đây.'); yield* t.say('lam', 'Quý khách đừng nói nữa. Đêm nào tôi cũng tự nói với mình như vậy, rồi thuyền nào cũng trống.', 'Tôi mời quý khách ra khỏi đây.');
    } else yield* t.say('lam', 'Tôi mời quý khách ra khỏi đây rồi mà.');
    t.gone(lam); if (!(yield* TRAN(t, h, at))) return false; yield* XONG(t, h, at);
  }
  // Leave it as it is: the party goes home, and at seven in the morning a child laughs in the corridor.
  function* IM(t, h, lam) {
    yield* t.say('toi', 'Vậy thì tụi mình về. Ông ở lại mạnh khoẻ.'); lam.a = -Math.PI / 2; lam.look = 'sau'; yield* t.say('lam', 'Cảm ơn quý khách. Chúc quý khách đi đường bình an.'); yield* t.lids(1, 1.6); t.d.e.emit('chuong', t.me, -1); yield* t.wait(1.2); yield* t.say('loaphong', 'Kính chào quý khách. Bây giờ là bảy giờ sáng.'); t.d.e.emit('cuoinho', t.me, -1); yield* t.wait(1);
    t.close('Cả đội về tới bờ bằng chiếc thuyền thứ hai. Trên đảo, bảy giờ sáng lại tới, hai mươi người lại thức dậy và không nhớ gì. Cuộn băng, xâu chốt dù và tấm vé vẫn nằm trong túi. Lần sau quay lại, cả đội sẽ đứng ngay trước cửa nhà chứa máy bay.', 'im', false); t.d.finish('thang');
  }
  // What he says, what in the pocket answers it, and what he says then.
  const CLAIMS = [
    {has: 'chot', say: ['Họ chết hết rồi! Tôi nghe tiếng nổ. Tôi thấy hai mươi cái gò ngoài bãi!'], ask: 'Ông ấy nói hai mươi người đã chết. Đưa cho ông ấy thứ gì?', *then(t) {
      yield* t.say('toi', 'Đây là hai mươi cái chốt dù. Dù có bung thì chốt mới rời ra. Mấy cái gò đó là dù khách gấp lại, ai cũng ký tên.'); yield* t.say('lam', 'Là dù sao? Không phải mộ?', 'Tôi chỉ đứng ở bìa rừng nhìn ra. Tôi chưa bao giờ dám lại gần.'); yield* t.say('ban', 'Tấm bảng đó ông cắm để cấm chính ông thôi. Ông lại gần một lần là biết rồi.'); yield* t.say('lam', 'Vậy sao thuyền nào ra khỏi sương cũng trống không?');
    }},
    {has: 'vesau', say: ['Thuyền ra khỏi sương là trống trơn! Chính mắt tôi thấy, sáu lần!'], ask: 'Ông ấy nói ra khỏi đảo là biến mất. Đưa cho ông ấy thứ gì?', *then(t) {
      yield* t.say('toi', 'Ông đọc mặt sau tấm vé đi. “Khách đi chuyến nào thì xuống từ chuyến đó.”'); yield* t.say('lam', 'Vậy là chuyến đó chưa xong…', 'Tôi là người lái, mà lúc 17:30 tôi bỏ máy bay nhảy xuống trước.'); yield* t.say('toi', 'Vì vậy họ mới kẹt. Chuyến 07 chưa hạ cánh, nên ai cũng phải quay lại đầu ngày.');
    }},
    {has: 'bang2', say: ['Hết ngày thì hết con bé! Tôi chỉ tìm thấy cái ba lô! Tôi lặn tới sáng!'], ask: 'Ông ấy nói Bé Na không còn. Đưa cho ông ấy thứ gì?', *then(t) {
      yield* t.say('toi', 'Đây là kênh hai lúc 18:03. Ông nghe đi, tiếng của Bé Na đó.'); t.d.e.emit('chuong', t.me, -1); yield* t.wait(0.6); yield* t.say('bena', 'Ba ơi, ba! Con đang bay! Con xuống trước rồi đợi ba.'); yield* t.wait(1); yield* t.say('bena', '…Con tới đất rồi. Ba đâu rồi?'); yield* t.wait(1.2);
    }}
  ];
  function* TRAN(t, h, at) {
    const d = t.d, r = h.H.rooms.nha, c = h.pt('nha', 10, 6.4); let n = Math.min(2, t.bag.lam || 0); h.lock = 'nha'; h.fell = false; for (const p of d.heroes) if (h.room(p) !== 'nha') h.gather('nha', 10, 8.4, [p]); h.write(); d.e.emit('dongcua', c, -1); d.e.emit('mayno', at, -1);
    const boss = d.chief('xelam', at.x + 60, at.y + 40), done = () => boss.yielded || boss.gone || h.fell; boss.spare = true; boss.stage = boss.due = n + 1; d.s.dg.stage = n + 1; boss.angry = n > 0; boss.wild = n === 2; boss.p.hp = Math.round(boss.p.maxHp * [1, 0.66, 0.33][n]);
    t.goal('Chặn chiếc xe kéo lại'); t.why('Ông ấy đang hoảng. Phải làm cho ông ấy dừng lại thì mới nghe mình nói');
    t.also((function* () { while (!done()) { if (n < 2) boss.p.hp = Math.max(boss.p.hp, Math.ceil(boss.p.maxHp * [0.655, 0.322][n])); yield; } })());
    const speech = function* () {
      const q = CLAIMS[n], all = [['chot', 'Xâu hai mươi cái chốt dù'], ['vesau', 'Mặt sau tấm vé'], ['bang2', 'Cuộn băng kênh hai'], ['sobac', 'Cuốn sổ nhận bạc']]; let list = shuffle(all); yield* t.say('lam', ...q.say);
      for (;;) {
        const k = yield* h.pick('toi', q.ask, list.map(o => o[1]), list.findIndex(o => o[0] === q.has)); if (list[k][0] === q.has) break;
        const [bad] = list.splice(k, 1); yield* t.say('lam', bad[0] === 'sobac' ? 'Tiền đó tôi không đụng tới. Đừng đem nó ra nói chuyện với tôi.' : 'Thứ đó thì liên quan gì tới chuyện này? Mời quý khách tránh ra!'); const w = d.wave(['duhoang', 'duhoang'], c, {lo: 80, hi: 220}); t.goal('Gỡ mấy cái dù rớt từ trên trần'); t.why('Đưa sai thứ rồi. Xử xong thì đưa thứ khác'); while (!h.fell && !d.done(w)) yield; if (h.fell) return;
      }
      yield* q.then(t); n++; t.bag.lam = n; h.write();
    };
    while (n < 2) {
      while (!done() && !boss.deaf) yield; if (!boss.deaf) break; yield* speech(); if (h.fell) break; boss.deaf = false; d.heal(0.4); t.goal(n === 1 ? 'Đánh tiếp cho tới khi ông ấy chịu nghe' : 'Đánh thêm một hồi nữa'); t.why(n === 1 ? 'Ông ấy khựng lại rồi. Còn hai điều nữa phải cho ông ấy thấy' : 'Còn một điều cuối cùng ông ấy phải nghe');
    }
    while (!done()) yield; if (!h.fell) { d.heal(0.6); yield* speech(); }
    if (h.fell) { d.boss = null; d.s.dg.boss = -1; d.s.dg.flags = 3; h.sweep(); h.lock = ''; h.write(); yield* h.bed('nga'); return false; }
    if (!boss.gone) { at.x = boss.p.x; at.y = boss.p.y; d.boss = null; d.s.dg.boss = -1; d.remove(boss); } h.sweep(); h.up(); return true;
  }
  function* XONG(t, h, at) {
    const d = t.d, c = h.pt('nha', 9.6, 5.4), lam = t.folk('colam', at.x, at.y, {kind: 'colam', name: 'Cơ Trưởng Lâm', act: 'so', fade: 0, speed: 90}); lam.a = Math.PI / 2; h.lock = ''; h.set('nghe'); t.goal(''); t.v.look = {x: at.x, y: at.y - 20}; yield* t.wait(1.6);
    yield* t.say('lam', 'Con bé gọi tôi. Vậy là nó còn sống.', 'Lúc đó tôi cũng ở trên đảo này. Tôi chỉ cần đi qua cánh rừng là gặp được nó.'); yield* t.say('ban', 'Tối đó ai cũng uống trà rồi ngủ. Sáng dậy thì lại là ngày 7 tháng 7, nên không ai kể được cho ông nghe.');
    yield* t.say('bodam', 'Tôi cũng có lỗi. Tôi có cuộn băng, mà tôi chỉ dám nghe một nửa.'); yield* t.say('lam', 'Tôi cũng vậy. Hai mươi cái dù nằm ngay đó mà tôi không dám lại gần.'); lam.act = 'dung'; yield* t.wait(0.6);
    yield* t.say('toi', 'Chuyến 07 phải hạ cánh trong ngày đó, thì ô “Tới nơi” mới được bấm. Ông lái được không?'); yield* t.say('lam', 'Lái được. Tôi tháo ráp nó bảy năm nay, con ốc nào tôi cũng thuộc.', 'Mà bánh xe bị kẹt, phải có tay quay mới hạ xuống được. Cái tay quay đó tôi tìm bảy năm rồi không ra.');
    yield* h.read('banve'); yield* t.say('toi', 'Tay quay… Có phải cái này không?'); t.d.e.emit('nhatdo', t.me, -1, 'tay'); t.emote('giat', [lam]); yield* t.wait(0.7); yield* t.say('lam', 'Ở đâu ra vậy?'); yield* t.say('ban', 'Chú Bảy ghế 14 đưa cho tụi mình. Chú là thợ máy, đi đâu chú cũng đem nó theo.');
    yield* t.say('lam', 'Anh Bảy ngủ ngay phòng số 2, cách phòng tôi có mấy bước.', 'Tôi sợ khách tỉnh dậy nên chưa bao giờ dám hỏi ai một câu.'); t.find('quay');
    yield* t.say('ban', 'Vậy mình đẩy chiếc này vào ngày đó luôn được không?'); yield* t.say('lam', 'Chiếc này chỉ chở được hai người. Muốn chở hết khách thì phải là chiếc 07 thật.', 'Trong ngày đó, chiều nào nó cũng cất cánh, mà ngồi ở ghế lái là người rơm. Lần này tôi sẽ ngồi vào chỗ đó.'); yield* t.say('toi', 'Còn cái thùng ở khoang hàng nữa, tới 18:06 là nó nổ.'); yield* t.say('lam', 'Phải đẩy nó xuống biển trước giờ đó. Mấy bạn lo cái thùng, còn tôi giữ tay lái.', 'Hôm đó tôi nhảy xuống trước. Lần này tôi ở lại tới cuối.');
    yield* t.say('bodam', 'Tôi không có thẻ nên không vào ngày đó được. Tôi mở kênh hai chờ ở đây.', 'Lần này tôi không tắt máy nữa đâu.'); t.v.look = null; h.set('xonglam');
    const k = h.pt('nha', 2, 0.4); lam.to = {x: k.x + 104, y: k.y + 44}; t.goal('Vào lại ngày 7 tháng 7'); t.why('Chuyến 07 phải hạ cánh thì hai mươi người mới về được');
    yield* t.together('Đứng trước đồng hồ, cùng vào ca', [[0, 40], [56, 72], [-52, 72], [24, 116]].map(([x, y]) => ({x: k.x + x, y: k.y + y})), {secs: 1.4, r: 42}); while (lam.to) yield; yield* t.say('lam', 'Bảy năm nay tôi toàn bấm cái này một mình.'); t.d.e.emit('chamcong', k, -1, 'vao'); yield* t.lids(1, 0.8); h.set('het'); yield* t.turn(6);
  }

  // ==== What flies and what drives ======================================================================
  Object.assign(MOBS, {
    duhoang: {name: 'Dù Hoang', hp: 44, r: 15, speed: 104, touch: 0, gold: 1, cost: 1, mass: 0.8, fly: true},
    xelam: {name: 'Cơ Trưởng Lâm', title: 'Người lái chuyến 07', hp: 1300, r: 32, speed: 100, touch: 10, gold: 40, mass: 0, big: 2}
  });
  for (const k of ['duhoang', 'xelam']) if (!Dungeon.KINDS.includes(k)) Dungeon.KINDS.push(k);
  Object.assign(Mob.prototype, {
    // An empty parachute on the wind: it drifts until it hangs over somebody, folds, and comes down over their head. Then it lies there and can be hit.
    *duhoang() {
      const p = this.p, d = this.d;
      for (;;) {
        yield* this.approach(70, {los: false, max: roll(1.6, 2.8)}); if (this.far() > 190 || !(yield* this.token())) { yield* this.kite(60, 150, roll(0.3, 0.8)); continue; }
        const h = this.target(); if (!h) { this.free(); yield* this.rest(0.3); continue; } const v = d.speedOf(h), q = d.inside(h.x + v.x * 0.22, h.y + v.y * 0.22, 14); this.mark({k: 'circle', x: q.x, y: q.y, r: 50, d: 0.72}); const x0 = p.x, y0 = p.y; this.up = true;
        yield* this.pose(ACT.wind, 0.72, k => { const u = Math.min(1, k * 1.25); p.x = x0 + (q.x - x0) * u; p.y = y0 + (q.y - y0) * u; }); this.up = false; for (const o of d.circle(this, p.x, p.y, 50, 13, 10)) o.slowTime = Math.max(o.slowTime || 0, 1.5); d.e.emit('khanrot', p, this.slot); yield* this.pose(ACT.strike, 0.3); this.free(); yield* this.stun(1.15);
      }
    },
    // A man in an old aircraft tug, in his own shed. He does not want to hurt anybody, he wants them out: headlight, ramming, flares, the wind of the propeller.
    *xelam() {
      const p = this.p, d = this.d; yield* this.intro(1.7);
      for (;;) {
        const s = this.stage, move = this.swear('tong') || this.choose({tong: 3.2, pha: 2, phao: 2.6, quat: s > 1 ? 2.6 : 1.2, khoi: s > 1 ? 2 : 0, keo: s > 2 ? 3 : 0});
        if (move === 'tong') yield* this.ram(1 + s); else if (move === 'pha') yield* this.beam(); else if (move === 'phao') yield* this.flares(3 + s * 2); else if (move === 'quat') yield* this.gust(s > 1 ? 3 : 2); else if (move === 'khoi') yield* this.smoke(2 + s); else yield* this.hook();
        yield* this.rest(this.angry ? 0.5 : 0.8);
      }
    },
    // Straight at somebody. Whoever stands before a wall makes him run into it: that is when he can be hurt.
    *ram(n) {
      const p = this.p, d = this.d; for (let k = 0; k < n; k++) { const a = yield* this.aim(k ? 0.5 : 0.8, 760, this.r + 6, {wall: true}); d.e.emit('huc', p, this.slot); const wall = yield* this.dash(a, 600, 760, 18, {knock: 90, breaks: true}); if (wall) { d.e.emit('dap', p, this.slot); if (k === n - 1) { d.crack(this, 34, true); yield* this.stun(1.5); return; } yield* this.wait(0.3); } }
    },
    // Full beam: it blinds, and it hardly hurts.
    *beam() { const p = this.p, d = this.d; for (let k = 0; k < 2; k++) { const a = this.toward(); this.mark({k: 'cone', x: p.x, y: p.y, a, r: 420, w: 0.42, d: 0.75}); yield* this.pose(ACT.wind, 0.75, () => this.face(a)); for (const h of d.cone(this, p.x, p.y, a, 420, 0.42, 9, 20)) h.slowTime = Math.max(h.slowTime || 0, 1.4); d.e.emit('chop', p, this.slot); yield* this.pose(ACT.strike, 0.3); } },
    // Distress flares, thrown by somebody who has never called for help with them.
    *flares(n) {
      const p = this.p, d = this.d; d.shout('lam', pick(['Tránh xa máy bay ra!', 'Quý khách lùi lại cho!'])); yield* this.pose(ACT.wind, 0.5, () => this.face(this.toward()));
      for (let k = 0; k < n; k++) { const h = pick(d.standing()), q = h && k % 3 !== 2 ? d.inside(h.x + roll(-46, 46), h.y + roll(-40, 40), 20) : d.inside(p.x + roll(-330, 330), p.y + roll(-200, 200), 20); d.lob(this, q.x, q.y, 58, 1 + k * 0.05, 13, () => d.burn(q.x, q.y, 46, 2.2, this)); d.e.emit('ban', p, this.slot); yield* this.wait(0.2); } yield* this.pose(ACT.strike, 0.3);
    },
    // The propeller: wind in every second column of the shed, then in the ones between.
    *gust(n) {
      const d = this.d, r = this.shed; if (!r) { yield* this.beam(); return; } const cols = 10, w = (r.X1 - r.X0) / cols, top = i => r.Y0 + (i > 2 && i < 7 ? 3.1 * T : 8); d.shout('lam', pick(['Mở máy! Đứng ra khỏi cánh quạt!', 'Gió đó, bám chắc vào!'])); d.e.emit('mayno', {x: (r.X0 + r.X1) / 2, y: r.Y0 + 150}, -1);
      for (let k = 0, odd = Math.random() < 0.5 ? 1 : 0; k < n; k++, odd = 1 - odd) { const t = k ? 0.95 : 1.25; for (let i = odd; i < cols; i += 2) { const x = r.X0 + (i + 0.5) * w, u = top(i); this.mark({k: 'spear', x, y: u, a: Math.PI / 2, l: r.Y1 - u, r: w / 2 - 6, d: t}); } const me = odd; d.later.push({t, run: () => { if (this.gone || this.deaf) return; for (let i = me; i < cols; i += 2) { const u = top(i); d.lane(this, r.X0 + (i + 0.5) * w, u, Math.PI / 2, r.Y1 - u, w / 2 - 8, 12, 110); } d.e.emit('vung', this.p, this.slot); }}); yield* this.pose(ACT.wind, t); yield* this.pose(ACT.strike, 0.15); }
    },
    // The scent he has used on everybody for seven years: it does not hurt, it makes the legs heavy.
    *smoke(n) { const d = this.d; yield* this.pose(ACT.wind, 0.6); for (let k = 0; k < n; k++) { const h = pick(d.standing()); if (!h) break; const q = d.inside(h.x + roll(-90, 90), h.y + roll(-70, 70), 30); this.d.mark({k: 'goo', x: q.x, y: q.y, r: 74, d: 5.5}); d.e.emit('xihoi', q, -1); yield* this.wait(0.18); } yield* this.pose(ACT.strike, 0.25); },
    // The tow cable: caught on the hook, pulled up to the bumper. Then he drives.
    *hook() { const p = this.p, d = this.d, a = yield* this.aim(0.7, 460, 14, {wall: true}); d.e.emit('vung', p, this.slot); const l = d.lane(this, p.x, p.y, a, d.reach(p, a, 460, 8), 14, 8, 0); for (const h of l) d.push(h, a + Math.PI, Math.max(0, gap(h, p) - this.r - 40)); yield* this.pose(ACT.strike, 0.35); if (l.length) yield* this.ram(1); },
    // A round is over: he stands still and puts his hands over his ears. The script opens them again (deaf = false).
    *xelamStage() { const p = this.p, d = this.d, r = this.shed; if (r) yield* this.leap((r.X0 + r.X1) / 2, r.Y0 + 5.2 * T, 0.8); this.deaf = true; this.guarded = true; d.hush(); while (this.deaf) { p.act = ACT.stun; p.at = 0.5; this.vx = this.vy = 0; yield; } this.guarded = false; d.crack(this, 45, true); yield* this.stun(2.2); }
  });
  Object.defineProperty(Mob.prototype, 'shed', {get() { return Explore.HOUSES.dao6?.rooms.nha; }});

  // ==== The ground, and part 6 ===========================================================================
  Places.MAKE.dao6 = () => Explore.board('dao6', 'dao6'); Land.LANDS.dao6 = {name: 'Hòn Đảo, Bảy Năm Sau', theme: 'dao6', trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true};
  // What is carried over from the guesthouse: what was found out, and what can still be used.
  const KEEP = ['kim', 'the2', 'vesap', 'sat', 'tay', 'matna', 'xeng', 'mausap'];
  S.dao6 = function* (t, d) {
    const had = String(t.bag.x || '').split(',').filter(Boolean); if (!had.includes('sang6')) t.bag.x = [...had.filter(w => /^[adq]_/.test(w) || w.startsWith('i_') && KEEP.includes(w.slice(2))), 'sang6'].join();
    const h = new Explore.House(t, d, 'dao6'), B = h.H.bed; for (const k of ['kim', 'the2', 'vesap', 'sat', 'tay', 'matna']) h.set('i_' + k); h.gather(B.room, B.x, B.y);
    const p = h.pt('dai', 6.2, 3.4), sao = t.folk('saodai', p.x, p.y - 4, {kind: 'saodai', name: 'Sáo', fade: 0}); sao.a = Math.PI / 2; t.also(HOI(t, h)); yield* t.wait(1.2); d.e.emit('gio', t.me, -1);
    if (h.has('ngoai')) { yield* t.lids(0, 0.9); yield* t.say('ke', 'Vẫn là chỗ vách đá ngoài khách sạn. Đồ trong túi với cuốn sổ vẫn còn đủ.'); }
    else {
      yield* t.lids(0, 1.1); yield* t.say('ban', 'Ra tới ngoài rồi. Vậy là đường hầm này thông thẳng ra vách đá.'); yield* t.say('toi', 'Ngoài này là bảy năm sau rồi. Trời sắp tối, mà sao có ai thắp sẵn cây đèn bão ở đây vậy?'); yield* t.say('ban', 'Dưới đất có dấu ủng, chắc là của ông Lâm. Đêm nào ông ấy cũng đi lối này, mà ông ấy đi đâu vậy?'); h.ask('demdi');
      yield* t.say('bodam', 'A lô, nghe rõ không? Tôi ở trong chòi đài, ngay phía trên vách đá.'); yield* t.say('toi', 'Ông Lâm nói thuyền chở khách ra khỏi sương là trống trơn. Hôm qua bạn có thấy vậy không?'); yield* t.say('bodam', 'Tôi đứng trên tháp, chỉ thấy thuyền đi vào trong sương. Trong sương có gì thì tôi không thấy được.');
      yield* t.say('ban', 'Vậy hai mươi người đó giờ ở đâu? Không lẽ họ chết hết thật rồi sao?'); h.ask('thuyentrong'); h.ask('chethet'); yield* t.say('toi', 'Chưa biết. Ông Lâm cũng chỉ thấy có một chiếc thuyền trống. Mình phải tự đi coi.'); h.set('ngoai');
    }
    yield* h.run();
  };

  // ==== 7 · Buổi Sáng Cuối Cùng ===========================================================================
  // The guesthouse once more, by day, with nobody to hide from: the one with the lamp walks along without his mask. What put
  // everybody to sleep (the big pot, the pipe into every room) wakes them, and he has to say it to their faces.
  Object.assign(ITEMS, {gao: {name: 'Bao gạo', means: 'Lấy trên kệ bếp. Đủ nấu cho hai mươi người.'}, hanh: {name: 'Rổ hành tím', means: 'Ông Lâm để dành làm cơm chiên cho Bé Na.'}, moheo: {name: 'Miếng mỡ heo', means: 'Lấy trong kho lạnh. Để phi hành.'}});
  ASKS.tranh = {q: 'Nội quy ghi: gặp con bé thì tránh đi. Vì sao phải tránh?', a: 'Ông Lâm viết cho chính ông. Gặp mặt con rồi thì ông không nỡ để nó lên máy bay.'}; DOCS.noiquy.ask = 'tranh';
  Saga.CLUES.dao.push({id: 'noithat', name: 'Lời khai của ông Lâm', means: 'Ông nhận tiền để xuống trước. Đêm trước mới biết có khách, nên xin đủ dù.', where: 'Phòng ăn'});
  const NEED = [['gao', 'gạo'], ['hanh', 'hành tím'], ['moheo', 'mỡ']], phong = (n, x) => [['cuaphong', x, 0, {look: 'cua' + n, if: '!cuamo', act: 'Gõ cửa phòng số ' + n, pop: 'Không ai trả lời, chỉ nghe tiếng ngáy. Trà tối qua làm họ ngủ say quá.'}], ['cuaphong', x, 0, {look: 'cua' + n, open: 1, if: 'cuamo', act: 'Nhìn vào phòng số ' + n, pop: 'Giường nào cũng trống rồi. Khách kéo nhau đi ăn cháo hết.'}]];
  Explore.house('sang', {
    name: 'Buổi Sáng Cuối Cùng', start: 'nv', bed: {room: 'nv', x: 4.4, y: 3},
    rooms: {
      nv: {name: 'Phòng Nhân Viên', w: 9, h: 5, look: 'nhanvien', things: [
        ['bangtruc', 1.3, 0, {act: 'Đọc bảng trực', pop: 'Bảng trực ghi: “Khách ngủ thì để khách ngủ”. Hôm nay mình phải làm ngược lại.'}], ['bangchia', 3.2, 0, {trong: 1, act: 'Xem bảng chìa khoá', pop: 'Móc nào cũng trống. Ông Lâm mở khoá hết mấy phòng khách rồi.'}],
        ['dongho', 5.2, 0, {act: 'Xem đồng hồ', pop: 'Đồng hồ chấm công ghi ngày 7 tháng 7. Mình vừa bấm VÀO CA ở nhà chứa máy bay.'}], ['locker', 7, 0, {so: 2, act: 'Xem tủ số 2', pop: 'Đây là tủ của Người Soát Vé. Bên trong toàn vụn giấy tròn, chắc là từ mấy cái lỗ bấm trên vé.'}],
        ['locker', 8, 0, {so: 1, act: 'Xem tủ số 1', pop: 'Ông Lâm treo áo choàng với mặt nạ vào tủ rồi. Hôm nay ông ấy không che mặt nữa.'}], ['caudao', 6.4, 0, {act: 'Xem cầu dao', pop: 'Cầu dao đang bật. Đừng đụng vào thì hơn.'}],
        ['banviec', 1, 3, {if: '!nau', act: 'Xem bàn', pop: 'Có hộp cơm chiên còn nóng với rổ hành tím. Hộp cơm này ông Lâm làm cho Bé Na.'}], ['banviec', 1, 3, {id: 'rohanh', if: 'nau !u_rohanh', act: 'Lấy rổ hành tím', get: 'hanh'}], ['banviec', 1, 3, {if: 'u_rohanh', act: 'Xem bàn', pop: 'Còn hộp cơm chiên với hai đôi đũa, một đôi của con nít.'}],
        ['ghean', 3.6, 3.6, {quay: 'w'}], ['thungrac', 8, 4, {act: 'Xem thùng rác', pop: 'Toàn tờ lịch ngày 7 tháng 7. Ông Lâm nói ngày mai sẽ không có tờ nào nữa.'}]
      ]},
      hl: {name: 'Hành Lang', w: 30, h: 4, look: 'hanhlang', things: [
        ['cuaphong', 2.5, 0, {look: 'cua5', open: 1, act: 'Nhìn vào phòng số 5', pop: 'Phòng này không có giường. Bé Na hay vào đây vẽ lên tường.'}], ...phong(2, 12.5), ...phong(1, 17.5), ['khung', 5, 0, {act: 'Xem ảnh', pop: 'Người đứng đầu hàng nhân viên bị khoét mất mặt. Giờ mình biết đó là ông Lâm rồi.'}], ['tranhtau', 10, 0, {act: 'Xem tranh', pop: 'Tranh vẽ chiếc máy bay hai cánh quạt, bên dưới ghi số 07. Chiều nay mình lại lên chiếc này.'}],
        ['loatuong', 15, 0, {act: 'Nghe loa', pop: 'Loa im re. Người đọc loa đang đi chung với mình mà.'}], ['giaydan', 21.2, 0, {act: 'Sờ tường', pop: 'Sau lớp giấy này là phòng số 6, phòng của ông Lâm.'}],
        ['cuavehl', 24.6, 0, {id: 'tuong', if: '!thung', act: 'Xem Lối Ra', run: DAPTUONG}], ['tuongdo', 24.6, 0, {if: 'thung', look: 'do'}], ['xeday', 7, 2.4, {act: 'Xem xe đẩy', pop: 'Trên xe có hai mươi cái tách úp sẵn, chờ rót trà. Hôm nay không ai rót nữa.'}], ['xeday', 18.6, 3.2, {act: 'Xem xe đẩy', pop: 'Khăn ấm xếp ngay ngắn trên xe. Mình ngửi thử thì thấy toàn mùi hoa sữa.'}]
      ]},
      p3: {name: 'Phòng Số 3', w: 10, h: 6, look: 'phong', things: [
        ['giuong', 0, 0, {gia: 1, act: 'Xem giường số 9', pop: 'Dưới chăn vẫn là cái gối. Bé Na dậy từ sớm rồi trốn mất.'}], ['giuong', 2, 0, {id: 'giuong10', if: '!nau !daybangoai', who: 'bacu', act: 'Đưa chai dầu gió cho bà', run: NGOAI}], ['giuong', 2, 0, {if: 'daybangoai', act: 'Xem giường số 10', pop: 'Bà Ngoại dậy là xếp chăn liền, vuông vức như mới.'}],
        ['giuong', 6, 0, {if: '!thuc', who: 'khache', act: 'Lay khách ghế 11', pop: 'Người này ngủ say quá, lay cỡ nào cũng không dậy.'}], ['giuong', 6, 0, {if: 'thuc', act: 'Xem giường', pop: 'Giường trống rồi. Chăn còn ấm.'}],
        ['giuong', 8, 0, {id: 'tin7', if: '!thuc', who: 'khachb', act: 'Lay khách ghế 12', run: TIN7}], ['giuong', 8, 0, {if: 'thuc', act: 'Xem giường số 12', pop: 'Anh Tín đem cuốn vở theo rồi, không giấu dưới gối nữa.'}],
        ['tudau', 1, 0, {act: 'Xem tủ đầu giường', pop: 'Hộp sáp có đủ mười hai cây. Ông Lâm trả cây màu vàng lại rồi.'}], ['tudau', 7, 0, {}], ['tuao', 9, 3, {act: 'Mở tủ', pop: 'Trong tủ có cái áo mưa con nít. Trời hôm nay nắng, chắc không cần tới.'}], ['chaucay', 0, 5, {}], ['khung', 4.6, 0, {act: 'Xem khung ảnh', pop: 'Khung ảnh có hình lại rồi. Trong hình là Bé Na với ông Lâm.'}]
      ]},
      p4: {name: 'Phòng Số 4', w: 12, h: 6, look: 'phong', things: [
        ['giuong', 1, 0, {}], ['giuong', 3, 0, {act: 'Xem giường', pop: 'Đây là giường của mình. Hôm nay không ai phải nằm đây nữa.'}], ['giuong', 6, 0, {}],
        ['giuong', 8, 0, {id: 'soat7', if: '!w_soatve', who: 'soatve', act: 'Gọi Người Soát Vé', run: SOAT}], ['giuong', 8, 0, {if: 'w_soatve', act: 'Xem giường', pop: 'Người Soát Vé dậy rồi. Dưới gối ông ấy còn tấm vé của mình.'}],
        ['tudau', 2, 0, {}], ['tudau', 7, 0, {act: 'Xem nội quy', doc: 'noiquy'}], ['cuaso', 5.1, 0, {act: 'Xem tranh', pop: 'Bức tranh sáp này mình thấy ngay ngày đầu tiên. Hồi đó mình còn tưởng là cửa sổ.'}], ['tuao', 0, 3, {act: 'Mở tủ', pop: 'Trống trơn. Hôm nay mình không cần núp nữa.'}], ['tulanh', 11, 3, {act: 'Mở tủ lạnh', pop: 'Vẫn là bốn chai nước xếp thẳng hàng.'}],
        ['bantiep', 6, 3, {act: 'Xem phiếu góp ý', pop: 'Tờ phiếu còn trống. Mình viết: “Khách sạn sạch, mà không có lối ra. Nên sửa lại”.'}], ['chaucay', 0, 5, {}], ['vali', 8, 5, {}]
      ]},
      hln: {name: 'Hành Lang Nhân Viên', w: 16, h: 4, look: 'nhanvien', things: [
        ['ongnuoc', 5.6, 0, {act: 'Xem ống nước', pop: 'Ống này chạy xuống hầm. Áp tai vào thì nghe tiếng nước chảy.'}], ['guongtuong', 10.6, 0, {act: 'Soi gương', pop: 'Dưới gương có tấm bảng ghi: “Nhân viên nhớ cười”. Ông Lâm nhìn vào gương mà không cười nổi.'}],
        ['xeday', 6.5, 2.6, {act: 'Xem xe đẩy', pop: 'Trên khay có khắc chữ “Phòng 6: sữa nóng”. Ly sữa đó ông Lâm để dành cho Bé Na.'}], ['thungrac', 0, 3, {act: 'Xem thùng rác', pop: 'Có cả một bao bã trà hoa sữa.'}]
      ]},
      bep: {name: 'Nhà Bếp', w: 11, h: 6, look: 'gach', things: [
        ['bepga', 1, 0, {id: 'noi7', act: 'Xem bếp', run: BEP}], ['chaurua', 3, 0, {act: 'Xem bồn rửa', pop: 'Bồn rửa rộng lắm, đổ cả nồi nước vào cũng được.'}],
        ['kebep', 5, 0, {id: 'kegao', if: '!nau', act: 'Xem kệ', pop: 'Trên kệ có gạo, nước mắm với mấy hũ trà hoa sữa.'}], ['kebep', 5, 0, {id: 'baogao', if: 'nau !u_baogao', act: 'Lấy bao gạo', get: 'gao'}], ['kebep', 5, 0, {if: 'u_baogao', act: 'Xem kệ', pop: 'Trên kệ còn nước mắm với mấy hũ trà hoa sữa.'}],
        ['ongnuoc', 7.4, 0, {id: 'ongdong', act: 'Xem ống đồng', run: ONG}], ['thangdo', 9.8, 0, {id: 'thang7', act: 'Xem thang đồ ăn', run: NA7}], ['bananai', 4, 3, {act: 'Xem bàn bếp', pop: 'Trên bàn có dao với thớt. Chỗ này đủ cho mấy người đứng nấu chung.'}], ['tulon', 10, 4, {act: 'Mở tủ', pop: 'Tủ này toàn sữa tươi. Sáng nào ông Lâm cũng hâm một ly cho Bé Na.'}], ['thungrac', 0, 5, {}]
      ]},
      lanh: {name: 'Kho Lạnh', w: 7, h: 5, look: 'lanh', things: [
        ['cucda', 3, 1, {act: 'Xem khối nước đá', pop: 'Chìa phòng số 1 vẫn đông cứng trong đó. Hôm nay mình không cần tới nó nữa.'}], ['tulon', 0, 0, {if: '!nau', act: 'Mở tủ đông', pop: 'Trong tủ có cá, thịt với một miếng mỡ heo. Gói nào cũng ghi ngày 7 tháng 7.'}], ['tulon', 0, 0, {id: 'tumo', if: 'nau !u_tumo', act: 'Lấy miếng mỡ heo', get: 'moheo'}], ['tulon', 0, 0, {if: 'u_tumo', act: 'Mở tủ đông', pop: 'Còn cá với thịt. Gói nào cũng ghi ngày 7 tháng 7.'}],
        ['kien0', 6, 0, {id: 'banh7', act: 'Xem thùng bánh', run: function* (t, h, by) { t.pop(by, 'Bánh kem ghi “Đừng ăn. Của Na”. Có sáu cây nến.'); if (h.sang?.lam && h.room() === Explore.roomAt(h.H, h.sang.lam)) yield* t.say('lam', 'Sinh nhật nó tôi không về kịp. Tôi mua bù, mà ngày nào cũng không dám đem ra.'); }}], ['kien1', 6, 3, {}]
      ]},
      an: {name: 'Phòng Ăn', w: 12, h: 6, look: 'phong', things: [
        ['bananai', 2, 2, {act: 'Xem bàn ăn', pop: 'Hai mươi bộ chén đũa xếp sẵn trên bàn. Mấy bữa trước không ai ngồi ăn hết.'}], ['bananai', 7, 2, {id: 'ban7', act: 'Xem thẻ tên', pop: 'Hai thẻ của ông bà Tám bị gạch, viết đè lên bằng bút sáp: “Na” với “Ngoại”.'}], ['ghean', 1.5, 2.8, {quay: 'e'}], ['ghean', 5.35, 2.8, {quay: 'w'}], ['ghean', 10.55, 2.8, {quay: 'w'}],
        ['khung', 3, 0, {act: 'Xem thực đơn', pop: 'Thực đơn ghi canh chua, cá kho, trà hoa sữa. Ai đó gạch món trà rồi.'}], ['tranhtau', 9, 0, {act: 'Xem đồng hồ', look: 'gio', pop: 'Đồng hồ vẫn chạy. Số 18:06 bị khoanh đỏ, là giờ cái thùng nổ.'}], ['chaucay', 0, 5, {}], ['tudau', 11, 5, {act: 'Xem khăn ăn', pop: 'Khăn ăn xếp hình chiếc thuyền. Có một cái xếp hình máy bay.'}]
      ]}
    },
    doors: [
      ['c4', 'p4', 11.4, 'hl', 7, 'n', cua('cua4')], ['c3', 'hl', 7.5, 'p3', 5, 'n', cua('cua3')], ['cnv', 'hl', 28.2, 'nv', 4.5, 'n', cua('cuanv')], ['nvh', 'nv', 2.5, 'hln', 2, 'e', {}], ['cb', 'hln', 3, 'bep', 5.5, 'n', cua('cuago')], ['cl', 'bep', 6.5, 'lanh', 3.5, 'n', cua('cuasat')], ['ca', 'an', 3, 'bep', 3, 'e', {}]
    ],
    plan: {p4: [2, 15.4, 9, 4], hl: [0, 12, 31, 3], p3: [5, 8, 5, 4], nv: [26.4, 8, 5, 4], hln: [31.4, 8, 14.6, 4], an: [26, 3.8, 5.4, 4], bep: [31.4, 3.8, 5, 4], lanh: [32.4, 0, 4, 3.6]},
    path: ['giuong10:nau', 'noi7:dotra', 'baogao', 'rohanh', 'tumo', 'noi7:chao', 'ongdong:thuc', 'soat7:w_soatve', 'ban7:noixong', 'thang7:gapna', 'tuong:thung'],
    // What to do, and what for. Never where.
    goal(h) {
      if (!h.has('nau')) return ['Đánh thức Bà Ngoại', 'Phải có một người dậy trước, rồi mới gọi được những người còn lại'];
      if (!h.has('chao')) return ['Nấu một nồi cháo hành', 'Bà Ngoại cần gạo, hành tím, mỡ và một cái nồi thật lớn'];
      if (!h.has('thuc')) return ['Đưa mùi cháo vào từng phòng khách', 'Cửa phòng nào cũng đóng nên khách không ngửi thấy gì'];
      if (!h.has('w_soatve')) return ['Đánh thức Người Soát Vé', 'Mùi cháo không gọi được ông ấy dậy'];
      if (!h.has('noixong')) return ['Nghe ông Lâm nói với khách', 'Mọi người dậy đủ rồi. Ông ấy muốn nói sự thật cho họ biết'];
      if (!h.has('gapna')) return ['Tìm Bé Na', 'Con bé vẫn trốn trong khách sạn, mà chiều nay phải lên máy bay'];
      return ['Mở đường ra cho mọi người', 'Khách sạn này không có lối ra, vì có người xây tường bít lại'];
    },
    scenes: [
      {id: 'cuap3', in: 'hl', if: '!nau', *run(t, h) { yield* den(t, h, 'hl'); yield* t.say('lam', 'Phòng số 3 ở đằng kia. Mấy bạn vào gọi má tôi giùm, tôi đứng ngoài này.'); yield* t.say('ban', 'Sao ông không vào? Bà là má vợ của ông mà.'); yield* t.say('lam', 'Vì là má nên tôi mới không dám vào. Tôi chưa biết phải nói với má làm sao.'); }},
      {id: 'bepmo', in: 'bep', if: 'nau', *run(t, h) { yield* t.say('bangoai', 'Bếp sạch quá ta. Mà sao có mỗi cái nồi này là lớn, lại nấu đầy trà trong đó?'); yield* t.say('ban', 'Trà đó uống vô là ngủ mê luôn, bà ơi. Mình phải đổ đi mới nấu cháo được.'); }},
      {id: 'cho', in: 'an', if: 'thuc !w_soatve', *run(t) { yield* t.say('ban', 'Ai cũng xuống đây ăn cháo rồi. Mà hình như còn thiếu một người.'); yield* t.say('lam', 'Thiếu Người Soát Vé. Chờ đủ mặt rồi tôi nói một lần cho mọi người nghe.'); }},
      {id: 'noi', in: 'an', if: 'thuc w_soatve', run: KHAI},
      {id: 'cuoi7', in: 'bep', if: 'noixong', *run(t, h) { t.d.e.emit('cuoinho', h.pt('bep', 9.8, 0.4), -1); yield* t.wait(0.8); yield* t.say('ban', 'Có tiếng con nít cười. Hình như ở trong tường, giống hôm trước.'); }}
    ]
  });
  // Where the people of the house are: she at the stove, the guests round the tables, and all of them at the wall in the end.
  const TABLE = [['khacha', 2.4, 1.75], ['khachd', 3.5, 1.75], ['khachc', 4.6, 1.75], ['khachf', 7.4, 1.75], ['khachg', 8.5, 1.75], ['khache', 9.6, 1.75], ['khachb', 1.3, 2.7, 0], ['khachc', 5.75, 2.7, Math.PI], ['khache', 10.75, 2.7, Math.PI]], WALL = [['khachd', 23.1, 1.5], ['khachg', 22.2, 2.5], ['khacha', 26.2, 1.4], ['khachf', 27.1, 2.4], ['khachb', 21.4, 1.6]];
  const NAMES = {khacha: 'Cô Thu', khachb: 'Tín', khachd: 'Chú Bảy', khachf: 'Ông Quý', khachg: 'Phát'}, person = (t, h, room, kind, x, y, o = {}) => { const p = h.pt(room, x, y), f = t.folk(kind, p.x, p.y, {kind, name: NAMES[kind] || '', fade: 0, speed: 130, ...o}); f.a = o.a ?? Math.PI / 2; return f; };
  const conductor = (t, h, room, x, y) => person(t, h, room, 'soatve', x, y, {sheet: 'q', name: 'Người Soát Vé', big: true});
  function XEP(t, h) {
    const q = h.sang; for (const f of q.set) t.gone(f); q.set = []; const put = f => { q.set.push(f); return f; };
    q.ngoai = h.has('nau') ? put(person(t, h, 'bep', 'bacu', ...(h.has('noixong') ? [8.7, 1.9] : [3.7, 1.75]), {name: 'Bà Ngoại'})) : null; if (q.ngoai && !h.has('noixong')) q.ngoai.a = Math.PI;
    q.soat = h.has('w_soatve') ? put(h.has('gapna') ? conductor(t, h, 'hl', 25.6, 2.7) : conductor(t, h, 'an', 1.5, 4.5)) : null;
    q.ban = !h.has('thuc') ? [] : (h.has('gapna') ? WALL : TABLE).map(([k, x, y, a]) => put(person(t, h, h.has('gapna') ? 'hl' : 'an', k, x, y, a === undefined ? {} : {act: 'ngoi', look: 'ben', a})));
  }
  // Captain Lâm walks along: through the same door a moment later. Into room 3 he does not go before he is called.
  function* THEO(t, h) {
    const f = h.sang.lam, at = {x: 0, y: 0}; let late = 0, still = 0, spot = null;
    for (;; yield) {
      if (h.sang.hold) { f.follow = null; continue; } const room = h.room(); f.follow = null; if (!room || room === 'p3' && !h.has('nau')) continue;
      if (Explore.roomAt(h.H, f) === room) {
        if (Math.hypot(t.me.x - at.x, t.me.y - at.y) > 6) { at.x = t.me.x; at.y = t.me.y; still = 0; spot = null; } else if ((still += t.dt) > 0.35 && (!spot || still > 1 && t.d.heroes.some(p => Math.hypot(p.x - f.x, p.y - f.y) < 44))) { spot = beside(t, h, room); still = 0.36; }
        f.near = spot ? 9 : 96; f.follow = spot || t.me; late = 0; continue;
      }
      if (t.v.look || (late += t.dt) < 0.7) continue; vao(t, h, room); spot = null; at.x = 0;
    }
  }
  // Where he stands while they stand: next to them, not in the middle of them and not before what they look at.
  function beside(t, h, room) {
    const r = h.H.rooms[room], me = t.me; let best = me, far = 0; for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2, g = k % 2 ? 100 : 140, q = {x: me.x + Math.cos(a) * g, y: me.y + Math.sin(a) * g * 0.8}; if (q.x < r.X0 + 44 || q.x > r.X1 - 44 || q.y < r.Y0 + 44 || q.y > r.Y1 - 36 || !t.d.free(q.x, q.y)) continue; const m = Math.min(90, ...t.d.heroes.map(p => Math.hypot(p.x - q.x, p.y - q.y))) - (Math.sin(a) < -0.4 ? 30 : 0) - g * 0.05; if (m > far) { far = m; best = q; } } return best;
  }
  function vao(t, h, room) { const f = h.sang.lam, q = beside(t, h, room); f.x = q.x; f.y = q.y; f.to = null; f.legs = undefined; }
  // The free place nearest to the one that is asked for: he does not stand on anybody.
  function spare(t, p) { let best = p, far = 1e9; for (let k = 0; k < 41; k++) { const a = k * 2.4, g = Math.sqrt(k) * 17, q = {x: p.x + Math.cos(a) * g, y: p.y + Math.sin(a) * g}; if (g < far && (k === 0 || t.d.free(q.x, q.y)) && t.d.heroes.every(o => Math.hypot(o.x - q.x, o.y - q.y) > 46)) { far = g; best = q; } } return best; }
  // Here for what is said now, whichever way he went. x, y: the place he walks to.
  function* den(t, h, room, x, y) { const f = h.sang.lam; if (Explore.roomAt(h.H, f) !== room) vao(t, h, room); if (x === undefined) return; h.sang.hold = 1; f.follow = null; f.to = spare(t, h.pt(room, x, y)); f.pace = 170; yield* t.until(() => !f.to, 5); f.to = null; }

  // ---- The first one: she knows him by his hair, and he is the one who has grown old
  function* NGOAI(t, h, by) {
    const q = h.sang, lam = q.lam; t.d.e.emit('tinhday', by, -1); h.lose('daugio'); q.hold = 1; const b = person(t, h, 'p3', 'bacu', 3.7, 1.9, {name: 'Bà Ngoại', speed: 80}); q.ngoai = b; q.set.push(b); h.set('daybangoai');
    yield* t.say('bangoai', 'Dầu của tui đây mà. …Con Na đâu? Nó mới nằm đây với tui.'); yield* t.say('ban', 'Bà nói y như hôm trước, không sai một chữ nào.'); yield* t.say('toi', 'Bé Na chỉ trốn trong khách sạn thôi, bà đừng lo. Bà ơi, có người này muốn gặp bà.'); yield* t.say('bangoai', 'Ai vậy? Sao không vô đây mà đứng ngoài cửa?');
    const D = h.H.doors.find(o => o.id === 'c3').B; lam.x = D.x; lam.y = D.y; lam.to = null; lam.legs = undefined; t.d.e.emit('mocua', D, -1); t.v.look = {x: (D.x + b.x) / 2, y: (D.y + b.y) / 2}; lam.to = spare(t, h.pt('p3', 4.7, 3)); lam.pace = 74; yield* t.until(() => !lam.to, 5); lam.a = -Math.PI / 2 - 0.5; b.a = 0.6; yield* t.wait(0.5);
    yield* t.say('lam', 'Dạ, con đây má.'); t.emote('giat', [b]); yield* t.wait(0.8); yield* t.say('bangoai', 'Thằng Lâm? Sao tóc con bạc hết rồi? Hôm qua má mới gặp con mà.'); yield* t.say('lam', 'Dạ… Với má là hôm qua. Với con thì bảy năm rồi.'); yield* t.say('bangoai', 'Con nói gì má không hiểu. Mà sao con ốm dữ vậy, con ăn gì chưa?'); t.emote('khoc', [lam], 3.4); yield* t.wait(1.6); yield* t.say('lam', 'Dạ chưa.');
    yield* t.say('ban', 'Bà ơi, tụi mình phải gọi hết khách trong khách sạn dậy. Mà mỗi người phải ngửi đúng một mùi quen thì mới tỉnh.'); yield* t.say('bangoai', 'Chừng đó người mà kiếm từng mùi thì tới chiều cũng chưa xong.', 'Nhà ai mà không có bữa phi hành? Nấu một nồi cháo hành đi, nghe mùi đó là ai cũng nhớ nhà.');
    yield* t.say('toi', 'Đúng rồi, chỉ cần một mùi mà nhà nào cũng có! Bà cần những gì?'); yield* t.say('bangoai', 'Kiếm cho má gạo, hành tím với miếng mỡ. Với một cái nồi thật lớn.'); yield* t.say('lam', 'Nồi lớn thì trong bếp có một cái. Mà sáng nào con cũng nấu trà hoa sữa trong đó.'); yield* t.say('ban', 'Vậy mình đổ trà đi. Hôm nay không ai phải uống trà nữa.');
    t.v.look = null; b.to = {x: D.x, y: D.y}; h.set('nau', 'w_bangoai'); yield* t.until(() => !b.to, 6); XEP(t, h); q.hold = 0;
  }
  function* TIN7(t, h) {
    if (h.has('hoitin')) { yield* t.say('tin', 'Tôi vẫn nằm yên đây. Chừng nào gọi được mọi người dậy thì tôi dậy theo.'); return; } h.set('hoitin');
    yield* t.say('tin', 'Nói nhỏ thôi, coi chừng ông cầm đèn. Mà ông tóc bạc ngoài hành lang là ai vậy?'); yield* t.say('toi', 'Là ông cầm đèn đó. Hôm nay ông ấy không bắt ai ngủ nữa.'); yield* t.say('tin', 'Trong vở tôi có dặn là phải cẩn thận với ông ta. Mà bạn thì tôi cũng có ghi: “Tin được”.', 'Vậy tôi nằm đây chờ. Có gì lạ thì kêu tôi liền.');
  }
  // ---- The pot that made everybody sleep, and the pipe that carried it
  function* BEP(t, h, by) {
    if (h.has('chao')) { t.pop(by, h.has('thuc') ? 'Nồi cháo vơi hơn nửa rồi. Vẫn còn nóng.' : 'Nồi cháo hành thơm quá. Mà chỉ có trong bếp là ngửi thấy.'); return; }
    if (!h.has('nau')) { t.pop(by, 'Nồi trà to đang sôi, thơm mùi hoa sữa. Chừng này đủ cho cả khách sạn ngủ tới tối.'); return; }
    if (!h.has('dotra')) {
      yield* den(t, h, 'bep', 0.6, 1.7); yield* t.say('lam', 'Để tôi phụ. Nồi này tôi nấu thì tôi phải tự đổ.'); yield* t.together('Khiêng nồi trà đổ xuống bồn', t.spread([[1.3, 1.6], [2.4, 1.6], [1.8, 2.3], [2.9, 2.3]].map(([x, y]) => h.pt('bep', x, y))), {secs: 2, r: 46}); t.d.e.emit('rotnuoc', h.pt('bep', 4, 0.8), -1); h.set('dotra'); yield* t.wait(0.8);
      yield* t.say('ban', 'Trà trôi hết xuống bồn rồi. Mùi hoa sữa cũng bớt hẳn.'); yield* t.say('lam', 'Bảy năm nay sáng nào tôi cũng nấu nồi này. Tôi cứ nghĩ làm vậy là tốt cho họ.'); h.sang.hold = 0;
    }
    const less = NEED.filter(([k]) => !h.got(k)).map(o => o[1]); if (less.length) { yield* t.say('bangoai', 'Nồi sạch rồi. Còn thiếu ' + (less.length > 1 ? less.slice(0, -1).join(', ') + ' với ' : '') + less[less.length - 1] + ' nữa thôi.'); return; }
    yield* t.say('bangoai', 'Đủ đồ rồi. Vô đây phụ má một tay, đứa vo gạo, đứa phi hành.'); yield* den(t, h, 'bep', 0.6, 1.7); yield* t.together('Nấu cháo cùng Bà Ngoại', t.spread([[1.3, 1.6], [2.4, 1.6], [1.8, 2.3], [2.9, 2.3]].map(([x, y]) => h.pt('bep', x, y))), {secs: 3.2, r: 46}); for (const [k] of NEED) h.lose(k); h.set('chao'); t.d.e.emit('xihoi', by, -1); yield* t.wait(0.9);
    yield* t.say('bangoai', 'Hành để lửa nhỏ, vàng đều mới thơm. Hồi con Na bệnh, má cũng nấu món này, con nhớ không Lâm?'); yield* t.say('lam', 'Dạ nhớ. Bữa đó con ăn được nửa chén rồi phải đi bay.'); yield* t.say('ban', 'Thơm quá! Mà sao ngoài kia vẫn chưa có ai dậy?'); yield* t.say('toi', 'Chắc tại phòng nào cũng đóng cửa, mùi cháo chỉ quanh quẩn trong bếp thôi.'); h.sang.hold = 0;
  }
  function* ONG(t, h, by) {
    if (h.has('thuc')) { t.pop(by, 'Ống đồng còn ấm. Giờ nó thơm mùi cháo hành.'); return; }
    if (!h.has('chao')) { yield* t.say('toi', 'Ống đồng này còn thơm mùi hoa sữa. Có cái van, mà ống thì chạy ra phía mấy phòng khách.'); return; }
    yield* den(t, h, 'bep'); yield* t.say('toi', 'Ống đồng này chạy ra phía mấy phòng khách. Có phải hoa sữa vào phòng bằng đường này không?'); yield* t.say('lam', 'Phải. Đêm nào tôi cũng mở cái van đó, rồi hoa sữa theo ống vào từng phòng.'); yield* t.say('ban', 'Vậy giờ mình cho mùi cháo đi theo ống này vào phòng họ!');
    t.d.e.emit('xihoi', by, -1); yield* t.wait(1); const Q = h.sang; Q.hold = 1; h.busy++; t.v.look = h.pt('hl', 15.5, 1.8); yield* t.wait(1.1);
    h.set('cuamo');
    // Out of the shut rooms, one after another, and down the corridor to where it smells of home.
    const out = [['khacha', 17.5, 0], ['khachc', 17.5, 0.8], ['khachd', 12.5, 0.5], ['khache', 12.5, 1.5], ['khachg', 17.5, 1.9], ['khachf', 17.5, 2.8], ['khachb', 7.5, 1.2], ['khachc', 12.5, 2.6], ['khache', 7.5, 2.4]].map(([k, x, late], n) => { const f = person(t, h, 'hl', k, x, 0.62, {hide: true, speed: 150}); t.also((function* () { yield* t.wait(late); f.hide = false; if (n % 2 === 0) t.d.e.emit('mocua', f, -1); yield* t.walk(f, f.x + 10, h.pt('hl', 0, 1.3 + n % 3 * 0.6).y, 90); yield* t.wait(0.5 + n % 3 * 0.3); yield* t.walk(f, h.pt('hl', 28.2, 0).x, f.y, 150); t.gone(f); })()); return f; });
    yield* t.wait(1.6); yield* t.say('nhabao', 'Ai phi hành thơm quá vậy? Nhà tôi sáng nào cũng có mùi này.'); yield* t.say('bay', 'Tôi cứ tưởng vợ tôi đang nấu. …Khoan, đây đâu phải nhà mình?'); yield* t.say('phat', 'Bụng tôi kêu quá trời. Cháo ở phía nào vậy?'); yield* t.wait(1.4); t.v.look = null; for (const f of out) t.gone(f); h.set('thuc'); XEP(t, h); h.busy--; Q.hold = 0;
    yield* t.say('bangoai', 'Đó, má nói có sai đâu. Mấy đứa bưng cháo qua phòng ăn cho người ta đi.'); yield* t.say('lam', 'Phòng số 4 chưa thấy ai ra. Người Soát Vé vẫn còn ngủ.'); yield* t.say('ban', 'Sao mùi cháo không gọi được ông ấy? Có lẽ ông ấy không có nhà để mà nhớ mùi.');
  }
  // ---- The conductor. He sleeps because the count is right
  function* SOAT(t, h, by) {
    yield* t.say('soatve', 'Mười bảy… mười tám… mười chín… Hai mươi. Đủ rồi. Một… hai… ba…'); if (!h.has('thuc')) { yield* t.say('toi', 'Ông ấy đếm cả trong lúc ngủ. Đếm tới hai mươi thì nằm yên, rồi lại đếm từ đầu.'); return; }
    const l = shuffle([['du', 'Hai mươi, đủ rồi'], ['du21', 'Hai mươi mốt'], ['thieu', 'Thiếu một người!']]), k = yield* h.pick('toi', 'Ông ấy vẫn đếm trong lúc ngủ. Mình nói gì vào tai ông ấy?', l.map(o => o[1]), l.findIndex(o => o[0] === 'thieu'));
    if (l[k][0] === 'du') { yield* t.say('soatve', 'Hai mươi… đủ rồi… Quý khách ngủ ngon.'); yield* t.say('ban', 'Nghe nói đủ người thì ông ấy ngủ say hơn nữa. Đừng nói vậy.'); return; }
    if (l[k][0] === 'du21') { yield* t.say('soatve', 'Hai mươi mốt? Dư một… Vậy phải đếm lại… Một… hai…'); yield* t.say('ban', 'Nghe nói dư người thì ông ấy đếm lại từ đầu. Vẫn không chịu dậy.'); return; }
    t.d.e.emit('tinhday', by, -1); h.set('w_soatve'); XEP(t, h); const Q = h.sang, s = conductor(t, h, 'p4', 9.9, 1.9); Q.set.push(s); t.emote('giat', [s]); yield* t.wait(0.5); yield* t.say('soatve', 'Thiếu một? Thiếu ai? Khách ghế số mấy chưa về?'); yield* t.say('ban', 'Dậy rồi! Vậy là ông ấy ngủ được vì cứ tưởng đã đủ người.');
    yield* t.say('soatve', 'Quý khách là ai? Sao quý khách lại cầm kìm bấm vé của tôi?'); yield* t.say('toi', 'Mình giữ giùm thôi, kìm với thẻ của ông đây. Hôm trước ông cầm vé của mình nên ông quên hết, giống như khách vậy.'); h.lose('kim'); h.lose('the2'); t.d.e.emit('nhatdo', by, -1, 'kim'); yield* t.say('soatve', 'Tôi là nhân viên mà ngủ trong giờ làm. Xin lỗi quý khách.', 'Vậy rốt cuộc là thiếu ai?');
    yield* den(t, h, 'p4', 8.6, 2.9); yield* t.say('lam', 'Thiếu tôi. Hôm đó tôi rời ghế lái lúc 17:30, rồi không quay lại.'); yield* t.say('soatve', 'Cơ trưởng… Ông không có vé nên tôi không đếm ông. Tôi đếm sót ông bảy năm rồi.'); yield* t.say('lam', 'Chiều nay tôi ngồi lại vào ghế đó. Giờ tôi xuống phòng ăn, tôi phải nói với khách một chuyện.'); Q.hold = 0; const D = h.H.doors.find(o => o.id === 'c4').A; t.also((function* () { yield* t.walk(s, D.x, D.y, 150); t.gone(s); })());
  }
  // ---- He says it himself, to everybody, awake
  function* KHAI(t, h) {
    const Q = h.sang, lam = Q.lam, all = Q.ban, bai = person(t, h, 'an', 'bacu', 6.9, 1.2, {name: 'Bà Ngoại'}); if (Q.ngoai) Q.ngoai.hide = true; Q.set.push(bai); yield* den(t, h, 'an', 6.05, 1.3); lam.a = Math.PI / 2; t.v.look = h.pt('an', 6, 2.6); yield* t.wait(0.6); t.d.e.emit('chuong', lam, -1); yield* t.wait(0.7);
    yield* t.say('lam', 'Kính chào quý khách. Tôi là Lâm, cơ trưởng chuyến 07. Hôm nay không phải là băng ghi âm.', 'Mời quý khách nghe tôi nói hết đã. Sau đó quý khách muốn làm gì tôi cũng được.'); yield* t.say('lam', 'Đúng 18:06 chiều nay, máy bay của quý khách sẽ nổ. Trong khoang hàng có một cái thùng.', 'Tôi biết trước chuyện đó. Người ta trả tiền cho tôi để tôi im lặng.'); t.emote('giat', [...all, Q.soat]); yield* t.wait(1.2);
    yield* t.say('nhabao', 'Ông vừa nói gì? Ai trả tiền cho ông?'); yield* t.say('lam', 'Phủ Bá Hộ. Tôi vay họ ba trăm đồng bạc mua thuốc cho vợ. Vợ tôi mất rồi mà nợ vẫn còn.', 'Họ nói bay xong chuyến này là xoá hết nợ. Tôi chỉ cần nhảy xuống trước, lúc 17:30.');
    yield* t.say('bay', 'Nửa đêm qua ông tới xin tôi hai mươi cái dù. Vậy là ông xin cho tụi tôi hả?'); yield* t.say('lam', 'Phải. Tới đêm qua tôi mới biết trên máy bay có khách, trước đó họ nói chỉ chở hàng.', 'Tôi tự nói với mình là có dù thì không ai chết. Rồi tôi vẫn cất cánh.');
    yield* t.say('quy', 'Hèn gì ông mua của tôi nhiều hoa sữa quá. Ông cho người ta ngủ để không ai biết gì.'); yield* t.say('phat', 'Biết vậy rồi thì ai mà dám lên máy bay nữa? Tôi ở lại đây, không đi đâu hết!'); t.emote('run', [all[4], all[5], all[7]], 2.4); yield* t.wait(0.6); yield* t.say('ban', 'Ai cũng muốn ở lại hết. Mình phải cho họ biết vì sao không ở lại được.');
    let list = shuffle([['chot', 'Xâu hai mươi cái chốt dù'], ['vesau', 'Mặt sau tấm vé'], ['bang2', 'Cuộn băng kênh hai']]);
    for (;;) {
      const k = yield* h.pick('toi', 'Khách hỏi vì sao phải lên lại chiếc máy bay đó. Mình đưa cho họ xem thứ gì?', list.map(o => o[1]), list.findIndex(o => o[0] === 'vesau')), [bad] = list.splice(k, 1); if (bad[0] === 'vesau') break;
      if (bad[0] === 'chot') { yield* t.say('phat', 'Vậy là nhảy dù thì ai cũng sống. Rồi nhảy xuống xong thì về nhà bằng cách nào?'); yield* t.say('ban', 'Cái này chỉ cho họ biết là không ai chết. Phải có thứ nói rõ vì sao họ chưa về được.'); }
      else { yield* t.say('nhabao', 'Đây là tiếng của con bé ghế số 9 mà. Con bé tới đất rồi, vậy sao giờ vẫn còn ở đây?'); yield* t.say('ban', 'Cuộn băng này là để cho ông Lâm nghe. Khách thì cần biết chuyện khác.'); }
    }
    yield* t.look('doc_vesau', 'nhabao', '“Khách đi chuyến nào thì xuống từ chuyến đó.” Vậy là chuyến này chưa hạ cánh thì tụi tôi chưa về nhà được?'); yield* t.say('toi', 'Đúng vậy. Mọi người nhảy dù xuống được hết, mà sáng ra lại thức dậy ở đây. Bảy năm rồi, mọi người chỉ không nhớ thôi.');
    yield* t.say('tin', 'Tôi tin. Vở của tôi ghi kín hết rồi. Chữ của tôi, mà tôi không nhớ mình viết lúc nào.'); yield* t.say('quy', 'Bảy năm… Vậy là bà nhà tôi chờ cơm tôi bảy năm rồi.'); yield* t.wait(0.8);
    yield* t.say('phat', 'Vậy sao mình không quăng cái thùng đó đi trước khi bay?'); yield* t.say('lam', 'Tôi thử rồi. Khoang hàng chỉ mở được khi máy bay đã ở trên trời, họ làm vậy để không ai gỡ nó ra.', 'Lên tới nơi, mấy bạn này sẽ đẩy nó xuống biển trước 18:06. Còn tôi thì giữ tay lái.'); yield* t.say('phat', 'Lần trước ông bỏ đi rồi mà. Làm sao tụi tôi tin ông được?');
    bai.to = h.pt('an', 6.75, 1.4); yield* t.say('bangoai', 'Nó vay tiền là để mua thuốc cho con gái tui. Tui không nói nó đúng.', 'Mà con Na, con gái nó, cũng ngồi trên chuyến này. Nó không bỏ con nó đâu.'); yield* t.say('lam', 'Con tôi ngồi ghế số 9. Tới lúc nhảy xuống rồi, tôi mới thấy bức tranh nó nhét trong túi áo tôi.'); t.emote('im', [...all, Q.soat], 2); yield* t.wait(1.4);
    yield* t.say('lam', 'Tôi không xin quý khách tha cho tôi. Tôi chỉ xin được lái chuyến này cho tới lúc hạ cánh.'); yield* t.wait(1); yield* t.say('bay', 'Tôi chưa tha cho ông đâu. Mà chiếc đó thì ngoài ông ra, không ai lái được.', 'Ông ngồi ghế lái, tôi ngồi gần đó canh máy cho ông.'); yield* t.say('nhabao', 'Tôi ghi lại hết từng chữ rồi đó. Về tới đất liền là tôi đăng báo.'); yield* t.say('lam', 'Cô cứ đăng. Nhớ ghi tên tôi lên đầu.');
    yield* t.say('soatve', 'Vậy mời quý khách giữ vé cho kỹ. Lần này tôi sẽ bấm được ô “Tới nơi”.'); t.find('noithat'); yield* t.say('bangoai', 'Khoan đã, còn con Na đâu? Nó cũng phải ăn sáng nữa chứ.'); t.v.look = null; h.set('noixong'); XEP(t, h); Q.hold = 0;
  }
  // ---- She is waiting to jump out at him. He has known it all day
  function* NA7(t, h, by) {
    if (h.has('gapna')) { t.pop(by, 'Bé Na chạy đi rồi. Tô cháo trống trơn.'); return; }
    if (!h.has('noixong')) { t.d.e.emit('cuoinho', by, -1); t.pop(by, 'Thang này chỉ vừa cho con nít. Hình như có ai cười khúc khích bên trong.'); return; }
    yield* den(t, h, 'bep', 7.6, 2.4); const Q = h.sang, lam = Q.lam; yield* t.say('bena', 'Con nghe mùi cháo của bà rồi! Mà con chưa ra được đâu. Ba con chưa tới.'); lam.a = -Math.PI / 2; yield* t.say('ban', 'Ba con đứng ngay…'); t.emote('im', [lam], 2); yield* t.say('lam', 'Đừng nói. Nó chờ hù tôi từ sáng tới giờ, để cho nó hù.');
    yield* t.say('toi', 'Bé Na ơi, chiều nay ba con lái máy bay đó. Lên đó rồi con hù ba.'); const p = h.pt('bep', 9.8, 0.9), na = person(t, h, 'bep', 'bena', 9.8, 0.9, {name: 'Bé Na'}); t.v.look = {x: p.x - 60, y: p.y + 60}; h.sang.lam.hide = true; t.d.e.emit('mocua', p, -1); yield* t.wait(0.7); yield* t.say('bena', 'Thật hả? Vậy con phải kiếm chỗ trốn cho kỹ. Đừng ai nói cho ba con biết!'); yield* t.say('bangoai', 'Ăn hết tô cháo này rồi hãy trốn. Mà lúc cất cánh phải gài dây cho bà đó.'); yield* t.say('bena', 'Dạ!');
    na.act = 'vui'; yield* t.wait(1.4); na.act = 'dung'; na.to = {x: p.x, y: p.y - 24}; yield* t.wait(0.5); t.gone(na, true); t.d.e.emit('thangchay', by, -1); yield* t.wait(1); lam.hide = false; t.v.look = null;
    yield* t.say('ban', 'Hồi nãy ông núp sau cái tủ hả? Bảy năm nay ngày nào ông cũng tránh mặt nó như vậy sao?'); yield* t.say('lam', 'Phải. Gặp nó rồi thì tôi không nỡ để nó lên máy bay nữa.'); yield* t.say('toi', 'Trong nội quy có ghi: gặp con bé thì tránh đi. Vậy là ông viết cho chính ông.'); h.answer('tranh'); yield* t.say('lam', 'Hôm nay thì khác. Hôm nay tôi chờ nó hù.');
    h.set('gapna'); XEP(t, h); t.d.e.emit('chuong', lam, -1); t.v.look = h.pt('hl', 24.6, 2); yield* t.wait(0.9); yield* t.say('soatve', 'Kính mời quý khách ra xe. Mà hành lang này đâu có đường ra.'); yield* t.say('phat', 'Cửa này chỉ là hình vẽ thôi. Mở kiểu gì được?'); t.v.look = null; Q.hold = 0;
  }
  // ---- The painted way out
  function* DAPTUONG(t, h, by) {
    if (!h.has('gapna')) { t.pop(by, h.has('noixong') ? 'Cửa này chỉ là hình vẽ. Muốn ra thì phải đập tường, mà Bé Na thì chưa thấy đâu.' : 'Cửa này chỉ là hình vẽ trên tường gạch. Phía sau là sảnh khách sạn.'); return; }
    const Q = h.sang, at = h.pt('hl', 24.6, 0.5); yield* den(t, h, 'hl', 24.6, 1.4); Q.lam.a = -Math.PI / 2; yield* t.say('lam', 'Tường này tôi xây để khách không thấy đường ra. Tôi xây thì để tôi đập.'); yield* t.say('bay', 'Một mình ông đập tới chiều cũng chưa xong. Tránh qua cho tôi phụ.'); let hit = 0;
    yield* t.together('Đập bức tường', t.spread([[23.7, 1.1], [25.5, 1.1], [24.1, 2], [25.1, 2]].map(([x, y]) => h.pt('hl', x, y))), {secs: 3.6, r: 46, each(w) { if (w.p > (hit + 1) / 5) { hit++; t.d.e.emit('dap', at, -1); } }}); t.d.e.emit('gachlo', at, -1); h.set('thung'); t.emote('giat'); yield* t.wait(1);
    yield* t.say('ban', 'Tường đổ rồi! Bên kia là sảnh, có nắng chiếu vào kìa!'); yield* t.say('quy', 'Nãy giờ tôi cứ tưởng khách sạn này không có cửa ra. Té ra là bị xây bít lại.'); yield* t.say('soatve', 'Mời quý khách ra xe. Đi từng người một, nhớ cầm vé theo.'); t.also((function* () { for (const f of [...Q.ban, Q.soat]) { t.also((function* () { yield* t.walk(f, at.x, at.y, 150); t.gone(f); })()); yield* t.wait(0.5); } })()); yield* t.wait(1.6);
    yield* t.say('lam', 'Trước giờ tôi phải bế từng người ra xe lúc họ ngủ. Hôm nay ai cũng tự đi.'); yield* t.say('toi', 'Lần này tụi mình cũng tự bước lên máy bay. Đi thôi.'); t.d.e.emit('quacua', t.me, -1); yield* t.lids(1, 0.9); h.set('het'); yield* t.turn(7);
  }
  Places.MAKE.sang = () => Explore.board('sang', 'khachsan'); Land.LANDS.sang = {name: 'Khách Sạn Mây Lành', theme: 'khachsan', trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true};
  S.dao7 = function* (t, d) {
    const KEEP7 = ['kim', 'the2', 'vesap', 'tay', 'vesau', 'bang2', 'chot', 'mausap'], had = String(t.bag.x || '').split(',').filter(Boolean); if (!had.includes('sang7')) t.bag.x = [...had.filter(w => /^[adq]_/.test(w) || w.startsWith('i_') && KEEP7.includes(w.slice(2))), 'sang7'].join();
    if (!/(^|,)nau(,|$)/.test(t.bag.x)) t.bag.x = t.bag.x.split(',').filter(w => w !== 'daybangoai').join();   // called away while she was getting up
    const h = new Explore.House(t, d, 'sang'), B = h.H.bed; if (!h.has('w_soatve')) for (const k of ['kim', 'the2']) h.set('i_' + k); for (const k of ['vesap', 'tay', 'vesau', 'bang2', 'chot']) h.set('i_' + k); h.gather(B.room, B.x, B.y);
    h.sang = {set: [], ban: [], hold: 1, lam: person(t, h, 'nv', 'colam', 6.6, 2.4, {name: 'Cơ Trưởng Lâm', speed: 120, near: 92})}; XEP(t, h); t.also(THEO(t, h)); yield* t.wait(1); d.e.emit('chuongsang', t.me, -1);
    if (h.has('ngay7')) { yield* t.lids(0, 0.9); yield* t.say('ke', 'Vẫn là buổi sáng ngày 7 tháng 7. Việc đang làm vẫn còn dang dở.'); }
    else {
      yield* t.lids(0, 1.1); yield* t.say('ban', 'Đây là phòng nhân viên mà. Vậy là mình vào lại ngày 7 tháng 7 rồi.'); yield* t.say('toi', 'Đồng hồ ghi bảy giờ sáng. Mà sao hôm nay loa không đọc câu chào?'); yield* t.say('lam', 'Câu đó là tôi đọc. Hôm nay tôi ở đây với mấy bạn nên không ai đọc hết.'); yield* t.say('ban', 'Ông không đeo mặt nạ nữa sao? Lỡ khách thấy mặt ông thì sao?');
      yield* t.say('lam', 'Thì để họ thấy. Bảy năm nay tôi chỉ dám tới gần họ lúc họ ngủ.', 'Chiều nay máy bay cất cánh. Trước giờ đó tôi phải nói thật với từng người.'); yield* t.say('ban', 'Vũ khí tụi mình để lại ngoài nhà chứa máy bay rồi. Khách mới tỉnh mà thấy thì họ sợ.');
      yield* t.say('toi', 'Mà tối qua ai cũng uống trà, giờ lay cỡ nào cũng không dậy. Phải gọi họ dậy trước đã.');
      yield* t.say('lam', 'Mấy bạn gọi Bà Ngoại trước được không? Chai dầu gió của bà tôi giữ đây.', 'Sáng nào tôi cũng đem giấu nó dưới kho. Tôi sợ má ngửi thấy rồi tỉnh dậy, nhìn thấy tôi.'); h.give('daugio'); h.set('ngay7');
    }
    h.sang.hold = 0; yield* h.run();
  };

  // ==== 8 · Hạ Cánh ======================================================================================
  // The same plane (flight.js: maybay), everybody awake, a real pilot in the chair. No monsters: a crate that has to go, a
  // lamp to be found in the fog, wheels that are stuck, a child who hides, and a minute no watch in this day has ever shown.
  S.dao8 = function* (t, d) {
    const {lay, belt, ASLEEP, WAKES} = Trek.AIR, P = d.pt, n = Math.max(4, t.many), mine = Array.from({length: n}, (_, k) => P['ghe' + (k + 1)]), lock = d.plan.locks[0], mid = P.than.y + 2 * T, at = (x, y) => ({x: x * T, y: y * T});
    d.plan.seats.slice(0, n - 4).forEach(k => d.unbolt(k));
    const cabin = d.thing('than', P.than.x, P.than.y, {open: 0, dark: 0, shake: 0, red: 0}), crate = d.thing('thungno', P.thung.x - 32, P.thung.y + 26, {hot: 0, whole: 1}), bulk = d.thing('vach', 30 * T, 24.5 * T, {shut: 1}), home = crate.x;
    const seats = Array.from({length: 20}, (_, k) => d.thing('ghe', P['ghe' + (k + 1)].x, P['ghe' + (k + 1)].y, {n: k + 1, own: k < n ? 1 : 0, who: 0, kind: k < n ? '' : WAKES[ASLEEP[k - 4]] || 'khacha'})), na9 = seats[8];
    const hatch = d.thing('napsan', 46.5 * T, mid, {open: 0}); d.thing('buonglai', 66.5 * T, 22 * T); d.thing('xeday', P.xeday.x, P.xeday.y, {look: 1}); for (const [x, y, look] of [[22.5, 22.9, 0], [23, 26.9, 1], [28, 22.9, 2]]) d.thing('kienhang', x * T, y * T, {look});
    const lam = t.folk('colam', 66.5 * T + 14, 22 * T + 71, {kind: 'colam', name: 'Cơ Trưởng Lâm', act: 'ngoi', look: 'ben'}); lam.a = 0; const man = t.folk('soatve', 33.2 * T, mid, {sheet: 'q', kind: 'soatve', name: 'Người Soát Vé', big: true, speed: 120}); d.s.dg.hunt.dark = 0.24;
    let shut = true; t.also((function* () { while (shut) { belt(d, mine); yield; } })());

    // The time. It stands still while somebody talks, and it never gets past what has to be done first.
    let now = 17 * 60 + 36, cap = 18 * 60 + 6, run = false, pace = 9, gone = false; const face = () => { const m = Math.floor(now); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }, jump = (h, m) => { now = Math.max(now, h * 60 + m); };
    const watch = t.bar('17:36', () => Math.max(0, (18 * 60 + 6 - now) / 30), '#ffb45a'); t.also((function* () { for (;;) { watch.name = 'Đồng hồ ' + face() + (gone ? '' : ' · thùng nổ lúc 18:06'); if (run && !t.held) now = Math.min(cap, now + t.dt / pace); yield; } })());
    const lurch = (k = 0.6) => { d.e.emit('nghieng', P.than, -1); cabin.shake = k; t.also((function* () { while (cabin.shake > 0) { cabin.shake = Math.max(0, cabin.shake - t.dt * 0.9); yield; } })()); };

    yield* t.wait(1.2); d.e.emit('gio', P.than, -1); yield* t.wake(0.7);
    yield* t.say('ban', '17:36. Mình ngồi trên chuyến 07 rồi, mà lần này không ai ngủ hết.'); yield* t.say('toi', 'Lúc nãy ai cũng tự bước lên máy bay. Lần này không ai bị bế đi trong lúc ngủ nữa.'); d.e.emit('chuong', P.than, -1);
    yield* t.say('lam', 'Kính chào quý khách, đây là cơ trưởng Lâm. Tôi vẫn đang ngồi ở ghế lái.', 'Hôm nay tôi sẽ ngồi ở đây cho tới khi máy bay hạ cánh.'); t.v.look = {x: man.x, y: man.y - 20}; yield* t.wait(0.7);
    yield* t.say('soatve', 'Mặt sau tấm vé có ghi Điều 8. Tôi soát vé bảy năm nay mà chưa lật lại xem lần nào.', 'Hôm nay tôi cho phép quý khách rời ghế. Mời quý khách đi lo cái thùng.'); t.v.look = null; shut = false; run = true;

    // ---- The crate. Out of the hold before the minute it was made for.
    let open = false, loose = false, laps = 0;
    const throwOut = function* () {
      if (!open) {
        t.goal('Mở khoang hàng', P.cuahang); t.why('Ổ khoá có bốn ô số. Lần trước mình từng mở được rồi'); let ok = false;
        while (!ok) { yield* t.use({...P.cuahang, act: 'Bấm khoá số', lit: 'vach', r: 76}); const k = yield* t.dial('okhoa', 'Ổ khoá có bốn ô số.', 4, 1806); ok = k === 1806; if (k >= 0 && !ok) { d.e.emit('khoacua', P.cuahang, -1); t.bark('ban', 'Không phải số này. Hình như số đó là một giờ nào đó trên máy bay thì phải.'); now += 1; } }
        open = true; d.unbolt(lock); bulk.shut = 0; d.e.emit('mocua', P.cuahang, -1);
      }
      const by = {x: crate.x, y: P.thung.y + 70}; t.goal('Cho cái thùng xuống biển', by); t.why('Nó nổ lúc 18:06, còn mình thì vẫn đang ở trên trời');
      if (!loose) { yield* t.use({...by, act: 'Xem cái thùng', lit: 'thungno', r: 84}); yield* t.say('ban', 'Cái thùng bị bắt ốc chặt xuống sàn. Bên trong vẫn còn tiếng tích tắc, vậy là nó chưa nổ.'); yield* t.say('toi', 'Cái tay quay của chú Bảy vặn vừa mấy con ốc này. Mỗi người giữ một góc cho mình.'); loose = true; }
      yield* t.use({...by, act: 'Vặn ốc bằng tay quay', secs: 7, crew: 2.4, lit: 'thungno', r: 92}); d.e.emit('caycua', by, -1); t.bark('ban', 'Tháo hết ốc rồi! Mình đẩy nó ra cửa đi!');
      const x0 = crate.x; d.unbolt(d.plan.crate); yield* t.together('Đẩy cái thùng ra ngoài', [[-96, 40], [-104, 78], [-60, 92], [60, 92]].map(([x, y]) => ({x: crate.x + x, y: P.thung.y + y})), {secs: 3.6, r: 50, look: 'thung', each(w) { crate.x = Math.max(crate.x, x0 + w.p * 2.4 * T); }}); crate.x = x0 + 2.4 * T;
      yield* t.together('Gạt hai cần cửa sau', [P.can0, P.can1], {secs: 2, r: 50, look: 'can'}); cabin.open = 1; d.e.emit('cuabay', P.cua, -1); d.e.emit('gio', P.cua, -1, 1);
      yield* t.use({x: P.cua.x - 40, y: P.cua.y + 52, act: 'Đẩy xuống biển', secs: 1.2, crew: 2.4, r: 84}); const sx = crate.x, sy = crate.y; for (let u = 0; u < 1; u += t.dt / 0.9) { crate.x = sx + (P.cua.x - sx) * Math.min(1, u / 0.7); crate.y = sy + (P.cua.y - 30 - sy) * Math.max(0, (u - 0.7) / 0.3); yield; } crate.x = crate.y = -9000; d.e.emit('sup', P.cua, -1);
    };
    for (;;) {
      const w = throwOut(); let late = false; for (;;) { const r = w.next(); if (r.done) break; if (now >= 18 * 60 + 6 && !t.held) { late = true; break; } yield; } if (!late) break;
      run = false; laps++; t.v.plates = null; t.v.spots = []; t.shush(); for (let k = 0; k < 5; k++) d.e.emit('boom', {x: (26 + k * 9) * T, y: P.than.y + (1 + k % 3) * T}, -1, ''); d.e.emit('no07', P.thung, -1); yield* t.wait(0.35); yield* t.lids(1, 0.12); d.heal(1); d.heroes.forEach((h, k) => lay(d, h, mine[k])); crate.x = home; crate.y = P.thung.y + 26; d.unbolt(d.plan.crate, true); cabin.open = 0; now = 17 * 60 + 36; pace = 12; yield* t.wait(1.2); yield* t.lids(0, 0.8);
      yield* t.say('ban', 'Nó nổ rồi, nên mình lại bị đưa về 17:36. Mà khoang hàng vẫn mở sẵn, mình làm lại từ cái thùng đi.'); run = true;
    }
    gone = true; cabin.open = 0; d.e.emit('sapcua', P.cua, -1); t.v.spots = []; yield* t.say('ban', 'Cái thùng rớt xuống biển rồi!'); yield* t.say('lam', 'Tôi thấy nó chìm rồi. Hôm đó mà tôi chịu ở lại thì chắc tôi cũng đẩy được nó xuống.');

    // ---- The fog. The one lamp out there that has gone round for this plane every night.
    run = false; jump(17, 50); cap = 17 * 60 + 58; cabin.fog = 1; for (let u = d.s.dg.hunt.dark; u < 0.44; u += t.dt * 0.3) { d.s.dg.hunt.dark = u; yield; } lurch(0.5);
    yield* t.say('lam', 'Sương lên nhiều quá. La bàn quay vòng vòng, tôi không thấy gì phía trước hết.', 'Hôm đó tôi cũng thấy sương này. Lúc đó tôi đang ở ngoài kia, treo dưới cái dù.'); yield* t.look('dentruoc', 'toi', 'Có đốm sáng kìa! Nó loé lên một cái rồi tắt, hình như là đèn biển.');
    if (t.past('pho')) yield* t.say('ban', 'Là đèn Mũi Gió của ông Sáu! Đêm nào ông ấy cũng xoay đèn chờ chuyến 07.'); else if (/(^|,)d_bao7(,|$)/.test(t.bag.x || '')) yield* t.say('ban', 'Trong tờ báo có ghi là ở Mũi Gió có người gác đèn. Đêm nào ông ấy cũng xoay đèn chờ chuyến này.'); else yield* t.say('lam', 'Đèn Mũi Gió đó! Hồi trước chiều nào tôi cũng canh theo ngọn đèn này để đáp.'); yield* t.say('lam', 'Kính buồng lái mờ hết rồi. Mấy bạn nhìn ra cửa sổ rồi chỉ hướng cho tôi.', 'Bánh lái cũng nặng quá. Tôi rẽ bên nào thì mấy bạn chạy hết qua bên đó giùm tôi.');
    const SIDE = [['dentrai', 'Bên trái', [[55.5, 22.7], [49.5, 22.7], [43.5, 22.7], [37.5, 22.7]]], ['dentruoc', 'Phía trước', [[61, 23.3], [61, 24.9], [59.4, 23.6], [59.4, 24.6]]], ['denphai', 'Bên phải', [[55.5, 25.9], [49.5, 25.9], [43.5, 25.9], [37.5, 25.9]]]]; run = true; t.why('Đi theo ngọn đèn thì ra khỏi sương');
    for (let k = 0, last = 1, miss = 0; k < 5;) {
      let q = Math.floor(Math.random() * 3); if (q === last) q = (q + 1 + Math.floor(Math.random() * 2)) % 3; const [pic, name, spots] = SIDE[q]; t.goal('Theo ngọn đèn · ' + k + '/5'); yield* t.wait(0.8); const blind = k > 1; d.e.emit('chuongbay', P.than, -1);
      if (blind) { yield* t.look(pic, 'ban', pick(['Đèn kìa!', 'Loé lên rồi!', 'Thấy đèn rồi!'])); yield* t.wait(0.3); } else t.pic = pic; const right = q, was = t.lean; if (t.auto) t.lean = right; const a = yield* t.ask('lam', blind ? 'Sương che mất rồi. Hồi nãy mấy bạn thấy đèn ở hướng nào?' : 'Mấy bạn thấy đèn ở hướng nào?', SIDE.map(s => s[1])); t.lean = was; t.pic = '';
      if (a !== right) { miss++; lurch(0.8); d.heroes.forEach(h => { if (h.alive) h.hp = Math.max(1, h.hp - h.maxHp * 0.08); }); t.bark('lam', 'Bên đó chỉ có sương thôi! Mấy bạn bám chắc vào, tôi quay lại.'); last = -1; now = Math.min(cap, now + 1); yield* t.wait(1.4); continue; }
      last = q; t.bark('lam', name + '! Chạy qua đó giùm tôi!'); yield* t.together(q === 1 ? 'Dồn lên phía trước' : 'Dồn qua ' + name.toLowerCase(), spots.map(([x, y]) => at(x, y)), {secs: 1.1, r: 56, look: 'cho'}); lurch(0.4); k++; if (k === 3) t.bark('soatve', 'Quý khách không được chạy trong khoang… Mà thôi, hôm nay quý khách cứ chạy đi.', 2.6);
    }
    for (let u = d.s.dg.hunt.dark; u > 0.12; u -= t.dt * 0.3) { d.s.dg.hunt.dark = u; yield; } cabin.fog = 0; d.e.emit('suongtan', P.than, -1); yield* t.say('lam', 'Ra khỏi sương rồi! Tôi thấy đường băng của Mũi Gió!'); yield* t.say('bodam', 'A lô, Sáo đây! Tôi nghe được mấy bạn trên kênh hai rồi! Đừng tắt máy đó!');

    // ---- The wheels: half a turn, let go, half a turn from the other side
    run = false; jump(17, 58); cap = 18 * 60 + 1; lurch(0.5); yield* t.say('lam', 'Tôi hạ bánh xe mà nó không xuống. Nó kẹt y như chiếc trong nhà chứa máy bay.'); yield* t.say('bay', 'Tôi sửa chiếc này mười năm rồi nên tôi biết. Giữa lối đi có cái nắp sàn, bên dưới có trục quay tay.', 'Quay nửa vòng thì phải nhả ra, đổi bên rồi quay tiếp. Quay một hơi là gãy trục đó.');
    run = true; const hub = {x: 46.5 * T, y: mid}; t.goal('Quay bánh xe xuống', hub); t.why('Bánh xe chưa ra thì không đáp được'); yield* t.use({...hub, act: 'Mở nắp sàn, tra tay quay', lit: 'napsan', secs: 1, r: 64}); hatch.open = 1; d.e.emit('mokhoa', hub, -1); t.bark('lam', 'Bảy năm nay tôi tìm đúng cái này…', 2.6);
    for (let k = 0; k < 4; k++) { const s = k % 2 ? 1 : -1; yield* t.together('Quay nửa vòng · ' + k + '/4', [[34, -30], [34, 30], [92, -26], [92, 26]].map(([x, y]) => ({x: hub.x + s * x, y: hub.y + y})), {secs: 2, r: 42, look: 'nap', each(w) { hatch.turn = Math.round((k + w.p) * 8); }}); d.e.emit('caycua', hub, -1); lurch(0.25); if (k < 3) { t.bark('bay', ['Nhả ra! Đổi bên!', 'Được rồi, đổi bên nữa!', 'Còn nửa vòng cuối!'][k], 1.8); yield* t.wait(0.7); } }
    lurch(0.7); d.e.emit('sapcua', hub, -1); yield* t.say('lam', 'Đèn xanh rồi! Ba bánh xe đều hạ xuống hết rồi!'); 

    // ---- One is missing. She has not run away: she has waited for this all day.
    run = false; jump(18, 1); na9.kind = ''; cap = 18 * 60 + 5; const p9 = {x: na9.x, y: na9.y}; man.to = {x: 58 * T, y: mid}; man.pace = 300; const says = [[38, 'Một. Hai. Ba.'], [46, 'Mười. Mười một.'], [54, 'Mười bảy. Mười tám. Mười chín.']]; let told = 0; t.goal(''); while (man.to) { if (told < says.length && man.x > says[told][0] * T) t.bark('soatve', says[told++][1], 1.5); yield; }
    yield* t.say('soatve', 'Chỉ có mười chín khách. Còn thiếu một người.'); t.emote('giat'); t.v.look = p9; yield* t.wait(0.8); yield* t.say('bangoai', 'Con Na đâu rồi? Nó mới ngồi ngay cạnh tui mà!'); t.v.look = null; yield* t.say('lam', 'Chắc nó trốn để hù tôi. Mà lúc đáp phải gài dây, trốn như vậy thì nguy hiểm lắm.', 'Tôi bay thêm mấy vòng nữa. Mấy bạn tìm nó giùm tôi với.');
    run = true; let found = false; t.goal('Tìm Bé Na'); t.why('Con bé phải về ghế gài dây thì máy bay mới hạ cánh được'); const look = (x, y, act, lit, text, r = 58) => t.put({x: x * T, y: y * T, act, lit, stay: true, r, run: function* (o) { t.pop(o.by || t.me, text); yield; }});
    look(23.4, 24, 'Xem sau mấy bao hàng', 'kienhang', 'Con bé không có ở đây. Mà trên bụi có dấu giày con nít.'); look(24, 26.2, 'Xem sau thùng gỗ', 'kienhang', 'Góc này tối thui, mà không có ai hết.'); look(28, 24.1, 'Xem sau đống vali', 'kienhang', 'Con bé không trốn ở đây. Vali xếp sát vách, không có chỗ chui vào.'); look(33.5, 25.4, 'Nhìn xuống dưới ghế', 'ghe', 'Dưới ghế chỉ có cái dù. Bé Na không có ở đây.'); look(p9.x / T + 1.2, p9.y / T, 'Xem ghế số 9', 'ghe', 'Dây an toàn mở ra rồi. Con bé bỏ quên cây sáp màu trên ghế.'); look(46.5, 24.6, 'Xem dưới nắp sàn', 'napsan', 'Dưới này chỉ có bánh răng, con bé không chui vào được.'); look(39, 24.6, 'Hỏi mấy người khách', 'ghe', '“Con bé mới chạy ngang đây, vừa chạy vừa cười.”');
    t.put({x: P.xeday.x, y: P.xeday.y + 34, act: 'Xem xe đẩy', lit: 'xeday', main: !!t.auto, stay: true, r: 62, run: function* () { found = true; yield; }}); t.also((function* () { while (!found) { yield* t.wait(9); if (!found) d.e.emit('cuoinho', P.xeday, -1); } })()); let round = 0;
    while (!found) { if (now >= cap && !t.held) { round++; now = 18 * 60 + 2; t.bark('lam', round > 1 ? 'Máy bay còn dầu, tôi vòng thêm được. Mấy bạn cứ tìm đi.' : 'Tôi bay thêm một vòng nữa. Mấy bạn tìm mấy chỗ con nít chui vừa đó.', 3.4); } yield; } t.v.spots = []; run = false;
    const na = t.folk('bena', P.xeday.x + 6, P.xeday.y + 22, {kind: 'bena', name: 'Bé Na', speed: 120, fade: 0}); na.a = -Math.PI / 2; d.e.emit('cuoinho', na, -1); t.emote('giat'); t.v.look = {x: lam.x - 20, y: lam.y + 60}; yield* t.wait(0.5); yield* t.say('bena', 'Hù! Ba!'); yield* t.wait(1); yield* t.say('lam', 'Ba giật mình luôn! Con trốn giỏi quá, ba tìm bảy năm mới ra.'); yield* t.say('bena', 'Bảy năm là mấy ngày vậy ba?'); yield* t.say('lam', 'Với con thì chỉ có một ngày thôi. Với ba thì lâu lắm.');
    yield* t.say('bena', 'Con ngồi đây với ba được không? Con biết lái máy bay mà.'); yield* t.say('lam', 'Được. Con ngồi ghế bên kia, gài dây vào, rồi giữ vô lăng với ba.'); yield* t.walk(na, 66.5 * T + 2, 22 * T + 250, 120); na.act = 'ngoi'; na.look = 'ben'; na.a = 0; yield* t.wait(0.7); yield* t.say('toi', 'Giống hệt hình con bé vẽ trên lưng ghế số 9. “Con lái. Ba ngồi kế.”'); t.v.look = null;

    // ---- Down
    jump(18, 5); cap = 18 * 60 + 5; d.e.emit('chuongbay', P.than, -1); t.bark('soatve', 'Đủ hai mươi khách rồi. Mời quý khách về ghế, máy bay sắp hạ cánh.', 3); t.also(t.walk(man, 34 * T, mid, 260)); t.why('Bánh xe sắp chạm đất');
    yield* t.together('Về ghế, thắt dây an toàn', mine, {secs: 0.8, r: 46, look: 'ghengoi'}); shut = true; t.also((function* () { while (shut) { belt(d, mine); yield; } })()); t.goal('Hạ cánh'); yield* t.say('lam', 'Mũi Gió, đây là chuyến 07. Trên máy bay có hai mươi khách, xin được hạ cánh.'); yield* t.say('bena', 'Ba ơi, đèn kìa! Đèn quay kìa ba!'); yield* t.wait(0.6);
    cap = 18 * 60 + 9; now = 18 * 60 + 6; d.e.emit('no07', P.thung, -1, 1); lurch(1); yield* t.wait(0.5); t.bark('ban', '18:06 rồi! Cái thùng nổ ngoài khơi kìa!', 2.6); yield* t.wait(1.8); lurch(1); cabin.still = 1; d.e.emit('keotu', P.than, -1); d.e.emit('sapcua', P.than, -1); yield* t.wait(1.2); lurch(0.5); yield* t.wait(1.4); t.unbar(watch); const late = t.bar('Đồng hồ 18:06', () => 1, '#8be08a'); yield* t.wait(1.6);
    yield* t.say('ke', 'Chiếc máy bay chạy chậm dần, rồi dừng hẳn trên đường băng.'); late.name = 'Đồng hồ 18:07'; d.e.emit('chuong', P.than, -1); t.v.look = {x: man.x, y: man.y - 20}; yield* t.wait(1.2); yield* t.say('soatve', 'Quý khách tới nơi lúc 18:06. Bây giờ là 18:07.', 'Bảy năm nay, đồng hồ của tôi chưa bao giờ chạy tới số này.'); t.v.look = null; t.emote('vui', undefined, 2);

    // ---- Whoever waited comes to the door, and every ticket is punched.
    cabin.open = 1; d.s.dg.hunt.dark = 0; d.e.emit('cuabay', P.cua, -1); const ong = t.folk('gacden', P.cua.x, P.cua.y + 6, {kind: 'gacden', name: 'Ông Sáu Gác Đèn', fade: 0, speed: 70}); ong.a = Math.PI / 2; t.v.look = {x: ong.x + 40, y: ong.y + 40}; yield* t.wait(1);
    yield* t.say('ong', 'Chuyến 07 phải không? Mấy cô cậu tới trễ quá.', 'Ta giữ đèn chờ chuyến này bảy năm rồi. Ta biết thế nào cũng có ngày nó tới mà.'); yield* t.say('toi', 'Ông ấy nói bảy năm. Vậy là mình ra khỏi ngày 7 tháng 7 rồi!'); yield* t.say('soatve', 'Khoan đã, mời quý khách chờ một chút.', 'Tôi còn phải bấm ô “Tới nơi” cho từng người nữa.'); t.v.look = null; shut = false;
    t.also(t.walk(man, 46 * T, mid, 220)); t.goal('Đưa vé cho Người Soát Vé'); t.why('Ô “Tới nơi” bảy năm nay chưa bấm được cho ai'); yield* t.until(() => !man.to); yield* t.use({x: man.x, y: man.y + 34, act: 'Đưa vé', r: 88}); t.also((function* () { for (const q of [...seats].sort((a, b) => a.n - b.n)) { d.e.emit('dubam', q, -1, 'TỚI NƠI'); if (q.n % 3 === 1) d.e.emit('bamlo', q, -1); yield* t.wait(0.16); } })()); yield* t.wait(3.6);
    yield* t.look('vesap', 'soatve', 'Tấm vé này vẽ bằng sáp màu, không có trong sổ của tôi.', 'Mà trên vé có ghi nơi đến là NHÀ. Vậy thì tôi bấm được.'); d.e.emit('bamlo', man, -1); yield* t.say('soatve', 'Hai mươi khách, một cơ trưởng, và tôi. Trước giờ tôi quên đếm ông cơ trưởng, quên đếm luôn cả tôi.', 'Vậy là không dư ai hết.');
    yield* t.say('tin', 'Lạ thật. Tôi mới gặp bạn sáng nay, mà sao tôi thấy quen lắm.'); yield* t.say('toi', 'Bé Na cũng vậy, năm nào vẽ cũng đẹp hơn năm trước. Có lẽ mọi người không quên hết hẳn đâu.');
    yield* t.say('bodam', 'Sương quanh đảo tan rồi, tôi thấy được đất liền rồi! Tôi chèo thuyền vào liền đây, chờ tôi với!'); yield* t.lids(1, 0.7); yield* t.wait(0.9); const sao = t.folk('saodai', P.cua.x + 74, P.cua.y + 40, {kind: 'saodai', name: 'Sáo', fade: 0}); sao.a = Math.PI / 2; const down = at(44.6, 24); lam.look = undefined; lam.act = 'dung'; lam.x = down.x - 60; lam.y = down.y - 10; lam.a = 0; na.look = undefined; na.act = 'vui'; na.x = down.x - 20; na.y = down.y + 8; na.a = Math.PI / 2; sao.x = down.x + 40; sao.y = down.y - 2; sao.a = Math.PI; man.x = 49 * T; man.y = mid; ong.x = 41.6 * T; ong.y = mid - 8; d.heroes.forEach((h, k) => lay(d, h, {x: down.x + [-90, 0, 90, 150][k % 4], y: down.y + 60 + (k >> 2) * 8})); t.v.look = down; yield* t.lids(0, 0.8);
    yield* t.say('lam', 'Cảm ơn Sáo đã giữ cuộn băng.'); yield* t.say('saodai', 'Tôi mà nghe hết sớm hơn thì ông đã biết từ bảy năm trước.'); yield* t.say('lam', 'Tôi mà dám kéo tấm bạt lên thì cũng vậy. Sau này có chuyện gì thì mình hỏi nhau trước.');
    yield* t.say('nhabao', 'Tôi ghi lại hết rồi. Hãng bay ký tên, còn Phủ Bá Hộ trả tiền, tổng cộng tám mươi tư túi bạc.'); yield* t.say('lam', 'Tôi chưa xài đồng nào hết. Mai tôi đem nộp hết số bạc đó, rồi khai luôn phần của tôi.'); yield* t.say('phat', 'Khoan đã, mình chụp chung một tấm đi! Mọi người đứng dậy, lại đây hết giùm tôi!');
    // Everybody gets up and stands behind the party: two rows between the seats, the one with the camera in front.
    const up = seats.filter(q => q.kind && q !== na9).map(q => { const f = t.folk(q.kind, q.x, q.y + 14, {kind: q.kind, speed: 150}); f.phat = q.n === 20; q.kind = ''; return f; }), rest = up.filter(f => !f.phat).sort((a, b) => a.x - b.x), rows = Math.ceil(rest.length / 2);
    rest.forEach((f, k) => { const c = k >> 1, back = k % 2; f.to = at(44.6 + (c - (rows - 1) / 2) * 0.86 + (back ? 0.4 : 0), back ? 22.75 : 23.25); f.pace = 190; }); const cam = up.find(f => f.phat); if (cam) { cam.to = at(47.6, 25); cam.pace = 190; } yield* t.until(() => up.every(f => !f.to), 6); for (const f of up) { f.act = 'dung'; f.a = f.phat ? -Math.PI / 2 : Math.PI / 2; } yield* t.wait(0.5);
    yield* t.say('phat', 'Mọi người đứng sát vào thêm chút nữa! Một, hai, ba!'); for (const f of rest) f.act = 'vui'; d.e.emit('chop', down, -1); yield* t.wait(0.7);
    yield* t.look('chupchung', 'toi', 'Dưới tấm ảnh, Phát ghi: “Chuyến 07. Tới nơi 18:06. Đủ hết!”'); yield* t.look('tranhthu', 'bena', 'Con tặng bạn bức này. Lần này con vẽ biển có sóng, tại con mới được thấy sóng thật.'); yield* t.say('toi', 'Phía sau bức tranh có kẹp một mảnh giấy tím. Hình như cái này không phải của Bé Na.'); t.shard(); t.earn('Đưa chuyến 07 hạ cánh', 60); t.v.look = null; t.unbar(late);
    t.close('Chuyến 07 hạ cánh ở Mũi Gió lúc 18:06, trễ bảy năm. Người Soát Vé bấm ô “Tới nơi” cho từng người, rồi tự bấm vé của mình. Cơ trưởng Lâm cõng Bé Na xuống thang. Sáo tắt máy đài, lần đầu tiên không cần canh kênh nào nữa. Trên tờ nhiệm vụ của Cô Mận, chữ “Kỳ nghỉ mát miễn phí” đã bị gạch đi, bên cạnh ghi: đủ hai mươi người, đã về.', 'that', true);
    t.goal('Xong việc! Bước vào cổng để về Hội', at(52, 24)); d.openGate(at(52, 24.4));
  };
})();
