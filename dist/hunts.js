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
  // open: said at the gate. clues: one for each track you find. met: when it sees you. shut: why nobody gets out
  // of its lair until it is over (hunt.js: lock); it says so itself, or the hunters see it. low: near the end.
  // back: [another job, who, a line] for somebody who has done that one before.
  // down: what you find then, and the question. ends: what comes of each answer, and what it is called.
  const STORY = {
    vua: {
      open: [['chu', 'Tôi mất ba xe gạo, tổng cộng tám mươi bao. Không đem về được thì từ mai cả Hội hết cơm ăn.', 'Vệt nhớt to bằng cái ao, cứ theo đó mà đi. Nó chở nặng, chắc chưa đi xa.']],
      clues: [['toi', 'Vệt nhớt này có dính hạt gạo. Vậy đúng là nó lấy gạo rồi.'], ['toi', 'Bao gạo chỉ bị mở miệng chứ không bị nhai. Hình như nó đổ gạo ra rồi đem đi chỗ khác.'], ['toi', 'Có nhiều dấu nhỏ chạy quanh dấu to, dấu nào cũng dính tro. Cả bầy chạy ra từ khu rừng cháy.']],
      met: ['vuanhot', 'BLỤP! GẠO NÀY CỦA TỤI NHỎ!'], shut: ['vuanhot', 'Blụp! Tụi nhỏ ở ngoài đó, không đứa nào được vô!'], low: ['vuanhot', 'Blụp… gạo chưa chia xong…'],
      down: [['toi', 'Cửa nhớt tan ra. Hơn chục con nhớt con chạy vào, xếp hàng trước đống gạo, mỗi con đội một cái lá.']],
      back: ['nhot', 'ban', 'Khoan đánh. Đây là mẹ của Bé Nhớt. Cả xóm đang đứng sau lưng bà.'],
      ask: ['vuanhot', 'Blụp. Rừng bị người ta đốt rồi, không còn trái nào cho tụi nhỏ ăn.', [{t: 'Để lại một xe gạo', s: 'Bà Hai sẽ đếm thiếu'}, {t: 'Chở hết về', s: 'Đủ tám mươi bao, đúng việc được giao'}]],
      ends: [['Bà Hai đếm thiếu một xe, nhìn {bạn|mấy bạn}, rồi không hỏi gì. Sáng hôm sau trước cửa quán có một hũ mứt, nắp dính đầy nhớt.', 'chia'], ['Gạo về đủ tám mươi bao. Cả Hội ăn no ba ngày. Từ hôm đó trong rừng không còn nghe tiếng nhớt nữa.', 'het']]
    },
    nhen: {
      open: [['chanthu', 'Em mất hết mười hai con dê rồi. Con đầu đàn tên là Cám, nó sợ tối lắm.', 'Nghe tiếng “be” nhỏ nhỏ thì là nó đó. Đừng la lớn, nó giật mình là chạy mất.']],
      clues: [['toi', 'Có lông dê dính trên tơ. Vậy mà không thấy giọt máu nào.'], ['toi', 'Tơ quấn dày mà ấm, tròn như cái nôi. Nếu là bẫy thì đâu cần làm êm như vậy.'], ['toi', 'Có tiếng “be” rất nhỏ. Hình như nó phát ra từ trên cây.']],
      met: ['nhen', 'SUỴT! Chúng nó vừa ngủ.'], shut: ['nhen', 'Ta giăng kín cửa rồi. Để hở là sương vào.'], low: ['nhen', 'Ngoài kia có sương… Đừng đem chúng đi…'],
      down: [['toi', 'Mười hai cái võng tơ, mười hai con dê đang ngủ. Con nhỏ nhất được đắp thêm một lớp.']],
      ask: ['nhen', 'Đêm nào sương cũng xuống. Đứa nào đứng trong sương là quên đường về. Ta quấn lại để giữ.', [{t: 'Để lại một góc tơ', s: 'Mùa đông dê có chỗ trú, đường thì hẹp'}, {t: 'Cắt hết tơ', s: 'Đường thông, không ai lạc nữa'}]],
      ends: [['Dê về đủ mười hai con. Tối trời lạnh, chúng tự đi vào rừng ngủ, sáng tự về. Thằng Bé để cửa chuồng mở.', 'to'], ['Đường rừng thông, dê về đủ. Đêm nào con Cám cũng nhìn lên cây, kêu một tiếng.', 'cat']]
    },
    cua: {
      open: [['rua', 'Mấy hòn đá dưới đầm là chỗ ta phơi nắng tám trăm năm nay. Giờ còn có sỏi.', 'Thứ đập đá đó chưa hại ai. Nhưng cứ vậy thì ta hết chỗ nằm.']],
      clues: [['toi', 'Đá vỡ theo một hàng thẳng. Nó không đập bừa, nó đang tìm gì đó.'], ['toi', 'Đây là một cái mai cũ bị bỏ lại. Có lẽ nó lớn quá nên chui vào không vừa nữa.'], ['toi', 'Hòn nào nó cũng thử chui vào trước rồi mới đập. Nó đang kiếm chỗ ở.']],
      met: ['cua', 'CHẬT! CHẬT! TRÁNH RA!'], shut: ['toi', 'Nó kéo đá bít cửa, giống con ốc đóng nắp.'], low: ['cua', 'Hòn nào cũng chật…'],
      down: [['toi', 'Cái mai nứt ra một đường. Con cua cựa thử, rồi nằm yên.'], ['cua', 'Nứt rồi. …Rộng hơn thật.']],
      ask: ['rua', 'Miếng mai rớt ra kia đẹp thật. {Cậu|Mấy cậu} đem nó về cho ta, hay vá lại cho con cua ở?', [{t: 'Vá lại cho nó', s: 'Cụ Rùa không có mai để treo'}, {t: 'Đem mai về', s: 'Đúng thứ Cụ Rùa xin'}]],
      ends: [['Cua vá xong mai thì ngừng đập đá. Nó lăn về cho Cụ Rùa một hòn thật phẳng. Sáng nào hai bên cũng ra đó phơi nắng.', 'va'], ['Cụ Rùa treo miếng mai lên quầy, rồi chiều nào cũng gánh ra đầm một hòn đá rỗng ruột. Có người hỏi, cụ nói là đi dạo.', 'mai']]
    },
    lo: {
      open: [['tho', 'Thầy dạy tôi câu đầu tiên: rèn xong phải tắt lò. Ba năm nay thầy không tắt.', 'Đưa thầy về được thì tốt. Không được thì {bạn|mấy bạn} làm cho thầy nguội lại giùm tôi.']],
      clues: [['toi', 'Có một cây búa bị bỏ giữa đường, cái cán cháy đen rồi.'], ['toi', 'Cát ở đây chảy thành kính, còn in nguyên dấu chân. Chắc đêm qua ông ấy có đi ngang đây.'], ['toi', 'Lần nào dấu chân cũng dừng cách chỗ có nước ba bước. Hình như ông ấy sợ nước.']],
      met: ['lo', 'NÓNG QUÁ! AI TẮT GIÙM ĐI!'], shut: ['toi', 'Cát ở lối vào chảy thành kính rồi. Ông nguội xuống thì mới ra được.'], low: ['lo', 'Con nhỏ học trò… nó dặn mang theo nước phải không…'],
      back: ['phu', 'ban', 'Bốn sợi xích đó tụi mình kéo rồi. Đúng là một người mở không nổi.'],
      down: [['lo', 'Ta thấy mát rồi. Ba năm nay ta mới được mát như vậy.', 'Phủ Bá Hộ đặt bốn sợi xích, trả công bằng cái lò. Rèn xong tắt không được, nó cứ bắt ta rèn tiếp.']],
      ask: ['tho', '{Bạn|Mấy bạn} hỏi thầy giùm tôi đi. Thầy muốn về xưởng, hay muốn ở lại đó?', [{t: 'Đưa ông về Hội', s: 'Xưởng sẽ có hai thợ'}, {t: 'Để ông ngồi lại bên giếng', s: 'Ông cần yên một thời gian'}]],
      ends: [['Xưởng giờ có hai cái búa. Sáng nào hai thầy trò cũng cãi nhau về cách nhóm lò. Tối nào lò cũng tắt đúng giờ.', 've'], ['Ông ở lại bên giếng, chỉ rèn một thứ: cái gàu múc nước. Ông gửi về cho học trò, kèm hai chữ: “Mát rồi.”', 'gieng']]
    },
    nghe: {
      open: [['khach', 'Tôi tưởng là tượng nên ngồi nghỉ. Chừng mười phút sau thì nó đứng dậy.', 'Nó có hỏi tôi một câu, mà tôi sợ quá chạy mất. Hình như là: “Họ về chưa?”']],
      clues: [['toi', 'Dấu chân đi qua đi lại đúng một đoạn: trước cái cổng đổ giữa đầm.'], ['toi', 'Cổng mất chân cột, đổ rồi, mà lá vẫn có người quét. Sương tới đây thì dừng lại.'], ['toi', 'Trên bệ đá khắc: “Canh nhà, tới khi người về.”']],
      met: ['nghelon', 'KHÔNG PHẬN SỰ, MIỄN VÀO.'], shut: ['nghelon', 'Đã vào thì ở lại, trả lời xong mới được ra.'], low: ['nghelon', 'Ta đã hứa… canh nhà…'],
      back: ['xe', 'nghelon', 'Trên người {ngươi|các ngươi} có mùi nghê con. Nó về với mẹ rồi. Tốt.'],
      down: [['nghelon', '{Ngươi|Các ngươi} thắng rồi. Vậy trả lời ta một câu.', 'Họ về chưa?']],
      ask: ['nghelon', 'Ba trăm năm rồi. Ta đếm bằng lá rụng.', [{t: '“Họ về rồi. Nghỉ đi.”', s: 'Nói dối để nó được nghỉ'}, {t: 'Dựng lại cái cổng', s: 'Nó sẽ canh tiếp, lần này có cổng'}]],
      ends: [['Nghê Đá thở ra một hơi dài, nằm xuống, hoá thành tượng. Mặt tượng lần này đang cười. Người Lạc Đường ngồi cạnh nó tới tối.', 'nghi'], ['{Bạn|Mấy bạn} dựng lại hai cây cột. Nghê Đá đi một vòng, ngửi, rồi ngồi thẳng lưng. Khách qua đầm giờ được nó chào: “Phận sự gì? Thôi, vào đi.”', 'cong']]
    },
    tuong: {
      open: [['chu', 'Đoàn buôn sợ, không ai dám hỏi. Tôi thấy ông ấy chỉ đi vòng quanh, chưa đụng tới ai.', 'Tôi có gói cơm nắm. Xong việc mà ông ấy chịu ngồi xuống thì đưa giùm.']],
      clues: [['toi', 'Đường quanh đền mòn thành rãnh luôn rồi. Có lẽ ông ấy đi vòng này cả ngàn năm nay.'], ['toi', 'Trước thềm có chén trà sen mới rót. Vậy là vẫn có người tới thăm ông ấy.'], ['toi', 'Có gió thổi lên từ kẽ gạch dưới thềm. Hình như bên dưới sâu lắm.']],
      met: ['tuong', 'Dừng bước. Dưới này không có gì cho người sống.'], shut: ['tuong', 'Đóng cổng đền. Không để thứ ở dưới theo ai ra ngoài.'], low: ['tuong', 'Nếu ta ngã… ai gác?'],
      back: ['ham', 'ban', 'Người đó không ngủ quên đâu. Tụi mình đọc nhật ký của người đó rồi.'],
      down: [['tuong', 'Được. {Ngươi|Các ngươi} đủ sức nghe chuyện này.', 'Ta không canh mộ. Ta canh thứ ở dưới, không cho nó lên.', 'Có người xuống gác thay, ta mới ra được tới đây. Lâu quá rồi, ta sợ người đó ngủ quên.']],
      ask: ['tuong', 'Ta xin nghỉ một đêm. Chuông này nối xuống dưới đó. Giao cho {ngươi|các ngươi}.', [{t: 'Ngồi gác thay ông một đêm', s: 'Về trễ, nhưng ông được ngủ'}, {t: 'Đem chuông về Hội', s: 'Cả Hội thay nhau nghe chuông'}]],
      ends: [['{Bạn|Mấy bạn} ngồi gác tới sáng, ăn hết gói cơm nắm. Gần sáng chuông khẽ kêu một tiếng: người ở dưới còn thức. Tướng Quân ngủ tới trưa.', 'gac'], ['Chuông treo ở cửa hầm của Hội. Đêm nào nó cũng khẽ kêu một tiếng, và Cụ Rùa luôn là người dậy ra xem.', 'chuong']]
    }
  };
  for (const [id, story] of Object.entries(STORY)) Tale.SCRIPTS[id] = function* (t, d) {
    const h = () => d.s.dg.hunt, boss = () => d.boss;
    yield* t.wait(0.7);
    for (const [who, ...lines] of story.open) yield* t.say(who, ...lines);
    // What the tracks tell.
    t.also((function* () { for (let n = 0; n < 3; n++) { yield* this.until(() => h().clue > n || h().met); if (h().met && h().clue > n + 1) return; const [who, text] = story.clues[n]; this.bark(who, text); yield* this.wait(1.5); } }).call(t));
    yield* t.until(() => h().met || d.s.dg.stairs);
    yield* t.wait(2.4); t.bark(...story.met); const over = () => !boss() || boss().gone;
    let calm = 0; yield* t.until(() => over() || (calm += d.ring?.on && !d.s.dg.intro ? t.dt : 0) > 4.5); if (!over()) t.bark(...story.shut);
    yield* t.until(() => !boss() || boss().gone || boss().p.hp < boss().p.maxHp * 0.3);
    if (boss() && !boss().gone) t.bark(...story.low);
    yield* t.until(() => !boss() || boss().gone || d.s.dg.stairs);
    if (d.s.phase === 'end') return;
    let told = false; t.also((function* () { while (!told) { if (d.s.dg.stairs) d.s.dg.stairs.p = 0; yield; } })());   // nobody walks home before the end of the story
    yield* t.wait(2.6);
    for (const [who, ...lines] of story.down) yield* t.say(who, ...lines);
    if (story.back && t.past(story.back[0])) yield* t.say(story.back[1], story.back[2]);
    const k = yield* t.ask(story.ask[0], story.ask[1], story.ask[2]), [text, way] = story.ends[k];
    t.end(text, way); told = true;
  };
  Tale.HUNTS = STORY;
})();
