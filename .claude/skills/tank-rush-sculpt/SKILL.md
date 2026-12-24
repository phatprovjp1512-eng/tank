---
name: tank-rush-sculpt
description: Cầu nối cho việc thiết kế và vẽ trùm, đầu lĩnh, quái lớn của Tank Rush theo kiểu chủ dự án đã chọn - khối to, nhìn gần chính diện, 3-4 bậc màu phẳng, nét đen dày, tay rời thân, màu tươi, không u ám. Nói rõ bộ nặn khối bằng mã (assets/art-src/nan), thứ tự làm, tư thế 12 khung, cách soi, bẫy đã dính, skill ngoài nào dùng cho việc gì. Dùng khi vẽ mới hay vẽ lại trùm và quái, khi người dùng chê nhân vật xấu, nhựa, rối, cứng, hoặc gửi ảnh mẫu boss.
---

# Nặn trùm và quái

Chủ dự án chê hình tôi vẽ "rất xấu", "nhìn như nhựa", rồi gửi bốn ảnh trùm làm mẫu và dặn: *vẽ đại khái như thế, đừng làm xấu và đừng theo hướng dark fantasy quá*. Tệp này giữ lại những gì rút ra được. Ảnh mẫu chỉ để học kiểu: không chép nhân vật, tên, hình của game khác, không ghi tên game khác trong game.

## 1. Kiểu hình phải đạt

Đo từ ảnh mẫu, theo thứ tự quan trọng:

1. **Một ý một con.** Nói được bằng một câu ngắn ("cá nóc mặc áo thuyền trưởng, càng giận càng phồng"). Món nào không phục vụ câu đó thì bỏ.
2. **Bóng đen vẫn nhận ra.** Một khối chính rất to (nửa chiều cao trở lên), hai ba món nhô ra ngoài: mũ, vũ khí, gai, vây.
3. **Nhìn gần chính diện** (xoay 7–9 độ sang phải), mặt to, mắt to. Mặt chiếm khoảng một phần ba bề ngang.
4. **Tay rời thân**: bàn tay và cổ tay áo lơ lửng hai bên, không vẽ cánh tay. Nhờ vậy vung rất xa mà không rối.
5. **3–4 bậc màu phẳng** mỗi chất, một phía sáng (trên trái). Không chuyển màu mượt, không vệt bóng, không đốm nhiễu. Mảng dưới 4 điểm ảnh thì xoá.
6. **Nét gần đen 1 px** quanh hình và giữa hai mảng khác nhau.
7. **Màu tươi**: một màu chủ, một màu đối, một màu nhấn (vàng). Đen chỉ ở nét và con ngươi. Tránh nâu xám, máu me, xương xẩu, sương tối.
8. **Đáng gờm mà dễ thương.** Mắt mũi miệng đơn giản. Môi, răng, mí tả kỹ như người thật thì thành ghê.

Cỡ: thân cao 75–100 px cho trùm và đầu lĩnh, ô 176 × 144, điểm chân (84, 130). Tướng cao 42 px.

## 2. Bộ nặn khối: `assets/art-src/nan/`

| Tệp | Làm gì |
| --- | --- |
| `sculpt.py` | Khung toạ độ (`T Rx Ry Rz S aim bend`), chất liệu (`Mat`), hình (`Fig`), phần (`part`), khối (`ball limb tube box ring plate lathe`), hình nhỏ vẽ tay (`stamp`), chiếu đèn, chuyển thành pixel, viền |
| `march.c` | Máy quay: bắn tia vào các khối, trả về phần nào, mặt quay hướng nào, có bị che không. Tự biên dịch bằng `gcc` lần đầu chạy |
| `canoc.py`, `namme.py` | Mỗi tệp một con: chất liệu, mắt, miệng, hàm dựng hình, `poses()` |
| `xem.py` | Xem nhanh, vẽ bốn khung cùng lúc |
| `build.py` | Xuất dải 12 khung, báo lỗi nếu khung nào chạm mép ô |

```bash
python3 -B assets/art-src/nan/canoc.py /tmp/xem.png move1,strike0
```

```bash
python3 -B assets/art-src/nan/build.py /tmp/dai
```

Cả bộ 12 khung mất khoảng 8 giây. Cần `gcc`, numpy, Pillow.

Vì sao nặn khối thay vì tô từng điểm: xoay, nghiêng, phồng, xẹp thì khối, bóng, nét tự đúng theo; 12 khung cùng một con chứ không phải 12 hình na ná. Mắt, miệng, phù hiệu thì **vẽ tay** bằng `stamp`: ở cỡ này không máy nào đặt điểm ảnh mặt đẹp hơn tay.

## 3. Thứ tự làm

