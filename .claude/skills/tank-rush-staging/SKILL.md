---
name: tank-rush-staging
description: Cầu nối cho việc cho nhân vật nhỏ xíu của Tank Rush diễn được cảm xúc trong cảnh kể chuyện - dấu trên đầu (giật mình, run, khóc, lặng người), ai đứng đâu, ai nhìn ai, lúc nào im, lúc nào nói, ai nói câu nào khi đi một mình hay đi tám người, chủ phòng đứng ra nói chính. Kèm nhịp chữ (đọc kịp không), luật không cho nhân vật chạy loạn, và cách chụp lại toàn bộ lời thoại trong game. Dùng khi thêm một cảnh có nhiều người, khi người dùng nói nhân vật đứng đơ, chạy loạn trông kì, bị đẩy nhanh quá, chưa kịp hiểu, hoặc khi một câu nói không khớp với người nói.
---

# Cho nhân vật 42 điểm ảnh biết diễn

Hình người chỉ cao 42 điểm ảnh, mặt có bốn điểm ảnh. Diễn bằng **tư thế, khoảng cách, dấu trên đầu và thời gian**, không diễn bằng mặt.

## 1. Mỗi cảnh trả lời bốn câu

1. Ai biết chuyện trước? Người đó nhìn trước, những người khác quay theo.
2. Mỗi người muốn gì *lúc này*? Một người sợ, một người đòi đi, một người lo cho người khác. Hai người cùng một ý thì bỏ bớt một câu.
3. Đứng đâu? Sợ thì đứng sát vào nhau (`huddle`). Giận thì bước tới. Giấu gì thì đứng tách ra. **Không ai chạy vòng vòng**: chủ dự án thấy cảnh chạy loạn "trông kì", và người chơi không đọc được chữ khi hình chạy.
4. Im ở đâu? Trước câu quan trọng nhất phải có một nhịp im (`t.wait(0.8)`).

## 2. Dấu trên đầu

`t.emote(loại, ai, giây)`; `ai` là một người, một danh sách, hoặc bỏ trống là cả đội. `Infinity` là giữ tới khi `t.calm()`.

| Loại | Nghĩa | Dùng khi |
| --- | --- | --- |
| `giat` | `!`, người nẩy lên | Đúng khung hình chuyện xảy ra. Đặt **trước** câu nói, chờ 1–1,5 giây rồi mới có người hỏi |
| `hoi` | `?` | Không hiểu. Dùng một mình, đừng cho cả đội |
| `run` | Người rung, giọt mồ hôi | Sợ kéo dài |
| `khoc` | Nước mắt | Một hai người thôi, và phải có lý do nói ra bằng lời |
| `im` | Ba chấm | Không biết nói gì |

Cả đội cùng một dấu chỉ hợp cho khoảnh khắc đầu. Sau đó mỗi người một kiểu.

## 3. Ai nói câu nào

- `toi` là chủ phòng: nói câu chính, quyết định, hỏi chuyện người lạ. `ban` là lần lượt các đồng đội: lo, cãi, nhớ ra, đùa. Ai tự tay xem món đồ thì người đó tả món đồ (`t.look` lấy theo người bấm).
- Bạn bè cùng chơi đều có câu của mình, không ai chỉ đứng nghe. Chủ phòng chỉ là người *đứng ra nói*, không mạnh hơn, không được chọn một mình: câu hỏi là cả đội bỏ phiếu.
- Đi một mình thì `ban` về lại `toi`: câu phải đúng cả khi không có ai để nói cùng. Số người viết bằng `{n}`, `{N}`, `{một|nhiều}`.
- Thứ tự một đoạn bàn nhau: phản ứng → câu hỏi → tin xấu → quyết định. Người quyết định là `toi`, và quyết định đó thành mục tiêu ngay câu sau.

## 4. Nhịp

- Chữ trên hộp thoại chờ người chơi bấm. Lời bay (`bark`, `pop`) tự tắt: tối thiểu 1,1 giây cộng 0,045 giây mỗi chữ cái, đã có sẵn trong `t.bark`, đừng tự đặt ngắn hơn.
- Bấm nhanh không được trôi mất câu: hộp thoại mới mở thì 0,2 giây đầu không nhận phím (`tale-ui.js`).
- Có mục tiêu mới thì chờ người chơi đọc xong rồi đồng hồ mới chạy. Báo động cũng vậy: thế giới dừng, nói ai tới, để làm gì, mình làm được gì; **rồi** mới đếm giây.
- Trước khi vào đoạn có đồng hồ, cho một quãng đi dạo không ai giục.

