---
name: tank-rush-horror-art
description: Cầu nối cho việc vẽ hình đáng sợ của Tank Rush - đầu người 3D có xương, một ngọn đèn, phần còn lại để cho bóng tối, rồi cắt thành pixel; và cách dựng một chuỗi khung lao vào mặt cho cú hù. Nói rõ bộ cọ toi.py, các bức trong toi_anh.py, các khung trong giat_anh.py, vì sao một tấm sợ hay không sợ, lỗi đã gặp (răng thành lưỡi, tay thành chân, mắt chìm mất), vùng bị điện thoại cắt, công cụ soi từng tấm. Dùng khi vẽ hay sửa một bức đáng sợ, một con ma, một căn phòng tối, một cú hù, hoặc khi người dùng chê hình không đáng sợ, giả, giống AI.
license: MIT
---

# Vẽ cho sợ thật

## 1. Chủ dự án đã nói gì, theo thứ tự

| Câu nói | Bản lúc đó | Bài học |
| --- | --- | --- |
| "ảnh bạn vẽ không kinh dị lắm" | Nét viền đen, màu phẳng, chỉ đổi nền thành màu tối | Đêm không phải là ban ngày tô đậm. Phải đổi **cách dựng**: tối trước, đèn sau |
| "Vẽ như này hơi kinh dị quá… 2d… kể cả trẻ con" | Đầu người 3D, một ngọn đèn | Thử lối phẳng kiểu sách tranh |
| "Bức cô oanh và khoa nhìn cringe quá, nhìn AI rõ" | Hai mặt khóc y như nhau, đốm sáng lung linh | Tấm cảm động cũng phải là **một việc đang làm** (mục 6) |
| "Vẫn hơi xấu" | Lối phẳng | Phẳng thì hết sợ, và cũng không đẹp hơn |
| **"Thôi… vẽ ảnh 3D đáng sợ như cũ đi, làm sao thật đáng sợ, tham khảo các game lớn"** | | **Hướng đang dùng.** Câu này thay cho câu về trẻ con |
| "Cái phần mặt treo cổ nhìn dị quá, không kinh dị nhưng nhìn dị hợm" | Mặt 3D **lộn ngược**, sáng trắng cả mặt, cà vạt đỏ vắt ngang, miệng bị khung cắt | Mặt phải đọc ra **trong nửa giây** rồi mới sợ được. Mặt đứng đúng chiều, nửa mặt chìm trong tối, chỉ sai một chỗ (cổ gập quá mức), mắt là chỗ sáng nhất |

Vẫn giữ: không máu, không vết thương hở, không nội tạng, không ai bị hành hạ. Màu đỏ là chỉ khâu, cà vạt, vành mũ, lòng miệng.

## 2. Vì sao sợ

Mỗi tấm một ý, nói được bằng một câu:

| Ý | Trong game |
| --- | --- |
| **Gần giống người mà sai một chỗ** | Kẻ Nhại: mặt người thật, hai hốc mắt trống, miệng khâu chỉ (`nhai2`) |
| **Quá gần** | Người Soát Vé cúi sát giường, trong mũ chỉ có hai con mắt (`namim3`) |
| **Sai cỡ** | Con mắt to bằng cả màn hình (`mat`) |
| **Sai một góc** | Đầu gục hẳn sang vai trên cái cổ quá dài, mà mặt thì bình thản (`matkinh`, `_lolled`) |
| **Lặp lại mãi** | Cột nào cũng có một người treo (`cotdien`) |
| **Có mặt từ đầu mà không ai để ý** | Vành mũ nằm sẵn ở mép dưới lỗ cửa, rồi mới nhổm lên (`hanhlang` → `mu1…mu4`) |
| **Đổi lúc không ai nhìn** | Ông treo ngoài kính đang trắng dã, nhìn lâu thì tròng mắt quay lại nhìn mình (`matkinh` → `matkinh2`) |

Mặt người có xương thì mắt người xem tự tin là người thật, và chỗ sai mới lạnh gáy. Con ma vẽ phẳng thì họ biết là hình vẽ.

## 3. Dựng một tấm

`assets/art-src/chuyen-di/toi.py` là bộ cọ, `toi_anh.py` là các bức đứng yên, `giat_anh.py` là các khung của cú hù. Chép bức gần nhất rồi sửa.

