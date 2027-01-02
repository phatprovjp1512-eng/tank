---
name: tank-rush-dungeon
description: Cầu nối cho chế độ Hầm Ngục (Thám Hiểm) của Tank Rush, gồm phòng, cửa khoá, đợt quái, quái mới, tinh anh, trùm, xu, hàng xén, cứu đồng đội, ba tầng, HUD, chơi mạng và cân bằng. Nói rõ dist/dungeon.js và dist/dungeon-art.js làm việc thế nào, cách thêm một con quái, một kiểu phòng, một món hàng, luật của chủ dự án, công cụ chụp hình và đo độ khó. Đọc trước khi dùng các skill thiết kế gameplay chung (combat-design, enemy-design, game-balance, roguelike...). Dùng khi sửa hay thêm bất cứ thứ gì trong hầm ngục, hoặc khi hầm quá dễ, quá khó, nhàm, rối mắt.
---

# Hầm Ngục

Một trong 17 việc của Hội Thợ Săn (`tank-rush-guild`): **U Minh Địa Lao**, cấp S, bốn tới tám người, máy lấp cho đủ bốn. 3 tầng, mỗi tầng một chuỗi phòng rộng và một trùm; hết tầng 1, 2 được chọn lên hay xuống tiếp. Một lượt khoảng 15 phút. Luật đánh nhau ở đây (quái, trùm, cứu) cũng là luật của mọi chuyến khác. Cuốn nhật ký và lời Cụ Rùa: `S.ham` trong `dist/tales.js`. Trùm có skill riêng: `tank-rush-boss`.

## 1. Trải nghiệm phải giữ

Mỗi thay đổi phải làm ít nhất một câu dưới đây đúng hơn, và không làm câu nào sai đi:

- **Mỗi phòng là một câu hỏi khác nhau.** Kiểu phòng × bộ quái × đợt quái khác nhau, không phải "nhiều máu hơn".
- **Luôn thấy được đòn sắp tới.** Vệt đỏ hoặc động tác lấy đà có trước mọi đòn mạnh. Chết phải là "tại mình".
- **Chơi cùng bạn vui hơn chơi một mình.** Bạn gục thì cứu được. Xu, rương, đồ mua là của cả đội. Không có chuyện giành đồ.
- **Mỗi lượt một câu chuyện khác.** Tướng khác, món ăn khác, trùm khác, phòng lạ khác. Tài Lẻ (chọn 1 trong 3) đã bỏ ngày 24/12/2026 theo ý chủ dự án; chỗ này đang chờ tính năng mới.
- **Thua không cay.** Có cờ hồi sinh, vào lại ngay bằng một nút.

Luật của chủ dự án: không phép thuật (đồ vật là đồ thật: bom, đá mài, giáp, canh). Không chép nhân vật, tên, hình của game khác, và không ghi tên game khác trong game. Nam và Nữ giống hệt nhau. Skin chỉ là bề ngoài.

## 2. Skill nào cho việc gì

