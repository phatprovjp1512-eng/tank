---
name: tank-rush-npc
description: Cầu nối cho việc vẽ người nhỏ của Tank Rush - người trong Hội, khách đi máy bay, dân làng, người trong truyện - bằng bộ khuôn chữ assets/art-src/dang. Nói rõ vì sao bản trước xấu, ba góc nhìn, khuôn đầu, tám bước đi, luật vẽ cánh tay cho thẳng, chân, quần áo, tóc và mũ làm nên hình bóng, người ngồi, người ngủ trong ghế, người cao quá khổ như Người Soát Vé, lệnh dựng, công cụ soi và cách thêm một người. Dùng khi vẽ hay sửa một nhân vật phụ, khi ai đó bị chê xấu, giống nhau, đi trượt, lưng giống mặt, tay cong vẹo, hoặc khi thêm khách, dân làng, người kể chuyện.
license: MIT
---

# Người nhỏ của Tank Rush

Đọc trước khi vẽ bất cứ ai không phải tướng và không phải trùm. Tướng: `tank-rush-character-art`. Trùm: `tank-rush-sculpt`. Lý thuyết hướng nhìn và bước đi: `directional-sprites`. Tỉ lệ chibi: `tank-rush-chibi`. Chất liệu: `tank-rush-material`. Tay, khuỷu, khớp: mục 5b ở dưới, rồi `2d-character-rig-animation` (hướng gập, tầm với, tên các lỗi khớp), `paper-doll` (vai, khuỷu, cổ tay cho người 64 điểm; người khớp với ghế, bàn), `svg-character-design` (bảng tỉ lệ, tay dài tới đâu).

## 1. Vì sao bản trước bị chê xấu

Bản trước dựng người bằng hình học: đầu là một hình tròn, tóc là một mảng, mắt là hai chấm, chân là hai que. Phóng to thì đủ thứ, nhìn ở cỡ thật thì ai cũng như ai. Bốn nguyên nhân, xếp theo mức hại:

1. **Mặt do công thức đặt.** Ở cỡ 24 điểm ảnh, mắt lệch một điểm là thành người khác. Mặt phải **đặt tay từng điểm**, không tính ra.
2. **Tóc không có nhóm.** Tóc đẹp là 4–6 lọn, lọn nào cũng có điểm sáng và điểm tối của mình. Rải sọc đều là thành mì gói.
3. **Hình bóng giống nhau.** Năm vị khách nam chỉ khác màu áo; che màu đi thì là một người. Đây là lỗi khó thấy nhất khi nhìn hình phóng to.
4. **Không có mặt bên và mặt sau.** Người đi ngang mà mặt vẫn nhìn thẳng thì chân gì cũng là trượt băng.

## 2. Bộ khuôn: `assets/art-src/dang/`

| Tệp | Giữ |
| --- | --- |
| `dang.py` | Khuôn chữ thành điểm ảnh (`stamp`), dải năm sắc quanh một màu (`ramp`), ống tay ống chân (`limb`), lớp chồng lớp có đường tối ở chỗ chạm (`Sheet.lay`), viền ngoài |
| `dau.py` | Năm kiểu đầu × ba mặt: `bob` tóc ngang vai, `dai` tóc dài, `ngan` tóc ngắn, `bui` búi tóc già, `bun` búi có trâm. Mỗi mặt 24 cột × 18 hàng chữ |
| `nguoi.py` | `Person`: chân, thân, tay, đầu; bước đi tám khung (`gait`); ngồi, reo, sợ, quỳ một gối (`cui`) |
| `vai.py`, `suong.py`, `nha.py` | Sáu mươi người: các chuyến đi, chuyến xe và khách sạn, nhà ở quê. Mỗi người một hàm `(view, act, k)` |
| `xedap.py` | Hai anh em trên xe đạp: Nam đạp, Út ngồi sau; Út lớn một mình trên yên đã hạ. Chỗ ngồi, chỗ nắm, chỗ đặt chân ghi ở đầu tệp và ở `bike` trong `dist/childhood-art.js`: **dời thì dời cả hai**. Ai ngồi lên xe, lên thú thì vẽ riêng như vậy, đừng kéo dài tay chân của dáng đứng |
| `ghe.py` | Khách ngủ trong ghế máy bay, đắp chăn |
| `soatve.py` | Người Soát Vé: cao 100 điểm, bộ tư thế riêng |
| `build.py`, `xem.py` | Dựng bảng hình; xem thử không ghi gì |

