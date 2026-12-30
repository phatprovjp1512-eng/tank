---
name: tank-rush-light
description: Cầu nối cho ánh sáng của Tank Rush, gồm đèn rọi lên nền đá, người sáng về phía đèn, bóng đổ, soi hình dưới vũng nước, nấm phát sáng, nắng rọi qua lỗ trần, phòng ấm lên khi thắp đèn ở đoạn mở đầu. Nói rõ dist/lamp-art.js và phần đèn trong dist/scenery.js làm việc thế nào, cách thêm một ngọn đèn hay một chất liệu nền, luật để vệt báo đỏ vẫn rõ, cách đo tốc độ máy yếu, và công cụ chụp trước sau. Dùng khi sửa hay thêm đèn, bóng, nước, giờ trong ngày, khi cảnh phẳng, tối thui, cháy sáng, hoặc khi người dùng nói nhân vật như dán lên nền.
license: MIT
---

# Tank Rush: ánh sáng

Cách nghĩ học từ `wet-pixels` (đèn nâng điểm ảnh lên theo nấc, bóng dính vào chân, nền ướt thì soi). Mã viết riêng cho Canvas 2D của game, không chép.

| Cần | Đọc |
| --- | --- |
| Thứ tự làm và cách kiểm một cảnh có đèn, mưa, gió | `wet-pixels` |
| Dải màu, độ nhám, đá, gỗ | `pixelcore`, `pixel-craft`, `material-studies` |
| Đèn trên mặt người (tranh lớn, cảnh sợ) | `face-lighting`, `tank-rush-horror-art` |
| Hiệu ứng nổ, lửa, khói | `tank-rush-visual-depth` |
| Vật phải xoay được (xe, thuyền) | `sprite-stacking`, mục 6 |

## 1. Đèn có ở đâu

| Nơi | Đèn lấy từ | Có gì |
| --- | --- | --- |
| Hầm Ngục, cả ba tầng | `placeLamps()` trong `scenery.js` tự đặt theo bản đồ: đuốc, chảo lửa, đuốc vách, nấm, giếng nắng | Đủ hết: nền, người, thùng, bóng, soi nước, cột nắng có bụi |
| Quán trọ, chuyến trong nhà, chuyến ban đêm | Ngọn nào khoét tối thì tự báo chỗ của nó qua `lampAdd` | Người sáng về phía đèn, bóng đổ |
| Chuyến ngoài trời, sân cỏ, sân cát | Mặt trời từ góc trên trái (`SUN`), cùng phía với ánh sáng đã vẽ trong nền | Viền nắng nhẹ, bóng ngắn |
| Hầm Nhập Môn, Trạm Đèn (mở đầu) | `LOOKS.nhapmon.fires`, `LOOKS.tram.fires` trong `school-art.js` | Đá ấm lên khi thắp đèn, tính một lần mỗi lần thắp |

## 2. Hai nửa của ánh sáng

**Nền** (`scenery.js`): đèn đứng yên nên tính **một lần** khi vẽ ô nền 128 px, ở luồng riêng. `lampLight()` gom ánh sáng cho mỗi ô 2 × 2 điểm ảnh, chia nấc bằng hạt Bayer, rồi mỗi điểm ảnh sáng hay tối thêm theo độ dốc của viên đá. Vũng nước (`puddles`), vệt lửa trên nước (`mir`) cũng ở đó. Màu của từng chất liệu nằm ở `GLOW`: `amb` là phần không có đèn, `torch` màu lửa, `wet` bao nhiêu vũng, `sky` màu nắng.

**Người và vật** (`lamp-art.js`): `lampDress` bọc `ctx.drawImage` trong lúc vẽ người. Mỗi khung hình của sprite được nặn khối một lần (`shapeOf`), rồi có bản sáng theo 8 hướng × 3 nấc × 4 màu (`litOf`), giữ lại tối đa 1600 bản. Bóng là chính hình đó đổ nghiêng ra xa đèn. Soi nước cắt theo đúng vũng, dồn chung vào một tấm 512 × 512.

**Phòng vẽ sẵn thành một tấm** (`lampBake`): dùng cho Hầm Nhập Môn. Gọi một lần sau khi vẽ phòng, khoảng 35 ms.

## 3. Thêm hoặc sửa

