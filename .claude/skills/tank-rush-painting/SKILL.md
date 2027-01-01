---
name: tank-rush-painting
description: Cầu nối cho việc vẽ tranh của Tank Rush (vật chứng trong truyện, thư, ảnh, bìa, cảnh cắt) sao cho giống người vẽ chứ không giống máy vẽ. Nói rõ vì sao tranh trông "AI", bộ cọ nét mực net.py, chữ viết tay có dấu chu.py, bàn tay dựng từ mẫu 3D có khớp tay.py và khop.py, cách đặt tư thế tay cầm vé, cầm bút, cách bố cục, cách xem lại. Dùng khi vẽ hay sửa một bức tranh, một bàn tay, chữ viết tay, hoặc khi người dùng chê tranh giống AI, ngón tay kỳ, tranh cứng, tranh nhoè.
license: MIT
---

# Vẽ tranh cho Tank Rush

Chủ dự án chê: "ảnh bạn vẽ nhìn nó rất AI, ngón tay các thứ nhìn nó quá AI và xấu". Tệp này ghi vì sao, và cách vẽ bây giờ.

Phân việc: **tranh** (thứ người chơi dừng lại xem, đầy khung) ở đây. Tranh đêm, tranh rùng rợn: `tank-rush-horror-art`. Người, nhà, đồ đứng trong cảnh: `tank-rush-material`. Tướng và quái: `tank-rush-character-art`, `tank-rush-sculpt`, `tank-rush-chibi`.

## 1. Vì sao trông như máy vẽ

| Dấu hiệu | Sửa |
| --- | --- |
| Mọi khối đều chuyển màu mờ, chỗ nào cũng có viền sáng | Màu phẳng, **một** mảng bóng mép cứng, một nét viền |
| Nét dày đều nhau, thẳng tuyệt đối | Nét dày phía khuất sáng, mỏng phía sáng, hơi run (`rim`, `line`, `shaky`) |
| Chữ gõ bằng phông máy tính trên giấy viết tay | Viết từng nét (`chu.py`), mỗi người một nét chữ |
| Giấy tờ **không ai viết** (tờ nhiệm vụ hoá tím) mà cũng chữ tay: trông "phèn" | Chữ in thật: `chu.typeset(trang, x, y, chữ, cỡ, màu)` với phông Lora trong `assets/art-src/chuyen-di/font/` (OFL), tựa giãn chữ, một đường kẻ có nút, ít chữ |
| Vật đặt giữa khung, cân hai bên | Lệch, nghiêng, có thứ bị mép khung cắt |
| Mười vật giống nhau y hệt | Mỗi cái cao thấp, to nhỏ, nghiêng khác nhau |
| Ngón tay là ống tròn như xúc xích | Dựng từ mẫu có khớp (mục 3) |
| Chữ ký là chữ cái ghép bừa | Nét móc liền một hơi, có đuôi (`bay_anh.sign`) |
| Vật chỉ là vật, không ai từng cầm | Vết ố, mép rách, chai dầu gió, giấy vo: ai đã ở đây trước mình? |

## 2. Bộ cọ (`assets/art-src/chuyen-di/`)