| Việc | Skill | Lưu ý khi áp dụng ở đây |
| --- | --- | --- |
| Đòn đánh, khung lấy đà, giai đoạn trùm, choáng | `combat-design` | Đơn vị ở đây là giây và px, không phải khung hình |
| Ý tưởng quái mới | `enemy-design`, `gamedev-craft-encounters` | Mỗi quái hỏi người chơi đúng một câu |
| Đội hình quái, trùm, vệt báo | `gamedev-craft-encounters` | |
| Vòng chơi, phần thưởng, lỗi thiết kế hay gặp | `game-design-core`, `systemic-game-design`, `game-designer` | Bỏ phần tài liệu GDD dài |
| Thêm cơ chế từ một ý tưởng thô | `gameplay-mechanism-designer` | Lấy 3 hướng khác hẳn nhau rồi chọn 1 |
| Soát ý tưởng trước khi viết code | `game-design-reality-check` | |
| Số liệu: máu, sát thương, giá, tỉ lệ | `game-balance`, `game-balance-sim` | Đo bằng `tests/dungeon-run.cjs`, không dựng mô phỏng mới |
| Cấu trúc lượt chơi, bản đồ phòng | `roguelike`, `procedural-gen` | Thứ giữ lại giữa các lượt ở `dist/journey.js`; không lưu lượt đang chơi |
| Soát chất lượng trước khi giao | `game-quality-gate`, `game-detail-bar`, `design-principles` | Phần 3D, điện thoại gập... bỏ qua |
| Chơi mạng cùng bạn | `gamedev-craft-coop`, `tank-rush-netcode` | |
| Vẽ đồ trong phòng, ô va chạm dưới chân đồ | `tank-rush-props` | Hình từng chủ đề ở `assets/art-src/chuyen-di/ham.py`, dựng bằng `build.py ham` |
| Vẽ quái | `tank-rush-character-art`, `pixel-art-studio` | Script vẽ ở `assets/art-src/quai/` |
| Sửa chung nhiều mặt một lúc | `game-superpowers` | |
| Cơ chế lõi mới, đòn cần đồng đội, nét riêng của chế độ | `tank-rush-identity` | Có `kill-source.cjs` đo quái chết vì đâu |
| Phần thưởng, thứ giữ lại sau lượt, tính năng thay Tài Lẻ | `tank-rush-depth` | Đọc mục 3 trước khi nghĩ tính năng mới |
| Dựng một trùm hoặc một đòn từ đầu | `game-bosses` | Ví dụ 3D; lấy nhịp khoá hướng, chạm, nghỉ |
| Phòng thấy như hành lang, người chơi đứng ở cửa bắn vào | `arena-design` | |
| Phòng bí mật, câu đố | `environmental-mystery` | Dưới một phút, không chặn đường chính |
| Hiệu ứng nổ, dậm, ánh sáng trong hầm | `tank-rush-visual-depth` | Có `fx-strip.cjs` soi từng khung |

## 3. Mã nằm ở đâu

- `dist/dungeon.js` — luật. Nạp sau `engine.js`. Không đụng tới trang web, nên test chạy bằng Node.
  - `FLOORS`: tên, chủ đề, tên phòng, nhóm quái, tinh anh, trùm của từng tầng.
  - `SCALE`: độ khó theo tầng và số người. **Chỉnh độ khó chung ở đây trước tiên.**
  - `RULES`: thời gian cứu, hồi máu, mua hàng, thùng nổ, chông.
  - `GOODS`, `EVENTS`, `FOLK`: hàng bán, năm phòng sự kiện (suối, bàn tay đá, đá thề, phòng giam, kho bỏ hoang), người trong cũi.
  - `ROOM_SIZE`, `LAYOUTS`, `BOSS_LAYOUT`: cỡ phòng và đồ đạc trong phòng (viết cho một góc, tự lật ra bốn góc).
  - `map(floor)`: dựng một tầng trên bảng 4 × 3 ô lớn: đường chính tới trùm, ba phòng nhánh.
  - `MOBS` và lớp `Mob`: mỗi loại quái có một bộ não là hàm sinh (`*uop()`), đọc từ trên xuống: báo, chờ, đánh, nghỉ.
  - Lớp chính (`step`): anh hùng, quái, chông, phòng, đồ rơi, hàng xén, gục và cứu, cầu thang.
  - `ally`, `dodge`, `follow`, `errand`: đồng đội máy.
  - `pack`, `unpack`, `valid`, `sync`: chơi mạng.
- `dist/prep.js` — món ăn, bậc khó. `dist/bosses.js` — sáu trùm. Cả hai nạp trước `dungeon.js`.
- `dist/room-art.js` — nền và đồ nhỏ của phòng sự kiện, kho báu, phòng thử thách. Chỉ là hình, không va chạm.
- `dist/dungeon-art.js` — hình. Thêm hàm vào `Arena`: camera, chông, vệt báo, quái, cửa, hàng xén, HUD, bản đồ phòng, hiệu ứng.
- `dist/scenery.js` — nền, tường cao, đồ đạc sát tường theo tên phòng (`furnish`), vòng tròn khắc giữa phòng (`inlay`).
- `dist/app.js` — bảng chọn (`openDungeon`), thẻ đội, xu, dòng gợi ý (`dungeonTip`), trang kết quả, tiếng.

