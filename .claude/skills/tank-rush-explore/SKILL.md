---
name: tank-rush-explore
description: Cầu nối cho khu lớn để tự khám phá trong Tank Rush (khách sạn 24 phòng, hòn đảo 9 khu của Chuyến Bay 07) và cho khung dist/explore.js. Gồm cách khai một ngôi nhà (phòng, đồ vật, cửa, chìa), hai lớp thời gian, giấy tờ, sổ câu hỏi, ổ khoá số, túi đồ, chỗ núp, người đi tuần, trận đánh khoá phòng, lưu giữa chừng, chơi mạng, bot đi thử, công cụ chụp từng phòng. Dùng khi thêm hay sửa một phòng, một cánh cửa, một món đồ, một tờ giấy, khi làm khu khám phá mới, hoặc khi người chơi bị kẹt, lạc, thấy phòng trống.
---

# Khu để tự khám phá

Luật với người chơi (không chỉ đường, đồ dùng được thì viền vàng, đồ vô dụng phải vui) nằm ở `tank-rush-room-puzzle`. Bí ẩn và nhịp nằm ở `tank-rush-long-mystery`. Tệp này nói về **khung**.

| Tệp | Giữ |
| --- | --- |
| `dist/explore.js` | Luật: phòng, cửa, đồ, giấy, câu hỏi, hai lớp thời gian, núp, đi tuần, đánh, giường. Không màn hình |
| `dist/explore-art.js` | Vẽ tường, sàn, đồ (`KINDS`), giấy tờ, sổ tay, bản đồ, cửa |
| `dist/hotel.js` | Khách sạn Mây Lành (`khachsan`, phần 5) |
| `dist/landing.js` | Hòn đảo bảy năm sau (`dao6`, phần 6), buổi sáng cuối cùng ở khách sạn (`sang`, phần 7) và chuyến bay cuối (phần 8) |

## 1. Khai một ngôi nhà

```js
Explore.house('ten', {name, start: 'phong', dim: 0.3, bed: {room, x, y, *say(t, h, why) {}},
  rooms: {phong: {name, w: 14, h: 7, look: 'vach', things: [['ban', 3, 2, {act: 'Xem bàn', pop: '…'}]]}},
  doors: [['c1', 'phong', 5, 'phongkhac', 2, 'n', {key: 'chia1', day: '-'}]],
  path: ['ban', 'c1', '@phongkhac'], goal(h) { return ['Việc phải làm', 'Vì sao']; }, scenes: [{id, in: 'phong', *run(t, h) {}}]});
```

- Khung tự xếp phòng lên bản đồ. Phòng để 8–16 ô ngang, 6–9 ô dọc; phòng to hơn thì thấy trống.
- Một món đồ: `act` là chữ trên nút (động từ + món); `pop` một câu trên đầu, `say` nhiều câu, `doc` mở giấy, `get`/`need`/`no` lấy và cần đồ, `ask`/`tell` mở và trả lời câu hỏi, `find` manh mối, `run` kịch bản riêng, `hide` chỗ núp, `once`, `again`, `if: 'a !b'`.
- `d` và `n`: món đó lúc trong ngày và lúc bảy năm sau. `false` là không có mặt.
- Cửa: `'n'` đi lên qua tường trên, `'e'` đi sang phải. `day`/`now` ghi điều kiện mở của từng lớp; `'-'` chỉ mở bằng chìa hoặc cảnh riêng; `'x'` không bao giờ mở.
- `goal(h)` trả về [việc, vì sao], tính lại mỗi khung hình từ những gì đã làm. Không ghi chỗ phải tới.
- `path` là lời giải cho bot. Người chơi không bao giờ thấy nó.

Mọi chuyện đã xảy ra là một tập chữ ngắn `h.f`: `u_` đã dùng, `i_` trong túi, `d_` đã đọc, `q_`/`a_` câu hỏi mở và đã trả lời, `c_` cửa đã mở, `r_` phòng đã tới, `e_` cảnh đã diễn.

## 2. Phòng phải đáng vào

- Mỗi phòng có **một việc** của nó, một người hoặc một dấu vết, và 5–9 thứ xem được. Khách sạn: 24 phòng, 188 thứ.
- Vào phòng lần đầu thấy ngay một thứ khác thường (giường trống, bức tường mới dán giấy).
- Đồ đứng lộn xộn có lý do, đừng xếp thành hàng. Chừa đường đi; `tests/khach-san.cjs` đo từng món có với tới được không.
- Quay lại phòng cũ phải có gì đổi: người đã dậy, đèn đã sáng, giấy đã mất.

## 3. Hai lớp thời gian