| Tệp | Việc |
| --- | --- |
| `net.py` | `Page(264, 168, nền, hạt)`: vẽ to gấp 5 rồi thu lại. `thing()` là một vật (màu, bóng, viền, bóng đổ), `rim`, `line`, `hatch` (gạch bóng), `specks` (đốm), `wax` (sáp màu của trẻ con), `lay` (một mảng). `loop` uốn đường qua các điểm, điểm có số thứ ba là 1 thì là góc |
| `chu.py` | `write(trang, x, y, chữ, cỡ, màu, kiểu, nét)` đủ dấu tiếng Việt. Kiểu có sẵn: `PRINT` (in), `NOTE` (viết vội), `FIRM` (chắc tay), `KID` (trẻ con); `Hand(...)` tự pha kiểu khác. `fit(chữ, cỡ, bề ngang, kiểu, nét)` trả về cỡ chữ lớn nhất còn nằm trong tờ giấy: chữ nào nằm trên giấy, vé, bảng cũng phải qua nó, nếu không thì tràn ra ngoài mép. Thiếu F, W hoa |
| `khop.py` | Mẫu tay: đọc `mau/ban-tay-phai.glb`, gập khớp, xoay, nhìn |
| `tay.py` | Đi nét và tô bàn tay. `hand()`, `grip()` (cầm vật phẳng), `writing()` (cầm bút), `pencil()` |
| `tay_anh.py` | Tay cho các bức do chính game vẽ (`PICS`, `Pictures` trong `dist/school-art.js`, `childhood-art.js`, `gates-art.js`): cắt sẵn ra `truyen-tay.png`, game đặt vào bằng `hand3(c, 'tên', x, y, lật)`. Thêm một bàn tay: một dòng ở đây, rồi `build.py tay`. Đừng vẽ ngón tay bằng hình chữ nhật |
| `chu_anh.py` | Lớp chữ của vật chứng, nét gấp ba lần tranh (`truyen-chu.png`). `build.py anh` tự tách; không phải làm gì thêm |
| `toi.py`, `toi_anh.py`, `giat_anh.py` | Bộ cọ ban đêm: đầu người 3D trước một ngọn đèn, không viền; tám bức đứng yên và các khung của cú hù. Đọc `tank-rush-horror-art` |
| `bay_anh.py` | 25 vật chứng của Chuyến Bay 07. Chép từ đây khi bắt đầu một bức mới |
| `noi_anh.py` | Sáu vật chứng của các việc khác (nhãn hũ mứt, biên lai, bản đồ, cán đuốc, trang sổ nợ, ba mảnh giấy tím) và `seal()`: con dấu đỏ Phủ Bá Hộ. Vật nào do phủ làm thì đóng dấu này |

Tranh cỡ 264 × 168, mỗi bức 44 màu. Trong game hiện bằng `t.look('ten', ...)` (xem `tank-rush-story`).

## 3. Bàn tay

Không nối ống. Đặt **tư thế** cho mẫu rồi để mẫu trả lời: viền chạy đâu, ngón nào che ngón nào, bóng dừng ở đâu.

```python
tay.grip(p, 176, 92, ve_tam_ve, 104)                       # tay phải cầm góc dưới, ngón cái đè ở (176, 92)
tay.grip(p, 62, 92, mask, 86, 8, True, tay.WHITE, ao)      # tay trái (flip), găng trắng, vật đã vẽ rồi (đưa mask)
tay.writing(p, x, y)                                       # cầm bút chì, đầu bút ở (x, y)
tay.hand(p, tay.FLAT, (10, 24, 34), 84, (30, 160))         # đặt lòng bàn tay lên cột
```

- `turn = (a, b, c)`: a ngả đầu ngón ra xa, b xoay như lật trang (0 thấy mu, 180 thấy lòng), c quay trong mặt tranh. `k`: từ cổ tay tới đầu ngón giữa, tính bằng điểm ảnh.
- `PEN` và `PINCH` do máy dò góc khớp cho đầu ngón **chạm** nhau. Tư thế mới cũng làm vậy: đặt đích cho từng đầu ngón, thử ngẫu nhiên trong giới hạn khớp, giữ cái gần đích nhất. Đừng đoán bằng mắt.
- Giới hạn khớp: khớp gốc 0–85°, khớp giữa 0–100°, khớp cuối 0–50° và thường bằng nửa khớp giữa. Ngón út gập nhiều hơn ngón trỏ khi buông lỏng.
- Trẻ con: `thick=.034, long=.84`. Găng: `tay.WHITE, thick=.028`; thấy mu tay thì thêm `gloved=True` (ba đường chỉ).
- Xem đủ góc trước khi chọn: `xem-tay.py`.

Kiểm tra một bàn tay (theo `illustration-styles/references/craft.md` và `drawing-observed/references/hands-and-feet.md`):