Bảng chữ: `12345` tóc, `kdsS` da, `qwert` vải chính, `yuiop` vải hai, `zxcvb`, `67890`, `QWERT`; trong một hàng chữ, trái là tối nhất, phải là sáng nhất. `#` mắt, `@` đốm sáng, `%` tròng, `+` má, `-` miệng, `.` trống. Sửa một cái đầu là **sửa chữ**, như thêu.

Đang làm trên hình thì nhìn cả ba thứ cùng lúc: ở 1x, ở 4x và bóng đen.

## 3. Luật vẽ

- **Ô 56 × 62, chân ở hàng 57.** Người lớn cao 40–50 điểm, bằng tướng. Trẻ con 35. Đầu 18 hàng, bằng bốn phần mười người.
- **Mắt** ba điểm mỗi bên, thấp hơn nửa đầu, cách nhau 5–6 điểm, một đốm sáng ở **góc trên trái** của cả hai mắt. Không có mũi khi nhìn thẳng; mặt bên thì mũi phải phá viền.
- **Màu** đổi theo sáng tối: bóng ngả tím, sáng ngả vàng rơm (`ramp` tự làm). Đừng tự pha đen.
- **Áo** có một nếp chính lệch giữa, không đối xứng. Gấu áo tối hơn một sắc. Váy, áo dài đung đưa theo bước (`swing`).
- **Tay**: nắm tay 3 × 3 khuyết một góc, không vẽ ngón; cách dựng cánh tay ở mục 5b. Đưa tay lên thì vẽ **sau** đầu (`raise_arms`), nếu không bàn tay chìm vào tóc.
- **Lớp chồng**: tay xa, chân, thân, tay gần, đầu, râu, mặt nạ, mũ. Chỗ hai lớp chạm nhau tự tối đi một sắc; tắt bằng `seam=False` khi hai mảng là một chất liệu.
- **Đồ trên người kể việc của người đó.** Cô Mận cầm tờ giấy, phi công cũ còn một cánh khăn, Sáo đeo máy phát sau lưng. Không có món nào "cho đẹp".

## 4. Hình bóng: việc phải làm trước khi tô

Một nhóm người mặc giống nhau (khách nghỉ mát, dân làng, lính gác) càng phải khác bóng. Có ba núm vặn, dùng ít nhất hai cho mỗi người:

| Núm | Ở đâu | Ví dụ đang có |
| --- | --- | --- |
| Vóc | `than` thân, `chan` chân, `rong` nửa vai, `belly` bụng | khách ria mép: bụng to, chân ngắn; khách râu ngắn: cao gầy; cụ già: lùn nhất |
| Trên đầu | `more=`: `curls` tóc xoăn, `knot` búi, `tufts` tóc dựng, `bow` nơ; mũ thì viết hàm riêng (`fedora`, `turban`, `pilotcap`) | |
| Đồ lòi ra ngoài | gậy, đàn, đèn bão, vạt khăn, vali | trưởng làng cầm gậy, nhạc công đeo đàn |

`check_people.py --shapes` in ra bóng đen của cả đoàn. Hai bóng trùng trên 93 % là phải sửa, trừ khi truyện muốn vậy (Sáo và Sáo tóc dài là một người).

## 5. Tám khung một vòng bước

`gait(u)` trong `nguoi.py` cho biết ở chỗ nào của vòng bước thì bàn chân ở đâu, nhấc bao nhiêu; hai chân lệch nhau đúng nửa vòng, tay ngược chân, người nhún theo chân trụ. Mọi hướng dùng chung một bảng đó, nên đi ngang hay đi tới cũng cùng một nhịp. Bản sáu khung trước đây bị chủ dự án chê "đi bị méo": các khung liền nhau lệch nhau quá nhiều, tay nhảy chỗ.

