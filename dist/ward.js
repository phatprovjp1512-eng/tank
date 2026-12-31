// Hội Thợ Săn: "Chuyến Xe Không Điểm Đến", the opening of the game, part 2: Dạ Vọng Y Viện, a hospital left empty under the fog, one
// night from one o'clock to six. Somebody walks its corridor who speaks with the voices of others, faces in her hair, and somebody small has
// been calling for nine nights. "Dạ" is the night, and it is what one answers when one is called.
// What is true: prototypes/hoi-tho-san/truyen/chuyen-xe-khong-diem-den.md, 3 and 6. Part 1: bus.js. How it looks: bus-art.js.
(() => {
  'use strict';
  const T = 64, S = Tale.SCRIPTS, {KINDS, ITEMS, DOCS} = Explore, {MOBS, ACT, Mob} = Dungeon, {lead, hero, talk, begin, person, pick, roll, gap, carry, WAIT} = Opening;
  const say = (...l) => l, self = t => lead(t) === 'anh' ? 'anh' : 'chị', Self = t => lead(t) === 'anh' ? 'Anh' : 'Chị';
  Object.assign(Tale.WHO, {
    nhai: {name: 'Tiếng Ngoài Hành Lang', pic: ['m', 'nhai'], shade: true, color: '#cfd6e4'}, kenhai: {name: 'Kẻ Nhại', pic: ['m', 'nhai'], color: '#ff9f9f'}, oanhquy: {name: 'Cô Dạ Oanh', pic: ['m', 'nhai'], color: '#cfeee0'}, cooanh: {name: 'Cô Dạ Oanh', pic: ['f', 'oanh'], color: '#cfeee0'},
    saurem: {name: 'Tiếng Sau Rèm', pic: ['x', 'rem'], color: '#ffd0dc'}, dau9: {name: 'Rèm Số 09', pic: ['x', 'rem'], color: '#ffd9a0'}, dau10: {name: 'Rèm Số 10', pic: ['x', 'rem'], color: '#ffd9a0'},
    dau: {name: 'Đậu', pic: ['f', 'bedau'], color: '#ffe27a'}, ma: {name: 'Giọng Của Má', pic: ['f', 'oanh'], color: '#ffd0dc'}
  });
  Saga.CLUES.mo.push(
    {id: 'nguyencau', name: 'Tiếng ngoài cửa sảnh', means: 'Nó nói lại câu của ông đeo cà vạt, đúng từng chữ, đúng cả giọng.', where: 'Sảnh chờ, lúc đèn tắt'},
    {id: 'dieu5', name: 'Dòng cuối của bảng luật', means: 'Có người dán giấy che dòng thứ năm lại.', where: 'Sảnh chờ'},
    {id: 'sung', name: 'Hai cây súng của ba', means: 'Hai cây này mất theo xe của ba má mười hai năm trước. Có người gửi lại ở đây.', where: 'Tủ đồ gửi ở quầy tiếp nhận'},
    {id: 'rem09', name: 'Giường số 09', means: 'Chuyến 32, chín đêm trước, bỏ lại một đứa nhỏ. Từ đó đêm nào giường 09 cũng có tiếng gọi.', where: 'Cuốn sổ ở sảnh chờ'},
    {id: 'chinhotro', name: 'Đứa nhỏ dưới này', means: 'Có đứa nhỏ ngủ dưới gầm giường phòng nghỉ, bỏ lại đôi dép.', where: 'Phòng nghỉ'},
    {id: 'banh', name: 'Đĩa bánh quy', means: 'Đêm nào cũng có người lấy bánh ra đĩa cho đứa nhỏ.', where: 'Phòng nghỉ'},
    {id: 'remtrong', name: 'Rèm sáng mà không có bóng ai', means: 'Có tiếng gọi thì chưa chắc có người. Người gọi đi rồi mà tiếng vẫn còn.', where: 'Phòng bệnh nhỏ'},
    {id: 'chuakhoa', name: 'Nó không đụng tới Khoa', means: 'Nó dừng trước mặt Khoa, nghe tiếng đồng hồ cài áo một lúc rồi đi luôn.', where: 'Hành lang'},
    {id: 'demlut', name: 'Đêm nước lụt', means: 'Con của cô y tá đứng bên kia sông gọi. Cô còn chín người bệnh, không bỏ đi được.', where: 'Phòng hồ sơ'},
    {id: 'chinhai', name: 'Nó chỉ nói lại', means: 'Câu nào nó nói cũng là câu nó đã nghe của người khác.', where: 'Phòng hồ sơ'},
    {id: 'magoi', name: 'Giọng của má', means: 'Nó nói được “Hai ơi. Út ơi. Má đây.” Vậy là má từng đứng ở đây mà gọi.', where: 'Hành lang'},
    {id: 'baoanh', name: 'Kẻ Nhại là ai', means: 'Là cô Dạ Oanh, y tá ca đêm ở đây mười hai năm trước. Khoa là con của cô.', where: 'Phòng bệnh lớn'}
  );
  Object.assign(ITEMS, {
    cauchi: {name: 'Cầu chì', means: 'Gỡ từ ấm nước ở phòng nghỉ. Lắp vừa hộp điện.'},
    phieugui: {name: 'Phiếu gửi đồ', means: 'Gửi cho Hai với Út. Cô Oanh ca đêm giữ, nhận ở phòng bệnh lớn.'},
    chiahoso: {name: 'Chìa khoá phòng hồ sơ', means: 'Treo trên móc trong phòng bệnh nhỏ.'},
    chiadem: {name: 'Chìa khoá ca đêm', means: 'Có thẻ ghi: “Dạ Oanh, ca đêm”. Mở được phòng bệnh lớn.'}
  });
  Object.assign(DOCS, {
    noiquy: {k: 'may', name: 'Nội quy ở sảnh', t: 'NỘI QUY', l: ['1. Rèm nào có tiếng gọi thì đừng mở.', '2. Đèn tắt thì bật lại cho mau. Kẹt', '    ngoài hành lang thì đứng yên.', '3. Ai gọi tên mình cũng đừng thưa.', '4. Sáu giờ sáng cửa mở.', '    Ai còn thì về.', '5. (có tờ giấy dán đè lên)'], note: ['Người nhà của mọi người đang gọi ở trong kia. Vậy mà điều ba lại dặn đừng thưa.', 'Dưới cùng còn điều thứ năm, mà ai đó đã dán giấy che lại rồi.'], find: 'dieu5'},
    sochuyen: {k: 'so', name: 'Cuốn sổ ở sảnh', t: 'NGƯỜI XUỐNG, NGƯỜI LÊN', l: ['Chuyến 32:   xuống 8, lên 7.', '    Thiếu một đứa nhỏ.', '    Giường 09 có tiếng gọi từ đêm đó.', 'Chuyến 38:   xuống 9, lên 4.', '    Kẻ Nhại đi hành lang lúc 4 giờ.', 'Chuyến 39:   xuống 5, lên 5.', 'Chuyến 40:   không ai xuống.', 'Chuyến 41:   xuống …'], note: ['Đây là sổ ghi mấy chuyến xe trước. Chuyến 32 là chín đêm trước, có một đứa nhỏ bị bỏ lại ở đây.', 'Người ghi sổ biết đêm nào nó cũng gọi. Sao không ai đi tìm nó?', 'Còn “Kẻ Nhại” là ai mà lại đi ngoài hành lang?'], find: 'rem09'},
    catruc: {k: 'may', name: 'Bảng ca trực', t: 'CA TRỰC', l: ['Ca sáng:    Lệ, Ngọc', 'Ca chiều:   Hoa, Bích', 'Ca đêm:     Dạ Oanh', '', 'Trong ca không gặp người nhà.', 'Ai bỏ ca thì cho nghỉ việc.'], note: ['Ca đêm chỉ có một mình cô Dạ Oanh.', 'Người nhà tới mà cũng không được gặp. Lỡ có chuyện gấp thì sao?']},
    giaycauchi: {k: 'tay', name: 'Tờ giấy trong hộp cầu chì', t: 'Hết cầu chì dự phòng', l: ['Cái cuối cùng tôi gắn vào', 'ấm nước ở phòng nghỉ rồi.', '', 'Ai cần thì qua đó gỡ ra.', '                         Oanh'], note: ['Hộp cầu chì trống trơn, chỉ có một tờ giấy của người tên Oanh.', 'Cái cầu chì cuối cùng nằm trong ấm nước, ở phòng nghỉ bên kia hành lang.']},
    phieugui: {k: 'may', name: 'Phiếu gửi đồ', t: 'PHIẾU GỬI ĐỒ', l: ['Gửi cho:     Hai với Út', 'Món gửi:     một lời nhắn', 'Người gửi:   (để trống)', 'Người giữ:   cô Oanh, ca đêm', '', 'Nhận ở phòng bệnh lớn,', 'lúc không còn ai gọi.']},
    soluat: {k: 'so', name: 'Sổ dặn y tá ca đêm', t: 'DẶN Y TÁ CA ĐÊM', l: ['Nghe người bệnh gọi thì thưa liền:', '    “Dạ, tôi nghe đây.”', 'Đừng để người ta phải gọi hoài.', '', 'Trong ca không được ra gặp người nhà.', 'Bỏ ca thì cho nghỉ việc.', '', '                    Dạ Oanh chép lại'], note: ['Đây là lời dặn cho y tá ca đêm, cô Oanh chép lại từng chữ.', 'Con mình đứng ngoài cửa mà cũng không được ra gặp thì khổ quá.']},
    solut: {k: 'so', name: 'Sổ trực, đêm nước lụt', t: 'ĐÊM NƯỚC LỤT', l: ['12 giờ: Nước vô tới sân. Còn chín', '    người bệnh không tự đi được.', '2 giờ: Con tôi đứng bên kia sông kêu.', '    “Má ơi, nước lên tới cửa rồi.', '    Má về đi.”', '6 giờ: Đủ chín người. Hết ca.', '', 'Má ơi, nước lên tới cửa rồi. Má về đi.', 'Má ơi, nước lên tới cửa rồi. Má về đi.', 'Má ơi, nước lên tới cửa rồi. Má về đi.'], note: ['Đêm đó cô ấy một mình đưa chín người bệnh lên lầu. Còn con của cô thì đứng gọi ở bên kia sông.', 'Sau chữ “Hết ca”, cô không ghi gì khác nữa. Cô chỉ chép đi chép lại câu của con mình.'], find: 'demlut'},
    sochin: {k: 'so', name: 'Sổ trực, chín đêm trước', t: 'CHÍN ĐÊM TRƯỚC', l: ['2 giờ 10, giường 09:', '    “Có ai không? Con là Đậu,', '    con đi lạc.”', '2 giờ 11, giường 10:', '    “Có ai không? Con là Đậu,', '    con đi lạc.”', '', '(tám trang sau cũng ghi y như vậy)'], note: ['Bệnh viện bỏ hoang mười hai năm rồi mà sổ trực vẫn có người ghi. Mực còn mới.', 'Giường 10 nói y nguyên câu của giường 09, chỉ trễ có một phút.']}
  });

  // ==== What people say in the hall =====================================================================
  // Five stretches of the night: before the lamps go out, in the dark, after the lamps are on again, after she has walked by, at six.
  const HOI = [
    {hanh: say(['hanh', 'Mẹ chị vẫn gọi ở trong kia. Chị không trả lời thì chắc mẹ thức chờ tới sáng.']), banam: say(['banam', 'Đây là Dạ Vọng Y Viện. Sau trận lụt mười hai năm trước thì người ta bỏ hoang, đâu còn ai ở nữa.']),
      khoa: say(['khoa', 'Cái đồng hồ cài áo này là của má mình để lại. Tối nào mình cũng lên dây, chưa để nó đứng bữa nào.']), tu: say(['tu', 'Chị khách của tui cũng đang gọi ở trong đó. Giao hàng mà để khách phải đi tìm thì tui ngại quá.']), thanh: say(['thanh', 'Tôi canh cái cửa này. Tôi chưa cho thì đừng ai ra ngoài.'])},
    {hanh: say(['hanh', 'Chị bịt miệng lại cho chắc. Hai em đi mau rồi về.']), hanh0: say(['ke', 'Chị Hạnh viết ra giấy: “Chị không sao. Hai em cẩn thận.”']), banam: say(['banam', 'Bà nghe có cái gì kéo lê ngoài cửa hoài. Đèn mà sáng thì nó không dám tới đâu.']),
      khoa: say(['khoa', 'Trong bóng tối mình nghe tiếng gọi rõ hơn. Có một giọng mình thấy quen lắm.']), tu: say(['tu', 'Đèn đội đầu của tui sắp hết pin rồi. Hai bạn đi mau mau giùm.']), thanh: say(['thanh', 'Phòng điện ở bên phải. Lúc về thì gõ ba tiếng, tôi mới mở cửa.'])},
    {hanh: say(['hanh', 'Khoa chạy nhanh quá, chị kêu mà không kịp.']), hanh0: say(['ke', 'Chị Hạnh chỉ tay ra hành lang. Khoa vừa chạy về phía đó.']), banam: say(['banam', 'Thằng Khoa nghe giọng má nó là không nghĩ được gì nữa. Hai đứa theo coi chừng nó giùm bà.']),
      tu: say(['tu', 'Tui cũng muốn đi tìm chị khách lắm. Mà bảng luật dặn vậy thì tui ráng nhịn.']), thanh: say(['thanh', 'Ra ngoài thì đóng cửa lại. Có chuyện gì tôi không chịu trách nhiệm đâu.'])},
    {hanh: say(['hanh', 'Lúc đó chú Thành khoá cửa lại. Chị xin hoài mà chú không chịu mở cho tụi em.']), hanh0: say(['ke', 'Chị Hạnh ngồi cạnh chú Thành. Hai người nhìn nhau mà không ai nói được tiếng nào.']), banam: say(['banam', 'Chú Thành nghe tiếng con mình là quên hết sợ. Làm cha làm mẹ ai cũng vậy thôi.']),
      khoa: say(['khoa', 'Nó đứng ngay trước mặt mình mà mình không thấy sợ. Mình cũng không hiểu tại sao.']), khoa0: say(['ke', 'Khoa viết ra giấy: “Lúc nó đứng gần, mình không thấy sợ.”']), tu: say(['tu', 'Tui đưa giấy bút cho chú Thành rồi. Nãy giờ chú viết có mỗi hai chữ “xin lỗi”.']), thanh0: say(['ke', 'Chú Thành đưa tờ giấy ra. Trên đó ghi: “Tôi xin lỗi vì đã khoá cửa.”'])},
    {hanh: say(['hanh', 'Ra khỏi đây là chị về ăn cơm với mẹ liền. Chắc mẹ hâm lại cơm mấy lần rồi.']), banam: say(['banam', 'Bảy người đi xuống mà giờ bà đếm được tám. Bà bán vé số, đếm không có sai đâu.']),
      khoa: say(['khoa', 'Má mình tan ca rồi. Giờ mình không còn sợ nghe tiếng gọi nữa.']), tu: say(['tu', 'Sáng rồi. Gói hàng của khách vẫn còn nguyên, tui phải đi giao tiếp thôi.']), thanh: say(['thanh', 'Tôi xin lỗi vì đã khoá cửa. Để thằng nhỏ này ra trước, tôi đi sau cùng.']), dau: say(['dau', 'Ngoài đó có sáng thật không? Chín đêm rồi con chưa thấy trời sáng.'])}
  ];
  // While two of them hold the door and nobody has anything to fight with.
  const GIU = {hanh: say(['hanh', 'Nó đẩy mạnh lắm. Hai em kiếm cái gì chống đỡ đi, chị giữ cửa phụ mọi người.']), hanh0: say(['ke', 'Chị Hạnh lấy lưng chặn cửa, vẫy tay kêu hai anh em đi kiếm đồ.']), banam: say(['banam', 'Bà cầm sẵn cái nón lá đây. Mà nón lá thì đánh được ai đâu con.']), khoa: say(['khoa', 'Mình đếm được ba tiếng gọi khác nhau ở ngay ngoài cửa.']),
    tu: say(['tu', 'Tui với chú Thành còn giữ được. Hai bạn kiếm lẹ giùm!']), thanh: say(['thanh', 'Kiếm được cái gì chưa? Tôi có mỗi cái đèn pin hết pin thôi!'])};
  const phase = h => h.has('nghema') ? 4 : h.has('xongdi') ? 3 : h.has('dienlai') ? 2 : h.has('tat') ? 1 : 0;
  const lost = (t, k) => k === 'hanh' ? t.bag.hanh : k === 'khoa' ? t.bag.khoa : k === 'thanh' ? t.bag.thanh : 0;
  const HOI_AI = k => function* (t, h) { const Q = h.has('giucua') && !h.has('mosanh') ? GIU : HOI[phase(h)]; yield* talk(t, (lost(t, k) && Q[k + '0']) || Q[k] || Q[k + '0'] || [['toi', 'Khoan nói chuyện đã, ở đây còn việc phải làm.']]); };
  const DUNG = {hanh: [4.1, 4.5], banam: [6.7, 4.06], khoa: [2.1, 5.7], tu: [9.6, 5.4], thanh: [7.2, 1.7], dau: [5.5, 5.9]}, WORD = {hanh: 'Nói chuyện với chị Hạnh', banam: 'Nói chuyện với Bà Năm', khoa: 'Nói chuyện với Khoa', tu: 'Nói chuyện với Tú', thanh: 'Nói chuyện với chú Thành', dau: 'Nói chuyện với Đậu'}, WHEN = {khoa: '!khoadi', dau: 'nghema'};
  // Who is in the hall, as the night has left them.
  function people(t, h) {
    for (const f of [...t.v.folk]) t.gone(f); const at = (k, kind, o = {}) => person(t, h, 'sanh', kind, ...DUNG[k], o);
    at('hanh', 'hanh'); at('banam', 'banam', {act: 'ngoi'}); at('tu', 'tu'); at('thanh', 'thanh', {a: Math.PI / 2}); if (!h.has('khoadi') || h.has('nghema') || h.has('khoave')) at('khoa', 'khoa'); if (h.has('nghema')) at('dau', 'bedau', {name: 'Đậu'});
    if (h.has('xongtrum') && !h.has('nghema')) person(t, h, 'lon', 'oanh', 8.7, 2.2, {a: Math.PI / 2, name: 'Cô Dạ Oanh'});
    if (h.has('traloi09') && !h.has('nghema')) person(t, h, 'duoi', 'bedau', 7.2, 1.9, {act: 'ngoi', name: 'Đậu'});
  }
  const who = (t, k) => t.v.folk.find(f => f.kind === k), feel = (t, k, secs = 1.6) => t.emote(k, t.v.folk.filter(f => !f.hide && f.kind !== 'nhai'), secs);
  // Somebody comes along from room to room until `off` has happened.
  function* WITH(t, h, kind, name, off) {
    const p = h.pt(h.room() || 'benh', 1, 1), f = who(t, kind) || t.folk(kind, p.x, p.y, {kind, name}); f.follow = () => h.room(f) === h.room() ? t.me : null; f.near = 66; f.speed = 150;
    while (!h.has(off)) { if (h.room() && h.room(f) !== h.room() && !h.busy) { const q = t.d.closest({x: t.me.x + 44, y: t.me.y + 16}) || t.me; f.x = q.x; f.y = q.y; f.fade = 0; } yield; } f.follow = null;
  }

  // ==== The rooms =======================================================================================
  for (const [w, h, l] of [[2, 1, 'ghedaitd bannuoc bandoc ongnuoc giuongrem'], [1, 1, 'sochuyen ghetruc giuongtang tudau odau tuthuoc tusung'], [3, 1, 'banquay remnho kehoso'], [9, 1, 'remlon']]) for (const k of l.split(' ')) KINDS[k] = {w, h};
  for (const k of ['bangluat', 'anhoanh', 'bangphan', 'tranhcon', 'congto', 'vebay', 'mocchia']) KINDS[k] = {wall: true};
  const lamps = (...l) => l.map(x => ['neon', x, -1.62, {}]), red = (...l) => l.map(x => ['dendo', x, -1.3, {}]), hang = (...l) => l.map(([x, y]) => ['loctoc', x, y, {}]);
  Explore.house('yvien', {
    name: 'Dạ Vọng Y Viện', start: 'sanh', bare: '!cosung', bed: {room: 'sanh', x: 5.5, y: 3.2, *say(t, h, why) {
      if (why === 'bat') yield* talk(t, [['banam', 'Tỉnh rồi hả con? Tóc nó quấn hai đứa kéo tới tận cửa, thằng Tú phải lấy kéo cắt mới lôi vô được.'], ['ban', 'Mình nhúc nhích một cái là nó nghe thấy liền.']]);
      else if (!h.has('mosanh')) yield* talk(t, [['banam', 'Tỉnh rồi hả con? Hai đứa ngất ngay giữa sảnh, chú Thành với thằng Tú đẩy tụi nó ra được rồi.'], ['toi', 'Tụi nó vẫn còn ở ngoài cửa. Phải đánh cho tan hết mới được.']]);
      else yield* talk(t, [['banam', 'Tỉnh rồi hả con? Hai đứa nằm ngoài hành lang, thằng Tú với chú Thành khiêng vô đó.'], ['toi', 'Vậy là mình ngất đi một lúc. Phải đi tiếp thôi.']]);
    }},
    rooms: {
      sanh: {name: 'Sảnh Chờ', w: 11, h: 7, look: 'yvsanh', things: [
        ...lamps(3.3, 7), ...red(6.55), ['donghotd', 10.1, -1.05, {id: 'dongho', at: [10.1, 0.5], act: 'Xem đồng hồ', pop: h => 'Bây giờ là ' + (h.has('gio6') ? 'sáu' : h.has('gio5') ? 'năm' : h.has('gio4') ? 'bốn' : h.has('gio2') ? 'hai' : 'một') + ' giờ.'}],
        ['cuacuon6', 1.7, 0, {id: 'cuacuon', at: [1.7, 0.5], act: 'Xem cửa cuốn', run: CUACUON}],
        ['denbang', 4.7, -1.66, {}], ['bangluat', 4.7, 0, {id: 'bangluat', if: '!boc', at: [4.7, 0.6], act: 'Đọc bảng nội quy', run: BANGLUAT}], ['bangluat', 4.7, 0, {look: 'boc', if: 'boc', at: [4.7, 0.6], act: 'Đọc bảng nội quy', pop: '“Có người gọi thật thì phải trả lời.” Đây là chữ của má.'}],
        ['sochuyen', 10, 1, {id: 'sochuyen', act: 'Đọc cuốn sổ', at: [9.7, 2.4], doc: 'sochuyen'}],
        ['ghedaitd', 3, 3, {}], ['ghedaitd', 6, 3, {}], ['ghedaitd', 3, 6, {}], ['ghedaitd', 7, 6, {}],
        ...Object.entries(DUNG).map(([k, [x, y]]) => ['nguoi', x, y, {id: 'n' + k, at: k === 'banam' ? [6.7, 4.5] : undefined, ai: k === 'dau' ? 'bedau' : k, act: WORD[k], run: HOI_AI(k), if: WHEN[k]}]), ['nguoi', ...DUNG.khoa, {id: 'nkhoa2', ai: 'khoa', act: WORD.khoa, run: HOI_AI('khoa'), if: 'khoave'}]
      ]},
      quay: {name: 'Quầy Tiếp Nhận', w: 8, h: 6, look: 'yvphong', things: [
        ...lamps(4), ...red(2.2), ['tusung', 0, 3, {id: 'tusung', at: [0.6, 4.5], act: 'Mở cái tủ sắt', d: {act: 'Mở cái tủ sắt'}, if: '!cosung', run: TUSUNG}], ['tusung', 0, 3, {id: 'tusung2', at: [0.6, 4.5], if: 'cosung', act: 'Xem cái tủ sắt', pop: 'Trên cửa tủ có tấm thẻ: “Đồ gửi. Người trực đêm giữ.” Trong tủ không còn gì nữa.'}], ['banquay', 2, 2, {id: 'banquay', act: 'Xem cái quầy', d: {say: ['Đây là quầy tiếp nhận người bệnh. Tờ lịch trên bàn dừng ở ngày có trận lụt mười hai năm trước.'], again: 'Tờ lịch dừng ở ngày nước lụt. Từ đó không ai xé thêm tờ nào nữa.'}}], ['ghetruc', 3, 1, {}],
        ['anhoanh', 1.2, 0, {id: 'anhoanh', act: 'Xem tấm ảnh', run: function* (t) { yield* t.look('mecon', 'ut', 'Trong ảnh có một cô y tá với một đứa nhỏ. Đứa nhỏ đội cái mũ y tá rộng thùng thình.', 'Phía dưới có chữ viết tay: “Hết ca má về với con liền.”'); }}],
        ['bangphan', 5.4, 0, {id: 'bangphan', act: 'Đọc bảng ca trực', doc: 'catruc'}], ['tranhcon', 7.1, 0, {id: 'tranhcon', act: 'Xem bức tranh', pop: 'Tranh sáp màu của con nít: một căn nhà cạnh sông, có đứa nhỏ ngồi trên mái.'}],
        ['tudau', 6, 3, {}], ['hopcc', 6.5, 3.42, {id: 'hopcc', at: [6.5, 4.5], act: 'Mở hộp cầu chì', doc: 'giaycauchi'}]
      ]},
      dien: {name: 'Phòng Điện', w: 6, h: 5, look: 'yvphong', things: [
        ...lamps(4.7), ...red(1.9), ['hopdien', 3.1, 0, {id: 'hopdien', at: [3.1, 0.6], act: 'Xem hộp điện', d: {act: 'Xem hộp điện'}, run: HOPDIEN}], ['congto', 1.1, 0, {id: 'congto', act: 'Xem đồng hồ điện', pop: 'Hai cái đồng hồ điện. Cả bệnh viện bỏ hoang mà kim vẫn quay, vậy là có chỗ nào đó đang dùng điện.'}], ['ongnuoc', 3, 4, {}]
      ]},
      hanh: {name: 'Hành Lang', w: 26, h: 4, look: 'yvhanh', things: [
        ...lamps(1.4, 6, 11.6, 14.4, 19.6, 24.7), ...red(4.8, 13, 20.8), ...hang([1.6, 1.5], [5.6, 2.9], [7.1, 1.4], [11.2, 1.5], [14.9, 2.8], [18.6, 1.5], [20.4, 3], [24.8, 1.6]),
        ['loctoc', 12.2, 2.6, {id: 'loctoc', act: 'Xem lọn tóc', at: [12.2, 2.7], if: '!tat', pop: 'Tóc người, thả từ trần xuống gần tới sàn. Mình đưa tay lại gần thì nó rút lên một chút.'}]
      ]},
      nghi: {name: 'Phòng Nghỉ', w: 8, h: 6, look: 'yvphong', things: [
        ...lamps(5.8), ...red(2.4), ['giuongtang', 0, 1, {}], ['giuongtang', 2, 1, {id: 'giuong', act: 'Xem gầm giường', at: [2.5, 2.5], d: {say: ['Dưới gầm giường có người trải áo cũ để nằm. Chỗ nằm hẹp lắm, chỉ vừa cho một đứa trẻ.']}, find: 'chinhotro'}], ['dep', 3.5, 2.3, {id: 'dep', act: 'Xem đôi dép', at: [3.5, 2.6], pop: 'Đôi dép con nít xếp ngay ngắn. Nó bỏ dép lại đây, chắc là để đi cho khỏi có tiếng.', find: 'chinhotro'}],
        ['bannuoc', 5, 2, {id: 'amnuoc', act: 'Xem ấm nước', at: [5.4, 3.3], run: AMNUOC}], ['diabanh', 6.72, 2.22, {id: 'diabanh', act: 'Xem đĩa bánh', at: [6.8, 3.3], d: {say: ['Đĩa bánh quy vẫn còn giòn. Có một cái bị cắn dở, vết cắn rất nhỏ.', 'Hộp bánh thì để tuốt trên nóc tủ, con nít với không tới. Vậy ai lấy bánh ra đĩa cho nó?'], again: 'Có người lấy bánh ra đĩa cho đứa nhỏ, mà chưa biết là ai.'}, find: 'banh'}]
      ]},
      benh: {name: 'Phòng Bệnh Nhỏ', w: 9, h: 6, look: 'yvphong', things: [
        ...lamps(2.6, 6.8), ...red(4.5), ['remnho', 0, 0, {}], ['remnho', 3, 0, {}], ['remnho', 6, 0, {id: 'remnho', act: 'Xem dãy rèm', pop: 'Rèm nào cũng có tiếng người gọi ở trong. Vén hé ra thì chỉ thấy giường trống.'}], ['tudau', 6, 2, {}],
        ['giuongrem', 2, 2, {id: 'giuongrem', at: [2.5, 3.5], act: 'Xem cái rèm đang sáng', if: '!xongbenh', run: REMSANG}], ['giuongrem', 2, 2, {if: 'xongbenh'}], ['phieu', 6.5, 2.42, {id: 'phieu', at: [6.5, 3.5], act: 'Đọc tờ phiếu', if: '!i_phieugui', run: PHIEU}],
        ['mocchia', 8.4, 0, {id: 'mocchia', at: [8.3, 1.3], act: 'Lấy chìa khoá', if: 'xongbenh !i_chiahoso', get: 'chiahoso', pop: 'Trên móc có cái chìa ghi: “Phòng hồ sơ”.'}]
      ]},
      hoso: {name: 'Phòng Hồ Sơ', w: 8, h: 6, look: 'yvphong', things: [
        ...lamps(1.6, 6.4), ...red(4), ['kehoso', 0, 0, {}], ['kehoso', 5, 0, {id: 'kehoso', act: 'Xem kệ hồ sơ', pop: 'Sổ trực xếp theo từng đêm. Từ sau trận lụt vẫn có thêm sổ mới, đêm nào cũng có người ghi.'}], ['bandoc', 3, 2, {id: 'bandoc', act: 'Xem bàn ghi sổ', pop: 'Bình mực còn đầy, cây viết còn ướt. Hình như có người vừa ngồi viết ở đây.'}], ['tudau', 1, 3, {}], ['tudau', 6, 3, {}], ['tudau', 4, 4, {}],
        ['cuonso', 1.5, 3.42, {so: 0, id: 'soluat', at: [1.5, 4.5], act: 'Đọc “Dặn y tá ca đêm”', run: SO(1)}], ['cuonso', 4.5, 4.42, {so: 1, id: 'solut', at: [4.5, 5.5], act: 'Đọc “Sổ trực, đêm nước lụt”', run: SO(2)}], ['cuonso', 6.5, 3.42, {so: 2, id: 'sochin', at: [6.5, 4.5], act: 'Đọc “Sổ trực, chín đêm trước”', run: SO(3)}]
      ]},
      lon: {name: 'Phòng Bệnh Lớn', w: 14, h: 9, look: 'yvlon', things: [
        ...lamps(1.4, 9.8, 12.8), ...red(11.2), ['remlon', 1, 0, {}], ['tuthuoc', 1, 5, {}], ['tuthuoc', 12, 5, {}],
        ['mepr', 2.72, 1.02, {so: '09', id: 'hoi09', at: [2.72, 1.6], act: 'Hỏi người sau rèm 09', if: 'e_lon !traloi09', run: HOIREM('09')}], ['mepr', 4.56, 1.02, {so: '10', id: 'hoi10', at: [4.56, 1.6], act: 'Hỏi người sau rèm 10', if: 'e_lon !traloi09', run: HOIREM('10')}], ['mepr', 6.4, 1.02, {so: '11', id: 'xem11', at: [6.4, 1.6], act: 'Xem rèm 11', if: 'e_lon !haboss', pop: 'Rèm 11 tối thui, không có tiếng gì. Mép rèm sờn hết rồi, chắc có người kéo ra nhìn hoài.'}],
        ['dayrem', 8.2, 1.02, {id: 'keorem', at: [8.2, 1.6], act: 'Kéo dây mở rèm', if: 'u_hoi09 u_hoi10 !traloi09', run: KEOREM}],
        ['bantruc', 9.5, 1.02, {id: 'bantruc0', at: [9.5, 1.6], act: 'Xem bàn trực', if: '!xongtrum', pop: 'Bàn của người trực đêm. Trên bàn có tấm biển: “Chỉ trả đồ gửi khi không còn ai gọi.”'}], ['bantruc', 9.5, 1.02, {id: 'bantruc', at: [9.5, 1.6], act: 'Đưa phiếu cho cô Oanh', if: 'xongtrum !nghema', run: NHANLOI}], ['bantruc', 9.5, 1.02, {if: 'nghema'}],
        ['miengham', 12, 8.12, {id: 'nap', at: [11.8, 7.5], act: 'Nhấc nắp hầm', if: 'traloi09 !moham', secs: 1.4, run: function* (t, h, by) { h.set('moham'); t.d.e.emit('rotsat', by, -1); yield* t.wait(0.4); yield* t.say('toi', 'Bên dưới có thang sắt. Đậu nói nó ở dưới sàn, chắc là chỗ này.'); }}], ['miengham', 12, 8.12, {if: '!traloi09', id: 'nap0', at: [11.8, 7.5], act: 'Xem cái nắp sắt', pop: 'Cái nắp sắt trên sàn. Hình như bên dưới còn một khoảng trống nữa.'}], ['miengham', 12, 8.12, {if: 'moham'}]
      ]},
      duoi: {name: 'Gầm Sàn', w: 10, h: 4, look: 'yvham', things: [
        ['thangsat', 2, 0.1, {}], ['dendo', 5, -1.3, {}], ['ongnuoc', 3, 3, {}], ['ongnuoc', 5, 3, {}], ['ongnuoc', 0, 3, {}], ...hang([4, 1.4], [5.6, 1.7]), ['vebay', 8, 0, {id: 'vebay', act: 'Xem hình vẽ trên tường', pop: 'Hình máy bay với chong chóng vẽ bằng phấn. Bên dưới có chín vạch, chắc nó đếm từng đêm.'}],
        ['odau', 8, 2, {id: 'odau', at: [8.4, 1.6], act: 'Xem ổ nằm', pop: 'Cái ổ nhỏ xếp bằng áo bệnh nhân cũ. Vụn bánh quy rơi đầy ra.'}], ['ongthong', 9.4, 0.1, {id: 'ongthong', at: [9.4, 0.7], act: 'Xem cái ống', pop: 'Cái ống thông gió đi lên giường 09. Đậu gọi lên trên kia bằng cái ống này.'}],
        ['nguoi', 7.2, 1.9, {id: 'dau', ai: 'bedau', at: [6.6, 2.1], act: 'Nói chuyện với Đậu', if: 'e_dau !nghema', run: DAU}]
      ]}
    },
    doors: [
      ['cquay', 'quay', 3.6, 'sanh', 3.6, 'e', {look: 'cuago'}], ['cdien', 'sanh', 4.4, 'dien', 2.7, 'e', {look: 'cuago'}],
      ['csanh', 'sanh', 8.6, 'hanh', 13, 'n', {look: 'cuasat', day: 'mosanh', nd: h => h.has('giucua') ? [['thanh', 'Đừng mở! Nó đang ở ngay ngoài cửa đó!']] : [['thanh', 'Chưa biết ngoài hành lang có gì. Ở yên trong này đã.']]}],
      ['cnghi', 'hanh', 3.2, 'nghi', 4, 'n', {look: 'cuago'}], ['cbenh', 'hanh', 9.2, 'benh', 4.5, 'n', {look: 'cuago', day: 'dienlai', nd: 'Khoá điện, đèn trên ổ khoá đang tắt. Phải có điện thì cửa này mới mở.'}],
      ['choso', 'hanh', 16.8, 'hoso', 4, 'n', {look: 'cuago', day: '-', key: 'chiahoso', ok: 'Đúng chìa phòng hồ sơ rồi.', nd: 'Cửa khoá. Trên cửa có chữ: “Phòng hồ sơ. Chìa treo ở phòng bệnh nhỏ.”'}],
      ['clon', 'hanh', 22.6, 'lon', 7, 'n', {look: 'cuasat', day: '-', key: 'chiadem', ok: 'Chìa của cô Oanh mở được cửa này.', nd: 'Cửa sắt ghi: “Phòng bệnh lớn. Người trực đêm giữ chìa.”'}],
      ['xuong', 'duoi', 2, 'lon', 12, 'n', {look: 'ham', hidden: true, secret: true, day: 'moham', up: 31}]
    ],
    plan: {quay: [0, 13, 8, 6], sanh: [8, 12, 11, 7], dien: [19, 13, 6, 5], hanh: [4, 8, 26, 4], nghi: [4, 2, 8, 6], benh: [12, 2, 9, 6], hoso: [21, 2, 8, 6], lon: [30, 0, 14, 9], duoi: [34, 10, 10, 4]},
    path: ['bangluat', 'sochuyen', 'anhoanh', '@sanh:giucua', 'tusung:cosung', '@sanh:mosanh', 'hopdien:canchi', 'hopcc', 'amnuoc:gocauchi', 'diabanh', 'dep', 'hopdien:dienlai', '@benh', 'giuongrem', 'phieu', '@benh:xongbenh', 'mocchia', 'soluat', 'solut', 'sochin', '@lon', 'hoi09', 'hoi10', 'keorem:traloi09', 'nap', '@duoi:e_dau', 'dau:daura', '@lon:haboss', '@lon:xongtrum', 'bantruc:nghema', 'bangluat:boc', 'cuacuon:het'],
    goal: h => h.has('boc') ? ['Ra khỏi Dạ Vọng Y Viện', 'Sáu giờ rồi, cửa cuốn đã mở.'] : h.has('nghema') ? ['Về sảnh chờ', 'Cô Oanh nói ba má có viết một dòng lên bảng nội quy.'] : h.has('xongtrum') ? ['Nhận lời nhắn ở bàn trực', 'Không còn ai gọi nữa. Đưa tờ phiếu cho cô Oanh là nhận được.']
      : h.has('daura') ? ['Đưa Đậu ra khỏi đây', 'Phải lên xem trên kia có gì trước, rồi mới gọi Đậu lên.'] : h.has('traloi09') ? h.has('e_dau') ? ['Làm cho Đậu tin mình là người thật', 'Kẻ Nhại chỉ nói lại được câu nó đã nghe. Đậu cũng biết chuyện đó.'] : ['Đi đón Đậu', 'Đậu nói nó ở dưới sàn, chỗ có cái nắp sắt.']
      : h.has('e_lon') ? ['Tìm xem sau rèm nào có người thật', 'Tờ phiếu ghi: lúc không còn ai gọi thì mới nhận được lời nhắn.'] : h.got('chiadem') ? ['Vào phòng bệnh lớn', 'Lời nhắn gửi cho Hai với Út đang ở trong đó.']
      : h.has('xongdi') ? ['Tìm hiểu xem Kẻ Nhại là ai', 'Nó nói được bằng giọng của má. Phòng hồ sơ chắc có ghi lại chuyện ở đây.'] : h.has('xongbenh') ? ['Tìm cô Oanh ở phòng bệnh lớn', 'Tờ phiếu ghi có người gửi lời nhắn cho Hai với Út, cô Oanh giữ.']
      : h.has('dienlai') ? ['Đi theo Khoa', 'Khoa nghe giọng má rồi chạy đi mất. Bảng nội quy dặn ai gọi cũng đừng thưa.'] : h.got('cauchi') ? ['Đem cầu chì về phòng điện', 'Lắp vào hộp điện thì đèn mới sáng lại.'] : h.has('canchi') ? ['Tìm một cái cầu chì khác', 'Hộp điện chỉ thiếu một cái. Đèn tắt lâu thì thứ ngoài kia vào tới sảnh.']
      : h.has('giucua') && !h.has('mosanh') ? h.has('danhsanh') ? null : h.has('cosung') ? ['Về sảnh giữ cửa', 'Chú Thành với Tú không giữ được lâu nữa.'] : ['Tìm thứ gì đó để chống đỡ', 'Có thứ gì đó đang đẩy cửa hành lang. Chú Thành với Tú đang giữ, mà không giữ được lâu.']
      : h.has('mosanh') ? ['Bật đèn lại', 'Đèn tắt thì thứ ngoài hành lang mới dám tới gần cửa.'] : h.has('dutoi') ? ['Về sảnh chờ', 'Đèn đang chớp. Bà Năm gọi mọi người về lại một chỗ.'] : h.has('vao') ? ['Xem chỗ này là chỗ nào', 'Cửa cuốn sập xuống rồi. Phải biết ở đây có gì thì mới tính tiếp được.'] : null,
    scenes: [
      {id: 'tat1', in: 'sanh', if: 'vao dutoi', run: TAT1}, {id: 'giu', in: 'sanh', if: 'giucua cosung !mosanh', run: GIUCUA}, {id: 'toc', in: 'hanh', if: 'mosanh !dienlai', run: TOC}, {id: 'khoachay', in: 'sanh', if: 'dienlai', run: KHOACHAY}, {id: 'benh1', in: 'benh', if: 'dienlai', run: BENH1}, {id: 'benh2', in: 'benh', if: 'e_benh1 dubenh', run: BENH2},
      {id: 'di', in: 'hanh', if: 'xongbenh', run: DI}, {id: 'hieub', in: 'hoso', if: 'b1 b2 b3', run: HIEUB}, {id: 'lon', in: 'lon', run: LON}, {id: 'dau', in: 'duoi', if: 'traloi09', run: GAPDAU}, {id: 'trum', in: 'lon', if: 'daura', run: TRUM}, {id: 'xong', in: 'lon', if: 'haboss', run: XONG}, {id: 'ra', in: 'sanh', if: 'nghema', run: RA}
    ]
  });

  // ==== One o'clock =====================================================================================
  function* VAO(t, h) {
    const d = t.d, f = who(t, 'thanh'), p = h.pt('sanh', 1.7, 0.9); h.set('gio1'); d.e.emit('sapcua', p, -1); yield* t.wait(0.7); yield* t.lids(0, 1); feel(t, 'giat', 1.2); yield* t.wait(0.9);
    yield* talk(t, [['tu', 'Cửa cuốn tự sập xuống rồi! Tui kéo không nổi.'], ['thanh', 'Tránh ra để tôi. Loại cửa này tối nào tôi cũng mở.']]); f.to = p; yield* t.until(() => !f.to, 4); d.e.emit('khoacua', p, -1); yield* t.wait(0.8); t.emote('im', f, 1.6); yield* t.wait(0.9);
    yield* talk(t, [['thanh', 'Cái này thì tôi chịu. Nó khoá từ bên ngoài rồi.']]); d.e.emit('goixa', h.pt('sanh', 8.6, 0.4), -1); yield* t.wait(0.9); yield* talk(t, [['khoa', 'Tiếng gọi ở sâu trong kia, qua khỏi hành lang.']]);
    // The rules come before anybody has taken a step: a lamp goes on over them by itself.
    const b = h.pt('sanh', 4.7, 0.5); yield* t.wait(0.4); h.set('sangbang'); d.e.emit('gancau', b, -1); t.v.look = {x: b.x, y: b.y - 40}; feel(t, 'giat', 1.2); t.emote('giat', undefined, 1); yield* t.wait(1.2); yield* talk(t, [['hanh', 'Cái đèn trên tường tự sáng lên kìa. Dưới đèn có một cái bảng.'], ['banam', 'Lại thêm bảng nữa. Cái bảng trên xe nói đúng một lần rồi đó, đọc cho kỹ đi con.']]);
    h.gather('sanh', 4.7, 1.4); yield* t.wait(0.4); yield* h.read('noiquy'); t.v.look = null; yield* t.wait(0.4);
    yield* talk(t, [['thanh', 'Bệnh viện bỏ hoang rồi thì nội quy cũng bỏ. Làm sai thì ai phạt?'], ['banam', 'Lúc nãy ông đeo cà vạt cũng nói y như chú đó.']]); t.emote('im', f, 1.8); yield* t.wait(1); yield* talk(t, [['hanh', 'Vậy mình cứ làm đúng bốn điều này tới sáu giờ sáng. Còn điều thứ năm bị che thì chị chưa biết.'], ['khoa', 'Điều ba dặn ai gọi tên mình cũng đừng thưa. Mà má mình đang gọi ở ngay trong kia.'], ['thanh', 'Để tôi canh cửa hành lang. Mấy người đi coi quanh đây còn gì không.']]);
    const q = h.pt('sanh', ...DUNG.thanh); f.to = q; h.set('vao'); t.also(TOI(t, h));
  }
  // It gets dark when they have looked round, or when they have had long enough for it.
  function* TOI(t, h) { for (let k = 0; !h.has('dutoi') && k < 110; k += h.busy ? 0 : t.dt) { const n = ['bangluat', 'sochuyen', 'anhoanh', 'bangphan', 'banquay', 'hopcc', 'nkhoa', 'nbanam', 'tranhcon', 'tusung'].filter(w => h.has('u_' + w)).length; if (k > 34 && n >= 3) break; yield; } h.set('dutoi'); if (h.room() !== 'sanh') { t.d.e.emit('dentat', t.me, -1); t.bark('banam', 'Đèn chớp dữ quá! Mấy đứa về sảnh hết đi con.'); } }

  // ==== Two o'clock: the lamps go out ===================================================================
  function* BANGLUAT(t, h) {
    if (!h.has('nghema')) { yield* h.read('noiquy'); return; }
    t.d.e.emit('giay', t.me, -1); yield* t.look('chuma', 'ut', 'Dưới tờ giấy có một hàng chữ viết tay: “Có người gọi thật thì phải trả lời.”'); t.emote('giat', [hero(t, 'anh')], 1.4);
    yield* talk(t, [['anh', 'Đây là chữ của má. Giống y chữ viết dưới tấm ảnh ở quầy bắn bong bóng.'], ['ut', 'Vậy là má cũng từng đứng ở đây, đọc cái bảng này như mình.'], ['toi', 'Má viết thêm vào, rồi có người sợ quá nên dán giấy che lại. Vì vậy chín đêm không ai trả lời Đậu.']]); h.set('boc');
  }
  // The first of them to come in: what was printed over their heads an hour ago is true.
  const HANH_THUA = 'Dạ, mẹ hả? Con đang ở trong này!';
  function* TAT1(t, h) {
    const d = t.d, p = h.pt('sanh', 8.6, 0.5), hn = who(t, 'hanh'); t.goal(''); h.set('gio2', 'tat'); h.clear('gio1'); d.e.emit('dentat', t.me, -1); feel(t, 'giat', 1.4); t.emote('giat', undefined, 1.2); yield* t.wait(1.5);
    yield* talk(t, [['banam', 'Tối quá, bà không thấy gì hết. Mấy đứa còn đó không?'], ['tu', 'Tui có cái đèn đội đầu để đi giao khuya. Đây, cũng sáng được một chút.']]); yield* t.wait(0.8); t.v.look = {x: p.x, y: p.y + 60};
    for (let k = 0; k < 3; k++) { d.e.emit('kele', p, -1); yield* t.wait(0.8); } feel(t, 'im', 2); yield* t.say('khoa', 'Ngoài hành lang có cái gì kéo lê dưới sàn. Nó đang tới gần cửa.'); d.e.emit('kele', p, -1); yield* t.wait(1.6); d.e.emit('giongnhai', p, -1); yield* t.wait(0.5);
    yield* t.say('nhai', 'Thấy chưa? Có chết chóc gì đâu. Đường đi đàng hoàng.'); feel(t, 'giat', 1.2); yield* t.wait(0.7);
    yield* talk(t, [['tu', 'Giọng của ông đeo cà vạt! Ổng còn sống hả?'], ['ban', 'Không thể nào. Mình thấy ông ấy trên cột điện rồi mà.']]); d.e.emit('giongnhai', p, -1); yield* t.wait(0.6);
    yield* talk(t, [['nhai', 'Em hả? Anh đang họp mà.'], ['toi', 'Hai câu này ông ấy nói lúc vừa bước xuống xe. Nó nói lại đúng từng chữ, đúng cả giọng.']]); t.find('nguyencau');
    // Then it uses the voice one of them wants to hear, and there are a few seconds to do something about it.
    const q = h.pt('sanh', 8.2, 1.5); yield* t.wait(0.6); d.e.emit('giongnhai', p, -1); yield* t.wait(0.4); yield* t.say('nhai', 'Hạnh ơi, xuống ăn cơm đi con!'); t.emote('giat', hn, 1.4); hn.to = {...q}; hn.pace = 60; yield* t.say('hanh', 'Mẹ chị kìa! Mẹ đứng ngay ngoài cửa!');
    const l = ['“Chị Hạnh, đừng thưa! Điều ba đó!”', 'Chạy tới bịt miệng chị ấy lại', 'Không cản, để chị ấy trả lời'], was = t.lean; if (t.auto && !(t.slip && Math.random() < t.slip)) t.lean = Math.random() * 2 | 0; const k = yield* t.ask('toi', 'Chị Hạnh sắp trả lời tiếng gọi ngoài cửa. Làm gì bây giờ?', l, 8); t.lean = was; hn.to = null;
    if (k < 2) {
      // Whoever says it is there as well: up to her, and with a hand over her mouth if that was the answer.
      const o = t.beside(t.me, hn, k ? 18 : 44, 4); hn.a = Math.PI / 2; t.closeUp({x: hn.x, y: hn.y + 24}, k ? 1.5 : 1.3); yield* t.run(t.me, o.x, o.y, 340); if (k) { t.grip(t.me, 'cao', hn); d.e.emit('niuao', hn, -1); } t.emote('giat', hn, 1.4); yield* t.wait(k ? 1.2 : 0.3); if (k) { yield* t.say('hanh', 'Ưm… Chị biết rồi, bỏ tay ra đi. Chị không thưa đâu.'); yield* t.wait(0.3); } t.let(t.me); yield* talk(t, [['hanh', 'Chị suýt nữa thì thưa rồi. Mà không thưa thì chị thấy có lỗi với mẹ quá.']]); t.v.look = {x: p.x, y: p.y + 60}; yield* t.wait(0.9); d.e.emit('giongnhai', p, -1); yield* t.say('nhai', 'Hạnh ơi, xuống ăn cơm đi con!'); yield* t.say('ut', 'Nó gọi lại y như lúc nãy, không khác một chữ. Mẹ chị thật thì đâu có gọi như vậy.'); hn.to = h.pt('sanh', ...DUNG.hanh);
    } else {
      t.bag.hanh = 1; yield* t.walk(hn, q.x, q.y, 150); yield* t.say('hanh', HANH_THUA); yield* t.wait(1.5); d.e.emit('giongnhai', p, -1); yield* t.wait(0.5); yield* t.say('nhai', HANH_THUA); t.emote('run', hn, 5); t.emote('giat', undefined, 1.2); yield* t.wait(0.8);
      yield* talk(t, [['tu', 'Chị Hạnh, sao chị há miệng mà không nói gì hết vậy?'], ['ut', 'Chị ấy nói không ra tiếng nữa. Thứ ngoài cửa vừa nói bằng giọng của chị ấy đó.'], ['anh', 'Điều ba trên bảng là thật. Thưa một câu là mất luôn tiếng nói.']]); const o = h.pt('sanh', ...DUNG.hanh); hn.to = o;
    }
    for (let k = 0; k < 2; k++) { d.e.emit('gocua', p, -1); yield* t.wait(0.6); } feel(t, 'giat', 1.2);
    { const a = who(t, 'thanh'), b = who(t, 'tu'); a.to = h.pt('sanh', 8.2, 0.9); b.to = h.pt('sanh', 9.1, 0.9); a.pace = b.pace = 260; } yield* talk(t, [['thanh', 'Có thứ gì đẩy cửa! Tú, lại đây giữ phụ tôi!'], ['tu', 'Nó đang luồn tóc qua khe cửa! Hai tụi tui giữ không được lâu đâu!']]); t.v.look = null; h.set('giucua');
    if (!h.has('cosung')) yield* talk(t, [['anh', 'Tay không thì không làm gì được nó. Út, đi kiếm thứ gì để chống đỡ với anh.']]);
  }
  // Nobody brought anything to fight with. What lies here was their father's, and left for them.
  function* TUSUNG(t, h, by) {
    const d = t.d, A = hero(t, 'anh'), U = hero(t, 'ut'); d.e.emit('mocua', by, -1); h.set('motu'); yield* t.wait(0.7); yield* t.say('ke', 'Trong tủ có hai cây súng, một cây đỏ, một cây xanh. Cán cây xanh có khắc chữ “Út”.'); t.emote('giat', [A, U], 1.4); yield* t.wait(0.9);
    yield* talk(t, [['ut', 'Đây là súng của ba làm cho tụi mình mà! Anh nói hai cây này mất theo xe của ba má rồi.'], ['anh', 'Mất thật mà. Đêm đó người ta kéo xe lên, trong xe không còn gì hết.'], ['ut', 'Ngoài cửa tủ có tấm thẻ: “Đồ gửi. Người trực đêm giữ.” Vậy là có người đem tới đây gửi.']]); t.emote('hoi', [A], 1.6); yield* t.wait(0.7);
    d.e.emit('nhatdo', by, -1, 'sung'); h.set('cosung'); t.find('sung'); for (const p of d.heroes) if (p.mag) p.ammo = p.mag; yield* t.wait(0.5); yield* talk(t, [['anh', 'Anh chưa hiểu sao nó ở đây. Cứ cầm theo đã, cây xanh của em đó.'], ['ut', h.has('giucua') ? 'Dạ. Về sảnh lẹ đi anh, chú Thành đang kêu.' : 'Dạ. Vừa tay em y như hồi nhỏ.']]);
  }
  // The first fight of the game: they come in under the door, into the hall, with everybody there.
  function* GIUCUA(t, h) {
    const d = t.d, p = h.pt('sanh', 8.6, 0.6), a = who(t, 'thanh'), b = who(t, 'tu'); h.set('danhsanh'); t.goal(''); for (const [f, x] of [[a, 8.2], [b, 9.1]]) if (f) { const q = h.pt('sanh', x, 0.9); f.x = q.x; f.y = q.y; f.to = null; } t.v.look = {x: p.x, y: p.y + 40}; d.e.emit('gocua', p, -1); yield* talk(t, [['thanh', 'Hai đứa về rồi hả? Tôi giữ hết nổi rồi, tránh ra!']]); d.e.emit('mocua', p, -1); for (const [f, k] of [[a, 'thanh'], [b, 'tu']]) if (f) { f.to = k === 'thanh' ? h.pt('sanh', 3.6, 5) : h.pt('sanh', ...DUNG.tu); f.pace = 300; } feel(t, 'run', 6);
    // They are seen before they are fought: pale faces in the dark of the door, coming in one after the other.
    const vao = [[8.6, 1], [7.9, 1.5], [9.3, 1.6]].map(([x, y], k) => { const q = h.pt('sanh', x, y), f = t.folk('vong', p.x + (k - 1) * 14, p.y, {sheet: 'm', kind: 'vong', fade: 0, a: Math.PI / 2, speed: 40}); f.to = q; return f; }); d.e.emit('goiten', p, -1); yield* t.wait(1.3);
    yield* talk(t, [['tu', 'Ngoài đó có mấy người đang chui vô kìa!'], ['anh', 'Đó không phải người đâu. Út, lấy súng ra!']]); t.v.look = null; for (const f of vao) t.gone(f, true); t.also(NOI(t, h, () => h.lock === 'sanh'));
    if (!(yield* h.fight('sanh', Array(2 + t.many * 2).fill('vong'), {text: 'Đánh tan đám Vong Âm', why: 'Chúng nó tràn vào tận sảnh, chỗ mọi người đang đứng', gap: 0.8}))) return false;
    feel(t, 'im', 1.6); yield* t.wait(0.6); yield* talk(t, [['banam', 'Hai đứa bắn giỏi quá. Ai dạy vậy con?'], ['ut', 'Dạ, ba con. Hồi trước nhà con có quầy bắn bong bóng ở hội chợ.'], ['khoa', 'Thứ kéo lê ngoài kia cũng đi xa rồi. Chắc phải tắt đèn thì nó mới dám lại gần.'], ['thanh', 'Phòng điện ở ngay bên phải. Hai đứa có súng thì đi bật đèn lại đi.'], ['banam', 'Sao chú không đi?'], ['thanh', 'Tôi còn phải giữ cửa cho mọi người.']]); for (const k of ['thanh', 'tu']) { const f = who(t, k); if (f) f.to = h.pt('sanh', ...DUNG[k]); } h.set('mosanh');
  }
  function* HOPDIEN(t, h, by) {
    const d = t.d; if (h.has('dienlai')) { t.pop(by, 'Đủ ba cái cầu chì rồi. Điện chạy đều.'); return; } if (!h.has('mosanh')) { t.pop(by, 'Hộp điện có ba cái cầu chì. Cái ở giữa bắt đầu cháy sém rồi.'); return; }
    if (h.got('cauchi')) {
      h.lose('cauchi'); h.set('gancau'); d.e.emit('gancau', by, -1); yield* t.wait(0.7); h.set('codien', 'dienlai'); h.clear('tat'); d.e.emit('yen', by, -1); yield* t.wait(0.8); yield* t.say('ban', 'Đèn sáng rồi. Mình về sảnh báo cho mọi người đi.'); return;
    }
    if (h.has('canchi')) { t.pop(by, 'Chỗ ở giữa vẫn trống. Phải có một cái cầu chì khác.'); return; }
    yield* talk(t, [['toi', 'Cầu chì ở giữa cháy đen rồi. Phải thay cái khác thì đèn mới sáng.'], ['ban', 'Bệnh viện nào cũng có đồ dự phòng. Chắc cất ở đâu đó gần đây thôi.']]); h.set('canchi');
  }
  function* AMNUOC(t, h, by) {
    if (h.has('dienlai') || h.got('cauchi')) { t.pop(by, 'Ấm nước điện. Cái cầu chì dưới đế đã được gỡ ra rồi.'); return; } if (!h.has('canchi') && !h.has('d_giaycauchi')) { t.pop(by, 'Ấm nước điện cũ. Dưới đế có gắn một cái cầu chì.'); return; }
    t.d.e.emit('luc', by, -1); yield* t.say('toi', 'Đây rồi, cái cầu chì nằm dưới đế ấm nước. Nó cùng cỡ với cái bị cháy.'); h.set('gocauchi'); h.give('cauchi', by);
  }
  // What hangs from the ceiling of the corridor when it is dark.
  function* TOC(t, h) {
    yield* talk(t, [['anh', 'Út, đi sát vào anh.'], ['ut', 'Trên trần có tóc thả xuống. Mấy thứ lúc nãy đang bò ra từ trong đó.']]); const n = 3 + t.many * 2; t.also(NOI(t, h, () => h.lock === 'hanh'));
    if (!(yield* h.fight('hanh', Array(n).fill('vong'), {text: 'Đánh tan đám Vong Âm', why: 'Cửa hai đầu hành lang đều kẹt cứng rồi', gap: 0.7}))) return false;
    yield* t.say('ut', 'Hết rồi. Câu nào tụi nó nói cũng là tiếng gọi mà không có ai trả lời.');
  }
  const VANG = ['Hạnh ơi, xuống ăn cơm đi con!', 'Ba ơi, ba còn giận con hả?', 'Nội ơi, về thôi nội ơi!', 'Em ơi, gói hàng của chị đâu rồi?', 'Sao gọi hoài mà không ai trả lời?'];
  function* NOI(t, h, on) { yield* t.wait(1.2); for (let k = 0; on(); k++) { t.bark('vong', VANG[k % VANG.length]); for (let u = 0; u < 5 && on(); u += t.dt) yield; } }

  // ==== Three: a lamp behind a curtain ==================================================================
  function* KHOACHAY(t, h) {
    const f = who(t, 'khoa'), p = h.pt('sanh', 8.6, 0.7); t.d.e.emit('goixa', p, -1); yield* t.wait(0.9); yield* t.say('saurem', 'Khoa ơi! Má đây!'); t.emote('giat', f, 1.4); yield* talk(t, [['khoa', 'Đó là giọng của má mình. Má đang gọi mình ở trong kia!'], ['toi', 'Khoan đã Khoa, bảng dặn ai gọi tên mình cũng đừng thưa mà!'], ['khoa', 'Hồi đó mình gọi hoài mà má không trả lời. Giờ má gọi thì mình phải đi.']]);
    f.to = p; f.pace = 240; yield* t.until(() => !f.to, 4); t.d.e.emit('mocua', p, -1); t.gone(f, true); h.set('khoadi'); yield* t.say('banam', 'Nó chạy ra hành lang rồi. Hai đứa theo nó giùm bà!');
  }
  function* BENH1(t, h) {
    h.set('khoadi'); if (!who(t, 'khoa') || h.room(who(t, 'khoa')) !== 'benh') { const o = who(t, 'khoa'); if (o) t.gone(o); person(t, h, 'benh', 'khoa', 3.9, 3.8, {a: Math.PI}); } t.d.e.emit('goiten', h.pt('benh', 3, 2.4), -1); yield* t.wait(0.8);
    yield* talk(t, [['khoa', 'Rèm nào cũng có tiếng người nói ở trong.'], ['toi', 'Chắc đây là chỗ mấy tiếng gọi rơi xuống. Có cả giọng của mẹ chị Hạnh nữa.'], ['khoa', 'Cái rèm đang sáng đèn là giọng của má mình. Má gọi nãy giờ chưa ngừng.']]); t.also(WAIT(t, h, 40, 'dubenh'));
  }
  const du = h => { if (h.has('u_giuongrem') && h.has('u_phieu')) h.set('dubenh'); };
  function* REMSANG(t, h, by) { t.d.e.emit('goiten', by, -1); t.pop(by, 'Sau rèm có đèn sáng, có tiếng gọi “Khoa ơi, má đây”. Vậy mà trên rèm không có bóng ai hết.'); t.find('remtrong'); yield* t.wait(1); du(h); }
  function* PHIEU(t, h) { yield* h.read('phieugui'); yield* talk(t, [['ut', 'Có người gửi lời nhắn cho hai đứa mình kìa anh Hai.'], ['anh', 'Chỗ người gửi thì để trống. Ai mà biết mình xuống đây để gửi trước vậy?']]); h.give('phieugui', hero(t, 'anh'), true); yield* t.wait(0.4); du(h); }
  function* BENH2(t, h) {
    const d = t.d, f = who(t, 'khoa') || person(t, h, 'benh', 'khoa', 3.9, 3.8), p = h.pt('benh', 3, 3.5), A = hero(t, 'anh'), U = hero(t, 'ut'); f.to = p; yield* t.until(() => !f.to, 3); f.a = -Math.PI / 2; d.e.emit('goiten', p, -1); yield* t.wait(0.5); yield* t.say('saurem', 'Khoa ơi! Má đây!'); t.emote('run', f, 4); yield* t.wait(0.4);
    yield* t.say('khoa', 'Má đứng ngay sau rèm mà. Mình phải thưa thì má mới biết mình ở đây.');
    const k = yield* h.pick('toi', 'Khoa đang đưa tay ra kéo rèm. Nói gì để cản bạn ấy?', ['“Đừng! Bảng nội quy dặn là không được mở.”', '“Đèn sau rèm sáng mà trên rèm có bóng ai đâu.”', '“Đợi tới sáng rồi mình quay lại tìm má của bạn.”'], 1);
    if (k === 1) { t.emote('im', f, 1.8); yield* t.wait(0.8); yield* talk(t, [['khoa', 'Ừ, không có bóng ai thật. Má mà đứng đó thì phải có bóng chứ.', 'Vậy là ở đây chỉ còn tiếng của má thôi. Má đi rồi.']]); t.find('remtrong'); }
    else {
      yield* t.say('khoa', k ? 'Mình chờ mười hai năm rồi. Mình không chờ thêm được nữa.' : 'Luật là ai đặt ra? Má mình đang chờ mà.'); h.set('morem'); d.e.emit('keorem', p, -1); yield* t.wait(0.6); yield* t.say('khoa', 'Dạ, má hả?'); yield* t.wait(1.5); d.e.emit('giongnhai', p, -1); yield* t.wait(0.4); yield* t.say('nhai', 'Dạ, má hả?'); t.bag.khoa = 1; t.emote('giat', f, 2); t.emote('giat', undefined, 1.2); yield* t.wait(0.8);
      yield* talk(t, [['ke', 'Sau rèm có một lọn tóc dài treo xuống. Cuối lọn tóc là một gương mặt trắng, nó vừa nói bằng giọng của Khoa.'], ['toi', 'Khoa há miệng mà không ra tiếng nữa. Phải chi mình thấy trên rèm không có bóng ai sớm hơn.']]); t.find('remtrong');
    }
    yield* t.wait(0.6); if (!h.got('phieugui')) { yield* t.say('ut', 'Anh Hai, trên tủ có tờ phiếu ghi tên hai đứa mình.'); h.set('d_phieugui'); h.give('phieugui', A, true); }
    yield* talk(t, t.bag.noi ? [['ut', 'Người gọi mình trên tàu có giọng của má. Có khi nào lời nhắn này là của má không anh?'], ['anh', 'Anh không biết. Anh sợ nhận rồi lại không phải là má.']] : [['ut', 'Lúc ở trên tàu em cũng nghe có người gọi. Anh giấu em chuyện gì phải không?'], ['anh', 'Anh xin lỗi. Người đó gọi bằng giọng của má. Anh sợ em mừng rồi lại thất vọng.']]);
    t.emote('im', [A], 2.4); yield* t.wait(1); yield* talk(t, t.past('nhapmon') ? [['anh', 'Tiếng gõ anh kể em ở Trạm Đèn, anh cứ sợ đó là má. Lúc đó anh tám tuổi, đang giận má nên giả bộ ngủ luôn.', 'Mười hai năm nay anh chưa dám nói với ai.']] : [['anh', 'Đêm ba má không về, có người gõ cửa một tiếng. Lúc đó anh tám tuổi, đang giận má nên giả bộ ngủ, không ra coi.', 'Mười hai năm nay anh chưa dám kể cho em nghe.']]);   /* one knock: school.js, at the lamp of the stop */ t.emote('giat', [U], 1.2); yield* t.wait(1);
    if (lead(t) === 'anh') { const q = yield* t.ask('anh', 'Út đứng im nhìn mình. Nói gì với em bây giờ?', ['“Anh xin lỗi Út.”', '“Lần này hai anh em mình cùng đi nhận.”', 'Cúi đầu, không nói gì']); if (q === 2) yield* NAMTAY(t, h, U, A); yield* t.say('ut', ['Anh có lỗi gì đâu. Lúc đó anh mới có tám tuổi thôi mà.', 'Dạ. Lần này có em đi chung với anh.', 'Anh Hai, nhìn em đi. Lần này có em đi chung, anh không phải sợ một mình nữa.'][q]); }
    else { const q = yield* t.ask('ut', 'Anh Hai cúi đầu, không dám nhìn mình. Nói gì với anh bây giờ?', ['“Lúc đó anh mới có tám tuổi thôi mà.”', '“Sao bây giờ anh mới nói?”', 'Nắm tay anh Hai']); if (q === 2) yield* NAMTAY(t, h, U, A); yield* talk(t, [[['anh', 'Anh biết. Mà tối nào anh cũng nghĩ, phải chi lúc đó anh thưa một tiếng.'], ['ut', 'Vậy thì lần này mình thưa.']], [['anh', 'Anh sợ em giận anh.'], ['ut', 'Em giận vì anh giấu em thôi. Lần này hai anh em mình đi chung.']], [['anh', 'Tay em lạnh quá. Em có sợ không?'], ['ut', 'Có anh thì em không sợ. Mình đi nhận lời nhắn đi.']]][q]); }
    yield* t.wait(0.5); t.let(U); t.let(A); t.backOff(); yield* talk(t, [['toi', 'Phiếu ghi cô Oanh ca đêm giữ, nhận ở phòng bệnh lớn. Mình đi tìm cô ấy đi.'], ['ban', 'Khoa đi chung với tụi mình đi. Ở lại đây một mình không được đâu.']]);
    h.clear('morem'); h.set('xongbenh'); t.also(WITH(t, h, 'khoa', 'Khoa', 'xongdi'));
  }

  // She goes up to him and takes his hand, and keeps it until they go on. They meet where he stands, or half way if she is the one who plays;
  // never low in the room, where the words would lie on their hands.
  function* NAMTAY(t, h, U, A) {
    const r = h.H.rooms[h.room(t.me)], mid = t.me === A ? A : {x: (U.x + A.x) / 2, y: (U.y + A.y) / 2}, a = t.d.closest({x: mid.x, y: Math.min(mid.y, r.Y1 - 130)}), q = t.beside(U, a, 22, 2);
    t.closeUp({x: a.x, y: a.y + 24}, 1.5); t.also(t.run(A, a.x, a.y, 130)); yield* t.run(U, q.x, q.y, 150); yield* t.until(() => Math.hypot(A.x - a.x, A.y - a.y) < 3, 3); t.grip(U, 'nam', A); yield* t.wait(0.6);
  }

  // ==== Four o'clock: she walks by ======================================================================
  // She does not see. Whoever moves, runs or shoots while she is in the corridor is heard; whoever stands still is passed by.
  // Everybody of the party in one room, round one of them.
  function ALL(t, h, room, by) { const r = h.H.rooms[room], far = t.d.heroes.filter(p => h.room(p) !== room); if (far.length) h.gather(room, (by.x - r.X0) / T, (by.y - r.Y0) / T, far); }
  const DIEN = ['Thấy chưa? Có chết chóc gì đâu. Đường đi đàng hoàng.', 'Út, đi sát vào anh.', 'Hạnh ơi, xuống ăn cơm đi con!'];
  function* DI(t, h) {
    const d = t.d, r = h.H.rooms.hanh, first = !h.has('gapnhai'), me = t.me, here = h.people().find(p => h.room(p) === 'hanh') || me; ALL(t, h, 'hanh', here); const side = me.x - r.X0 > (r.X1 - r.X0) / 2 ? 1 : -1; h.own = true; t.goal(''); h.set('gio4', 'gapnhai'); h.clear('gio2'); const K = who(t, 'khoa'); if (K && h.room(K) !== 'hanh') { const q = d.closest({x: me.x - side * 52, y: me.y + 16}) || me; Object.assign(K, {x: q.x, y: q.y, to: null, fade: 0}); } yield* t.wait(0.5); h.set('tat'); d.e.emit('dentat', me, -1); t.emote('giat', undefined, 1); yield* t.wait(0.9);
    if (first) {
      yield* t.say('ut', 'Đèn lại tắt rồi! Mau về sảnh đi!'); d.e.emit('khoacua', h.pt('hanh', 13, 3.6), -1); yield* t.wait(0.6); yield* talk(t, [['thanh', 'Tôi khoá cửa rồi! Ai còn ở ngoài đó thì tự lo đi!'], ['anh', 'Im đi Út. Có tiếng kéo lê dưới sàn, nó đang ở trong hành lang này.'], ['ut', 'Bảng nội quy ghi: “Kẹt ngoài hành lang thì đứng yên.”']]);
    } else yield* t.say('toi', 'Đèn lại tắt nữa. Lần này phải đứng yên tới khi nó đi hẳn.');
    t.goal('Đứng yên'); t.why('Nó đi theo tiếng động. Đi, chạy hay bắn đều có tiếng'); const y = r.Y0 + 2.35 * T, start = side > 0 ? r.X0 + 40 : r.X1 - 40, end = side > 0 ? r.X1 - 60 : r.X0 + 60, f = t.folk('nhai', start, y, {sheet: 'm', kind: 'nhai', big: true, speed: 104, fade: 0, guard: true});
    const kh = who(t, 'khoa') || person(t, h, 'hanh', 'khoa', 13, 3); kh.follow = null; const spot = new Map(); let calm = 1.6, heard = null, word = 1.2, said = 0, drag = 0;
    const listen = () => {
      if ((calm -= t.dt) > 0) { for (const p of h.people()) spot.set(p, {x: p.x, y: p.y, n: p.ammo}); }
      else for (const p of h.people()) { const o = spot.get(p); if (o && p.alive && Math.abs(f.x - p.x) < 640 && (gap(o, p) > 30 || p.ammo < o.n)) heard = p; }
      if ((drag -= t.dt) <= 0) { drag = 1.1; d.e.emit('kele', f, -1); } if ((word -= t.dt) <= 0 && said < DIEN.length) { t.bark('nhai', DIEN[said++], 3.2); d.e.emit('giongnhai', f, -1); word = 3.6; }
    };
    const near = () => kh || me; f.to = {x: near().x - side * 74, y}; while (f.to && !heard) { listen(); yield; }
    if (!heard) {   // she has stopped: this is the one she always spares, and nobody knows why yet
      f.act = 'nghe'; f.a = side > 0 ? 0 : Math.PI; for (let u = 0, b = 0, c = 0; u < 2.6 && !heard; u += t.dt) { if ((b -= t.dt) <= 0) { b = 0.9; d.e.emit('timdap', me, -1); } if ((c -= t.dt) <= 0) { c = 0.5; d.e.emit('dongho', kh, -1); } if (kh && u < 0.1) t.emote('run', kh, 3); listen(); word = Math.max(word, 1); yield; }
      if (!heard) { t.shush(); d.e.emit('giongnhai', f, -1); t.bark('nhai', 'Hai ơi. Út ơi. Má đây.', 5); let done = -1; t.also((function* () { done = yield* t.ask('toi', 'Đó là giọng của má. Làm gì bây giờ?', ['Gọi “Má ơi!”', 'Bước tới chỗ má', 'Đứng yên'], 7); })()); if (t.auto) t.lean = t.slip && Math.random() < t.slip ? 0 : 2; while (done < 0 && !heard) { listen(); yield; } if (done === 0 || done === 1) heard = me; if (done < 0) t.next(2); }
    }
    if (heard) {
      t.shush(); t.bag.batnhai = (t.bag.batnhai || 0) + 1; f.to = {x: heard.x, y: heard.y + 10}; f.pace = 420; f.act = 'di'; for (let u = 0; u < 0.35; u += t.dt) yield; if (t.v.ask) t.next(2); yield* t.scare(t.bag.batnhai > 1 ? 'nhaigan' : 'nhai'); t.gone(f); h.clear('tat'); if (kh) kh.follow = () => h.room(kh) === h.room() ? t.me : null; yield* h.bed('bat'); return false;
    }
    f.to = {x: end, y}; for (let u = 0; f.to && !heard && u < 9; u += t.dt) { if ((drag -= t.dt) <= 0) { drag = 1.1; d.e.emit('kele', f, -1); } yield; } t.gone(f, true); yield* t.wait(0.9); h.clear('tat'); d.e.emit('yen', me, -1); t.shush(); yield* t.wait(0.8);
    yield* talk(t, [['ut', 'Nó đi rồi. Nó đi sát bên mình mà không thấy mình luôn.'], ['anh', 'Nó không có mắt, nó chỉ nghe thôi. Trên tóc nó treo toàn mặt người.']]); if (t.bag.khoa) yield* t.say('ut', 'Nó dừng ngay trước mặt anh Khoa, nghiêng đầu nghe cái đồng hồ cài áo rồi đi. Sao nó không bắt anh ấy?'); else yield* talk(t, [['khoa', 'Nó đứng ngay trước mặt mình, nghiêng đầu nghe cái đồng hồ cài áo. Vậy mà nó không làm gì hết.']]); t.find('chuakhoa');
    yield* talk(t, [['ut', 'Còn câu cuối cùng là giọng của ai vậy anh Hai? Nó gọi đúng tên hai đứa mình.'], ['anh', 'Giọng của má. Anh suýt nữa là thưa rồi.']]); t.emote('im', [hero(t, 'ut')], 1.8); yield* t.wait(0.7); yield* t.say('ut', 'Vậy ra giọng của má là như vậy.'); t.find('magoi');
    const q = h.pt('hanh', 13, 3.3); d.e.emit('mocua', q, -1); const tu = person(t, h, 'hanh', 'tu', 13, 3.3, {fade: 0}); t.gone(t.v.folk.find(o => o.kind === 'tu' && o !== tu)); const m = d.closest({x: me.x + (me.x < q.x ? 70 : -70), y: me.y + 10}) || me; yield* t.walk(tu, m.x, m.y, 330); t.bag.thanh = 1;
    yield* talk(t, [['tu', 'Hai bạn ơi, chú Thành có chuyện rồi!', 'Ngoài cửa có giọng con gái chú hỏi: “Ba ơi, ba còn giận con hả?” Chú mở khoá, chạy ra trả lời liền.', 'Giờ chú há miệng mà không ra tiếng nữa. Khoa về sảnh phụ tui coi chừng chú với.']]);
    for (const o of [tu, kh]) if (o) { o.follow = null; o.to = {x: q.x, y: q.y}; o.pace = 260; } yield* t.until(() => !tu.to && !kh?.to, 5); h.set('xongdi', 'khoave'); people(t, h);
  }

  // ==== What she wrote down =============================================================================
  function SO(n) {
    return function* (t, h, by) {
      yield* h.read(['', 'soluat', 'solut', 'sochin'][n]); h.set('b' + n);
      if (n === 2 && !h.got('chiadem')) { yield* t.wait(0.3); yield* t.say('toi', 'Trong cuốn sổ có kẹp một cái chìa khoá. Trên thẻ ghi: “Dạ Oanh, ca đêm”.'); h.give('chiadem', by); }
    };
  }
  function* HIEUB(t, h) {
    yield* t.wait(0.5); yield* talk(t, [['toi', 'Đứa nhỏ gọi ở giường 09. Một phút sau, giường 10 nhắc lại y nguyên.', 'Vậy là Kẻ Nhại chỉ nói lại được câu nó đã nghe. Tự nó không nghĩ ra câu nào hết.']]); t.find('chinhai'); yield* t.wait(0.5);
    yield* talk(t, [['ut', 'Khoan. Nó nói được “Hai ơi. Út ơi. Má đây.” bằng giọng của má mà.'], ['anh', 'Nghĩa là má từng đứng ở đây, gọi tên hai đứa mình. Hai cây súng của ba cũng nằm ở đây.']]); t.emote('giat', undefined, 1.4); yield* t.wait(1); yield* talk(t, [['ut', 'Vậy là đêm đó ba má không mất ở cầu, phải không anh Hai?'], ['anh', 'Anh không biết. Mình phải nhận được lời nhắn đó đã.']]);
  }

  // ==== The great ward ==================================================================================
  function* LON(t, h) {
    const d = t.d, p = h.pt('lon', 5.5, 2); h.set('sang09', 'sang10'); t.v.look = {x: p.x, y: p.y}; yield* t.wait(0.9); yield* talk(t, [['ke', 'Đây là phòng bệnh lớn. Giường nào cũng kéo rèm kín hết.'], ['ban', 'Cả bệnh viện đầy bụi mà phòng này sạch bóng. Chắc đêm nào cũng có người lau.']]); d.e.emit('goiten', h.pt('lon', 2.7, 1.2), -1); yield* t.wait(0.7); yield* t.say('toi', 'Chỉ có rèm 09 với rèm 10 là sáng đèn. Cả hai đều có tiếng con nít gọi.'); t.v.look = null;
  }
  const HOICU = ['Có ai không? Con là Đậu, con đi lạc.', 'Con là Đậu.', 'Con ở chỗ tối lắm, có nhiều ống nước.'];
  function HOIREM(n) {
    return function* (t, h, by, first) {
      const w = 'dau' + +n; t.d.e.emit('goixa', by, -1); yield* t.wait(0.4); if (first && !h.has('danghoi')) { h.set('danghoi'); yield* talk(t, [['ban', 'Điều một dặn rèm nào có tiếng gọi thì đừng mở mà.'], ['toi', 'Mình đứng ngoài hỏi thôi, chưa mở rèm ra.']]); } if (first) yield* t.say('toi', n === '10' ? 'Trên rèm 10 có bóng một cái đầu nhỏ, đứng im re.' : 'Trên rèm 09 không có bóng ai. Tiếng gọi nghe như ở dưới sàn vọng lên.'); yield* t.say(w, HOICU[0]);
      const k = yield* h.pick('toi', 'Sau rèm ' + n + ' có giọng một đứa nhỏ. Hỏi gì bây giờ?', ['“Con tên gì?”', '“Con đang ở đâu?”', '“Trên tay con đang cầm cái gì?”', 'Không hỏi nữa'], 2); if (k === 3) return; yield* t.wait(0.5);
      if (k < 2) { yield* t.say(w, HOICU[k + 1]); t.pop(by, h.has('u_hoi09') && h.has('u_hoi10') ? 'Hai bên trả lời y như nhau. Câu này chắc đứa nhỏ đã nói nhiều lần rồi.' : 'Giọng con nít, nghe như sắp khóc.'); return; }
      if (n === '09') { yield* talk(t, [['dau9', 'Dạ… Con đang cầm cái bánh quy. Con cắn một miếng rồi.']]); h.set('hoi09'); t.pop(by, 'Trong sổ trực không có câu này.'); } else { yield* t.wait(1); yield* t.say(w, HOICU[0]); h.set('hoi10'); t.pop(by, 'Hỏi một đằng mà nó trả lời một nẻo.'); }
    };
  }
  function* KEOREM(t, h, by) {
    const d = t.d, k = yield* h.pick('toi', 'Có hai sợi dây kéo rèm. Mở rèm nào?', ['Rèm 09', 'Rèm 10', 'Chưa chắc, hỏi lại đã'], 0); if (k === 2) return; h.set(k ? 'mo10' : 'mo09'); d.e.emit('keorem', by, -1); yield* t.wait(0.8);
    if (k === 1) {
      const l = 'Đậu hả con?'; yield* t.say('toi', l); yield* t.wait(1.2); d.e.emit('giongnhai', by, -1); yield* t.wait(0.4); yield* t.say('dau10', l); t.emote('giat', undefined, 1.4); yield* t.wait(0.6); yield* t.say('ban', 'Sau rèm chỉ có một cái mặt treo trên lọn tóc. Nó vừa nói lại bằng giọng của mình!'); t.bag.saiduong = (t.bag.saiduong || 0) + 1; t.also(NOI(t, h, () => h.lock === 'lon'));
      if (yield* h.fight('lon', Array(3 + t.many).fill('vong'), {text: 'Đánh tan đám Vong Âm', why: 'Mở nhầm rèm rồi. Cả phòng đang vọng lại tiếng của mình', gap: 0.5})) yield* t.say('toi', 'Phải hỏi một câu mà Kẻ Nhại chưa nghe bao giờ. Đứa nhỏ thật thì sẽ trả lời được.'); h.clear('mo10'); return;
    }
    yield* talk(t, [['ke', 'Giường 09 trống trơn. Dưới gầm giường có cái ống thông gió, tiếng gọi ở dưới đó vọng lên.'], ['toi', 'Đậu ơi, ' + self(t) + ' nghe đây. Con nói đi.']]); yield* t.wait(1.2); yield* talk(t, [['dau9', 'Có người trả lời thật hả? Con gọi hoài mà chưa có ai nói gì với con hết.'], ['toi', 'Con đang ở đâu? ' + Self(t) + ' tới đón con.'], ['dau9', 'Con ở dưới sàn. Trên đầu con có cái nắp sắt, con đẩy không nổi.']]);
    h.set('traloi09'); h.clear('sang09', 'sang10'); d.e.emit('yen', by, -1); person(t, h, 'duoi', 'bedau', 7.2, 1.9, {act: 'ngoi', name: 'Đậu'}); yield* t.wait(0.6); yield* t.say('ban', 'Đèn sau rèm 10 cũng tắt luôn. Đứa nhỏ thôi gọi thì nó cũng không còn gì để nhại.');
  }

  // ==== Under the floor =================================================================================
  function* GAPDAU(t, h) {
    if (!t.v.folk.some(f => f.kind === 'bedau')) person(t, h, 'duoi', 'bedau', 7.2, 1.9, {act: 'ngoi', name: 'Đậu'}); yield* t.wait(0.7);
    yield* t.look('duoiban', 'ke', 'Dưới hầm tối thui, tóc dài thò xuống qua mấy khe ván. Có một đứa nhỏ ngồi ở góc, tay cầm cái bánh quy cắn dở.'); t.emote('giat', who(t, 'bedau'), 1.4);
    yield* talk(t, [['dau', 'Đứng lại đó! Mấy người là ai?'], ['toi', self(t) === 'anh' ? 'Anh là người vừa trả lời con đó.' : 'Chị là người vừa trả lời con đó.'], ['dau', 'Nó cũng nói vậy hoài. Có lần nó còn nói bằng giọng của má con nữa.', 'Mà nó chỉ biết nói lại thôi. Mấy người nói câu nào con chưa nghe bao giờ đi, thì con mới tin.']]);
  }
  function* DAU(t, h) {
    if (h.has('daura')) { t.pop(t.me, 'Đậu lắc đầu: “Cô tóc dài đang ở trên đó. Mấy người lên trước đi.”'); return; }
    const A = lead(t) === 'anh', k = yield* h.pick('toi', 'Đậu ôm chặt cái bánh, không chịu ra. Nói gì với con bé?', ['“Con là Đậu, con đi lạc phải không?”', '“Đậu ơi, má đây. Ra đây với má.”', A ? '“Hồi nhỏ anh nấu cơm khét hoài, mà Út vẫn ăn hết.”' : '“Anh Hai của chị nấu cơm khét lắm, mà ngày nào cũng nấu.”'], 2);
    if (k < 2) { t.emote('run', who(t, 'bedau'), 2); yield* t.say('dau', ['Câu đó là con nói mà. Nó cũng nói y như vậy.', 'Không phải! Má con không có ở đây. Con nghe câu đó mấy lần rồi!'][k]); return; }
    const f = who(t, 'bedau'); t.emote('hoi', f, 1.2); yield* t.wait(1); yield* talk(t, [['dau', 'Cơm khét hả? Câu này con chưa nghe bao giờ.', 'Vậy mấy người là người thật rồi!']]); t.emote('khoc', f, 4); yield* t.wait(1); yield* talk(t, [['dau', 'Đêm nào con cũng gọi mà không ai trả lời. Con vẽ được chín vạch rồi.'], ['ut', 'Dưới này lạnh quá. Con có gì để đắp không?'], ['dau', 'Con để quên cái mền trên xe rồi. Bữa đó con đắp chung với cô ngồi kế bên.'], ['ban', 'Chín đêm nay con ăn gì để sống?'], ['dau', 'Có cô tóc dài để bánh cho con ở phòng nghỉ. Cô không có mắt.', 'Con bỏ dép lại rồi rón rén lên lấy. Con ngồi im thì cô đi ngang mà không biết.', 'Có lần con ăn nhai rột rột. Cô đứng đó nghe con ăn xong rồi mới đi.']]); t.emote('hoi', undefined, 1.4); t.find('banh'); yield* t.wait(0.8);
    yield* t.say('ban', 'Kẻ Nhại để bánh cho con? Nó bắt người ta, sao lại đi nuôi một đứa nhỏ?'); t.d.e.emit('kele', h.pt('duoi', 2, 0.5), -1); yield* t.wait(1); yield* talk(t, [['dau', 'Cô về tới phòng rồi đó. Con ngồi đây chờ, mấy người lên trước đi.']]); h.set('daura');
  }

  // ==== Kẻ Nhại =========================================================================================
  const CON = 'Má ơi, nước lên tới cửa rồi. Má về đi.', DEM = {name: 'Dạ Oanh', title: 'Ca đêm, mười hai năm chưa về'};
  const NOILAI = ['Thấy chưa? Có chết chóc gì đâu. Đường đi đàng hoàng.', 'Em hả? Anh đang họp mà.', 'Hạnh ơi, xuống ăn cơm đi con!', 'Ba ơi, ba còn giận con hả?', 'Út, đi sát vào anh.', 'Sao gọi hoài mà không ai trả lời?'];
  function* TRUM(t, h) {
    const d = t.d, c = h.pt('lon', 6.6, 4.4), first = !h.has('gaptrum'); h.own = true; ALL(t, h, 'lon', h.people().find(p => h.room(p) === 'lon') || t.me); t.goal(''); h.set('gaptrum'); yield* t.wait(0.4); d.e.emit('sapcua', h.pt('lon', 7, 8.6), -1); t.emote('giat', undefined, 1); yield* t.wait(0.5); h.set('tat'); d.e.emit('dentat', t.me, -1); yield* t.wait(0.8);
    const f = t.folk('nhai', c.x, c.y, {sheet: 'm', kind: 'nhai', big: true, fade: 0}); t.v.look = {x: c.x, y: c.y - 50}; d.e.emit('kele', c, -1); yield* t.wait(1); f.act = 'nghe';
    if (first) {
      yield* talk(t, [['kenhai', 'Út, đi sát vào anh.'], ['ut', 'Anh Hai vừa nói gì vậy?'], ['anh', 'Không phải anh nói đâu.']]); yield* t.wait(0.7); d.e.emit('giongnhai', c, -1); yield* t.wait(0.4);
      yield* talk(t, [['kenhai', 'Đậu ơi, ' + self(t) + ' nghe đây. Con nói đi.'], ['toi', 'Nó đứng nghe mình từ nãy tới giờ. Cửa ra cũng sập rồi.']]);
    } else yield* talk(t, [['kenhai', 'Đậu ơi, ' + self(t) + ' nghe đây. Con nói đi.'], ['toi', 'Nó vẫn đứng chờ ở giữa phòng. Lần này phải bắt nó dừng lại.']]);
    f.act = 'vui'; d.e.emit('gao', c, -1); yield* t.wait(0.7); h.clear('tat'); t.gone(f); t.v.look = null; if (!(yield* TRAN(t, h, c))) return false; h.set('haboss');
  }
  function* TRAN(t, h, at) {
    const d = t.d, c = h.pt('lon', 6.6, 5); let n = Math.min(2, t.bag.nhai || 0); h.lock = 'lon'; h.fell = false; for (const p of d.heroes) if (h.room(p) !== 'lon') h.gather('lon', 7, 7, [p]); if (n > 1) h.set('sang11'); h.write();
    const boss = d.chief('nhai', at.x, at.y, n > 1 ? DEM : null), done = () => boss.yielded || boss.gone || h.fell; boss.spare = true; boss.stage = boss.due = n + 1; d.s.dg.stage = n + 1; boss.angry = n > 0; boss.wild = n === 2; boss.room = h.H.rooms.lon; boss.p.hp = Math.round(boss.p.maxHp * [1, 0.66, 0.33][n]);
    const aim = () => { t.goal(n > 1 ? 'Làm cho Dạ Oanh dừng lại' : 'Bắt Kẻ Nhại dừng lại'); t.why(n > 1 ? 'Con của cô đang ở ngoài cửa. Cô phải ngừng nhại thì mới nghe được tiếng con' : 'Nó đứng chắn giữa mình với lối ra. Mình gây tiếng động gì nó cũng nghe'); }; aim();
    t.also((function* () { while (!done()) { if (n < 2) boss.p.hp = Math.max(boss.p.hp, Math.ceil(boss.p.maxHp * [0.655, 0.322][n])); yield; } })());
    // Once her own name is known she has one sentence left.
    t.also((function* () { let k = Math.floor(Math.random() * NOILAI.length), u = 3; while (!done()) { if (!boss.deaf && (u -= t.dt) <= 0) { t.bark(n > 1 ? 'oanhquy' : 'kenhai', n > 1 ? CON : NOILAI[k++ % NOILAI.length]); d.e.emit('giongnhai', boss.p, -1); u = roll(6, 8.5); } yield; } })());
    // What she learns to keep still for: a shot at the ear that listens comes back, and an ear that hears nothing stays open.
    t.also((function* () { let a = 0, b = 0; while (!done() && !(a && b)) { if (!a && boss.threw) { a = 1; t.bark('ban', 'Nó đang lắng tai đó! Mình bắn phát nào là nó ném trả phát đó.'); } if (!b && boss.open) { b = 1; t.bark('ban', 'Mình im thì nó không có gì để nhại. Bắn đi!'); } yield; } })());
    while (n < 2) { while (!done() && !boss.deaf) yield; if (!boss.deaf || h.fell) break; t.shush(); yield* (n ? CHANG2 : CHANG1)(t, h, boss, c); if (h.fell) break; n++; t.bag.nhai = n; h.write(); aim(); boss.deaf = false; d.heal(0.45); }
    while (!done()) yield; t.shush();
    if (h.fell) { d.boss = null; d.s.dg.boss = -1; d.s.dg.flags = 3; h.clear('tat', 'sang11'); h.sweep(); h.lock = ''; h.write(); yield* h.bed('nga'); return false; }
    at = h.x.at = {x: boss.p.x, y: boss.p.y}; d.boss = null; d.s.dg.boss = -1; if (!boss.gone) d.remove(boss); h.sweep(); h.up(); h.lock = ''; d.heal(1); t.goal(''); const f = t.folk('nhai', at.x, at.y, {sheet: 'm', kind: 'nhai', big: true, act: 'so', name: ''}); f.a = Math.PI / 2; return true;
  }
  // After the first third: the voice they want to hear most.
  function* CHANG1(t, h, boss, c) {
    const d = t.d; d.e.emit('giongnhai', boss.p, -1); yield* t.wait(0.8); yield* t.say('kenhai', 'Hai ơi. Út ơi. Má đây.'); t.emote('im', undefined, 2); yield* t.wait(0.8);
    const k = yield* h.pick('toi', 'Nó nói bằng giọng của má. Trả lời nó không?', ['“Má đang ở đâu vậy?”', 'Im lặng, không trả lời', '“Má hả?”'], 1);
    if (k !== 1) {
      const l = k ? 'Má hả?' : 'Má đang ở đâu vậy?'; yield* t.say('toi', l); yield* t.wait(1); d.e.emit('giongnhai', boss.p, -1); yield* t.say('kenhai', l); t.emote('giat', undefined, 1.2); yield* t.wait(0.4); yield* t.say('ban', 'Nó không biết má ở đâu đâu. Nó chỉ nhớ giọng của má thôi!');
      const w = d.wave(Array(2 + t.many).fill('vong'), c, {lo: 90, hi: 230}); t.goal('Đánh tan đám Vong Âm'); t.why('Mình vừa trả lời nên chúng kéo tới'); while (!h.fell && !d.done(w)) yield; if (h.fell) return;
    } else yield* talk(t, [['ban', 'Đừng trả lời. Nó chỉ nhớ giọng của má thôi, nó không biết má ở đâu đâu.'], ['toi', 'Ừ. Má đã đứng ở đây gọi mình thật, nhưng thứ này thì không phải má.']]);
  }
  // After the second: a lamp behind curtain 11, the shadow of a child on it, and somebody at the door who knows whose words those are.
  function* CHANG2(t, h, boss, c) {
    const d = t.d, door = h.pt('lon', 7, 8.6), rem = h.pt('lon', 6.4, 1.2); h.set('sang11'); d.e.emit('goixa', rem, -1); t.v.look = rem; yield* t.wait(1); yield* t.say('kenhai', CON); yield* t.wait(0.6);
    yield* t.say('ke', 'Đèn sau rèm 11 sáng lên, trên rèm có bóng một đứa nhỏ. Kẻ Nhại quay đầu lại nhìn liền.'); t.v.look = null; yield* talk(t, [['anh', 'Trên áo nó có bảng tên: “Y tá Dạ Oanh”. Là cô y tá ghi mấy cuốn sổ trực đó.']]); boss.p.alias = DEM; d.s.dg.intro = {t: 1.6, ...DEM, k: 'nhai', alias: DEM}; yield* t.wait(1.7);
    for (let k = 0; k < 2; k++) { d.e.emit('gocua', door, -1); yield* t.wait(0.7); } t.emote('giat', undefined, 1);
    if (t.bag.khoa) yield* talk(t, [['tu', 'Mở cửa ra! Khoa đập cửa nãy giờ, tui cản không nổi!', 'Nó viết ra giấy: “Câu đó là mình nói. Người trong đó là má mình.”']]); else yield* talk(t, [['khoa', 'Mở cửa cho mình! Câu đó là mình nói mà!', 'Đêm nước lụt mình đứng bên kia sông gọi má đúng câu đó. Người ở trong đó là má mình!']]);
    t.emote('giat', undefined, 1.4); t.find('baoanh'); yield* t.wait(0.9); yield* t.say('toi', 'Khoa, đứng ngoài đó chờ! Để tụi mình làm cho cô dừng lại đã!');
  }

  // ==== Curtain 11, and the end of the shift ============================================================
  function* XONG(t, h) {
    const d = t.d, at = h.x.at || h.pt('lon', 6.6, 4.6); let f = who(t, 'nhai') || t.folk('nhai', at.x, at.y, {sheet: 'm', kind: 'nhai', big: true, act: 'so'}); const door = h.pt('lon', 7, 8.3), line = h.pt('lon', 6.4, 1.75), mute = !!t.bag.khoa; h.set('gio5', 'sang11'); h.clear('gio4', 'tat'); f.act = 'so'; f.to = null; t.goal(''); t.v.look = {x: f.x, y: f.y - 40}; yield* t.wait(1.4);
    yield* t.say('oanhquy', CON); yield* t.wait(0.8); d.e.emit('goixa', line, -1); yield* t.wait(0.7); yield* talk(t, [['ke', 'Cô Dạ Oanh quay mặt về phía rèm 11 mà không dám lại gần.'], ['ban', 'Chắc cô sợ kéo rèm ra rồi không còn ai ở đó.']]);
    d.e.emit('mocua', door, -1); for (const k of ['khoa', 'tu']) { const o = who(t, k); if (o) t.gone(o); } h.set('khoadi'); h.clear('khoave'); const kh = person(t, h, 'lon', 'khoa', 7, 8.2, {fade: 0}), tu = person(t, h, 'lon', 'tu', 7.7, 8.3, {fade: 0}); t.v.look = null; yield* t.wait(0.7);
    if (mute) yield* t.say('tu', 'Khoa viết ra giấy cho tui coi rồi. Cô này là má của nó, đêm đó nó đứng bên kia sông gọi cô hoài.'); else yield* t.say('khoa', 'Má mình tên Dạ Oanh, trực đêm ở đây. Đêm đó mình đứng bên kia sông gọi má hoài.');
    yield* t.walk(kh, line.x, line.y, 150); kh.a = -Math.PI / 2; d.e.emit('keorem', line, -1); h.set('mo11'); h.clear('sang11'); yield* t.wait(1); yield* t.say('ke', 'Sau rèm 11 không có giường. Chỉ có cái cửa sổ nhìn ra sông.');
    if (!mute) yield* t.say('khoa', 'Má ơi, nước rút lâu rồi. Con đây.'); else { yield* t.wait(0.6); t.emote('khoc', kh, 3); yield* t.say('ke', 'Khoa mở miệng gọi má mà không ra tiếng.'); }
    const q = {x: f.x + 54, y: f.y + 8}; yield* t.walk(kh, q.x, q.y, 130); kh.a = Math.PI; if (mute) { yield* t.say('ke', 'Khoa gỡ cái đồng hồ cài áo xuống, đặt vào tay cô Dạ Oanh.'); for (let k = 0; k < 3; k++) { d.e.emit('dongho', kh, -1); yield* t.wait(0.5); } } else yield* t.wait(0.8);
    f.act = 'dung'; d.e.emit('yen', f, -1); yield* t.wait(0.5); yield* t.say('oanhquy', 'Dạ, tôi nghe đây.'); t.emote('giat', undefined, 1.3); yield* t.say('ban', 'Câu này có trong cuốn sổ dặn y tá. Bây giờ cô mới nói bằng giọng của mình.'); yield* t.wait(0.5);
    if (mute) yield* t.say('oanhquy', 'Cái đồng hồ này của tôi mà. Ai lên dây cho nó vậy?'); yield* t.look('codieu', 'oanhquy', 'Khoa hả con?', 'Con lớn như vậy rồi sao? Má cứ tưởng con còn đứng chờ bên kia sông.'); t.emote('khoc', kh, 5);
    if (mute) { t.bag.khoa = 0; d.e.emit('trave', f, -1); yield* t.wait(0.9); yield* t.say('ke', 'Một gương mặt trong tóc cô rơi xuống rồi tan ra như sương.'); }
    yield* talk(t, [['khoa', 'Dạ, con đây má.', 'Đêm đó có ghe tới chở con đi. Con cứ tưởng má không nghe con gọi.'], ['oanhquy', 'Má nghe hết. Mà má còn chín người bệnh, má không bỏ đi được. Má xin lỗi con.']]);
    // Everything she kept goes back to whom it belongs to.
    yield* t.wait(1); yield* t.say('oanhquy', 'Mấy giọng này má giữ lâu quá rồi. Để má trả lại cho người ta.'); for (let k = 0; k < 4; k++) { d.e.emit('trave', f, -1); yield* t.wait(0.5); } t.v.look = {x: f.x, y: f.y - 30}; { const o = f; f = t.folk('oanh', o.x, o.y, {kind: 'oanh', name: 'Cô Dạ Oanh', fade: 0}); f.a = Math.PI / 2; t.gone(o, true); } d.e.emit('yen', f, -1); t.emote('giat', undefined, 1.3); yield* t.wait(1.2); yield* talk(t, [['ke', 'Mấy gương mặt trong tóc cô rơi xuống từng cái, tan ra hết rồi.'], ['ban', 'Giờ nhìn cô giống y như trong tấm ảnh ở quầy tiếp nhận.']]); t.v.look = null; const both = t.bag.hanh; t.bag.hanh = t.bag.thanh = 0;
    yield* talk(t, [['tu', both ? 'Nghe kìa! Chị Hạnh với chú Thành đang gọi tui ngoài sảnh. Hai người nói lại được rồi!' : 'Nghe kìa! Chú Thành đang gọi tui ngoài sảnh. Chú nói lại được rồi!']]);
    const b = h.pt('lon', 8.7, 2.2); yield* t.walk(f, b.x, b.y, 90); f.a = Math.PI / 2; yield* talk(t, [['cooanh', 'Sáng nay quý khách ra tới bến thì sẽ nghe người nhà gọi. Lần này nhớ trả lời.', 'Tôi còn giữ một lời nhắn, gửi cho Hai với Út. Ai có phiếu thì đưa cho tôi.']]); h.set('xongtrum');
  }
  function* NHANLOI(t, h, by) {
    const d = t.d, A = hero(t, 'anh'), U = hero(t, 'ut'); const f = who(t, 'oanh') || person(t, h, 'lon', 'oanh', 8.7, 2.2, {a: Math.PI / 2, name: 'Cô Dạ Oanh'}); const kh = who(t, 'khoa') && h.room(who(t, 'khoa')) === 'lon' ? who(t, 'khoa') : person(t, h, 'lon', 'khoa', 7.7, 3); t.goal('');
    d.e.emit('giay', by, -1); yield* t.wait(0.6); yield* talk(t, [['cooanh', 'Phiếu này tôi viết mười hai năm trước. Người gửi sợ hai đứa nhỏ đi tìm mà không gặp.', 'Tôi nói lại đúng từng chữ, không thiếu chữ nào.']]); t.v.look = {x: f.x, y: f.y - 40}; d.e.emit('giongnhai', f, -1); yield* t.wait(1); yield* t.say('ma', 'Hai ơi. Út ơi. Má đây.'); t.emote('giat', [A, U], 1.4); yield* t.wait(0.8);
    if (lead(t) === 'anh') { yield* t.ask('anh', 'Má đang gọi mình. Lần này trả lời sao?', ['“Dạ, con đây má.”', '“Dạ.”']); yield* t.wait(0.4); yield* t.say('ut', 'Dạ, Út đây má.'); }
    else { yield* t.ask('ut', 'Má đang gọi mình. Lần này trả lời sao?', ['“Dạ, Út đây má.”', '“Dạ.”']); yield* t.wait(0.4); yield* t.say('anh', 'Dạ, con đây má.'); }
    yield* t.wait(0.8); yield* t.say('ma', 'Ngoài Cầu Số 9 có đứa nhỏ kêu. Nó kêu thật, ba má không bỏ đi được.', 'Cơm má để trong nồi. Út có khóc thì con dỗ em giùm má.', 'Má mới gõ cửa một tiếng thì nó lại kêu. Má biết Hai chưa ngủ, má không giận con đâu.'); t.emote('khoc', [A], 5); yield* t.wait(1.4); yield* t.say('ma', 'Hai đứa ngủ ngoan. Đừng thức chờ má.'); t.v.look = null; yield* t.wait(1.6);
    yield* talk(t, [['anh', 'Mười hai năm nay anh cứ sợ má buồn vì anh không ra mở cửa.', 'Vậy mà má biết hết.'], ['ut', 'Anh làm đúng lời má dặn rồi. Ngày nào anh cũng nấu cơm cho em mà.']]); t.emote('khoc', [U], 4); yield* t.wait(1.4);
    yield* talk(t, [['cooanh', 'Đứa nhỏ kêu ngoài cầu đêm đó là tiếng của con tôi. Tôi nhắc lại, ba má hai đứa nghe thấy nên đi tìm.']]); t.emote('giat', undefined, 1.4); yield* t.wait(0.9); yield* talk(t, [['cooanh', 'Họ có xuống tới đây. Họ gửi tôi lời nhắn với hai cây súng, viết thêm một dòng lên bảng nội quy rồi đi tiếp.'], ['anh', 'Sao ba má con không đem súng theo?'], ['cooanh', 'Ba của con nói, hai đứa mà lỡ xuống tới đây thì hai đứa cần nó hơn.']]); t.emote('im', [A, U], 2); yield* t.wait(1.2); yield* talk(t, [['ut', 'Vậy lúc đó ba má con còn sống hả cô?'], ['cooanh', 'Lúc đó thì còn. Họ đi về phía có tiếng gọi khác, xa quá nên tôi không nghe được nữa.']]);
    yield* t.wait(0.7); h.set('gio6'); h.clear('gio5'); d.e.emit('chuongsang', by, -1); yield* t.wait(1); f.a = Math.PI / 2; yield* t.say('cooanh', 'Sáu giờ rồi. Đủ người hết, không thiếu ai. Hết ca.'); yield* t.say('khoa', 'Má về với con không?');
    yield* t.say('cooanh', 'Hết ca má về với con liền. Má hứa rồi mà.'); yield* t.wait(0.8); t.gone(f, true); d.e.emit('yen', f, -1); yield* t.wait(1.4); yield* t.say('ke', 'Cô Dạ Oanh đi rồi. Trên bàn chỉ còn lại cái bảng tên.'); t.emote('im', kh, 2); yield* t.say('khoa', 'Má mình tan ca rồi. Lần này mình gọi thì má có trả lời.');
    const p = h.pt('lon', 11.8, 7.4), dau = who(t, 'bedau') || t.folk('bedau', p.x, p.y, {kind: 'bedau', name: 'Đậu'}); Object.assign(dau, {x: p.x, y: p.y, act: 'dung', fade: 0}); yield* t.wait(0.7); yield* talk(t, [['dau', 'Cô tóc dài đi rồi hả? Cô quên đem bánh theo rồi.'], ['tu', 'Con là Đậu hả? Đi, tui dắt con với Khoa ra sảnh trước.']]);
    const door = h.pt('lon', 7, 8.3); for (const k of ['tu', 'khoa', 'bedau']) { const o = who(t, k); if (o) { o.to = {x: door.x, y: door.y}; o.pace = 200; } } yield* t.wait(1.6); h.set('nghema', 'khoave'); people(t, h);
  }
  // Seven went down.
  function* RA(t, h) {
    yield* t.wait(0.5); feel(t, 'hoi', 1.2); yield* talk(t, [['banam', 'Đủ mặt hết rồi. Mà sao bảy người đi xuống, giờ bà đếm được tới tám?'], ['tu', 'Thêm bé Đậu đó bà. Nó đi chuyến 32, bị bỏ quên ở đây chín đêm.'], ['banam', 'Trời đất ơi, lại đây với bà. Bà còn nửa ổ bánh mì đây con.'], ['ut', 'Anh Hai, khoan ra đã. Em muốn coi dòng cuối trên bảng nội quy.']]);
  }
  function* CUACUON(t, h, by) {
    if (!h.has('gio6')) { t.pop(by, 'Cửa cuốn khoá từ bên ngoài. Bảng ghi là sáu giờ sáng mới mở.'); return; } if (!h.has('boc')) { t.pop(by, 'Khoan ra đã. Dòng cuối trên bảng nội quy vẫn còn bị che.'); return; }
    yield* talk(t, [['ke', 'Ngoài trời đã sáng. Chiếc xe vẫn đậu chờ trước cổng.'], ['banam', 'Đi thôi mấy đứa. Bám tay nhau, đừng để sót ai nữa.']]); t.d.e.emit('mocua', by, -1); yield* t.lids(1, 1); h.set('het'); yield* t.wait(0.4); yield* t.turn(2);
  }

  // ==== What she does when she fights ===================================================================
  if (!Dungeon.STYLES.includes('tieng')) Dungeon.STYLES.push('tieng');
  Object.assign(MOBS, {nhai: {name: 'Kẻ Nhại', title: 'Nó nói bằng giọng của người khác', hp: 1150, r: 30, speed: 96, touch: 8, gold: 40, mass: 0, big: 2}}); if (!Dungeon.KINDS.includes('nhai')) Dungeon.KINDS.push('nhai');
  Object.assign(Mob.prototype, {
    *nhai() {
      const d = this.d; yield* this.intro(1.4);
      for (let n = 0; ; n++) {
        const s = this.stage, few = d.mobs.filter(m => !m.gone).length < 3 + d.heroes.length, move = n === 1 ? 'nghe' : this.swear('nghe') || this.choose({nghe: 3.2, keo: 2.6, rot: 2.6, goi: few ? 1.5 : 0, quat: this.far() < 180 ? 3 : 0.4, lui: s > 1 ? 2.6 : 0, gao: s > 2 ? 3 : 0});
        if (move === 'nghe') yield* this.listen(); else if (move === 'keo') yield* this.tress(); else if (move === 'rot') yield* this.faces(2 + s); else if (move === 'goi') yield* this.echoes(1 + s); else if (move === 'quat') yield* this.whip(); else if (move === 'lui') yield* this.behind(); else yield* this.scream(2);
        yield* this.rest(this.angry ? 0.5 : 0.8);
      }
    },
    // A place on the floor of her room.
    inRoom(x, y) { const r = this.room, q = r ? {x: Math.max(r.X0 + 50, Math.min(r.X1 - 50, x)), y: Math.max(r.Y0 + 110, Math.min(r.Y1 - 50, y))} : {x, y}; return this.d.free(q.x, q.y) ? q : this.d.closest(q) || q; },
    // She holds still, a hand at her ear. What is shot at her now is thrown back. If nobody makes a sound there is nothing to say again: the ear stays open.
    *listen() {
      const p = this.p, d = this.d, m = this.mark({k: 'nghe', x: p.x, y: p.y, r: 230, d: 2.4}); let back = 0, n = 0; this.provoked = null; yield* this.pose(ACT.wind, 0.45); this.parry = true;
      yield* this.pose(ACT.wind, 1.95, () => { m.x = p.x; m.y = p.y; back -= this.dt; const h = this.provoked; if (h && back <= 0) { this.provoked = null; back = 0.34; n++; this.threw = true; d.e.emit('nemtra', p, this.slot); this.fan(Math.atan2(h.y - p.y, h.x - p.x), 3, 0.32, 240, 8, 'tieng', {rad: 9, life: 3, out: 40}); } }); this.parry = false; this.provoked = null;
      if (n) yield* this.whip(); else { this.open = true; d.crack(this, 40, true); yield* this.stun(this.stage > 2 ? 1.9 : 2.3); }
    },
    // One lock of her hair: it winds round whoever it meets and pulls them in.
    *tress() { const p = this.p, d = this.d, a = yield* this.aim(0.75, 470, 14, {wall: true}); d.e.emit('kele', p, this.slot); const l = d.lane(this, p.x, p.y, a, d.reach(p, a, 470, 8), 14, 8, 0); for (const h of l) d.push(h, a + Math.PI, Math.max(0, gap(h, p) - this.r - 44)); yield* this.pose(ACT.strike, 0.35); if (l.length) yield* this.whip(); },
    *whip() { const p = this.p, d = this.d; this.mark({k: 'circle', x: p.x, y: p.y, r: 124, d: 0.65}); yield* this.pose(ACT.wind, 0.65); d.circle(this, p.x, p.y, 124, 13, 100); d.e.emit('vung', p, this.slot); yield* this.pose(ACT.strike, 0.35); },
    // The faces she keeps come down from the ceiling over them.
    *faces(n) { const p = this.p, d = this.d; d.e.emit('goiten', p, this.slot); yield* this.pose(ACT.wind, 0.55); for (let k = 0; k < n; k++) { const h = pick(d.standing()); if (!h) break; const q = this.inRoom(h.x + roll(-50, 50) * (k ? 1.6 : 0.4), h.y + roll(-44, 44) * (k ? 1.6 : 0.4)); d.lob(this, q.x, q.y, 56, 1.05 + k * 0.1, 12); yield* this.wait(0.16); } yield* this.pose(ACT.strike, 0.3); },
    *echoes(n) { const p = this.p, d = this.d; yield* this.pose(ACT.wind, 0.6); for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, q = this.inRoom(p.x + Math.cos(a) * 130, p.y + Math.sin(a) * 110), m = d.spawn('vong', q.x, q.y); if (m) m.hot = true; } d.e.emit('goi', p, this.slot); yield* this.pose(ACT.strike, 0.4); },
    // The lamps go out, and when they come on again she is behind somebody.
    *behind() {
      const p = this.p, d = this.d, house = d.t?.house, h = pick(d.standing()); if (!h) return; yield* this.pose(ACT.wind, 0.3); house?.set('tat'); d.e.emit('dentat', p, this.slot); this.up = true; yield* this.wait(0.3); const a = (h.aimAngle || 0) + Math.PI, q = this.inRoom(h.x + Math.cos(a) * 84, h.y + Math.sin(a) * 70); p.x = q.x; p.y = q.y; this.up = false; this.face(this.toward());
      this.mark({k: 'circle', x: p.x, y: p.y, r: 112, d: 0.95}); d.e.emit('giongnhai', p, this.slot); yield* this.pose(ACT.wind, 0.95); d.circle(this, p.x, p.y, 112, 15, 110); house?.clear('tat'); d.e.emit('gao', p, this.slot); yield* this.pose(ACT.strike, 0.4); yield* this.pose(ACT.stun, 0.5);
    },
    *scream(n) { const p = this.p, d = this.d; this.mark({k: 'circle', x: p.x, y: p.y, r: 150, d: 0.9}); yield* this.pose(ACT.wind, 0.9); d.circle(this, p.x, p.y, 150, 13, 120); for (let k = 0; k < n; k++) { d.e.emit('gao', p, this.slot); this.ring(14, 160, 8, 'tieng', {rad: 9, life: 3.6, out: 46}, k * 0.22); yield* this.pose(ACT.strike, 0.5); } },
    // A third of her is gone: she goes to the middle and holds still until the story has spoken (deaf = false).
    *nhaiStage() { const p = this.p, d = this.d, q = this.inRoom((this.room.X0 + this.room.X1) / 2 - 30, this.room.Y0 + 4.6 * T); d.t?.house?.clear('tat'); yield* this.leap(q.x, q.y, 0.7); this.deaf = this.guarded = true; d.hush(); while (this.deaf) { p.act = ACT.stun; p.at = 0.5; this.vx = this.vy = 0; yield; } this.guarded = false; d.crack(this, 45, true); yield* this.stun(2); }
  });

  // ==== The ground, and part 2 ==========================================================================
  Places.MAKE.yvien = () => Explore.board('yvien', 'yvien'); Land.LANDS.yvien = {name: 'Dạ Vọng Y Viện', theme: 'yvien', trail: 'r', shore: 's', packs: [], mobs: [], places: [], story: true};
  S.mo2 = function* (t, d) {
    begin(t); carry(t, 'phan2'); const h = new Explore.House(t, d, 'yvien'); d.s.dg.flags = 3; const back = h.has('vao');
    // Whoever comes back starts in the hall; what was in the middle of happening happens again.
    h.clear('tat', 'morem', 'mo10', 'sang11'); if (h.has('mosanh') || h.has('dienlai')) h.set('cosung'); if (h.has('giucua') && !h.has('dienlai')) h.set('tat'); if (h.has('mosanh') && !h.has('dienlai')) h.set('tat'); if (h.has('e_lon') && !h.has('traloi09')) h.set('sang09', 'sang10'); if (h.has('khoadi') && !h.has('e_benh2')) h.clear('e_benh1', 'dubenh'); people(t, h); h.gather('sanh', 5.4, 2.6);
    if (!back) { h.busy++; yield* VAO(t, h); h.busy--; } else { yield* t.wait(0.5); yield* t.lids(0, 0.9); yield* t.say('ke', 'Hai anh em vẫn còn ở trong Dạ Vọng Y Viện. Việc ở đây chưa làm xong.'); if (!h.has('dutoi')) t.also(TOI(t, h)); if (h.has('xongbenh') && !h.has('xongdi')) t.also(WITH(t, h, 'khoa', 'Khoa', 'xongdi')); }
    yield* h.run();
  };
})();
