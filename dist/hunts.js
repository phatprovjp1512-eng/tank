// Hội Thợ Săn: the story of each hunt. The hunt itself is hunt.js; here is who asked
// for it, what the tracks tell you on the way, and what you do with the beast once it is down.
(() => {
  'use strict';
  const WHO = Tale.WHO, gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  Object.assign(WHO, {
    chu: {name: 'Bà Hai Chủ Quán', pic: ['n', 'chu'], color: '#ffd27a'}, tho: {name: 'Cô Thợ Rèn', pic: ['n', 'tho'], color: '#ff9a5a'}, thu: WHO.thu, chanthu: {name: 'Thằng Bé Chăn Thú', pic: ['n', 'thu'], color: '#c0e97c'}, khach: {name: 'Người Lạc Đường', pic: ['n', 'khach'], color: '#a8e4ff'},
    vuanhot: {name: 'Vua Nhớt', pic: ['q', 'vua'], color: '#9fe86a'}, nhen: {name: 'Nhện Chúa', pic: ['q', 'nhenchua'], color: '#ff9ad0'}, cua: {name: 'Cua Đá', pic: ['q', 'cua'], color: '#a8c8e4'},
    lo: {name: 'Lão Thợ Lò', pic: ['q', 'lo'], color: '#ff8a4a'}, nghelon: {name: 'Nghê Đá', pic: ['q', 'nghe'], color: '#9ff0c8'}, tuong: {name: 'Tướng Quân', pic: ['q', 'tuongquan'], color: '#e4c176'}
  });
  // Said to one hunter or to eight ({cậu|mấy cậu}, tale.js: fill). The lines about the fog, the burnt forest,
  // the chains and the watch at the bottom tie the hunts to the other jobs: prototypes/hoi-tho-san/truyen/the-gioi.md
  // open: said at the gate. clues: one for each track you find. met: when it sees you. low: near the end.
  // back: [another job, who, a line] for somebody who has done that one before.
  // down: what you find then, and the question. ends: what comes of each answer, and what it is called.
  const STORY = {
    vua: {
      open: [['chu', 'Ba xe gạo, tám mươi bao. Mai cả Hội ăn không khí nếu {cậu|mấy cậu} không đem về.', 'Vệt nhớt to bằng cái ao, cứ theo đó mà đi. Nó no rồi, chắc đi chậm.']],
      clues: [['toi', 'Vệt này dính hạt gạo. Đúng nó rồi.'], ['toi', 'Bao gạo bị mở ra, không bị nhai. Nó… đổ gạo ra chỗ khác?'], ['toi', 'Dấu nhỏ xíu chạy quanh dấu to, chỗ nào cũng có tro. Cả đám chạy ra từ khu rừng cháy.']],
      met: ['vuanhot', 'BLỤP! CỦA TA! CỦA TỤI NHỎ!'], low: ['vuanhot', 'Blụp… gạo… còn chưa chia xong…'],
      down: [['toi', 'Sau lưng nó là một đống gạo cao ngất. Ngồi xếp hàng trước đống gạo là hơn chục con nhớt con, mỗi con đội một cái lá.']],
      back: ['nhot', 'ban', 'Khoan… đây là mẹ của Bé Nhớt mà! Cả xóm đứng sau lưng bà kìa.'],
      ask: ['vuanhot', 'Blụp… rừng bị người ta đốt rồi, không còn trái nào cho tụi nhỏ ăn.', [{t: 'Để lại một xe gạo', s: 'Bà Hai sẽ đếm thiếu'}, {t: 'Chở hết về', s: 'Đủ tám mươi bao, đúng việc được giao'}]],
      ends: [['Bà Hai đếm thiếu một xe, nhìn {bạn|mấy bạn}, rồi không hỏi gì. Sáng hôm sau trước cửa quán có một hũ mứt, nắp dính đầy nhớt.', 'chia'], ['Gạo về đủ tám mươi bao. Cả Hội ăn no ba ngày. Chỉ con mèo là cứ ngồi nhìn về phía rừng.', 'het']]
    },
    nhen: {
      open: [['chanthu', 'Mười hai con dê lận! Con đầu đàn tên Cám, nó sợ tối lắm.', 'Nghe tiếng “be” nhỏ nhỏ là nó đó. Đừng la to, nó xỉu.']],
      clues: [['toi', 'Lông dê dính trên tơ. Không có giọt máu nào.'], ['toi', 'Tơ quấn dày, ấm, tròn như cái nôi. Bẫy đâu ai làm êm vậy?'], ['toi', 'Có tiếng “be” rất nhỏ. Ở trên cây!']],
      met: ['nhen', 'SUỴT! Chúng nó vừa ngủ.'], low: ['nhen', 'Ngoài kia có sương… đừng đem chúng đi…'],
      down: [['toi', 'Mười hai cái võng tơ, mười hai con dê ngủ ngon lành. Có con còn được đắp thêm một lớp.']],
      ask: ['nhen', 'Đêm nào sương cũng xuống. Đứa nào đứng trong sương là quên đường về. Ta chỉ… quấn giữ lại thôi.', [{t: 'Để lại một góc tơ', s: 'Mùa đông dê có chỗ trú, đường thì hẹp'}, {t: 'Cắt hết tơ', s: 'Đường thông, không ai lạc nữa'}]],
      ends: [['Dê về đủ mười hai con. Tối trời lạnh, chúng tự đi vào rừng ngủ, sáng tự về. Thằng Bé giả bộ không biết.', 'to'], ['Đường rừng thông thoáng, dê về đủ. Chỉ con Cám đêm nào cũng nhìn lên cây, kêu một tiếng.', 'cat']]
    },
    cua: {
      open: [['rua', 'Đá dưới đầm là chỗ ta phơi nắng tám trăm năm nay. Giờ còn có sỏi.', 'Nó chưa hại ai. Nhưng rùa mà hết chỗ phơi nắng thì buồn lắm.']],
      clues: [['toi', 'Đá vỡ theo một hàng thẳng. Nó không đập bậy, nó đang tìm cái gì.'], ['toi', 'Một cái mai cũ bỏ lại, chật ních. Nó lớn nhanh quá.'], ['toi', 'Hòn nào nó cũng thử chui vô trước rồi mới đập. Nó đi kiếm nhà!']],
      met: ['cua', 'CHẬT! CHẬT! TRÁNH RA!'], low: ['cua', 'Hòn nào… cũng chật…'],
      down: [['cua', 'Ui. Nứt rồi. …Ơ. Rộng hơn thiệt.'], ['toi', 'Cái mai nứt ra một đường, và con cua thở phào như người vừa cởi được đôi giày chật.']],
      ask: ['rua', 'Miếng mai rơi ra đẹp quá. Con đem về cho ta, hay để nó vá lại mà ở?', [{t: 'Vá lại cho nó', s: 'Cụ Rùa phơi nắng chỗ khác vậy'}, {t: 'Đem mai về', s: 'Đúng thứ Cụ Rùa xin'}]],
      ends: [['Cua vá xong mai thì ngừng đập đá. Nó lăn về cho Cụ Rùa một hòn thật phẳng. Từ đó mỗi sáng có hai người phơi nắng.', 'va'], ['Cụ Rùa treo miếng mai lên quầy, rồi mỗi chiều gánh ra đầm một hòn đá rỗng ruột. Hỏi thì cụ nói: đi dạo.', 'mai']]
    },
    lo: {
      open: [['tho', 'Thầy dạy tôi câu đầu tiên: lửa là khách, đừng cho nó ở lại.', 'Rồi thầy cho nó ở lại. Mang ổng về được thì mang. Không thì… làm ổng nguội đi giùm tôi.']],
      clues: [['toi', 'Một cây búa bỏ giữa đường, cán cháy đen.'], ['toi', 'Cát chảy ra thành kính, in nguyên dấu chân. Ông đi qua đây đêm qua.'], ['toi', 'Dấu chân nào cũng đi tới chỗ có nước, rồi dừng lại cách ba bước. Ông sợ nước.']],
      met: ['lo', 'NÓNG QUÁ! ĐỨA NÀO… TẮT GIÙM!'], low: ['lo', 'Con nhỏ học trò… nó bảo mang theo nước… phải không…'],
      back: ['phu', 'ban', 'Bốn sợi xích đó tụi mình kéo rồi. Đúng là một người thì mở không nổi.'],
      down: [['lo', 'Hà… mát. Ba năm rồi mới thấy mát.', 'Phủ Bá Hộ đặt bốn sợi xích, trả bằng cái lò. Rèn xong lửa không chịu đi, cứ bảo rèn thêm một cái nữa.']],
      ask: ['tho', 'Hỏi ổng giùm tôi: về xưởng, hay ở lại?', [{t: 'Đưa ông về Hội', s: 'Xưởng sẽ rất ồn'}, {t: 'Để ông ngồi lại bên giếng', s: 'Ông cần yên một thời gian'}]],
      ends: [['Xưởng giờ có hai cái búa. Sáng nào cũng cãi nhau về cách nhóm lò. Bà Hai nói lâu lắm mới thấy Cô Thợ Rèn cười.', 've'], ['Ông ngồi bên giếng, rèn đúng một thứ: cái gàu múc nước. Ông gửi về cho học trò, kèm hai chữ: “Mát lắm.”', 'gieng']]
    },
    nghe: {
      open: [['khach', 'Tôi chỉ ngồi nghỉ thôi mà. Mười phút sau nó mới đứng dậy, kể ra nó cũng hiền.', 'Nó hỏi tôi một câu, tôi sợ quá chạy mất. Hình như là: “Họ về chưa?”']],
      clues: [['toi', 'Dấu chân đi qua đi lại đúng một đoạn: trước cái cổng đổ giữa đầm.'], ['toi', 'Cổng đổ mất chân cột rồi mà lá vẫn được quét sạch. Sương tới đây thì dừng lại.'], ['toi', 'Trên bệ đá khắc: “Canh nhà, tới khi người về.”']],
      met: ['nghelon', 'KHÔNG PHẬN SỰ, MIỄN VÀO.'], low: ['nghelon', 'Ta… đã hứa… canh nhà…'],
      back: ['xe', 'nghelon', 'Trên người {ngươi|các ngươi} có mùi nghê con. Có người đem nó về cho mẹ rồi. Tốt.'],
      down: [['nghelon', '{Ngươi mạnh. Vậy ngươi|Các ngươi mạnh. Vậy các ngươi} nói thật cho ta nghe được.', 'Họ… về chưa?']],
      ask: ['nghelon', 'Ba trăm năm rồi. Ta đếm bằng lá rụng.', [{t: '“Họ về rồi. Nghỉ đi.”', s: 'Một lời nói dối cho nó ngủ'}, {t: 'Dựng lại cái cổng', s: 'Nó sẽ canh tiếp, nhưng có cái để canh'}]],
      ends: [['Nghê Đá thở ra một hơi dài, nằm xuống, hoá thành tượng. Lần này nó cười. Người Lạc Đường ngồi cạnh tới tối, không chạy nữa.', 'nghi'], ['{Bạn|Mấy bạn} dựng lại hai cây cột. Nghê Đá đi một vòng, ngửi, rồi ngồi thẳng lưng. Khách qua đầm giờ được nó chào: “Phận sự gì? Thôi, vào đi.”', 'cong']]
    },
    tuong: {
      open: [['chu', 'Đoàn buôn thì sợ, tôi thì thấy thương. Đi hoài vậy không mỏi chân à.', 'Tôi có gói cơm nắm. Đánh xong mà ông ấy còn ngồi đó thì… để lại giùm.']],
      clues: [['toi', 'Đường quanh đền mòn thành rãnh. Ông đi vòng này cả ngàn năm.'], ['toi', 'Trước thềm có chén trà sen mới rót. Ai đó vẫn tới thăm ông.'], ['toi', 'Mấy viên gạch dưới thềm có gió thổi lên. Từ rất sâu.']],
      met: ['tuong', 'Dừng bước. Dưới này không có gì cho người sống.'], low: ['tuong', 'Nếu ta ngã… ai gác?'],
      back: ['ham', 'ban', 'Người đó không ngủ quên đâu. Tụi mình đọc nhật ký rồi.'],
      down: [['tuong', 'Lâu rồi mới có người đứng ngang với ta.', 'Ta không canh mộ. Ta canh cái thứ ở dưới, đừng cho nó lên.', 'Có người xuống gác thay, ta mới ra được tới đây. Mà lâu quá, ta sợ người đó ngủ quên.']],
      ask: ['tuong', 'Ta xin nghỉ một đêm thôi. Cái chuông này nối xuống dưới đó. Giao cho {ngươi|các ngươi}.', [{t: 'Ngồi gác thay ông một đêm', s: 'Về trễ, nhưng ông được ngủ'}, {t: 'Đem chuông về Hội', s: 'Cả Hội thay nhau nghe chuông'}]],
      ends: [['{Bạn|Mấy bạn} ngồi gác tới sáng, ăn hết gói cơm nắm. Chuông khẽ kêu một tiếng: người ở dưới còn thức. Tướng Quân ngủ một giấc, ngàn năm mới có một lần.', 'gac'], ['Chuông treo ở cửa hầm của Hội. Đêm nào nó cũng khẽ kêu một tiếng, và Cụ Rùa luôn là người dậy ra xem.', 'chuong']]
    }
  };
  for (const [id, story] of Object.entries(STORY)) Tale.SCRIPTS[id] = function* (t, d) {
    const h = () => d.s.dg.hunt, boss = () => d.boss;
    yield* t.wait(0.7);
    for (const [who, ...lines] of story.open) yield* t.say(who, ...lines);
    // What the tracks tell.
    t.also((function* () { for (let n = 0; n < 3; n++) { yield* this.until(() => h().clue > n || h().met); if (h().met && h().clue > n + 1) return; const [who, text] = story.clues[n]; this.bark(who, text); yield* this.wait(1.5); } }).call(t));
    yield* t.until(() => h().met || d.s.dg.stairs);
    yield* t.wait(2.4); t.bark(...story.met);
    yield* t.until(() => !boss() || boss().gone || boss().p.hp < boss().p.maxHp * 0.3);
    if (boss() && !boss().gone) t.bark(...story.low);
    yield* t.until(() => !boss() || boss().gone || d.s.dg.stairs);
    if (d.s.phase === 'end') return;
    let told = false; t.also((function* () { while (!told) { if (d.s.dg.stairs) d.s.dg.stairs.p = 0; yield; } })());   // nobody walks home before the end of the story
    yield* t.wait(2.6);
    yield* t.until(() => !d.heroes.some(p => p.pick && !p.bot), 20);
    for (const [who, ...lines] of story.down) yield* t.say(who, ...lines);
    if (story.back && t.past(story.back[0])) yield* t.say(story.back[1], story.back[2]);
    const k = yield* t.ask(story.ask[0], story.ask[1], story.ask[2]), [text, way] = story.ends[k];
    t.end(text, way); told = true;
  };
  Tale.HUNTS = STORY;
})();
