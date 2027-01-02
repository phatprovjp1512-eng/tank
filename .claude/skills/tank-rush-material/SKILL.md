---
name: tank-rush-material
description: Cầu nối cho việc vẽ người, nhà, tháp và đồ vật của Tank Rush sao cho có chất liệu thật, không "nhựa". Nói rõ vì sao hình trông nhựa, bộ cọ của game (brush, rig, stuff trong assets/art-src/chuyen-di) làm việc thế nào, từng chất liệu vẽ bằng hàm nào, cách thêm một người, một con quái, một căn nhà, một món đồ, công cụ xem phóng to, và skill nào đọc cho việc gì. Dùng khi vẽ hay sửa nhân vật phụ, công trình, đồ vật, hoặc khi người dùng chê hình phẳng, bóng, tròn trịa, giống đồ chơi, giống nhựa.
license: MIT
---

# Vẽ cho có chất liệu

Chủ dự án chê: "mấy cái tháp và nhân vật các thứ thật sự nhìn rất nhựa". Tệp này ghi lại vì sao và cách sửa.

## 1. Vì sao trông như nhựa

| Dấu hiệu | Sửa |
| --- | --- |
| Mỗi vật là vài khối hình học (tròn, chữ nhật) tô chuyển sắc mượt | Bóng ngoài phải gãy: mái võng, tường lệch, viền rách, một góc mẻ |
| Vệt sáng bóng như nhau trên gỗ, vải, đá | Mỗi chất một kiểu sáng: gỗ có thớ và khe, vải có nếp, đá có mạch vữa, chỉ kim loại mới chói |
| Màu bão hoà đều, tối chỉ là màu đó pha đen | Dải 6 màu đổi sắc: tối ngả tím lạnh, sáng ngả vàng ấm (`Ramp`) |
| Mới tinh | Có chỗ cũ: sơn bong ở mép, rêu ở chân phía khuất, vệt mưa dưới cửa sổ, chỗ vá |
| Đứng lơ lửng | Chân vật có cỏ mọc lên, bóng đổ dẹt một tông về bên phải, đất sẫm sát chân |
| Đầu to tròn, mắt to, tay chân ống tròn | Mặt nhỏ dưới tóc nhiều lọn, tay mảnh, áo rũ có nếp, một món đồ nghề kể được người đó làm gì |

Một luật gói lại: **nhìn riêng một ô 16 × 16 px bất kỳ, phải đoán được đó là chất gì.**

## 2. Đọc skill nào

| Việc | Skill |
| --- | --- |
| Đồ vật, sàn, tường, đồ vẽ thẳng trong game, ô va chạm dưới chân | `tank-rush-props` (có bảng bề mặt dựng sẵn `chat.py`) |
| Đồ thật trông ra sao, cỡ bao nhiêu, ghép thế nào (nhà, cầu, thuyền, hàng rào, thùng, cây, đá) | `object-dossiers`: tìm đúng tệp trước khi vẽ |
| Chất liệu gỗ, vải, kim loại, giấy: vân chạy hướng nào, mép ra sao | `material-studies` |
| Bỏ cục, ánh sáng, thứ tự vẽ từ lớn tới nhỏ, bàn tay | `drawing-craft` |
| Đặt từng điểm ảnh, cụm điểm, viền, dải màu | `pixel-craft`, `pixel-art-studio` |
| Người đáng nhớ: ba lần đọc hình, ngôn ngữ hình khối, điểm nhận ra | `character-design`, `hero-design` |
| Tướng của game (sheet 8 hướng) | `tank-rush-character-art`. **Không** dùng bộ cọ này để ghi đè sheet tướng |
| Nền đất, cỏ, nước, tường của bản đồ | `tank-rush-graphics` |
| Lửa, khói, nổ | `tank-rush-visual-depth` |

## 3. Bộ cọ

Ở `assets/art-src/chuyen-di/`. Vẽ lớn gấp 4 (nhà, vật to) hoặc 8 (người, vật nhỏ), rồi thu lại thành điểm ảnh, làm nét, viền tối 1 px, gom về một bảng màu nhỏ.

| Tệp | Giữ |
| --- | --- |
| `brush.py` | `Ramp` (6 màu), `Brush`: `poly`, `limb` (ống thuôn cong), `ell`, `put` (đặt một mảng lên), `line`, `wash` (ố, má hồng), `px` (điểm cuối cùng: mắt, cúc áo), `limit` (gom bảng màu) |
| `rig.py` | `Rig`: chân, thân, tay, đầu, mắt, lọn tóc cho người cao 43 px; các dải màu dùng chung |
| `stuff.py` | `Easel` cho đồ vật: đá, ngói, ván, rơm, vỏ cây, tán lá, lông, rêu, vệt mưa, vết nứt, bóng đất, cỏ chân tường |
| `people.py`, `foes.py`, `leaders.py` | Quái và trùm của các chuyến: một hàm `(b, act, k)`. **Người** thì đã chuyển sang bộ khuôn chữ `assets/art-src/dang/`: đọc `tank-rush-npc` |
| `things.py`, `small.py` | Từng nhà, từng món: một hàm trả về `Easel`; bảng `THINGS`, `SMALL` |
| `chat.py` | Bề mặt dựng sẵn: tôn sơn tróc, gang, da, vải, đá, kính, vỏ máy bay. Xem `tank-rush-props` |
| `quan.py`, `ham.py` | Đồ của quán trọ và của Hầm Ngục |
| `build.py` | Ghi các sheet `chuyen-*.png` và mục trong manifest |

