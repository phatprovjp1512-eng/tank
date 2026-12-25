---
name: tank-rush-hud
description: Cầu nối cho HUD trong trận và nút cảm ứng của Tank Rush, gồm cần di chuyển nổi, nút đánh tự ngắm, nút Q và nạp đạn, thanh chiêu trên máy tính, thẻ máu, bản đồ nhỏ, dòng nhắc, bảng Chỉnh nút, biểu tượng vẽ bằng code. Nói rõ mỗi thứ nằm ở đâu trên từng cỡ màn hình, luật để nút không kẹt và không đè nhau, chỗ sửa khi thêm tướng, công cụ chụp mọi cỡ màn hình và bài thử nhiều ngón tay. Dùng khi sửa HUD, nút trên điện thoại, thanh chiêu, hồi chiêu, khi ngón tay che mất gì đó, nút không ăn, hoặc khi cần thêm một chỉ số lên màn hình.
license: MIT
---

# Tank Rush: HUD và nút bấm trong trận

## Skill nào cho việc gì

| Việc | Skill |
| --- | --- |
| Người chơi đang phải quyết định gì, thứ gì phải nhìn thấy lúc đó | `game-ui` |
| Bố cục HUD, nút cảm ứng không kẹt, lớp phủ chặn chạm | `game-ui-patterns` |
| Lập bảng: thông tin nào, ở đâu, hiện khi nào, ưu tiên ra sao | `hud-design` |
| Hồi chiêu, bản đồ nhỏ, hàng thông báo, mù màu, lỗi hay gặp | `game-ui-design` |
| Chữ đè nhau, mờ, tắt quá nhanh | `auditing-game-screen-readability` |
| Menu, bảng, phím tắt, người mới | `tank-rush-ui` |

## 1. Ba kiểu bố cục

`layout()` trong `dist/app.js` chọn kiểu, đặt lớp lên `#battle`, rồi gọi `arena.view()`.

| Lớp | Khi nào | Hình |
| --- | --- | --- |
| không có `pad` | có chuột, hoặc hai người chung bàn phím | khung 5:3, thẻ ở trên, thanh chiêu ở dưới |
| `pad` | `pointer: coarse` | hình phủ kín màn hình, HUD nằm đè lên |
| `pad tall` | điện thoại cầm dọc | hình ở trên, hai ngón tay ở dưới (`--ph`), nhắc xoay ngang 9 giây |
| `pad lefty` | người chơi chọn nút đánh bên trái | đổi bên cả cụm |

- **Mọi màn hình vẽ cùng số điểm ảnh với 960×576**, chỉ khác hình dạng. Đừng phá: màn hình rộng mà thấy xa hơn là không công bằng khi chơi mạng.
- Kích thước hình là `arena.W`, `arena.H`. Đừng viết số 960 hay 576 trong mã vẽ.
- Chữ trên canvas dùng đơn vị riêng: `hudW`, `hudH`, và `top` ({x, w, y}: khoảng trống giữa ở mép trên). `ui` phóng to chữ để đọc được trên điện thoại.
- `free` là chỗ thẻ và bản đồ chiếm ở mép trên; `corner` là góc của bản đồ nhỏ. `layout()` đo từ thẻ thật, nên gọi lại nó khi thêm hoặc bớt thẻ.

## 2. Chỗ của từng thứ trên điện thoại

| Vùng | Thứ | Vì sao |
| --- | --- | --- |
| Góc dưới bên phải | `#fire` (cỡ `--b`), `#skill-btn` (0,76) bên trái nó, `#ammo-hud` (0,6) phía trên | ngón cái xoay quanh nút lớn, không phải nhấc tay |
| Nửa trái phía dưới | `#stick-zone`, `#stick` | cần hiện ra chỗ ngón tay chạm |
| Trên trái | mặt, máu, giáp có số; dưới đó là xu, cờ, đồng đội | mắt nhìn, tay không chạm |
| Trên phải | tạm dừng, bản đồ nhỏ (chạm để mở) | xa ngón tay, khó bấm nhầm |
| Dưới giữa | dòng nhắc | giữa hai ngón cái |

Mọi cỡ tính theo `--b` trong `#battle.pad`, nhân `--size` của người chơi. `#battle.pad.tall` đặt lại `--b`: giữ `#battle` ở đầu, nếu không sẽ thua độ ưu tiên và nút đè lên cần.

## 3. Luật chạm

1. **Một nút lớn làm việc đúng lúc.** Trong trận nó là đòn đánh của tướng. Trong quán, đứng cạnh thứ dùng được thì nó thành bàn tay (`innSpot`, lớp `use`). Đừng thêm nút thứ tư cho một việc chỉ có lúc này lúc khác.
2. **Tự ngắm** (`autoAim`): địch gần nhất trong tầm mắt, không bị tường che, không nấp trong bụi; người đang ngắm được ưu tiên (×0,72) để khỏi nhảy qua nhảy lại. `arena.lockOn` vẽ bốn góc đỏ quanh địch đó. Kéo nút là ngắm tay (`touchAim`), thả ra 260 ms sau thì tự ngắm lại, để lao hay dao đã gồng bay đúng hướng kéo.
3. **Tự ngắm chỉ gửi hướng** như chuột gửi. Luật trận không biết có nó, bot và máy tính không bị ảnh hưởng.
4. **Ngón thứ hai không tạo ra `click`.** Nút phải bấm được khi ngón kia giữ cần: dùng `press(el, fn)`, đừng chỉ gán `onclick`.
5. **Nút mở bảng bằng `pointerup` phải chặn `touchend`.** Nếu không, cú `click` theo sau rơi trúng nền bảng và đóng nó ngay.
6. Mỗi nút nhớ `pointerId` của mình. Mọi trạng thái giữ mới phải được xoá trong `release()` (mất màn hình, mở bản đồ, tạm dừng).
7. Đừng đo trang (`getBoundingClientRect`) mỗi khung. Nút bản đồ chỉ đo khi `minimapRect` đổi.
8. **Ô việc của chuyến có truyện** (`trek-art.js`): việc đang làm, dòng vì sao, nhãn VIỆC MỚI khi vừa đổi. Mọi thứ khác ở giữa trên (đếm ngược, bảng tên vùng, câu nhắc trùm) đứng dưới `this.goalEnd`, không đứng ở số cố định.
9. **Không có giấy "Ghi vào sổ"**: chủ dự án bảo bỏ, vì nó che cảnh đang diễn. Có manh mối mới thì chỉ nút cuốn sổ nhấp nháy (`taleNotes`). Nút cuốn sổ (`#book`, phím J) chỉ hiện trong chuyến có truyện; trên điện thoại nó nằm dưới nút tạm dừng.

