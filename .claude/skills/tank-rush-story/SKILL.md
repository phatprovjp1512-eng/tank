---
name: tank-rush-story
description: Cầu nối cho việc viết và dựng cốt truyện của từng nhiệm vụ trong Tank Rush theo kiểu phim, tiểu thuyết vô hạn lưu kinh dị - thẻ việc nói một đằng, qua cổng thì tỉnh dậy ở chỗ lạ và phải tự hiểu chuyện gì đang xảy ra rồi mới bắt đầu làm. Gồm cách nghĩ ra sự thật trước rồi mới viết cảnh, luật của nơi đó, sổ manh mối công bằng, nhịp sợ bằng thứ đời thường, truyện nhiều phần (dist/saga.js, dist/flight.js), vật chứng phóng to, mí mắt, đổi cấp thành Bí Mật, vòng lặp khi thua, hai kết, cách chạy thử từng phần và các bẫy đã dính. Dùng khi viết hay sửa cốt truyện một nhiệm vụ, khi người dùng nói chuyện nhạt, khó hiểu, không bất ngờ, không đáng sợ, hoặc muốn nhiệm vụ tiếp theo có truyện riêng.
license: MIT
---

# Cốt truyện của một nhiệm vụ

Mẫu đang chạy: **Chuyến Bay 07** (việc `dao`). Truyện đầy đủ: `prototypes/hoi-tho-san/truyen/chuyen-bay-07.md` (bản thiết kế) và `chuyen-bay-07-tieu-thuyet.md` (kể như tiểu thuyết). Đọc nó trước khi viết truyện thứ hai. Luật của chuyến đi nói chung, chơi mạng, cấp: `tank-rush-guild`.

## 1. Chủ dự án muốn gì

- Mỗi nhiệm vụ một cốt truyện riêng, như một tập phim. Trước khi đi có lời kể sơ qua. **Lời kể đó đúng từng chữ mà vẫn làm người ta hiểu nhầm.**
- Qua cổng là **tỉnh dậy**. Chưa có việc gì để làm ngoài nhìn quanh. Hiểu ra chuyện gì rồi mới bắt đầu.
- Có bất ngờ, hợp lý, huyền bí vừa đủ. Làm từng nhiệm vụ một, làm kĩ.
- Không chép truyện, tên, nhân vật của ai. Không ghi tên truyện hay game khác vào game. Tướng không có phép; chuyện lạ thuộc về **nơi đó**.
- Không máu me. Người chơi có cả trẻ con: đáng sợ bằng lễ phép, im lặng và con số sai, không bằng xác.

## 2. Viết theo thứ tự này

Chưa xong bước trước thì chưa làm bước sau. Cả bảy bước nằm trong một tệp ở `prototypes/hoi-tho-san/truyen/`.

1. **Một câu hỏi** cả truyện xoay quanh, đáp án đổi ba lần. Chuyến Bay 07: *ai là người dư?* → Sáo → bốn đứa mình → người đang đếm.
2. **Sự thật**, kể theo đúng thứ tự thời gian, không giấu gì: ai muốn gì, làm gì, vì sao không ai phá được tới hôm nay. Kẻ gây ra chuyện phải có lý do của người thường (tiền, sợ, tưởng là đang giúp).
3. **Luật của nơi đó**: ba tới sáu câu, không bao giờ phá. Mọi chuyện lạ phải suy ra được từ luật. Thêm một chuyện lạ mà phải thêm luật thì bỏ chuyện đó.
4. **Sổ manh mối**: thấy gì, thấy ở đâu, hiểu nhầm thành gì, thật ra là gì, trả ở phần nào. Mỗi kết luận cần **hai manh mối ở hai chỗ**. Mẫu bảng: `storycraft/assets/templates/clue-ledger.md`.
5. **Từng phần**: một dòng *tin gì lúc đầu, biết gì lúc cuối*. Phần nào hai vế giống nhau thì cắt.
6. **Tay làm gì** ở mỗi phần, không phần nào giống phần nào. Bí ẩn phải nằm trong việc làm: giả ngủ, ngồi đúng ghế, mở khoá bằng con số vừa đọc được. Đọc chữ rồi đi tiếp thì chưa phải chơi.
7. **Lời**, sau cùng.

