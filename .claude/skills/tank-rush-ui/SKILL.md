---
name: tank-rush-ui
description: Cầu nối cho giao diện và điều khiển của Tank Rush, gồm menu, bảng chọn tướng và chế độ, phòng chờ, dòng gợi ý, thông báo, bản đồ, phím tắt (HUD và nút trên điện thoại nằm ở tank-rush-hud), hướng dẫn người mới, dễ đọc và trợ năng. Nói rõ các phần đang có, chữ và màu quy ước, kích thước màn hình phải thử, và chỗ còn thiếu. Dùng khi sửa index.html, style.css hay phần giao diện trong app.js, khi chữ bị cắt, nút khó bấm, khó nhìn, khó hiểu, hoặc khi điều khiển bị kẹt hay không ăn.
license: MIT
---

# Tank Rush: giao diện và điều khiển

## Skill nào cho việc gì

| Việc | Skill |
| --- | --- |
| HUD trong trận, nút trên điện thoại, thanh chiêu | `tank-rush-hud` (đọc trước) |
| Thứ gì phải nhìn thấy trước, màu có nghĩa gì, cỡ HUD | `gamedev-craft-visual-readability` |
| Phím, giữ hay chạm, nhớ phím bấm sớm, đổi phím, xung đột trình duyệt | `gamedev-craft-controls` |
| Dạy người mới qua chơi, gợi ý đúng lúc, phát hiện người chơi bị kẹt | `gamedev-craft-onboarding` |
| Độ trễ và cảm giác điều khiển | `control-feel` |
| Soát lại thiết kế tổng thể | `design-principles`, `gamedev-craft-audit` |
| Bảng, thẻ, màn kết quả, trang giới thiệu trông chung chung hoặc rẻ tiền | `frontend-design`: lập ý màu, chữ, bố cục trước, soát dấu "máy làm", rồi mới viết CSS |
| Bảng, thẻ, nút hiện ra và biến mất: thời lượng, đường cong, lệch nhịp | `motion-design` |
| Chữ đè nhau, bị cắt, mờ, tắt quá nhanh | `auditing-game-screen-readability` |

## 1. Các phần đang có

- **Menu**: `#home` trong `dist/index.html`, nền vẽ ở `dist/showcase.js`.
- **Hộp thoại**: một `<dialog id="modal">` dùng chung cho mọi bảng (tướng, chế độ, phòng, ghép trận, kết quả, tạm dừng). Nội dung dựng trong `dist/app.js`.
- **Trong trận** (`#battle`): `#top` (menu, điểm và thanh máu, nút tiếng), `#stage` (canvas, `#banner`), `#bottom` (đồng hồ `#clock`, `#slots` với vũ khí, Q, E, M, dòng gợi ý `#keys`), `#touch` (cần và nút lớn). Trên điện thoại cùng những phần tử đó được đặt lại bằng lớp `pad`: xem `tank-rush-hud`.
- **Cập nhật HUD**: `hud(s)` chạy mỗi khung. Dùng `put(id, chữ)`, hàm này chỉ ghi khi chữ thật sự đổi. Đừng gán `innerHTML` mỗi khung.
- **Báo ngắn**: `notice(chữ)` hiện `#toast` 4 giây, có `role="status"`.
- **Dòng gợi ý** `#keys` là chỗ chính dạy cách chơi trong trận, đổi theo tướng và tình huống. Mỗi gợi ý có hai bản: `touch.matches ? 'chạm…' : 'nhấn…'`. Thêm tướng hay trạng thái mới thì viết cả hai.

### Dạy cách chơi: Hầm Nhập Môn (`dist/childhood.js`, `dist/school.js`)

Phần mở đầu là chỗ duy nhất dạy phím. Chủ dự án muốn chỗ này "thuần hướng dẫn"; các việc khác vẫn giữ luật không mách nước.

- Mỗi gian **một** điều mới. Người chơi thấy vật dùng để tập trước (bia gỗ, chuông, máy bắn tên), đọc nửa dòng chữ người trước để lại trên vách, rồi mới hiện thẻ phím. Bài học nằm trong truyện: không ai đứng lớp, không chấm điểm (bản cũ có thầy giáo thì chủ dự án thấy "troll quá mức").
- `t.lesson(id, {n, big})` mở thẻ, `t.learnt()` đếm một lần làm được, `t.lesson()` cất thẻ. Chữ của thẻ ở `Tale.CARDS`: `keys` cho máy tính, `can` cho điện thoại, `btn` là nút sẽ sáng viền (`TaleUI.teach`, lớp `.teach`).
- Dòng dưới cùng chỉ kể những phím **đã học** (`Opening.keys`), dài ra dần. Đừng đổ hết phím ra từ đầu.
- `tries(…)` giúp từng bậc khi kẹt: hiện lại thẻ, người kia làm mẫu, rồi trong gian có chuyện xảy ra cho qua (dây mục đứt, máy bắn tên kẹt). Bắn trượt hết, nổ sai cả hai thùng vẫn qua được: `tests/nhap-mon.cjs` thử cả hai.
- `t.still(test, secs)` cho cả thế giới đứng lại, chỉ còn một phím để bấm (cú Lướt đầu tiên). Dùng một lần thôi, dùng nhiều là hết hay.

