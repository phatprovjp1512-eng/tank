// Hội Thợ Săn: every job the guild has, its rank and what kind of trip it is.
// kind: hunt (hunt.js), trek (trek.js), dungeon (dungeon.js as it always was), drop (Chạy Bo).
(() => {
  'use strict';
  // gate: four colours of the light in the arch, dark to bright. need: how many people have to stand in
  // front of the gate before it lets anybody through (you are one of them); PARTY: the most it takes,
  // one of every hero in the hall. What a rank needs is the least, never the most: stories count the party
  // themselves (tale.js: many, fill), so nothing in them may take a party of four for granted.
  const PARTY = 8;
  const RANKS = {
    E: {name: 'Cấp E', color: '#e9eef2', gate: ['#46515c', '#8b98a4', '#dbe3e8', '#ffffff'], word: 'cổng trắng', pay: 10, need: 1},   // the first of the nine doors: only the opening (school.js)
    B: {name: 'Cấp B', color: '#5fd35a', gate: ['#14532d', '#23883f', '#4fce5a', '#c4ffb8'], word: 'cổng xanh lá', pay: 16, need: 1},
    A: {name: 'Cấp A', color: '#4fb4ff', gate: ['#173f86', '#2368c8', '#4fa4ff', '#c2e4ff'], word: 'cổng xanh dương', pay: 30, need: 2},
    S: {name: 'Cấp S', color: '#ff5a4a', gate: ['#6b1020', '#b3202c', '#ff4a3d', '#ffc7ae'], word: 'cổng đỏ', pay: 45, need: 4},
    X: {name: 'Bí Mật', color: '#c08bff', gate: ['#32106a', '#6a2cb8', '#a95cff', '#ead6ff'], word: 'cổng tím', pay: 60, need: 4}
  };
  const KINDS = {hunt: 'Săn trùm', trek: 'Chuyến kể', dungeon: 'Hầm ngục', drop: 'Sinh tồn'};
  // say: how Cô Mận reads it out. type: the words on the seal. todo: three lines on the card.
  const hunt = (id, rank, star, land, boss, title, from, say, text, hint) => ({id, kind: 'hunt', rank, star, land, boss, title, from, say, text, hint, type: 'Săn trùm', time: '4–8 phút',
    todo: ['Lần theo dấu vết, tìm ra ổ của nó', 'Vào ổ thật khẽ, đừng để nó thức', 'Nó bít lối ra thì đánh cho tới cùng']});
  const LIST = [
    {id: 'nhot', kind: 'trek', rank: 'B', star: 1, land: 'nhot', title: 'Nhớt Con Lạc Mẹ', from: 'Một con nhớt con', type: 'Thế giới lạ', time: '5 phút', face: ['t', 'nhotcon'],
      say: 'Sáng mở cửa đã thấy một con nhớt con ngồi trên bàn, ướt hết sổ. Nó lạc mẹ, cần người đưa về Xứ Nhớt.', text: 'Xứ Nhớt nằm bên kia hồ mứt. Gần đây dân ở đó mất tích dần, chưa ai biết vì sao.', 
      todo: ['Dắt Bé Nhớt qua xứ lạ, có nấm nảy bay qua sông', 'Phá hũ mứt, thả nhớt bị nhốt', 'Tìm mẹ cho Bé Nhớt']},
    {id: 'xe', kind: 'trek', rank: 'B', star: 1, land: 'duong', title: 'Chuyến Hàng Biết Ngáy', from: 'Chú Tư Xe Trâu', type: 'Hộ tống', time: '6 phút', face: ['f', 'chutu'],
      say: 'Chú Tư cần người đi theo xe hàng. Giấy ghi là đồ khô. Tôi đứng cạnh cái thùng thì nghe tiếng ngáy.', text: 'Đường đi ba ngày, có ba chỗ hay bị cướp. Người gửi trả gấp đôi, kèm một điều kiện: không được mở thùng.', 
      todo: ['Đi cạnh xe trâu tới Bến Đá', 'Dẹp cây chắn đường, giữ xe khi sửa bánh', 'Chọn đường rừng hay đường sông']},
    {id: 'kinh', kind: 'trek', rank: 'B', star: 1, land: 'ho', title: 'Cụ Rùa Để Quên Đồ', from: 'Cụ Rùa', type: 'Tìm đồ', time: '3–4 phút', face: ['q', 'rua'],
      say: 'Cụ Rùa đi một vòng hồ, về thiếu ba món. Cụ tả được từng chỗ để quên, chỉ không nhớ tên chỗ.', text: 'Quanh hồ có sáu chỗ cụ hay ghé. Cụ tả chỗ nào thì tìm đúng chỗ đó.', 
      todo: ['Nghe Cụ Rùa tả chỗ để quên', 'Tìm đúng chỗ, lục lấy gậy, trà và kính', 'Mang về cho cụ']},
    {id: 'pho', kind: 'trek', rank: 'B', star: 1, land: 'mui', title: 'Tô Phở Còn Nóng', from: 'Bà Hai Chủ Quán', type: 'Giao hàng', time: '3 phút', face: ['f', 'gacden'],
      say: 'Bà Hai gửi tô phở cho ông Sáu gác đèn ngoài Mũi Gió. Đường xa mà gió lớn, đi chậm là phở nguội mất.', text: 'Bưng một tô phở đi hết con dốc ven biển. Gió làm phở nguội, bị đánh trúng thì đổ bớt. Dọc đường có bếp than của dân chài.', 
      todo: ['Bưng tô phở lên Mũi Gió', 'Ghé bếp than hâm nóng dọc đường', 'Đừng để ai đụng trúng làm đổ']},
    {id: 'vit', kind: 'trek', rank: 'B', star: 1, land: 'dong', title: 'Sáu Con Vịt Con', from: 'Bé Tí', type: 'Dắt đàn', time: '4 phút', face: ['t', 'vit'],
      say: 'Chuồng vịt nhà Bé Tí mở toang, sáu con vịt con chạy hết ra đồng. Phải tìm về trước khi tối.', text: 'Sáu con mới nở được mấy hôm, chưa biết đường về. Nghe động là chui vào lúa trốn.', 
      todo: ['Nghe tiếng cạp cạp, tìm đủ sáu con', 'Đi trước cho cả đàn theo sau', 'Dắt về chuồng, đếm lại cho đủ']},
    hunt('vua', 'A', 2, 'rung', 'vua', 'Rừng Có Vào Không Ra', 'Bà Hai Chủ Quán', 'Bà Hai mất ba xe gạo trong rừng. Không thấy xác xe, chỉ thấy vệt nhớt.', 'Ba xe gạo đi qua rừng, không xe nào ra. Trên đường có vệt nhớt to bằng cái ao.', 'Bà Hai đếm lại thì mất đúng tám mươi bao gạo.'),
    hunt('nhen', 'A', 2, 'rung', 'nhenchua', 'Thiên Ti Cổ Lâm', 'Thằng Bé Chăn Thú', 'Thằng Bé lùa mười hai con dê đi ăn, về không còn con nào. Nó nói trên cây toàn tơ.', 'Đàn dê chui vào bụi rồi không về. Trên cây toàn tơ.', 'Thằng Bé gọi cả buổi mà không nghe con dê nào kêu.'),
    hunt('cua', 'A', 2, 'dam', 'cua', 'Hắc Thủy Đàm', 'Cụ Rùa', 'Cụ Rùa báo dưới đầm có thứ gì húc vỡ đá, đêm nào cũng nghe. Cụ xin cái mai của nó.', 'Đêm nào cũng có con gì đó đi ngang đầm, sáng ra thì đá vỡ hết. Hình như nó có cái mai rất đẹp, đem về cho ta.', 'Nửa đêm qua Cụ Rùa lại nghe một tiếng rầm ngoài đầm.'),
    hunt('lo', 'A', 2, 'samac', 'lo', 'Lò Rèn Không Tắt', 'Cô Thợ Rèn', 'Cô Thợ Rèn nhờ tìm thầy cũ. Cô ấy dặn mang theo nước.', 'Ông là thầy cũ của tôi. Người ông nóng tới mức cháy cả đồng cát.', 'Có người đứng từ xa thấy một đốm đỏ đi qua đi lại trong cát.'),
    {id: 'tau', kind: 'trek', rank: 'A', star: 2, land: 'bien', title: 'Chuyến Tàu Bị Cướp Ba Lần', from: 'Hãng Tàu Hải Âu', type: 'Hộ tống tàu', time: '7 phút', face: ['f', 'noc'],
      say: 'Hãng Hải Âu thuê người đi theo tàu qua vịnh cướp biển. Hợp đồng ghi: giữ tàu, giữ khách, giữ một cái bánh kem.', text: 'Ba chuyến trước đều bị cướp chặn, ba cái bánh nát hết. Chuyến này phải giữ cho cái bánh còn nguyên. Người nhận sẽ tự tới lấy.', 
      todo: ['Dạo boong, nói chuyện với khách', 'Giữ boong và cái bánh kem', 'Bắn pháo, bắc ván, đánh qua tàu chúng']},
    {id: 'lang', kind: 'trek', rank: 'A', star: 2, land: 'lang', title: 'Ngôi Làng Không Ngủ', from: 'Trưởng Làng', type: 'Thủ làng', time: '7 phút', face: ['f', 'truonglang'],
      say: 'Làng Dưới cần người tới giữ làng ngay đêm nay. Rào trong làng bị húc đổ hết rồi.', text: 'Tối nào thú rừng cũng chạy ngang làng, húc đổ hết rào. Chưa ai biết chúng chạy vì cái gì.', 
      todo: ['Ban ngày gom gỗ, dựng rào, gài bẫy', 'Ban đêm giữ nhà chung', 'Tìm hiểu xem thú rừng chạy vì cái gì']},
    hunt('nghe', 'S', 3, 'dam', 'nghe', 'Bệ Đá Không Tượng', 'Người Lạc Đường', 'Người Lạc Đường ngồi nghỉ trên một pho tượng. Pho tượng đứng dậy đi.', 'Tôi tưởng là tượng nên leo lên lưng nó ngồi. Được một lúc thì nó đứng dậy.', 'Sáng nay bệ đá ngoài đầm lại trống, không ai thấy pho tượng đâu.'),
    hunt('tuong', 'S', 3, 'samac', 'tuongquan', 'Dạ Tuần Cổ Mộ', 'Bà Hai Chủ Quán', 'Đoàn buôn báo có một viên tướng đêm nào cũng đi vòng quanh đền. Theo sổ thì ông ta chết lâu rồi.', 'Đoàn buôn thấy một tướng cầm giáo đi vòng quanh đền, đêm nào cũng vậy.', 'Cổng đền mở sẵn, hình như bên trong có tiếng chân.'),
    {id: 'ham', kind: 'dungeon', rank: 'S', star: 3, title: 'U Minh Địa Lao', from: 'Cụ Rùa', type: 'Hầm ngục 3 tầng', time: '10–15 phút', face: ['q', 'tuongquan'],
      say: 'Cái hầm nằm ngay dưới quán này. Người thợ săn đầu tiên của Hội xuống đó, tới giờ chưa lên.', text: 'Ba tầng, ba trùm, phòng nào cũng khoá cửa khi có quái. Cụ Rùa chỉ xin mang về cuốn nhật ký.', 
      todo: ['Dọn từng phòng, tìm trùm của tầng', 'Nhặt trang nhật ký', 'Tự quyết dừng ở tầng nào']},
    // A job in several parts (saga.js). The card is a lie, and stays one until somebody has brought the truth home: then `name` and `truth` show.
    // seats: how many go, whoever is missing is found on the way. parts: the kind and the land of every part;
    // bare: nobody has a weapon there, nor a skill, until the script says something was found (tale.js: v.bare; explore.js: bare).
    // at: where one is then, soFar: what has happened up to there, for somebody who comes back to it (the gate, the notebook).
    {id: 'dao', kind: 'trek', rank: 'B', truth: 'X', seats: 4, star: 1, land: 'nhakhach', title: 'Kỳ Nghỉ Mát Miễn Phí', name: 'Chuyến Bay Không Khứ Hồi', from: 'Hãng Bay Mây Lành', type: 'Du lịch', time: '10–15 phút', long: '2–3 tiếng', face: ['f', 'phicong'], known: ['f', 'sao'],
      say: 'Việc nhẹ nhất tuần: ngủ khách sạn một đêm, ghi phiếu góp ý, rồi theo máy bay dã ngoại trông chừng hành khách.', text: 'Ghi phiếu góp ý về khách sạn, rồi tham gia chuyến bay dã ngoại và bảo vệ an toàn cho hành khách. Hãng bay bao ăn ở. Đi mấy người, mở phong bì ra đúng bấy nhiêu vé.', 
      todo: ['Ghi phiếu góp ý về khách sạn', 'Lên chuyến bay dã ngoại', 'Bảo vệ an toàn cho hành khách'],
      truths: ['Đi được rồi, sao sáng ra vẫn ở phòng số 4?', 'Ai trám lại lỗ bấm trên vé mỗi đêm?', 'Hai mươi người đó giờ ở đâu?'],
      parts: [
        {kind: 'trek', land: 'nhakhach', bare: 1, part: 'Phòng Số 4', at: 'trong phòng số 4', 
          soFar: 'Bạn nhận việc ghi phiếu góp ý về khách sạn, rồi theo chuyến bay dã ngoại bảo vệ hành khách. Bước qua cổng thì tỉnh dậy trong phòng số 4.'},
        {kind: 'trek', land: 'maybay', bare: 1, part: 'Chuyến 07', at: 'trên chuyến bay 07', 
          soFar: 'Khách sạn không có lối ra, ngoài cửa có người canh. Tờ nhiệm vụ hoá tím: nhiệm vụ là về được tới nhà. Cả đội ngủ mê rồi bị đưa đi trong đêm.'},
        {kind: 'drop', land: 'dao', bare: 1, part: 'Bốn Chỗ', at: 'trên đảo', 
          soFar: 'Máy bay không có người lái. Cái thùng trong khoang hàng ngày nào cũng nổ lúc 18:06, vì có người muốn máy bay rơi. Cả đội mở cửa sau, nhảy dù xuống đảo.'},
        {kind: 'trek', land: 'thaploa', part: 'Tháp Loa', at: 'ở bến thuyền', 
          soFar: 'Loa trên đảo nói thuyền chỉ có bốn chỗ, nên năm đội bắn nhau để giành. Tiếng nói đó là băng thu sẵn. Cả đội đi theo dây loa tìm ra chỗ phát.'},
        {kind: 'trek', land: 'khachsan', part: 'Bảy Giờ Sáng', at: 'trong khách sạn Mây Lành', 
          soFar: 'Thuyền chạy năm chuyến, chở đủ hai mươi khách đi rồi. Cả đội bước qua cổng để về Hội, vậy mà lại tỉnh dậy ở phòng số 4, bảy giờ sáng ngày 7 tháng 7.'},
        {kind: 'trek', land: 'dao6', part: 'Hòn Đảo, Bảy Năm Sau', at: 'ngoài vách đá, bảy năm sau', 
          soFar: 'Người trám vé mỗi đêm là ông Lâm, cơ trưởng chuyến 07. Ông giữ hai mươi người trong một ngày vì tin rằng họ đã chết. Dưới phòng số 6 có đường hầm, dẫn ra hòn đảo bảy năm sau.'},
        {kind: 'trek', land: 'sang', bare: 1, part: 'Buổi Sáng Cuối Cùng', at: 'trong khách sạn, sáng ngày 7 tháng 7', 
          soFar: 'Hai mươi người vẫn còn sống. Họ kẹt lại vì chuyến 07 chưa bao giờ hạ cánh. Ông Lâm chịu lái lại chuyến đó. Trước hết phải gọi mọi người dậy và nói cho họ biết sự thật.'},
        {kind: 'trek', land: 'maybay', bare: 1, part: 'Hạ Cánh', at: 'trên chuyến 07, ông Lâm cầm lái', 
          soFar: 'Khách đã nghe hết sự thật và tự bước lên máy bay. Ông Lâm ngồi vào ghế lái. Phải đẩy cái thùng xuống biển trước 18:06, rồi đưa chuyến 07 hạ cánh.'}]},
    {id: 'phu', kind: 'trek', rank: 'S', star: 3, land: 'phu', title: 'Món Nợ Không Trả Hết', from: 'Không ai dám nhận là người nhờ', type: 'Đột nhập', time: '6 phút', face: ['f', 'linh'],
      say: 'Việc này tôi chỉ dám đọc nhỏ thôi. Phủ Bá Hộ giữ một cuốn sổ nợ, người cả vùng này đều bị ghi tên trong đó.', text: 'Tường cao, lính cầm đèn đi tuần cả đêm. Vào bằng cửa sau, lấy cuốn sổ, ra trước khi trời sáng.', 
      todo: ['Né ánh đèn của lính tuần', 'Lấy chìa khoá, mở phòng sách', 'Mang sổ ra. Bị thấy thì cả phủ thức']},
    {id: 'guong', kind: 'trek', rank: 'X', star: 3, land: 'guong', title: 'Kính Trung Hội Quán', from: '…', type: 'Bí mật', time: '8 phút', face: ['f', 'man'], shade: true,
      say: 'Tờ nhiệm vụ này không phải tôi viết. Vậy mà nhìn kỹ thì đúng là chữ của tôi.', text: 'Ba mảnh thư tím ghép lại thành một tờ nhiệm vụ. Người nhờ ký tên Mận. Ngày ghi trên thư là ngày mai.', 
      todo: ['Bước vào một Hội giống hệt, chỉ khác là vắng', 'Gặp bóng của từng tướng', 'Đưa người viết thư về']}
  ];
  // The opening of the game: a brother and a sister at supper are called up by a voice under the floor, and land in a school for beginners
  // (school.js), where the game shows how it is played. It is never on the desk of Cô Mận: the first way into the hall leads through it, and the
  // main screen has a button for it (app.js: openOpening). Two seats, and both are taken: red is the brother, green the sister, whoever nobody plays is played by the machine.
  const OPENING = {id: 'nhapmon', kind: 'trek', rank: 'E', star: 1, opening: true, pair: ['red', 'green'], seats: 2, land: 'tuoitho', title: 'Hầm Nhập Môn', from: 'Mở đầu', type: 'Học chơi', time: '25–35 phút', face: ['h', 'red'],
    say: 'Chuyện của Nam và Út, trước khi hai người đó tới Hội.', text: 'Mười hai năm trước, ba má của Nam và Út ra bến rồi không về nữa. Tối nay, trong phòng trọ của hai anh em, có người gõ dưới sàn nhà, kêu cứu.',
    todo: ['Tìm người đang gõ dưới sàn', 'Thắp đèn đủ chín gian trong Hầm Nhập Môn', 'Theo xe chú Tư về Quán Trọ Miệng Hầm'],
    parts: [{kind: 'trek', land: 'tuoitho', part: 1, at: 'Hồi còn ở quê', soFar: 'Hồi còn ở quê, Nam mười hai tuổi, Út lên năm.'}, {kind: 'trek', land: 'nhatro', part: 2, at: 'Trong phòng trọ', soFar: 'Mười hai năm sau đêm ba má mất tích, hai anh em ở trọ trên thành phố.'}, {kind: 'trek', land: 'nhapmon', part: 3, at: 'Trong Hầm Nhập Môn', soFar: 'Hai anh em đã có hai khẩu súng gỗ, đang thắp đèn từng gian để tìm người gõ vách.'}, {kind: 'trek', land: 'quandem', part: 4, at: 'Ở Quán Trọ Miệng Hầm', soFar: 'Hai anh em đã qua Cửa I. Đồng hồ trên tay đang chạy, còn tám cửa nữa mới về được nhà.'}]};
  // The long, dark story of the same two, for later: a trial one takes at the desk and meets behind the gate. A slip without a name has hung
  // there for nine nights; the gate opens on a night train, and whoever lies down and sleeps there is fetched by a bus that nobody drives.
  // Frightening and full of puzzles, so nobody is sent into it: its card hangs under the others once somebody has done a few jobs (dark).
  const NIGHT = {id: 'mo', kind: 'trek', rank: 'A', star: 2, pair: ['red', 'green'], seats: 2, land: 'xesuong', title: 'Chuyến Xe Không Điểm Đến', from: 'không ghi tên', type: 'Kinh dị, giải đố', time: '25–35 phút', face: ['h', 'green'],
    say: 'Tờ này treo chín đêm rồi mà chưa ai dám nhận: “Giường số 09, có đứa nhỏ kêu.” Hai đứa nghĩ kỹ rồi hãy nhận.', text: 'Tờ giấy dặn qua cổng thì lên tàu đêm, nằm ngủ một giấc, sẽ có xe tới đón. Không ghi xe chạy đi đâu, cũng không ghi ai nhờ.',
    todo: ['Qua cổng, lên chuyến tàu đêm', 'Tìm đứa nhỏ ở giường số 09', 'Sống sót tới sáng'],
    parts: [{kind: 'trek', land: 'xesuong', part: 1, at: 'Trên xe', soFar: 'Hai anh em đang ở trên chuyến xe trong sương.'}, {kind: 'trek', land: 'yvien', part: 2, at: 'Trong Dạ Vọng Y Viện', soFar: 'Xe dừng trước một bệnh viện bỏ hoang. Bảy người đã xuống, sáu giờ sáng cửa mới mở.'}, {kind: 'trek', land: 'bensuong', part: 3, at: 'Ở bến', soFar: 'Trời sáng rồi. Chuyến xe về tới Bến Tàn Canh, đủ mười ba người.'}]};
  // The stories about two people of their own: whoever plays them is one of the two. Not in LIST: neither is a job of the day.
  const PAIR = [OPENING, NIGHT];
  const NIGHT_AFTER = 3, dark = G => !!(G?.all || G?.count?.mo || G?.saga?.mo) || Object.entries(G?.count || {}).reduce((n, [id, k]) => n + (id === OPENING.id ? 0 : k), 0) >= NIGHT_AFTER;
  const get = id => LIST.find(q => q.id === id) || PAIR.find(q => q.id === id) || null;
  // One part of a job in several parts, as if it were a job of its own; a job in one piece is itself.
  const at = (id, n = 0) => { const q = get(id); if (!q?.parts) return q; const k = Math.max(0, Math.min(q.parts.length - 1, n | 0)); return {...q, ...q.parts[k], ch: k}; };
  // A job with another face: how it looks to somebody who has been there and brought the truth home (G: journey.guild).
  const seen = (id, G) => { const q = get(id); return q?.truth && G?.count?.[id] ? {...q, title: q.name, rank: q.truth, face: q.known || q.face, type: 'Đã phá', time: q.long || q.time, todo: q.truths, bared: true} : q; };
  const seatsOf = id => Math.max(get(id)?.seats || 1, needOf(id));
  const needOf = id => { const q = get(id); return q && !q.pair ? RANKS[q.rank].need : 1; };   // the other of the two comes along without being asked
  // Two of every rank a day, never two hunts at one rank (B has none: only light work). Same day, same board.
  function today(date = new Date()) {
    let r = (date.getFullYear() * 372 + date.getMonth() * 31 + date.getDate()) >>> 0;
    const next = () => { r = (Math.imul(r ^ r >>> 15, 2246822519) + 1013904223) >>> 0; r ^= r >>> 13; return (r >>> 0) / 4294967296; };
    for (let k = 0; k < 5; k++) next();
    const pull = l => l.splice(Math.floor(next() * l.length), 1)[0];
    return ['B', 'A', 'S'].flatMap(rank => {
      const all = LIST.filter(q => q.rank === rank), story = all.filter(q => q.kind !== 'hunt'), hunts = all.filter(q => q.kind === 'hunt');
      const one = pull(story), two = !hunts.length || next() < 0.5 && story.length ? pull(story) : pull(hunts);
      return [one.id, two.id];
    });
  }
  // What hangs on the board for somebody: today's jobs, and a story in parts stays up until it is told to the end.
  const board = (G, date = new Date()) => {
    const l = today(date);
    for (const q of LIST) if (q.parts && !G?.count?.[q.id] && !l.includes(q.id)) l[l.findIndex(id => get(id).rank === q.rank)] = q.id;
    return l;
  };
  const DAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const dayName = (d = new Date()) => DAYS[d.getDay()] + ', ' + d.getDate() + '/' + (d.getMonth() + 1);
  const stamp = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  // Three pieces of the purple letter: each lies in another kind of trip.
  const SHARDS = {nhot: 'trong hũ mứt thứ ba', kinh: 'dưới đáy cái giếng', tau: 'trong giỏ len của bà cụ', ham: 'giữa trang nhật ký', dao: 'sau một bức tranh biển', xe: 'dưới đáy thùng', lang: 'treo trên cổng làng', phu: 'kẹp trong sổ nợ'};
  // What Cô Mận says when you are back, by what you decided there (tale.js: v.way).
  // The diary: what the two of the opening have before them, once they are through the first door (gates.js). The second one is not built yet, and the line says so.
  const diary = G => G?.mo === 'xong' ? ['Qua Xưởng Bờ Kênh. Còn tám cửa nữa', 'Cửa II chưa mở'] : [];
  const BACK = {
    mo: {that: 'Cô ở ngọn đèn thứ sáu gửi lời cảm ơn hai đứa đã nói thật. Tối nay cô ấy tắt đèn đi ngủ rồi.', cho: 'Đám Vong Âm ngoài cầu tàu tan hết rồi. Cô ở ngọn đèn thứ sáu cũng không còn gọi nữa.'},
    vua: {chia: 'Bà Hai nhận lại được hai xe gạo, còn thiếu một xe. Tôi hỏi có bắt đền không thì bà nói khỏi.', het: 'Gạo về đủ tám mươi bao rồi. Bà Hai nói tháng này cả Hội khỏi trả tiền cơm.'}, nhot: {tra: 'Vậy là nó về với mẹ rồi. Sổ của tôi cũng khô rồi.', giu: 'Nó ở lại Hội à? Vậy tháng này tôi mua thêm giấy thấm.'},
    kinh: {that: 'Cụ Rùa xin tôi sợi dây để đeo kính. Chuyện đó cụ kể lại ba lần rồi.', gia: 'Cụ Rùa khen bạn tinh mắt. Tôi thấy bạn nín cười nên không hỏi thêm.'}, pho: {an: 'Ông Sáu gửi trả cái tô, rửa sạch rồi. Trong tô có con ốc biển, chắc là cho bạn.', ve: 'Đèn ngoài Mũi Gió sáng lại rồi. Đứng ở cửa sổ này cũng thấy.'},
    vit: {coc: 'Bé Tí nói chuồng nhà nó có một con vịt biết bắt ruồi. Tôi chưa hỏi thêm.', ao: 'Đêm qua ngoài ao có tiếng cóc kêu ồm ộp. Bé Tí nói mấy con vịt cũng chạy ra đó chơi với nó.'},
    xe: {mo: 'Chú Tư kể hết rồi. Trong sổ tôi ghi: hàng khô, thất lạc dọc đường.', giao: 'Phần của Hội thì đủ. Chú Tư không nhận tiền chuyến đó, ngồi nhìn vết cào trên nóc xe cả buổi.'}, nhen: {to: 'Dê về đủ mười hai con rồi. Con nào cũng dính tơ, Thằng Bé ngồi gỡ từ sáng tới giờ.', cat: 'Đường rừng thông rồi. Thằng Bé gửi lời cảm ơn.'},
    cua: {va: 'Cụ Rùa ra đầm phơi nắng với con cua đó. Tôi làm ở đây lâu rồi, giờ mới thấy cụ có bạn.', mai: 'Cái mai treo lên rồi. Cụ Rùa nhìn một lúc rồi đi vào, không nói gì.'}, lo: {ve: 'Hai thầy trò trong xưởng cãi nhau từ sáng. Búa thì vẫn gõ đều.', gieng: 'Cô Thợ Rèn nhận được cái gàu rồi. Cô ấy treo ngay đầu giường.'},
    tau: {tra: 'Thuyền Trưởng Cá Nóc gửi thư cảm ơn. Thư sai chính tả chín chỗ, nhưng tôi đọc vẫn hiểu.', bat: 'Hãng Hải Âu trả đủ tiền, gửi kèm nửa ổ bánh kem. Tôi để trên bàn cho cả Hội.'}, lang: {mo: 'Trưởng Làng gửi một rổ khoai. Hai củ có dấu răng thú, ông dặn cứ để nguyên.', dong: 'Làng Dưới giữ được rồi. Mà họ báo là đêm nào cũng còn nghe tiếng chân đi ngoài rào.'},
    nghe: {nghi: 'Người Lạc Đường nói pho tượng đó cười. Tôi ghi lại đúng như vậy.', cong: 'Khách qua đầm báo ở đó có người gác cổng, chào hỏi đàng hoàng.'}, tuong: {gac: 'Bạn thức cả đêm rồi. Đi ngủ đi, sổ để tôi ghi.', chuong: 'Đêm qua cái chuông tự kêu một tiếng. Cụ Rùa ra xem, tới giờ cụ vẫn còn ngồi ngoài đó.'},
    ham: {len: 'Về được là tốt rồi. Cụ Rùa đang đọc cuốn nhật ký, đọc lại lần thứ ba.', day: 'Cụ Rùa mời cả Hội uống trà. Cụ rót dư một chén để dành cho ai đó, bạn đừng ngồi vào chỗ ấy.'}, dao: {that: 'Bảy năm trước, lá thư “Cứu chúng tôi” có tới bàn này. Tôi tưởng là đùa nên cất đi, lỗi đó của tôi. Hai mươi người, ai cũng ghé qua đây ăn một tô phở rồi mới về nhà.', bon: 'Về rồi à? Tôi hỏi ai cũng nói không nhớ gì. Sáng nay lại có một phong bì vé, giống hệt phong bì trước.', im: 'Bạn về mà không kể gì hết, vậy là chưa xong rồi. Phong bì của hãng bay vẫn nằm trên bàn, chờ bạn cầm lại.'},
    phu: {dot: 'Phủ Bá Hộ báo là cháy mất cuốn sổ nợ. Sáng nay chợ đông hơn mọi ngày, hình như ai cũng nghe tin rồi.', mang: 'Cuốn sổ nợ tôi cất vào ngăn có khoá rồi. Tôi mới xem cái bìa thôi, chưa dám mở ra đọc.'}, guong: {dem: 'Từ nay bàn này có hai người. Tôi trực ngày, cô ấy trực đêm.', o: 'Đêm qua tôi nghe trong gương có tiếng đọc nhiệm vụ. Có lẽ là cô ấy, mà cô ấy đọc còn rõ hơn tôi.'}
  };
  // Where two jobs turn out to be one story: [one, the other, what Cô Mận writes in her notebook once both are
  // done]. The thread is always really there, in both trips, in something one can see or hear; the jobs come
  // in any order, so the notebook is what ties it. The whole web: prototypes/hoi-tho-san/truyen/the-gioi.md
  const THREADS = [
    ['nhot', 'phu', 'Hũ mứt nhớt là hàng Phủ Bá Hộ đặt, cho lính ăn khỏi nhớ nhà. Vì vậy cả đám lính quên về ăn cơm.'],
    ['nhot', 'vua', 'Con nhớt nuốt xe gạo là mẹ của Bé Nhớt. Bà nuốt cả xóm vào bụng để giấu, nên phải kiếm gạo nuôi cả xóm.'],
    ['xe', 'phu', 'Con dấu trên giấy giao hàng của Chú Tư là dấu Phủ Bá Hộ. Phủ gom nghê canh cổng: cổng nào hết nghê thì sương vào.'],
    ['xe', 'nghe', 'Nghê Con trong thùng lớn lên sẽ làm việc của Nghê Đá: ngồi trước cổng, không cho sương vào nhà.'],
    ['kinh', 'tuong', 'Chén trà trước thềm đền là của Cụ Rùa. Cụ đi vòng hồ là để ghé đó, rồi quên mất.'],
    ['kinh', 'ham', 'Cái giếng cũ bên hồ thông xuống đáy hầm. Chiều nào Cụ Rùa cũng cúi xuống đó, gọi một cái tên.'],
    ['pho', 'tau', 'Đám cướp đói ngoài Mũi Gió là lính của Cá Nóc. Thuyền trưởng mải đi tìm bản đồ, quên phát cơm.'],
    ['pho', 'dao', 'Đêm nào ông Sáu cũng chừa một vòng đèn cho chiếc máy bay mất tích. Thuyền trong sương nhờ ngọn đèn đó mà tìm được bờ.'],
    ['vit', 'lang', 'Bữa đó Bé Tí mở cửa chuồng vịt là để tìm chỗ giấu một con Bọ Húc Con bị phỏng chân.'],
    ['lang', 'vua', 'Rừng bị đốt, không còn trái nào. Vì vậy Vua Nhớt mới ra đường chặn xe gạo.'],
    ['lang', 'phu', 'Phủ đốt rừng, thú chạy, rào làng đổ, rồi phủ cho làng vay tiền dựng rào. Nợ bắt đầu từ đó.'],
    ['nhen', 'dao', 'Sương ở bìa rừng với sương trên đảo là một. Dê đứng trong đó quên đường về, người cũng quên.'],
    ['cua', 'nghe', 'Hòn đá phẳng của Cua Đá vốn là chân cột cái cổng Nghê Đá canh. Cụ Rùa gánh ra trả lại rồi.'],
    ['lo', 'phu', 'Bốn sợi xích trong phủ do thầy của Cô Thợ Rèn rèn. Ông cố ý làm cho một người thì mở không nổi.'],
    ['tau', 'phu', 'Bản đồ của Cá Nóc là đồ phủ xiết nợ, đem ra chợ bán ba đồng.'],
    ['tuong', 'ham', 'Ông tướng ra ngoài đi dạo được là nhờ có người gác thay dưới đáy hầm. Đêm nào người đó cũng báo lên một tiếng: còn thức.'],
    ['dao', 'phu', 'Máy bay được mua bảo hiểm để rơi, phi công được trả bạc để quên. Cả hai khoản đều ghi trong cuốn sổ nợ.'],
    ['dao', 'guong', 'Lá thư “Cứu chúng tôi” tôi cất vào ngăn thư đùa. Bên kia gương có người đọc nó mỗi ngày, suốt bảy năm.'],
    ['ham', 'guong', 'Dưới đáy hầm có người trả lời, bên kia gương có người đọc. Nhờ hai người đó mà sương chưa lên tới Hội.'],
    ['phu', 'guong', 'Phủ giàu lên nhờ sương: sương tới đâu, người ta quên mình đã trả nợ tới đó. Thư có người trả lời thì sương tan.']
  ];
  const threads = G => THREADS.filter(([a, b]) => a in (G?.ways || {}) && b in (G?.ways || {}));
  // What stays on the shelf of the hall afterwards: a word for it, by quest and answer.
  const KEEP = {vua: 'Hũ mứt dính nhớt', nhot: 'Cái lá đội đầu của Bé Nhớt', xe: 'Ổ khoá của cái thùng', kinh: 'Gói trà sen của Cụ Rùa', pho: 'Con ốc biển của ông gác đèn', vit: 'Cái chuông gọi vịt', nhen: 'Cuộn tơ ấm', cua: 'Hòn đá phẳng', lo: 'Cái gàu múc nước', tau: 'Mũ thuyền trưởng', lang: 'Củ khoai có dấu răng', nghe: 'Cái chổi quét lá', tuong: 'Cái chuông gác đêm', ham: 'Cuốn nhật ký', dao: 'Bức tranh biển', phu: 'Tàn tro của sổ nợ', guong: 'Mảnh gương tím', mo: 'Cái bánh quy của Đậu'};
  // The rules of a trip: which class runs it (engine.js asks).
  const rulesOf = (id, part = 0) => { const q = at(id, part); return !q ? globalThis.Dungeon : q.kind === 'hunt' ? globalThis.Hunt : q.kind === 'trek' ? globalThis.Trek : globalThis.Dungeon; };
  globalThis.Quests = {RANKS, PARTY, KINDS, LIST, OPENING, NIGHT, PAIR, dark, diary, SHARDS, BACK, KEEP, THREADS, threads, NEED: 3, get, at, seen, seatsOf, board, needOf, today, dayName, stamp, rulesOf};
})();
