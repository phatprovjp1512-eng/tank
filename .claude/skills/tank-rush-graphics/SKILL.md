---
name: tank-rush-graphics
description: Cầu nối cho đồ họa cảnh của Tank Rush, gồm nền đất, cỏ, cát, nước, cầu, tường, hàng rào, bụi cỏ, đồ trang trí, bóng đổ, ánh sáng, máy bay, dù, bảng màu. Nói rõ hoạ sĩ nền dist/scenery.js làm việc thế nào, luật ánh sáng và dải màu, cách thêm một loại nền, tường, bụi hay đồ trang trí, vòng lặp chụp, chê, sửa, chụp lại, và công cụ chụp 16 cảnh để so trước với sau. Dùng khi người dùng nói hình xấu, phẳng, lặp, vuông, tối, chói, rối mắt, khi thêm chủ đề hay địa hình mới, và trước khi khoe hình đã đẹp.
license: MIT
---

# Tank Rush: đồ họa cảnh

Tệp này lo **cảnh**: mọi thứ không phải nhân vật. Nhân vật, skin, hiệu ứng chiêu: `tank-rush-character-art`. Menu, chữ, nút: `tank-rush-ui`. Chỗ nào có tường, bụi, nước: `tank-rush-map-design`.

## Skill ngoài nào cho việc gì

| Việc | Skill |
| --- | --- |
| Hiểu vì sao một cảnh trông phẳng hay giả, soát hình theo luật | `pixelcore` (bản rút gọn, chỉ có phương pháp) |
| Đợt sửa hình lớn: chụp, tự chê, sửa, chụp lại, soát các bề mặt cùng họ | `game-art-direction` (bỏ qua đoạn mua lượt tạo ảnh) |
| Chọn màu, dựng dải màu OKLCH, tương phản, mù màu | `color-expert` |
| Đồ vật nhỏ, ô nền, hoa văn | `pixel-art-studio`, `pixel-art` |
| Dễ đọc khi đang đánh nhau | `gamedev-craft-visual-readability`, `visual-legibility` |
| Định hướng cả một phong cách, chủ đề bản đồ mới | `directing-game-visuals`, `game-visuals` |
| Công thức nhiễu, đá nứt, hoa văn để vẽ nền | `shader-2d` |
| Hiệu ứng nổ, khói, ánh sáng, thời tiết, cảnh sống động | `tank-rush-visual-depth` |
| Đồ vật, phòng, sàn, tường; đi xuyên đồ vật | `tank-rush-props` |
| Nhà, tháp, người phụ; hình bị chê "nhựa" | `tank-rush-material` |

## 1. Phần của ai

- **Antigravity vẽ**: `assets/sprites/` và sân ở màn hình chính (`renderPixelCourtyard` trong `dist/showcase.js`). Không vẽ lại khi chưa hỏi người dùng.
- **Phần của mình**: `dist/scenery.js` và phần cảnh trong `dist/render.js`.

## 2. Hoạ sĩ nền: `dist/scenery.js`

Mỗi điểm ảnh là một hàm của toạ độ thế giới `(x, y)` và `seed` của vòng. Nhờ vậy mảnh nào vẽ trước cũng ra cùng một hình, và các mảnh khớp nhau không có đường nối. Không bao giờ dùng `Math.random` ở đây.

`new Scenery.Map({cols, rows, land, theme, mode, walls, seed, stairs, helper})` nhận bản đồ. Một mảnh 128 px (`paint`) đi qua các bước:

| Bước | Làm gì |
| --- | --- |
| `classify` | Điểm này thuộc loại đất nào. Ranh giới giữa đất tự nhiên (`g s w d r`) bị uốn bằng nhiễu nên không thành bậc vuông |
| `shade` | Màu theo loại đất: mảng lớn trước, chi tiết sau, chọn bậc trong dải |
| `borders` | Mép: cỏ mọc lấn, bờ đất sụt xuống nước, bọt |
| `scatter` | Đồ nhỏ trong `PROPS`: cỏ, hoa, đá, nấm, vỏ sò, cây trồng. Không cản đường |
| `litter` | Lá khô và đất sẫm dưới bụi |
| `shadows` | Bóng của tường và bụi, đổ xuống dưới bên phải |
| `walls` | Mặt trên (sáng) và mặt trước (tối) của tường, theo chất liệu |
| `waves` | 4 khung nước |

Bụi cỏ (`leaves`) vẽ riêng vì phải nằm trên nhân vật. `Scenery.plane()`, `Scenery.canopy(màu, giai đoạn, nghiêng)`, `Scenery.cloth(màu, bước)` (dù nằm đất), `Scenery.puff(n)` (mây trên trời), `Scenery.clouds()` (bóng mây) là sprite vẽ một lần rồi giữ.

**Chạy ở đâu.** `makeScenery` được chuyển thành chữ và chạy lại trong một Worker (`hire`). Worker chỉ trả về mảng điểm ảnh; luồng chính biến nó thành canvas. Vì thế trong `makeScenery`:

- không dùng biến nào khai báo bên ngoài hàm;
- không đụng `document` hay `window` trên đường đi của `pixels()` và `leaves()`. Chỉ `toCanvas`, `clouds`, `plane`, `canopy`, `cloth`, `puff` được dùng.

Trang cấm Worker thì `ahead()` làm cùng việc đó trên luồng chính, từng bước ngắn. Mảnh chưa kịp vẽ hiện bản phác (`sketch`). Thứ đang ở trên màn hình được vẽ trước, kể cả bụi: bóng của bụi nằm sẵn trong nền, nên thiếu bụi thì nhìn như một cái hố. Phải thử cả hai đường (`--no-worker`).

Ánh sáng nằm trong `render.js`: `drawLight` (chế độ thường chỉ tối nhẹ hai mép; Hầm Ngục có ánh sáng riêng trong `dungeon-art.js`) và `drawClouds` (bóng mây, chỉ trên nền cỏ).

**Trên trời.** `render.js#drawSky` vẽ, `dist/skydive.js` giữ luật nhìn:

- **Một luật độ cao cho mọi thứ** (máy bay, người, mây): vật ở độ cao `h` trên điểm đất `(x, y)` thì vẽ cao hơn `Skydive.lift(h)` px, to hơn và trôi nhanh hơn `Skydive.near(độ cao của mình, h)` lần. Bóng nằm dưới đất, lệch xuống dưới bên phải, chụm vào chân khi chạm đất. Đừng đặt vật trên trời bằng số lẻ riêng.
- **Người đứng yên cỡ, đất mới lớn dần.** Camera hạ cùng nhân vật (`Skydive.zoom`), nên `k*zoom` của mình luôn là 1,5. Đó là thứ tạo cảm giác rơi, cộng với lớp sương mờ tan dần, mây trôi qua và vệt gió.
- `Skydive.height(alt)` đổi thời gian (`alt` giảm đều) thành độ cao: rơi nhanh dần, dù phanh gấp, xuống chậm, ghì lại trước khi chạm đất.
- **Dáng trên không** ghép từ khung `poses` của từng tướng: bỏ tay và vũ khí, thêm tay mới, dang hoặc đung đưa chân. Bảng `SPEC` ghi hàng, cột và màu tay áo từng tướng. Không bao giờ gọi `tank()` hay dáng chạy cho người đang ở trên trời: chân sẽ chạy giữa không trung (lỗi đã gặp).

## 3. Luật hình

1. **Một hướng sáng**: từ trên bên trái. Mặt trên sáng, mặt nam tối, bóng đổ xuống dưới bên phải. Mọi thứ mới phải theo.
2. **Dải màu, không chuyển màu mượt.** Mỗi chất liệu là 6–8 bậc trong `RAMP`, `LEAF`, `WALL`. Bậc tối ngả lạnh, bậc sáng ngả ấm. Đừng thêm mã màu lẻ trong thân hàm.
3. **Khoảng 70% yên, 30% chi tiết.** Nền yên để nhìn thấy người và đạn. Chi tiết dồn ở mép, chân tường, quanh bụi.
4. **Dấu nhỏ nhất rộng 2 px.** Chấm 1 px rải đều nhìn như nhiễu.
5. **Không đóng dấu hai lần.** Cái gì lặp thì mỗi lần phải khác: dùng `hash(x, y, seed)`.
6. **Mép tự nhiên không thẳng**, mép người xây thì thẳng.
7. **Mọi vật chạm đất** bằng bóng tối ở chân.
8. **Hình phải nói đúng luật chơi.** Bụi vẽ tới đâu thì nấp được tới đó. Tường vẽ dày bằng va chạm. Nước nhìn là biết lội được. Đẹp mà làm người chơi hiểu sai thì không dùng.
9. Hai đội là xanh và đỏ; bo và cổng có màu riêng. Nền không dùng các màu bão hoà đó thành mảng lớn.

## 4. Thêm một thứ mới

- **Loại đất**: thêm dải vào `RAMP`, hằng chữ cái cạnh `G, S_, W_`, một `case` trong `shade`, một dòng trong `FLAT` (màu cho bản phác). Nếu là đất tự nhiên, thêm chữ vào `NATURAL` để mép được uốn. Luật đi lại của chữ đó nằm ở `dist/engine.js`.
- **Chất liệu tường**: thêm 7 màu vào `WALL` (sâu, chân, mặt trước, mạch, mặt trên, sáng, viền), rồi cho `walls(a, b)` của chủ đề trong `MAP_THEMES` trả về tên đó. Kiểu ghép gạch nằm trong `walls`.
- **Bụi**: thêm 6 màu vào `LEAF`, dùng tên đó cho `bush` của chủ đề.
- **Đồ trang trí**: thêm vào `PROPS` (hàng chữ, mỗi chữ một màu), rồi gieo trong `scatter`. Mỗi loại 2–3 hình.
- **Đổi hình một bề mặt thì soát cả họ**: sửa cỏ thì xem cả bờ cỏ, bụi, bờ cây; sửa nước thì xem sông, biển, đầm, cầu.