## 2. Điều khiển

| | Máy tính | Điện thoại |
| --- | --- | --- |
| Đi | WASD hoặc mũi tên | cần nổi ở nửa trái |
| Ngắm, bắn | chuột; Space cũng bắn | giữ nút lớn là đánh và tự ngắm; kéo nút để ngắm tay |
| Chiêu | giữ Q để ngắm, thả để dùng, chuột phải huỷ | kéo nút chiêu, kéo vào ✕ để huỷ |
| Nạp đạn, bản đồ, tạm dừng | R, M, Esc hoặc P | nút nạp, chạm bản đồ nhỏ, nút góc phải |
| Dùng đồ trong quán | E | nút lớn thành bàn tay |

Những điều phải giữ:

- Mất tiêu điểm (`blur`) hay đổi tab thì `release()` thả hết phím. Thêm trạng thái giữ mới thì xoá nó trong `release()`.
- Phím nhấn một lần (Q, R, bắn) phải còn hiệu lực tới lần tính luật kế tiếp, kể cả nhấn nhanh hơn một khung. Khi chơi mạng: `remoteTaps` và các biến cùng loại.
- `controls` là danh sách phím game giữ lại. Phím không có trong đó thì để trình duyệt xử lý. Đừng dùng Ctrl, Tab, phím F.
- Nhiều ngón tay cùng lúc: mỗi nút nhớ `pointerId` của mình.

## 3. Chữ và màu

- Giao diện bằng tiếng Việt, chữ ngắn, động từ đứng trước ("Ghép trận", "Bắt đầu"). Giữ đúng tên: Chạy Bo, Đấu Đội, Hỗn Chiến, Thám Hiểm, Bắn Nhanh. Không ghi tên game khác.
- Đội Xanh `#4fb4ff`, Đội Đỏ `#ff5a6a` (`TEAM_COLORS`). Trong Đấu Đội không dùng hai màu này cho ý nghĩa khác, và luôn kèm một dấu hiệu không phải màu (tên đội, vị trí).
- Tên người chơi khác đi qua `cleanName` (`dist/network.js`) và ghi bằng `textContent`. Đừng ghép tên vào `innerHTML`.
- Chữ trên canvas: truyền bề rộng tối đa cho `fillText`. Tên có thể dài 18 ký tự.

## 4. Thử trước khi nói là xong

Chụp bằng Playwright rồi tự xem ảnh ở các cỡ: 1280×760, 1024×600, điện thoại ngang (844×390) và dọc (390×844) với `hasTouch: true`. Mốc trong `style.css`: `max-width:640px`, `max-width:700px` hoặc `pointer:coarse`, `max-height:590px` nằm ngang, và `orientation:portrait`.

- Chữ có bị cắt, nút có che nhân vật, có phải cuộn ngang không.
- Nút trên điện thoại từ 44 px trở lên, cách mép an toàn (`env(safe-area-inset-*)`).
- Đi hết bảng bằng phím Tab và Esc. Viền chọn (`:focus-visible`) phải thấy rõ.
- `prefers-reduced-motion`: chuyển động CSS đã tắt chung ở cuối `style.css`; chuyển động trên canvas dùng `arena.reduced`.
- `node tests/browser-smoke.cjs` và `node tests/controls.cjs` phải qua, không có lỗi console.

## 5. Chỗ còn thiếu (đọc mã 23/12/2026)

Chưa làm, đề xuất khi hợp với việc người dùng đang hỏi:

1. Không đổi được phím, không hỗ trợ tay cầm.
2. Bảng Chỉnh nút chỉ có trên điện thoại (cỡ, bên, tự ngắm, cần, rung). Tiếng chỉ bật hoặc tắt; chưa chỉnh được mức rung màn hình.
3. Người mới chủ yếu học qua dòng gợi ý và sân tập. Chưa có trận đầu dẫn từng bước (đi, bắn, dùng chiêu, vào bo).