Tên việc và tên nơi chốn đặt theo skill `tank-rush-names`, sau khi xong bước 2: tên phải nói đúng một điều có thật trong truyện.

**Khuôn có sẵn cho trùm của việc cấp S và Bí Mật:** chỗ nào có tiếng gọi không ai trả lời thì chỗ đó có người ngồi chờ. Viết ra ba thứ: luật riêng của người đó, câu họ đang chờ, người duy nhất nói được câu đó. Mẫu đầy đủ: cô Dạ Oanh trong `chuyen-xe-khong-diem-den.md`.

## 2b. Việc nào cần truyện sâu

Chủ dự án chốt: **chỉ một số việc cấp S và Bí Mật cần truyện sâu; còn lại là đi khám phá cho vui, nhưng vẫn phải hay.** Bảy bước ở trên dành cho truyện sâu. Truyện nhẹ (cấp B, A) chỉ cần bốn dòng, viết xong trong một buổi:

1. **Lý do có mặt**, nói trong một câu ai cũng hiểu: *hãng tàu mướn mình hộ tống tàu và giữ một cái bánh kem*.
2. **Một món đồ buồn cười phải giữ, mang hay tìm**, thấy được trên màn hình suốt chuyến và đổi theo việc người chơi làm (mười hai trái dâu, rớt từng trái).
3. **Một câu nói thật mà ai cũng hiểu nhầm**, trả ở cuối: “Người nhận sẽ tự tới lấy.” Người nhận là tên cướp biển.
4. **Một chuyện đùa lặp ba lần**: nói lần đầu ở boong tàu, nhắc giữa lúc đánh, trả ở câu cuối (ông Thuyền Phó đếm dâu; ai ăn vụng thì bị phát hiện).

Truyện nhẹ thì hỏng món đồ không phải là thua: bánh xẹp thì có câu đùa khác và ít Đồng Cổ hơn. Không quá mười câu dừng cả thế giới. Mẫu: `S.tau` trong `dist/tales.js`, bài thử `tests/tau.cjs`.

## 2c. Truyện sâu dài bao nhiêu

| Việc | Dài | Ghi chú |
| --- | --- | --- |
| Bí Mật (Chuyến Bay 07) | **2–3 tiếng**, tám phần, lưu được giữa chừng | Chủ dự án đã chê bản 40 phút là ngắn. Cách viết: `tank-rush-long-mystery`, khung khám phá: `tank-rush-explore` |
| S có truyện sâu | 15–25 phút, hai tới bốn phần | |
| A, B | một phần | Vui và gọn. Không phải việc nào cũng đổi thành Bí Mật, đổi hoài thì hết bất ngờ |

"Phần" chỉ là chữ trong mã và tài liệu. Chủ dự án nói thẳng: *không cần mấy cái chương gì đâu*. Trên màn hình không có thẻ Chương 1, Chương 2, không có tên chương; truyện chảy liền, sang phần mới là một cảnh mới mở ra bằng câu nối.

## 2d. Người chơi luôn biết mình đang làm gì

Chủ dự án chơi xong nói: *nhiều cái nó đẩy nhanh quá vẫn chưa kịp hiểu*. Luật từ đó:

- **Việc nào cũng có "vì sao".** `t.goal('Lấp cho đủ hàng ghế')` rồi `t.why('Đủ hai mươi người ngồi thì máy bay mới chịu hạ cửa')`. Chữ việc là *làm gì*, dòng nhỏ là *để làm gì*. Bài thử đòi `why` phải có trong 1,5 giây.
- **Một lúc một việc.** Mở hai mục tiêu cùng lúc thì người chơi không theo mục nào.
- **Dặn trước, rồi mới bấm giờ.** Luật của đoạn chạy (chạy đi đâu, nằm chỗ nào, tránh cái gì) nói bằng `t.say` hoặc `t.look` lúc thế giới còn đứng yên. Còi hú rồi thì không ai đọc.
- **Đồng hồ đếm ngược dài gấp rưỡi thời gian bạn chơi thử cần.** Người viết truyện biết đường; người chơi lần đầu thì không.
- **Sự kiện, một nhịp thở, rồi lời.** Chuyện lớn vừa xảy ra thì `t.wait(0.8…1.5)` cho mắt nhìn đã, rồi khung thoại mới hiện. Đang nói về cái gì thì máy quay ở cái đó (`t.v.look`), và khung thoại không được che nó.
- **Manh mối phải dịch ra tiếng người.** Mỗi mục trong `Saga.CLUES` có `means`: đọc xong thì biết *cái này nghĩa là gì* (tối đa 90 chữ).
- **Quên thì mở sổ.** Phím J: đang làm gì, vì sao, chuyện tới đâu (`known`), manh mối. Thêm tình tiết quan trọng thì thêm vào `known` của phần sau.
- **Đọc thử bằng mắt người lạ**: che hết lời, chỉ nhìn ô việc và dòng vì sao. Nếu không kể lại được mình đang làm gì thì viết lại.

