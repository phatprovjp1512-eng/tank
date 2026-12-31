---
name: tank-rush-camp
description: Cầu nối cho sảnh đi lại được của Tank Rush (Quán Trọ Miệng Hầm) và mọi thứ giữ lại sau mỗi lượt, gồm Đồng Cổ, việc đang treo, người được cứu, món ăn, xưởng rèn, thú nuôi, đồ trang trí, bảng truy nã, bậc khó, danh hiệu. Nói rõ dist/journey.js, dist/camp.js, dist/camp-art.js, dist/camp-ui.js làm việc thế nào, luật níu chân người chơi cho tử tế, cách thêm một quầy, một món, một mục tiêu, và công cụ chụp sảnh. Dùng khi sửa sảnh, tiến trình, phần thưởng ngoài trận, hoặc khi người dùng nói chơi xong không còn lý do vào lại.
license: MIT
---

# Quán Trọ Miệng Hầm và Hành Trình

Trang chủ → **Vào Hội Thợ Săn**: một căn phòng 18 × 11 ô đi lại được. Mọi thứ nằm ở đây thay vì trong bảng chọn. Bàn Cô Mận, cổng dịch chuyển và các chuyến đi: `tank-rush-guild`.

## 1. Vì sao có sảnh

Bốn lý do vào lại, mỗi lý do nằm ở một chỗ nhìn thấy được:

| Lý do | Ở đâu |
| --- | --- |
| "Còn một việc nữa là xong" | Bảng Việc Đang Treo: ba mục tiêu, không hết hạn, đổi được một cái mỗi lượt |
| "Lần sau thử cách khác" | Bếp bán món có cả lợi lẫn hại; mỗi lần vào quán lại được chọn một trong tám tướng |
| "Trùm đó tôi chưa thắng đẹp" | Bảng Truy Nã và sáu bệ thờ giữ huy chương từng trùm; bậc khó mở dần |
| "Quán này là của tôi" | Ba người được cứu mở ba góc quán; thú nuôi; tám món trang trí |

Quán **đổi theo người chơi**: lần đầu vào bếp lạnh tanh, xưởng tối, chuồng trống. Cứu ai dưới hầm thì góc đó sáng lên. Người trong quán nói về lượt vừa rồi, về trùm sắp gặp.

## 2. Níu chân, nhưng tử tế

Chủ dự án muốn game cuốn. Ta làm bằng cách cho người chơi có việc **muốn** làm, không bằng cách bắt họ quay lại:

- Lượt thua vẫn được Đồng Cổ. Bỏ giữa chừng vẫn được tính phần đã đi. Chưa dọn phòng nào thì không tính là một lượt.
- Đồng Cổ mở **thêm lựa chọn** (món ăn có giá phải trả, thú, đồ trang trí). Không mua được máu hay sát thương: người mới và người cũ vào hầm mạnh như nhau.
- Không điểm danh, không đếm ngược, không quay thưởng, không tiền thật, không mất thứ đã có.
- Mỗi bậc khó thêm **một luật** (`TIERS` trong `dist/prep.js`), không chỉ thêm máu.
- Không bao giờ có hơn ba mục tiêu cùng lúc.

**Xưởng Rèn đang để trống.** Trước 24/12/2026 xưởng bán Tài Lẻ; chủ dự án bỏ Tài Lẻ vì không hấp dẫn, sau này sẽ thêm tính năng khác vào chỗ đó. Hiện Cô Thợ Rèn chỉ nói chuyện. Bản lưu cũ có `open` thì `load()` trả lại đủ Đồng Cổ (bảng `GONE` trong `journey.js`), một lần. Bớt chỗ tiêu nên mua hết mọi thứ mất khoảng 11 lượt: tính năng mới nên có chỗ tiêu Đồng Cổ.

Đọc thêm khi cần: `retention-strategy` (chỗ người chơi rời đi), `reward-moments` (một khoảnh khắc thưởng), `game-design-patterns`, `save-systems`.

## 3. Mã nằm ở đâu

| Tệp | Giữ |
| --- | --- |
| `dist/journey.js` | Luật của mọi thứ giữ lại. Không màn hình, không đồng hồ. `load` nhận chữ hỏng, tệp sửa tay, bản cũ, và luôn trả về một hành trình lành lặn. `finish(j, run)` cộng một lượt, trả về phiếu nhận |
| `dist/camp.js` | Đồ đạc đứng đâu, chặn đường ở đâu, đứng đâu thì dùng được gì, ai nói câu gì |
| `dist/camp-art.js` | Vẽ quán. Hình vẽ bằng `python3 -B assets/art-src/quan-tro/build.py` |
| `dist/camp-ui.js` | HTML của các quầy. Nút mang `data-do` (mua, an, bac, dat, doi), `wireInn` trong `app.js` xử lý |
| `dist/app.js` | `startInn`, chọn tướng (`innPick`, `lookAt`, `takeHero`, `pickDown`), `useSpot`, `innStep`, `bankRun`, `openDungeon`. Lưu ở `localStorage`, khoá `rush-hanhtrinh` |
| `dist/network.js` | `cleanKit`: món ăn, thú, bậc của mỗi người khi vào phòng. Bậc của phòng là bậc chủ phòng chọn |

