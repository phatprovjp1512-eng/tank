---
name: tank-rush-camp
description: Cầu nối cho sảnh đi lại được của Tank Rush (Quán Trọ Miệng Hầm) và mọi thứ giữ lại sau mỗi lượt, gồm Đồng Cổ, việc đang treo, người được cứu, món ăn, xưởng rèn, thú nuôi, đồ trang trí, bảng truy nã, bậc khó, danh hiệu. Nói rõ dist/journey.js, dist/camp.js, dist/camp-art.js, dist/camp-ui.js làm việc thế nào, luật níu chân người chơi cho tử tế, cách thêm một quầy, một món, một mục tiêu, và công cụ chụp sảnh. Dùng khi sửa sảnh, tiến trình, phần thưởng ngoài trận, hoặc khi người dùng nói chơi xong không còn lý do vào lại.
license: MIT
---

# Quán Trọ Miệng Hầm và Hành Trình

Trang chủ → **Vào Quán Trọ**: một căn phòng 24 × 14 ô đi lại được. Mọi thứ của Hầm Ngục nằm ở đây thay vì trong bảng chọn.

## 1. Vì sao có sảnh

Bốn lý do vào lại, mỗi lý do nằm ở một chỗ nhìn thấy được:

| Lý do | Ở đâu |
| --- | --- |
| "Còn một việc nữa là xong" | Bảng Việc Đang Treo: ba mục tiêu, không hết hạn, đổi được một cái mỗi lượt |
| "Lần sau thử cách khác" | Xưởng Rèn mở thêm Tài Lẻ; Bếp bán món có cả lợi lẫn hại; tám tướng đứng sẵn để đổi |
| "Trùm đó tôi chưa thắng đẹp" | Bảng Truy Nã và sáu bệ thờ giữ huy chương từng trùm; bậc khó mở dần |
| "Quán này là của tôi" | Ba người được cứu mở ba góc quán; thú nuôi; tám món trang trí |

Quán **đổi theo người chơi**: lần đầu vào bếp lạnh tanh, xưởng tối, chuồng trống. Cứu ai dưới hầm thì góc đó sáng lên. Người trong quán nói về lượt vừa rồi, về trùm sắp gặp.

## 2. Níu chân, nhưng tử tế

Chủ dự án muốn game cuốn. Ta làm bằng cách cho người chơi có việc **muốn** làm, không bằng cách bắt họ quay lại:

- Lượt thua vẫn được Đồng Cổ. Bỏ giữa chừng vẫn được tính phần đã đi. Chưa dọn phòng nào thì không tính là một lượt.
- Đồng Cổ mở **thêm lựa chọn** (Tài Lẻ mới vào vòng mời, món ăn có giá phải trả, đồ trang trí). Không mua được máu hay sát thương: người mới và người cũ vào hầm mạnh như nhau.
- Không điểm danh, không đếm ngược, không quay thưởng, không tiền thật, không mất thứ đã có.
- Mỗi bậc khó thêm **một luật** (`TIERS` trong `dist/talents.js`), không chỉ thêm máu.
- Không bao giờ có hơn ba mục tiêu cùng lúc.

Đọc thêm khi cần: `retention-strategy` (chỗ người chơi rời đi), `reward-moments` (một khoảnh khắc thưởng), `game-design-patterns`, `save-systems`.

## 3. Mã nằm ở đâu

| Tệp | Giữ |
| --- | --- |
| `dist/journey.js` | Luật của mọi thứ giữ lại. Không màn hình, không đồng hồ. `load` nhận chữ hỏng, tệp sửa tay, bản cũ, và luôn trả về một hành trình lành lặn. `finish(j, run)` cộng một lượt, trả về phiếu nhận |
| `dist/camp.js` | Đồ đạc đứng đâu, chặn đường ở đâu, đứng đâu thì dùng được gì, ai nói câu gì |
| `dist/camp-art.js` | Vẽ quán. Hình vẽ bằng `python3 -B assets/art-src/quan-tro/build.py` |
| `dist/camp-ui.js` | HTML của các quầy. Nút mang `data-do` (mua, an, bac, dat, doi), `wireInn` trong `app.js` xử lý |
| `dist/app.js` | `startInn`, `useSpot`, `innStep`, `bankRun`, `openDungeon`. Lưu ở `localStorage`, khoá `rush-hanhtrinh` |
| `dist/network.js` | `cleanKit`: món ăn, thú, bậc của mỗi người khi vào phòng. Bậc của phòng là bậc chủ phòng chọn |

Quán chạy bằng engine thật ở chế độ `camp`: đi, bắn, Q như trong trận; ba bù nhìn ở sân sau để thử chiêu.

## 4. Thêm một thứ

- **Mục tiêu**: một dòng trong `GOALS`: `need`, `dong`, `add(run)` trả về số cộng thêm của một lượt. Lượt bình thường phải xong trong 1–3 lần. Cần một thứ chưa mở thì thêm `ok(j)`.
- **Món ăn**: `MEALS` trong `dist/talents.js`. Luôn có cả lợi lẫn hại; lợi hơn hại rõ ràng thì ai cũng chọn một món.
- **Thú, đồ trang trí**: `PETS`, `DECOR`. Chỉ để nhìn. Vẽ ở `assets/art-src/quan-tro/art.py`.
- **Quầy mới**: chỗ đứng trong `Camp.spots`, bảng HTML trong `camp-ui.js`, một `case` trong `useSpot`, và lối tắt trong bảng tạm dừng (cho ai lười đi bộ).
- **Trường lưu mới**: thêm vào `fresh()` **và** `load()`; thiếu ở `load()` là mất sau khi tải lại trang.

Đồng Cổ: một lượt cho khoảng 15–60. Giá 15–60 một món: mua được một thứ sau một, hai lượt.

## 5. Đo và xem

```bash
node tests/journey.cjs
```

```bash
node bundle.cjs releases/Tank-Rush.html && node tests/inn.cjs /tmp/quan
```

Trình duyệt thật: đi tới từng quầy, bấm E, mua, đổi tướng, xuống hầm, nhận phiếu, về quán; máy tính và điện thoại.

```bash
node .claude/skills/tank-rush-camp/scripts/camp-shots.cjs /tmp/quan-anh
```

## 6. Bẫy đã dính

- Trên điện thoại cả khung hình bị thu nhỏ: chữ vẽ trong canvas phải nhân `K` (xem đầu `drawCamp`), nếu không chỉ còn 5–6 px.
- Hai nơi cùng ghi một lượt (trang kết quả và nút Về quán trọ) thì được thưởng gấp đôi: mọi đường đều qua `bankRun()`.
- Trong phòng nhiều người, mỗi máy tự ghi hành trình của mình. Chủ phòng không gửi hành trình, chỉ gửi kết quả trận.
- Chó mèo vịt đi theo dưới hầm chỉ là hình: không va chạm, không đỡ đạn, không báo quái.