`put(mảng, dải, lum, soft, form, tex, folds, edge, cast)`: `soft` là độ tròn tính bằng px (nhỏ là phẳng gắt, lớn là tròn), `form` là độ tương phản sáng tối, `tex` là chất liệu, `folds` là nếp `[(điểm, bề rộng, độ mạnh)]` (âm là tối), `cast` là bóng đổ xuống thứ bên dưới.

**Chất nào, hàm nào** (đều trả về một trường sáng tối, đưa vào `tex`):

| Chất | Hàm | Số hay dùng |
| --- | --- | --- |
| Đá xây, gạch | `e.stones(U, V, w, h)` | tường 12 × 7; `form` 0,15 |
| Đá cuội, chân móng | `e.cobble(U, V, cỡ)` | 6–9 |
| Ván | `e.boards(U, V, rộng, long=…, nails=…)` | rộng 5–7; U là chiều ngang ván |
| Ngói | `e.tiles(U, V, w, h)` | 9 × 7, V chạy xuôi mái |
| Rơm, lá lợp | `e.thatch(U, V, lay)` | lớp 14–18, viền dưới rách |
| Vỏ cây | `e.bark` | |
| Tán lá, bụi | `e.crown(các đống, dải)` | mép làm bằng lá, không phải hình tròn |
| Lông thú | `e.fur` | |
| Vải, da | để `tex=None`, thêm 3–6 `folds` | nếp đi từ chỗ bị căng (vai, thắt lưng, khuỷu) |
| Kim loại | `STEEL`, `IRON`, `GOLD`; `soft` nhỏ, `form` 0,45 | thêm một vệt sáng 1 px, vết xước |
| Cũ kỹ | `e.blot` (sơn, vữa bong), `e.moss`, `e.streak`, `e.crack` | ít thôi: 1–3 chỗ, có lý do |
| Chạm đất | `e.lies` (bóng), `e.tufts` (cỏ) | luôn có cả hai |

`U`, `V` là toạ độ trên mặt vật. Mặt nghiêng hay cong thì bẻ `U`, `V` theo mặt đó: tháp tròn dùng góc quanh trụ, mái dùng khoảng cách tới nóc. Vân thẳng tắp trên mặt cong là nhìn ra giả ngay.

## 4. Thêm một thứ

1. Đọc `object-dossiers` về đúng món đó. Ghi ra: cỡ thật so với người (người 43 px), ba phần ghép thành nó, một chỗ đã hỏng hay đã vá.
2. Viết hàm. Thứ tự: bóng đất → mảng xa → mảng gần → đồ gắn thêm → chỗ cũ → cỏ chân.
3. Thêm tên vào `THINGS` hoặc `SMALL` (người: danh sách cuối tệp).
4. Xem phóng to, đặt cạnh tướng của game, sửa ít nhất hai vòng:

```bash
python3 -B .claude/skills/tank-rush-material/scripts/look.py /tmp/xem.png den0,mieu --scale 4
```

```bash
python3 -B .claude/skills/tank-rush-material/scripts/look.py /tmp/nguoi.png people:man,gacden --cols 0,2,6,10
```

5. Ghi sheet, nhúng bằng `embed_sprites.mjs` (skill `tank-rush-character-art`). Trong game vẽ bằng `HuntArt.goods(c, tên, x, y, ax, ay)`: `(ax, ay)` là điểm trong hình nằm đúng chỗ `(x, y)`.
6. Xem trong game chạy thật, cạnh nền đất và người. Hình đẹp một mình vẫn có thể lạc khi đặt vào cảnh.

Tự chấm trước khi giao: thu ảnh còn một phần tư vẫn nhận ra; đổi sang xám vẫn tách khỏi nền; che nửa trên vẫn biết là chất gì; đứng cạnh Song Kiếm hay Hiệp Sĩ không thấy như từ game khác tới.

## 5. Bẫy đã dính

- Vết nứt vẽ bằng `line` bị làm mượt thành tia chớp uốn lượn: vẽ từng đoạn thẳng một.
- Vệt sơn bong lặp đều trông như da bò: lấy nhiễu thật (`e.blot`), đừng dùng sin.
- Rêu xanh tươi trông như sơn: dải `MOSSR` ngả ô liu, phần lớn chỉ là vết ố.
- Hình đã thành điểm ảnh mà xoay trong canvas thì vỡ hạt và bóng xoay theo: cây đổ phải vẽ sẵn ở góc nằm. Đung đưa thì chỉ vài độ.
- Mỗi khung gom màu riêng thì hình nhấp nháy: `limit` cả hàng khung cùng lúc.
- `rnd(i, j, s)` cần hai số đầu là số nguyên.
- Đồ mượn từ sheet cũ (Bà Hai, thú nuôi) phải có nhánh riêng trong hàm vẽ người; thiếu thì người đó chỉ còn cái bóng.
