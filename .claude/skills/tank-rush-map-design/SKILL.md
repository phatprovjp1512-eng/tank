---
name: tank-rush-map-design
description: Cầu nối cho mọi việc làm bản đồ của Tank Rush, gồm sân mới cho một chế độ, sửa sân cũ, địa hình (bụi cỏ, nước, cầu), cổng dịch chuyển, chủ đề hình vẽ và bộ dựng ngẫu nhiên. Nói định dạng bản đồ của game (tường trên cạnh ô, chuỗi địa hình, địa danh, cổng, chủ đề), bộ công cụ dựng trong dist/engine.js, luật riêng từng chế độ, các quy ước thể loại nên theo, các skill thiết kế màn chơi đã tích hợp và cách kiểm tra, đo cân bằng, xem trước. Dùng khi người dùng muốn thêm hay đổi bản đồ, thêm cơ chế bản đồ, hoặc bản đồ chơi chưa hay.
---

# Tank Rush: làm bản đồ

Đọc tệp này trước khi dùng các skill bản đồ chung trong `.claude/skills/`. Chúng viết cho mọi game. Tệp này nói phần nào dùng được ở đây.

## Skill nào cho việc gì

| Việc | Skill | Ghi chú |
| --- | --- | --- |
| Bố cục sân, nhịp độ, dẫn đường bằng địa danh, kiểm tra không kẹt | `level-design` | Viết cho game đi cảnh có nhảy. Ở đây chỉ dùng phần nhịp độ, dẫn đường và kiểm tra đi tới được. Không có nhảy nên bỏ phần đo cú nhảy. |
| Bộ dựng ngẫu nhiên: phòng và hành lang, hang, kiểm tra từng bản dựng, chạy nhiều hạt giống | `procedural-gen` | Ví dụ bằng Python/GDScript. Ở đây viết lại bằng JS trong `dist/engine.js`. Lấy ý: kiểm tra mọi bản dựng, sửa hoặc dựng lại khi hỏng, chạy hàng trăm lần để đo tỉ lệ hỏng. |
| Tầng hầm ngục, sương mù, điều một tầng phải bảo đảm | `roguelike` | Hợp với Hầm Ngục (`map` trong `dist/dungeon.js`, xem `tank-rush-dungeon`). Bỏ phần lưu game. |
| Soát lại thiết kế: điều người chơi mong đợi, phản hồi, dễ đọc | `design-principles` | Dùng như danh sách câu hỏi trước khi chốt một sân. |
| Phòng đánh nhau: chỗ nấp, đường vòng, thứ đẩy người chơi tiến lên | `arena-design` | Viết cho game bắn góc nhìn thứ nhất. Bỏ phần độ cao. |
| Chỗ bí mật, câu đố ngắn | `environmental-mystery` | Trong trận nhiều người: dưới một phút, không chặn đường chính. |

## 1. Định dạng bản đồ

- Lưới ô 64 px. `cols × rows` theo chế độ: Bắn Nhanh 15 × 9, Đấu Đội 21 × 11, Hỗn Chiến 25 × 15, Hầm Ngục 96 × 48 (dựng trong `dist/dungeon.js`), Chạy Bo 129 × 89 (đảo lớn; `royaleMap` vẫn dựng được 65 × 45 cho kiểm thử).
- Tường là thanh mỏng trên cạnh ô (mảng `h`, `v`), không có ô đặc. Mọi ô phải đi tới được.
- `terrain`: mỗi ô một chữ trong `Engine.TERRAIN` (`.gdrsftcxbw`):
  - `b` bụi cỏ (nấp: địch xa hơn `BUSH.sight` không thấy, bắn hay dùng chiêu thì lộ `BUSH.reveal` giây);
  - `w` nước (đi chậm `WATER.slow`, đạn bay qua);
  - `x` cầu gỗ;
  - các chữ khác chỉ là hình (`g` cỏ, `d` đất, `r` đường, `s` cát, `f` sàn gỗ, `t` gạch lát, `c` thảm, `.` nền của chủ đề).
- `landmarks`: tối đa 24 `{name, x, y, r}` (đảo lớn Chạy Bo: tối đa 48, `validFrame` nhận tới 48), hiện trên bản đồ lớn [M].
- `spots.yard`: hình chữ nhật ô `{x0, y0, x1, y1}` của sảnh chờ (Chạy Bo đảo lớn: sân bay). `newRound` đổi nó thành `state.yard` tính bằng px.
- `portals`: cặp cổng dịch chuyển (mục 4).
- `theme`: tên chủ đề hình vẽ, rỗng thì dùng chủ đề của chế độ (mục 5).
- `spots`: chỗ xuất phát riêng (Hầm Ngục: `hero`).
- Giới hạn khi gửi qua mạng (`validFrame` trong `dist/network.js`): địa hình ≤ 6000 ô, tên bản đồ ≤ 40 ký tự, tên địa danh ≤ 32, ≤ 8 cặp cổng, chủ đề chỉ gồm chữ thường a–z (≤ 12).