1. **Đầu**: `Dau(nu=1, nuom=1, matsaul=1, …)` pha các dáng (già, gầy, trẻ con, má hóp, mắt sâu); `.move(f)` kéo riêng một chỗ (kéo hàm xuống).
2. **Một ngọn đèn**: `.shoot(size, turn=…, k=…, at=…, lamps=[…])`. Đèn dưới lên hoặc xéo sau lưng. Thêm đèn thứ hai thì phải yếu hơn một nửa. Trả về từng mảng: da, mắt, răng, lưỡi.
3. **Mắt**: `look_at(s, gaze, iris, pupil, …)`. Đồng tử nhỏ xíu trong tròng to là đáng sợ nhất; mắt nhìn thẳng vào máy.
4. **Đổ lên giấy**: `pour(p, tone, on, ramp, cuts)`. `ramp` nhiều hơn `cuts` đúng một màu. 4–6 nấc, biên cứng, bóng gần như đen có pha chàm.
5. **Tóc**: `lock(...)`, che một phần mặt. Che một mắt sợ hơn cho thấy cả hai.
6. **Một màu gắt** mỗi tấm: đỏ hoặc vàng đèn. Ghi vào `p.keep` nếu nó nhỏ, không thì lúc giảm màu nó thành nâu.
7. Không viền. Chỗ khuất gặp nền tối thì mất nét luôn.

### Lỗi đã gặp

| Thấy | Do | Sửa |
| --- | --- | --- |
| Há miệng chỉ có một cái gai to ở giữa | Lưỡi bị kéo giãn; môi che mất răng | Tô đen răng lưỡi của mẫu, tự vẽ lòng miệng và hàng răng theo đường môi (`_mouth`) |
| Bàn tay thò xuống giống bàn chân | Nhìn từ mu, ngón khép | Xoè ngón, ngón dài (`long=1.6`), không độn thịt |
| Mắt đen thui, mất hồn | Đèn không tới tròng mắt | Đặt `tone` của mắt khoảng .6 rồi mới `look_at` |
| Người nhìn như ma-nơ-canh | Vẽ cả thân, đứng thẳng | Tới gần, chỉ lấy đầu và một bàn tay |
| Vầng xám quanh đèn | Cộng thêm quầng sáng | Bỏ quầng. Đèn chỉ hiện trên vật nó rọi tới |
| Mặt lộn ngược thành mặt khác: bóng mũi hoá miệng mếu, trán hoá cằm | Mắt người chỉ đọc nhanh được mặt đứng đúng chiều | Không lộn ngược mặt nhìn gần. Muốn sai thì nghiêng 30–50 độ, giữ cổ áo đứng yên (`_lolled`) |
| Miệng há to thành đang ngáp, đang hát | Mặt người thường mà há hết cỡ | `mouth_open` .15–.3, môi tối hơn da. Há hết cỡ chỉ dành cho con ma (`nhai`) |
| Cả mặt sáng đều, hết sợ | Đèn chiếu thẳng | Đèn sát ngang (`(.92, .2, .33)`), cổ và môi giảm còn 60 % để mắt sáng nhất |
| Người treo nhìn như búp bê | Đầu to bằng một phần ba người | Người thật cao gấp 7 lần rưỡi cái đầu; ở xa chỉ cần bóng đen, chân thõng khỏi mặt đường |
| Hình nói ngược truyện | Vẽ mắt cho Kẻ Nhại, thứ "không có mắt, nó chỉ nghe thôi" | Đọc lời thoại trước khi vẽ |

## 4. Chuỗi khung của một cú hù

Phóng to một tấm hình thì ai cũng biết là một tấm hình. Cú hù là **nhiều khung 3D khác nhau**: đầu xoay, hàm rớt, tóc bay, mỗi khung một góc và một cỡ.

- Trước cú lao: 2–3 khung **đứng yên**, mỗi lần tối rồi sáng lại thì nó gần hơn (`nhai0`, `nhai1`, `nhai2`). Khung giữ lâu nhất là khung nhìn rõ mặt.
- Một khung làm điềm: nghiêng đầu (`nhai3`).
- Cú lao: 3–4 khung (`nhai4…nhai7`), mỗi khung to hơn khoảng một lần rưỡi. Khung thứ hai phải còn thấy **hốc mắt**: có mắt mới ra mặt, chỉ có miệng thì ra cái hang.
- Khung cuối miệng nuốt cả màn hình, giữ nửa giây, rồi tối.

