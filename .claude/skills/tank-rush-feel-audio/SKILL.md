---
name: tank-rush-feel-audio
description: Cầu nối cho âm thanh và cảm giác đánh của Tank Rush, gồm thêm hay sửa tiếng (tổng hợp bằng Web Audio trong dist/app.js), nhạc nền, chỉnh to nhỏ, rung màn hình, chớp, hạt, khựng hình khi trúng đòn, giật súng. Nói rõ game đang làm thế nào, chỗ nào còn thiếu (đã đo), luật cho trận trực tuyến, và công cụ đo tiếng khi không nghe được. Dùng khi người dùng nói đánh chưa đã, chưa có lực, tiếng chán, ồn, lặp, muốn thêm nhạc hay thêm hiệu ứng khi trúng đòn.
license: MIT
---

# Tank Rush: âm thanh và cảm giác đánh

## Skill nào cho việc gì

| Việc | Skill |
| --- | --- |
| Rung, khựng hình, bung nén, bảng mức phản hồi nhỏ / vừa / lớn | `game-feel` |
| Phản hồi trong trận nhiều người, ngưỡng báo sắp chết, giới hạn chớp | `gamedev-craft-feedback` |
| Điều khiển ì, trôi, giật: đo độ trễ, đường cong tăng giảm tốc | `control-feel` |
| Mỗi tiếng một việc, chia nhóm tiếng, ưu tiên khi đông | `gamedev-craft-audio` |
| Mẫu mã Web Audio, bộ phát nhạc nền theo nhịp, bảng âm lượng | `game-audio` |
| Hình hiệu ứng (nổ, chém, khói) | `tank-rush-visual-depth`, `pixelfx`, và mục 6 của `tank-rush-character-art` |
| Chọn vài hiệu ứng đáng thêm nhất cho một chế độ còn nhạt | `maximizing-game-feel` |
| Thêm nhiều tiếng một lúc, tiếng nào cũng na ná nhau | `designing-retro-arcade-sound-kits` |
| Soạn nhạc nền kiểu máy cũ, nhạc trùm, nhạc đổi theo độ căng | `building-era-authentic-game-audio` |

## 1. Game đang làm thế nào

**Đường đi của một phản hồi.** Engine gọi `this.emit(type, point, player, item)`, sự kiện nằm trong `state.events` 0,28 giây. Mỗi khung, `Arena.draw` đưa từng sự kiện qua `burst()` (`dist/render.js`). `lastId` bảo đảm một sự kiện chỉ phát một lần, kể cả ở máy khách nhận lại cùng sự kiện nhiều khung. `burst()` thêm hạt, vòng sóng, nhãn, rung màn hình và gọi `this.sound(tên)`.

**Tiếng.** Tất cả tổng hợp trong `dist/app.js`: `tone(từ, tới, giây, âmLượng, trễ, dạngSóng)` nối thẳng vào `audio.destination`. `hiss(từ, tới, giây, âmLượng, trễ, q)` là tiếng ồn lọc dải, cho gió, vải, hơi. `sound(tên)` là một `switch` lớn, tên lạ rơi vào tiếng bấm mặc định. `unlock()` tạo `AudioContext` sau lần bấm đầu tiên (trình duyệt bắt buộc). Không có tệp âm thanh nào, và nên giữ vậy vì game phát hành dạng một tệp HTML.

**Rung.** `this.shake` là số giây còn lại; biên độ là 24 × `shake` px, lệch ngẫu nhiên mỗi khung (`draw`, chỗ `if(this.shake>0)`). Nhiều cú cùng lúc thì lấy số lớn nhất, không cộng.

| Mức | `shake` hiện có | Sự kiện |
| --- | --- | --- |
| Nhỏ | 0,045–0,09 | đỡ đòn, chém, quạt vòng đao, trúng đạn, cầu nổ |
| Vừa | 0,10–0,18 | sóng khiên, drone nổ, Excalibur, hạ gục |
| Lớn | 0,20–0,24 | Rối khoan đất, Thiên Thương Giáng |

Đòn mới phải nằm đúng mức so với bảng này. Đừng để đòn thường rung hơn chiêu cuối.

**Giật súng.** `tracks[i].kick=.26` rồi giảm dần, dùng làm `recoil` khi vẽ nhân vật.

**Giảm chuyển động.** `this.reduced` đọc `prefers-reduced-motion`. Mọi hạt, rung và chớp mới đều phải bọc trong `if(!this.reduced)`, và khi tắt hết vẫn phải biết đòn có trúng hay không.

## 2. Luật của game này

- Hiệu ứng không đổi luật trận. Va chạm, sát thương, thời gian do `engine.js` tính.
- **Không bao giờ dừng engine để tạo cú khựng (hit-stop).** Chủ phòng chạy luật cho mọi người, dừng là cả phòng đứng. Muốn khựng thì chỉ giữ khung hình của nhân vật (tư thế, vệt chém) ở máy người đánh trong 0,04–0,09 giây, vị trí vẫn chạy. Chế độ chơi một mình cũng làm như vậy để cảm giác giống nhau.
- Tiếng chỉ dành cho người gây ra thì so `player===this.me` (như `reload`, `jump`, `land`).
- Chớp lớn trên màn hình: tối đa 3 lần mỗi giây.
- Nam và Nữ dùng chung tiếng và hiệu ứng.
- Cổng, bãi máy bay và đồ công nghệ nghe như máy móc. Tiếng phép thuật chỉ dành cho skin.