- **Một ngọn đèn trong Hầm Ngục**: thêm trong `placeLamps()` một mục `{x, y, foot, r, p, c, k, room}`. `y` là chỗ ngọn lửa, `foot` là mặt đất bên dưới; thiếu `foot` thì bóng đổ sai. `room` để đèn không xuyên tường.
- **Một ngọn đèn ở nơi khác**: chỗ khoét tối gọi `this.lampAdd(x, y, r, a, hue)` (0 lửa, 1 xanh nấm, 2 tím, 3 nắng). Đừng thêm cho người chỉ đứng trong truyện: họ được khoét sáng để thấy mặt, không cầm đèn.
- **Một kiểu phòng mới của mở đầu**: thêm hàm `fires(r, f)` vào `LOOKS`, và cho cờ thắp đèn vào `key`, không thì phòng không được vẽ lại.
- **Hình không nên bị rọi** (khói, lửa, quầng sáng): tự được bỏ qua nếu mờ nhiều hơn đặc, nếu vẽ với alpha dưới 0,9 hoặc nằm trong sheet `hieuung`.
- **Hình vẽ bằng mã** muốn được rọi trong hầm: để `canvas.still = true` (hàm `once()` làm sẵn).

## 4. Luật

1. **Vệt báo đỏ luôn rõ hơn đèn.** Đèn chỉ nằm trong nền và trong hình người, không phủ lên vệt báo.
2. **Chia nấc, có hạt.** Không quầng mịn, không `blur`.
3. **Không cháy sáng.** Nhiều đèn chồng nhau phải đi qua `1 - exp(-tổng)`. Nhìn đá ngay dưới đuốc: còn đọc được mạch vữa thì đạt.
4. **Tối vẫn đọc được người.** Chụp thêm hàng xám.
5. **Một phòng một ý.** Lửa cho nơi có người, nấm cho hang, nắng cho giữa phòng rộng. Đừng để ba màu ngang nhau.
6. **Luật chơi không biết có đèn.** Va chạm, tầm nhìn của quái, vệt báo không đổi.
7. Mỗi điểm ảnh của nền phải là hàm của toạ độ thế giới và hạt giống: ô bên cạnh vẽ lúc khác vẫn phải khớp (`tests/scenery.cjs` bắt lỗi này).

## 5. Đo và xem

```bash
node build.mjs && node bundle.cjs releases/Tank-Rush.html
```

```bash
NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-visual-depth/scripts/lamp-shots.cjs <thư mục> 1:3 2:4 3 1:5:boss
```

`tầng:hạt giống:phòng` (`fight start elite shop chest boss trial`). `--build bản-cũ.html --name cu` chụp cùng căn phòng bằng bản khác để so. `--plan` là cả tầng nhìn từ trên.

```bash
node tests/lamps.cjs
```

Mốc ngày 30/12/2026, máy bị làm chậm 4 lần: có đèn khoảng 38–41 hình một giây, tắt hết đèn 42–47. Máy yếu tự bớt: hơn ba giây dưới 40 hình một giây thì `lampEase` bỏ từng phần (soi nước và bóng thứ hai, rồi tất cả), tầng sau thử lại một nấc.

**Đo cho đúng**: tốc độ máy chủ dao động tới 50 % giữa hai lần chạy, nên phải chạy xen kẽ bản cũ, bản mới, vài vòng, không chạy cùng việc khác.

Bẫy đã dính:

- Vẽ lại một canvas ngay sau khi vừa vẽ **từ** nó rất đắt (trình duyệt phải chép ra). Mỗi hình soi nước một canvas tốn gấp mười lần dồn chung một tấm rồi vẽ ở khung sau.
- Tướng của người chơi được vẽ từ một bản có viền vàng, không phải từ `<img>`: phải đánh dấu `cv.rim` thì mới được rọi, và viền phải giữ nguyên màu.
- `textures()` phải chạy trước `placeLamps()`: bản đồ đầu tiên là hang thì lỗi, bản đồ khác thì không thấy.
- Nặn khối và tô sáng tối đa 1,5 ms mỗi khung; chưa kịp thì dùng bản cũ, không chờ.

## 6. Vật xoay được (chưa làm)

Muốn xe trâu, thuyền hay thùng lăn quay đủ hướng mà không vẽ từng góc thì dùng `sprite-stacking`: vẽ bốn mặt bằng mã, cắt lát, xếp chồng. Nướng sẵn 16 hướng thành một sheet lúc tải để `lampDress` rọi như mọi hình khác; đừng xếp lát mỗi khung. Hỏi chủ dự án trước khi đổi hình một vật đã được duyệt.