Quán chạy bằng engine thật ở chế độ `camp`: đi, bắn, Q như trong trận; ba bù nhìn ở sân sau để thử chiêu.

## 4. Phòng phải đầy, người phải có việc

Bản đầu rộng 24 × 14 ô, tám tướng đứng vòng tròn nhìn lửa: chủ dự án chê phòng to, người bé. Bản này giữ ba luật:

- **Nhỏ**: khoảng hai màn hình mỗi chiều. Đứng ở đâu cũng thấy ít nhất ba góc có người. Thêm đồ thì chen vào chỗ trống, đừng nới phòng.
- **Tướng cao bằng người trong quán** (`TALL = 4/3`, camera 1,5: một điểm ảnh của tướng là đúng hai điểm ảnh trên hình). Chỉ phóng hình; va chạm và tốc độ giữ nguyên.
- **Mỗi tướng một góc, một việc** (`JOBS` trong `camp.js`: chỗ đứng, chỗ khách đứng `use`, chữ dưới tên; động tác ở `campWorker` trong `camp-art.js`). Việc phải lấy từ tư thế có sẵn trong bộ sprite (nạp đạn, khiên, giật dây…) cộng một món đồ nghề, để không phải vẽ thêm tướng. Khách lại gần thì dừng tay, quay sang nhìn; bấm E thì nói một câu mách cách đánh (`TALK`). Đang chơi tướng nào thì góc đó trống.

Toạ độ đồ đạc chỉ nằm ở `THINGS`; `camp-art.js` hỏi `footOf('tên')`, đừng chép số sang đó. Món nào khách phải đứng trước mặt thì chừa ít nhất 50 px dưới chân nó: quầy sát tường dưới là không ai mua được. `tests/journey.cjs` đi bộ thử tới mọi chỗ (`CELLS=1` in ra mỗi chỗ rộng bao nhiêu).

## 5. Chọn tướng: chạm thẳng vào người

Chủ dự án muốn chọn người như chọn trong phòng khách: ở ngoài thì chạm vào ai là chọn người đó, đã vào chơi thì không đổi.

- `startInn` mở quán với `innPick` (`arena.inn.pick`): chưa ai điều khiển được, nhân vật của người chơi không vẽ, `innStep` không tìm quầy nào.
- `on` rỗng là đang nhìn cả quán; `on = 'blade'` là đang xem Song Kiếm. `campLens` trong `camp-art.js` giữ máy quay cả hai cảnh: gần 2,25 lần, thẻ nằm bên phải (bên trái nếu người đó đứng sát tường phải, `campFar`), điện thoại dựng đứng thì thẻ nằm dưới.
- Ngón tay trúng ai: `Camp.heroAt(x, y, nới)`. Kéo quá một đoạn ngắn thì là kéo phòng, không phải chọn.
- Thẻ: `CampUI.hero`, chữ của từng tướng ở `KIT`. Số máu, giáp lấy từ engine, đừng chép tay.
- `takeHero` gọi `endPick`, đặt người đó ở `Camp.out(id)`; từ đây **không chỗ nào trong quán được đổi tướng**: bảng chế độ mở trong quán không có hàng tướng, bảng tạm dừng chỉ mời về màn hình chính. Thêm quầy mới thì giữ luật này. `tests/inn.cjs` nói chuyện với cả bảy người còn lại và đòi tướng phải giữ nguyên.
- Sân tập Test Nhân Vật và phòng chờ chơi mạng (trước khi vào trận) vẫn đổi được.

## 5b. Lần đầu vào Hội: ngồi xuống ăn, rồi có người gõ cửa

Ai chơi **xong** phần mở đầu thì lần kế tiếp vào Hội gặp cảnh này, đúng một lần (`Tale.SCRIPTS.don` ở cuối `dist/school.js`). Lời là của chủ dự án: `prototypes/hoi-tho-san/truyen/kich-ban-mo-dau.md`, đoạn *Quán Trọ Miệng Hầm*. Bỏ qua phần mở đầu thì không gặp, chọn tướng như thường.