## 3. Skill nào cho việc gì

| Việc | Đọc | Lấy phần nào |
| --- | --- | --- |
| Nhân quả, giấu và lộ, sửa truyện nhạt | `storycraft` | `information-design.md`, `mystery-and-clues.md`, `horror.md`, `diagnostics.md`; mẫu `causal-spine`, `information-plan`, `clue-ledger` |
| Nỗi sợ, trinh thám công bằng, đếm ngược | `genre-craft` | `horror.md`, `mystery-fair-play.md`, `thriller.md` |
| Người chơi tự suy ra | `game-narrative` | `deduction-mechanics.md`: hỏi đáp án, đừng đọc đáp án |
| Lựa chọn, ghi nhớ, kể bằng đồ vật | `game-storytelling` | `branching-and-state.md`, `environmental-storytelling.md` |
| Một câu đố trong phòng | `environmental-mystery` | cả tệp |
| Mở cảnh, nối cảnh, lý do của từng việc | `tank-rush-continuity` | cả tệp; chạy `mach.cjs` sau mỗi lần đổi truyện |

## 4. Nhịp đáng sợ dùng được ở đây

- **Tử tế quá mức.** "Kính chào quý khách" nói lúc cửa khoá ngoài. Giọng không bao giờ gằn.
- **Con số sai một.** Đếm hai mươi ghế ra hai mươi mốt người.
- **Thứ đã xảy ra rồi.** Cái thùng không kêu tích tắc: nó nổ từ lâu lắm rồi.
- **Đứng ở chỗ xa nhất mới bị gọi về.** Cú lật chỉ đáng sợ khi người chơi đang ở sai chỗ. Tờ việc hoá tím lúc cả đội đứng cuối hành lang, cách giường năm căn phòng, ngay sau khi tưởng mình thoát được. Bản đầu cho nó đổi màu trong phòng, giường cách ba bước: chủ dự án chơi xong nói không thấy sợ.
- **Bạn bè sợ trước mình.** Khoảnh khắc lớn thì cả đội phải phản ứng bằng thân người (dấu `!`, run, khóc, đứng sát vào nhau: `t.emote`, skill `tank-rush-staging`), không chỉ một câu thoại. Đừng cho chạy loạn: chủ dự án thấy "trông kì". Rồi **im hẳn một nhịp** (`imlang`, đèn tắt từng bóng), rồi mới hú còi.
- **Lời dặn phải có giá.** Uống trà là mất trí nhớ, mất một chuyến bay, yếu đi thấy rõ. Dặn mà không nghe cũng chẳng sao thì tờ giấy là đồ thừa (skill `tank-rush-horror` mục 3).
- **Tên mình ở chỗ không thể có.** Sổ khách, thẻ hành lý ố vàng.
- **Nghe trước, thấy sau.** Tiếng dép, ánh đèn, con mắt trong lỗ khoá. Tới cuối phần mới thấy người.
- **Tránh được bẫy mà vẫn mắc.** Đổ trà đi rồi vẫn ngủ, vì thuốc ở cái khăn từ đầu. Dùng một lần thôi, và manh mối phải nằm đó từ trước.
- Cứ hai lần căng thì một lần thở: một câu đùa của đồng đội, một người dễ thương.

## 5. Lời

Đọc `tank-rush-dialogue` trước khi viết câu nào: bảng giọng từng nhân vật, dấu hiệu cringe, công cụ soát.