`h.shift(1)` ra bảy năm sau, `h.shift(0)` vào lại ngày cũ. Dùng để: cửa khoá bên này thì mục bên kia; đồ đông đá thì đã tan; người ngủ bên này thì bên kia còn lại cái giường. Đánh nhau chỉ ở lớp bảy năm sau, đi tuần chỉ ở lớp trong ngày. Lớp nào cũng phải nhìn ra ngay: màu tường, ánh sáng, tiếng.

## 4. Người đi tuần, trận đánh, giường

- **Luật của chủ dự án: map giải đố thì không vũ khí, không chiêu, trừ khi nhặt được vũ khí ngay trong map đó.** Phần mới nào thiên về tìm đồ, giải đố thì mặc định là tay không.
- `bare: '!cosung'` (của nhà): khi các chữ đó còn đúng thì không ai cầm gì trong tay (không bắn được, ô súng và nút Q ẩn đi, hình tướng là bộ `taykhong` trong `manifest.json`). `bare: ''` là cả ngôi nhà. Phần không có nhà thì ghi `bare: 1` ở dòng của phần đó trong `quests.js`; kịch bản cho vũ khí bằng `t.v.bare = false`.
- Chiêu: `Explore.unskilled(v)` đúng khi tay không, hoặc khi các chữ `green` của nhà còn đúng (`green: '!biet'` trong `school.js`: đã cầm súng mà chưa lăn lần nào thì chưa có nút Q).
- Nhặt vũ khí thì phải **thấy** nhặt: đồ nằm ở một chỗ mở được (`tugiu`, `thungvk`), chạy tới, với tay, tiếng `nhatdo`, rồi mới đổi.
- `hold(D, from)` (của nhà): trả về một câu thì chưa ai bước qua cửa đó dù cửa mở (ví dụ chưa có vũ khí mà bên kia có quái).
- Tướng mới cầm đồ lúc đứng và chạy thì cần thêm bộ `taykhong`. Nam và Út vẽ bằng bộ xương `assets/art-src/chuyen-di/xuong.py` (8 khung, 8 hướng, mỗi tư thế một hàng); sáu tướng kia ở `tay_khong_ba.py`. Đừng chạy `tay_khong.py` nữa. Hai anh em lúc rơi có bộ `roi` riêng (`chuyen-di/roi.py`, hàng 0 rơi, hàng 1 nắm tay nhau, hai người cách nhau đúng 34 px).
- **Tay phải vẽ trong sprite hoặc theo đúng cỡ bàn tay của sprite (3–4 px), nối từ vai.** Khối vuông ghép thêm trong mã từng ra cảnh tay mọc từ mặt, tô mì che cả người. Vẽ tư thế mới thì xem phóng to gấp 5 ở đủ các hướng, đừng chỉ xem ảnh cả màn hình.
- **Ghế quay về bàn.** Chủ dự án chê "ngồi trên ghế mà ghế không quay về bàn". Ghế có bốn hướng: ghế vẽ bằng mã dùng `ExploreArt.kit.chair(b, way, …)` hoặc món `ghequan` với `{quay: 'E'|'W'|'N'|'S'}`; ghế trong bảng hình khách sạn là `ghean`, `ghenho` với `{quay: 'e'|'w'|'n'}` (không ghi là nhìn thẳng ra). `quay` là hướng người ngồi nhìn. Ghế đẩu dưới người ngồi: `don: <cao>` của người đó. Người ngồi nhìn về đâu thì `a` ghi hướng đó, rồi chụp phòng bằng `house-shots.cjs` mà xem mông có nằm trên mặt ghế không. Ghế băng (`ghedaitd`): chân người ngồi thấp hơn chân ghế khoảng 1–4 px.
- `guard: {if, warn: 8, every: [75, 115], safe: [...], words: [...]}`. Tiếng ủng rồi vệt đèn dưới khe cửa trước khi vào 8 giây. Phòng nào ông ấy vào được cũng phải có chỗ núp.
- `yield* h.fight('phong', ['validoi', …], {text, why, chief})` khoá phòng lại tới khi xong. Trả về `false` nếu cả đội gục.
- Bị bắt, gục, ngất đều về `bed`: **không mất đồ, không mất manh mối**, chỉ mất đường đi. Luôn có một câu nói vì sao tỉnh dậy ở đó.

## 5. Lưu giữa chừng

`h.write()` chạy mỗi khi có chữ mới trong `f`, game lưu vào máy (`Saga.clean`: tối đa 4.000 chữ cái). Về nhà rồi quay lại thì vào đúng phần đó, đủ đồ. Muốn chuyện gì còn sau khi tải lại trang thì nó phải là một chữ trong `f` hoặc một số trong `tale.bag`, không phải biến trong kịch bản. Cảnh dài thì ghi một chữ ở mỗi khúc (`ngoai`, `gaplam`, `nghe`).