**Ai đang nói thì người đó phải ở trong hình.** Trước mỗi câu của người trong truyện, hỏi: người đó đang đứng ở phòng nào, có ai che không, máy quay (`t.v.look`) có đang nhìn tới không. Nói về bức tường thì máy quay phải thấy bức tường. Câu "mọi người lại đây" thì mọi người phải đi lại thật (cảnh chụp hình cuối Chuyến Bay 07).

## 5. Người chơi chọn làm gì thì phải thấy mình làm việc đó

Chủ dự án, về câu "Níu áo ông ấy lại": "phải có cảnh nhân vật chính lao tới níu nữa chứ, trên khung hình đang đứng yên chỉ có trò chuyện". Câu trả lời nào là một **động tác** (níu, bịt miệng, nắm tay, che mắt) thì diễn động tác đó trước, rồi người kia mới nói. Câu trả lời là lời nói thì nhân vật cũng phải đi lại gần người mình nói với.

| Hàm trong `dist/tale.js` | Làm gì |
| --- | --- |
| `t.beside(h, f, xa, thấp)` | Chỗ đứng cạnh `f`, phía `h` đang ở |
| `yield* t.run(h, x, y, tốc)` | Nhân vật tự chạy tới đó, tới nơi thì đứng yên chờ |
| `t.grip(h, kiểu, ai)` | Đưa tay ra: `niu` kéo áo, `nam` nắm tay, `cao` đưa tay lên mặt, `cam` nhìn món đồ vừa lấy được |
| `t.shove(h, dx, dy)` | Bị hất ngược ra |
| `t.let(h)` | Buông ra. **Luôn phải gọi**, không thì người chơi không đi được |
| `t.closeUp(chỗ, z)`, `t.backOff()` | Máy quay lại gần 1,3–1,6 lần, rồi trả về. Người bật "giảm chuyển động" thì máy quay không phóng |
| (tự làm, `aboveWords` trong `explore-art.js`) | Trong nhà và trong hầm, khi có khung thoại thì máy quay tự hạ xuống để các nhân vật đứng phía trên khung. Người khác đang nói mà bị khung che thì vẫn phải tự đặt `t.v.look` |

- Một động tác đủ bốn nhịp: chạy tới, chụp lấy, giằng co **trong lúc** người kia đang nói, rồi kết quả (tuột tay, ngã ra, cầm được món gì). Mẫu: `NIU` trong `dist/bus.js`, `NAMTAY` và `TAT1` trong `dist/ward.js`.
- Người bị kéo cũng phải diễn: `f.act = 'giang'`, `f.pull = 1` hoặc `-1`.
- Đồng đội máy cũng chạy tới, đứng cách một bước, không đứng chồng lên ai.
- Đừng để chuyện xảy ra ở phần dưới của phòng: khung thoại nằm ở đó và che mất.
- Quay lại mà xem, đừng đoán. Công cụ này chơi tới đúng câu, chọn một câu trả lời rồi chụp liên tục khoảng bảy tấm mỗi giây:

```bash
STORY=mo NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-staging/scripts/film.cjs <thư mục> 1 red "kéo cần mở cửa" 0 8
```

## 6. Chụp lại mọi câu

```bash
node bundle.cjs releases/Tank-Rush.html
```

```bash
NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-dialogue/scripts/line-shots.cjs <thư mục> dao:1
```

Bot chơi hết các ngã rẽ, mỗi câu mới là một tấm hình cùng tên người nói, thứ tự như trong game. Đọc `<thư mục>/dao.json` từ trên xuống như đọc kịch bản: câu nào không trả lời câu trước, câu nào tả sai tấm hình, câu nào người mới vào không hiểu thì sửa. Lần đầu dùng nó đã lòi ra tấm thẻ an toàn mang tên "Phiếu Góp Ý" và cái thùng gỗ bị gọi là thùng sắt.

Skill cùng nhóm: `tank-rush-dialogue` (từng câu), `tank-rush-continuity` (cảnh này dẫn sang cảnh kia), `animation-principles`, `scene-architecture`.