- Tối đa hai câu ngắn, dưới 125 chữ cái; bấm một cái là qua. `tests/flight.cjs` đếm.
- Nhân vật nói điều họ thấy, không giảng. Người chơi tự nối. Sau một phát hiện lớn chỉ nhắc lại một câu, bằng lời của "Bạn".
- Mỗi người một giọng: loa thì kính thưa, Sáo thì nói nhanh và xin lỗi, Người Soát Vé chỉ biết quy định.
- Vật chứng cho xem bằng hình lớn (`t.look`), chữ trên vật chứng đọc được, lời chỉ thêm điều hình không nói.
- Câu quan trọng không để ở lời vọng (`t.bark`): lúc đang đánh không ai đọc.

## 5b. Dính vào thế giới chung

Sự thật chung, bảng ai giữ sương, con dấu Phủ Bá Hộ, tám mảnh giấy tím: `prototypes/hoi-tho-san/truyen/the-gioi.md`. Truyện mới phải trả lời được: **ai đã gọi, và sao trước đó không ai trả lời?** Rồi có ít nhất một dòng `THREADS` (`dist/quests.js`), thấy được bằng mắt ở cả hai chuyến.

- Việc làm theo thứ tự nào cũng được: nhớ lại thì thêm một câu, không cảnh nào được cần một việc khác.
- Truyện đúng với mọi số người từ tối thiểu tới 8: cách viết ở `tank-rush-guild` mục 5b. Khi thêm người, hỏi lại câu hỏi của truyện: đông hơn thì nó **nặng hơn ở chỗ nào**?
- Con số thuộc về thế giới (hai mươi vé, thuyền bốn chỗ) thì đứng yên; con số thuộc về đội (giường, tách trà, vali) thì đi theo đội. Lẫn hai loại là truyện hết khớp.

## 6. Mã

`dist/saga.js` thêm cho khung kể chuyện (`tale.js`):

| Gọi | Làm gì |
| --- | --- |
| `yield* t.wake()`, `t.sleep()`, `t.lids(0..1, giây)` | Mí mắt |
| `yield* t.look('ve', 'toi', câu…)` | Phóng to vật chứng (hình trong `truyen-anh.png`), cả thế giới đứng yên |
| `t.goal(chữ, …dấu)`, `t.why(chữ)` | Việc đang làm và vì sao; hiện trên đầu màn hình và trong sổ tay |
| `t.gone(người, true)` | Cho ai đó mờ dần rồi đi, đừng để biến mất giữa mắt người xem |
| `t.find('khan')`, `t.knows('khan')` | Manh mối; khai trong `Saga.CLUES.<việc>`. Thua, lặp lại, đi lần nữa vẫn còn |
| `t.reveal()` | Con dấu đổi thành cấp thật (`truth` trong `quests.js`) |
| `yield* t.turn(2)` | Sang phần 3 (đếm từ 0). `app.js` dựng bản đồ mới, cả phòng đi theo |
| `t.close(chữ, kết, đúng?)` | Hết truyện. `đúng?` sai thì việc vẫn còn treo trên bảng |
| `t.bag.<tên>` | Số nhỏ mang sang phần sau và lưu lại khi tắt máy |

Trong `quests.js` một truyện là `parts: [{kind, land, part, at, soFar}, …]`; kịch bản là `S.<id>1`, `S.<id>2`… Chuyến Bay 07 nằm gọn trong `dist/flight.js` (bản đồ, trùm, kịch bản) và `dist/flight-art.js` (hình). Truyện sau cũng nên một cặp tệp như vậy.

**Thua thì kể tiếp.** Đừng hiện "Bạn đã thua" giữa truyện. Nổ thì tỉnh lại ở ghế, gục hết thì đứng lại ở cửa máy bay, kẻ xấu nói một câu biết là bạn đã quay lại; mỗi vòng cho dễ hơn một chút; manh mối giữ nguyên.

## 7. Chạy thử

```bash
node .claude/skills/tank-rush-guild/scripts/story-bots.cjs dao all 1 v
```

Cả truyện bằng chữ trong vài giây: đọc từ đầu tới cuối như người chơi sẽ đọc. Đọc to lên. `ANSWER=1` cho nhánh kia.

```bash
node tests/flight.cjs
```

Mọi hình, người, manh mối được gọi tên đều có thật; mọi nhánh hỏng đều dẫn đi tiếp. Truyện mới thì viết một bài thử như vậy. `node tests/trips.cjs dao:3` chơi qua mạng.