1. Tay trái hay phải? Thấy lòng bàn tay phải, ngón chỉ lên: ngón cái ở bên **phải** tranh. Thấy mu thì ngược lại.
2. Đếm ngón, kể cả ngón bị che: ngón vắng phải có lý do.
3. Ngón cái **đè lên** vật, các ngón kia ở **sau** vật; vật đổ bóng lên tay, tay đổ bóng lên vật.
4. Vật thò ra ngoài bàn tay ở cả hai phía.
5. Cổ tay chui vào tay áo, tay áo chạy ra khỏi khung. Không có bàn tay lơ lửng.
6. Không chắc vẽ được? Cắt bớt bằng khung, đeo găng, hoặc bỏ hẳn bàn tay.

## 4. Bố cục

Trước khi vẽ, viết ba câu cho mỗi bức: **mắt rơi vào đâu trước**, **cái gì bị mép khung cắt**, **manh mối nằm ở đâu** (ai nhìn kỹ phải thấy trước khi đọc chữ). Ví dụ `tranh`: bốn người trên thuyền, mười sáu người trên bờ. Ai đếm thì biết.

- Hai bức liền nhau không cùng góc nhìn, không cùng màu nền.
- Vùng đậm nhất đặt cạnh vùng sáng nhất ở đúng chỗ cần nhìn; chỗ khác giảm tương phản.
- Chữ trong tranh phải đọc được ở cỡ hiện trên điện thoại (cao ít nhất 8 điểm ảnh tranh). Chữ dài để cho lời thoại.
- Kinh dị không cần máu: một con mắt quá sát, một ngọn đèn không ai cầm, một nét chữ của chính mình. Cách dựng riêng: `tank-rush-horror-art`.

## 5. Vẽ, xem, sửa

```bash
python3 -B .claude/skills/tank-rush-painting/scripts/xem-tranh.py /tmp/tranh.jpg 4 2 ve phieu tranh
```

```bash
python3 -B .claude/skills/tank-rush-painting/scripts/xem-tay.py /tmp/tay.png PEN 0,75,-40 15,90,-45 0,30,-50
```

Xem ở 4 lần, hỏi: người chưa biết truyện nhìn vào thấy gì? Sửa thứ tệ nhất trước, xem lại, ít nhất hai vòng. Xong thì dựng bảng và nhúng:

```bash
python3 -B assets/art-src/chuyen-di/build.py anh && node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs
```

Rồi chụp trong game bằng `trip-shots.cjs` (skill `tank-rush-guild`), cả điện thoại.

## 6. Đọc thêm

| Việc | Skill |
| --- | --- |
| Tay, chân, dáng người, nét, bóng, màu, sửa một bức hỏng | `drawing-observed` |
| Người đứng cho có sức nặng, mặt nghiêng, vải, tóc, nhiều góc nhìn | `figure-drawing` |
| Chọn và giữ một kiểu cho cả bộ; bảng tay trái tay phải | `illustration-styles` |
| Bố cục, mảng sáng tối | `drawing-craft`, `directing-game-visuals` |
| Màu | `color-expert` |
| Đồ thật trông thế nào | `object-dossiers`, `material-studies` |

## 7. Bẫy đã dính

- Bản đầu vẽ tay bằng các ống nối nhau: sửa bốn lần vẫn kỳ. Lỗi ở cách làm, không ở nét.
- Tay cầm vật bằng hai tay: vẽ tay thứ nhất với hàm vẽ vật, tay thứ hai đưa **mask** của vật; nếu không, các ngón nằm trước tờ giấy.
- Lưới mẫu bị teo khi chia mịn, `thick=.012` bù lại.
- Gộp cả bảng về 256 màu làm giấy tím thành xám: bảng `truyen-anh.png` giữ màu thật.
- Chữ viết ở cỡ 264 × 168 thì hai dấu trên một chữ cái dính vào nhau, đọc không ra. Vì vậy chữ có lớp riêng, và mỗi bức có chữ phải xem ở đúng cỡ trong game, không xem bản 264.
- Bức do game vẽ mà cần tay: bản đầu xếp ô vuông thành ngón, trông như găng đồ chơi. Lấy tay cắt sẵn, rồi vẽ vật đè lên phần ngón nằm sau vật.
- Hai bức cùng tên ở hai tệp (`bando`) thì bức nạp sau đè bức trước, không báo lỗi. Đặt tên mới thì `grep` trước.
- `slid()` ở mép trang phải nối tiếp hình, không thì có vệt bóng giả dọc mép.
