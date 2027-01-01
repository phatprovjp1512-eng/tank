// Hội Thợ Săn: "Chuyến Bay 07", part 5: the whole guesthouse, by day and seven years later. What is true, which question
// is answered where and which key opens what: prototypes/hoi-tho-san/truyen/chuyen-bay-07-khach-san.md. The rules of
// such a house: explore.js. Here: the furniture and its sizes, the things one carries, the papers, the rooms, the scenes.
(() => {
  'use strict';
  const T = 64, S = Tale.SCRIPTS, {KINDS, ITEMS, DOCS, ASKS} = Explore, {MOBS, ACT, Mob} = Dungeon;
  const pick = l => l[Math.floor(Math.random() * l.length)], roll = (lo, hi) => lo + Math.random() * (hi - lo), gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

  // How many cells a thing takes up; wall: it hangs on the north wall. Not named here: one walks over it.
  for (const [w, h, l] of [[1, 2, 'giuong'], [1, 1, 'tuao tudau tunuoc tulanh giogiat thungrac locker maygiat maykhau kebep chaucay tulon cucda ketsat thungdau thungphi mo xichdu dongtro denbao kien0 kien1 kien2 tubep cotdien tugiu'], [2, 1, 'bantiep bepga chaurua banviec kesach mayin loahop lohoi mayphat kehanhly khayrua luongcay ghesofa vali cayhoa bacdong giabay'], [3, 1, 'bananai quay'], [2, 2, 'caycothu']]) for (const k of l.split(' ')) KINDS[k] = {w, h};
  for (const k of 'cuaso khung bangchia bangtruc dongho aokhoac daykhan thangdo caudao vannuoc dayanh tranhtuong cuakinh cuavehl giaydan loatuong lich tranhtau gachvo cuacuon khecua ongnuoc bangve2 guongtuong'.split(' ')) KINDS[k] = {wall: true};

  Object.assign(Tale.WHO, {
    camdenn: {name: 'Người Cầm Đèn', pic: ['f', 'camden'], shade: true, color: '#b9a8e8'}, lam: {name: 'Cơ Trưởng Lâm', pic: ['f', 'colam'], color: '#a8e4ff'}, lamx: {name: 'Người Cầm Đèn', pic: ['f', 'camden'], color: '#a8e4ff'},
    tin: {name: 'Tín, Ghế 12', pic: ['f', 'khachb'], color: '#ffe9b8'}, bay: {name: 'Chú Bảy, Ghế 14', pic: ['f', 'khachd'], color: '#ffd0a0'}, nhabao: {name: 'Cô Thu, Ghế 17', pic: ['f', 'khacha'], color: '#ffc9e0'}, quy: {name: 'Ông Quý, Ghế 19', pic: ['f', 'khachf'], color: '#cfe6c0'}, phat: {name: 'Phát, Ghế 20', pic: ['f', 'khachg'], color: '#ffb48a'}, bangoai: {name: 'Bà Ngoại, Ghế 10', pic: ['f', 'bacu'], color: '#ffc9e0'}
  });

  // ---- What one carries. means: the line in the notebook.
  Object.assign(ITEMS, {
    kim: {name: 'Kìm bấm vé', means: 'Của Người Soát Vé. Bấm thủng được cả gỗ mỏng.'}, the2: {name: 'Thẻ nhân viên số 2', means: 'Của Người Soát Vé. Nhân viên nào cũng có một tấm.'},
    vesap: {name: 'Tấm vé vẽ bằng sáp', means: 'Bé Na vẽ cho mình. Không phải vé thật.'}, gau: {name: 'Gấu bông một mắt', means: 'Nằm dưới gầm giường phòng số 4.'}, cuc: {name: 'Cúc áo đen', means: 'Tròn, bóng, bằng mắt gấu.'}, gauhai: {name: 'Gấu bông đủ hai mắt', means: 'Hai mắt không giống nhau lắm.'},
    k1: {name: 'Chìa phòng số 1', means: 'Rỉ sét, vẫn còn đọc được số.'}, k2: {name: 'Chìa phòng số 2', means: 'Lấy trong máy giặt, thơm mùi xà bông.'}, k3: {name: 'Chìa phòng số 3', means: 'Treo trong phòng nhân viên.'}, k5: {name: 'Chìa phòng số 5', means: 'Treo trong phòng nhân viên.'}, k6: {name: 'Chìa phòng số 6', means: 'Cất trong két. Mình chưa thấy cửa phòng số 6 ở đâu.'},
    sat: {name: 'Thanh sắt', means: 'Người Soát Vé nhặt lại hôm trước. Cạy, bẩy gì cũng được.'}, knv: {name: 'Chìa nhỏ, có số 1', means: 'Cột chung với thẻ vali của nhân viên số 1.'}, matna: {name: 'Mặt nạ dưỡng khí', means: 'Loại phi công đeo. Đủ cho cả đội.'},
    dauma: {name: 'Lọ dầu máy', means: 'Mùi: dầu máy.'}, giam: {name: 'Chai giấm', means: 'Mùi: giấm chua.'}, gung: {name: 'Nhánh gừng', means: 'Mùi: gừng.'}, muc: {name: 'Con mực khô', means: 'Mùi: mực nướng.'}, mucin: {name: 'Hộp mực in', means: 'Mùi: mực in báo.'}, daugio: {name: 'Chai dầu gió', means: 'Mùi: dầu gió xanh.'},
    tay: {name: 'Tay quay', means: 'Chú Bảy đưa. Để quay cho máy phát nổ.'}, xang: {name: 'Can dầu', means: 'Còn nửa can. Dầu chạy máy, không phải dầu ăn.'}, xeng: {name: 'Cái xẻng', means: 'Cán còn chắc.'}, phim: {name: 'Cuộn phim', means: 'Của Phát. Chụp cái đêm trước khi bay.'}, anhrua: {name: 'Tấm ảnh vừa rửa', means: 'Có mặt nhân viên số 1.'}, mausap: {name: 'Mẩu sáp vàng', means: 'Cây màu vàng trong hộp sáp của Bé Na.'}
  });

  // ---- What nobody knows yet, and what the answer was
  Object.assign(ASKS, {
    hetngay: {q: 'Thuyền chở đủ người đi rồi, sao vẫn là ngày 7 tháng 7?', a: 'Đêm nào cũng có người lấy sáp vàng trám lại lỗ bấm trên vé.'}, minhnho: {q: 'Sao chỉ có mình là nhớ chuyện hôm qua?', a: 'Vé của mình là vé vẽ. Không có vé thật thì không quên.'},
    camden: {q: 'Người Soát Vé ngủ rồi. Vậy ai đang cầm đèn đi ngoài hành lang?', a: 'Cơ trưởng Lâm, người lái chuyến 07.'}, so1: {q: 'Nhân viên số 1 là ai?', a: 'Cơ trưởng Lâm. Bưng khăn, đọc loa, đi tuần đều là ông ấy.'}, phong6: {q: 'Có móc chìa khoá số 6. Phòng số 6 ở đâu?', a: 'Sau lớp giấy dán tường, giữa phòng số 1 và chữ Lối Ra.'},
    dan: {q: 'Ai viết dòng “Hãy cẩn thận với hắn”?', a: 'Tín, khách ghế 12. “Hắn” là người cầm đèn, không phải Người Soát Vé.'}, dungday: {q: 'Khách uống trà rồi ngủ li bì. Gọi dậy bằng cách nào?', a: 'Cho ngửi mùi quen ở nhà của người đó.'}, trung: {q: 'Hai mươi người này trúng thưởng thật không?', a: 'Không ai trúng thưởng. Ai biết chuyện của hãng bay thì bị mời đi.'}, na: {q: 'Bé Na trốn ai?', a: 'Trốn để hù ba.'}, bana: {q: 'Ba của Bé Na là ai?', a: 'Cơ trưởng Lâm. Ông ấy không biết con mình có trên máy bay.'},
    mo: {q: 'Mộ của ai ngoài sân?', a: 'Mộ của Bé Na, mà bên dưới chỉ có cái ba lô cháy.'}, chethet: {q: 'Có phải mọi người chết hết từ bảy năm trước rồi không?', a: 'Không. Hai mươi cái dù đều bung, hai mươi người đều xuống tới đất.'}, bac: {q: 'Ai trả tiền cho chuyện này?', a: 'Phủ Bá Hộ. Mỗi tháng một túi bạc, ông Lâm không mở túi nào.'},
    olai: {q: 'Ông Lâm ra khỏi ngày này được, sao ông ấy còn ở lại?', a: 'Vì ông tin là hết ngày thì Bé Na cũng mất.'}, thoat: {q: 'Làm sao đưa hai mươi người ra khỏi ngày này?', a: 'Phải cho chuyến 07 hạ cánh, rồi bấm ô “Tới nơi” ngay trong ngày đó.'}
  });

  // ---- Papers. k: how it is written (tay: by hand, may: typed, be: a child, bao: a newspaper, so: a ledger, anh/tranh: a picture explore-art.js paints); l: what stands on it; note: what one says to it.
  Object.assign(DOCS, {
    vesap: {k: 'be', name: 'Vé vẽ bằng sáp', t: 'VÉ', l: ['Cho người cao cao', 'đã nhường vé', 'Tới: NHÀ'], pic: 'vesap', note: ['Còn mình thì cầm tấm vé Bé Na vẽ bằng sáp. Vé này không phải vé thật.', 'Vậy là không có vé thật thì không quên. Nên chỉ có mình là còn nhớ.']},
    giayna: {k: 'be', name: 'Giấy của Bé Na', t: 'KHÔNG RA', l: ['Gấu mất một mắt rồi.', 'Chừng nào Gấu có đủ', 'hai mắt thì con ra.', 'Na'], pic: 'gau', note: ['Bé Na không ngủ. Con bé trốn đâu đó trong khách sạn này.'], ask: 'na'},
    truc: {k: 'may', name: 'Bảng phân công', t: 'BẢNG TRỰC', l: ['Số 1: quản lý, loa, đi tuần', 'Số 2: đếm khách, soát vé', 'Số 3: trông đài. NGHỈ VIỆC', '', 'Khách ngủ thì để khách ngủ.'], note: ['Số 2 là Người Soát Vé. Số 3 trông đài, vậy là Sáo.', 'Còn số 1 thì không ghi tên. Người cầm đèn chắc là người này.'], ask: 'so1'},
    lovea: {k: 'tay', name: 'Nhãn trên cái hộp', t: 'Lỗ vé', l: ['Mỗi ngày bấm hai mươi lỗ.', 'Tôi giữ lại hết.', 'Bảy năm. Chưa thiếu ngày nào.'], note: ['Một hộp đầy vụn giấy tròn. Lỗ nào ông ấy cũng bấm thật, vậy mà sáng ra vé lại còn nguyên.', 'Có người trám lại. Ông ấy cũng không biết là ai.']},
    nktin: {k: 'tay', name: 'Giấy giấu dưới gối của Tín', t: 'Gửi tôi, sáng mai', l: ['1. Nghẹt mũi là may. Đừng khoe.', '2. Khách uống trà, lay không dậy.', '3. Bà ghế 10 có dậy một lần:', '    ai làm đổ chai dầu gió của bà.', '4. Mùi quen ở nhà thì gọi dậy được.', '5. Người cầm đèn KHÔNG phải', '    người soát vé.'], note: ['“Mùi quen ở nhà thì gọi dậy được.” Vậy phải biết nhà mỗi người có mùi gì.'], tell: 'dungday'},
    noiquy: {k: 'may', name: 'Nội quy nhân viên', t: 'NỘI QUY', l: ['1. Không gọi khách dậy.', '2. Đồ khách rơi: trả về chỗ cũ.', '3. Đếm giường mỗi đêm.', '4. Gặp con bé thì tránh đi.', '    Đừng để nó thấy mặt.'], note: ['Ba điều đầu thì giống nội quy. Còn điều cuối thì lạ quá.', 'Sao người ta phải tránh mặt một đứa nhỏ?']},
    ngay: {k: 'tay', name: 'Mẩu giấy trong ngăn bàn', t: 'Số két', l: ['là cái ngày', 'mình không được quên.', '', 'Có bận mấy cũng', 'không được quên nữa.'], note: ['Két khoá bằng một cái ngày. Ông ta từng quên ngày này một lần rồi.']},
    danhsach: {k: 'so', name: 'Danh sách khách mời', t: 'KHÁCH MỜI CHUYẾN 07', l: ['12  Tín, bảo hiểm: giữ hợp đồng', '14  Bảy, thợ máy: không chịu ký', '17  Thu, viết báo: hỏi nhiều quá', '19  Quý, bán thuốc: biết ai mua dầu', '20  Phát, chụp hình: thấy cái thùng', '9, 10  Vợ chồng Tám, kế toán', '         BÁN VÉ LẠI. CHO AI?'], note: ['Người nào cũng có một lý do. Không ai trúng thưởng hết.', 'Chỉ có ghế 9 với ghế 10 là họ không biết ai ngồi.'], tell: 'trung', find: 'moi'},
    sobac: {k: 'so', name: 'Sổ nhận bạc', t: 'NGƯỜI GỬI: PHỦ BÁ HỘ', l: ['Tháng 8 ........ một túi', 'Tháng 9 ........ một túi', 'Tháng 10 ...... một túi', '...', 'Đủ 84 túi.', 'Không mở túi nào.'], note: ['Bảy năm, mỗi tháng một túi bạc, để người này im lặng.', 'Mà ông ta không xài đồng nào. Vậy ông ta ở lại đây đâu phải vì tiền.'], tell: 'bac', find: 'bac'},
    giayno: {k: 'may', name: 'Giấy nợ', t: 'GIẤY NỢ · PHỦ BÁ HỘ', l: ['Vay: ba trăm đồng bạc.', 'Để: mua thuốc cho vợ.', 'Trả bằng công lái máy bay.', '', 'Bay xong chuyến 07 thì xoá nợ.'], note: ['Tên người vay bị bôi đen rồi. Người này vay tiền mua thuốc cho vợ, trả hoài mà chưa hết nợ.', 'Vậy là họ đem món nợ ra ép người này bay chuyến 07.'], find: 'no'},
    anhbon: {k: 'anh', name: 'Ảnh trong két', pic: 'cha', note: ['Một người đàn ông cõng đứa nhỏ trên vai. Mặt ông ta bị cào nát, chỉ còn cái mũ có cánh.', 'Đứa nhỏ này là Bé Na mà.']},
    anhrua: {k: 'anh', name: 'Ảnh Phát chụp ban đêm', pic: 'lam', note: ['Hình hiện lên rồi. Người bưng khay khăn này mặc áo cơ trưởng!', 'Sau lưng ông ta là chữ Lối Ra. Mà chỗ ông ta đứng, ngoài hành lang chỉ có bức tường.', 'Vậy phòng số 6 nằm sau lớp giấy dán tường. Còn nhân viên số 1 là người lái chuyến 07.'], find: 'mat'},
    bao1: {k: 'bao', name: 'Báo, năm thứ nhất', t: 'CHUYẾN 07 MẤT TÍCH', l: ['Máy bay của hãng Mây Lành', 'mất liên lạc lúc 18:06.', 'Danh sách hai mươi hành khách', 'có ông Lê Văn Tám, bà Lê Thị Tám.', 'Hãng bay xin chia buồn.'], note: ['Báo ghi ghế 9 với ghế 10 là vợ chồng ông Tám.', 'Vậy ngoài kia không ai biết Bé Na với Bà Ngoại có trên chuyến này.']},
    bao2: {k: 'bao', name: 'Báo, năm thứ hai', t: 'THÔI TÌM KIẾM', l: ['Sương quanh đảo không tan.', 'Hãng Mây Lành nhận đủ', 'tiền bảo hiểm và đóng cửa.', 'Khách sạn trên đảo bỏ không.'], note: ['Họ nhận tiền xong là thôi tìm luôn.']},
    bao7: {k: 'bao', name: 'Báo, năm thứ bảy', t: 'BẢY NĂM CHUYẾN 07', l: ['Người gác đèn ở Mũi Gió', 'vẫn xoay đèn mỗi đêm một vòng', 'cho chuyến bay chưa về.', 'Hỏi vì sao, ông nói:', '“Chưa thấy xuống thì còn chờ.”'], note: ['Ngoài kia vẫn còn một người chờ chuyến này.']},
    thutrung: {k: 'may', name: 'Thư trúng thưởng', t: 'CHÚC MỪNG QUÝ KHÁCH', l: ['Quý khách đã trúng một vé', 'nghỉ mát miễn phí.', '', 'Số in: 20 tờ.', 'Người nhận: chọn sẵn.'], note: ['In ngay trong khách sạn này. Hai mươi tờ, người nhận chọn sẵn từ đầu.'], ask: 'trung'},
    thuthu: {k: 'tay', name: 'Sổ tay của Thu', t: 'Hỏi được tới đây', l: ['Hãng bay nợ Phủ Bá Hộ.', 'Máy bay cũ, mua bảo hiểm mới.', 'Phi công xin thêm dù cho khách.', 'Vì sao ông ấy phải xin thêm?', 'Ông ấy biết trước chuyện gì?'], note: ['Phi công xin thêm dù. Vậy là ông ta biết trước, mà cũng không muốn ai chết.']},
    baibay: {k: 'tay', name: 'Giấy của chú Bảy', t: 'Mở máy phát', l: ['Trước hết đổ dầu.', 'Rồi mở van nước.', 'Sau cùng mới quay máy.', '', 'Làm ngược là nó khạc khói.'], note: ['Dầu, nước, rồi mới quay máy. Nhớ rồi.']},
    thuoc: {k: 'may', name: 'Giấy dán trong phòng rửa ảnh', t: 'RỬA ẢNH', l: ['Ba khay, ba thứ thuốc.', 'Nhúng đủ ba khay, đúng thứ tự.', 'Thứ tự thì hỏi người chụp.'], note: ['Ba khay thuốc: hiện, dừng, hãm. Khay nào trước thì phải hỏi người biết.']},
    nk1: {k: 'tay', name: 'Nhật ký phòng số 6, trang đầu', t: 'Ngày 7 tháng 7, lần thứ nhất', l: ['Tôi nhảy xuống trước. Tôi tưởng', 'ai cũng có dù là đủ rồi.', 'Trên thuyền tôi thò tay vào túi áo.', 'Có bức tranh. “Tặng ba.', 'Con ngồi ghế 9.”', 'Tôi quay lại không kịp.'], note: ['Ông ta không biết con mình có trên máy bay. Tới lúc biết thì đã muộn.']},
    nk2: {k: 'tay', name: 'Nhật ký phòng số 6, trang hai', t: 'Ngày 7 tháng 7, lần thứ hai', l: ['Bảy giờ sáng con bé chạy ngoài', 'hành lang, cười thành tiếng.', 'Nó không nhớ gì hết.', 'Hết ngày này là hết con bé.', 'Vậy thì tôi không cho nó hết.'], note: ['Vậy là ông ta giữ cả hai mươi người trong một ngày, để ngày nào cũng còn thấy Bé Na.'], tell: 'olai', find: 'giu'},
    mapsap: {k: 'tay', name: 'Hộp sáp trong phòng số 6', t: 'Việc mỗi đêm', l: ['Hai mươi tấm vé.', 'Lỗ nào cũng trám sáp vàng.', 'Trám xong thì trời lại sáng.', 'Bảy năm. Hai trăm mấy chục cây sáp.'], note: ['Mùi sáp màu trên người ông ta là vì chuyện này.', 'Lỗ bấm trám lại thì coi như chưa ai tới nơi. Nên sáng ra vẫn là ngày 7 tháng 7.'], tell: 'hetngay', find: 'sap'},
    tranhna: {k: 'anh', name: 'Bức tường toàn tranh', pic: 'tranh7', note: ['Tranh nào cũng vẽ một chiếc thuyền. Ông ta gom của con bé, ngày nào cũng một tấm.', 'Hàng trên cùng vẽ nguệch ngoạc. Càng xuống dưới càng đẹp, người có đủ năm ngón tay.', 'Lạ thật. Sáng nào Bé Na cũng quên hết, mà sao vẽ thì mỗi năm mỗi giỏi?'], find: 'tay'}
  });
  for (const [id, name, means, where] of [
    ['hoang', 'Cùng một căn phòng, hai lần', 'Bấm VÀO CA là vào ngày 7 tháng 7. Bấm TAN CA là ra ngoài, bảy năm sau.', 'Đồng hồ chấm công'], ['mui', 'Mùi quen ở nhà', 'Khách ngủ vì trà. Đúng mùi nhà mình thì tỉnh dậy.', 'Phòng số 3'], ['moi', 'Danh sách khách mời', 'Khách được chọn vì biết chuyện của hãng bay. Không ai trúng thưởng.', 'Trong két'], ['bac', 'Tám mươi tư túi bạc', 'Phủ Bá Hộ trả tiền mỗi tháng. Ông Lâm không mở túi nào.', 'Trong két'],
    ['no', 'Giấy nợ trong két', 'Người giữ két vay bạc Phủ Bá Hộ mua thuốc cho vợ. Bay xong chuyến 07 thì hết nợ.', 'Trong két'], ['giong', 'Hai cuộn băng, một giọng', 'Người đọc loa khách sạn cũng là người nói trong khoang máy bay.', 'Phòng loa'], ['balo', 'Cái mộ không có người', 'Dưới mộ chỉ có ba lô của Bé Na, cháy sém.', 'Sân trong'], ['mat', 'Mặt nhân viên số 1', 'Người bưng khăn là cơ trưởng Lâm, lái chuyến 07.', 'Phòng rửa ảnh'], ['sap', 'Sáp vàng trên vé', 'Đêm nào ông Lâm cũng trám lỗ bấm, nên ngày không hết.', 'Phòng số 6'], ['giu', 'Vì sao ông ấy giữ ngày này', 'Ông tin là hết ngày thì Bé Na cũng mất.', 'Phòng số 6'], ['tay', 'Tranh mỗi năm một đẹp', 'Bé Na quên hết, mà tay vẽ thì vẫn giỏi lên từng năm.', 'Phòng số 6']
  ]) Saga.CLUES.dao.push({id, name, means, where});

  // ==== What wakes up in a house nobody has lived in for seven years =====================================
  Object.assign(MOBS, {
    khanuot: {name: 'Khăn Ướt', hp: 46, r: 15, speed: 118, touch: 6, gold: 1, cost: 1, mass: 1},
    validoi: {name: 'Vali Đói', hp: 92, r: 19, speed: 84, touch: 9, gold: 2, cost: 2, mass: 1.6},
    chongvali: {name: 'Chồng Vali', title: 'Bảy năm không ai tới nhận', hp: 820, r: 34, speed: 62, touch: 11, gold: 24, mass: 0, big: 1}
  });
  for (const k of ['khanuot', 'validoi', 'chongvali']) if (!Dungeon.KINDS.includes(k)) Dungeon.KINDS.push(k);

  Object.assign(Mob.prototype, {
    // A wet towel: creeps up like a snail, then throws itself flat over somebody, who walks as in glue afterwards.
    *khanuot() {
      const p = this.p, d = this.d;
      for (;;) {
        yield* this.approach(150, {max: 2.6}); if (this.far() > 210 || !(yield* this.token())) { yield* this.kite(120, 200, 0.5); continue; }
        const t = this.target(); if (!t) { this.free(); yield; continue; }
        const v = d.speedOf(t), q = d.inside(t.x + v.x * 0.25, t.y + v.y * 0.25, this.r); this.mark({k: 'circle', x: q.x, y: q.y, r: 46, d: 0.62}); yield* this.pose(ACT.wind, 0.34, () => this.face(this.toward()));
        yield* this.leap(q.x, q.y, 0.28); for (const h of d.circle(this, p.x, p.y, 46, 9, 10) || []) h.slowTime = Math.max(h.slowTime || 0, 1.3);
        d.e.emit('khanrot', p, this.slot); this.free(); yield* this.pose(ACT.stun, 0.75);   // it lies there and has to gather itself
      }
    },
    // A hungry case: opens wide, snaps along a line, and stands with its lid stuck when it bites nothing.
    *validoi() {
      const p = this.p, d = this.d;
      for (let n = 0; ; n++) {
        yield* this.approach(170, {max: 3}); if (!this.sees() || !(yield* this.token())) { yield* this.kite(140, 220, 0.5); continue; }
        if (n % 3 === 2) { yield* this.pose(ACT.wind, 0.5, () => this.face(this.toward())); for (let k = -1; k < 2; k++) this.shot(this.toward() + k * 0.24, 270, 9, 'manh', {rad: 7, life: 1.4}); d.e.emit('ban', p, this.slot); yield* this.pose(ACT.strike, 0.3); this.free(); yield* this.rest(0.6); continue; }
        const a = yield* this.aim(0.55, 190, 24); yield* this.dash(a, 480, 175, 15, {knock: 44}); d.e.emit('ngoam', p, this.slot); this.free(); yield* this.pose(ACT.stun, 0.7); yield* this.kite(130, 210, roll(0.4, 0.8));
      }
    },
    // Seven years of cases nobody came for, one on top of the other. It drops them, rolls over people, and spits out hungry ones.
    *chongvali() {
      yield* this.intro(1.2); const p = this.p, d = this.d;
      for (;;) {
        const low = p.hp < p.maxHp * 0.5, move = this.choose({rot: 2.6, lan: this.far() > 150 ? 2.4 : 1, dam: this.far() < 220 ? 2.6 : 0.8, nha: d.mobs.length < 5 ? 1.6 : 0});
        if (move === 'rot') { yield* this.pose(ACT.wind, 0.6, () => this.face(this.toward())); for (let k = 0; k < (low ? 6 : 4); k++) { const t = this.target(); if (!t) break; const at = {x: t.x + roll(-70, 70), y: t.y + roll(-50, 50)}; d.lob(this, at.x, at.y, 58, 0.95, 15, () => d.e.emit('dap', at, -1)); yield* this.wait(0.2); } yield* this.pose(ACT.strike, 0.4); }
        else if (move === 'lan') { for (let k = 0; k < (low ? 2 : 1); k++) { const a = yield* this.aim(k ? 0.45 : 0.75, 420, 36, {wall: true}); yield* this.dash(a, 520, 400, 18, {knock: 80}); d.e.emit('dap', p, this.slot); } yield* this.pose(ACT.stun, 1.1); }
        else if (move === 'dam') { this.mark({k: 'circle', x: p.x, y: p.y, r: 132, d: 0.8}); yield* this.pose(ACT.wind, 0.45); yield* this.leap(p.x, p.y, 0.35); d.circle(this, p.x, p.y, 132, 20, 90); d.e.emit('dap', p, this.slot); yield* this.pose(ACT.strike, 0.4); }
        else { yield* this.pose(ACT.wind, 0.6); this.call('validoi', low ? 2 : 1); }
        yield* this.rest(low ? 0.6 : 0.95);
      }
    }
  });

  // ---- Small helpers of the rooms
  const say = (who, ...l) => [[who, ...l]];
  // The smells one has in the pocket; whoever sleeps is given one of them.
  const SMELL = {dauma: 'Lọ dầu máy', giam: 'Chai giấm', gung: 'Nhánh gừng', muc: 'Con mực khô', mucin: 'Hộp mực in', daugio: 'Chai dầu gió'};
  const sleeper = (who, right, first, wrong, wake) => function* (t, h, by) {
    if (h.has('w_' + who)) { yield* t.say(who, pick(['Tôi nằm yên giả bộ ngủ đây. Có gì thì cứ hỏi nhỏ thôi.', 'Tôi vẫn thức. Ông cầm đèn vào thì tôi nhắm mắt lại.'])); return; }
    const have = Object.keys(SMELL).filter(k => h.got(k)); if (!have.length || !h.has('d_nktin')) { yield* t.say('ban', ...first); h.ask('dungday'); return; }
    for (let page = 0; ;) {
      const some = have.slice(page, page + 2), more = have.length > page + 2 || page, l = [...some.map(k => ({t: SMELL[k]})), ...(more ? [{t: 'Lấy thứ khác'}] : []), {t: 'Thôi, để ngủ'}], k = yield* h.pick('toi', first[0], l, some.includes(right) ? some.indexOf(right) : have.includes(right) ? some.length : l.length - 1);
      if (more && k === some.length) { page = page + 2 >= have.length ? 0 : page + 2; continue; } if (k >= some.length) return;
      if (some[k] !== right) { yield* t.say(who, wrong[some[k]] || pick(wrong.any)); yield* t.say('ban', 'Không phải mùi này. Nói mớ lớn quá, coi chừng ông cầm đèn nghe thấy.'); h.noise(6); return; }
      t.d.e.emit('tinhday', by, -1); h.set('w_' + who); h.lose(right); yield* wake.call(h, t, h, by); return;
    }
  };

  // ==== The house ========================================================================================
  const cua = (name, n = {}) => ({look: name, ...n});
  const HOTEL = Explore.house('khachsan', {
    name: 'Khách Sạn Mây Lành', start: 'p4', dark: 0.66, bare: '!cosung', bed: {room: 'p4', x: 4.4, y: 3.6, *say(t, h, why) {
      const n = t.bag.bat || 0; if (why === 'nga') { yield* t.say('bodam', 'Tỉnh chưa? Tôi nghe tiếng đánh nhau, rồi im luôn.', 'Mấy thứ trong đó nằm trong sương bảy năm rồi, dữ lắm. Khoẻ lại rồi hãy đi tiếp.'); return; }
      if (why === 'hoasua') { yield* t.say('toi', 'Đầu nặng quá. Mùi hoa sữa trong phòng đó đậm gấp mấy lần cái khăn.', 'Lần sau phải có thứ gì che mũi thì mới vào được.'); return; }
      yield* t.say('camdenn', pick(['Quý khách đi lạc. Để tôi đưa về giường.', 'Khuya rồi. Quý khách đắp chăn vào.', 'Đừng đi lung tung. Ngoài đó lạnh.']));
      yield* t.say(n === 1 ? 'ban' : 'toi', n === 1 ? 'Ông ta bồng từng người về giường, rồi đắp chăn lại. Không đánh, không la.' : pick(['Lại về phòng số 4. Đồ trong túi vẫn còn đủ.', 'Bị bắt nữa rồi. Nghe tiếng ủng là phải núp liền.', 'Ông ta còn để đèn ngủ cho mình. Kẻ xấu gì kỳ vậy.'])); }},
    guard: {if: 'e_hl', first: 42, every: [80, 125], warn: 8, safe: ['p4', 'nv', 'vp', 'p6', 'duong', 'rua'], words: ['Mười chín. …Hai mươi.', 'Ngủ đi. Còn sớm lắm.', 'Cửa sổ đóng rồi. Đèn tắt rồi.', 'Con bé lại đá chăn nữa.']},
    rooms: {
      // ---- Room 4, and the corridor
      p4: {name: 'Phòng Số 4', w: 12, h: 6, look: 'phong', things: [
        ['giuong', 1, 0, {who: 1}], ['giuong', 3, 0, {who: 2}], ['giuong', 6, 0, {who: 3}],
        ['giuong', 8, 0, {id: 'soatngu', who: 'soatve', act: 'Lay Người Soát Vé', n: {who: '', act: 'Xem giường', pop: 'Giường này còn dấu người nằm. Mà bụi phủ kín rồi.'}, d: {run: function* (t) { yield* t.say('soatve', pick(['Hai mươi vé… Đủ hai mươi…', 'Quý khách ngồi yên… Tôi bấm nhẹ thôi…', 'Cái thùng đó… tôi không biết trong đó có gì mà…'])); t.pop(t.me, 'Lay cỡ nào cũng không dậy.'); }}}],
        ['tudau', 2, 0, {pop: 'Ngăn kéo trống. Có người dọn sạch hết rồi.'}], ['tudau', 7, 0, {d: {doc: 'noiquy'}, n: {pop: 'Ngăn kéo sập rồi, bên trong có tổ kiến.'}}],
        ['cuaso', 5.1, 0, {d: {pop: 'Vẫn là bức tranh sáp dán lên gạch. Sáp vàng chỉ có ở tay nắm cửa.'}, n: {gone: 1, pop: 'Tranh rớt mất rồi. Phía sau chỉ là tường gạch.'}}],
        ['aokhoac', 10, 0, {id: 'ao', d: {act: 'Lục áo khoác', once: true, say: [['toi', 'Đây là áo khoác của Người Soát Vé. Trong túi có cái kìm bấm vé với một tấm thẻ.', 'Trên thẻ ghi “Nhân viên số 2”. Vậy là nhân viên thì có thẻ, còn khách thì có vé.']], get: 'kim the2'}, n: false}],
        ['tuao', 0, 3, {hide: 1, act: 'Núp vào tủ'}], ['tulanh', 11, 3, {d: {pop: 'Bốn chai nước xếp thẳng hàng, y như hôm qua.'}, n: {pop: 'Mùi kinh quá. Mình đóng lại thôi.'}}],
        ['bantiep', 6, 3, {d: {act: 'Xem sổ khách', say: [['toi', 'Sổ khách có thêm tên “Người Soát Vé”. Sao lại là chữ của mình? Mình có viết đâu.']], again: 'Dòng cuối vẫn là tên Người Soát Vé.'}, n: {pop: 'Cuốn sổ mục hết, giở ra là nát.'}}],
        ['gamgiuong', 3.5, 2.35, {id: 'gau', act: 'Nhìn gầm giường', d: {once: true, say: [['toi', 'Con gấu bông này hôm qua mình thấy rồi, nó bị mất một mắt.', 'Chắc là đồ chơi của Bé Na. Mình đem theo thử xem.']], get: 'gau'}, n: false}],
        ['chaucay', 0, 5, {pop: 'Cây này héo queo rồi. Hình như có ai đổ trà vào đây.'}], ['thungrac', 10, 5, {d: {pop: 'Có tờ phiếu góp ý bị vo lại. Mục nào cũng khen.'}, n: {pop: 'Chỉ có lá khô với mạng nhện.'}}], ['vali', 8, 5, {d: {pop: 'Vali ghi tên mình vẫn còn khoá.'}, n: false}]
      ]},
      hl: {name: 'Hành Lang', w: 30, h: 4, look: 'hanhlang', things: [
        ['khung', 5, 0, {d: {pop: 'Đây là ảnh khách sạn ngày khai trương. Sao người đứng đầu hàng nhân viên lại bị khoét mất mặt?'}, n: {gone: 1, pop: 'Chỉ còn cái đinh.'}}],
        ['tranhtau', 10, 0, {pop: 'Tranh vẽ một chiếc máy bay hai cánh quạt. Bên dưới ghi số 07.'}],
        ['loatuong', 15, 0, {d: {act: 'Nghe loa', pop: 'Loa vẫn đang mở. Hình như có tiếng ai đó thở trong loa.'}, n: {pop: 'Dây loa đứt rồi.'}}],
        ['giaydan', 21.2, 0, {id: 'giay6', act: 'Sờ tường', d: {run: function* (t, h, by) { yield* PAPER.call(h, t, h, by); }}, n: {pop: 'Rễ cây đan kín bức tường này. Không gỡ ra được.'}}],
        ['cuavehl', 24.6, 0, {d: {act: 'Xem Lối Ra', pop: 'Cửa này chỉ là hình vẽ trên tường gạch. Tay nắm tô bằng sáp vàng.'}, n: {if: 'c_loira', act: 'Xem Lối Ra', pop: 'Lối Ra vẽ trên tường, mà giờ thành lối ra thật.'}}],
        ['gachvo', 24.6, 0, {id: 'gach', lay: 1, act: 'Cạy gạch', secs: 3, once: true, need: 'sat', no: 'Vữa mục rồi nên gạch lung lay. Mà tay không thì cạy không nổi.', say: [['ban', 'Gạch rớt ra cả mảng rồi. Phía sau là một căn phòng lớn!'], ['toi', 'Vậy khách sạn này có sảnh thật. Họ xây gạch bít lại để khách không thấy đường ra.']], set: 'c_loira', sound: 'gachlo'}],
        ['xeday', 7, 2.4, {act: 'Núp sau xe đẩy', d: {hide: 1}, n: {act: 'Xem xe đẩy', pop: 'Xe đẩy rỉ sét hết. Trên xe vẫn còn hai mươi cái tách úp ngay ngắn.'}}], ['xeday', 18.6, 3.2, {act: 'Núp sau xe đẩy', d: {hide: 1}, n: {act: 'Xem xe đẩy', pop: 'Bánh xe gãy hết, đẩy không đi.'}}]
      ]},
      // ---- The other guest rooms
      p5: {name: 'Phòng Số 5', w: 9, h: 6, look: 'phong', things: [
        ['dau', 1.5, 1.2, {pop: 'Trên sàn có bốn vết chân giường. Có lẽ giường bị khiêng qua phòng mình rồi.'}], ['tuao', 8, 1, {hide: 1, act: 'Núp vào tủ', n: {hide: 0, act: 'Mở tủ', pop: 'Trong tủ có cây nấm to bằng cái ghế.'}}],
        ['bangve2', 4.5, 0, {id: 've5', act: 'Xem hình trên tường', d: {say: [['toi', 'Con nít vẽ lên giấy dán tường. Có một người cao thật cao, bên cạnh ghi chữ “ba”.', 'Mà sao cái mặt lại để trống? Con bé không nhớ mặt ba nó sao?']], again: 'Người cao thật cao, ghi “ba”, không có mặt.'}, n: {say: [['toi', 'Vẫn là hình đó, giờ mốc xanh rồi. Mà bên cạnh có thêm nhiều hình khác, vẽ khéo hơn hẳn.']], again: 'Mấy hình vẽ sau khéo hơn hình đầu nhiều.'}}],
        ['thungrac', 0, 4, {d: {pop: 'Toàn vỏ sáp màu. Có xanh, đỏ, tím, mà không thấy vỏ màu vàng.'}, n: {pop: 'Chuột làm tổ rồi.'}}], ['tunuoc', 7, 5, {pop: 'Trên lớp bụi có dấu tay con nít.', d: {pop: 'Có ly nước uống dở. Dấu môi trên ly nhỏ lắm, chắc là của con nít.'}}], ['giogiat', 3, 5, {hide: 1, act: 'Chui vào giỏ giặt', n: {hide: 0, act: 'Xem giỏ giặt', pop: 'Khăn mục thành một cục.'}}]
      ]},
      p3: {name: 'Phòng Số 3', w: 10, h: 6, look: 'phong', things: [
        ['giuong', 0, 0, {id: 'giuong9', gia: 1, d: {act: 'Lật chăn giường số 9', say: [['toi', 'Trong chăn không có ai hết. Chỉ là cái gối đắp chăn cho giống người nằm.'], ['ban', 'Giường này nhỏ, có ghi số 9. Vậy là giường của Bé Na.']], doc: 'giayna', again: 'Vẫn chỉ có cái gối dưới chăn.'}, n: {gia: 0, act: 'Xem giường số 9', pop: 'Nệm mục rồi. Dưới gối còn một cái kẹp tóc.'}}],
        ['giuong', 2, 0, {id: 'giuong10', who: 'bacu', d: {act: 'Lay bà ghế 10', run: sleeper('bangoai', 'daugio', ['Bà cụ ngủ say, tay còn níu góc chăn bên giường số 9.', 'Khăn tay của bà còn thoang thoảng mùi dầu, mà không thấy chai dầu đâu.'], {any: ['Na ơi… đừng chạy ra mép nước…', 'Mùi gì lạ vậy… không phải của tui…'], gung: 'Gừng hả… để đó tui kho cá…', muc: 'Mực này nướng khét rồi…'}, WAKE_NGOAI)}, n: {who: '', act: 'Xem giường số 10', pop: 'Giường trống, chăn gấp ngay ngắn.'}}],
        ['giuong', 6, 0, {who: 'khache', d: {act: 'Lay khách ghế 11', pop: 'Người này ngủ say quá. Trong túi áo có tờ vé số ghi ngày 7 tháng 7.'}, n: {who: '', act: 'Xem giường', pop: 'Lò xo nệm lòi hết ra ngoài.'}}],
        ['giuong', 8, 0, {id: 'tin', who: 'khachb', d: {act: 'Lay khách ghế 12', run: TIN}, n: {who: '', act: 'Xem giường số 12', pop: 'Dưới gối có chỗ lõm. Hình như có ai từng giấu giấy ở đây.'}}],
        ['tudau', 1, 0, {d: {pop: 'Có hộp sáp mười hai màu, mà chỉ còn mười một cây. Mất cây màu vàng rồi.'}, n: {pop: 'Trong hộp chỉ còn mùn giấy.'}}], ['tudau', 7, 0, {pop: 'Khăn tay chất cả đống. Chắc người này nghẹt mũi nặng lắm.', n: {pop: 'Khăn tay cứng như bìa.'}}],
        ['tuao', 9, 3, {hide: 1, act: 'Núp vào tủ', n: {hide: 0, act: 'Mở tủ', pop: 'Có cái áo mưa con nít, chắc cỡ sáu tuổi.'}}], ['chaucay', 0, 5, {pop: 'Trong chậu toàn là trà. Có lẽ người ở đây không uống mà đem đổ hết.', n: {pop: 'Cây chết khô, đất cứng như đá.'}}], ['khung', 4.6, 0, {d: {pop: 'Khung ảnh trống, có người lấy mất hình rồi.'}, n: {gone: 1, pop: 'Trên tường có một vệt vuông sạch hơn chung quanh. Chắc hồi trước có treo ảnh.'}}]
      ]},
      p2: {name: 'Phòng Số 2', w: 10, h: 6, look: 'phong', things: [
        ['giuong', 0, 0, {who: 'khachc', act: 'Lay khách ghế 13', pop: 'Cô này vừa ngủ vừa cười, tay ôm cuốn sách nấu ăn.'}], ['giuong', 2, 0, {id: 'bay', who: 'khachd', act: 'Lay khách ghế 14', run: sleeper('bay', 'dauma', ['Ông này tay đen sì, vết đen ăn sâu vào kẽ móng.', 'Trong túi áo có cái cờ lê nhỏ. Chắc là thợ máy.'], {any: ['Siết thêm một vòng nữa…', 'Máy này… nghe tiếng là biết hỏng chỗ nào…'], giam: 'Bình điện chảy rồi hả… chua quá…', mucin: 'Giấy tờ gì… tôi không ký đâu…'}, WAKE_BAY)}],
        ['giuong', 6, 0, {who: 'khache', act: 'Lay khách ghế 15', pop: 'Dưới gối có lá thư: “Cha mẹ yên tâm, con chỉ đi chơi một ngày.”'}], ['giuong', 8, 0, {who: 'khache', act: 'Lay khách ghế 16', pop: 'Áo ông này ghi “Bưu điện”. Có lẽ ông đi đưa thư, rồi lỡ đọc phải lá thư nào đó.'}],
        ['tudau', 1, 0, {pop: 'Có hộp đồ nghề, đủ cờ lê từ số 6 tới số 20.'}], ['tudau', 7, 0, {pop: 'Đồng hồ báo thức bị ai đó bẻ gãy kim, nên không reng được.'}], ['tuao', 9, 3, {hide: 1, act: 'Núp vào tủ'}], ['tranhtau', 4.8, 0, {pop: 'Đây là bản vẽ máy bay. Có người khoanh đỏ khoang hàng rồi bỏ dấu hỏi.'}], ['bantiep', 3, 4, {hide: 1, act: 'Chui gầm bàn'}]
      ]},
      p1: {name: 'Phòng Số 1', w: 10, h: 6, look: 'phong', things: [
        ['giuong', 0, 0, {id: 'thu', who: 'khacha', act: 'Lay khách ghế 17', run: sleeper('nhabao', 'mucin', ['Cô này ngón tay dính mực, tai còn gài cây bút chì.', 'Dưới gối có xấp báo cũ, bài nào cũng gạch chi chít.'], {any: ['Bài này… phải lên trang nhất…', 'Ai nói câu đó… cho tôi xin tên…'], muc: 'Không phải mực này… Ai lại đi nướng mực ở toà soạn…', giam: 'Chua quá… ảnh rửa xong chưa…'}, WAKE_THU)}],
        ['giuong', 2, 0, {who: 'khachc', act: 'Lay khách ghế 18', pop: 'Tay người này đeo vòng có chữ “Cảng Vụ”. Ngủ mà vẫn cau mày.'}], ['giuong', 6, 0, {id: 'quy', who: 'khachf', act: 'Lay khách ghế 19', run: sleeper('quy', 'gung', ['Ông cụ này áo thơm mùi thuốc bắc. Trong túi có củ gì khô quắt.', 'Đầu giường có cân tiểu ly với giấy gói thuốc.'], {any: ['Ba chén còn tám phân…', 'Toa này… phải sắc lửa nhỏ…'], daugio: 'Dầu này bôi ngoài da… không uống được…'}, WAKE_QUY)}],
        ['giuong', 8, 0, {id: 'phat', who: 'khachg', act: 'Lay khách ghế 20', run: sleeper('phat', 'giam', ['Cậu này ngủ mà tay vẫn khum lại, như đang cầm máy ảnh.', 'Đầu ngón tay ố vàng, ngửi chua chua.'], {any: ['Đứng xích lại… cười lên…', 'Khoan… chưa lên phim…'], mucin: 'In ra báo hả… nhớ ghi tên tôi…'}, WAKE_PHAT)}],
        ['tudau', 1, 0, {pop: 'Có máy ghi âm nhỏ, mà băng bị ai rút ra rồi.'}], ['tudau', 7, 0, {id: 'maychup', pop: 'Có cái máy ảnh, mà bên trong không có phim.'}], ['tuao', 9, 3, {hide: 1, act: 'Núp vào tủ'}], ['bantiep', 3, 4, {hide: 1, act: 'Chui gầm bàn'}], ['cuaso', 4.8, 0, {pop: 'Lại là bức tranh dán lên tường gạch. Phòng này thì vẽ đồng cỏ.'}]
      ]},
      // ---- Behind the staff door
      nv: {name: 'Phòng Nhân Viên', w: 9, h: 5, look: 'nhanvien', things: [
        ['bangtruc', 1.3, 0, {id: 'truc', d: {act: 'Đọc bảng trực', doc: 'truc'}, n: {act: 'Đọc bảng trực', pop: 'Giấy mục hết, chỉ còn đọc được chữ “Số 1”.'}}],
        ['bangchia', 3.2, 0, {id: 'chia', d: {act: 'Xem bảng chìa khoá', once: true, say: [['toi', 'Có sáu cái móc, ghi số từ 1 tới 6. Mà chỉ còn chìa phòng số 3 với phòng số 5.'], ['ban', 'Số 6? Ngoài hành lang mình đếm chỉ có năm phòng thôi mà.']], get: 'k3 k5', ask: 'phong6'}, n: {act: 'Xem bảng chìa khoá', pop: 'Móc nào cũng trống.'}}],
        ['bangchia', 3.2, 0, {trong: 1, d: {if: 'u_chia', act: 'Xem bảng chìa khoá', pop: 'Còn thiếu chìa số 1, số 2 với số 6.'}, n: false}],
        ['dongho', 5.2, 0, {id: 'gio1', clock: 1, act: 'Bấm đồng hồ chấm công', need: 'the2', no: 'Đây là đồng hồ chấm công. Phải có thẻ nhân viên mới bấm được.'}],
        ['locker', 7, 0, {id: 'tu2', so: 2, d: {act: 'Mở tủ số 2', once: true, need: 'the2', no: 'Tủ số 2 phải mở bằng thẻ.', say: [['toi', 'Đây là tủ của Người Soát Vé. Thanh sắt mình làm rớt hôm trước được cất trong này.']], doc: 'lovea', get: 'sat'}, n: {act: 'Xem tủ số 2', pop: 'Tủ rỉ hết rồi. Vụn giấy tròn đổ đầy sàn.'}}],
        ['locker', 8, 0, {id: 'tu1', so: 1, d: {act: 'Mở tủ số 1', once: true, need: 'knv', no: 'Ổ khoá tủ số 1 dày quá, thanh sắt cũng không cạy nổi. Phải có đúng chìa.', say: [['ban', 'Trong tủ toàn mặt nạ dưỡng khí, loại phi công hay đeo.'], ['toi', 'Người cầm đèn đeo cái này để khỏi ngửi mùi hoa sữa. Mình lấy đủ cho cả đội luôn.']], get: 'matna'}, n: {act: 'Xem tủ số 1', pop: 'Ổ khoá rỉ cứng rồi. Lắc thử thì nghe lọc cọc bên trong.'}}],
        ['chaucay', 0, 0, {n: false, d: {pop: 'Cây nhựa, lá dính đầy bụi. Chắc lâu rồi không ai lau.'}}], ['tugiu', 0, 0, {id: 'tugiu', d: false, n: {act: 'Mở cái tủ sắt', secs: 0.8, if: '!cosung', run: TUGIU}}], ['tugiu', 0, 0, {id: 'tugiu2', d: false, n: {if: 'cosung', act: 'Xem cái tủ sắt', pop: 'Trên cửa tủ ghi: “Đồ của khách. Khách trả phòng thì trả lại.” Trong tủ không còn gì nữa.'}}],
        ['caudao', 6.4, 0, {id: 'cau', d: {act: 'Gạt cầu dao', secs: 1, run: CAUDAO}, n: {pop: 'Cầu dao cháy đen, dây đứt hết.'}}],
        ['banviec', 1, 3, {d: {act: 'Xem bàn', pop: 'Hộp cơm chiên còn nóng, cạnh bên có rổ hành tím. Sao lại có hai đôi đũa, một đôi của con nít?'}, n: {act: 'Xem bàn', pop: 'Hộp cơm rỉ sét rồi. Đôi đũa con nít vẫn nằm bên cạnh.'}}], ['ghean', 3.6, 3.6, {quay: 'w', pop: 'Lưng ghế có thêu tên ai đó, mà bị tháo chỉ hết rồi.'}], ['lich', 8.4, 0, {if: 'never'}], ['thungrac', 8, 4, {d: {pop: 'Trong này toàn tờ lịch bị xé. Sao tờ nào cũng là ngày 7 tháng 7 vậy?'}, n: {pop: 'Lịch mục thành bùn.'}}]
      ]},
      hln: {name: 'Hành Lang Nhân Viên', w: 16, h: 4, look: 'nhanvien', things: [
        ['ongnuoc', 5.6, 0, {pop: 'Ống nước này chạy xuống dưới hầm. Áp tai vào thì nghe tiếng máy ù ù.', n: {pop: 'Ống vỡ rồi, nước rỉ từng giọt.'}}], ['guongtuong', 10.6, 0, {d: {act: 'Soi gương', pop: 'Dưới gương có tấm bảng ghi: “Nhân viên nhớ cười”.'}, n: {act: 'Soi gương', pop: 'Gương nứt rồi. Tối quá, nhìn vô không thấy rõ mặt mình.'}}],
        ['xeday', 6.5, 2.6, {act: 'Núp sau xe đẩy', d: {hide: 1}, n: {act: 'Xem xe đẩy', pop: 'Trên khay có khắc chữ “Phòng 6: sữa nóng”. Phòng số 6 ở đâu vậy?'}}], ['xeday', 14.6, 1.6, {look: 1, d: {act: 'Xem xe đẩy', pop: 'Có một ly sữa nóng để riêng, dán tờ giấy: “Ly này không bỏ gì hết”. Vậy mấy tách trà kia có bỏ gì sao?'}, n: {act: 'Xem xe đẩy', pop: 'Ly sữa khô thành một vệt vàng.'}}], ['thungrac', 0, 3, {pop: 'Có cả một bao bã trà hoa sữa.', n: {pop: 'Bã trà mọc cả nấm.'}}]
      ]},
      giat: {name: 'Phòng Giặt', w: 10, h: 6, look: 'gach', things: [
        ['maygiat', 1, 0, {id: 'may2', chay: 1, d: {act: 'Mở máy giặt', run: MAYGIAT}, n: {act: 'Mở máy giặt', pop: 'Cửa máy rỉ dính cứng rồi. Nhìn qua kính thì thấy bên trong không còn gì.'}}], ['maygiat', 2, 0, {pop: 'Máy này trống, mà vẫn còn hơi ấm.', n: {pop: 'Có con cóc ở trong.'}}], ['maygiat', 3, 0, {d: {pop: 'Có cái áo choàng dài, giặt chung với đôi ủng. Sao lại đi giặt ủng?'}, n: {pop: 'Lồng giặt rớt ra ngoài.'}}],
        ['daykhan', 6.3, 0, {d: {hide: 1, act: 'Núp sau khăn phơi'}, n: {act: 'Xem dây khăn', pop: 'Khăn trên dây rách hết rồi. Khoan, hình như có mấy cái còn ngọ nguậy.'}}],
        ['maykhau', 8, 0, {id: 'khau', d: {act: 'Dùng máy khâu', run: KHAU}, n: {act: 'Xem máy khâu', pop: 'Kim gãy, dầu đóng cục.'}}],
        ['hopchi', 9.3, 1.3, {id: 'hopcuc', d: {act: 'Lục hộp kim chỉ', once: true, get: 'cuc', pop: 'Lấy được một cái cúc áo đen, tròn như mắt gấu.'}, n: {act: 'Lục hộp kim chỉ', pop: 'Kim rỉ hết.'}}],
        ['giogiat', 0, 4, {d: {hide: 1, act: 'Chui vào giỏ giặt'}, n: {act: 'Xem giỏ giặt', pop: 'Đáy giỏ thủng rồi.'}}], ['kebep', 9, 4, {d: {pop: 'Có bột giặt, nước xả với một thùng khăn chưa tẩm mùi gì.'}, n: {pop: 'Bột giặt vón thành đá.'}}], ['thungrac', 7, 5, {pop: 'Trong này toàn khăn tẩm hoa sữa đã xài rồi. Đừng ngửi.'}]
      ]},
      bep: {name: 'Nhà Bếp', w: 11, h: 6, look: 'gach', things: [
        ['bepga', 1, 0, {d: {act: 'Xem nồi trà', pop: 'Nồi trà to đang sôi, thơm mùi hoa sữa. Chừng này là đủ cho hai mươi người uống.'}, n: {act: 'Xem bếp', pop: 'Đáy nồi còn một lớp nhựa đen.'}}], ['chaurua', 3, 0, {d: {pop: 'Có hai mươi cái tách úp ngay hàng. Riêng một cái ly nhỏ thì có hình con gấu.'}, n: {pop: 'Ly con gấu bể mất quai.'}}],
        ['kebep', 5, 0, {id: 'kegia', d: {act: 'Lục kệ gia vị', once: true, say: [['toi', 'Trên kệ có gừng, giấm, nước mắm với một con mực khô. Mùi nào cũng nồng.', 'Mình đem mấy thứ này cho khách ngửi thử đi.']], get: 'gung giam muc'}, n: {act: 'Lục kệ gia vị', pop: 'Hũ nào cũng nổ nắp.'}}], ['kebep', 5, 0, {d: {if: 'u_kegia', act: 'Xem kệ', pop: 'Còn lại toàn trà hoa sữa.'}, n: false}],
        ['dongho', 7.2, 0, {id: 'gio2', clock: 1, act: 'Bấm đồng hồ chấm công', need: 'the2', no: 'Phải có thẻ mới bấm được.'}], ['thangdo', 9.8, 0, {id: 'thang', d: {act: 'Xem thang đồ ăn', run: THANG}, n: {act: 'Xem thang đồ ăn', pop: 'Dây đứt, buồng thang rớt xuống hầm rồi.'}}],
        ['bananai', 4, 3, {d: {hide: 1, act: 'Chui gầm bàn bếp'}, n: {act: 'Xem bàn bếp', pop: 'Con dao cắm trên thớt lâu quá, rút không ra nữa.'}}], ['tulon', 10, 4, {d: {pop: 'Tủ này toàn sữa tươi. Ai mà uống nhiều sữa vậy?'}, n: {pop: 'Chai sữa nào cũng xanh lè.'}}], ['thungrac', 0, 5, {pop: 'Toàn vỏ trứng với vỏ tôm. Chắc hôm nay có món cơm chiên.', n: {pop: 'Có con chuột ngồi trong đó, thấy mình cũng không chạy.'}}]
      ]},
      lanh: {name: 'Kho Lạnh', w: 7, h: 5, look: 'lanh', things: [
        ['cucda', 3, 1, {id: 'da', d: {act: 'Xem khối nước đá', say: [['toi', 'Có cái chìa khoá đông cứng giữa khối đá. Trên chìa có số 1.'], ['ban', 'Đá dày cả gang tay, đập tới chiều cũng chưa lấy ra được.']], again: 'Chìa số 1 nằm giữa khối đá, thấy mà lấy không được.'}, n: false}],
        ['chiaroi', 3.5, 2.1, {id: 'k1', lay: 1, if: '!i_k1', act: 'Nhặt chìa khoá', once: true, say: [['toi', 'Bảy năm không có điện, đá tan hết từ lâu. Cái chìa rớt xuống sàn thôi.']], get: 'k1'}],
        ['tulon', 0, 0, {pop: 'Cá với thịt xếp theo ngày. Mà ngày nào cũng ghi 7 tháng 7.', n: {pop: 'Trống trơn. Chuột ăn sạch rồi.'}}], ['kien0', 6, 0, {pop: 'Có thùng bánh kem, bên ngoài ghi: “Đừng ăn. Của Na”.', n: {pop: 'Trong thùng còn cây nến số 6 chưa đốt.'}}], ['kien1', 6, 3, {d: {hide: 1, act: 'Núp sau thùng'}, n: {pop: 'Gỗ ẩm, đụng vào là rã.'}}]
      ]},
      an: {name: 'Phòng Ăn', w: 12, h: 6, look: 'phong', things: [
        ['bananai', 2, 2, {d: {hide: 1, act: 'Chui gầm bàn ăn'}, n: {act: 'Xem bàn ăn', pop: 'Hai mươi bộ chén đũa vẫn còn nguyên trên bàn. Hình như không ai kịp ăn bữa trưa.'}}], ['bananai', 7, 2, {id: 'theten', d: {act: 'Xem thẻ tên', say: [['toi', 'Mỗi chỗ có một thẻ tên. Ghế 9 với ghế 10 ghi “Lê Văn Tám” và “Lê Thị Tám”.', 'Hai tên đó bị gạch bằng bút sáp, viết đè lên: “Na” với “Ngoại”.']], again: '“Na” với “Ngoại”, viết đè lên tên vợ chồng ông Tám.'}, n: {act: 'Xem thẻ tên', pop: 'Mực trôi hết. Riêng chữ viết bằng sáp thì vẫn còn: “Na”, “Ngoại”.'}}],
        ['ghean', 1.5, 2.8, {quay: 'e'}], ['ghean', 5.35, 2.8, {quay: 'w'}], ['ghean', 10.55, 2.8, {quay: 'w'}], ['ghenho', 6.65, 2.8, {quay: 'e', pop: 'Có cái ghế con, kê thêm ba cuốn sách cho vừa tầm bàn.'}],
        ['khung', 3, 0, {d: {act: 'Xem thực đơn', pop: 'Bữa trưa: canh chua, cá kho, trà hoa sữa. Riêng ghế 9: cơm chiên, sữa.'}, n: {gone: 1, pop: 'Thực đơn rớt mất rồi.'}}], ['tranhtau', 9, 0, {act: 'Xem đồng hồ', look: 'gio', d: {pop: 'Đồng hồ này vẫn chạy. Mà sao số 18:06 lại bị ai khoanh đỏ?'}, n: {pop: 'Đồng hồ chết. Kim dừng ở 18:06.'}}], ['chaucay', 0, 5, {pop: 'Cây trong phòng này xanh tốt. Không ai đổ trà vô đây.', n: {pop: 'Rễ cây đâm thủng cả chậu.'}}], ['tudau', 11, 5, {pop: 'Khăn ăn nào cũng xếp hình chiếc thuyền. Chỉ có một cái xếp hình máy bay.', n: {pop: 'Trong tủ toàn là gián.'}}]
      ]},
      // ---- The lobby and what lies round it
      sanh: {name: 'Sảnh Khách Sạn', w: 14, h: 7, look: 'sanh', things: [
        ['quay', 9, 2, {d: {hide: 1, act: 'Núp sau quầy'}, n: {act: 'Xem quầy', pop: 'Đây là quầy tiếp tân. Chìa khoá với bút viết bị rễ cây quấn hết rồi.'}}], ['dongho', 9.6, 0, {id: 'gio3', clock: 1, act: 'Bấm đồng hồ chấm công', need: 'the2', no: 'Phải có thẻ mới bấm được.'}],
        ['chuongban', 10.9, 2.5, {d: {act: 'Bấm chuông', run: function* (t, h, by) { t.d.e.emit('chuong', by, -1); t.pop(by, 'Kính coong.'); h.noise(1); }}, n: {act: 'Bấm chuông', pop: 'Chuông kẹt rồi.'}}],
        ['soky', 9.9, 2.5, {id: 'soky', act: 'Xem sổ đăng ký', d: {say: [['toi', 'Đây là sổ đăng ký chuyến 07. Có hai mươi chữ ký, trong đó có một cái là hình bông hoa.', 'Dòng cuối ghi: “Nhân viên số 1, nhận phòng số 6. Ở tới khi nào hết ngày”.']], again: '“Nhân viên số 1, nhận phòng số 6. Ở tới khi nào hết ngày.”', ask: 'phong6'}, n: {pop: 'Trang giấy dính cục.'}}],
        ['cuakinh', 12.4, 0, {id: 'cuachinh', d: {act: 'Mở cửa chính', pop: 'Cửa bị khoá xích hai vòng. Nhìn ra ngoài chỉ thấy sương trắng xoá.'}, n: {act: 'Xem cửa chính', say: [['ban', 'Cửa vỡ rồi. Ra đây là đi thẳng xuống bến được.'], ['toi', 'Mình đi thì được. Mà hai mươi người kia còn kẹt trong ngày đó.']], again: 'Mình chưa đi được. Còn hai mươi người trong kia mà.'}}],
        ['ghesofa', 1, 4, {d: {hide: 1, act: 'Núp sau ghế dài'}, n: {pop: 'Lò xo bật ra ngoài. Có con mèo hoang ngủ trên đó.'}}], ['ghesofa', 5, 4, {pop: 'Trong khe ghế có cây kẹo mút, còn nguyên giấy.', n: {pop: 'Rêu mọc dày như nệm.'}}], ['chaucay', 0, 6, {pop: 'Trên đất có dấu tay con nít. Chắc Bé Na từng trốn ở đây.', n: {pop: 'Cây mọc chạm trần.'}}], ['khung', 3.6, 0, {d: {act: 'Xem ảnh', pop: 'Bằng khen ghi: “Phi công xuất sắc, mười năm không trễ chuyến”. Mà tên người nhận bị bôi đen rồi.'}, n: {gone: 1, pop: 'Kính vỡ, tờ giấy bay mất.'}}]
      ]},
      vp: {name: 'Văn Phòng', w: 9, h: 6, look: 'phong', things: [
        ['banviec', 3, 2, {id: 'banvp', act: 'Lục ngăn bàn', d: {doc: 'ngay'}, n: {pop: 'Ngăn bàn mọt ăn hết.'}}], ['ketsat', 7, 0, {id: 'ket', d: {act: 'Mở két', run: KET}, n: {act: 'Mở két', pop: 'Núm xoay rỉ dính cứng rồi, không mở được nữa.'}}],
        ['kesach', 0, 0, {d: {pop: 'Sổ sách của khách sạn. Tháng nào cũng ghi đúng một ngày.'}, n: {pop: 'Sách nở phồng, kẹt cứng trong kệ.'}}], ['lich', 5.6, 0, {d: {act: 'Xem lịch', pop: 'Lịch ghi ngày 7 tháng 7. Mình xé thử một tờ, mà tờ sau cũng là 7 tháng 7.'}, n: {act: 'Xem lịch', pop: 'Lịch dừng ở ngày 7 tháng 7, bảy năm trước.'}}],
        ['khung', 3, 0, {d: {act: 'Xem khung hình', pop: 'Khung hình bị úp mặt vào tường. Mặt sau ghi: “Sáu tuổi”.'}, n: {gone: 1, pop: 'Khung hình bị lấy đi rồi.'}}], ['tuao', 8, 3, {d: {act: 'Mở tủ', pop: 'Có áo choàng dài, ủng cao su với một cây đèn bão. Đây là đồ của người cầm đèn!'}, n: {act: 'Mở tủ', pop: 'Móc áo trống không.'}}], ['ghean', 4.2, 3.9, {quay: 'n'}], ['thungrac', 0, 5, {d: {pop: 'Có lá thư của Phủ Bá Hộ bị xé làm tư, còn đọc được: “…đừng quên phần của ông…”'}, n: {pop: 'Chỉ còn tro giấy.'}}]
      ]},
      loa: {name: 'Phòng Loa', w: 8, h: 5, look: 'nhanvien', things: [
        ['loahop', 2, 0, {id: 'loahop', lay: 1, act: 'Mở băng', run: BANG}], ['micro2', 5.4, 1.6, {pop: 'Trên micro có dấu tay con nít. Chắc Bé Na từng leo lên đây chơi.'}], ['ghean', 4.4, 1.7, {quay: 'e', pop: 'Trên ghế có vắt cái áo, cầu vai bốn vạch. Hình như chỉ cơ trưởng mới có bốn vạch.'}], ['bangtruc', 6.6, 0, {act: 'Đọc giấy trên tường', say: [['toi', '“7:00 chào khách. 12:00 mời dùng bữa. 17:30 không nói gì. 18:06 đừng nhìn ra biển.”']], again: '“18:06 đừng nhìn ra biển.”'}], ['kien2', 7, 3, {pop: 'Có cả một thùng băng. Cuộn nào cũng ghi “Chào buổi sáng”.'}]
      ]},
      doc: {name: 'Phòng Đọc', w: 10, h: 6, look: 'phong', things: [
        ['mayin', 1, 0, {id: 'mayin', d: {act: 'Xem máy in', once: true, doc: 'thutrung', get: 'mucin'}, n: {act: 'Xem máy in', pop: 'Máy in bị kẹt giấy. Tờ giấy bên trong ghi “Chúc mừng quý khách”.'}}], ['mayin', 1, 0, {d: {if: 'u_mayin', act: 'Xem máy in', pop: 'Khuôn chữ vẫn còn: “Chúc mừng quý khách”.'}, n: false}],
        ['kesach', 4, 0, {id: 'bao1', d: {act: 'Lấy sách', pop: 'Truyện tranh ở tầng dưới, sách máy bay ở tầng trên.'}, n: {act: 'Đọc báo cũ', doc: 'bao1'}}], ['kesach', 7, 0, {id: 'bao2', d: {act: 'Lấy sách', pop: 'Có cuốn “Làm sao nói chuyện với con khi mình hay đi xa”. Ai đó đọc nhiều tới nát gáy sách.'}, n: {act: 'Đọc báo cũ', doc: 'bao2'}}],
        ['banviec', 4, 3, {id: 'bao7', d: {hide: 1, act: 'Chui gầm bàn đọc'}, n: {act: 'Đọc tờ báo trên bàn', doc: 'bao7', say: [['ban', 'Báo này mới năm nay thôi. Vậy là vẫn có người ra ngoài lấy báo về đọc.']], again: 'Báo năm nay, có người lật tới lật lui.'}}], ['ghesofa', 0, 4, {pop: 'Trên ghế có cuốn vở tập viết. Trang nào cũng chỉ có một chữ “ba”.', n: {pop: 'Cuốn vở mủn rồi, còn đọc được chữ “ba”.'}}], ['chaucay', 9, 5, {pop: 'Đất trong chậu còn ướt. Chắc ngày nào cũng có người tưới cây này.', n: {pop: 'Cây vẫn sống. Bảy năm nay ai tưới nó vậy?'}}]
      ]},
      san: {name: 'Sân Trong', w: 14, h: 8, look: 'san', things: [
        ['cayhoa', 6, 2, {lay: 0, act: 'Xem cây hoa sữa', pop: 'Cây hoa sữa mới cao hơn đầu người một chút, hoa nở trắng.'}], ['caycothu', 6, 1, {lay: 1, act: 'Xem cây hoa sữa', pop: 'Đây là cây hoa sữa lúc nãy mà. Giờ nó to quá, rễ bò khắp khách sạn.'}],
        ['mo', 10, 3, {id: 'mo', lay: 1, act: 'Xem mộ', run: MO}], ['datbang', 10.5, 3.6, {lay: 0, act: 'Xem bãi cỏ', if: 'e_mo', pop: 'Chỗ này lúc đó chưa có gì, chỉ là bãi cỏ bằng phẳng.'}],
        ['xichdu', 2, 3, {d: {act: 'Xem xích đu', pop: 'Xích đu còn đung đưa. Hình như vừa có ai nhảy xuống.'}, n: {act: 'Xem xích đu', pop: 'Dây xích đu còn mới. Có ai đó vẫn ra đây thay dây sao?'}}], ['ghesofa', 11, 6, {look: 'go', d: {hide: 1, act: 'Núp sau ghế đá'}, n: {pop: 'Ai đó khắc vạch đếm ngày lên ghế đá, kín cả lưng ghế.'}}], ['luongcay', 0, 6, {d: {hide: 1, act: 'Núp sau bồn cây'}, n: {pop: 'Cỏ cao quá đầu.'}}], ['giengtroi', 12.6, 1.4, {pop: 'Nhìn lên thấy trời xanh, mà không có con chim nào.', n: {pop: 'Nhìn lên chỉ thấy lá với sương.'}}]
      ]},
      kinh: {name: 'Nhà Kính', w: 10, h: 6, look: 'kinh', things: [
        ['luongcay', 0, 1, {pop: 'Hoa sữa trồng trong chậu, cả trăm cây con.', n: {pop: 'Rễ đan nhau thành tấm lưới.'}}], ['luongcay', 0, 4, {d: {hide: 1, act: 'Núp sau luống cây'}, n: {pop: 'Cây ở đây vẫn ra hoa. Mình đừng đứng gần lâu quá.'}}], ['loahop', 4, 0, {id: 'chungcat', look: 'cat', d: {act: 'Xem bình chưng', pop: 'Đây là nồi chưng dầu hoa sữa. Hình như thuốc ngủ trong trà lấy từ đây ra.'}, n: {pop: 'Bình vỡ rồi mà mùi vẫn còn nồng.'}}],
        ['canxang', 8.4, 1.4, {id: 'xang', lay: 1, act: 'Lấy can dầu', once: true, say: [['toi', 'Có can dầu của lò sưởi nhà kính. Bên trong còn nửa can.']], get: 'xang'}], ['canxang', 8.4, 1.4, {lay: 0, act: 'Xem can dầu', pop: 'Can dầu đang nối vào lò sưởi. Mình lấy thì lò tắt, ông cầm đèn sẽ biết liền.'}],
        ['xengdung', 9.3, 3, {id: 'xeng', lay: 1, act: 'Lấy xẻng', once: true, pop: 'Lấy được cái xẻng. Lưỡi xẻng còn dính đất cũ.', get: 'xeng'}], ['ghean', 6.4, 3.6, {pop: 'Có hai đôi găng tay làm vườn, một đôi của người lớn, một đôi của con nít.'}], ['thungphi', 7, 5, {pop: 'Thùng nước tưới cây, đầy tới miệng.', n: {pop: 'Bọ gậy bơi lúc nhúc.'}}]
      ]},
      // ---- Under the house
      ham: {name: 'Tầng Hầm', w: 12, h: 6, look: 'ham', things: [
        ['lohoi', 1, 0, {d: {act: 'Xem lò hơi', pop: 'Lò hơi nóng quá. Bên hông có hình vẽ bằng sáp, ghi “con rồng của Na”.'}, n: {act: 'Xem lò hơi', pop: 'Lò nguội ngắt rồi. Hình con rồng vẫn còn bên hông.'}}], ['thangdo', 4.6, 0, {act: 'Xem thang đồ ăn', d: {pop: 'Bé Na chui từ trên bếp xuống đây.'}, n: {pop: 'Buồng thang rớt xuống đây rồi, bên trong còn vỏ kẹo.'}}],
        ['bangtruc', 10.6, 0, {act: 'Đọc bảng', d: {pop: '“Kho hành lý: chỉ nhân viên số 1.”'}, n: {pop: 'Bảng ghi “Kho hành lý”. Cửa cuốn này chạy bằng điện.'}}], ['thungphi', 6, 0, {pop: 'Thùng nước dự trữ.', n: {pop: 'Nước đen ngòm.'}}], ['kien2', 0, 5, {d: {hide: 1, act: 'Núp sau thùng'}, n: {pop: 'Thùng đựng tách trà mới, chưa ai mở.'}}], ['kien0', 11, 5, {d: {hide: 1, act: 'Núp sau thùng'}, n: {pop: 'Bên trong là ga giường, vẫn còn trắng tinh.'}}], ['thungrac', 8, 5, {pop: 'Trong thùng toàn là vỏ sáp màu vàng! Sao mà nhiều quá vậy?', n: {pop: 'Sáp vàng chảy dính thành cục.'}}]
      ]},
      gen: {name: 'Phòng Máy Phát', w: 10, h: 6, look: 'ham', things: [
        ['mayphat', 4, 1, {id: 'may', act: 'Quay máy phát', n: {secs: 1.2, run: PHAT}, d: {act: 'Xem máy phát', pop: 'Máy đang chạy ầm ầm. Đừng đụng vào.'}}], ['thungdau', 2, 1, {id: 'dodau', n: {act: 'Đổ dầu', if: '!g_dau !dien', need: 'xang', no: 'Bình dầu cạn khô rồi. Phải kiếm dầu đổ vào mới chạy được.', run: function* (t, h, by) { h.set('g_dau'); t.d.e.emit('rotnuoc', by, -1); t.pop(by, 'Đổ dầu vào rồi.'); }}, d: {pop: 'Bình dầu đầy tới vạch.'}}],
        ['vannuoc', 7.6, 0, {id: 'van', n: {act: 'Vặn van nước', secs: 0.8, if: '!g_nuoc !dien', run: function* (t, h, by) { h.set('g_nuoc'); if (!h.has('g_dau')) h.set('g_sai'); t.d.e.emit('rotnuoc', by, -1); t.pop(by, 'Nước chảy vào ống rồi.'); }}, d: {pop: 'Van nước đang mở.'}}],
        ['kehanhly', 0, 4, {look: 'dongho', pop: 'Đây là kệ đồ nghề. Cây nào cũng treo đúng chỗ.', n: {pop: 'Đồ nghề rỉ dính vào nhau.'}}], ['bangtruc', 1.4, 0, {act: 'Đọc bảng máy', pop: 'Đây là bảng hướng dẫn mở máy, mà dính đầy dầu nên không đọc được.'}], ['kien1', 9, 4, {d: {hide: 1, act: 'Núp sau thùng'}, n: {pop: 'Trong thùng có bóng đèn dự phòng, toàn là bóng đỏ.'}}]
      ]},
      kho: {name: 'Kho Hành Lý', w: 12, h: 7, look: 'ham', things: [
        ['kehanhly', 0, 0, {id: 'vphat', lay: 1, act: 'Lục vali khăn đỏ', if: 'e_kho', once: true, say: [['ban', 'Vali này cột khăn đỏ, giống khăn của Phát. Có cuộn phim quấn trong cái vớ!']], get: 'phim'}], ['kehanhly', 3, 0, {id: 'vngoai', lay: 1, act: 'Mở giỏ đan', if: 'e_kho', once: true, say: [['toi', 'Đây là giỏ của Bà Ngoại. Có áo len con nít đan dở với chai dầu gió xanh.', 'Bảy năm rồi mà dầu gió vẫn còn thơm.']], get: 'daugio'}],
        ['kehanhly', 6, 0, {id: 'vso1', lay: 1, act: 'Mở vali số 1', if: 'e_kho', once: true, say: [['toi', 'Vali này không phải của khách. Thẻ ghi “Nhân viên số 1”, có cột cái chìa nhỏ.', 'Trong vali có bảy món đồ chơi gói sẵn, chưa ai mở. Ông ta mua cho ai vậy?']], get: 'knv'}],
        ['kehanhly', 9, 0, {id: 'vthu', lay: 1, act: 'Mở vali dán nhãn báo', if: 'e_kho', once: true, doc: 'thuthu'}], ['vali', 0, 4, {lay: 1, act: 'Mở vali', if: 'e_kho', pop: 'Có đồ bơi, kính lặn với kem chống nắng. Người này tưởng là được đi chơi thật.'}], ['vali', 10, 4, {lay: 1, act: 'Mở vali', if: 'e_kho', pop: 'Vali này cũng ghi tên mình. Vậy là lần trước mình có tới đây, mà mình không nhớ gì hết.'}], ['kien0', 5, 6, {lay: 1, pop: 'Có áo phao đủ cho hai mươi người. Bên dưới ghi: “Hàng không khai báo. Lâm.”', act: 'Mở thùng', if: 'e_kho'}]
      ]},
      rua: {name: 'Phòng Rửa Ảnh', w: 8, h: 5, look: 'do', things: [
        ['khayrua', 3, 1, {id: 'rua', d: {act: 'Rửa phim', need: 'phim', no: 'Ba khay thuốc rửa ảnh, còn mới. Mà mình không có phim.', run: RUA}, n: {act: 'Xem khay thuốc', pop: 'Thuốc khô hết thành vảy trắng.'}}], ['dayanh', 4, 0, {act: 'Xem ảnh phơi', d: {pop: 'Toàn ảnh chụp một bàn chân trẻ con, thò ra dưới tấm rèm.'}, n: {pop: 'Ảnh cong lại hết, không còn thấy hình gì.'}}], ['bangtruc', 1.2, 0, {act: 'Đọc giấy dán tường', d: {doc: 'thuoc'}, n: {pop: 'Giấy rã ra rồi.'}}], ['kebep', 7, 0, {pop: 'Chai lọ xếp theo màu. Chai nào cũng dán hình đầu lâu.', n: {pop: 'Chai nào cũng khô queo.'}}], ['thungrac', 0, 4, {pop: 'Trong này toàn ảnh hư. Sao tấm nào cũng mờ hết vậy? Hình như tay người chụp bị run.', n: {pop: 'Thùng rác trống không.'}}]
      ]},
      // ---- Room 6, and the way out of it
      p6: {name: 'Phòng Số 6', w: 11, h: 6, look: 'phong', things: [
        ['giuong', 0, 0, {act: 'Xem giường', pop: 'Giường này hình như chưa ai nằm. Dưới gối có đồng hồ báo thức, hẹn 7:00.'}], ['tranhtuong', 4.4, 0, {id: 'tranh6', act: 'Xem tranh trên tường', doc: 'tranhna', again: 'Bảy hàng tranh, hàng dưới cùng vẽ đẹp nhất.'}], ['banviec', 7, 0, {id: 'nk6', act: 'Đọc nhật ký', run: function* (t, h) { yield* h.read('nk1'); yield* h.read('nk2'); }}], ['hopsap', 9.6, 1.4, {id: 'sap6', act: 'Xem hộp sáp', doc: 'mapsap', run: function* (t, h, by) { if (!h.got('mausap')) h.give('mausap', by); }}],
        ['tuao', 10, 3, {id: 'tu6', act: 'Xem tủ', run: TU6}], ['bantiep', 4, 3, {id: 'ban6', act: 'Xem bàn', pop: 'Có hai phần cơm, một lớn một nhỏ. Phần nhỏ chưa ai đụng tới.'}], ['aokhoac', 2.2, 0, {act: 'Xem áo', pop: 'Đây là áo cơ trưởng, ủi thẳng thớm. Hình như trong túi áo từng gấp một bức tranh.'}], ['vali', 1, 5, {act: 'Xem đồ dưới sàn', pop: 'Bản vẽ máy bay trải kín sàn. Có lẽ ông ta đang tính sửa lại chiếc 07.'}]
      ]},
      duong: {name: 'Đường Hầm', w: 18, h: 4, look: 'dat', things: [
        ['bacdong', 3, 0, {id: 'bac84', act: 'Xem đống túi', say: [['toi', 'Đây là bạc của Phủ Bá Hộ. Chất cả đống mà chưa túi nào được mở ra.']], again: 'Tám mươi tư túi bạc, túi nào cũng phủ bụi.'}], ['denbao', 7, 0, {pop: 'Có đèn bão, chai dầu với mấy cây sáp vàng để dành.'}], ['kien1', 10, 0, {pop: 'Có ốc vít, tấm tôn với một cái la bàn. Hình như là đồ sửa máy bay.'}], ['giaydat', 13, 1.4, {act: 'Nhặt tờ giấy', pop: 'Tờ giấy ghi: “Còn cánh trái với bánh trước. Mười ba ngày nữa bay thử”. Ai định bay đi đâu vậy?'}],
        ['dongho', 16.4, 0, {id: 'gio6', act: 'Bấm đồng hồ số 1', run: RADAO}]
      ]}
    },
    doors: [
      ['cua4', 'p4', 11.4, 'hl', 7, 'n', cua('cua4', {day: '-', secs: 2.4, need: 'i_kim', act: 'Mở cửa', *run(t, h, by) { if (!h.got('kim')) { t.d.e.emit('khoacua', by, -1); t.pop(by, 'Cửa bị khoá từ bên ngoài. Hôm nay mình cũng không còn thanh sắt để cạy.'); return; } h.set('c_cua4'); t.d.e.emit('bamlo', by, -1); yield* t.say('toi', 'Cái kìm này bấm thủng cả gỗ. Mình bấm một vòng quanh ổ khoá là nó rớt ra rồi.'); }})],
      ['c5', 'hl', 2.5, 'p5', 4.5, 'n', cua('cua5', {day: '-', now: '', key: 'k5', nd: 'Phòng số 5 bị khoá rồi.'})], ['c3', 'hl', 7.5, 'p3', 5, 'n', cua('cua3', {day: '-', now: '', key: 'k3', nd: 'Phòng số 3 bị khoá rồi. Bên trong có tiếng ngáy.'})],
      ['c2', 'hl', 12.5, 'p2', 5, 'n', cua('cua2', {day: '-', now: 'x', key: 'k2', nd: 'Phòng số 2 bị khoá rồi. Mình chưa có chìa.', nn: 'Trần phòng này sập rồi, cửa kẹt cứng.'})], ['c1', 'hl', 17.5, 'p1', 5, 'n', cua('cua1', {day: '-', now: 'x', key: 'k1', nd: 'Phòng số 1 bị khoá rồi. Mình chưa có chìa.', nn: 'Rễ cây bít kín cửa phòng số 1.'})],
      ['cp6', 'hl', 21.2, 'p6', 5.5, 'n', cua('cua6', {day: 'mo6', now: 'x', hidden: 1, secret: 1})],
      ['loira', 'hl', 24.6, 'sanh', 7, 'n', cua('', {day: 'x', now: '-', hidden: 1, secret: 1})],
      ['cnv', 'hl', 28.2, 'nv', 4.5, 'n', cua('cuanv', {key: 'the2', day: '-', now: '', ok: 'Nhét thẻ vào khe, chốt cửa nhấc lên.', nd: 'Đây là cửa cho nhân viên. Bên cạnh có cái khe mỏng, vừa một tấm thẻ.'})],
      ['nvh', 'nv', 2.5, 'hln', 2, 'e', {}],
      ['cg', 'hln', 8.2, 'giat', 5, 'n', cua('cuago')], ['cb', 'hln', 3, 'bep', 5.5, 'n', cua('cuago', {day: 'chotbep', now: '', nd: 'Cửa bếp bị cài chốt bên trong.'})], ['cham', 'hln', 13, 'ham', 6, 'n', cua('cuasat', {day: '-', now: 'hamrach', nd: 'Cửa xuống hầm bị khoá bên trong. Dưới đó có tiếng máy chạy.', *run(t, h, by) { if (!h.now) { t.d.e.emit('khoacua', by, -1); t.pop(by, 'Cửa xuống hầm bị khoá bên trong. Dưới đó có tiếng máy chạy.'); return; } if (!h.got('sat')) { t.pop(by, 'Cửa sắt rỉ dính vào khung. Phải có gì để bẩy.'); return; } t.d.e.emit('caycua', by, -1); h.set('hamrach'); t.pop(by, 'Bẩy được rồi! Dưới hầm tối om.'); }})],
      ['cl', 'bep', 6.5, 'lanh', 3.5, 'n', cua('cuasat')], ['ca', 'an', 3, 'bep', 3, 'e', {}], ['cas', 'sanh', 4, 'an', 3, 'e', {day: 'xich', now: 'x', nd: h => h.room() === 'sanh' ? 'Cửa qua phòng ăn bị xích ở phía bên này. Mình tháo ra được.' : 'Cửa này ra sảnh, mà bên kia bị xích lại rồi.', nn: 'Xà nhà sập, chắn ngang cửa này.', *run(t, h, by) { t.d.e.emit('khoacua', by, -1); if (h.now) t.pop(by, 'Xà nhà sập, chắn ngang cửa này.'); else if (h.room(by) !== 'sanh') t.pop(by, 'Cửa này ra sảnh, mà bên kia bị xích lại rồi.'); else { h.set('xich'); t.pop(by, 'Tháo xích rồi. Giờ đi thẳng qua phòng ăn được.'); } }}],
      ['cv', 'sanh', 2, 'vp', 4.5, 'n', cua('cuago', {day: 'caycv', now: 'x', nn: 'Cửa văn phòng bị tủ đổ chặn bên trong.', *run(t, h, by) { if (h.now) { t.pop(by, 'Tủ đổ chặn bên trong, đẩy không ra.'); return; } if (!h.got('sat')) { t.d.e.emit('khoacua', by, -1); t.pop(by, 'Cửa văn phòng bị khoá rồi.'); return; } t.d.e.emit('caycua', by, -1); h.set('caycv'); t.pop(by, 'Cạy được rồi. Mà tiếng động lớn quá, vào lẹ đi!'); h.noise(5); }})],
      ['cloa', 'sanh', 5, 'loa', 4, 'n', cua('cuago', {day: '-', now: '', nd: 'Phòng loa đang có người ngồi bên trong. Nghe tiếng thở phì phò, giống người đeo mặt nạ.'})], ['cdoc', 'sanh', 7.6, 'doc', 5, 'n', cua('cuago')], ['cs', 'san', 4, 'sanh', 3.5, 'e', {}], ['ck', 'san', 3.5, 'kinh', 5, 'n', cua('cuakinhnho')],
      ['cgen', 'ham', 3, 'gen', 3, 'e', {}], ['ckho', 'ham', 8.6, 'kho', 6, 'n', cua('cuacuon', {day: '-', now: 'dien', nd: 'Cửa kho hành lý khoá tới ba ổ. Hôm nay không vào được.', nn: 'Cửa cuốn chạy bằng điện. Không có điện thì không lên.'})], ['crua', 'ham', 3.4, 'rua', 4, 'n', cua('cuago')],
      ['cduong', 'p6', 9, 'duong', 1.5, 'n', cua('', {day: 'loi6', now: 'x', hidden: 1, secret: 1})]
    ],
    // Where the rooms lie, for the plan on [M] (explore-art.js): x, y, wide, high.
    plan: {p4: [2, 15.4, 9, 4], hl: [0, 12, 31, 3], p5: [0, 8, 5, 4], p3: [5, 8, 5, 4], p2: [10, 8, 5, 4], p1: [15, 8, 5, 4], p6: [20, 8, 4.4, 4], nv: [26.4, 8, 5, 4], hln: [31.4, 8, 14.6, 4], sanh: [17, 3.8, 9, 4], an: [26, 3.8, 5.4, 4], bep: [31.4, 3.8, 5, 4], giat: [36.4, 3.8, 4.6, 4], ham: [41, 3.8, 6, 4],
      lanh: [32.4, 0, 4, 3.6], vp: [16.4, 0, 4.4, 3.6], loa: [20.8, 0, 3.4, 3.6], doc: [24.2, 0, 4.2, 3.6], san: [8, 3.8, 9, 4], kinh: [9.4, 0, 5, 3.6], rua: [39.6, 0, 4, 3.6], kho: [43.6, 0, 5, 3.6], gen: [47, 3.8, 4.4, 4], duong: [13, 15.4, 18, 3]},
    // What bots do when nobody plays: one order that works (tests/khach-san.cjs tries others).
    path: ['ao', 'gau', 'cua4', 'truc', 'chia', 'tu2', 'c3', 'giuong9', 'tin:w_tin', 'c5', 've5', 'hopcuc', 'khau:vagau', 'may2', 'cau:tatdien0', 'may2:i_k2', 'gio1:lop1', 'tugiu:cosung', 'kegia', 'da', 'k1', 'thang:c_cham', 'c2', 'bay:w_bay', 'c1', 'phat:w_phat', 'quy:w_quy', 'gach', 'mayin', 'thu:w_nhabao', 'bao1', 'bao2', 'bao7', 'soky', 'cv:caycv', 'banvp', 'ket:i_k6', 'mo', 'xeng', 'xang', 'mo:daomo', 'dodau:g_dau', 'van:g_nuoc', 'may:dien', 'loahop:u_loahop2',
      '@kho', 'vphat', 'vngoai', 'vso1', 'vthu', 'giuong10:w_bangoai', 'tu1', 'rua:i_anhrua', 'giay6:mo6', 'tranh6', 'nk6', 'sap6', 'tu6:loi6', 'bac84', 'gio6:het'],
    // Out there, seven years later, something crawls. Nobody goes through a door of the staff room with empty hands.
    hold(D, room) { return this.now && room === 'nv' && !this.has('cosung') ? 'Thứ đó vẫn còn lết ngoài kia. Phải có gì trong tay mới dám ra.' : ''; },
    // What to do, and what for. Never where.
    goal(h) {
      if (!h.has('c_cua4')) return ['Ra khỏi phòng số 4', 'Người Soát Vé ngủ ở đây, vậy mà ngoài hành lang vẫn có người cầm đèn'];
      if (!h.has('r_nv')) return ['Tìm hiểu ai đang cầm đèn', 'Người đó giữ cả khách sạn này trong ngày 7 tháng 7'];
      if (!h.has('lop1')) return ['Tìm hiểu nhân viên số 1', 'Bảng trực ghi số 1 đi tuần, mà không ghi tên'];
      if (h.now && !h.has('cosung')) return ['Tìm thứ gì đó để chống đỡ', 'Ngoài hành lang có thứ gì đang lết trên sàn'];
      if (h.has('kin')) return ['Tìm đường thoát khỏi phòng số 6', 'Hoa sữa đang tràn vào, mặt nạ không chịu được lâu'];
      if (h.has('loi6')) return ['Đi hết đường hầm', 'Ông Lâm ra vào chỗ này bằng đường riêng'];
      if (h.has('mo6')) return ['Xem hết phòng số 6', 'Đây là chỗ nhân viên số 1 ở suốt bảy năm'];
      if (h.got('anhrua')) return h.got('k6') ? h.got('matna') ? ['Vào phòng số 6', 'Trong đó có câu trả lời vì sao ngày này không hết'] : ['Kiếm thứ che mũi', 'Phòng số 6 là chỗ của người cầm đèn, chắc chắn có hoa sữa'] : ['Tìm chìa khoá phòng số 6', 'Biết phòng nằm ở đâu rồi, mà chưa mở được'];
      return h.has('e_mo') ? ['Tìm ra mặt nhân viên số 1', 'Ông ta biết chuyện gì đã xảy ra với hai mươi người khách'] : ['Tìm ra nhân viên số 1 là ai', 'Ông ta cầm đèn, ông ta giữ chìa khoá phòng số 6'];
    },
    // What happens by itself the first time.
    scenes: [
      {id: 'hl', in: 'hl', lay: 0, *run(t, h) {
        yield* t.say('ban', 'Hành lang sáng trưng. Hôm qua chỗ này tối thui mà.');
        yield* t.say('toi', 'Nói nhỏ thôi. Người cầm đèn vẫn còn quanh đây.', 'Nghe tiếng ủng thì kiếm chỗ núp liền. Tủ, gầm bàn, sau xe đẩy, chỗ nào cũng được.'); }},
      {id: 'nv', in: 'nv', lay: 0, *run(t) {
        yield* t.say('ban', 'Đây là phòng nhân viên. Hộp cơm kia còn nóng, vậy là có người mới ở đây.'); }},
      {id: 'n1', lay: 1, *run(t, h) {
        yield* t.say('ban', 'Đèn tắt hết rồi! Sao trên tường toàn là rêu vậy?');
        yield* t.say('toi', 'Vẫn là căn phòng lúc nãy, vẫn cái đồng hồ này. Mà sao giống như bị bỏ hoang lâu lắm rồi vậy?'); t.d.e.emit('goi', t.me, -1);
        yield* t.say('bodam', 'A lô? Có ai nghe không? Cả đêm nay tôi gọi mà không thấy trả lời.');
        yield* t.say('toi', 'Sáo hả? Bạn còn nhớ mình không?');
        yield* t.say('bodam', 'Nhớ chứ. Tôi không có vé nên có quên gì đâu.', 'Đêm qua tôi đếm đủ sáu chuyến thuyền ra khơi. Vậy mà sáng ra sương dày lại, thuyền không về, bến không còn ai.');
        yield* t.say('toi', 'Mọi người bị đưa về lại đầu ngày rồi. Mình đang ở trong khách sạn, mà nó mục nát hết.');
        yield* t.say('bodam', 'Thì nó mục thật mà. Khách sạn đó đóng cửa bảy năm nay rồi.');
        yield* t.say('ban', 'Vậy chỗ sáng đèn hồi nãy mình vừa đi là gì?');
        yield* t.say('toi', 'Là ngày 7 tháng 7 của bảy năm trước. Bấm VÀO CA là vào ngày đó, bấm TAN CA là ra ngoài này.'); t.find('hoang');
        yield* t.say('bodam', 'Chỉ có thẻ nhân viên mới bấm được. Khách cầm vé nên kẹt ở trong.', 'Vậy người cầm đèn cũng phải có thẻ. Ông ta ra vào lúc nào cũng được.');
        yield* t.say('ban', 'Ông ta ra được mà không chịu đi. Vậy ông ta ở lại đây làm gì?');
        if (!h.has('cosung')) { yield* t.wait(0.6); t.d.e.emit('khanrot', h.pt('nv', 4.5, 4.6), -1); t.emote('giat', undefined, 1.2); yield* t.wait(0.7); yield* t.say('ke', 'Ngoài hành lang có thứ gì đang lết trên sàn, nghe ướt nhẹp.'); yield* t.say('ban', 'Tay không mà ra đó thì không ổn. Coi trong phòng này có gì dùng được không.'); } }},
      {id: 'hl1', in: 'hl', lay: 1, *run(t, h) {
        yield* t.say('ban', 'Mấy cái khăn trên sàn vừa nhúc nhích!'); yield* t.say('bodam', 'Đồ trong đó ngâm sương bảy năm rồi. Thứ gì cũng sống dậy được, cẩn thận!');
        return yield* h.fight('hl', ['khanuot', 'khanuot', 'khanuot', 'khanuot'], {text: 'Đánh bật đám khăn ướt', why: 'Chúng quấn chặt cửa, chưa đi đâu được'}); }},
      {id: 'p5', in: 'p5', lay: 0, *run(t) { yield* t.say('toi', 'Phòng này trống trơn. Mà nhìn dưới chân tường kìa, ai vẽ gì kín hết.'); }},
      {id: 'p3', in: 'p3', lay: 0, *run(t) { yield* t.say('ban', 'Có bốn cái giường, ghi số từ 9 tới 12. Đây là khách của chuyến 07 mà.', 'Mình lay ai cũng không dậy. Hôm qua mà uống trà thì chắc giờ mình cũng vậy.'); }},
      {id: 'giat1', in: 'giat', lay: 1, *run(t, h) { yield* t.say('ban', 'Khăn trên dây tự tuột xuống kìa. Nhiều quá!'); return yield* h.fight('giat', ['khanuot', 'khanuot', 'khanuot', 'khanuot', 'khanuot', 'khanuot'], {text: 'Dọn đám khăn trong phòng giặt', why: 'Chúng rớt xuống chắn hết lối ra'}); }},
      {id: 'giat0', in: 'giat', lay: 0, *run(t) { yield* t.say('toi', 'Máy giặt đang chạy. Bên trong có tiếng leng keng, nghe giống chìa khoá.'); }},
      {id: 'bep1', in: 'bep', lay: 1, *run(t, h) { yield* t.say('toi', 'Chốt cửa mục rồi nên vào được. Lúc còn khách thì cửa này cài bên trong.'); yield* t.say('ban', 'Cái vali kia để trong bếp làm gì? Khoan, nó vừa há miệng ra!'); return yield* h.fight('bep', ['validoi', 'validoi', 'khanuot', 'khanuot'], {text: 'Đánh mấy cái vali đói', why: 'Bảy năm không ai cho ăn, chúng tưởng mình là đồ ăn'}); }},
      {id: 'bep0', in: 'bep', lay: 0, *run(t, h) { h.set('chotbep'); yield* t.say('ban', 'Vào ca ngay trong bếp luôn! Khỏi cần mở cửa.'); yield* t.say('toi', 'Đồ nằm bên nào cũng được, miễn hai bên đều có đồng hồ là qua lại được.', 'Để mình rút chốt cửa, lần sau đi cho lẹ.'); }},
      {id: 'cuoi', in: 'an', lay: 0, *run(t, h) { yield* t.wait(0.6); t.d.e.emit('cuoinho', t.me, -1); yield* t.wait(1); yield* t.say('ke', 'Có tiếng con nít cười, nghe như ở trong tường.'); yield* t.say('toi', 'Chắc là Bé Na. Con bé trốn ở chỗ người lớn không chui vào được.'); h.ask('na'); }},
      {id: 'sanh1', in: 'sanh', lay: 1, *run(t, h) { yield* t.say('ban', 'Sảnh to quá. Rễ cây mọc xuyên cả trần nhà.'); yield* t.say('toi', 'Có tiếng bánh xe kéo lê trên sàn. Không phải của mình.'); return yield* h.fight('sanh', ['validoi', 'validoi', 'validoi', 'khanuot', 'khanuot', 'khanuot'], {text: 'Dọn sạch cái sảnh', why: 'Vali khách bỏ lại chặn hết các cửa'}); }},
      {id: 'sanh0', in: 'sanh', lay: 0, *run(t) { yield* t.say('ban', 'Ngày 7 tháng 7, mà ở tận ngoài sảnh. Lần trước mình đâu ra tới đây được.'); yield* t.say('toi', 'Ở đây có văn phòng với phòng loa. Phòng loa đang có người, mình đi nhẹ chân thôi.'); }},
      {id: 'mo', in: 'san', lay: 1, *run(t, h) {
        const q = h.H.ids.mo; t.v.look = {x: q.x, y: q.y - 20}; yield* t.wait(1); yield* t.say('ban', 'Dưới gốc cây có cái mộ nhỏ. Có cắm chong chóng giấy.'); yield* t.say('toi', '“Na. Ngày 7 tháng 7.”'); t.v.look = null; h.ask('mo'); yield* t.wait(0.5);
        yield* t.say('ban', 'Bé Na… chết rồi hả? Vậy con bé trong khách sạn là ai?'); yield* t.say('bodam', 'Ai đắp cái mộ đó vậy? Tôi ở đây bảy năm mà chưa từng nghe nói.'); yield* t.say('ban', 'Hay là hai mươi người đó cũng chết hết rồi? Mình đưa ai lên thuyền hôm qua vậy?'); h.ask('chethet');
        if (t.knows('ghe12')) { yield* t.say('toi', 'Trong cuốn vở của ghế 12, anh Tín có ghi là không ai chết.'); yield* t.say('ban', 'Anh ấy viết ở trong ngày đó. Trong ngày đó thì ai cũng còn sống mà.'); }
        yield* t.say('toi', 'Mình đừng đoán vội. Phải tìm được gì chắc chắn rồi hãy tin.'); }},
      {id: 'kinh1', in: 'kinh', lay: 1, *run(t, h) { yield* t.say('toi', 'Kính vỡ hết mà hoa sữa vẫn mọc đầy.'); return yield* h.fight('kinh', ['khanuot', 'khanuot', 'khanuot', 'validoi', 'validoi'], {text: 'Dọn nhà kính', why: 'Có thứ đang bò dưới luống cây'}); }},
      {id: 'ham1', in: 'ham', lay: 1, *run(t, h) { yield* t.say('ban', 'Tối quá. Dưới này nhiều vali hơn trên kia nữa.'); return yield* h.fight('ham', ['validoi', 'validoi', 'validoi', 'validoi', 'khanuot', 'khanuot'], {text: 'Dọn tầng hầm', why: 'Chúng ngồi chặn trước mấy cánh cửa'}); }},
      {id: 'ham0', in: 'ham', lay: 0, *run(t) { yield* t.say('bena', 'Con mở rồi đó! Thôi con đi trốn tiếp đây, đừng nói ba biết con ở đâu.'); yield* t.say('ban', 'Chạy mất rồi. Con bé thuộc khách sạn này hơn cả nhân viên.'); }},
      {id: 'dien', if: 'dien', lay: 1, *run(t) { yield* t.say('bodam', 'Bên khách sạn có đèn kìa! Từ đài nhìn qua thấy sáng một góc.', 'Có điện thì cửa cuốn với phòng loa chạy được đó.'); }},
      {id: 'kho', in: 'kho', lay: 1, *run(t, h) {
        yield* t.say('ban', 'Vali của khách chất thành núi luôn.'); yield* t.say('toi', 'Khoan đã, hình như đống vali này vừa mở mắt nhìn mình!'); t.d.e.emit('goi', t.me, -1);
        if (!(yield* h.fight('kho', ['validoi', 'validoi'], {text: 'Hạ Chồng Vali', why: 'Đồ của khách nằm hết trong bụng nó', chief: ['chongvali', null, 1]}))) return false;
        yield* t.say('ban', 'Vali rớt ra khắp phòng rồi. Giờ mình tìm được đồ của từng người khách.'); }},
      {id: 'biet', if: 'i_k6 i_anhrua', *run(t) { yield* t.say('toi', 'Có chìa rồi, cũng biết phòng số 6 nằm ở đâu rồi.', 'Mà đó là phòng của người cầm đèn, chắc chắn có hoa sữa. Mình phải có gì che mũi mới vào được.'); }},
      {id: 'p6', in: 'p6', lay: 0, *run(t) { yield* t.say('ban', 'Phòng này đâu có giống phòng của kẻ xấu. Nhìn như phòng của một người đang chờ con mình về.'); yield* t.say('toi', 'Xem cho kỹ rồi ra liền. Đừng để ông ta về tới.'); }},
      {id: 'kin', in: 'p6', lay: 0, if: 'u_tranh6 u_nk6 u_sap6', run: KIN},
      {id: 'duong', in: 'duong', lay: 0, *run(t) { yield* t.say('ban', 'Thở được rồi. Hình như đường này đào bằng tay, chắc phải mất mấy năm.'); yield* t.say('toi', 'Ông ta đi đường này mỗi đêm, nên mình chưa bao giờ thấy ông ta đi ngang sảnh.'); }}
    ]
  });

  // ==== The scenes that are longer than a line ===========================================================
  function* TIN(t, h, by) {
    if (h.has('w_tin')) { yield* t.say('tin', pick(['Đừng nói lớn. Tôi còn phải ngủ tiếp.', 'Muốn gọi ai dậy thì phải kiếm mùi quen ở nhà người đó. Bạn nhớ chưa?'])); return; }
    h.set('w_tin'); yield* t.say('ban', 'Người này không ngáy. Mí mắt còn giật giật kìa.'); yield* t.say('tin', 'Cúi xuống! Ông cầm đèn mới đi ngang.', 'Tôi giả bộ ngủ thôi. Mũi tôi nghẹt từ nhỏ, hoa sữa không ăn thua gì với tôi.');
    yield* t.say('toi', 'Vậy sáng nào anh cũng tỉnh? Anh nhớ được mấy ngày rồi?'); yield* t.say('tin', 'Không nhớ. Tôi có vé, sáng ra là quên sạch. Nhưng tôi viết giấy để dành cho tôi.'); yield* h.read('nktin'); t.find('mui');
    yield* t.say('ban', 'Anh có biết người cầm đèn là ai không?'); yield* t.say('tin', 'Không. Mặt ông ta che kín, đi tới đâu có mùi sáp màu tới đó.', 'Lạ một chỗ: giường số 9 trống trơn, mà đêm nào ông ta cũng đứng đó, kéo cái chăn lên.');
    yield* t.say('toi', 'Tờ phiếu trong phòng số 4 có dòng chữ “Hãy cẩn thận với hắn”. Anh viết phải không?'); yield* t.say('tin', 'Phải. Tôi viết bằng nước chanh. Giấy nguội thì không thấy gì, để gần khăn ấm thì chữ mới hiện lên.', 'Đêm nào tôi cũng nhét vào từng phòng, mà khách nào cũng uống trà ngủ hết. Bạn là người đầu tiên đọc được đó.'); yield* t.say('toi', 'Vậy “hắn” là người cầm đèn. Mấy bữa nay mình cứ tưởng là Người Soát Vé.'); h.answer('dan');
    yield* t.say('toi', 'Hai mươi người trên chuyến này là ai vậy?'); yield* t.say('tin', 'Tôi làm bảo hiểm. Hợp đồng của chuyến 07 đi qua tay tôi, rồi tuần sau tôi trúng thưởng.', 'Ghế 14 là chú Bảy thợ máy. Ghế 17 cô Thu viết báo. Ghế 19 ông Quý bán thuốc, ghế 20 cậu Phát chụp hình.', 'Kêu được ai dậy thì hỏi người đó. Tôi nghĩ mỗi người biết một mẩu.'); h.ask('trung');
  }
  function* WAKE_BAY(t, h, by) {
    yield* t.say('bay', 'Ai để máy khâu chạy khô dầu vậy… Ủa. Đây là đâu?', 'Tôi là Bảy, thợ máy. Hãng bay kêu tôi ký giấy nói máy bay còn tốt. Tôi không ký.'); yield* t.say('ban', 'Rồi tuần sau chú trúng thưởng, phải không?'); yield* t.say('bay', 'Sao biết hay vậy? Mà cũng lạ, tôi có mua vé số bao giờ đâu.');
    yield* t.say('toi', 'Tụi mình cần mở điện ở dưới hầm. Chú chỉ giùm được không?'); yield* t.say('bay', 'Máy phát đời cũ, phải quay tay mới nổ. Cái tay quay tôi luôn đem theo trong người, đây.', 'Để tôi ghi ra giấy cho. Làm ngược thứ tự là nó khạc khói vào mặt.'); yield* h.read('baibay'); h.give('tay', by, true);
    yield* t.say('toi', 'Chú có biết ai lái chuyến 07 không?'); yield* t.say('bay', 'Cơ trưởng Lâm. Người đàng hoàng lắm, mà đêm trước khi bay ông ấy lạ lắm.', 'Nửa đêm ông ấy tới xin tôi thêm dù. Xin cho đủ hai mươi cái.');
  }
  function* WAKE_THU(t, h) {
    yield* t.say('nhabao', 'Mực in… Báo ra rồi hả? Khoan, ai cho mấy bạn vào phòng tôi?'); yield* t.say('toi', 'Chuyện dài lắm. Cô đang viết bài gì trước khi tới đây vậy?');
    yield* t.say('nhabao', 'Hãng Mây Lành nợ tiền Phủ Bá Hộ, nợ rất nhiều. Tôi vừa hỏi tới đó thì có thư báo trúng thưởng.', 'Lên xe tôi đi hỏi chuyện từng người. Hỏi được năm người, người nào cũng từng biết một chuyện của hãng bay.'); yield* t.say('ban', 'Vậy đâu phải trúng thưởng. Người ta gom hết người biết chuyện lên một chuyến.'); h.answer('trung');
    yield* t.say('nhabao', 'Chỉ có hai bà cháu ghế 9 với ghế 10 là không biết gì hết. Họ mua lại vé của vợ chồng ông Tám.', 'Bà cụ nói đi để cho ba đứa nhỏ bất ngờ. Tôi chưa kịp hỏi ba nó là ai.'); h.ask('bana');
  }
  function* WAKE_QUY(t, h) {
    yield* t.say('quy', 'Gừng nướng… Bà ơi, ấm thuốc cạn rồi kìa. …Ủa, không phải ở nhà.', 'Tôi là Quý, bán thuốc bắc. Trong trà có hoa sữa phải không? Uống là tôi biết liền, mà biết thì đã trễ.');
    yield* t.say('toi', 'Ông có bán hoa sữa cho ai bao giờ chưa?'); yield* t.say('quy', 'Có. Một ông cao lắm, mua một lúc hai chục chai, trả bằng bạc.', 'Tôi hỏi mua chi nhiều vậy. Ông ấy nói: để người ta ngủ một giấc, khỏi phải sợ.'); yield* t.say('ban', 'Nếu cả phòng đầy mùi hoa sữa thì phải làm sao?');
    yield* t.say('quy', 'Khăn bịt mũi không ăn thua đâu. Phải là mặt nạ có bình hơi, như người ta lái máy bay vậy.');
  }
  function* WAKE_PHAT(t, h) {
    yield* t.say('phat', 'Giấm! Đổ hết khay dừng của tôi rồi! …À, không phải.', 'Tôi là Phát, chụp hình dạo. Có bữa tôi lỡ chụp dính người ta khiêng một cái thùng lên máy bay.'); yield* t.say('toi', 'Đêm trước khi bay, cậu có thấy gì lạ không?');
    yield* t.say('phat', 'Có. Tôi ngủ không được nên ra hành lang. Có ông kia bưng khay khăn, bước ra từ một phòng không có số.', 'Tôi chụp được một tấm, rồi giấu cuộn phim vào vali.'); yield* t.say('ban', 'Vali của khách giờ cất ở đâu?'); yield* t.say('phat', 'Dưới kho hầm. Vali của tôi cột khăn đỏ, nhìn là biết.', 'Rửa thì nhớ ba khay: hiện, rồi dừng, rồi hãm. Khay dừng có mùi giấm đó.'); h.set('biethien');
  }
  function* WAKE_NGOAI(t, h) {
    yield* t.say('bangoai', 'Dầu của tui đây mà. …Con Na đâu? Nó mới nằm đây với tui.'); yield* t.say('toi', 'Bé Na khoẻ, bà ơi. Con bé đang trốn trong khách sạn thôi.'); yield* t.say('bangoai', 'Nó nói trốn để hù ba nó đó. Ba nó lái máy bay, năm nào cũng đi, sinh nhật con cũng không về kịp.', 'Tui mua lại hai cái vé này, tính lên máy bay cho nó bất ngờ. Nó có biết tui với con nhỏ đi chuyến này đâu.');
    yield* t.say('ban', 'Ba của Bé Na lái chính chuyến này sao?'); yield* t.say('bangoai', 'Ừ, thằng Lâm, con rể tui. Nó hiền lắm, có điều hay hứa.', 'Má con Na mất hồi con nhỏ mới lên ba. Thằng Lâm vay bạc Phủ Bá Hộ mua thuốc, tới giờ vẫn còn nợ.', 'Nó nói bay xong chuyến này là hết nợ, được ở nhà luôn với con.'); h.answer('na'); h.answer('bana');
  }
  // What the guests of room 4 brought with them, taken away while they slept: kept where only somebody with a card can come.
  function* TUGIU(t, h, by) {
    const d = t.d; d.e.emit('mocua', by, -1); h.set('motugiu'); yield* t.wait(0.7); yield* t.say('toi', 'Trong tủ là vũ khí của tụi mình. Món nào cũng dán số phòng, phòng số 4.'); t.emote('giat', undefined, 1.2); yield* t.wait(0.6);
    yield* t.say('ban', 'Đồ của khách mà cất ở ngoài này thì khách nào ra lấy lại được? Khách đâu có thẻ.'); yield* t.say('toi', 'Vậy là người có thẻ đem ra đây cất. Cả căn phòng rỉ hết, chỉ có cái tủ này còn mới.');
    d.e.emit('nhatdo', by, -1, 'sung'); h.set('cosung', 'u_tugiu'); for (const p of d.heroes) if (p.mag) p.ammo = p.mag; yield* t.wait(0.5); yield* t.say('ban', 'Có đồ trong tay rồi. Ra coi thứ gì đang lết ngoài kia đi.');
  }
  function* CAUDAO(t, h, by) {
    if (h.has('i_k2')) { t.pop(by, 'Gạt nữa là cả khách sạn tối thui, người ta tới liền.'); return; }
    t.d.e.emit('tatden', by, -1); h.set('tatdien', 'tatdien0'); t.d.s.dg.hunt.dark = 0.7; yield* t.say('ban', 'Tắt điện rồi. Trong phòng giặt có tiếng “cạch”.'); yield* t.say('loaphong', 'Mất điện một chút. Quý khách cứ nằm yên, tôi đi xem.'); yield* t.say('toi', 'Ông ta sắp xuống đây đó. Lẹ lên!'); h.noise(9);
  }
  function* MAYGIAT(t, h, by) {
    if (h.got('k2') || h.has('c_c2')) { t.pop(by, 'Máy giặt trống rồi.'); return; }
    if (!h.has('tatdien')) { yield* t.say('toi', 'Đang chạy thì cửa máy khoá cứng. Đồng hồ trên máy ghi còn 18 phút 06 giây.', 'Ngồi chờ thì không bao giờ xong. Phải làm cho nó mất điện.'); return; }
    h.set('u_may2x'); h.give('k2', by, true); yield* t.say('ban', 'Mất điện nên cửa máy tự mở ra. Trong túi áo choàng có chìa phòng số 2!'); h.clear('tatdien');
  }
  function* KHAU(t, h, by) {
    if (!h.has('u_dauma')) { h.set('u_dauma'); h.give('dauma', by, true); yield* t.say('toi', 'Bên cạnh có lọ dầu máy khâu. Mùi này thợ máy ngửi là nhớ nhà liền.'); }
    if (h.got('gau') && h.got('cuc')) { h.lose('gau'); h.lose('cuc'); h.give('gauhai', by, true); h.set('vagau'); t.d.e.emit('maykhau', by, -1); yield* t.say('ban', 'Khâu cái cúc áo vào làm mắt. Con gấu có đủ hai mắt rồi.'); return; }
    if (h.got('gau')) t.pop(by, 'Con gấu cần thêm một con mắt nữa mới khâu được.'); else if (h.has('u_dauma') && !h.got('gauhai')) t.pop(by, 'Máy khâu còn chạy tốt.');
  }
  function* THANG(t, h, by, first) {
    if (h.has('c_cham')) { t.pop(by, 'Bé Na chui xuống hầm rồi.'); return; }
    if (!h.got('gauhai')) { yield* t.say('toi', 'Thang đưa đồ ăn xuống hầm, chỉ vừa cho con nít.'); t.d.e.emit('cuoinho', by, -1); yield* t.say('bena', h.got('gau') ? 'Con thấy Gấu rồi! Mà Gấu mới có một mắt, con chưa ra đâu.' : 'Không có con ở đây đâu.'); h.ask('na'); return; }
    const p = h.pt('bep', 9.8, 0.9), na = t.folk('bena', p.x, p.y, {name: 'Bé Na', fade: 0}); na.a = Math.PI / 2; yield* t.say('bena', 'Gấu có đủ hai mắt rồi! Ai vá cho con vậy?'); yield* t.say('toi', 'Cả đội vá đó. Con trốn trong này làm gì? Con sợ ai hả?');
    yield* t.say('bena', 'Con đâu có sợ. Con trốn để hù ba. Ba vào là con nhảy ra liền.', 'Mà con đợi hoài, ba chưa tới.'); h.answer('na'); h.ask('bana'); yield* t.say('ban', 'Ba con trông như thế nào?'); yield* t.say('bena', 'Ba cao bằng cái cửa. Giọng ba nghe giống cái loa.', 'Ba hay đi lắm. Sinh nhật con ba cũng đi. Ba hứa năm sau ba ở nhà.');
    yield* t.say('toi', 'Sinh nhật con là bữa nào?'); yield* t.say('bena', 'Hai mươi mốt tháng tư! Ba cho con hộp sáp mười hai màu. Mà ai lấy mất cây màu vàng của con rồi.'); h.set('snna'); yield* t.say('ban', 'Cửa xuống hầm khoá bên trong. Con chui xuống mở giùm được không?'); yield* t.say('bena', 'Dễ mà! Con đi cái này hoài.');
    h.lose('gauhai'); na.to = {x: p.x, y: p.y - 24}; yield* t.wait(0.5); t.gone(na, true); t.d.e.emit('thangchay', by, -1); yield* t.wait(1.4); t.d.e.emit('mokhoa', by, -1); h.set('c_cham', 'u_thang'); yield* t.say('ban', 'Nghe tiếng mở khoá rồi. Cửa hầm mở được rồi đó!');
  }
  function* KET(t, h, by) {
    if (h.got('k6')) { t.pop(by, 'Két trống rồi.'); return; }
    const n = yield* t.dial('toi', h.has('d_ngay') ? 'Két khoá bằng bốn con số. “Cái ngày mình không được quên” là ngày nào?' : 'Két khoá bằng bốn con số.', 4, 2104); if (n < 0) return;
    if (n !== 2104) { t.d.e.emit('khoacua', by, -1); const k = t.bag.ket = (t.bag.ket || 0) + 1; yield* t.say('toi', n === 707 ? 'Không mở. Ngày 7 tháng 7 thì ông ta gặp mỗi sáng, đâu có sợ quên.' : n === 1806 ? 'Không phải. Đây là ngày, đâu phải giờ.' : n === 421 ? 'Gần giống rồi, mà két không nhúc nhích. Hình như ngày đứng trước tháng.' : pick(['Két không nhúc nhích.', 'Không đúng. Ông ta từng quên ngày gì nhỉ?'])); if (k % 3 === 0) { t.pop(by, 'Vặn núm kêu lớn quá.'); h.noise(6); } return; }
    h.set('u_ket'); t.d.e.emit('moket', by, -1); yield* t.say('toi', h.has('snna') ? 'Là hai mươi mốt tháng tư, sinh nhật Bé Na. Mở được rồi!' : 'Là hai mươi mốt tháng tư. Mở được rồi! Mà ngày này là ngày gì vậy?'); h.give('k6', by, true); yield* t.say('ban', 'Có chìa khoá phòng số 6! Với cả một xấp giấy.'); yield* h.read('danhsach'); yield* h.read('sobac'); yield* h.read('giayno'); yield* h.read('anhbon');
    yield* t.say('toi', h.has('snna') ? 'Két này của nhân viên số 1, mà khoá bằng sinh nhật Bé Na. Trong két còn có hình của con bé nữa.' : 'Két này của nhân viên số 1. Sao trong két lại có hình của Bé Na?'); yield* t.say('ban', 'Vậy ông ta với Bé Na là gì của nhau?'); h.ask('bana');
  }
  function* MO(t, h, by) {
    if (h.has('a_mo')) { t.pop(by, 'Mình đã lấp lại rồi. Chong chóng vẫn quay.'); return; }
    if (!h.got('xeng')) { yield* t.say('toi', 'Có người vẫn ra đây dọn cỏ, chong chóng cũng mới thay. Người đó là ai vậy?', 'Muốn biết chắc thì phải đào lên. Mà tay không thì không đào được.'); return; }
    const k = yield* h.pick('ban', 'Đây là mộ của một đứa nhỏ mà. Mình có chắc là muốn đào lên không?', ['Đào. Phải biết sự thật', 'Khoan, để sau'], 0); if (k) return;
    t.d.e.emit('dao', by, -1); yield* t.wait(1); h.set('daomo'); yield* t.say('ban', 'Dưới này không có ai hết. Chỉ có một cái ba lô nhỏ, cháy sém một bên.'); yield* t.say('toi', 'Trong ba lô có hộp sáp màu bị chảy dính vào nhau. Ngoài ra không có gì khác.', 'Vậy là người đắp mộ này chưa từng tìm thấy Bé Na. Người đó chỉ tìm được cái ba lô thôi.'); h.answer('mo'); t.find('balo');
    yield* t.say('bodam', 'Vậy là chưa chắc con bé chết, phải không?'); yield* t.say('toi', 'Đúng vậy. Mình lấp lại cho đàng hoàng đi, có người vẫn ra đây dọn cỏ mà.');
  }
  function* PHAT(t, h, by) {
    if (h.has('dien')) { t.pop(by, 'Máy đang chạy đều.'); return; }
    if (!h.got('tay')) { yield* t.say('toi', 'Đây là máy phát điện. Đáng lẽ chỗ này có cái tay quay, mà ai lấy mất rồi.', 'Phải hỏi người rành máy móc.'); return; }
    if (h.has('g_dau') && h.has('g_nuoc') && !h.has('g_sai')) { h.set('dien', 'u_may'); t.d.e.emit('mayno', by, -1); yield* t.say('ban', 'Nổ máy rồi! Đèn dưới hầm sáng lại!'); return; }
    t.d.e.emit('khackhoi', by, -1); const n = t.bag.khoi = (t.bag.khoi || 0) + 1; yield* t.say('toi', !h.has('g_dau') ? 'Máy khạc ra một cục khói đen. Chưa đổ dầu thì làm sao chạy được.' : 'Máy khạc khói rồi tắt. Chắc là làm sai thứ tự rồi.'); if (h.has('g_nuoc')) { h.clear('g_nuoc', 'g_sai'); t.pop(by, 'Nước xì ra hết. Phải vặn van lại.'); }
    if (n % 2) { yield* t.say('ban', 'Khói đánh thức mấy thứ trong góc rồi kìa!'); yield* h.fight('gen', ['khanuot', 'khanuot', 'khanuot'], {text: 'Đánh đám khăn bám khói', why: 'Chúng chặn cửa phòng máy'}); }
  }
  function* BANG(t, h, by) {
    if (!h.has('dien')) { t.pop(by, 'Máy phát băng. Không có điện thì không chạy.'); return; }
    yield* t.say('toi', 'Có hai cuộn băng để sẵn. Mở thử từng cuộn.'); t.d.e.emit('chuong', by, -1); yield* t.say('loaphong', 'Kính chào quý khách. Bây giờ là bảy giờ sáng.'); yield* t.say('ban', 'Cuộn này là loa của khách sạn. Mở cuộn kia đi.'); yield* t.say('loamay', 'Quý khách nhìn bên trái sẽ thấy biển. Đây là cơ trưởng.');
    yield* t.say('toi', 'Hai cuộn băng này cùng một giọng nói! Người đọc loa khách sạn cũng là người nói trong khoang máy bay.'); if (!h.has('u_loahop2')) { h.set('u_loahop2'); t.find('giong'); yield* t.say('bodam', 'Phi công chuyến 07 hả? Ông ta nhảy dù trước, lấy thuyền đi mất rồi mà. Tôi thấy tận mắt.', 'Vậy là ông ta có quay lại. Mà ông ta quay lại từ hồi nào?'); }
  }
  function* RUA(t, h, by) {
    if (h.got('anhrua')) { t.pop(by, 'Rửa xong rồi.'); return; }
    const right = ['Khay hiện', 'Khay dừng', 'Khay hãm']; let left = [right[1], right[0], right[2]], ok = true;
    for (let k = 0; k < 3; k++) { const l = left, w = yield* h.pick('toi', ['Nhúng phim vào khay nào trước?', 'Rồi tới khay nào?', 'Còn khay cuối.'][k], l, l.indexOf(right[k])); t.d.e.emit('rotnuoc', by, -1); if (l[w] !== right[k]) ok = false; left = l.filter((_, n) => n !== w); if (left.length === 1 && k === 1) { yield* t.wait(0.4); break; } }
    if (!ok) { yield* t.say('toi', 'Tấm thử đen thui. May mà mới nhúng khúc đầu, phim vẫn còn.', 'Sai thứ tự rồi. Phải hỏi lại người chụp.'); return; }
    h.set('u_rua'); yield* t.say('ban', 'Từ từ… Có hình hiện lên rồi!'); h.give('anhrua', by, true); yield* h.read('anhrua'); h.answer('camden'); h.answer('so1'); h.answer('phong6'); yield* t.say('ban', 'Cơ trưởng Lâm. Ông ta đọc loa, bưng khăn, đi tuần, một mình làm hết.'); h.ask('olai');
  }
  // The paper on the corridor wall: a hollow sound, then a door, then a question.
  function* PAPER(t, h, by) {
    if (h.has('mo6')) return;
    if (!h.got('anhrua') && !h.got('k6')) { yield* t.say('toi', h.has('q_phong6') ? 'Giấy dán chỗ này mới hơn hai bên. Mình gõ thử thì nghe rỗng.' : 'Giấy dán chỗ này mới hơn hai bên, hoa văn cũng bị lệch.', 'Cửa phòng nào cũng cách nhau năm bước. Riêng chỗ này trống một khoảng.'); return; }
    if (!h.got('anhrua')) { t.pop(by, 'Có thể là phòng số 6. Mà rạch bậy thì ông ta biết liền. Phải chắc đã.'); return; }
    if (!h.got('k6')) { t.pop(by, 'Phòng số 6 ở sau lớp giấy này. Giờ còn thiếu chìa.'); return; }
    yield* t.say('ban', 'Mình rạch lớp giấy ra rồi. Có cửa thật! Trên cửa còn cái số 6 bằng đồng.'); t.d.e.emit('goi', by, -1); yield* t.say('loaphong', 'Khoan đã. Ai đứng ngoài đó? Quý khách tìm ai?');
    const l = ['Người Soát Vé', 'Cơ trưởng Lâm', 'Ông Lê Văn Tám', 'Quản lý khách sạn'], k = yield* h.pick('toi', 'Ông ta đang hỏi qua khe cửa. Mình tìm ai?', l, 1);
    if (k !== 1) { yield* t.say('loaphong', 'Ở đây không có người đó. Mời quý khách về phòng.'); h.noise(2); return; }
    yield* t.say('loaphong', '…', 'Lâu rồi không ai gọi tên tôi.'); yield* t.say('toi', 'Loa tắt rồi. Hình như ông ta đi khỏi đó rồi, vào lẹ đi!'); h.set('mo6', 'c_cp6', 'u_giay6'); t.d.e.emit('mokhoa', by, -1);
  }
  // Caught in room 6: he talks through the door, then the scent comes.
  function* KIN(t, h) {
    t.d.e.emit('dongcua', t.me, -1); yield* t.wait(0.6); t.d.e.emit('khoacua', t.me, -1); yield* t.say('ban', 'Cửa vừa khoá lại! Khoá từ bên ngoài!'); yield* t.say('lamx', 'Quý khách đọc nhật ký của tôi rồi.'); yield* t.say('toi', 'Cơ trưởng Lâm. Bé Na là con gái ông.');
    yield* t.say('lamx', 'Con bé ngồi ghế 9. Tôi không biết. Không ai nói cho tôi biết.', 'Máy bay nổ lúc 18:06. Tôi lặn tới sáng, chỉ tìm được cái ba lô.'); yield* t.say('lamx', 'Rồi bảy giờ sáng, nó chạy ngoài hành lang, cười. Quý khách là tôi thì quý khách làm sao?');
    yield* t.say('ban', 'Nhưng hai mươi người kia cũng kẹt theo. Họ quên hết mỗi ngày.'); yield* t.say('lamx', 'Họ ăn, họ ngủ, họ không đau ở đâu hết. Ra khỏi ngày này thì họ chết rồi.', 'Hôm qua mấy người đưa họ lên thuyền. Thuyền ra khỏi sương là trống trơn. Tôi đứng trên bờ, tôi thấy.'); h.ask('chethet');
    yield* t.say('toi', 'Ông có chắc không? Ông mới tìm thấy có cái ba lô thôi mà.'); yield* t.say('lamx', 'Tôi không dám chắc. Vì vậy tôi không để cho ngày này hết.', 'Xin lỗi quý khách. Ngủ một giấc, sáng mai sẽ không nhớ gì.'); t.d.e.emit('xihoi', t.me, -1);
    if (!h.got('matna')) { yield* t.say('ban', 'Mùi hoa sữa… xì ra từ khe cửa… Che mũi lại…'); h.clear('mo6', 'c_cp6'); h.set('biethoi'); yield* h.bed('hoasua'); yield* t.say('toi', 'May mà mình vẫn nhớ hết. Vậy là nhờ tấm vé Bé Na vẽ cho mình.'); return false; }
    yield* t.say('ban', 'Đeo mặt nạ vào! Bình hơi nhỏ lắm, không được bao lâu đâu!'); h.set('kin'); t.also(GAS(t, h));
  }
  function* GAS(t, h) {
    const secs = 75; let left = secs; const b = t.bar('Hơi trong mặt nạ', () => left / secs, '#8fd8ff'); h.hoi = true;
    while (left > 0 && !h.has('loi6')) { if (!t.held && !h.busy) left -= t.dt; h.x.g = Math.max(0.3, 1 - left / secs); h.x.gr = 'p6'; yield; }
    t.unbar(b); h.x.g = 0; if (h.has('loi6')) return; h.clear('kin', 'mo6', 'c_cp6', 'e_kin'); yield* t.say('ban', 'Hết hơi rồi… Mắt mở không lên nữa…'); yield* h.bed('hoasua');
  }
  function* TU6(t, h, by) {
    if (h.has('loi6')) { t.pop(by, 'Lối vào đường hầm nằm sau cái tủ.'); return; }
    if (!h.has('kin')) { t.pop(by, 'Tủ này nặng quá. Mà sao trên sàn lại có vết kéo?'); return; }
    yield* t.say('toi', 'Sàn dưới chân tủ bị cày thành rãnh. Cái tủ này được đẩy qua đẩy lại hoài!'); t.d.e.emit('keotu', by, -1); yield* t.wait(0.8); h.set('loi6', 'c_cduong'); h.clear('kin'); yield* t.say('ban', 'Sau tủ có đường hầm! Chui vào lẹ!');
  }
  function* RADAO(t, h, by) {
    yield* t.say('toi', 'Đồng hồ chấm công riêng của nhân viên số 1. Trên thẻ của ông ta bấm kín hai ngàn mấy trăm lỗ.', 'Ngày nào ông ta cũng bấm VÀO CA, đêm nào cũng bấm TAN CA. Bảy năm không nghỉ bữa nào.'); yield* t.say('ban', 'Vậy là đêm nào ông ta cũng ra ngoài. Ông ta ra ngoài đó làm gì?'); yield* t.say('toi', 'Mình đi theo ông ta là biết thôi.'); h.set('u_gio6'); t.d.e.emit('chamcong', by, -1, 'ra'); yield* t.lids(1, 0.8); h.set('het'); yield* t.turn(5);
  }

  // ==== The ground, and part 5 ===========================================================================
  Places.MAKE.khachsan = () => Explore.board('khachsan', 'khachsan'); Land.LANDS.khachsan = {name: 'Khách Sạn Mây Lành', theme: 'khachsan', trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true};
  S.dao5 = function* (t, d) {
    const h = new Explore.House(t, d, 'khachsan'), B = h.H.bed; if (h.has('e_hl1') && !h.has('cosung')) h.set('cosung', 'u_tugiu'); h.gather(B.room, B.x, B.y); yield* t.wait(1.2);   // e_hl1: somebody who has fought in here before there was a locker
    if (h.has('day1')) {   // called away in the middle of it: everything found is still in the pocket
      yield* t.lids(0, 0.9); yield* t.say('toi', 'Lại tỉnh dậy ở phòng số 4. May là đồ trong túi với cuốn sổ vẫn còn đủ.');
    } else {
      h.give('vesap', t.me, true); d.e.emit('chuong', t.me, -1); yield* t.say('loaphong', 'Kính chào quý khách. Bây giờ là bảy giờ sáng.', 'Chúc quý khách đi chơi vui vẻ nhé.'); yield* t.wake();
      yield* t.say('toi', 'Khoan đã. Mình vừa bước qua cổng để về Hội mà. Sao lại nằm trên cái giường này?'); yield* t.say('ban', 'Chắc là khách sạn trong tờ nhiệm vụ. Mình ghi phiếu góp ý ở đây, rồi lên máy bay với khách.');
      yield* t.say('toi', 'Hôm qua bạn cũng nói đúng câu đó. Hôm qua mình đưa hết mọi người về rồi, bạn không nhớ sao?'); yield* t.say('ban', 'Hôm qua nào? Mình mới tới mà. Phòng này mình có thấy bao giờ đâu.');
      yield* t.say('toi', 'Mở sổ tay của bạn ra coi đi. Chữ trong đó là chữ của ai?'); yield* t.say('ban', 'Đây là chữ của mình mà. Mình viết về cái tháp, chiếc thuyền, người soát vé, mà sao mình không nhớ gì hết?', 'Vậy là tụi mình cũng bị đưa về đầu ngày, giống như khách.');
      yield* t.say('toi', 'Thuyền chở đủ hai mươi người đi rồi. Vậy mà hôm nay vẫn là ngày 7 tháng 7.'); yield* t.say('ban', 'Vũ khí lấy trên đảo cũng mất hết. Trong túi chỉ còn mỗi cuốn sổ này.'); h.ask('hetngay'); h.ask('minhnho'); yield* t.wait(0.4); d.e.emit('ngaykho', t.me, -1); t.emote('hoi'); yield* t.wait(1); yield* t.say('ban', 'Có tiếng ngáy. Trong phòng này còn người khác nữa.');
      const q = h.H.ids.soatngu; t.v.look = {x: q.x, y: q.y - 30}; yield* t.wait(0.9); t.emote('giat'); yield* t.say('toi', 'Người Soát Vé! Ông ấy nằm ngủ ngay giường của mình, tay còn cầm tấm vé.'); yield* t.say('soatve', 'Mười chín… Hai mươi… Quý khách ngồi yên giùm tôi…'); t.v.look = null;
      yield* t.say('ban', 'Lay cỡ nào cũng không dậy. Hôm qua ông ấy còn canh cả khách sạn, theo như trong sổ.'); yield* t.look('vetrao', 'toi', 'Tấm vé đó là vé của mình, hôm qua mình đưa cho ông ấy.', 'Có vé thì thành khách. Mà khách thì sáng ra quên hết.'); yield* h.read('vesap'); h.answer('minhnho');
      // Somebody goes by outside.
      yield* t.wait(0.5); h.x.gr = 'p4'; for (let u = 0, beat = 0; u < 4.4; u += t.dt) { h.x.g = Math.sin(u / 4.4 * Math.PI) * 0.9 + 0.06; if ((beat -= t.dt) <= 0) { beat = 0.62; d.e.emit('ungcop', t.me, -1, String(Math.round(h.x.g * 100))); } yield; } h.x.g = 0; t.emote('im');
      yield* t.say('ban', 'Vừa có người đi ngang. Có vệt đèn dưới khe cửa.'); yield* t.say('toi', 'Người Soát Vé nằm ngủ ở đây mà. Vậy ai đang cầm đèn ngoài kia?', 'Tờ phiếu hôm trước dặn “Hãy cẩn thận với hắn”. Có lẽ nó nói tới người này, chứ không phải Người Soát Vé.'); yield* t.say('ban', 'Vậy ai là người viết tờ phiếu đó?'); h.ask('camden'); h.ask('dan'); h.set('day1');
    }
    yield* h.run();
  };
})();