Quái là "người chơi" có `tankId: 'mob'`, `team: 'mob'`, nằm ở `MOB_SLOTS` chỗ sau các anh hùng. Nhờ vậy đạn, chiêu Q, độc, choáng của mọi tướng dùng lại nguyên luật cũ.

## 4. Thêm một thứ mới

**Một con quái**
1. Một câu hỏi cho người chơi (ví dụ Bọ Giáp: "đánh vào lưng được không?"). Xem bảng `MOBS`, đừng lặp câu đã có.
2. Hình: `assets/art-src/quai/art.py`, rồi `python3 -B assets/art-src/quai/build.py`. Xem ảnh phóng to bằng `--look`. Sau đó chạy `embed_sprites.mjs`.
3. Dòng trong `MOBS` (hp, r, speed, touch, gold, `cost` = phần của một đợt) và hàm não cùng tên. Dùng `d.circle`, `d.lane`, `d.cone` để đánh: chúng tự vẽ vệt báo.
4. Tên vào `FLOORS[..].mobs`.
5. Báo trước ít nhất 0,45 giây với đòn thường, 0,7 giây với đòn mạnh.

**Một kiểu phòng**: thêm vào `LAYOUTS`. Viết cho góc trên trái, bọc bằng `four(...)`. Lối cửa và giữa phòng tự được dọn, phòng bị cắt đôi tự bỏ bớt khối.

**Một món hàng**: `GOODS` (chữ dưới 60 ký tự), luật ở `sell`, hình 32 × 32 ở `good` (`dungeon-art.js`). Thứ mạnh thêm cho cả lượt đi qua `gift(máu, giáp)` hoặc `hero[i].sharp` (hệ số sát thương), `refit` tính lại; người chơi phải thấy chữ xanh bay lên (`thuong`).

**Một phòng sự kiện**: `EVENTS` và `GOODS` có `event`, luật ở `event(g, by)`, vật đứng giữa phòng ở `dungeonStand` (`boss-art.js`), nền và đồ quanh nó ở `FLOORS`, `THINGS` (`room-art.js`). Chọn gì cũng phải có cái giá.

**Một trường trạng thái mới**: phải đi qua mạng. Cho vào `s.dg` hoặc `pack`/`unpack`, kiểm tra trong `valid`, thêm ca vào `tests/rooms.cjs`.

## 5. Bẫy đã dính

- **Đừng để số thực đi vào `pack`.** Vị trí NaN hoặc số lẻ làm khách từ chối khung hình và đứng hình. Đã gặp: trái tim nằm lâu, vận tốc về đúng 0, phép dò va chạm trả NaN.
- Đồ đứng trong phòng phải có ô chân trong `STANDS`, không thì người đi xuyên. Đồ mới chen vào lối của bot thì bot phải vòng qua được (`waypoint` trong `engine.js`): chạy `tests/do-vat.cjs` rồi `tests/dungeon-run.cjs`.
- Cửa khoá (`fence`) được hỏi lại mỗi nhịp: đừng nhớ kết quả từ nhịp trước.
- Cửa mở và thùng vỡ được dời ra x = -9000 chứ không xoá khỏi `walls`: thứ tự tường phải giống nhau ở chủ và khách.
- **Một khung hình bị cắt thành các bước không đều** (`engine.js`: `step`, tối đa 1/90 giây một bước, phần dư là một bước ngắn). Đo quãng đường của một bước thì so với `dt` của chính bước đó, không phải bước sau. Trước 01/01/2027 `dash` so nhầm: màn hình 75 Hz, hay khung 16 ms, thì con nào lao cũng tưởng đụng tường sau vài điểm ảnh. Bài thử chạy bằng bước 1/30 và 1/60 không thấy lỗi này, nên `tests/dungeon.cjs` thử lao ở tám cỡ khung.
- Thùng vỡ phải nối lại đường đi (`smash`), nếu không quái đứng im.
- Tướng biết lướt có thể ra khỏi phòng đang khoá: `stepFight` kéo về.
- Ổ Quái phải có hạn số con, nếu không phòng không bao giờ sạch.
- Dấu hiệu trên nền phải nổi hơn nền: gạch sáng tối quá thì vệt báo chìm. Giữ nền 70 % yên.
- Trùm hay ra ngoài khung hình: camera nghiêng về phía trùm (`dungeonFocus`), có mũi tên ở mép.
- Muốn nhân vật to hơn thì phóng camera **và** cho nghiêng nhiều hơn cùng lúc. Đo bằng bot, tỉ lệ quái vung đòn ở ngoài khung hình: zoom 1,12 là 19,3 %; 1,22 mà giữ độ nghiêng cũ là 24,1 %; 1,22 với độ nghiêng bây giờ là 20,1 %; 1,25 là 21,1 %. Điện thoại 1,18 (28,9 % → 29,5 %).