1. **Một câu** cho con đó, đọc `creature-design` (`references/patterns.md`) và đoạn đánh của nó trong `dist/dungeon.js`, `dist/trek.js`: tư thế phải kể đúng đòn thật.
2. **Khối to trước**: thân, mũ, tay, chân. Chạy `move1`, bật bóng đen soi dáng. Chưa ra con gì thì sửa ở đây, đừng thêm chi tiết.
3. **Mặt** bằng `stamp`. Ít nhất bốn bộ mắt (thường, giận, nhắm hoặc nheo, choáng), bốn miệng.
4. **12 tư thế** (mục 4), xem cả dải.
5. **Đặt cạnh** một tướng, một trùm khác, bản cũ, cùng tỉ lệ trong trận. Con mới phải nổi hơn bản cũ rõ ràng, không cần giải thích.
6. **Đưa chủ dự án xem trước** (trang thư viện nhân vật), được gật mới ghi vào `assets/sprites/`.

Xem hình sau **mỗi** lần sửa. Hai con đầu mất khoảng tám vòng mỗi con.

## 4. 12 khung

`move0-5, wind0-2, strike0-1, stun`. Cả thân phải tham gia, tay chỉ đi theo:

| Đoạn | Thân | Mặt | Đồ |
| --- | --- | --- | --- |
| Đi | nhún, nghiêng qua lại, bẹp lúc chạm đất | thường | mũ, đuôi, đàn con trễ hơn thân một nhịp |
| Lấy đà | thu lại hoặc phồng ra **thấy ngay ở bóng đen**, ngả về sau | khác hẳn lúc đi | vũ khí lên cao, tay kia dang ra |
| Đánh | bung ngược lại lấy đà, đổ về trước, chân doãng | há miệng | vệt chém hoặc bụi đi cùng, vũ khí duỗi hết |
| Choáng | bẹp xuống, lệch | mắt chữ X, lè lưỡi | mũ lệch, vũ khí rơi chạm đất |

Phồng, xẹp, nghiêng phải đủ lớn để thấy ở cỡ thật: 10–20 % bề cao, 8–12 độ. Nhỏ hơn thì như đứng yên.

## 5. Skill ngoài dùng cho việc gì

| Việc | Skill |
| --- | --- |
| Ý tưởng, bóng, mức đe doạ, họ hàng của quái | `creature-design`, `enemy-design`, `character-design` |
| Tỉ lệ, khối, phong cách chibi, bộ đèn | `character-sculpting` |
| Công thức khối, trộn mềm, khoét | `sdf-modeling` |
| Thân nhiều khớp, vỏ giáp, bước chân | `procedural-creatures` |
| Bỏ phiếu theo số đông, một bảng màu, chống nháy giữa khung, pha đòn đánh | `sprite-finish`, `animation-principles` |
| Danh sách lỗi hay gặp khi vẽ bằng mã | `painting-in-code`, `pixel-craft` |
| Người phụ, nhà, đồ vật cho có chất liệu | `tank-rush-material` |
| Định dạng sheet, nhúng vào game, luật với Antigravity | `tank-rush-character-art` |

## 6. Đưa vào game (sau khi được gật)

- Ghi vào **tệp riêng** với mục riêng trong `manifest.json`, đừng chạy `assets/art-src/quai/build.py` hay `quan-tro/build.py`: hai script đó ghi đè hình của Antigravity.
- `sheetOf` trong `dist/dungeon-art.js` tìm sheet theo tên hàng; thêm sheet mới vào danh sách ở đó. Tỉ lệ vẽ ở `ALIKE`, `BOSS_SCALE`; `dist/trek-art.js` có tỉ lệ riêng trong chuyến đi. Bản cũ của Cá Nóc vẽ ở 1,23 lần; bản mới cần khoảng 1,15.
- Đổi màu mảnh vỡ ở `BITS` cho hợp màu mới. Sau đó `embed_sprites.mjs`, dựng lại, chạy đủ kiểm thử, chụp trong trận.

## 7. Bẫy đã dính

- Bản đầu bật đủ bóng đổ, viền sáng, bóng loáng, tua rua: đẹp khi phóng to, thành **nhiễu** ở cỡ thật. Kiểu này cần ít đèn hơn, không phải nhiều hơn (`cast=.45, crease=.35`).
- Môi đỏ, mi dài, mắt trắng cho Nấm Mẹ: ra mặt người, hơi ghê. Đổi sang mắt đen to có một đốm sáng, miệng một nét là thành dễ thương.
- Vật dẹt nhìn từ trước (lòng muôi, lưỡi kiếm) quay nhầm mặt thì mất hình: đổi dấu trục `side` trong `aim`.
- Mũ xẹp quá thì che mất mắt: nâng mũ bằng `capy` cùng lúc với hạ `cap`.
- Lông mũ, vây: phải khía sâu trên nửa bề rộng mới còn thấy sau khi thành pixel; khía nông biến thành đuôi tôm.
- Mắt bên phải lật từ mắt bên trái, nhưng đốm sáng phải ở **cùng phía** hai mắt (`mat_phai`).
- Vệt chém phải nối tới mũi kiếm; vệt rời ra thì thành trăng khuyết.