**Cúi xuống làm việc dưới đất là quỳ một gối** (`cui`), vẽ hẳn trong bảng hình. Đừng xoay nghiêng cả hình người: trông như nằm.

Trong game, bước đi chạy theo **quãng đường**, không theo đồng hồ: người đi chậm thì chân chậm. Đổi tốc độ một người (`t.walk`, `folk.speed`) không phải vẽ lại gì. Người mờ dần thì dùng `t.gone(f, slow)`, đừng cho biến mất giữa khung hình.

## 5b. Cánh tay

Chủ dự án chê tay **ba lần**: "tay vẫn thật sự rất kì", "tay bị cong vẹo đi bị méo", "cánh tay của các nhân vật cứ cong vẹo vậy". Hai lần đầu chỉ sửa từng người, lần ba mới tìm ra gốc: hàm vẽ tay cho khuỷu **bóp vào sườn** rồi đẩy bàn tay ra ngoài, nên hai tay thành hình `)(`. Đo lại bảng hình cũ: 31 trong 60 người lệch. Sai ở một hàm chung thì sửa hàm chung, đừng vá từng người.

Cấu tạo (`Person.shoulder`, `elbow`, `arm` trong `nguoi.py`):

| Phần | Luật |
| --- | --- |
| Vai | Mép áo lòi ra hai điểm ngoài ngực (ba điểm với áo to, có đệm vai), thấp hơn cổ 2,6 hàng. Cùng một chỗ ở mọi động tác, kể cả đang giơ tay, đang sợ |
| Dài | Buông thõng thì tới ngang gấu áo. Mọi động tác dài bằng nhau; với xa hơn 1,12 lần thì bàn tay **dừng lại**, không kéo dài tay ra |
| Dày | Một bề dày từ vai tới cổ tay (`sleeve`), tròn ở khớp. Tay áo ngắn: ống áo rộng hơn cánh tay trong nó một điểm, tay trần dày 3 điểm, bằng bàn tay |
| Khuỷu, tay buông | **Nằm giữa** đường vai – bàn tay. Nhìn từ trước hay từ sau, mép ngoài là một đường thẳng đứng |
| Khuỷu, tay cầm đồ | Bắp tay thả xuống, chỉ cẳng tay đưa ra. Đồ kề mặt thì gập lại, khuỷu chúc xuống. Xa hơn thì khuỷu ra ngoài và xuống dưới. **Không bao giờ** vào phía ngực |
| Ngồi | Nhìn thẳng: mỗi bàn tay đặt trên một đùi, bắp tay thả thẳng. Khuỷu chĩa ra dưới mái tóc dài trông như hai cái cánh |
| Đi | Nhìn nghiêng: cả cánh tay đánh từ vai, khuỷu gập thêm khi ra trước. Nhìn thẳng: tay chỉ ngắn lại, dài ra một điểm, không đưa ngang |

Dấu hiệu nhìn là biết sai: khoảng hở hình thoi giữa tay và sườn khi đứng yên; bàn tay rộng hơn cổ tay; tay mọc từ giữa ngực; khuỷu chĩa lên trên vai khi ngồi; tay che mất mắt.

**Đồ cầm trên tay** do `dist/trek-art.js` vẽ lúc chơi, không nằm trong bảng hình: người cầm đồ lấy bảng `chuyen-nguoi-tay.png` (cùng người, thiếu cánh tay gần), `armOf` vẽ tay tới chỗ cầm (`grip` của món đồ). `elbowOf` ở đó **cùng một luật** với `elbow` trong `nguoi.py`: đổi một bên thì đổi bên kia. Cầm hai tay thì vẽ hai bàn tay (`palmAt`) ở hai đầu món đồ. Một tay đã cầm gậy, chìa khoá trong bảng hình: `p.arms(sides=(-1,))` vẽ tay kia, rồi `p.arm(1, chỗ cầm)`.

**Nghiêng người thì dời từng lát** (đầu 2 điểm, ngực 1 điểm), đừng `rotate` hình điểm ảnh: viền gãy, mặt nhoè.