## 4. Thanh chiêu: `slots(s, player)`

Một hàm cho cả hai kiểu, chạy mỗi khung, chỉ ghi khi đổi.

| Phần | Nghĩa |
| --- | --- |
| `.sweep` với `--v` | còn bao nhiêu phần phải chờ (hồi chiêu, nạp đạn, nghỉ giữa chuỗi chém) |
| `.ring` với `--v` | chiêu còn kéo dài bao lâu, hoặc đã gồng bao nhiêu |
| `.pips` | viên đạn còn lại; với Song Kiếm và Hiệp Sĩ là nhát chém kế tiếp; dưới Q là bước kế tiếp của chiêu nhiều nhịp |
| `cooldown`, `active`, `ready` | đang hồi, đang chạy (hoặc còn nhịp nữa), vừa hồi xong (loé một cái, rung nhẹ) |
| `.pips` khi giơ khiên | số viên đạn khiên đã hút, đủ 6 là nổ to nhất |
| `low`, `empty`, `fixed` | còn một viên, đang nạp, không có gì để nạp (ẩn nút trên điện thoại) |

`share(key, left)` nhớ giá trị lớn nhất kể từ lúc bắt đầu, nên không cần biết hồi chiêu gốc là mấy giây (món ăn làm nó đổi).

**Thêm tướng mới:** thêm hình vào `ART` và một dòng `ATTACK` trong `dist/hud-art.js`; tên vào `GUN_NAMES`, `SKILL_NAMES`, `SKILL_TITLES`; câu nhắc cảm ứng trong `thumb`. Hình 24×24 vẽ bằng code, viền tối tự thêm. Xem phóng to trước khi chốt: hình đầu tiên thường không giống thứ nó phải là.

## 5. Dòng nhắc

Trên điện thoại `#keys` có lớp `hush` (ẩn), trừ 9 giây đầu và lúc không thể chờ: gục, ngoài bo, bị khoá mục tiêu, đang ngắm chiêu, lời nhắc của hầm. Muốn nhắc thêm thì hỏi: nút có tự nói được không?

Dòng đỏ **Bị tấn công** (`attackAlertBanner` trong `dist/render.js`, do Antigravity thêm) nằm trên canvas: máy tính ở mép trên; điện thoại và Hầm Ngục ở giữa phía dưới, trên dòng nhắc, để không che thanh máu trùm, thẻ và bản đồ.

## 5b. Bong bóng chữ trên đầu (`taleHeads` trong `trek-art.js`)

- Chữ dài thì vẽ hết, tối đa chín dòng. Trước đây chỉ vẽ ba dòng và câu dài bị cụt mà không ai báo.
- Không nằm dưới khung mục tiêu, không che mặt người nói: hết chỗ phía trên thì bong bóng xuống dưới chân, mũi nhọn quay lên. Trên điện thoại còn tránh cột thẻ đồng đội (`side` trong `arena.view`).
- Tên khu vực và tên nút nhường chỗ cho bong bóng (`onWords`).
- `node tests/draw.cjs --only=tales` vẽ một câu dài và đòi thấy đủ tới chữ cuối.

## 6. Kiểm tra

```bash
node bundle.cjs releases/Tank-Rush.html && node tests/controls.cjs /tmp/nut
```

Chạm thật bằng nhiều ngón (CDP): cần nổi, vừa đi vừa bắn, kéo để ngắm, huỷ Q, nạp đạn và mở bản đồ khi ngón kia đang giữ, mất màn hình, bảng Chỉnh nút, đủ 8 tướng, bàn tay trong quán, và 12 cỡ màn hình không có gì đè nhau hay nhỏ hơn 42 px. Khoảng 30 giây. Trong CDP, `touchEnd` nhận **ngón vừa nhấc**, không phải các ngón còn lại.

```bash
node .claude/skills/tank-rush-hud/scripts/hud-shots.cjs /tmp/hud fight boss inn --on=phone,tall,pc
```

Cảnh: `fight boss pick map pause` (hầm), `inn choose royale team quick yard` (`choose`: lúc chọn tướng trong quán, kèm `--hero=id` là thẻ của tướng đó). Màn hình: `phone small tall tablet pc low`. Thêm `--hero=id`, `--hold` (hai ngón đang giữ), `--map` (mở bản đồ lớn), `--hurt` (dòng báo bị tấn công). Tự xem ảnh ở cỡ thật.

## 7. Chỗ còn thiếu

1. Chưa thử trên điện thoại thật: mọi phép thử là Chromium giả lập cảm ứng. Rung, tai thỏ và thanh địa chỉ Safari cần người cầm máy xem.
2. Chưa kéo thả được từng nút tới chỗ mình thích, mới có cỡ, bên trái hay phải, cần nổi hay cố định.
3. Chưa hỗ trợ tay cầm.