## 2. Bộ công cụ dựng (mục *Map layouts* đầu `dist/engine.js`)

- `grid(cols, rows)`: bản đồ trống có tường viền.
- Tường: `wallTop(g, x, y)` (cạnh trên ô), `wallLeft(g, x, y)` (cạnh trái ô), `lineH(g, y, x0, x1)` và `lineV(g, x, y0, y1)` (x1, y1 không tính), `walled(g, x0, y0, x1, y1)` (phòng kín), `open(...)`, `doorway(g, x, y, 'n'|'s'|'e'|'w')`.
- Địa hình: `paint(g, x0, y0, x1, y1, ch)`, `ground(g, x, y)`.
- Khác: `mark(g, tên, x, y, r)` thêm địa danh, `gate(g, ax, ay, bx, by)` thêm một cặp cổng.
- `stamp(g, lines)` vẽ từ ASCII:
  - hàng chẵn là cạnh trên, `-` là tường;
  - hàng lẻ là ô, `|` là tường trái, ký tự ở vị trí lẻ là chữ địa hình.
- `mirror(g, 'x'|'y'|'point')` chép nửa bản đồ sang nửa kia. Đặt tên địa danh sau khi lật.
- `finish(g, how)` nối các vùng rời (`connect`) rồi trả `{walls, links, terrain, landmarks, name, spots, portals, theme}`.

Các hàm dựng hiện có: `quickMap` (`QUICK_LAYOUTS`), `mirrorMaze`, `teamMap` (`TEAM_LAYOUTS`), `arenaMap` (`ARENA_KINDS`), `dungeonMap` (`DUNGEON_FLOORS`), `royaleMap`. `Engine.maps` mở chúng ra cho kiểm thử. `makeMap()` trong lớp `Engine` chọn hàm theo chế độ.

Vẽ một phần tư rồi lật hai chiều. Ví dụ Đấu Đội: phần tư 11 × 6 ô (x 0–10, y 0–5), mỗi dòng 22 ký tự. Cột x = 10 và hàng y = 5 là trục giữa, lật vào chính nó.

## 3. Luật riêng từng chế độ

- **Bắn Nhanh** (`QUICK_LAYOUTS`, phần tư 8 × 5):
  - Ô xuất phát cố định: 16, 28, 106, 118 (3 người: 108, 116, 22). Không đặt nước hay cổng ở đó.
  - Ô (1,1) phải mở sang phải: nhiều test cũ bắn thẳng sang phải từ đó.
  - Bố cục cuối cùng (`Mê Cung Gương`) phải đứng cuối danh sách.
- **Đấu Đội** (`TEAM_LAYOUTS`):
  - Căn cứ 2 × 5 ở hai mép (x 0–1 và 19–20, y 3–7) phải khô và không có tường bên trong.
  - Không để một hàng thẳng không tường từ căn cứ này sang căn cứ kia.
  - Đối xứng trái phải và trên dưới.
- **Hỗn Chiến** (`ARENA_KINDS`):
  - Một phần tư dựng ngẫu nhiên rồi lật, nên chỗ xuất phát nào cũng như nhau.
  - Ô sẽ đặt cổng phải `take()` trước khi đặt vật che.
- **Hầm Ngục** (`map(floor)` trong `dist/dungeon.js`):
  - Có skill riêng: `tank-rush-dungeon` (cỡ phòng, kiểu bày đồ, cửa, phòng nhánh).
  - Không dùng cổng ở đây. Chủ dự án không muốn phép thuật ngoài skin, nên cổng luôn là máy móc.
- **Chạy Bo** (`royaleMap`):
  - Đảo có biển, sông, làng, thành, cổng nối các nơi xa nhau.
  - Đảo lớn (`cols*rows > 6000`, đang dùng 129 × 89): bờ lượn có vịnh và góc bo tròn, **Sân Bay** 16 × 9 (rào, đường băng, nhà chứa, tháp; cũng là sảnh chờ), 2 thị trấn (phố dài, quảng trường 5 × 5, giếng), số làng, nông trại, rừng, phế tích tăng theo diện tích, 3 hồ (Hồ Lớn có đảo và cầu tàu), tới 6 cặp cổng. Dựng khoảng 20 ms, khoảng 900 đoạn tường (tường liền nhau được gộp).
  - Vẽ: `dist/scenery.js` vẽ nền theo mảnh 128 px khi camera tới gần, trong một Worker, cho mọi cỡ bản đồ. Mỗi điểm ảnh chỉ phụ thuộc toạ độ và `seed`, nên vẽ lại vẫn y hệt. Xem `tank-rush-graphics`.
  - Giữ dưới 3000 đoạn tường; khung đầy đủ (kèm bản đồ) khoảng 60 KB, `tests/audit.cjs` báo lỗi nếu quá 1 MB.
  - Luật mở trận (sảnh chờ, máy bay, nhảy dù) nằm trong engine, không trong bản đồ: xem `LOBBY`, `PLANE`, `CHUTE` và README mục "Chạy Bo: sảnh chờ, máy bay, nhảy dù". Bản đồ chỉ cần cho `spots.yard` một sân rộng, khô, ít tường.

