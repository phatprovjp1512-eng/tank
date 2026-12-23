---
name: tank-rush-hero-kit
description: Danh sách đầy đủ mọi chỗ trong code phải sửa khi thêm một tướng mới (hoặc đổi bộ chiêu) cho Tank Rush, theo đúng thứ tự đã làm với Chiến Binh Vòng Đao. Gồm engine (vũ khí, chỉ số, chiêu Q, bot), đồng bộ mạng, hình trong trận và menu, giao diện, âm thanh, test, cân bằng và README. Dùng sau khi người dùng đã chốt ý tưởng và sprite (skill tank-rush-character-art), khi bắt đầu viết code cho tướng.
license: MIT
---

# Tank Rush: đưa một tướng mới vào code

Làm theo thứ tự. Mã tướng (`id`) là một từ tiếng Anh ngắn (`chakram`, `knight`). Khóa sprite là tên tiếng Việt không dấu (`vong-dao`). Tìm `chakram` trong `dist/` để xem một tướng làm đủ trông thế nào.

Trước khi viết: ý tưởng và chiêu đã được người dùng duyệt (skill `tank-rush-character-art`, `skill-design`). Luật chủ dự án: không phép thuật ở tướng gốc (chỉ ở skin), Nam và Nữ giống hệt nhau, skin chỉ là bề ngoài, không chép nhân vật game khác.

## 1. `dist/engine.js`: luật

1. **Hằng số chiêu** với chú thích tiếng Anh giải thích từng trường, đặt cạnh các hằng số khác (`RING`, `ORBIT`). Mọi con số cân bằng nằm ở đây, không rải trong hàm.
2. **`WEAPONS[id]`**: `mag`, `delay`, `reload`, `life`, `bounces`, `speed`, cộng cờ riêng (`rings: true`, `knife: true`, `charge`, `slash`). Nếu dùng hằng số khai báo sau `WEAPONS`, gán `WEAPONS.id = {...}` ngay sau hằng số đó (tránh TDZ).
3. **`CHARACTERS[id]`**: `{hp, armor, damage, armorRegen: {delay: 4, rate: 10}}`. Tướng xem trước thường 90 máu, 50 giáp.
4. **`SKILLS[id] = '<tên chiêu>'`** và nhánh trong `useSkill` (`if (skill === 'orbit') return this.raiseOrbit(p, i);`). Chiêu ngắm hướng phải đọc `input.skillA` (giữ Q để ngắm, thả để dùng).
5. **Chiêu hai lần bấm**: nhánh trong khối xử lý Q của `step` (cạnh `p.guard > 0`, `p.orbit > 0`), có thời gian chờ `arm` để giữ Q không tính là bấm lần hai.
6. **Đánh thường**: nhánh trong khối bắn của `step` (`p.tankId === 'chakram' && !oneShot(p.power)`). Không có băng đạn thì `startReload` phải trả `false`. Nhớ xử lý skill nhặt `triple` và `rapid` (Bắn Nhanh).
7. **Vật thể mới** (ví dụ `state.rings`): khởi tạo trong `newRound`, cập nhật mỗi khung (`s.rings = s.rings.filter(r => this.advanceRing(r, dt))`), giới hạn tuổi thọ.
8. **Xoá trạng thái** ở 3 chỗ: đầu vòng, khi chết, trong `switchHero` (sân tập đổi tướng). Xoá cả vật thể của người đó.
9. **Sát thương** luôn qua `this.damage(j, i, dmg, {hearts, from})`. Có `from` thì khiên Hiệp Sĩ chặn được. Kiểm tra trả về `true` rồi mới hất.
10. **Hất lùi** luôn bằng `this.shove(q, góc, khoảng)`, không cộng thẳng vào `x`, `y` (có thể xuyên tường 12 px).
11. **Không chém xuyên tường**: kiểm tra `trace(walls, p, dx, dy, 2).fraction < 1`.
12. **Chế độ tim** (`this.hearts`): mỗi đòn mất `hearts` tim (thường 1). Nghĩ xem đòn nào không nên lấy tim.
13. **`emit('tên', điểm, người)`** cho mọi sự kiện cần hình hay tiếng.
14. **Xuất hằng số**: `Engine.RING = RING;` ở cuối tệp, để test và render đọc được.
15. **Bot**: nhánh riêng trong hàm bot, đặt trước nhánh `MELEE`. Bắt buộc cùng nhịp với bot súng (`brain.load = 0.85 + Math.random() * 0.85` sau mỗi đòn) và cùng độ lệch (`action.a = direction + brain.error`). Tôn trọng `untouchable` (đối thủ nhấp nháy, trên trời, hoặc đang giơ khiên về phía mình), `outOfZone`, và dùng chiêu Q một cách có lý do (đạn sắp trúng, đối thủ trong tầm).
16. **Bot học**: thêm tướng vào `TACTIC_KEYS` trong `dist/engine.js` (danh sách thói quen bot được học: khoảng cách, chiêu Q...), dùng giá trị `T.<tên>` trong nhánh bot thay cho số cố định, và chỉ đưa vào đó các lựa chọn chiến thuật, không bao giờ là nhịp phản xạ hay độ ngắm. Thói quen riêng của tướng thì thêm vào `TACTICS` ([mặc định, nhỏ nhất, lớn nhất]). Sau đó chạy `node tests/train.cjs 16 250 --write` để bot học tướng mới (tăng `TRAINED_VERSION`, nên bộ nhớ cũ trong máy người chơi bị bỏ). Nếu tướng được vào Hỗn Chiến, thêm vào `BRAWL_HEROES` (`dist/app.js`), `BRAWL` (`tests/train.cjs`), danh sách mặc định của `tests/brawl.cjs` và bộ lọc Hỗn Chiến trong `tests/audit.cjs`, rồi chạy `node tests/train.cjs 30 400 --brawl --write` và `node tests/brawl.cjs 2000`. Đấu Đội 4v4 cũng lấy tướng từ `BRAWL_HEROES` (bot lấp chỗ qua `teamBots` trong `dist/app.js`); thêm tướng vào danh sách mặc định `HEROES` của `tests/team.cjs`, rồi chạy `node tests/train.cjs 24 160 --team --write` và `node tests/team.cjs 1000`. Nhánh bot phải đi qua `squadMove` khi `engine.squad` (không bước vào căn cứ địch). Nhánh bot của tướng cận chiến phải tôn trọng `hide` khi `engine.crowd || engine.squad` (xem `hideMove` ở nhánh Song Kiếm và Hiệp Sĩ).