## 3. Đo tiếng khi không nghe được

```bash
node .claude/skills/tank-rush-feel-audio/scripts/sound-report.cjs
```

Công cụ lấy đúng `tone()` và `sound()` trong `dist/app.js`, dựng từng tiếng ngoài thời gian thực trong Chromium rồi in độ dài, đỉnh, mức to nhất (RMS 50 ms), độ cao gần đúng. Nó báo tiếng to hay nhỏ lệch hẳn, tiếng được gọi mà không có `case`, tiếng không ai gọi, và đỉnh khi đông người. Chạy dưới 2 giây.

Kết quả 22/12/2026: 76 tiếng, mức giữa −38 dB. Lúc đông nhất (20 phát súng trong 100 ms) đỉnh −13 dB, nên còn dư nhiều và **không cần bộ nén**. Tiếng nhỏ hơn hẳn phần còn lại: `bounce`, `join` (cố ý, vì lặp nhiều).

Số đo chỉ nói to nhỏ và ngắn dài. Hay hay không thì phải nhờ người dùng nghe: gửi 2–3 phương án, nói rõ là mình không nghe được.

## 4. Chỗ còn thiếu (đọc mã và đo 22/12/2026)

Chưa làm. Khi người dùng muốn cải thiện, đề xuất theo thứ tự này:

1. **Tiếng không nhỏ dần theo khoảng cách.** `burst()` phát mọi sự kiện với âm lượng như nhau, ở đâu trên bản đồ cũng vậy. Bot đấu thử Chạy Bo 20 người: khoảng 9 sự kiện mỗi giây, 86% nằm ngoài màn hình. Cách sửa gọn nhất, không phải đụng hơn 60 chỗ gọi `this.sound`: đầu `burst()` tính `this.hear` từ khoảng cách tới giữa màn hình (1 khi trong màn hình, giảm dần về 0 ở khoảng 1,5 màn hình; sự kiện của chính mình luôn là 1), rồi bọc `this.sound=(t)=>this.hear>.05&&sound(t,this.hear)`. Trong `sound()`, nhân `vol` với tham số đó. Nhớ đặt lại `this.hear=1` sau vòng lặp sự kiện, vì `hum`, `charged` gọi ngoài `burst()`.
2. **Không có thanh âm lượng**, chỉ có bật và tắt. Cần một `GainNode` chung (`tone()` nối vào đó thay vì `audio.destination`), lưu vào `localStorage` cùng chỗ với `sound`. Bình phương giá trị thanh trượt trước khi gán vào gain.
3. **Tiếng lặp y hệt nhau.** Súng liên thanh nghe như máy khâu. Lệch cao độ ngẫu nhiên ±4% và âm lượng ±10% trong `tone()`, trừ tiếng giao diện và đếm ngược.
4. **Rung là nhiễu ngẫu nhiên tuyến tính.** Đổi sang bình phương của `shake` nhân tổng vài hàm sin (xem `game-feel`) thì mượt hơn, tắt êm hơn.
5. **Nhạc nền đã có** (`dist/music.js`): sáu bài viết bằng chữ nốt, phát bằng Web Audio, không tệp nào. Mỗi bài có các bè theo cấp: 0 đi dạo, 1 đánh nhau, 2 trùm giai đoạn ba; `conduct()` trong `dist/app.js` hỏi bốn lần mỗi giây nên không chỗ nào trong game phải gọi nhạc. Thêm bài: một dòng trong `TUNES`, một nhánh trong `conduct()`, rồi đo:

```bash
node .claude/skills/tank-rush-feel-audio/scripts/music-report.cjs
```

   In độ to từng bài và từng cấp, số bè cùng kêu, bao nhiêu phần nốt dài nằm trong hợp âm; báo lỗi khi ô nhịp thiếu phách, vỡ tiếng, hoặc to hơn hiệu ứng. Nó không biết hay dở: phải có người nghe. `--wav=<thư mục>` xuất tệp để nghe ngoài game.
6. **Không báo sắp chết.** Nếu làm: vào ở mức máu thấp, ra ở mức cao hơn để không nhấp nháy, không dùng chỉ màu đỏ, và không đặt lên giữa màn hình.

## 5. Thêm một tiếng hoặc hiệu ứng mới

1. Tìm sự kiện thật trong engine. Chưa có thì thêm `this.emit('tênMới', điểm, i)`. Máy khách nhận sự kiện kèm khung hình nên không cần thêm gói tin.
2. Thêm `case 'tênMới'` vào `sound()` với 1–3 lần `tone()`. Lấy tiếng cùng mức trong báo cáo làm mốc.
3. Thêm nhánh trong `burst()`: hạt, rung đúng mức, `if(!this.reduced)`, rồi `return` nếu không muốn chạy phần chung ở cuối hàm.
4. Chạy `sound-report.cjs`: không có dòng MISSING, đỉnh không lệch khỏi nhóm.
5. Chụp hình lúc hiệu ứng rõ nhất (cách làm trong `tank-rush-qa`), xem cả lúc 20 người đánh nhau.