- Cờ `journey.guild.don = 'cho'` đặt trong `bankTrip` khi thắng; `startInn` thấy cờ thì vào thẳng bằng Nam, `takeHero` đặt người đó ở **cửa quán bên trái** (`Camp.GATE`) rồi gọi `Tale.scene(engine, 'don')`. Xong mới xoá cờ, nên thoát giữa chừng thì lần sau gặp lại từ đầu.
- `Tale.scene` là cách diễn một cảnh **ngay trong quán**, không có chuyến, không có hầm (`t.d` rỗng). Trong lúc đó `innStep` chỉ đưa ra chỗ của cảnh (`state.tale.spots`), không quầy nào dùng được; máy quay theo `v.look` (có `z` là độ gần).
- Người của cảnh là `t.folk(id, x, y, {sheet: 'h', kind: 'red', scale: Camp.TALL, straight: true})`. `straight`: đi thẳng, không dò đường, nên tự đặt vài điểm vòng qua đồ đạc. Ngồi ghế thì tướng của người chơi được cất đi (`away`), vẽ bằng một người của cảnh (`act: 'ngoi'`).
- Người chơi tự làm hai việc: đặt súng lên bàn cho Cô Mận ghi số (`v.ban.sung`, `v.bare = true`), kéo ghế lại ngồi với Út. Đồ trên bàn vẽ ở `campMeal`, tấm khiên dựng bên bếp ở `campShield` (`camp-art.js`).
- Hết cảnh: `journey.guild.nhat` từ `''` thành `go` (có người gõ cửa, chỗ `hien` ở cửa quán), mở cửa thì thành `so` (Chú Tư ngồi hơ sổ ở `Camp.CHUTU`). Ô NHẬT KÝ ở góc phải và trong bảng Việc Đang Treo lấy chữ từ `Quests.diary`.
- Sau cảnh, câu đầu của Cô Mận và Hiệp Sĩ Khiên lấy ở `NEWS` (`camp.js`, điều kiện `j.guild.nhat`).
- Xem cả cảnh: `NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-camp/scripts/welcome-shots.cjs <thư mục> [red|green] [--phone]`; kiểm thử: `tests/inn.cjs --only=opening`.

## 6. Thêm một thứ

- **Mục tiêu**: một dòng trong `GOALS`: `need`, `dong`, `add(run)` trả về số cộng thêm của một lượt. Lượt bình thường phải xong trong 1–3 lần. Cần một thứ chưa mở thì thêm `ok(j)`.
- **Món ăn**: `MEALS` trong `dist/prep.js`. Luôn có cả lợi lẫn hại; lợi hơn hại rõ ràng thì ai cũng chọn một món.
- **Thú, đồ trang trí**: `PETS`, `DECOR`. Chỉ để nhìn. Vẽ ở `assets/art-src/quan-tro/art.py`.
- **Tướng mới**: thêm một góc vào `JOBS` và một `case` trong `campWorker`, ba câu trong `TALK` (`camp.js`), một dòng trong `KIT` (`camp-ui.js`); thiếu thì `tests/journey.cjs` hoặc `tests/inn.cjs` báo.
- **Quầy mới**: chỗ đứng trong `Camp.spots`, bảng HTML trong `camp-ui.js`, một `case` trong `useSpot`, và lối tắt trong bảng tạm dừng (cho ai lười đi bộ).
- **Khoá lưu mới** (`save('…')` trong `app.js`): nếu là thứ người chơi *đã chơi được* chứ không phải cài đặt thì thêm vào `startOver()`, cả khoá lẫn biến đang giữ trong bộ nhớ; thiếu là nút Chơi lại từ đầu còn sót. `tests/inn.cjs --only=again` soát chuyện này.
- **Trường lưu mới**: thêm vào `fresh()` **và** `load()`; thiếu ở `load()` là mất sau khi tải lại trang.

Đồng Cổ: một lượt cho khoảng 15–60. Giá 15–60 một món: mua được một thứ sau một, hai lượt.

## 7. Đo và xem

```bash
node tests/journey.cjs
```

```bash
node bundle.cjs releases/Tank-Rush.html && node tests/inn.cjs /tmp/quan
```

Trình duyệt thật: bấm vào từng tướng rồi chọn, đi tới từng quầy, bấm E, mua, xuống hầm, nhận phiếu, về quán; máy tính và điện thoại. Chỉ một phần: `--only=choosing|newcomer|regular|phones`. Hình lúc chọn: `hud-shots.cjs <thư mục> choose [--hero=blade]` trong skill `tank-rush-hud`.

```bash
node .claude/skills/tank-rush-camp/scripts/camp-shots.cjs /tmp/quan-anh all start ban:blade o:300:600 --full --as=knight
```

## 8. Bẫy đã dính

- Trên điện thoại cả khung hình bị thu nhỏ: chữ vẽ trong canvas phải nhân `K` (xem đầu `drawCamp`), nếu không chỉ còn 5–6 px.
- Hai nơi cùng ghi một lượt (trang kết quả và nút Về quán trọ) thì được thưởng gấp đôi: mọi đường đều qua `bankRun()`.
- Trong phòng nhiều người, mỗi máy tự ghi hành trình của mình. Chủ phòng không gửi hành trình, chỉ gửi kết quả trận.
- Chó mèo vịt đi theo dưới hầm chỉ là hình: không va chạm, không đỡ đạn, không báo quái.
- Chạm trên điện thoại còn sinh ra một cú `click` sau đó, rơi đúng vào nút vừa hiện dưới ngón tay: `touchend` trên canvas phải `preventDefault` khi đang chọn tướng.
- Lớp tên `body`, thẻ `header`, `footer` trong bảng nổi dính CSS của màn hình chính: đặt tên khác (`head`, `foot`).