## 4. Cổng dịch chuyển

- `gate(g, ax, ay, bx, by)` thêm một cặp, tối đa `PORTAL.max` (8).
- Người đi vào trong `PORTAL.enter` px thì ra ở cổng kia. Phải ra xa `PORTAL.leave` px mới vào lại được, và chờ `PORTAL.cooldown` giây giữa hai lần.
- Người đang bay (nhảy, lao từ trời) hoặc đang lướt thì bay qua cổng.
- Đạn đi qua cổng, giữ nguyên tốc độ và hướng.
- Bot tìm đường qua cổng: `waypoint` dùng `engine.gateOf`.
- Đặt cổng:
  - trên ô khô, không trong bụi, không trên ô xuất phát;
  - tập ô cổng đối xứng như bản đồ;
  - mỗi cặp một màu (`GATE_COLORS` trong `dist/render.js`).
- Cách dùng hay:
  - nối hai đường để đổi đường (Đấu Đội);
  - đi xuyên một khối giữa sân;
  - nối hai mép (ra mép này vào mép kia);
  - nối hai nơi xa nhau trên bản đồ lớn để chạy bo.

## 5. Chủ đề hình vẽ

- `MAP_THEMES` đầu `dist/render.js`, mỗi chủ đề gồm:
  - nền của `.`;
  - viền;
  - kiểu bụi;
  - `walls(a, b)`, chọn chất liệu tường theo hai ô hai bên (tên trong `WALL` của `dist/scenery.js`).
- Thêm loại đất, tường, bụi hay đồ trang trí mới: `tank-rush-graphics` mục 4.
- Có chủ đề theo chế độ (`royale`, `team`, `brawl`, `explore`, `quick`, `test`) và chủ đề một sân có thể chọn (`space`, `ruins`, `desert`).
- Đặt `g.theme = 'space'` trong hàm dựng. Tên chủ đề mới phải gồm tối đa 12 chữ thường a–z, vì `validFrame` chỉ nhận như vậy.

## 6. Quy ước thể loại nên theo

Lấy quy ước chung của thể loại, không chép bản đồ, tên hay hình của game nào.

- Sân đấu đội: ba đường nối hai căn cứ, rừng có bụi giữa các đường, một điểm tranh chấp ở giữa, đối xứng hoàn toàn.
- Sân hỗn chiến: đối xứng xoay, giữa sân là điểm nóng có thưởng (bụi, chỗ nấp), mép sân an toàn hơn.
- Sân nhỏ đạn nảy: vật che cách nhau 2–3 ô, không hành lang cụt dài, không đường thẳng dài hết sân.
- Bản đồ lớn sinh tồn: nhiều nơi có tên, đường nối, sông có cầu (điểm nghẽn), có cách đổi chỗ nhanh (cầu, cổng). Vài nơi lớn đáng đáp (thị trấn, sân bay, thành) và nhiều nơi nhỏ rải đều, để người nhảy dù có lựa chọn giữa đông và an toàn. Mở trận bằng sảnh chờ và máy bay bay ngang đảo theo hướng ngẫu nhiên.
- Hầm ngục: phòng rộng nối hành lang ngắn, một đường chính tới trùm, phần thưởng ở phòng nhánh, đi tới đâu mở đồ đạc và cửa tới đó.
- Mỗi sân một ý chính (pháo đài giữa, hồ nước, cổng xuyên lò phản ứng). Một sân không nên nhồi mọi cơ chế.

## 7. Kiểm tra trước khi đẩy

1. `timeout 300 node tests/physics.cjs`. Khối bản đồ kiểm tra cho mọi sân:
   - hợp lệ, nối liền, đối xứng;
   - không xuất phát trong nước, căn cứ khô;
   - cổng hợp lệ và đối xứng;
   - bot đi qua cổng.

   Thêm sân thì thêm vào vòng lặp tương ứng.
2. Xem bằng mắt. Dựng bản một tệp rồi chụp cảnh của chế độ đó:
   - `node .claude/skills/tank-rush-graphics/scripts/scene-shots.cjs <thư mục> team swamp --sheet`;
   - sân cụ thể: gọi `__e.newRound()` tới khi ra sân cần xem, như trong công cụ đó;
   - tự xem ảnh, sửa rồi chụp lại.
3. Cân bằng (bot đánh bot, ghi rõ số trận):
   - `node tests/team.cjs 1000`, hoặc `LAYOUT=k node tests/team.cjs 600` cho một sân;
   - `node tests/brawl.cjs 4000`;
   - `node tests/tournament.cjs 8000`.

   Mục tiêu: Đấu Đội 47–53%, Hỗn Chiến mỗi tướng ít nhất 10%. Lệch thì chỉnh `MODE_TUNE`, hoặc cho bot học lại (`tests/train.cjs`, xem `tank-rush-qa`).
4. Cuối cùng làm thang kiểm tra đầy đủ trong `tank-rush-qa`: audit, rooms, match, build, browser smoke, `SHA256SUMS`.
