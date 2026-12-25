// Hội Thợ Săn: "Chuyến Bay 07", part 6: the island seven years later, where Captain Lâm goes every night, and part 7:
// flight 07 once more, this time all the way down. What is true, which question is answered where and which key opens
// what: prototypes/hoi-tho-san/truyen/chuyen-bay-07-khach-san.md. The rules of a place one searches: explore.js.
(() => {
  'use strict';
  const T = 64, TAU = Math.PI * 2, S = Tale.SCRIPTS, {KINDS, ITEMS, DOCS, ASKS} = Explore, {MOBS, ACT, Mob} = Dungeon;
  const pick = l => l[Math.floor(Math.random() * l.length)], roll = (lo, hi) => lo + Math.random() * (hi - lo), gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), shuffle = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]);

  for (const [w, h, l] of [[1, 1, 'bangcam hopphao banhmay hopmo onggio tangda0 vongsat cotanten mayghi bosac ghe07 lau07 denduong tuthuoc'], [2, 1, 'noinau tangda1 cayhs bangdu'], [1, 2, 'giuongxep'], [3, 1, 'bandai hangdu bangdung canhmay thuyenve'], [5, 1, 'xac07'], [6, 2, 'batdu'], [7, 2, 'may07']]) for (const k of l.split(' ')) KINDS[k] = {w, h};
  for (const k of 'cuaham mocdu banve giayghim vesao'.split(' ')) KINDS[k] = {wall: true};

  Object.assign(ITEMS, {
    binhoxy: {name: 'Bình dưỡng khí', means: 'Lấy trong xác máy bay. Kim chỉ còn hơn nửa bình.'}, acquy: {name: 'Ắc quy máy bay', means: 'Bảy năm không sạc, hết sạch điện.'}, acquysac: {name: 'Ắc quy đã sạc', means: 'Sạc bằng quạt gió trên chòi đài. Đủ kéo một cái mô tơ.'},
    trangso: {name: 'Trang sổ bị xé', means: 'Sáo xé ra khỏi sổ trông đài, đem kê chân bàn. Ghi lúc 18:03.'}, bang2: {name: 'Cuộn băng kênh hai', means: 'Tiếng Bé Na gọi ba, từ lúc 18:03 tới lúc chạm đất.'}, chot: {name: 'Xâu hai mươi cái chốt dù', means: 'Chốt chỉ rời ra khi dù đã bung. Đủ hai mươi cái.'},
    daydu: {name: 'Cuộn dây dù', means: 'Dài và chắc. Treo được cả người.'}, luoicua: {name: 'Lưỡi cưa sắt', means: 'Trong hộp đồ nghề trên thuyền. Còn bén.'}, vesau: {name: 'Tấm vé lật mặt sau', means: 'Điều 8: đi chuyến nào thì xuống từ chuyến đó.'}
  });

  Object.assign(ASKS, {
    demdi: {q: 'Đêm nào ông Lâm cũng ra khỏi khách sạn. Ông ấy đi đâu?', a: 'Vào nhà chứa máy bay. Bảy năm nay ông ấy ráp lại chiếc 07.'},
    thuyentrong: {q: 'Khách lên thuyền, ra khỏi sương thì biến mất. Vì sao?', a: 'Họ chưa xong chuyến bay. Đi chuyến nào thì phải xuống từ chuyến đó.'},
    mui: {q: 'Mũi, cánh, động cơ của chiếc 07 bị đem đi đâu?', a: 'Vào nhà chứa máy bay. Ông Lâm ráp lại nguyên một chiếc.'},
    dayan: {q: 'Hai mươi cái ghế trống. Người ngồi đây đi đâu hết?', a: 'Họ tự tháo dây an toàn, móc dù rồi nhảy.'},
    kenhhai: {q: 'Trang sổ trông đài bị xé ghi chuyện gì?', a: '18:03, Bé Na gọi ba trên kênh hai. Con bé xuống tới đất an toàn.'},
    phao: {q: 'Đêm đó Sáo nghe tiếng nổ trên bãi. Ai bắn ai?', a: 'Không ai bắn ai. Khách bắn pháo hiệu để gọi tàu.'},
    camqua: {q: 'Ông Lâm cắm bảng cấm ngoài bãi. Ngoài đó có gì?', a: 'Hai mươi cái dù gấp gọn. Ông ấy tưởng là hai mươi cái mộ nên không dám lại gần.'}
  });

  Object.assign(DOCS, {
    dsvung: {k: 'tay', name: 'Giấy ghim trong xác máy bay', t: 'Đồ của chiếc 07', l: ['Mũi, hai cánh: lấy rồi', 'Động cơ: lấy rồi, nổ được', 'Bánh xe: lấy rồi, bị kẹt', 'Ghế số 9: để yên đó', '', 'Dây an toàn: chưa dám xem'], note: ['Ông Lâm tháo dần chiếc 07 đem đi. Đem đi đâu vậy?', '“Dây an toàn: chưa dám xem.” Mấy sợi dây thì có gì mà không dám?'], ask: 'mui'},
    haimuoidu: {k: 'anh', name: 'Bức Sáo vẽ lúc 17:58', pic: 'haimuoidu', note: ['Hai mươi cái dù trên trời. Sáo ngồi trong chòi này vẽ, ngay ngày hôm đó.', 'Vậy là dù nào cũng bung. Còn xuống tới đất thì sao, bức vẽ không cho biết.'], find: 'du'},
    sodai: {k: 'so', name: 'Sổ trông đài của Sáo', t: 'NGÀY 7 THÁNG 7', l: ['17:30  Gió êm.', '17:50  Sương lên từ phía biển.', '17:58  Hai mươi cái dù.', '', '18:20  Tắt máy.'], note: ['Từ 17:58 nhảy thẳng tới 18:20. Ở giữa có một trang bị xé, còn sót mép giấy.', 'Mà đúng hai mươi mấy phút đó là lúc máy bay nổ.'], ask: 'kenhhai'},
    trangso: {k: 'tay', name: 'Trang sổ bị xé', t: '18:03, kênh hai', l: ['Có tiếng con nít gọi ba.', 'Tôi không biết phải trả lời sao.', 'Rồi có tiếng nổ.', 'Tôi tắt máy.', '', 'Tôi không dám nghe hết.'], note: ['18:03. Có tiếng con nít gọi ba trên kênh hai.', 'Sáo xé trang này đem kê chân bàn. Chắc là không muốn ai đọc.']},
    congthuc: {k: 'tay', name: 'Giấy dán trên thân cây', t: 'Nồi hoa sữa', l: ['Muốn nghỉ một đêm thì:', '1. Dập lửa.', '2. Khoá ống hoa.', '3. Mở nước vào, sau cùng.', '', 'Làm ngược là hơi phụt ra.'], note: ['Dập lửa, khoá ống hoa, rồi mới mở nước. Chữ này là chữ của ông Lâm.']},
    bangdu: {k: 'may', name: 'Bảng nhận dù', t: 'DÙ CỦA HÃNG BAY', l: ['Phát ra: 20', 'Trả lại: 20', 'Người trả ký tên: đủ 20', 'Người nhận: nhân viên số 2', 'Giờ nhận: 19:10'], note: ['19:10. Hơn một tiếng sau khi máy bay nổ, hai mươi người tự tay gấp dù rồi ký tên trả lại.', 'Không ai chết hết. Ghế số 9 ký hai chữ to đùng: NA.'], tell: 'chethet', find: 'tradu'},
    vesau: {k: 'may', name: 'Mặt sau tấm vé', t: 'ĐIỀU 8', l: ['Khách đi chuyến nào', 'thì xuống từ chuyến đó.', '', 'Ô “Tới nơi” chỉ được bấm', 'khi bánh xe chạm đất.'], note: ['Đi chuyến nào thì xuống từ chuyến đó. Vậy ra khỏi đảo bằng thuyền thì không được tính.', 'Họ không chết. Chuyến bay của họ chưa hạ cánh, nên họ lại về đầu ngày.'], set: 'q_thuyentrong a_thuyentrong q_thoat a_thoat', find: 'dieu8'},
    banve: {k: 'anh', name: 'Bản vẽ của ông Lâm', pic: 'banve07', note: ['Máy nổ được rồi, càng thì kẹt. Bên cạnh ghi “không có tay quay”.', 'Chở được hai người. “Cho con bay một vòng, trước 18:06 thì xuống.”']}
  });
  for (const [id, name, means, where] of [
    ['du', 'Hai mươi cái dù', 'Sáo thấy đủ hai mươi cái dù bung lúc 17:58.', 'Chòi đài'], ['dayan', 'Dây an toàn', 'Hai mươi sợi dây đều mở khoá, không sợi nào đứt. Khách tự rời ghế.', 'Xác máy bay'], ['kenh2', 'Tiếng gọi trên kênh hai', '18:03 Bé Na gọi ba. 18:20 con bé báo đã tới đất.', 'Chòi đài'],
    ['tradu', 'Bảng nhận dù', '19:10, đủ hai mươi người trả dù và ký tên.', 'Bãi cát'], ['dieu8', 'Điều 8', 'Đi chuyến nào thì xuống từ chuyến đó. Chuyến 07 phải hạ cánh.', 'Hang biển'], ['quay', 'Cái tay quay', 'Ông Lâm tìm nó bảy năm. Nó nằm trong túi chú Bảy, cách phòng ông mười bước.', 'Nhà chứa máy bay']
  ]) Saga.CLUES.dao.push({id, name, means, where});

  // ==== The nine places ==================================================================================
  const cua = (look, o = {}) => ({look, ...o});
  Explore.house('dao6', {
    name: 'Hòn Đảo, Bảy Năm Sau', start: 'mieng', dim: 0.3,
    bed: {room: 'mieng', x: 6.4, y: 4.4, *say(t, h, why) {
      if (why === 'hoasua') yield* t.say('saodai', 'Tỉnh chưa? Thấy bạn gục giữa rừng nên tôi nín thở chạy vào kéo ra.', 'Hoa sữa ở đó đặc lắm. Không có bình hơi thì đừng vào.');
      else yield* t.say('saodai', 'Tôi kéo mấy bạn ra tới đây. Ngồi thở một chút rồi đi tiếp.');
    }},
    rooms: {
      mieng: {name: 'Vách Đá', w: 14, h: 7, look: 'vach', things: [
        ['cuaham', 7, 0, {act: 'Xem cửa hầm', pop: 'Hầm này dẫn ngược về phòng số 6. Bản lề mới tra dầu.'}],
        ['denbao', 9, 0, {act: 'Xem cây đèn bão', pop: 'Đèn còn đầy dầu. Ông ấy mới thắp đây thôi.'}],
        ['ungmon', 6.6, 2.6, {act: 'Xem lối mòn', say: ['Dấu ủng chồng lên dấu ủng, lõm xuống cả tấc.', 'Hơn hai ngàn đêm đi cùng một lối thì mới mòn được như vầy.']}],
        ['tangda1', 11, 1, {act: 'Xem tảng đá', pop: 'Trên đá có vạch gạch đếm. Đếm tới bốn trăm thì ông ấy bỏ, không đếm nữa.'}],
        ['banhmay', 1, 5, {act: 'Xem bánh xe', pop: 'Bánh xe máy bay, mòn vẹt. Ai đó lăn tới đây rồi bỏ lại.'}],
        ['tangda0', 11, 5], ['lau07', 0, 1], ['lau07', 4, 6], ['lau07', 13, 5], ['lau07', 9, 6],
        ['xengdung', 2.6, 1.4, {id: 'xeng6', if: '!i_xeng', act: 'Lấy xẻng', once: true, get: 'xeng'}]
      ]},
      dai: {name: 'Chòi Đài', w: 11, h: 6, look: 'choi', things: [
        ['vesao', 1.6, 0, {act: 'Xem bức vẽ', doc: 'haimuoidu'}], ['bangtruc', 8.4, 0, {act: 'Xem sổ trông đài', doc: 'sodai'}], ['bandai', 3, 1, {id: 'may6', act: 'Xem máy đài', pop: 'Máy còn bắt được hai kênh. Kênh một là loa khách sạn, kênh hai là bộ đàm.'}],
        ['giaydat', 3.4, 2.4, {id: 'chanban', act: 'Xem chân bàn', if: '!i_trangso', run: CHANBAN}],
        ['mayghi', 7, 1, {id: 'maybang', act: 'Xem máy thu băng', run: BANGHAI}], ['bosac', 9, 1, {id: 'sac', act: 'Xem bộ sạc', run: SAC}],
        ['saodung', 6.2, 3.4, {id: 'sao6', act: 'Hỏi Sáo', run: HOISAO}], ['giuongxep', 0, 3, {act: 'Xem giường', pop: 'Một cái giường, một cái chén. Sáo ở đây một mình bảy năm.'}],
        ['ghean', 9.4, 4.2, {act: 'Xem thùng thư', pop: 'Một xấp thư gửi vào bờ, không lá nào gửi đi được.'}]
      ]},
      xac: {name: 'Xác Máy Bay', w: 18, h: 9, look: 'bai', things: [
        ['xac07', 5, 0], ['vetkeo', 13.4, 4.4, {act: 'Xem vết kéo', say: ['Vết kéo dài từ xác máy bay ra phía đường băng, cái mới đè lên cái cũ.', 'Mũi với hai cánh bị tháo đi mất rồi.'], ask: 'mui'}],
        ['tangda1', 1, 2, {act: 'Xem đống sắt', pop: 'Ốc vít xếp thành từng đống, cỡ nào ra cỡ đó.'}], ['cayhs', 12, 1], ['lau07', 0, 7], ['lau07', 3, 7], ['lau07', 10, 8], ['lau07', 16, 1], ['lau07', 17, 7], ['tangda0', 7, 6],
        ['vali', 9, 6, {act: 'Xem vali', pop: 'Vali trống không. Đồ bên trong đã có người xếp lại, đem trả về phòng.'}], ['banhmay', 14, 7, {act: 'Xem bánh xe', pop: 'Bánh trước, nổ lốp. Hai bánh sau thì không thấy đâu.'}]
      ]},
      trong07: {name: 'Trong Khoang Khách', w: 16, h: 5, look: 'khoang', things: [
        ['mocdu', 5, 0, {id: 'mocdu', act: 'Xem móc dù', say: ['Trên trần có hai mươi cái móc dù. Cái nào cũng trống.', 'Vậy là không ai kẹt lại trên này. Họ đi hết rồi, lúc máy bay còn trên trời.'], tell: 'dayan'}],
        ['giayghim', 11.6, 0, {id: 'gv6', act: 'Xem tờ giấy ghim', doc: 'dsvung'}],
        ['ghe07', 1, 1, {id: 'dayan', act: 'Xem dây an toàn', say: ['Dây an toàn mở khoá, vắt gọn sang một bên. Ghế kế bên cũng vậy.', 'Không sợi nào đứt. Người ta tự tháo dây rồi đứng dậy.'], ask: 'dayan', find: 'dayan'}],
        ['ghe07', 3, 1], ['ghe07', 7, 1, {act: 'Xem ghế số 12', pop: 'Ghế số 12. Túi lưng ghế còn tờ hướng dẫn nhảy dù, nhàu nát vì bị vò.'}], ['ghe07', 9, 1], ['ghe07', 13, 1],
        ['ghe07', 1, 3], ['ghe07', 4, 3, {id: 'ghe9t', act: 'Xem ghế số 9', say: ['Lưng ghế số 9 vẽ kín sáp màu. Một người lớn, một đứa nhỏ, cùng ngồi trước vô lăng.', 'Bên dưới viết: “Con lái. Ba ngồi kế.”']}], ['ghe07', 6, 3], ['ghe07', 11, 3],
        ['xeday', 14.6, 1.9, {act: 'Xem xe đẩy', pop: 'Xe đẩy trà. Ngăn dưới trống trơn, vừa đúng một đứa nhỏ.'}],
        ['tuthuoc', 15, 3, {id: 'binh', act: 'Mở tủ khẩn cấp', once: true, say: [['ban', 'Còn một bình dưỡng khí! Kim chỉ hơn nửa bình.'], ['toi', 'Đầu nối này vừa với mặt nạ của mình.']], get: 'binhoxy'}],
        ['namsan', 8.6, 2.5, {id: 'namsan', act: 'Nạy tấm sàn', if: '!u_namsan', need: 'sat', no: 'Tấm sàn bắt vít hai đầu, ở giữa hơi vênh. Cần thứ gì để nạy.', say: [['toi', 'Nạy bằng thanh sắt là lên. Dưới sàn có ắc quy của máy bay!'], ['ban', 'Hết điện rồi. Mà to cỡ này, sạc đầy thì kéo được cả cánh cửa.']], get: 'acquy'}]
      ]},
      rung: {name: 'Rừng Hoa Sữa', w: 18, h: 8, look: 'rung', things: [
        ['noinau', 9, 2, {id: 'noi', act: 'Xem nồi nấu', run: NOI}], ['cayhs', 1, 1], ['cayhs', 4, 4], ['cayhs', 13, 1], ['cayhs', 15, 5, {id: 'cay15', act: 'Xem thân cây', doc: 'congthuc'}], ['cayhs', 1, 6, {act: 'Xem gốc cây', pop: 'Ống đồng chạy từ nồi ra tới gốc cây này. Cây nào cũng có một ống.'}], ['cayhs', 10, 6],
        ['bangcam', 6, 1, {id: 'bang', act: 'Xem tấm bảng', say: ['“ĐỪNG ĐI QUA CHỖ NÀY.” Vẫn là chữ của ông Lâm.', 'Dấu ủng tới đây thì quay đầu. Lần nào cũng quay đầu.'], ask: 'camqua'}],
        ['lau07', 0, 3], ['lau07', 7, 5], ['lau07', 16, 3], ['tangda0', 12, 4], ['thungphi', 12, 2, {act: 'Xem thùng gỗ', pop: 'Cánh hoa sữa ủ đầy thùng, ngập tới miệng.'}]
      ]},
      baidu: {name: 'Bãi Cát', w: 18, h: 9, look: 'cat', things: [
        ['batdu', 5, 3, {id: 'bat', if: '!laybat', act: 'Kéo tấm bạt', secs: 1, run: BAT, at: [8, 5.35]}],
        ['hangdu', 5, 3, {look: 0, if: 'laybat'}], ['hangdu', 8, 3, {look: 1, if: 'laybat'}], ['hangdu', 5, 4, {look: 2, if: 'laybat'}], ['hangdu', 8, 4, {id: 'dongdu', look: 3, if: 'laybat', act: 'Xem đống dù', run: DU}],
        ['bangdu', 12, 2, {id: 'bd6', if: 'laybat', act: 'Xem tấm bảng', doc: 'bangdu'}],
        ['hopphao', 2, 6, {id: 'hopphao', act: 'Xem cái thùng', say: ['Thùng pháo hiệu, trống không. Vỏ pháo nằm rải trên cát, ba cái.', 'Tối đó Sáo nghe ba tiếng nổ. Là khách bắn pháo gọi tàu, chứ không ai bắn ai.'], set: 'q_phao', tell: 'phao'}],
        ['vongsat', 16, 2, {id: 'vong', act: 'Xem vòng sắt', run: VONG}], ['tangda1', 0, 1], ['tangda0', 3, 1], ['tangda0', 14, 7], ['lau07', 1, 8], ['lau07', 17, 7],
        ['duoiden', 11, 6.6, {act: 'Xem chỗ cát cháy', pop: 'Có người từng nhóm lửa ở đây. Hai mươi chỗ ngồi vòng quanh, cát còn lõm.'}]
      ]},
      hang: {name: 'Hang Biển', w: 14, h: 7, look: 'hang', things: [
        ['thuyenve', 5, 2, {id: 'thuyen', act: 'Xem chiếc thuyền', run: THUYEN}], ['tangda1', 0, 1], ['tangda1', 11, 5], ['tangda0', 2, 5], ['tangda0', 10, 1, {act: 'Xem hốc đá', pop: 'Nước chảy vòng vào đây, xoáy một vòng rồi mới ra. Thứ gì trôi cũng mắc lại.'}],
        ['mausap2', 9.4, 4.6, {act: 'Xem vệt vàng', pop: 'Sáp vàng, ngâm nước bong ra. Vé trong thuyền tấm nào cũng dính.'}], ['chaitrua', 3.6, 4.4, {act: 'Xem cái chai', pop: 'Chai rỗng, bên trong có mẩu giấy ướt nhoè. Chỉ đọc được chữ “Sáo”.'}]
      ]},
      duong: {name: 'Đường Băng', w: 26, h: 6, look: 'duong', things: [
        ['onggio', 2, 1, {act: 'Xem ống gió', pop: 'Ống gió mới thay vải. Có người còn cần biết gió thổi hướng nào.'}], ['denduong', 6, 0], ['denduong', 20, 0], ['denduong', 6, 5], ['denduong', 13, 5], ['denduong', 20, 5],
        ['hopmo', 16, 0, {id: 'hopmo', act: 'Xem hộp mô tơ', run: MOTO}], ['choi07', 9.4, 1.2, {act: 'Xem cây chổi', pop: 'Chổi mòn sát cán. Dựa tường còn mười mấy cây mòn y như vậy.'}],
        ['vachson', 21.6, 3.4, {act: 'Xem vạch sơn', say: ['Vạch sơn mới tinh, thẳng tắp từ đầu này tới đầu kia.', 'Người ta sơn đường băng để cho máy bay cất cánh, hoặc để cho nó đáp xuống.']}]
      ]},
      nha: {name: 'Nhà Chứa Máy Bay', w: 20, h: 10, look: 'ton', things: [
        ['may07', 6, 1, {id: 'may07', act: 'Xem chiếc 07', pop: 'Mặt trời với chiếc thuyền sơn trên thân, chép y như tranh của Bé Na.'}], ['bangdung', 16, 1, {act: 'Xem bàn đồ nghề', pop: 'Bảy cây búa, hai mươi mấy cái cờ lê. Cán cái nào cũng bóng vì cầm nhiều.'}],
        ['banve', 14.4, 0, {id: 'banve', act: 'Xem bản vẽ', doc: 'banve'}], ['canhmay', 0, 3, {act: 'Xem tấm cánh', pop: 'Cánh dự phòng, gò từ mái tôn khách sạn.'}], ['banhmay', 0, 5], ['sapvang', 17.6, 3.2, {act: 'Xem cục sáp', pop: 'Sáp vàng nấu lại từ nến. Ông ấy trám vé bằng thứ này.'}],
        ['dongho', 2, 0, {id: 'gio7', act: 'Xem đồng hồ', pop: 'Đồng hồ chấm công số 1. Bấm VÀO CA ở đây thì vào thẳng ngày 7 tháng 7.'}], ['thungphi', 19, 5, {act: 'Xem thùng dầu', pop: 'Dầu máy bay. Ông ấy lọc từng ca.'}], ['banhmay', 0, 7], ['hopphao', 19, 8]
      ]}
    },
    doors: [
      ['cdai', 'mieng', 3, 'dai', 5.5, 'n', cua('cuago')], ['cxac', 'mieng', 3.6, 'xac', 5, 'e', {}],
      ['crung', 'rung', 5, 'mieng', 4, 'e', {day: '-', act: 'Vào rừng', can: 'i_binhoxy', run: VAORUNG}],
      ['ctrong', 'xac', 6.2, 'trong07', 8, 'n', cua('', {low: 64, day: '-', act: 'Xem thân máy bay', can: 'i_xeng', run: DAO})],
      ['cduong', 'xac', 5, 'duong', 3, 'e', {}], ['cbai', 'rung', 7.8, 'baidu', 9, 'n', cua('', {})],
      ['chang', 'baidu', 5, 'hang', 4, 'e', {day: 'daytha', act: 'Xem xuống dưới', nd: 'Dưới này là hang, vách dựng đứng. Nhảy xuống thì không leo lên lại được.'}],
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
      return ['Đi theo dấu ủng của ông Lâm', 'Đêm nào ông ấy cũng ra khỏi khách sạn. Phải biết ông ấy làm gì'];
    },
    scenes: [
      {id: 'dai', in: 'dai', *run(t, h) {
        yield* t.say('saodai', 'Vào đi, coi chừng cái chân bàn. Bảy năm nay chưa có ai ghé chỗ này.'); yield* t.say('toi', 'Bạn từng nói ông Lâm lấy thuyền đi mất rồi. Thật ra đêm nào ông ấy cũng ở ngoài này.');
        yield* t.say('saodai', 'Đêm nào tôi cũng thấy đèn. Tôi tưởng người của hãng bay đi canh, nên tắt đèn ngồi im.', 'Bên nhà chứa máy bay có tiếng búa. Tôi cũng không dám qua coi.'); yield* t.say('ban', 'Hai người ở chung một hòn đảo bảy năm, vậy mà chưa từng nói chuyện với nhau?'); yield* t.say('saodai', 'Chưa. Giờ mới biết là ông ấy.');
      }},
      {id: 'xac', in: 'xac', *run(t, h) {
        yield* t.say('ban', 'Chiếc 07 đây rồi. Nó gãy ngang, cây mọc xuyên qua thân luôn.'); const a = h.pt('xac', 11, 5), b = h.pt('xac', 17.2, 5), f = t.folk('camden', a.x, a.y, {kind: 'camden', speed: 120, fade: 0}); t.v.look = {x: a.x + 60, y: a.y - 20}; t.emote('giat'); f.to = {...b};
        yield* t.say('toi', 'Có đèn kìa. Ông Lâm!'); while (f.to) yield; t.gone(f, true); yield* t.wait(0.6); t.v.look = null; yield* t.say('ban', 'Ông ấy đi về phía đường băng. Mà tiếng gì trong bụi cỏ vậy?'); t.d.e.emit('goi', t.me, -1);
        if (!(yield* h.fight('xac', ['validoi', 'khanuot', 'validoi', 'khanuot', 'khanuot'], {text: 'Đuổi đám vali hoang', why: 'Chúng làm ổ trong xác máy bay, thấy người là cắn'}))) return false;
      }},
      {id: 'trong07', in: 'trong07', *run(t) { yield* t.say('ban', 'Đây là khoang khách. Mình từng ngồi ở mấy cái ghế này.'); yield* t.say('toi', 'Bảy năm sau thì nó như vầy. Coi kỹ đi, biết đâu còn dấu của người ngồi ở đây.'); }},
      {id: 'duong', in: 'duong', *run(t, h) {
        yield* t.say('ban', 'Đường băng sạch trơn, không có một cọng cỏ. Đêm nào cũng có người quét.'); const p = h.pt('duong', 12.5, 1); t.v.look = {x: p.x, y: p.y}; yield* t.wait(0.9); for (let k = 0; k < 3; k++) { t.d.e.emit('ungcop', p, -1, '60'); yield* t.wait(0.5); }
        yield* t.say('toi', 'Có tiếng búa. Ông ấy đang ở trong nhà chứa máy bay.'); t.v.look = null; yield* t.say('ban', 'Cửa nhỏ bên hông cài chốt bên trong. Cửa lớn thì xích. Kêu ông ấy ra không?');
        yield* t.say('toi', 'Kêu thì nói gì? Ông ấy tin là hai mươi người chết hết rồi. Phải có bằng chứng đưa tận tay.', 'Kiếm bằng chứng trước, rồi mở cái cửa này.');
      }},
      {id: 'rung', in: 'rung', *run(t) { yield* t.say('ban', 'Trắng xoá như sương. Hoa nở kín từ dưới gốc lên.'); yield* t.say('toi', 'Có hơi nóng ở giữa rừng. Ai đó đang nấu thứ gì.'); }},
      {id: 'baidu', in: 'baidu', *run(t, h) {
        yield* t.wait(0.5); const q = h.pt('baidu', 8, 4); t.v.look = {x: q.x, y: q.y}; yield* t.wait(1.4); yield* t.say('ban', 'Dưới tấm bạt có mấy cái gò… Xếp thành hàng.'); yield* t.say('toi', 'Bốn hàng, mỗi hàng năm cái. Hai mươi.'); t.emote('im', undefined, 2); yield* t.wait(1.2); t.v.look = null;
        yield* t.say('ban', 'Vì vậy ông Lâm mới cắm bảng cấm. Ông ấy không dám đi qua chỗ này.');
      }},
      {id: 'hang', in: 'hang', *run(t, h) {
        yield* t.say('ban', 'Có chiếc thuyền mắc giữa hang! Là thuyền chở khách hôm qua mà.'); yield* t.say('toi', 'Trên thuyền không có ai. Chỉ có vé, rơi đầy.'); t.d.e.emit('goi', t.me, -1);
        if (!(yield* h.fight('hang', ['cuongve', 'cuongve', 'cuongve', 'cuongve', 'cuongve', 'cuongve'], {text: 'Xé đám cuống vé', why: 'Vé cũ bay lên, vây kín miệng hang'}))) return false;
      }},
      {id: 'nha', in: 'nha', run: NHA}
    ]
  });

  // ==== What happens at the things =======================================================================
  function* VAORUNG(t, h, by) {
    if (h.got('binhoxy')) { h.set('c_crung'); yield* t.say('ban', 'Gắn bình hơi vào mặt nạ rồi. Thở đều, đừng chạy phí hơi.'); return; }
    if (!h.has('q_rung')) { h.set('q_rung'); yield* t.say('toi', 'Mùi hoa sữa. Đứng ở bìa rừng mà đã thấy nặng mí mắt.'); yield* t.say('ban', 'Dấu ủng có đi vào trong. Hơi trong mặt nạ thì hết sạch từ lúc ở phòng số 6 rồi.'); }
    if (yield* h.pick('ban', 'Hay là nín thở chạy ào qua?', ['Chạy ào qua', 'Không, kiếm bình hơi đã'], 1)) return;
    yield* t.say('toi', 'Hít một hơi rồi chạy!'); t.d.e.emit('xihoi', by, -1); yield* t.wait(0.8); yield* t.say('ban', 'Mười bước… hai mươi bước… Chân sao nặng quá…'); yield* h.bed('hoasua');
  }
  function* DAO(t, h, by) {
    if (!h.got('xeng')) { yield* t.say('toi', 'Cát lấp kín chỗ gãy. Phải có xẻng mới vào được.'); return; }
    t.d.e.emit('dao', by, -1); yield* t.wait(0.9); t.d.e.emit('dao', by, -1); h.set('c_ctrong'); yield* t.say('ban', 'Xúc bớt cát là chui lọt. Trong này còn nguyên hàng ghế.');
  }
  // ---- The hut: the paper under the leg of the desk, the charger, the tape Sáo never heard to the end
  function* HOISAO(t, h) {
    const l = ['Đêm đó ngoài bãi có chuyện gì?', 'Trong rừng có gì?', 'Thuyền chở khách giờ ở đâu?', 'Không, vậy thôi']; const k = yield* h.pick('saodai', h.has('u_sao6x') ? 'Bạn muốn hỏi gì nữa?' : 'Bạn hỏi đi. Tôi biết gì thì nói đó.', l, 3); h.set('u_sao6x');
    if (k === 0) { yield* t.say('saodai', 'Trời vừa tối thì ngoài bãi có tiếng nổ. Một tiếng, rồi thêm hai tiếng nữa.', 'Tôi tưởng họ bắn nhau giành chỗ. Tôi chui xuống gầm bàn tới sáng, không dám ra coi.'); h.ask('phao'); yield* t.say('toi', h.has('a_phao') ? 'Không phải súng đâu. Là pháo hiệu, họ bắn để gọi tàu.' : 'Vậy là chưa ai biết chắc ngoài bãi có chuyện gì.'); if (h.has('a_phao')) yield* t.say('saodai', 'Pháo hiệu… Vậy là họ gọi cứu, mà tôi thì trốn.'); }
    else if (k === 1) yield* t.say('saodai', h.has('hethoa') ? 'Hết mùi rồi. Tối nay chắc tôi mở cửa sổ ngủ được.' : 'Cây hoa sữa, trồng để nấu tinh dầu. Đêm nào khói cũng bay qua đây, tôi phải nhét giẻ kín cửa.', ...(h.has('hethoa') ? [] : ['Có mặt nạ mà không có bình hơi thì cũng ngủ như thường.']));
    else if (k === 2) yield* t.say('saodai', 'Nước quanh đảo chảy vòng. Thứ gì trôi ra ngoài sương rồi cũng dạt về cái hang dưới bãi cát.', 'Tôi thả cả chục cái chai có thư ở trong. Cái nào cũng quay về đó.');
  }
  function* CHANBAN(t, h, by) {
    yield* t.say('ban', 'Bàn cập kênh, có người gấp giấy kê dưới chân.'); h.give('trangso', by, true); yield* h.read('trangso');
    if (h.has('a_kenhhai')) return; yield* t.say('saodai', 'Bạn lấy nó ra rồi hả. Tôi biết có ngày cũng có người thấy.', 'Tôi giữ cuộn băng của kênh hai, mà chưa từng mở lại.');
  }
  function* SAC(t, h, by) {
    if (h.got('acquysac') || h.has('mocap')) { t.pop(by, 'Bộ sạc trống rồi.'); return; }
    if (h.has('acvao')) { yield* t.say('saodai', 'Ắc quy chưa đầy. Gió yếu nên nó lên chậm lắm.', 'Có điện rồi thì cái máy thu băng cũng chạy được đó.'); return; }
    if (!h.got('acquy')) { t.pop(by, 'Bộ sạc, nối lên cái quạt gió trên mái. Đang không sạc gì.'); return; }
    h.lose('acquy'); h.set('acvao', 'u_sac'); t.d.e.emit('cham', by, -1); yield* t.say('ban', 'Kẹp hai đầu dây vào ắc quy. Kim nhích lên rồi.'); yield* t.say('saodai', 'Quạt gió quay chậm, phải chờ một lúc.', 'Mà có điện thì cái máy thu băng cũng chạy được. Cuộn kênh hai vẫn nằm trong đó.');
  }
  function* BANGHAI(t, h, by) {
    if (h.got('bang2')) { t.pop(by, 'Máy trống. Cuộn băng mình đang giữ.'); return; }
    if (!h.has('acvao')) { yield* t.say('toi', 'Máy thu băng của đài, ghi lại kênh hai cả ngày hôm đó. Mà không có điện.'); yield* t.say('saodai', 'Đừng tốn công. Nó tắt từ hôm đó tới giờ.'); return; }
    const n = yield* t.dial('saodai', 'Băng ghi cả ngày hôm đó. Bạn muốn nghe lúc mấy giờ?', 4, 1803); if (n < 0) return; t.d.e.emit('rotnuoc', by, -1);
    if (n !== 1803) {
      if (n === 1730) { yield* t.say('lam', 'Khoá tay lái. Tôi xuống trước.'); yield* t.say('toi', 'Giọng ông Lâm, lúc 17:30. Y như tờ giấy dán trong buồng lái.'); }
      else if (n === 1758) yield* t.say('toi', 'Tiếng gió, với tiếng vải bung phần phật. Đếm không kịp.');
      else if (n === 1806) { t.d.e.emit('no07', by, -1, 1); yield* t.wait(0.8); yield* t.say('saodai', 'Tiếng nổ. Tôi tắt máy ngay lúc đó.'); }
      else if (n > 1806 && n < 1821) yield* t.say('saodai', 'Chỗ này tôi chưa nghe bao giờ. Mà nghe lưng chừng vầy không hiểu gì hết, tua lại sớm hơn đi.');
      else if (n > 1803 && n < 1806) yield* t.say('toi', 'Có người đang nói dở câu. Phải tua sớm hơn một chút.');
      else if (n % 100 > 59 || n > 2359) t.pop(by, 'Làm gì có giờ đó.'); else yield* t.say('toi', pick(['Chỉ có tiếng rè.', 'Tiếng sóng, tiếng rè. Không ai nói gì hết.', 'Không có gì. Phải biết đúng giờ mới được.']));
      return;
    }
    yield* t.say('saodai', 'Khoan đã. Khúc này tôi biết. Tôi nghe được nửa chừng rồi tắt.', 'Bảy năm nay tôi không dám nghe tiếp. Mấy bạn ngồi đây với tôi được không?');
    const p = h.pt('dai', 6.2, 3.4); t.why('Sáo chưa từng dám nghe hết cuộn băng này'); yield* t.together('Ngồi nghe cùng Sáo', [[-70, 16], [74, 16], [-34, 58], [40, 58]].map(([x, y]) => ({x: p.x + x, y: p.y + y})), {secs: 1.6, r: 44, look: 'can'});
    t.d.e.emit('chuong', by, -1); yield* t.wait(0.7); yield* t.say('bena', 'Ba ơi, ba! Con mượn máy bộ đàm trong buồng lái. Trong đó đâu có ai.', 'Con đang bay! Cái dù to lắm. Bà ngoại bay ở dưới con.', 'Con xuống trước rồi đợi ba.');
    t.d.e.emit('no07', by, -1, 1); t.emote('giat'); yield* t.wait(1); yield* t.say('saodai', 'Tới đây là tôi tắt máy. Tôi nghĩ con bé…'); yield* t.say('toi', 'Đừng tắt. Để nó chạy tiếp.');
    for (let u = 0; u < 3.2; u += t.dt) yield; yield* t.say('bena', '…Con tới đất rồi. Có cát nữa. Ba đâu rồi?', 'Ba nghe con không?'); yield* t.wait(0.8); t.emote('khoc', undefined, 3);
    yield* t.say('saodai', 'Con bé còn sống. Nó xuống tới đất đàng hoàng.', 'Tôi mà nghe thêm một phút là tôi biết rồi.'); h.answer('kenhhai'); t.find('kenh2'); yield* t.say('ban', 'Ông Lâm đắp mộ cho Bé Na vì chỉ tìm thấy cái ba lô. Ông ấy chưa từng nghe cuộn băng này.');
    yield* t.say('saodai', 'Bạn đem cho ông ấy nghe đi. Ắc quy cũng đầy rồi, cầm luôn.'); h.give('bang2', by, true); h.give('acquysac', by); h.set('u_maybang');
  }
  // ---- The wood: air for a minute and a half, and a still that wants its three steps in the right order
  function* NOI(t, h, by) {
    if (h.has('hethoa')) { t.pop(by, 'Nồi nguội rồi.'); return; }
    if (!h.has('u_noix')) { h.set('u_noix'); yield* t.say('toi', 'Nồi chưng hoa sữa, bên dưới còn đỏ lửa. Ống đồng chạy về phía khách sạn.'); }
    const right = ['Dập lửa', 'Khoá ống hoa', 'Mở nước vào']; let left = [right[2], right[0], right[1]], ok = true;
    for (let k = 0; k < 3; k++) { const l = left, w = yield* h.pick('toi', ['Có ba chỗ vặn. Làm gì trước?', 'Rồi làm gì nữa?', 'Còn một chỗ cuối.'][k], l, l.indexOf(right[k])); t.d.e.emit(l[w] === right[0] ? 'xihoi' : 'rotnuoc', by, -1); if (l[w] !== right[k]) { ok = false; break; } left = l.filter((_, n) => n !== w); }
    if (!ok) { t.d.e.emit('xihoi', by, -1); t.d.e.emit('khackhoi', by, -1); h.air = Math.max(6, (h.air ?? 60) - 22); yield* t.say('ban', 'Hơi phụt ra mù mịt! Sai thứ tự rồi, mà bình thì sắp cạn!'); return; }
    h.set('hethoa', 'u_noi'); t.d.e.emit('khackhoi', by, -1); yield* t.wait(0.8); yield* t.say('ban', 'Lửa tắt, nước vào. Khói loãng dần rồi kìa.'); yield* t.say('toi', 'Tháo mặt nạ ra được rồi. Từ giờ khách sạn không còn hoa sữa để xông nữa.');
  }
  function* HOI(t, h) {
    const ALL = 95; h.air = ALL; let bar = null;
    while (!h.has('hethoa')) {
      if (h.room() === 'rung') { bar ||= t.bar('Hơi trong bình', () => h.air / ALL, '#8fd8ff'); if (!t.held && !h.busy) h.air -= t.dt; if (h.air <= 0) { t.unbar(bar); bar = null; h.air = ALL; while (h.busy) yield; yield* t.say('ban', 'Hết hơi rồi… Mắt mở không lên nữa…'); yield* h.bed('hoasua'); } }
      else { if (bar) t.unbar(bar); bar = null; h.air = Math.min(ALL, h.air + t.dt * 8); } yield;
    }
    if (bar) t.unbar(bar);
  }
  // ---- The beach: what twenty mounds are
  function* BAT(t, h, by) {
    if (yield* h.pick('ban', 'Kéo tấm bạt ra không?', ['Kéo. Phải biết chắc', 'Khoan, để mình thở đã'], 0)) return;
    t.d.e.emit('keotu', by, -1); yield* t.wait(1); h.set('laybat', 'u_bat'); t.d.e.emit('tinhday', by, -1); yield* t.wait(0.7); yield* t.say('ban', 'Dù! Toàn là dù, gấp vuông vức, xếp thành chồng!'); yield* t.say('toi', 'Không phải mộ. Ông Lâm đứng từ xa thấy hai mươi cái gò rồi quay đầu, chưa một lần kéo tấm bạt lên.'); h.set('q_camqua'); h.answer('camqua');
    t.d.e.emit('goi', by, -1); yield* t.say('ban', 'Khoan, có mấy cái đang phồng lên kìa!');
    yield* h.fight('baidu', ['duhoang', 'duhoang', 'duhoang', 'duhoang', 'duhoang'], {text: 'Giật xuống đám dù hoang', why: 'Dù bỏ ngoài gió bảy năm, thấy người là chụp xuống'});
  }
  function* DU(t, h, by) {
    if (h.got('chot')) { t.pop(by, 'Hai mươi cái dù, gấp ngay ngắn. Có hai cái cột chung với nhau.'); return; }
    yield* t.say('toi', 'Dù nào cũng ghi số ghế. Dù số 9 với số 10 cột chung, chắc là Bé Na với bà ngoại.', 'Chốt kéo rời ra hết rồi, có người xâu lại thành một xâu.'); h.give('chot', by, true); h.give('daydu', by, true); h.set('u_dongdu'); t.d.e.emit('nhatdo', by, -1); yield* t.say('ban', 'Chốt chỉ rời ra khi dù đã bung. Hai mươi cái chốt, hai mươi cái dù bung. Lấy luôn cuộn dây dù này đi.');
  }
  function* VONG(t, h, by) {
    if (h.has('daytha')) { t.pop(by, 'Dây cột chắc rồi, leo xuống được.'); return; }
    if (!h.got('daydu')) { yield* t.say('toi', 'Vòng sắt đóng vào đá, để cột thuyền. Ngay bên dưới là miệng hang.', 'Có sợi dây nào dài thì leo xuống được.'); return; }
    h.lose('daydu'); h.set('daytha', 'u_vong'); t.d.e.emit('keotu', by, -1); yield* t.say('ban', 'Cột dây dù vào vòng sắt, thả xuống. Dây này chịu được cả người lẫn dù.');
  }
  // ---- The cave: where everything comes back to
  function* THUYEN(t, h, by) {
    if (h.got('luoicua') || h.has('cuaxich')) { t.pop(by, 'Vé vẫn nằm đúng trên từng chỗ ngồi.'); return; }
    yield* t.say('toi', 'Mỗi chỗ ngồi một tấm vé. Người thì đi đâu mất, vé thì ở lại.', 'Vé nào cũng dính sáp vàng. Lật thử mặt sau coi.'); yield* h.read('vesau'); h.give('vesau', by, true);
    yield* t.say('ban', 'Sáo nói mấy đội tới trước lên thuyền là về được luôn mà. Sao khách thì không?'); yield* t.say('toi', 'Mấy đội đó tới đây bằng cổng, giống mình. Khách thì tới bằng chuyến 07.');
    yield* t.say('ban', 'Vậy ông Lâm thấy thuyền trống là thấy thật. Mà ông ấy đoán sai lý do.'); yield* t.say('toi', 'Muốn đưa họ về thì chuyến 07 phải hạ cánh, ngay trong ngày đó.', 'Mà chiếc 07 thì gãy làm đôi ngoài bãi rồi…'); yield* t.say('ban', 'Dưới ghế thuyền có hộp đồ nghề. Có cái lưỡi cưa sắt, còn bén.'); h.give('luoicua', by); h.set('u_thuyen');
  }
  // ---- The hangar: a chain, a motor, and what the motor wakes up
  function* CUANHA(t, h, by) {
    if (h.has('cuaxich')) { t.pop(by, 'Xích đứt rồi, mà cửa nặng quá. Phải có mô tơ kéo.'); return; }
    if (!h.got('luoicua')) { t.d.e.emit('khoacua', by, -1); t.pop(by, 'Xích to bằng cổ tay. Bắn cũng không đứt.'); return; }
    for (let k = 0; k < 3; k++) { t.d.e.emit('caycua', by, -1); yield* t.wait(0.55); } h.set('cuaxich'); h.lose('luoicua'); yield* t.say('ban', 'Cưa đứt rồi! Cái lưỡi cưa cũng cùn luôn.'); if (!h.has('mocap')) yield* t.say('toi', 'Bốn người đẩy cũng không nhúc nhích. Cửa này kéo bằng mô tơ.'); else yield* MOCUA(t, h, by);
  }
  function* MOTO(t, h, by) {
    if (h.has('mocap')) { t.pop(by, h.has('cuaxich') ? 'Mô tơ kéo xong rồi, còn nóng.' : 'Mô tơ có điện rồi. Xích còn giữ cửa lại.'); return; }
    if (!h.got('acquysac')) { yield* t.say('toi', h.got('acquy') ? 'Ắc quy lắp vừa, mà nó hết điện rồi. Phải sạc đã.' : 'Mô tơ kéo cửa, chỗ để ắc quy trống không. Ông Lâm tháo ra để không ai mở được từ bên ngoài.'); return; }
    h.lose('acquysac'); h.set('mocap', 'u_hopmo'); t.d.e.emit('mayno', by, -1); yield* t.wait(0.7); yield* t.say('ban', 'Mô tơ chạy rồi! Đèn đường băng cũng sáng lên một lượt!'); yield* t.say('toi', 'Trên cột đèn có gì kìa. Dù mắc trên đó, giờ thấy đèn nên tỉnh dậy.');
    if (!(yield* h.fight('duong', ['duhoang', 'khanuot', 'duhoang', 'khanuot', 'duhoang', 'duhoang'], {text: 'Dọn đường băng', why: 'Đèn sáng làm chúng tỉnh dậy hết'}))) return; if (h.has('cuaxich')) yield* MOCUA(t, h, by); else yield* t.say('toi', 'Mô tơ gầm lên mà cửa không nhích. Tại sợi xích.');
  }
  function* MOCUA(t, h) { const p = h.pt('duong', 12.5, 0.6); t.v.look = p; t.d.e.emit('mocua', p, -1); t.d.e.emit('keotu', p, -1); yield* t.wait(1.2); yield* t.say('ban', 'Cửa lên rồi. Trong đó sáng đèn.'); t.v.look = null; }

  // ==== Captain Lâm =====================================================================================
  function* NHA(t, h) {
    const d = t.d, at = h.pt('nha', 9.6, 5.2); if ((t.bag.lam || 0) > 2) { yield* XONG(t, h, at); return; } const lam = t.folk('colam', at.x, at.y, {kind: 'colam', name: 'Cơ Trưởng Lâm', fade: 0, speed: 80}); lam.a = -Math.PI / 2; lam.look = 'sau'; const plane = h.pt('nha', 9.6, 2.4);
    if (!h.has('gaplam')) {
      t.v.look = plane; yield* t.wait(1.6); yield* t.say('ban', 'Máy bay! Nguyên một chiếc 07!'); yield* t.say('toi', 'Mũi lấy ở xác cũ, cánh gò bằng mái tôn. Ông ấy ráp lại từng miếng, suốt bảy năm.'); h.answer('demdi'); h.set('q_mui'); h.answer('mui'); t.v.look = {x: lam.x, y: lam.y}; yield* t.wait(0.5); lam.look = undefined; lam.a = Math.PI / 2; t.emote('giat', [lam]); yield* t.wait(0.7);
      yield* t.say('lam', 'Quý khách đi xa quá rồi. Chỗ này không có trong chương trình tham quan.'); yield* t.say('toi', 'Ông ráp chiếc này lại để làm gì?'); yield* t.say('lam', 'Để đẩy nó qua cái đồng hồ kia, vào lại ngày 7 tháng 7. Cho con bé bay một vòng với tôi.', 'Bay một vòng thôi, trước 18:06 thì xuống. Mà bánh xe kẹt, tôi chưa dám cất cánh.');
      yield* t.say('ban', 'Rồi hai mươi người kia thì sao?'); yield* t.say('lam', 'Họ chết rồi. Ở trong ngày đó thì họ còn được ăn sáng.', 'Quý khách muốn về thì về. Ngoài kia tôi còn một chiếc thuyền, chìa khoá đây. Để yên cho ngày này.'); t.v.look = null;
      const k = yield* h.pick('lam', 'Ông Lâm chìa ra một chùm chìa khoá. Cầm lấy là về được tới nhà.', ['Không về. Ông phải xem mấy thứ này', 'Cầm chìa khoá, đi về'], 0);
      if (k) { yield* IM(t, h, lam); return false; }
      h.set('gaplam'); yield* t.say('toi', 'Hai mươi người đó còn sống. Mình có bằng chứng.'); yield* t.say('lam', 'Đừng nói nữa. Ai cũng nói vậy, rồi thuyền nào cũng trống.', 'Tôi mời quý khách ra khỏi đây.');
    } else yield* t.say('lam', 'Tôi mời quý khách ra khỏi đây rồi mà.');
    t.gone(lam); if (!(yield* TRAN(t, h, at))) return false; yield* XONG(t, h, at);
  }
  // Leave it as it is: the party goes home, and at seven in the morning a child laughs in the corridor.
  function* IM(t, h, lam) {
    yield* t.say('toi', '…Vậy thì tụi mình về.'); lam.a = -Math.PI / 2; lam.look = 'sau'; yield* t.say('lam', 'Cảm ơn quý khách. Chúc quý khách đi đường bình an.'); yield* t.lids(1, 1.6); t.d.e.emit('chuong', t.me, -1); yield* t.wait(1.2); yield* t.say('loaphong', 'Kính chào quý khách. Bây giờ là bảy giờ sáng.'); t.d.e.emit('cuoinho', t.me, -1); yield* t.wait(1);
    t.close('Cả đội về tới bờ bằng chiếc thuyền thứ hai. Trên đảo, bảy giờ sáng lại tới, hai mươi người lại thức dậy và không nhớ gì. Cuộn băng, xâu chốt dù và tấm vé vẫn nằm trong túi. Lần sau quay lại, cả đội sẽ đứng ngay trước cửa nhà chứa máy bay.', 'im', false); t.d.finish('thang');
  }
  // What he says, what in the pocket answers it, and what he says then.
  const CLAIMS = [
    {has: 'chot', say: ['Họ chết hết rồi! Tôi nghe tiếng nổ. Tôi thấy hai mươi cái gò ngoài bãi!'], ask: 'Ông ấy nói hai mươi người đã chết. Đưa cho ông ấy thứ gì?', *then(t) {
      yield* t.say('toi', 'Hai mươi cái chốt dù. Dù có bung thì chốt mới rời ra. Mấy cái gò đó là dù, gấp gọn, có ký tên.'); yield* t.say('lam', 'Dù…?', 'Tôi đứng ở bìa rừng. Tôi chưa bao giờ dám đi tới gần.'); yield* t.say('ban', 'Ông cắm bảng cấm mà cấm chính ông thôi.'); yield* t.say('lam', 'Vậy sao thuyền nào ra khỏi sương cũng trống không?');
    }},
    {has: 'vesau', say: ['Thuyền ra khỏi sương là trống trơn! Chính mắt tôi thấy, sáu lần!'], ask: 'Ông ấy nói ra khỏi đảo là biến mất. Đưa cho ông ấy thứ gì?', *then(t) {
      yield* t.say('toi', 'Đọc mặt sau đi. “Khách đi chuyến nào thì xuống từ chuyến đó.”'); yield* t.say('lam', 'Chuyến đó… chưa xong.', 'Tôi bỏ chuyến đó lúc 17:30. Tôi là người lái mà tôi xuống trước.'); yield* t.say('toi', 'Vì vậy họ mới kẹt. Chuyến 07 chưa hạ cánh, nên ai cũng phải quay lại đầu ngày.');
    }},
    {has: 'bang2', say: ['Hết ngày thì hết con bé! Tôi chỉ tìm thấy cái ba lô! Tôi lặn tới sáng!'], ask: 'Ông ấy nói Bé Na không còn. Đưa cho ông ấy thứ gì?', *then(t) {
      yield* t.say('toi', 'Kênh hai, lúc 18:03. Ông nghe đi.'); t.d.e.emit('chuong', t.me, -1); yield* t.wait(0.6); yield* t.say('bena', 'Ba ơi, ba! Con đang bay! Con xuống trước rồi đợi ba.'); yield* t.wait(1); yield* t.say('bena', '…Con tới đất rồi. Ba đâu rồi?'); yield* t.wait(1.2);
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
        const [bad] = list.splice(k, 1); yield* t.say('lam', bad[0] === 'sobac' ? 'Tiền đó tôi không đụng tới. Đừng đem nó ra nói chuyện với tôi.' : 'Cái đó thì nói được gì? Tránh ra!'); const w = d.wave(['duhoang', 'duhoang'], c, {lo: 80, hi: 220}); t.goal('Gỡ mấy cái dù rớt từ trên trần'); t.why('Đưa sai thứ rồi. Xử xong thì đưa thứ khác'); while (!h.fell && !d.done(w)) yield; if (h.fell) return;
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
    yield* t.say('lam', 'Con bé gọi tôi.', 'Tôi ở ngay trên đảo này. Nó đứng cách tôi có một cánh rừng.'); yield* t.say('ban', 'Tối đó ai cũng uống trà rồi ngủ. Sáng dậy thì lại là ngày 7 tháng 7, nên không ai kể được cho ông nghe.');
    yield* t.say('bodam', 'Tôi cũng có lỗi. Tôi có cuộn băng, mà tôi chỉ dám nghe một nửa.'); yield* t.say('lam', 'Còn tôi có hai mươi cái dù, mà tôi không dám lại gần.'); lam.act = 'dung'; yield* t.wait(0.6);
    yield* t.say('toi', 'Chuyến 07 phải hạ cánh trong ngày đó, thì ô “Tới nơi” mới được bấm. Ông lái được không?'); yield* t.say('lam', 'Lái được. Tôi tháo ráp nó bảy năm, con ốc nào tôi cũng thuộc.', 'Mà càng kẹt thì không đáp được. Phải quay bằng tay. Cái tay quay đó tôi tìm bảy năm rồi không ra.');
    yield* h.read('banve'); yield* t.say('toi', 'Tay quay… Có phải cái này không?'); t.d.e.emit('nhatdo', t.me, -1, 'tay'); t.emote('giat', [lam]); yield* t.wait(0.7); yield* t.say('lam', 'Ở đâu ra vậy?'); yield* t.say('ban', 'Trong túi áo chú Bảy, thợ máy ghế 14. Chú nói đi đâu cũng đem theo.');
    yield* t.say('lam', 'Anh Bảy ngủ cách phòng tôi mười bước.', 'Nội quy do tôi viết: không gọi khách dậy. Nên bảy năm tôi không hỏi ai một câu.'); t.find('quay');
    yield* t.say('ban', 'Vậy lấy chiếc này đẩy vào ngày đó luôn?'); yield* t.say('lam', 'Chiếc này chở được hai người. Hai mươi người thì phải là chiếc 07 thật.', 'Nó vẫn bay mỗi chiều, có người rơm cầm lái. Lần này tôi ngồi vào chỗ đó.'); yield* t.say('toi', 'Còn cái thùng ở khoang hàng, 18:06 là nổ.'); yield* t.say('lam', 'Phải cho nó xuống biển trước. Mấy bạn lo cái thùng, tôi giữ tay lái.', 'Năm đó tôi nhảy trước. Lần này tôi không nhảy.');
    yield* t.say('bodam', 'Tôi không có vé nên không vào được. Tôi mở kênh hai chờ ở đây.', 'Lần này tôi nghe tới cuối.'); t.v.look = null; h.set('xonglam');
    const k = h.pt('nha', 2, 0.4); lam.to = {x: k.x + 104, y: k.y + 44}; t.goal('Vào lại ngày 7 tháng 7'); t.why('Chuyến 07 phải hạ cánh thì hai mươi người mới về được');
    yield* t.together('Đứng trước đồng hồ, cùng vào ca', [[0, 40], [56, 72], [-52, 72], [24, 116]].map(([x, y]) => ({x: k.x + x, y: k.y + y})), {secs: 1.4, r: 42, look: 'can'}); while (lam.to) yield; yield* t.say('lam', 'Bảy năm tôi bấm cái này một mình.'); t.d.e.emit('chamcong', k, -1, 'vao'); yield* t.lids(1, 0.8); h.set('het'); yield* t.turn(6);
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
    if (h.has('ngoai')) { yield* t.lids(0, 0.9); yield* t.say('toi', 'Mình vẫn ở ngoài vách đá. Đồ trong túi với cuốn sổ còn đủ.'); }
    else {
      yield* t.lids(0, 1.1); yield* t.say('ban', 'Ra tới ngoài rồi. Đường hầm thông thẳng ra vách đá.'); yield* t.say('toi', 'Ngoài này là bảy năm sau. Trời sắp tối, vậy mà đèn bão đã thắp sẵn.'); yield* t.say('ban', 'Dấu ủng của ông Lâm. Đêm nào ông ấy cũng đi lối này, mà đi đâu?'); h.ask('demdi');
      yield* t.say('bodam', 'A lô, nghe rõ không? Tôi ở trong chòi đài, ngay phía trên vách đá.'); yield* t.say('toi', 'Ông Lâm nói thuyền chở khách ra khỏi sương là trống trơn. Hôm qua bạn có thấy vậy không?'); yield* t.say('bodam', 'Tôi đứng trên tháp, chỉ thấy thuyền vào sương rồi quay ra. Trong sương có gì thì tôi chịu.');
      yield* t.say('ban', 'Hai mươi người đó giờ ở đâu? Không lẽ chết hết thật?'); h.ask('thuyentrong'); h.ask('chethet'); yield* t.say('toi', 'Chưa biết. Ông Lâm cũng chỉ thấy có một chiếc thuyền trống. Mình phải tự đi coi.'); h.set('ngoai');
    }
    yield* h.run();
  };

  // ==== 7 · Hạ Cánh ======================================================================================
  // The same plane (flight.js: maybay), everybody awake, a real pilot in the chair. No monsters: a crate that has to go, a
  // lamp to be found in the fog, wheels that are stuck, a child who hides, and a minute no watch in this day has ever shown.
  S.dao7 = function* (t, d) {
    const {lay, ASLEEP, WAKES} = Trek.AIR, P = d.pt, n = Math.max(4, t.many), mine = Array.from({length: n}, (_, k) => P['ghe' + (k + 1)]), lock = d.plan.locks[0], mid = P.than.y + 2 * T, at = (x, y) => ({x: x * T, y: y * T});
    d.plan.seats.slice(0, n - 4).forEach(k => d.unbolt(k));
    const cabin = d.thing('than', P.than.x, P.than.y, {open: 0, dark: 0, shake: 0, red: 0}), crate = d.thing('thungno', P.thung.x - 32, P.thung.y + 26, {hot: 0, whole: 1}), bulk = d.thing('vach', 30 * T, 24.5 * T, {shut: 1}), home = crate.x;
    const seats = Array.from({length: 20}, (_, k) => d.thing('ghe', P['ghe' + (k + 1)].x, P['ghe' + (k + 1)].y, {n: k + 1, own: k < n ? 1 : 0, who: 0, kind: k < n ? '' : WAKES[ASLEEP[k - 4]] || 'khacha'})), na9 = seats[8];
    d.thing('buonglai', 66.5 * T, 22 * T); d.thing('xeday', P.xeday.x, P.xeday.y, {look: 1}); for (const [x, y, look] of [[22.5, 22.9, 0], [23, 26.9, 1], [28, 22.9, 2]]) d.thing('kienhang', x * T, y * T, {look});
    const lam = t.folk('colam', 66.5 * T + 14, 22 * T + 71, {kind: 'colam', name: 'Cơ Trưởng Lâm', act: 'ngoi', look: 'ben'}); lam.a = 0; const man = t.folk('soatve', 33.2 * T, mid, {sheet: 'q', kind: 'soatve', name: 'Người Soát Vé', big: true, speed: 120}); d.s.dg.hunt.dark = 0.24;
    let shut = true; t.also((function* () { while (shut) { d.heroes.forEach((h, k) => lay(d, h, mine[k])); yield; } })());

    // The time. It stands still while somebody talks, and it never gets past what has to be done first.
    let now = 17 * 60 + 36, cap = 18 * 60 + 6, run = false, pace = 9, gone = false; const face = () => { const m = Math.floor(now); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }, jump = (h, m) => { now = Math.max(now, h * 60 + m); };
    const watch = t.bar('17:36', () => Math.max(0, (18 * 60 + 6 - now) / 30), '#ffb45a'); t.also((function* () { for (;;) { watch.name = 'Đồng hồ ' + face() + (gone ? '' : ' · thùng nổ lúc 18:06'); if (run && !t.held) now = Math.min(cap, now + t.dt / pace); yield; } })());
    const lurch = (k = 0.6) => { d.e.emit('nghieng', P.than, -1); cabin.shake = k; t.also((function* () { while (cabin.shake > 0) { cabin.shake = Math.max(0, cabin.shake - t.dt * 0.9); yield; } })()); };

    yield* t.wait(1.2); d.e.emit('gio', P.than, -1); yield* t.wake(0.7);
    yield* t.say('ban', '17:36. Mình ngồi trên chuyến 07 rồi, mà lần này không ai ngủ hết.'); yield* t.say('toi', 'Cả ngày nay mình gõ cửa từng phòng, kể cho từng người nghe. Trà thì đổ hết xuống bồn.'); d.e.emit('chuong', P.than, -1);
    yield* t.say('lam', 'Đây là cơ trưởng. Không phải băng ghi âm đâu.', 'Hôm nay tôi ngồi ở đây cho tới khi bánh xe chạm đất.'); t.v.look = {x: man.x, y: man.y - 20}; yield* t.wait(0.7);
    yield* t.say('soatve', 'Mặt sau tấm vé có chữ. Tôi soát vé bảy năm mà chưa lật lại lần nào.', 'Mời quý khách rời ghế. Hôm nay được phép.'); t.v.look = null; shut = false; run = true;

    // ---- The crate. Out of the hold before the minute it was made for.
    let open = false, loose = false, laps = 0;
    const throwOut = function* () {
      if (!open) {
        t.goal('Mở khoang hàng', P.cuahang); t.why('Khoá bằng cái giờ mà đồng hồ nào cũng chỉ'); let ok = false;
        while (!ok) { yield* t.use({...P.cuahang, act: 'Bấm khoá số', lit: 'vach', r: 76}); const k = yield* t.dial('okhoa', 'Ổ khoá có bốn ô số.', 4, 1806); ok = k === 1806; if (k >= 0 && !ok) { d.e.emit('khoacua', P.cuahang, -1); t.bark('ban', 'Không phải. Cái giờ mà đồng hồ nào trên máy bay cũng chỉ.'); now += 1; } }
        open = true; d.unbolt(lock); bulk.shut = 0; d.e.emit('mocua', P.cuahang, -1);
      }
      const by = {x: crate.x, y: P.thung.y + 70}; t.goal('Cho cái thùng xuống biển', by); t.why('Nó nổ lúc 18:06, còn mình thì vẫn đang ở trên trời');
      if (!loose) { yield* t.use({...by, act: 'Xem cái thùng', lit: 'thungno', r: 84}); yield* t.say('ban', 'Bốn con ốc bắt chặt xuống sàn. Có tiếng tích tắc, lần này nó chưa nổ.'); yield* t.say('toi', 'Tay quay của chú Bảy vặn vừa. Mỗi người giữ một góc.'); loose = true; }
      yield* t.use({...by, act: 'Vặn ốc bằng tay quay', secs: 7, crew: 2.4, lit: 'thungno', r: 92}); d.e.emit('caycua', by, -1); t.bark('ban', 'Ra hết ốc rồi! Đẩy đi!');
      const x0 = crate.x; yield* t.together('Đẩy cái thùng ra ngoài', [[-96, 40], [-104, 78], [-60, 92], [60, 92]].map(([x, y]) => ({x: crate.x + x, y: P.thung.y + y})), {secs: 3.6, r: 50, look: 'can', each(w, dp) { crate.x += Math.max(0, dp) * 2.4 * T; }}); crate.x = x0 + 2.4 * T;
      yield* t.together('Gạt hai cần cửa sau', [P.can0, P.can1], {secs: 2, r: 50, look: 'can'}); cabin.open = 1; d.e.emit('cuabay', P.cua, -1); d.e.emit('gio', P.cua, -1, 1);
      yield* t.use({x: P.cua.x - 40, y: P.cua.y + 52, act: 'Đẩy xuống biển', secs: 1.2, crew: 2.4, r: 84}); const sx = crate.x, sy = crate.y; for (let u = 0; u < 1; u += t.dt / 0.8) { crate.x = sx + (P.cua.x - sx) * u; crate.y = sy + (P.cua.y - 30 - sy) * u; yield; } crate.x = crate.y = -9000; d.e.emit('sup', P.cua, -1);
    };
    for (;;) {
      const w = throwOut(); let late = false; for (;;) { const r = w.next(); if (r.done) break; if (now >= 18 * 60 + 6 && !t.held) { late = true; break; } yield; } if (!late) break;
      run = false; laps++; t.v.plates = null; t.v.spots = []; t.shush(); for (let k = 0; k < 5; k++) d.e.emit('boom', {x: (26 + k * 9) * T, y: P.than.y + (1 + k % 3) * T}, -1, ''); d.e.emit('no07', P.thung, -1); yield* t.wait(0.35); yield* t.lids(1, 0.12); d.heal(1); d.heroes.forEach((h, k) => lay(d, h, mine[k])); crate.x = home; crate.y = P.thung.y + 26; cabin.open = 0; now = 17 * 60 + 36; pace = 12; yield* t.wait(1.2); yield* t.lids(0, 0.8);
      yield* t.say('ban', 'Nó nổ rồi, mình lại về 17:36. Khoang hàng thì mở sẵn, làm lại từ cái thùng.'); run = true;
    }
    gone = true; cabin.open = 0; d.e.emit('sapcua', P.cua, -1); t.v.spots = []; yield* t.say('ban', 'Rớt xuống biển rồi! Máy bay nhẹ hẳn!'); yield* t.say('lam', 'Tôi thấy nó chìm. Bảy năm tôi không nghĩ ra, chỉ cần đẩy nó xuống.');

    // ---- The fog. The one lamp out there that has gone round for this plane every night.
    run = false; jump(17, 50); cap = 17 * 60 + 58; cabin.fog = 1; for (let u = d.s.dg.hunt.dark; u < 0.44; u += t.dt * 0.3) { d.s.dg.hunt.dark = u; yield; } lurch(0.5);
    yield* t.say('lam', 'Sương lên rồi. La bàn quay vòng vòng, tôi không thấy gì phía trước hết.', 'Bảy năm trước tôi cũng nhìn thấy sương này. Lúc đó tôi đang treo dưới cái dù.'); yield* t.look('dentruoc', 'toi', 'Có đốm sáng! Loé một cái rồi tắt, giống đèn biển.');
    yield* t.say('ban', t.past('pho') ? 'Đèn Mũi Gió của ông Sáu! Đêm nào ông cũng chừa một vòng cho chuyến 07.' : 'Trong tờ báo có ghi. Người gác đèn ở Mũi Gió, đêm nào cũng xoay đèn chờ chuyến này.'); yield* t.say('lam', 'Kính buồng lái mờ hết rồi. Mấy bạn nhìn cửa sổ, chỉ hướng cho tôi.', 'Bánh lái nặng quá. Tôi rẽ bên nào thì chạy hết qua bên đó cho máy bay nghiêng theo.');
    const SIDE = [['dentrai', 'Bên trái', [[55.5, 22.7], [49.5, 22.7], [43.5, 22.7], [37.5, 22.7]]], ['dentruoc', 'Phía trước', [[61, 23.3], [61, 24.9], [59.4, 23.6], [59.4, 24.6]]], ['denphai', 'Bên phải', [[55.5, 25.9], [49.5, 25.9], [43.5, 25.9], [37.5, 25.9]]]]; run = true; t.why('Đi theo ngọn đèn thì ra khỏi sương');
    for (let k = 0, last = 1, miss = 0; k < 5;) {
      let q = Math.floor(Math.random() * 3); if (q === last) q = (q + 1 + Math.floor(Math.random() * 2)) % 3; const [pic, name, spots] = SIDE[q]; t.goal('Theo ngọn đèn · ' + k + '/5'); yield* t.wait(0.8); const blind = k > 1; d.e.emit('chuongbay', P.than, -1);
      if (blind) { yield* t.look(pic, 'ban', pick(['Đèn kìa!', 'Loé lên rồi!', 'Thấy đèn rồi!'])); yield* t.wait(0.3); } else t.pic = pic; const right = q, was = t.lean; if (t.auto) t.lean = right; const a = yield* t.ask('lam', blind ? 'Sương che mất rồi. Hồi nãy đèn ở hướng nào?' : 'Đèn ở hướng nào?', SIDE.map(s => s[1])); t.lean = was; t.pic = '';
      if (a !== right) { miss++; lurch(0.8); d.heroes.forEach(h => { if (h.alive) h.hp = Math.max(1, h.hp - h.maxHp * 0.08); }); t.bark('lam', 'Bên đó chỉ có sương! Bám chắc vào, tôi quay lại.'); last = -1; now = Math.min(cap, now + 1); yield* t.wait(1.4); continue; }
      last = q; t.bark('lam', name + '! Chạy qua đó giùm tôi!'); yield* t.together(q === 1 ? 'Dồn lên phía trước' : 'Dồn qua ' + name.toLowerCase(), spots.map(([x, y]) => at(x, y)), {secs: 1.1, r: 56, look: 'can'}); lurch(0.4); k++; if (k === 3) t.bark('soatve', 'Quý khách chạy trong khoang… Thôi, chạy đi.', 2.6);
    }
    for (let u = d.s.dg.hunt.dark; u > 0.12; u -= t.dt * 0.3) { d.s.dg.hunt.dark = u; yield; } cabin.fog = 0; d.e.emit('suongtan', P.than, -1); yield* t.say('lam', 'Ra khỏi sương rồi! Tôi thấy đường băng của Mũi Gió!'); yield* t.say('bodam', 'A lô, kênh hai đây! Tôi nghe được mấy bạn! Đừng ai tắt máy hết!');

    // ---- The wheels: half a turn, let go, half a turn from the other side
    run = false; jump(17, 58); cap = 18 * 60 + 1; lurch(0.5); yield* t.say('lam', 'Hạ càng. …Không xuống. Lại kẹt y như chiếc trong nhà chứa.'); yield* t.say('bay', 'Tôi giữ máy bay này mười năm. Nắp sàn ngay giữa lối đi, bên dưới có trục quay tay.', 'Quay nửa vòng thì nhả ra, đổi bên rồi quay tiếp. Quay một mạch là gãy trục.');
    run = true; const hub = {x: 46.5 * T, y: mid}; t.goal('Quay bánh xe xuống', hub); t.why('Bánh xe chưa ra thì không đáp được'); yield* t.use({...hub, act: 'Tra tay quay vào trục', secs: 1, r: 64}); d.e.emit('mokhoa', hub, -1); t.bark('lam', 'Bảy năm tôi tìm đúng cái này…', 2.6);
    for (let k = 0; k < 4; k++) { const s = k % 2 ? 1 : -1; yield* t.together('Quay nửa vòng · ' + k + '/4', [[34, -30], [34, 30], [92, -26], [92, 26]].map(([x, y]) => ({x: hub.x + s * x, y: hub.y + y})), {secs: 2, r: 42, look: 'can'}); d.e.emit('caycua', hub, -1); lurch(0.25); if (k < 3) { t.bark('bay', ['Nhả ra! Đổi bên!', 'Được rồi, đổi bên nữa!', 'Còn nửa vòng cuối!'][k], 1.8); yield* t.wait(0.7); } }
    lurch(0.7); d.e.emit('sapcua', hub, -1); yield* t.say('lam', 'Đèn xanh! Ba bánh ra đủ rồi!'); 

    // ---- One is missing. She has not run away: she has waited for this all day.
    run = false; jump(18, 1); na9.kind = ''; cap = 18 * 60 + 5; const p9 = {x: na9.x, y: na9.y}; man.to = {x: 58 * T, y: mid}; man.pace = 300; const says = [[38, 'Một. Hai. Ba.'], [46, 'Mười. Mười một.'], [54, 'Mười bảy. Mười tám. Mười chín.']]; let told = 0; t.goal(''); while (man.to) { if (told < says.length && man.x > says[told][0] * T) t.bark('soatve', says[told++][1], 1.5); yield; }
    yield* t.say('soatve', 'Mười chín. Thiếu một.'); t.emote('giat'); t.v.look = p9; yield* t.wait(0.8); yield* t.say('bangoai', 'Na đâu rồi? Con bé mới ngồi ngay cạnh bà mà!'); t.v.look = null; yield* t.say('lam', 'Thiếu nó thì tôi không đáp. Tôi bay vòng thêm. Tìm giùm tôi với.');
    run = true; let found = false; t.goal('Tìm Bé Na'); t.why('Thiếu một người thì máy bay không hạ cánh'); const look = (x, y, act, text, r = 58) => t.put({x: x * T, y: y * T, act, lit: 'oto', stay: true, r, run: function* (o) { t.pop(o.by || t.me, text); yield; }});
    look(23.4, 24, 'Xem sau kiện hàng', 'Không có. Chỉ có dấu giày con nít trên bụi.'); look(24, 26.2, 'Xem trong góc', 'Tối thui. Không có ai.'); look(28, 24.1, 'Xem sau thùng gỗ', 'Không có ở đây.'); look(33.4, 25.4, 'Xem tủ đựng dù', 'Còn nguyên hai mươi cái dù. Không ai cần tới nữa.'); look(p9.x / T + 1.4, p9.y / T, 'Xem ghế số 9', 'Dây an toàn mở ra. Trên ghế còn cây sáp màu.'); look(48, 24, 'Xem dưới nắp sàn', 'Bên dưới chỉ có bánh răng.'); look(39, 24.6, 'Hỏi mấy người khách', '“Con bé chạy ngang đây, cười khúc khích.”');
    t.put({x: P.xeday.x, y: P.xeday.y + 34, act: 'Xem xe đẩy', lit: 'xeday', main: !!t.auto, stay: true, r: 62, run: function* () { found = true; yield; }}); t.also((function* () { while (!found) { yield* t.wait(9); if (!found) d.e.emit('cuoinho', P.xeday, -1); } })()); let round = 0;
    while (!found) { if (now >= cap && !t.held) { round++; now = 18 * 60 + 2; t.bark('lam', round > 1 ? 'Còn dầu, tôi vòng thêm được. Cứ tìm đi.' : 'Tôi vòng thêm một vòng nữa. Tìm kỹ mấy chỗ con nít chui lọt đó.', 3.4); } yield; } t.v.spots = []; run = false;
    const na = t.folk('bena', P.xeday.x + 6, P.xeday.y + 22, {kind: 'bena', name: 'Bé Na', speed: 120, fade: 0}); na.a = -Math.PI / 2; d.e.emit('cuoinho', na, -1); t.emote('giat'); t.v.look = {x: lam.x - 20, y: lam.y + 60}; yield* t.wait(0.5); yield* t.say('bena', 'Hù! Ba!'); yield* t.wait(1); yield* t.say('lam', '…Con trốn giỏi lắm. Ba tìm bảy năm mới ra.'); yield* t.say('bena', 'Bảy năm là mấy ngày vậy ba?'); yield* t.say('lam', 'Một ngày thôi. Mà dài.');
    yield* t.say('bena', 'Con ngồi đây với ba được không? Con biết lái mà.'); yield* t.say('lam', 'Con ngồi ghế bên kia, gài dây vào. Ba đọc, con giữ vô lăng.'); yield* t.walk(na, 66.5 * T + 2, 22 * T + 250, 120); na.act = 'ngoi'; na.look = 'ben'; na.a = 0; yield* t.wait(0.7); yield* t.say('toi', 'Y như hình vẽ trên lưng ghế số 9. “Con lái. Ba ngồi kế.”'); t.v.look = null;

    // ---- Down
    jump(18, 5); cap = 18 * 60 + 5; d.e.emit('chuongbay', P.than, -1); t.bark('soatve', 'Hai mươi. Đủ rồi. Mời quý khách về ghế, sắp tới nơi.', 3); t.also(t.walk(man, 34 * T, mid, 260)); t.why('Bánh xe sắp chạm đất');
    yield* t.together('Về ghế, thắt dây an toàn', mine, {secs: 0.8, r: 46, look: 'ghengoi'}); shut = true; t.also((function* () { while (shut) { d.heroes.forEach((h, k) => lay(d, h, mine[k])); yield; } })()); t.goal('Hạ cánh'); yield* t.say('lam', 'Mũi Gió, đây là chuyến 07. Trên máy bay có hai mươi khách, xin được hạ cánh.'); yield* t.say('bena', 'Ba ơi, đèn kìa! Đèn quay kìa ba!'); yield* t.wait(0.6);
    cap = 18 * 60 + 9; now = 18 * 60 + 6; d.e.emit('no07', P.thung, -1, 1); lurch(1); yield* t.wait(0.5); t.bark('ban', '18:06! Cái thùng nổ rồi, tít ngoài khơi!', 2.6); yield* t.wait(1.8); lurch(1); cabin.still = 1; d.e.emit('keotu', P.than, -1); d.e.emit('sapcua', P.than, -1); yield* t.wait(1.2); lurch(0.5); yield* t.wait(1.4); t.unbar(watch); const late = t.bar('Đồng hồ 18:06', () => 1, '#8be08a'); yield* t.wait(1.6);
    yield* t.say('ban', 'Dừng rồi. Bánh xe chạm đất rồi…'); late.name = 'Đồng hồ 18:07'; d.e.emit('chuong', P.than, -1); t.v.look = {x: man.x, y: man.y - 20}; yield* t.wait(1.2); yield* t.say('soatve', 'Mười tám giờ… lẻ bảy.', 'Đồng hồ của tôi chưa bao giờ chạy tới số này.'); t.v.look = null; t.emote('vui', undefined, 2);

    // ---- Whoever waited comes to the door, and every ticket is punched.
    cabin.open = 1; d.s.dg.hunt.dark = 0; d.e.emit('cuabay', P.cua, -1); const ong = t.folk('gacden', P.cua.x, P.cua.y + 6, {kind: 'gacden', name: 'Ông Sáu Gác Đèn', fade: 0, speed: 70}); ong.a = Math.PI / 2; t.v.look = {x: ong.x + 40, y: ong.y + 40}; yield* t.wait(1);
    yield* t.say('ong', 'Chuyến 07 phải không? Xuống trễ quá.', 'Ta giữ đèn cho chuyến này bảy năm rồi. Chưa thấy xuống thì còn chờ.'); yield* t.say('toi', 'Bảy năm… Vậy là mình ra khỏi ngày 7 tháng 7 rồi!'); yield* t.say('soatve', 'Khoan đã. Chưa ai được xuống hết.', 'Còn một ô chưa bấm.'); t.v.look = null; shut = false;
    t.also(t.walk(man, 46 * T, mid, 220)); t.goal('Đưa vé cho Người Soát Vé'); t.why('Ô “Tới nơi” bảy năm nay chưa bấm được cho ai'); yield* t.until(() => !man.to); yield* t.use({x: man.x, y: man.y + 34, act: 'Đưa vé', r: 88}); t.also((function* () { for (const q of [...seats].sort((a, b) => a.n - b.n)) { d.e.emit('dubam', q, -1, 'TỚI NƠI'); if (q.n % 3 === 1) d.e.emit('bamlo', q, -1); yield* t.wait(0.16); } })()); yield* t.wait(3.6);
    yield* t.look('vesap', 'soatve', 'Vé này vẽ bằng sáp màu, không có trong sổ.', 'Mà có ghi nơi đến: NHÀ. Vậy thì tôi bấm được.'); d.e.emit('bamlo', man, -1); yield* t.say('soatve', 'Hai mươi khách, một cơ trưởng, với tôi. Đếm bao nhiêu lần cũng đủ.', 'Không dư ai hết.');
    yield* t.say('tin', 'Lạ thật, tôi mới gặp bạn mà tay tôi bắt tay bạn quen quá.'); yield* t.say('toi', 'Tranh của Bé Na mỗi năm mỗi đẹp là vậy. Đầu thì quên, mà tay vẫn nhớ.');
    yield* t.say('bodam', 'Sương quanh đảo tan rồi! Tôi thấy đất liền! Tôi chèo vào liền đây, chờ tôi với!'); yield* t.lids(1, 0.7); yield* t.wait(0.9); const sao = t.folk('saodai', P.cua.x + 74, P.cua.y + 40, {kind: 'saodai', name: 'Sáo', fade: 0}); sao.a = Math.PI / 2; const down = at(44.6, 24); lam.look = undefined; lam.act = 'dung'; lam.x = down.x - 60; lam.y = down.y + 6; lam.a = 0; na.look = undefined; na.act = 'vui'; na.x = down.x - 20; na.y = down.y + 22; na.a = Math.PI / 2; sao.x = down.x + 40; sao.y = down.y - 2; sao.a = Math.PI; man.x = 49 * T; man.y = mid; ong.x = 41.6 * T; ong.y = mid - 8; d.heroes.forEach((h, k) => lay(d, h, {x: down.x + [-90, 0, 90, 150][k % 4], y: down.y + 60 + (k >> 2) * 8})); t.v.look = down; yield* t.lids(0, 0.8);
    yield* t.say('lam', 'Cảm ơn Sáo đã giữ cuộn băng.'); yield* t.say('saodai', 'Tôi mà nghe hết sớm hơn thì ông đã biết từ bảy năm trước.'); yield* t.say('lam', 'Tôi mà kéo tấm bạt lên thì cũng vậy. Hai mình ở cách nhau có một cánh rừng.');
    yield* t.say('nhabao', 'Tôi ghi hết rồi. Hãng bay ký tên, Phủ Bá Hộ trả tiền, đủ tám mươi tư túi bạc.'); yield* t.say('lam', 'Bạc còn nguyên trong phòng số 6. Mai tôi đem nộp, rồi khai hết, khai cả phần của tôi.'); yield* t.say('phat', 'Khoan, đứng sát vào! Lần này tôi chụp ban ngày. Một, hai, ba!'); d.e.emit('chop', down, -1);
    yield* t.look('chupchung', 'toi', 'Dưới tấm ảnh, Phát ghi: “Chuyến 07. Tới nơi 18:06. Đủ hết!”'); yield* t.look('tranhthu', 'bena', 'Con tặng bạn bức này. Con vẽ biển có sóng, tại con mới thấy sóng thật.'); yield* t.say('toi', 'Sau bức tranh có kẹp một mảnh giấy tím. Không phải của Bé Na.'); t.shard(); t.earn('Đưa chuyến 07 hạ cánh', 60); t.v.look = null; t.unbar(late);
    t.close('Chuyến 07 hạ cánh ở Mũi Gió lúc 18:06, trễ bảy năm. Người Soát Vé bấm ô “Tới nơi” cho từng người, rồi tự bấm vé của mình. Cơ trưởng Lâm cõng Bé Na xuống thang. Sáo tắt máy đài, lần đầu tiên không cần canh kênh nào nữa. Trên tờ nhiệm vụ của Cô Mận, chữ “Kỳ nghỉ mát miễn phí” đã bị gạch đi, bên cạnh ghi: đủ hai mươi người, đã về.', 'that', true);
    t.goal('Xong việc! Bước vào cổng để về Hội', at(52, 24)); d.openGate(at(52, 24.4));
  };
})();