Nam và Út lúc lớn có bộ xương riêng: `assets/art-src/chuyen-di/xuong.py` (vai, khuỷu, cổ tay, hông, gối, cổ chân; tám hướng; mỗi tư thế một hàng). Đồ cầm trên tay không được kèm một thanh tay thẳng đè lên tay có sẵn.

`check_people.py` đo cả bảng hình lẫn khớp trong mã, ở cả 41 hình của mỗi người. Sửa tay xong thì nhìn thêm trong khung thoại (chân dung cắt ở khuỷu, lỗi hiện rõ nhất) và nhìn một đứa nhỏ từ sau lưng.

## 6. Người ngồi, người ngủ, người quá khổ

- **Ngồi** (`ngoi`): đầu gối đưa về phía người xem thành hai mảng sáng, ống chân ngắn lại. Vẽ ghế trước, người sau. Người ngồi quay theo `f.a`: đông, tây là nhìn ngang; bắc là thấy lưng; nam là nhìn thẳng. **Ghế phải quay về cái bàn mà người đó ngồi**: xem mục ghế trong `tank-rush-explore`.
- **Ngủ trong ghế** (`ghe.py`): đầu rơi lệch 1–2 điểm mỗi người một hướng, chăn phủ từ ngực, ba nếp rơi từ đầu gối không đều nhau, mỗi người một màu chăn. Mười người ngủ mà đầu thẳng hàng là búp bê.
- **Quá khổ** (`soatve.py`): muốn cao và đáng sợ thì kéo dài **áo và tay**, giữ đầu nhỏ, để mặt là một khoảng tối có hai đốm. Gập lưng khi ở chỗ trần thấp. Đường gấu áo thấp nhất phải phẳng, nếu không trông như bay.

## 7. Thêm một người

1. Một câu: người này làm gì để sống, và vật gì trên người nói ra điều đó.
2. Chọn đầu có sẵn trong `dau.py`; chỉ khắc đầu mới khi tóc là dấu hiệu nhận ra người đó.
3. Viết hàm trong `vai.py`, chép từ người gần nhất, vặn ít nhất hai núm ở mục 4, thêm vào **cuối** `PEOPLE` (đổi thứ tự là đổi hàng của mọi người khác).
4. Xem thử, soi, dựng:

```bash
python3 -B assets/art-src/dang/xem.py /tmp/nguoi.png 4 khachb khachd
```

```bash
python3 -B assets/art-src/dang/build.py && node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs
```

```bash
python3 -B .claude/skills/tank-rush-npc/scripts/check_people.py --shapes /tmp/bong.png
```

5. Có mặt trong ghế máy bay thì thêm vào `GUESTS` (`ghe.py`) rồi chạy `python3 -B assets/art-src/chuyen-di/build.py`.
6. Chụp trong cảnh thật bằng `trip-shots.cjs` (skill `tank-rush-guild`). Hình đẹp trên nền trơn vẫn có thể chìm trên nền gỗ.

**Không** chạy `assets/art-src/quan-tro/build.py`: Cô Mận và người trong quán ở quầy là bản của Antigravity.

## 8. Công cụ soi nói gì

`check_people.py` đo từng người: điểm nửa trong suốt, chạm mép ô, chân lệch đất, cao quá thấp quá, hai bước liền nhau giống nhau, đầu trượt ngang khi đi, không nhún, quá nhiều màu, quá nhiều điểm lẻ loi, mép tay không thẳng, khuỷu bóp vào người, tay dài quá. Mất khoảng 20 giây cho 60 người; thêm tên thì chỉ soi người đó. Mốc màu và điểm lẻ lấy từ bộ hình tướng (53–60 màu, 18–188 điểm lẻ ở dáng đứng); người phụ phải **sạch hơn** tướng. Dòng cuối phải là `phải sửa 0`.

Công cụ không biết đẹp xấu. Sau khi nó im, vẫn phải tự nhìn và trả lời: che màu đi còn gọi được tên không, nhìn lưng có biết là ai không, đứng cạnh tướng có như cùng một game không.