## 6. Chơi mạng

Đồ đạc không gửi qua mạng: khách nhận `x = {id, f, now, lock, g}` rồi tự vẽ từ cùng một bảng. Vì vậy:

- Thêm nhà mới thì tên phải có trong `Explore.HOUSES` của cả hai máy, tối đa 32 phòng (`Dungeon.valid`).
- Cả đội đổi lớp thời gian cùng lúc; ai núp thì người đó núp; máy đi theo người dẫn đầu qua cửa.
- Câu hỏi và ổ khoá số là của chung: số nhiều người vặn nhất được thử.
- `node tests/trips.cjs dao:3` cho ba người chơi trọn truyện qua mạng giả lập, soi mọi khung hình.

## 7. Thử và xem

```bash
node tests/khach-san.cjs khachsan 7 v
```

Trong bài này có cả một người tò mò (`tests/to-mo.cjs`): với tới cái gì là bấm cái đó trước, rồi mới lo việc chính. Người chơi thật đi như vậy, nên thêm phòng hay món mới thì để người này đi hết một lượt. `line-shots.cjs` cũng dùng chính người này để chụp lời thoại phần 5 tới 8.

Bot đi hết nhà, in từng bước. Trước đó bài thử kiểm mọi món với tới được, mọi tờ giấy, món đồ, câu hỏi có thật, và đi thử nhiều thứ tự để chắc lúc nào cũng còn đường. Thay `khachsan` bằng `dao6` cho hòn đảo, `sang` cho buổi sáng cuối cùng.

```bash
node bundle.cjs releases/Tank-Rush.html && node .claude/skills/tank-rush-explore/scripts/house-shots.cjs /tmp/nha khachsan all
```

Chụp từng phòng. Một phòng cụ thể: `phong[:0|1][:chữ+chữ][@x,y][!giây][*tờ giấy][=n][~giây]`, thêm `--phone`, `--tall`. `~2` gọi người đi tuần vào phòng từ 2 giây trước.

```bash
FREE=60 node tests/monkey.cjs dao:5
```

Bấm bừa một phút rồi xem có đi tiếp tới hết được không.

## 8. Bẫy đã dính

- **Đi xuyên đồ.** Món mới phải có ô chân trong bảng `FOOT` (hoặc `box: […]` riêng). `node tests/do-vat.cjs nha` báo món nào đứng mà không chặn. Cách vẽ đồ, sàn, tường cho khỏi nhựa và cách xem phòng mà chưa cần dựng bản phát hành: `tank-rush-props`.
- **Chữ khoá của món đồ không phải chỗ ghi riêng.** `doc`, `act`, `pop`, `say`, `get`, `need`, `hide`, `clock`, `ask`, `tell` là chữ `explore.js` tự đọc. Vệt lướt ở Gian Ba từng ghi `doc: 1` để vẽ dọc: lại gần thì hiện nút "Đọc", bấm là hỏng game. Muốn truyền số cho hình vẽ thì đặt tên khác (`len`, `ngang`). `NHAPMON=tomo node tests/nhap-mon.cjs` bắt lỗi này.
- Trùm gọi quái, quái rơi ra sau tường: đánh không tới, phòng không bao giờ mở. `fight` giờ kéo chúng về mỗi khung hình.
- Tướng nhảy xa (Lao Thủ, lướt) bay qua tường sang phòng bên. `walls()` giữ họ lại.
- Tên nền có chữ số và nhà hơn 16 phòng làm máy khách từ chối mọi khung hình: người chơi cùng thấy màn hình đứng im mà không ai báo lỗi. Thêm giới hạn mới thì chạy `trips.cjs`.
- Bot đi được không có nghĩa là người đi được: bot biết `path`. Luôn chơi thử một phần bằng mắt qua ảnh.
- Đồ có tên giống nhau ở hai phòng: khung báo "two things called …".
- Dùng lại một ngôi nhà vào ngày khác (`sang` là khách sạn `khachsan`): mọi câu của món đồ phải viết lại theo điều người chơi đã biết. Câu cũ ("Phòng này của ai vậy?") đọc lần hai là sai.
- Người trong nhà không va chạm: chỗ đứng cố định dễ trùng người chơi. Gọi `spare(t, p)` (`landing.js`) để lấy chỗ trống gần đó. Đang nói chuyện thì thế giới đứng yên, nên `House.part` tự cho đồng đội máy bước ra khỏi người khác.
