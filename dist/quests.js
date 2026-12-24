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
    B: {name: 'Cấp B', color: '#5fd35a', gate: ['#14532d', '#23883f', '#4fce5a', '#c4ffb8'], word: 'cổng xanh lá', pay: 16, need: 1},
    A: {name: 'Cấp A', color: '#4fb4ff', gate: ['#173f86', '#2368c8', '#4fa4ff', '#c2e4ff'], word: 'cổng xanh dương', pay: 30, need: 2},
    S: {name: 'Cấp S', color: '#ff5a4a', gate: ['#6b1020', '#b3202c', '#ff4a3d', '#ffc7ae'], word: 'cổng đỏ', pay: 45, need: 4},
    X: {name: 'Bí Mật', color: '#c08bff', gate: ['#32106a', '#6a2cb8', '#a95cff', '#ead6ff'], word: 'cổng tím', pay: 60, need: 4}
  };
  const KINDS = {hunt: 'Săn trùm', trek: 'Chuyến kể', dungeon: 'Hầm ngục', drop: 'Sinh tồn'};
  // say: how Cô Mận reads it out. type: the words on the seal. todo: three lines on the card.
  const hunt = (id, rank, star, land, boss, title, from, say, text, hint) => ({id, kind: 'hunt', rank, star, land, boss, title, from, say, text, hint, type: 'Săn trùm', time: '4–8 phút',
    todo: ['Tìm 3 dấu vết để biết nó ở đâu', 'Đánh lén lúc nó ngủ hay uống nước', 'Nó chạy thì đuổi, dụ nó giẫm bẫy']});
  const LIST = [
    {id: 'nhot', kind: 'trek', rank: 'B', star: 1, land: 'nhot', title: 'Nhớt Con Lạc Mẹ', from: 'Một con nhớt bé tí trên bàn', type: 'Thế giới lạ', time: '5 phút', face: ['t', 'nhotcon'],
      say: 'Sáng nay có một bé nhớt ngồi khóc trên bàn em. Ướt hết sổ.', text: 'Xứ Nhớt nằm bên kia hồ mứt. Ở đó ai cũng mềm, cũng nảy, và dạo này cứ mất tích dần.', hint: 'Hai con nhớt đứng gần nhau sẽ gộp làm một. Tách chúng ra!',
      todo: ['Dắt Bé Nhớt qua xứ lạ, có nấm nảy bay qua sông', 'Phá hũ mứt, thả nhớt bị nhốt', 'Tìm mẹ của Bé']},
    {id: 'xe', kind: 'trek', rank: 'B', star: 1, land: 'duong', title: 'Chuyến Hàng Biết Ngáy', from: 'Chú Tư Xe Trâu', type: 'Hộ tống', time: '6 phút', face: ['f', 'chutu'],
      say: 'Chú Tư chở một cái thùng. Chú thề là thùng đồ khô, mà em nghe nó ngáy.', text: 'Đường ba ngày, cướp ba chỗ. Người gửi trả gấp đôi, với một điều kiện: không được mở thùng.', hint: 'Xe chỉ đi khi có người ở gần. Có biến thì xe dừng.',
      todo: ['Đi cạnh xe trâu tới Bến Đá', 'Dẹp cây chắn đường, giữ xe khi sửa bánh', 'Chọn đường rừng hay đường sông']},
    {id: 'kinh', kind: 'trek', rank: 'B', star: 1, land: 'ho', title: 'Cụ Rùa Để Quên Đồ', from: 'Cụ Rùa', type: 'Tìm đồ', time: '3–4 phút', face: ['q', 'rua'],
      say: 'Cụ Rùa đi dạo một vòng hồ, về tới nơi thì mất ba món. Cụ nhớ rõ chỗ để, mà không nhớ tên chỗ đó.', text: 'Một vòng hồ, sáu chỗ cụ hay ghé. Cụ tả chỗ nào thì mình tới đúng chỗ đó mà lục.', hint: 'Đọc kỹ lời cụ tả rồi nhìn quanh. Lục nhầm cũng không sao, đôi khi còn vui.',
      todo: ['Nghe Cụ Rùa tả chỗ để quên', 'Tìm đúng chỗ, lục lấy gậy, trà và kính', 'Mang về cho cụ']},
    {id: 'pho', kind: 'trek', rank: 'B', star: 1, land: 'mui', title: 'Tô Phở Còn Nóng', from: 'Bà Hai Chủ Quán', type: 'Giao hàng', time: '3 phút', face: ['f', 'gacden'],
      say: 'Bà Hai nấu một tô phở cho ông gác đèn ngoài Mũi Gió. Đường thì xa, mà phở thì nguội nhanh lắm.', text: 'Bưng một tô phở đi hết con dốc ven biển. Gió làm nguội, ăn đòn thì sánh ra ngoài. Dọc đường có bếp than của dân chài.', hint: 'Đừng đánh nhau cho ham. Ghé bếp than là phở nóng lại.',
      todo: ['Bưng tô phở lên Mũi Gió', 'Ghé bếp than hâm nóng dọc đường', 'Đừng để ai đụng trúng làm đổ']},
    {id: 'vit', kind: 'trek', rank: 'B', star: 1, land: 'dong', title: 'Sáu Con Vịt Con', from: 'Bé Tí', type: 'Dắt đàn', time: '4 phút', face: ['t', 'vit'],
      say: 'Sổng chuồng rồi! Sáu con vịt con chạy tứ tung ngoài đồng. Trời thì sắp tối.', text: 'Vịt con nghe động là chui vào bụi. Đứng yên nghe tiếng cạp cạp thì biết nó ở đâu. Con nào thấy mình thì con đó đi theo.', hint: 'Vịt sợ quái. Dẹp quái trước rồi hãy dắt đàn đi qua.',
      todo: ['Nghe tiếng cạp cạp, tìm đủ sáu con', 'Đi trước cho cả đàn theo sau', 'Dắt về chuồng, đếm lại cho đủ']},
    hunt('vua', 'A', 2, 'rung', 'vua', 'Con Nhớt Nuốt Xe Hàng', 'Bà Hai Chủ Quán', 'Ba xe gạo vào rừng, không xe nào ra.', 'Ba xe gạo đi qua rừng, không xe nào ra. Chỉ thấy vệt nhớt to bằng cái ao.', 'Nó hay ra hồ uống nước.'),
    hunt('nhen', 'A', 2, 'rung', 'nhenchua', 'Tơ Giăng Kín Lối', 'Thằng Bé Chăn Thú', 'Đàn dê vào bụi rồi không về. Trên cây toàn tơ.', 'Đàn dê chui vào bụi rồi không về. Trên cây toàn tơ.', 'Lúc bà ta treo mình, phá hết chốt tơ dưới đất.'),
    hunt('cua', 'A', 2, 'dam', 'cua', 'Tiếng Động Dưới Đầm', 'Cụ Rùa', 'Cụ Rùa nói dưới đầm có thứ húc vỡ đá mỗi đêm.', 'Có thứ gì đi ngang đầm mỗi đêm, sáng ra đá vỡ tan. Mai nó đẹp lắm, đem về đây.', 'Né cho nó đâm đầu vào đá.'),
    hunt('lo', 'A', 2, 'samac', 'lo', 'Ông Thợ Không Chịu Nguội', 'Cô Thợ Rèn', 'Cô Thợ Rèn nhờ tìm thầy cũ. Cô ấy dặn: mang theo nước.', 'Thầy cũ của tôi. Lửa trong người ổng cháy cả đồng cát rồi.', 'Lão đỏ rực thì dụ lão đạp xuống nước.'),
    {id: 'tau', kind: 'trek', rank: 'A', star: 2, land: 'bien', title: 'Hộ Tống Tàu Hải Âu', from: 'Hãng Tàu Hải Âu', type: 'Hộ tống tàu', time: '7 phút', face: ['f', 'noc'],
      say: 'Hãng Hải Âu mướn mình đi theo tàu qua vịnh cướp biển. Có nhạc, có khách, có cái bánh kem ba tầng.', text: 'Ba chuyến trước đều bị cướp chặn, ba cái bánh nát bét. Chuyến này giữ tàu, giữ khách, giữ luôn cái bánh. Người nhận sẽ tự tới lấy.', hint: 'Đứng gần cái bánh. Cướp biển hảo ngọt lắm.',
      todo: ['Dạo boong, nói chuyện với khách', 'Giữ boong và cái bánh kem', 'Bắn pháo, bắc ván, đánh qua tàu chúng']},
    {id: 'lang', kind: 'trek', rank: 'A', star: 2, land: 'lang', title: 'Đêm Ở Làng Dưới', from: 'Trưởng Làng', type: 'Thủ làng', time: '7 phút', face: ['f', 'truonglang'],
      say: 'Làng Dưới xin người giữ làng một đêm. Đúng một đêm thôi. Đêm nay.', text: 'Mỗi tối thú rừng chạy ngang làng như chạy giặc, húc đổ hết rào. Không ai biết chúng chạy cái gì.', hint: 'Gỗ có hạn. Rào cửa nào quái đông nhất trước.',
      todo: ['Ban ngày gom gỗ, dựng rào, gài bẫy', 'Ban đêm giữ nhà chung', 'Sáng ra mới biết ai là giặc']},
    hunt('nghe', 'S', 3, 'dam', 'nghe', 'Tượng Đá Biết Đi', 'Người Lạc Đường', 'Có người ngồi nghỉ trên một pho tượng. Rồi pho tượng đứng dậy.', 'Tôi ngồi nghỉ trên lưng nó. Rồi nó đứng dậy.', 'Nó hóa đá thì đánh thật nhiều nhát.'),
    hunt('tuong', 'S', 3, 'samac', 'tuongquan', 'Người Canh Mộ', 'Bà Hai Chủ Quán', 'Một viên tướng đi vòng quanh đền, đêm nào cũng vậy. Ông ta chết lâu rồi.', 'Đoàn buôn thấy một tướng cầm giáo đi vòng quanh đền, đêm nào cũng vậy.', 'Hắn thủ thế thì ngừng đánh, chờ hắn hạ giáo.'),
    {id: 'ham', kind: 'dungeon', rank: 'S', star: 3, title: 'Xuống Tận Đáy', from: 'Cụ Rùa', type: 'Hầm ngục 3 tầng', time: '10–15 phút', face: ['q', 'tuongquan'],
      say: 'Cái hầm dưới chân mình đây này. Người thợ săn đầu tiên của Hội xuống đó, chưa lên.', text: 'Ba tầng, ba trùm, phòng nào cũng khoá cửa khi có quái. Cụ Rùa chỉ xin mang về cuốn nhật ký.', hint: 'Mỗi tầng xong đều được chọn: lên, hay xuống tiếp.',
      todo: ['Dọn từng phòng, tìm trùm của tầng', 'Nhặt trang nhật ký', 'Tự quyết dừng ở tầng nào']},
    // A job in several parts (saga.js). The card is a lie, and stays one until somebody has brought the truth home: then `name` and `truth` show.
    // seats: how many go, whoever is missing is found on the way. parts: the kind and the land of every chapter.
    {id: 'dao', kind: 'trek', rank: 'B', truth: 'X', seats: 4, star: 1, land: 'nhakhach', title: 'Kỳ Nghỉ Mát Miễn Phí', name: 'Chuyến Bay 07', from: 'Hãng Bay Mây Lành', type: 'Du lịch', time: '10–15 phút', face: ['f', 'phicong'], known: ['f', 'sao'],
      say: 'Việc này nhẹ nhất tuần nè! Ngủ một đêm nhà khách, bay ngắm biển, rồi ghi phiếu góp ý. Trên vé có ai viết tay: “Đi cho đẹp nhé”. Dễ thương ghê.', text: 'Hãng bay nhỏ mời khách đi thử đường bay mới. Đi mấy người, mở phong bì ra là đúng bấy nhiêu vé, bao ăn ngủ. Không cần mang vũ khí, họ ghi rõ như vậy.', hint: 'Thấy gì lạ thì lại gần xem. Nghỉ mát mà, cứ từ từ.',
      todo: ['Ngủ cho ngon ở nhà khách', 'Ngắm biển', 'Ghi phiếu góp ý cho hãng bay'],
      truths: ['Bảy dòng trong sổ, dòng nào cũng một ngày', 'Hai mươi khách, một thuyền bốn chỗ', 'Ai là người dư?'],
      parts: [
        {kind: 'trek', land: 'nhakhach', part: 'Phòng Số 4', hint: 'Cửa sổ, khăn ấm, sổ khách. Rồi nhìn kỹ lại lần nữa.'},
        {kind: 'trek', land: 'maybay', part: 'Chuyến 07', hint: 'Đèn của người soát vé chỉ tìm ai rời ghế.'},
        {kind: 'drop', land: 'dao', part: 'Bốn Chỗ', hint: 'Đi tìm câu trả lời, đừng đi tìm người để đánh.'},
        {kind: 'trek', land: 'thaploa', part: 'Tháp Loa', hint: 'Muốn người ta nghe thì phải nói đúng điều có thật.'}]},
    {id: 'phu', kind: 'trek', rank: 'S', star: 3, land: 'phu', title: 'Cuốn Sổ Nợ', from: 'Không ai dám nhận là người nhờ', type: 'Đột nhập', time: '6 phút', face: ['f', 'linh'],
      say: 'Việc này em đọc nhỏ thôi. Phủ Bá Hộ có một cuốn sổ, cả vùng đều có tên trong đó.', text: 'Phủ kín cổng cao tường, lính cầm đèn đi tuần cả đêm. Vào bằng cửa sau, lấy cuốn sổ, ra trước khi trời sáng.', hint: 'Đi trong bóng tối, nấp sau chậu cây. Đánh từ sau lưng là hạ ngay.',
      todo: ['Né ánh đèn của lính tuần', 'Lấy chìa khoá, mở phòng sách', 'Mang sổ ra. Bị thấy thì cả phủ thức']},
    {id: 'guong', kind: 'trek', rank: 'X', star: 3, land: 'guong', title: 'Hội Ở Bên Kia', from: '…', type: 'Bí mật', time: '8 phút', face: ['f', 'man'], shade: true,
      say: 'Lá này… không phải em viết. Mà đúng là chữ của em.', text: 'Ba mảnh thư tím ghép lại thành một tờ nhiệm vụ. Người nhờ ký tên: Mận. Ngày ghi trên thư là ngày mai.', hint: 'Bóng đánh giống hệt người. Bạn biết rõ từng chiêu rồi mà.',
      todo: ['Bước vào một Hội giống hệt, chỉ khác là vắng', 'Gặp bóng của từng tướng', 'Đưa người viết thư về']}
  ];
  const get = id => LIST.find(q => q.id === id) || null;
  // One chapter of a job in several parts, as if it were a job of its own; a job in one piece is itself.
  const at = (id, n = 0) => { const q = get(id); if (!q?.parts) return q; const k = Math.max(0, Math.min(q.parts.length - 1, n | 0)); return {...q, ...q.parts[k], ch: k}; };
  // A job with another face: how it looks to somebody who has been there and brought the truth home (G: journey.guild).
  const seen = (id, G) => { const q = get(id); return q?.truth && G?.count?.[id] ? {...q, title: q.name, rank: q.truth, face: q.known || q.face, type: 'Đã phá · ' + q.parts.length + ' chương', todo: q.truths, bared: true} : q; };
  const seatsOf = id => Math.max(get(id)?.seats || 1, needOf(id));
  const needOf = id => { const q = get(id); return q ? RANKS[q.rank].need : 1; };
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
  const BACK = {
    vua: {chia: 'Bà Hai đếm thiếu một xe mà cười. Bạn làm gì vậy?', het: 'Đủ tám mươi bao! Tối nay cả Hội ăn cơm hai lần.'}, nhot: {tra: 'Bé Nhớt có mẹ rồi hả? Sổ của em khô rồi, mà tự dưng thấy thiếu thiếu.', giu: 'Bé ở lại thiệt hả? Vậy em mua thêm giấy thấm.'},
    kinh: {that: 'Cụ Rùa kể mà cười muốn rớt mai. Cụ xin cô Mận sợi dây đeo kính rồi.', gia: 'Cụ Rùa khen bạn tinh mắt. Mà sao bạn cứ nín cười hoài vậy?'}, pho: {an: 'Ông gác đèn gửi trả cái tô, rửa sạch bong. Trong tô có con ốc biển.', ve: 'Đèn ngoài Mũi Gió sáng rồi. Từ cửa sổ Hội cũng thấy nữa.'},
    vit: {coc: 'Bé Tí khoe chuồng vịt nhà em có một con biết bắt ruồi.', ao: 'Ngoài ao đêm qua ồm ộp vui lắm. Vịt cũng ra nghe.'},
    xe: {mo: 'Chú Tư kể hết rồi. Chú khóc xong bảo là bụi.', giao: 'Tiền đủ, mà Chú Tư ngồi nhìn cái xe hoài. Có chuyện gì vậy?'}, nhen: {to: 'Dê về đủ mười hai con, con nào cũng thơm mùi… tơ?', cat: 'Đường rừng thông rồi. Thằng Bé cảm ơn bạn đó.'},
    cua: {va: 'Cụ Rùa đi phơi nắng với ai đó. Lần đầu em thấy cụ có bạn.', mai: 'Cái mai đẹp ghê! Mà sao Cụ Rùa thở dài hoài.'}, lo: {ve: 'Xưởng giờ hai người cãi nhau. Ồn mà vui.', gieng: 'Cô Thợ Rèn nhận được cái gàu, cổ treo ngay đầu giường.'},
    tau: {tra: 'Thuyền Trưởng Cá Nóc gửi thư cảm ơn. Sai chính tả chín chỗ, em đếm rồi.', bat: 'Hãng tàu gửi thưởng nè. Kèm nửa ổ bánh kem, em ăn trước một miếng rồi nha.'}, lang: {mo: 'Trưởng Làng gửi rổ khoai. Có dấu răng thú trên hai củ.', dong: 'Làng Dưới yên rồi. Họ nói đêm nào cũng nghe tiếng đi ngoài rào.'},
    nghe: {nghi: 'Người Lạc Đường nói pho tượng đó cười. Em tin mà.', cong: 'Khách qua đầm khen có người chào lịch sự lắm.'}, tuong: {gac: 'Bạn thức cả đêm hả? Đi ngủ đi, em đóng sổ giùm cho.', chuong: 'Đêm qua chuông kêu một tiếng. Cụ Rùa ra xem rồi ngồi luôn ngoài đó.'},
    ham: {len: 'Về được là tốt rồi. Cụ Rùa đang đọc lại lần thứ ba.', day: 'Cụ Rùa mời trà cả Hội. Cụ để dư một chén, đừng ai ngồi chỗ đó nha.'}, dao: {that: 'Bảy năm trước có lá thư “Cứu chúng tôi”, em cất vô ngăn thư đùa. …Em xin lỗi họ rồi. Tờ hợp đồng đóng dấu Phủ Bá Hộ em giữ kỹ, sẽ có lúc cần.', bon: 'Đi nghỉ vui không? …Ủa, sao không ai nhớ gì hết vậy. Mà sáng nay lại có phong bì vé mới nè, y chang cái cũ.'},
    phu: {dot: 'Sổ cháy rồi? Sáng nay cả chợ ai cũng cười, không ai nói vì sao.', mang: 'Để em cất vô ngăn có khoá. Em chưa mở ra đâu… mới ngó bìa thôi.'}, guong: {dem: 'Ờ… chào. Hai đứa em chia ca rồi, em sáng, em kia tối.', o: 'Đêm qua em nghe trong gương có tiếng đọc việc. Đọc hay hơn em.'}
  };
  // Where two jobs turn out to be one story: [one, the other, what Cô Mận writes in her notebook once both are
  // done]. The thread is always really there, in both trips, in something one can see or hear; the jobs come
  // in any order, so the notebook is what ties it. The whole web: prototypes/hoi-tho-san/truyen/the-gioi.md
  const THREADS = [
    ['nhot', 'phu', 'Hũ mứt nhớt là hàng Phủ Bá Hộ đặt, cho lính ăn khỏi nhớ nhà. Hèn gì cả đám lính quên về ăn cơm.'],
    ['nhot', 'vua', 'Con nhớt nuốt xe gạo là mẹ của Bé Nhớt. Bà nuốt cả xóm vô bụng để giấu, nên phải kiếm gạo nuôi cả xóm.'],
    ['xe', 'phu', 'Con dấu trên giấy giao hàng của Chú Tư là dấu Phủ Bá Hộ. Phủ gom nghê canh cổng: cổng nào hết nghê thì sương vô.'],
    ['xe', 'nghe', 'Nghê Con trong thùng lớn lên sẽ làm việc của Nghê Đá: ngồi trước cổng, không cho sương vô nhà người ta.'],
    ['kinh', 'tuong', 'Chén trà trước thềm đền là của Cụ Rùa. Cụ đi một vòng hồ là để ghé đó. Rồi cụ quên.'],
    ['kinh', 'ham', 'Cái giếng cũ bên hồ thông xuống đáy hầm. Chiều nào Cụ Rùa cũng cúi xuống đó, gọi một cái tên.'],
    ['pho', 'tau', 'Đám cướp đói ngoài Mũi Gió là lính của Cá Nóc. Thuyền trưởng mải đi tìm bản đồ, quên phát cơm.'],
    ['pho', 'dao', 'Đêm nào ông Sáu cũng chừa một vòng đèn cho chiếc máy bay mất tích. Mấy chuyến thuyền ra khỏi sương được là nhờ ngọn đèn đó.'],
    ['vit', 'lang', 'Bữa đó Bé Tí mở cửa chuồng vịt là để tìm chỗ giấu một con Bọ Húc Con bị phỏng chân.'],
    ['lang', 'vua', 'Rừng bị đốt, không còn trái nào. Vậy nên Vua Nhớt mới ra đường chặn xe gạo.'],
    ['lang', 'phu', 'Phủ đốt rừng, thú chạy, rào làng đổ, rồi phủ cho làng vay tiền dựng rào. Nợ từ đó mà ra.'],
    ['nhen', 'dao', 'Sương ở bìa rừng với sương trên đảo là một. Dê đứng trong đó thì quên đường về, người cũng vậy.'],
    ['cua', 'nghe', 'Hòn đá phẳng của Cua Đá vốn là chân cột cái cổng Nghê Đá canh. Cụ Rùa gánh ra trả lại rồi.'],
    ['lo', 'phu', 'Bốn sợi xích trong phủ do thầy của Cô Thợ Rèn rèn. Ông cố ý làm sao cho một mình ông chủ mở không nổi.'],
    ['tau', 'phu', 'Bản đồ của Cá Nóc là đồ phủ xiết nợ, đem ra chợ bán ba đồng.'],
    ['tuong', 'ham', 'Ông tướng ra ngoài đi dạo được là nhờ có người gác thay dưới đáy hầm. Đêm nào người đó cũng báo lên một tiếng: còn thức.'],
    ['dao', 'phu', 'Máy bay được mua bảo hiểm để rơi, phi công được trả bạc để quên. Hai đầu của chuyện nằm trong cùng một cuốn sổ.'],
    ['dao', 'guong', 'Lá thư “Cứu chúng tôi” em cất vô ngăn thư đùa. Bên kia gương có người đọc nó mỗi ngày, suốt bảy năm.'],
    ['ham', 'guong', 'Dưới đáy hầm có người trả lời, bên kia gương có người đọc. Nhờ hai người đó mà sương chưa lên tới Hội.'],
    ['phu', 'guong', 'Phủ giàu lên nhờ sương: sương tới đâu, người ta quên mình đã trả nợ tới đó. Thư có người trả lời thì sương tan.']
  ];
  const threads = G => THREADS.filter(([a, b]) => a in (G?.ways || {}) && b in (G?.ways || {}));
  // What stays on the shelf of the hall afterwards: a word for it, by quest and answer.
  const KEEP = {vua: 'Hũ mứt dính nhớt', nhot: 'Chiếc lá đội đầu của Bé Nhớt', xe: 'Ổ khoá của cái thùng', kinh: 'Gói trà sen của Cụ Rùa', pho: 'Con ốc biển của ông gác đèn', vit: 'Cái chuông gọi vịt', nhen: 'Cuộn tơ ấm', cua: 'Hòn đá phẳng', lo: 'Cái gàu múc nước', tau: 'Mũ thuyền trưởng', lang: 'Củ khoai có dấu răng', nghe: 'Cái chổi quét lá', tuong: 'Cái chuông gác đêm', ham: 'Cuốn nhật ký', dao: 'Bức tranh biển', phu: 'Tàn tro của sổ nợ', guong: 'Mảnh gương tím'};
  // The rules of a trip: which class runs it (engine.js asks).
  const rulesOf = id => { const q = get(id); return !q ? globalThis.Dungeon : q.kind === 'hunt' ? globalThis.Hunt : q.kind === 'trek' ? globalThis.Trek : globalThis.Dungeon; };
  globalThis.Quests = {RANKS, PARTY, KINDS, LIST, SHARDS, BACK, KEEP, THREADS, threads, NEED: 3, get, at, seen, seatsOf, board, needOf, today, dayName, stamp, rulesOf};
})();