```bash
SAGA='{"dao":{"part":1,"bag":{"tinh":1}}}' node .claude/skills/tank-rush-guild/scripts/trip-shots.cjs /tmp/truyen "trip:dao:~Dư một,~Kính chào"
```

Chụp đúng lúc có người nói câu đó, bắt đầu từ phần 2.

## 7b. Bản kể như tiểu thuyết

Truyện sâu nào xong cũng có thêm một bản để đọc: `prototypes/hoi-tho-san/truyen/<tên>-tieu-thuyet.md`. Người kể là một người trong đội, xưng "tôi". Bản này được nói những gì game không đủ chỗ nói, nhưng mọi sự thật, câu thoại chính và thứ tự manh mối phải đúng như trong game (dump bằng `story-bots.cjs … v` rồi so). Viết ra thành lời kể mới lộ lỗ hổng: chỗ nào người kể phải nói "không hiểu sao" là chỗ game cũng đang hở.

```bash
python3 -B .claude/skills/tank-rush-story/scripts/truyen-doc.py prototypes/hoi-tho-san/truyen/chuyen-bay-07-tieu-thuyet.md /tmp/doc --anh
```

Dựng thành một trang đọc (bìa, mục lục, hàng lỗ bấm vé báo đã đọc tới đâu, nhớ chỗ đọc dở). `--anh` cắt lại vật chứng từ `truyen-anh.png`. Tranh cảnh (`anh/canh-*.jpg`) chụp từ game bằng `trip-shots.cjs --bare`: không chữ, không thanh máu. Vẽ lại hình trong game thì chụp và cắt lại.

## 8. Soi lỗ hổng

Làm khi truyện đã chạy trọn. Viết truyện ra thành văn xuôi từ đầu tới cuối: chỗ nào phải viết "không hiểu sao" là một lỗ hổng. Hỏi từng câu:

- **Ai làm chuyện đó lúc đó?** (Máy bay nổ lúc 18:06 thì phi công ở đâu? Đã nhảy dù từ 17:30.)
- **Vì sao không ai làm điều dễ nhất?** (Sao Sáo không nói lên loa? Có nói bảy năm: không có vé thì không ai nghe.)
- **Ai biết điều này, và biết bằng cách nào?** (Qua một đêm là quên, chỉ có chữ là còn: nên mọi lời khuyên đều là chữ viết.)
- **Con số có khớp không?** Đếm người, ghế, chuyến thuyền, năm tuổi.
- **Kẻ xấu được lợi gì?** Ở đây: ít người về thì ít người kể.
- **Mới tới một chỗ, đã ai hỏi "đây là đâu, nãy mình còn ở…" chưa?** Thứ tự và cách soát ở `tank-rush-continuity`.
- **Người phụ này từ đâu tới, sau đó đi đâu?** (Đứa bé chín tuổi đi một mình? Có bà ngoại ghế 10.)

Vá bằng cách **suy ra từ luật đã có**, cho người chơi thấy ở ít nhất một vật hay một câu, rồi thêm câu đó vào bài thử. Phải thêm luật mới để vá thì nghĩ lại.

## 9. Bẫy đã dính

- Bot chơi trọn mà người không hiểu: bot không đọc. Đọc bản chữ, tự hỏi ở từng mục tiêu "mình biết vì sao phải làm việc này chưa?".
- Đáp án sai mà còn để đó thì hai người bấm hoài: câu trả lời sai phải bị gạch đi.
- Lời vọng xếp hàng: sang cảnh mới mà câu cũ còn đang chờ nói. Gọi `t.shush()` khi đổi cảnh.
- Chữ địa hình chỉ được dùng các chữ `network.js` cho qua; ô lạ thì máy khách đứng hình cả phần.
- Trường mới của truyện phải đi qua `wire.js` ở cả ba chỗ (`rows`, `READ`, `Scene.fill`), kể cả lúc giá trị là 0.
- `engine.tale.bag` chỉ có ở máy chủ phòng. Hình và khung thoại đọc `s.tale`.
- Bình minh phủ một lớp sáng lên cảnh thì mọi thứ xám đi. Muốn sáng ra mà rực thì tăng cả độ đậm màu.