## 6. Đo và xem

```bash
node tests/dungeon.cjs
```

Từng luật một: bản đồ, cửa, đợt, rương, hàng xén, cứu, trùm, cầu thang. Dưới 1 giây.

```bash
node tests/dungeon-run.cjs 20 --size 3
```

Bot chơi trọn lượt: tỉ lệ qua từng tầng, phút mỗi tầng, đau vì con gì, số lần gục và được cứu. Chạy bốn cỡ đội cùng lúc bằng bốn tiến trình cho nhanh. Thoát 1 nếu có lượt bị kẹt.

```bash
node bundle.cjs releases/Tank-Rush.html && node tests/dungeon-online.cjs
```

Hai người thật trong hai cửa sổ trình duyệt: đánh, gục, cứu, trùm, xuống tầng, kết quả.

```bash
node .claude/skills/tank-rush-dungeon/scripts/dungeon-shots.cjs /tmp/ham 1fight:4 1boss:6 2plan 3win --sheet
```

Chụp từng cảnh. `2plan` là cả tầng 2 nhìn từ trên. Thêm `--phone`, `--solo`, `--full`.

**Mốc đang có (24/12/2026, không còn Tài Lẻ, bot chơi, 16 lượt mỗi dòng):**

| Đội | Bậc 0: qua cả 3 tầng | Phút mỗi tầng | Gục / được cứu | Bậc 4 | Bậc 8 |
| --- | --- | --- | --- | --- | --- |
| 1 | 69 % | 6,4 | 0,9 / – | 44 % | 6 % |
| 2 | 100 % | 5,8 | 1,6 / 1,0 | | |
| 3 | 100 % | 5,4 | 0,6 / 0,4 | 100 %, gục 3,4 | 75 %, gục 5,1 |
| 4 | 100 % | 5,7 | 0,7 / 0,6 | | |

`SCALE` tăng rất ít theo tầng (`hp` 0,9 → 1,05, `damage` 1 → 1,25) vì người chơi không mạnh lên trong lượt nữa: tầng sau khó hơn nhờ quái khác, không nhờ số to hơn. Thêm thứ làm người chơi mạnh lên thì phải nâng lại (thời có Tài Lẻ là 1 → 1,95 và 1,2 → 2,35). 12 chuyến của Hội × 1, 2, 4 người × 6 lượt: thắng 212/216, y như trước khi bỏ.

Bot né giỏi hơn người chơi bình thường, nên người thật sẽ thấy khó hơn bảng này. Trùm 40–50 giây, phòng thường khoảng 30–35 giây. Thêm `--tier 0-8` để đo từng bậc. Khi đổi số, giữ: bậc 0 người mới thắng được, bậc càng cao đội càng gục nhiều, và không lượt nào kẹt.

**Tiền.** `RULES.pay` là phần `gold` quái thật sự rơi ra, chia cho số quái tăng thêm theo cỡ đội, nên đội đông không giàu hơn đội ít. Hàng ở quầy mua lại được với giá ×`RULES.dearer`: đó là chỗ tiêu xu cuối lượt. Trước khi có hai số này mỗi lượt thừa 600–800 xu; giờ còn khoảng 20–150.