## 2. `dist/network.js`: đồng bộ

- Thêm `id` vào `HEROES`.
- Mọi trường mới của người chơi hay của `state` phải có kiểm tra trong `validFrame` (số hữu hạn, khoảng hợp lệ, độ dài danh sách, `owner` là chỉ số hợp lệ). Thiếu kiểm tra thì vẫn chạy; kiểm tra sai thì máy khách đứng hình.

## 3. `dist/showcase.js`: hình nhân vật

- `CHAR_KEY_BY_STYLE[id] = '<khóa sprite>'`, màu viền trong `RIM_BY_CHAR`.
- Tham số mới cho `drawSheetHero` (ghi chú bên cạnh), và nhánh `charKey === '<khóa>'` chọn sheet theo trạng thái: chiêu, đòn đánh, chạy, đứng.
- Mục trong `SKINS` (skin mặc định của tướng, `style: id`).
- Xem trước ở menu (vòng lặp động tác trong phần preview).

## 4. `dist/render.js`: trong trận

- `MY_SHOT_RIM[id]`: viền sáng cho vật bay của chính mình.
- Truyền trạng thái vào `drawSheetHero` trong chỗ dựng `opts` của nhân vật.
- Hàm vẽ vật thể mới, gọi sau khi vẽ đạn, chỉ vẽ thứ nằm trong khung nhìn (`inView`).
- Hiệu ứng và âm thanh cho từng sự kiện trong bộ xử lý `events`.
- `drawSkillAim`: hình ngắm khi giữ Q (mũi tên, vòng, hình nón) cho đúng tầm thật của chiêu.

## 5. `dist/app.js`: giao diện

- Mục trong `STARTERS`: `name`, `colorIndex`, `accent`, `skillTitle`, `skillDesc`, `isNew: true`, `preview: true` (chỉ có ở Test Nhân Vật cho tới khi người dùng duyệt). Trong lúc công tắc `OPEN_TEST` ở đầu `dist/app.js` đang bật thì tướng `preview` vẫn chọn được ở mọi chế độ.
- `SKILL_NAMES[tên chiêu]`, âm thanh trong bảng tiếng (`case 'ringThrow': tone(...)`), `colorOfTankId`.
- Nút Q: nhãn khi chiêu đang chạy (đếm giây), `title` giải thích.
- Ô đạn: nhãn và `title` nếu không phải băng đạn.
- Dòng gợi ý phím (máy tính và cảm ứng) và gợi ý khi chiêu đang chạy.
- Mọi chữ hiện ra phải khớp luật thật trong engine. Đổi luật thì sửa cả chữ.
- Quán trọ, nơi người chơi chọn tướng: góc và việc (`JOBS`), ba câu nói (`TALK`) trong `dist/camp.js`, động tác trong `campWorker` của `dist/camp-art.js`, chữ trên thẻ (`KIT`) trong `dist/camp-ui.js`. Xem skill `tank-rush-camp` mục 5.

## 6. Test và cân bằng

- Khối test riêng ở cuối `tests/physics.cjs`: chỉ số, đánh thường trúng đúng sát thương, tường, chiêu Q (cả lần bấm hai, cả tự hết giờ), chế độ tim, xoá khi chết/đổi tướng, và bot tự dùng đủ chiêu trong một trận. Sửa hai dòng liệt kê `CHARACTERS` và `SKILLS` ở đầu tệp.
- `node tests/audit.cjs` tự chạy cả tướng mới (lấy danh sách từ `HEROES` trong `dist/network.js`), `tests/balance.cjs` cũng vậy (lấy từ `Engine.SKILLS`).
- Cân bằng: `N=16 node tests/balance.cjs <id>`, rồi thử số bằng tham số thứ ba. Mục tiêu chế độ máu 0,85–1,2 lần Nam. Xem skill `tank-rush-qa` mục 3.

## 7. README và đóng gói

- Mục `### <Tên tướng> (xem trước)` trước `### Lao Thủ`: ngoại hình, đánh thường, chiêu Q (đủ số: sát thương, tim, tầm, thời gian, hồi chiêu, sân tập), bot, cân bằng (ghi rõ bot tự chơi, số trận).
- Dòng trong bảng chỉ số.
- Chạy cả thang kiểm tra ở skill `tank-rush-qa`, tạo lại `SHA256SUMS`, commit lên nhánh phát triển. Gửi người dùng ảnh trong trận (Test Nhân Vật) trước khi hỏi có đẩy lên `main` không.