## 5. Vòng lặp: chụp, chê, sửa, chụp lại

```bash
node build.mjs && node bundle.cjs releases/Tank-Rush.html
```

```bash
node .claude/skills/tank-rush-graphics/scripts/scene-shots.cjs /tmp/claude-0/before --sheet
```

17 cảnh, khoảng 45 giây. Ghi tên cảnh để chụp ít hơn: `quick team brawl explore yard swamp lobby plane fall chute coast village river field bush wade gate`. Thêm `--phone` cho màn hình 844 × 390, `--no-worker` cho trang cấm Worker. Số ngẫu nhiên cố định nên trước và sau là cùng một chỗ; riêng bot và thời gian thật có thể lệch chút ít.

1. Chụp `before` **trước khi** sửa.
2. Sửa một thứ lớn nhất.
3. Chụp lại, mở từng ảnh ở cỡ thật, không chỉ xem tấm ghép. Viết ra ba lỗi lớn nhất.
4. Lặp ít nhất hai vòng. Vòng đầu luôn còn lỗi: lần vẽ lại này vòng một có mẩu tường 8 px sai chất liệu và bụi nhỏ hơn chỗ nấp, vòng hai có lỗ hổng trong tán và bóng mây như vết bẩn trên cát, và chỉ khi ghép ảnh trước/sau mới thấy bụi chưa kịp hiện lúc máy bay bay.
5. Gửi người dùng ảnh trước và sau. Nói thật chỗ còn xấu.

Câu hỏi khi chê: có thấy ô vuông 64 px không, có hai thứ giống hệt nhau cạnh nhau không, nhân vật có nổi khỏi nền không, bóng có cùng hướng không, có vùng nào phẳng một màu hay rối như nhiễu không.

## 6. Hiệu năng

- Vẽ một mảnh ở máy thường mất vài ms, máy yếu gấp bốn. Không vẽ trên luồng chính khi có Worker.
- **Lớp phủ toàn màn hình là thứ đắt nhất.** Một ảnh nhỏ kéo giãn có làm mượt ra cả màn hình từng kéo Chạy Bo từ 59 xuống 41 khung/giây khi giả máy chậm 4 lần. Dựng sẵn đúng cỡ màn hình, chỉ dán phần có màu.
- Đo bằng `tank-rush-performance/scripts/perf-report.cjs --slow 4`, chạy riêng một mình.

### Một điểm của hình là một số nguyên điểm màn hình

Trước đây game vẽ ở 960 × 576 rồi trình duyệt kéo giãn cho vừa khung: có cột bị gấp đôi, có cột không, và cột nào thì đổi theo từng bước chân, nên người đi trông như bị bóp méo. Bây giờ `Arena.view({fine})` (`dist/render.js`) dựng khung đúng cỡ điểm màn hình, `even()` chỉnh độ phóng trong phòng cho mỗi điểm hình thành 2, 3 hay 5 điểm màn hình, `px()` đặt máy quay và người lên đúng điểm. Mã vẽ vẫn tính theo 960 × 576 (`this.W`, `this.H`). Máy nào vẽ chậm quá 26 ms một khung trong 2,5 giây thì `tune()` tự lùi về bản thô hơn. Vẽ gì ra canvas riêng rồi dán lên thì dán ở toạ độ đã qua `px()`.

Đo ngày 1/1/2027 bằng Chromium không màn hình: 1280 × 720, 1366 × 768, 1600 × 900, 1920 × 1080, 2560 × 1440 và 1440 × 900 ở mật độ 2 đều ra số nguyên, 16,7–17,9 ms một khung.

## 6b. Chỗ hay lỗi, soát mỗi lần đổi hình

- **Tên và thanh máu** của phe mình vẽ sau bụi cỏ (`this.plates` trong `render.js`), vì nằm dưới lá thì không đọc được. Địch nấp thì vẫn bị lá che.
- **Trời của cảnh ngoài trời** phải đi tiếp lên trên mép hình: đặt `above: '<màu trời trên cùng>'` trong `LOOKS`, nếu không máy quay lên cao sẽ gặp một dải đen.
- **Sương, khói** phải mỏng dần trước khi chạm tường. Cắt ngang là lộ ô vuông.
- **Ô vuông một màu trên nền** chỉ là nền vẽ tạm (`map.sketch`) trong khoảng 0,4 giây sau khi nhảy xa. Đi bộ 12 giây thì không khung nào gặp; thấy nó trong ảnh chụp nhảy cóc thì không phải lỗi.
- **Ô đếm ngược** đứng ở 27 % chiều cao, đừng đưa về giữa: giữa màn hình là nhân vật của mình.

## 7. Còn thiếu

- Nhà chỉ có tường và sàn, chưa có mái, bàn ghế.
- Bụi cỏ đứng yên, không lay khi có người đi qua.
- Máy bay và dù chỉ có một kiểu.
- Hiệu ứng nổ, khói, đạn chưa vẽ lại theo dải màu của cảnh.