Thời gian từng khung nằm ở `SCARES` trong `dist/saga.js` (nhịp: `tank-rush-horror`). Tên khung thêm vào `FRAMES` của `giat_anh.py`; `tests/flight.cjs` bắt khung nào vẽ mà không dùng, dùng mà không có.

Tranh đổi khi nhìn lâu: vẽ bằng đúng hàm đó với một tham số khác (`matkinh(gaze)`, `cotdien(eyes)`, `duoiban(down)`), thêm vào `TURNS` trong `dist/tale-ui.js`. Chỉ đổi **một** chỗ, và chỗ đó phải là thứ người ta sẽ nhìn lại.

## 5. Hiện trong game ra sao

| Kiểu | Bị cắt |
| --- | --- |
| Choán màn hình (`TaleUI.peep`) | Điện thoại nằm ngang mất phần trên và dưới. Hàng nào phải thấy thì ghi vào `EYE` (`dist/tale-ui.js`), hình tự trượt để giữ hàng đó |
| Qua lỗ cửa (`'lo'`) | Chỉ còn hình tròn giữa tranh, bán kính khoảng 64 |
| Cầm lên xem (`t.look`) | Thấy trọn 264 × 168 |

Tranh phải khớp lời nhân vật nói lúc đang xem ("Mắt ông ấy vẫn còn mở" thì phải thấy mắt, và mắt là chỗ sẽ đổi), và khớp hình nhỏ trong trận (`suong_quy.py`): sửa bên này thì nhìn lại bên kia.

## 6. Tấm cảm động

Người xem gọi một tấm là "AI" khi nó vẽ **cảm xúc chung chung**. Vẽ một việc chỉ người này mới làm: cô Oanh đứng bên cửa sổ rạng sáng, quanh miệng còn lỗ kim, đầu chỉ đỏ cuối cùng rớt xuống, một bàn tay đưa về phía mình (`codieu`). Không nước mắt hai hàng, không tay ôm má, không đốm sáng lấp lánh, không nền cam rực, không mặt đối xứng chính giữa.

## 7. Soi trước khi đưa vào

```bash
python3 -B .claude/skills/tank-rush-horror-art/scripts/soi-tranh.py /tmp/soi.png matkinh nhai2 mat
```

Mỗi tấm một hàng: như vẽ, bỏ màu, bị điện thoại cắt, nhỏ bằng con tem.

1. Con tem còn đọc ra ý không?
2. Bỏ màu rồi, chỗ sáng nhất có đúng là chỗ phải nhìn trước không?
3. Có thứ nào nhìn thành thứ khác không (tay thành chân, bóng thành cái chuông)?
4. Che cái miệng đi, còn sợ không? Còn thì tấm đó đứng được một mình.

Dựng bảng rồi nhúng:

```bash
python3 -B assets/art-src/chuyen-di/build.py anh giat && node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs
```

Tên hình đứng yên nằm trong `NAMES` của tệp thuộc truyện đó (`bay_anh`, `ks_anh`, `suong_anh`) để giữ chỗ trong bảng; `build.py` tìm trong `toi_anh.py` trước.

## 8. Đọc thêm

| Việc | Skill |
| --- | --- |
| Nhịp, tiếng, cú hù đặt ở đâu | `tank-rush-horror` |
| Nghĩ một bức đáng sợ: nhìn gì trước, che gì, đèn từ đâu | `horror-design` |
| Cỡ hình, góc nhìn, đèn có nguồn | `shot-language` |
| Mảng sáng tối, chỗ nào mất nét | `tonal-painting` |
| Tay người, chữ viết tay, giấy tờ ban ngày | `tank-rush-painting` |

Mẫu đầu người: phần đầu của lưới gốc MakeHuman, CC0 (`assets/art-src/chuyen-di/mau/LICENSE-dau-nguoi`). Muốn thêm dáng mới thì chạy lại `mau/lay_dau.py`.
