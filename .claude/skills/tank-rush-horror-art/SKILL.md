---
name: tank-rush-horror-art
description: Cầu nối cho việc vẽ hình đáng sợ của Tank Rush - đầu người 3D có xương, một ngọn đèn, phần còn lại để cho bóng tối, rồi cắt thành pixel; và cách dựng một chuỗi khung lao vào mặt cho cú hù. Nói rõ bộ cọ toi.py, các bức trong toi_anh.py, các khung trong giat_anh.py, kinh dị khác ghê ở chỗ nào (da sạch, nửa mặt trong tối, miệng ngậm, một chỗ sai), số đo da vụn và ngả xanh, lỗi đã gặp, vùng bị điện thoại cắt, công cụ soi từng tấm. Dùng khi vẽ hay sửa một bức đáng sợ, một con ma, một căn phòng tối, một cú hù, hoặc khi người dùng chê hình không đáng sợ, ghê, gớm, dị, giả, giống AI.
license: MIT
---

# Vẽ cho sợ thật

## 1. Chủ dự án đã nói gì, theo thứ tự

| Câu nói | Bản lúc đó | Bài học |
| --- | --- | --- |
| "ảnh bạn vẽ không kinh dị lắm" | Nét viền đen, màu phẳng, chỉ đổi nền thành màu tối | Đêm không phải là ban ngày tô đậm. Phải đổi **cách dựng**: tối trước, đèn sau |
| "Vẽ như này hơi kinh dị quá… 2d… kể cả trẻ con" | Đầu người 3D, một ngọn đèn | Thử lối phẳng kiểu sách tranh |
| "Bức cô oanh và khoa nhìn cringe quá, nhìn AI rõ" | Hai mặt khóc y như nhau, đốm sáng lung linh | Tấm cảm động cũng phải là **một việc đang làm** (mục 7) |
| "Vẫn hơi xấu" | Lối phẳng | Phẳng thì hết sợ, và cũng không đẹp hơn |
| **"Thôi… vẽ ảnh 3D đáng sợ như cũ đi, làm sao thật đáng sợ, tham khảo các game lớn"** | | **Hướng đang dùng.** Câu này thay cho câu về trẻ con |
| "Cái phần mặt treo cổ nhìn dị quá, không kinh dị nhưng nhìn dị hợm" | Mặt 3D **lộn ngược**, sáng trắng cả mặt, cà vạt đỏ vắt ngang, miệng bị khung cắt | Mặt phải đọc ra **trong nửa giây** rồi mới sợ được. Mặt đứng đúng chiều, nửa mặt chìm trong tối, chỉ sai một chỗ (cổ gập quá mức), mắt là chỗ sáng nhất |
| **"Khuôn mặt nhìn ghê quá, kinh dị chứ không ghê"** | Mặt đúng chiều, nhưng da rắc sần, má hóp, miệng hé, ngả xanh, phóng sát hết khung | **Ghê làm người ta quay mặt đi. Kinh dị làm người ta không dám rời mắt.** Đọc mục 2 trước khi vẽ bất cứ mặt nào |

Vẫn giữ: không máu, không vết thương hở, không nội tạng, không ai bị hành hạ. Màu đỏ là chỉ khâu, cà vạt, vành mũ, lòng miệng.

## 2. Kinh dị, không ghê

Ghê (gớm) là thấy bệnh, thối, rách. Kinh dị (rợn) là thấy một người **lành lặn** mà biết chắc có gì đó không đúng. Hai thứ này ngược nhau: thêm chỗ gớm là bớt chỗ rợn, vì mắt đã có cái để chê thay vì để sợ.

| Ghê: bỏ hết | Rợn: làm thay |
| --- | --- |
| Da lốm đốm, sần, nếp nhăn, vệt chảy | Da **trơn như sứ**: `clean(s)` gom ánh sáng thành vài mảng lớn. Không `rough`, không `noise`, không gạch bóng (`hatch`) trên da |
| Ngả xanh lá, vàng, nâu quanh mắt | Bảng màu `SKIN`: lạnh, ngả lam, hết |
| Má hóp, mắt trũng, già đi | Người bình thường, tuổi bình thường, sáng sủa. Càng dễ mến càng lạnh gáy |
| Miệng há, răng nhọn, lợi đỏ, lưỡi | Miệng **ngậm**. Kẻ Nhại lao tới mà miệng vẫn khâu, tiếng thét vẫn phát ra: đó mới là chỗ sai |
| Cho thấy hết, sáng hết | **Nửa mặt không có ở đó.** Đèn sát ngang (`((.97, -.05, -.05), .98, .5)`), không đèn phụ. Trong mảng đen chỉ còn một con mắt |
| Biểu cảm gào, nhăn, đau | Bình thản. Đứng yên. **Nhìn mình** |
| Sáp vào tận lỗ chân lông | Lùi ra còn thấy tóc, cổ, cà vạt, sương sau lưng. Chỉ sáp lại đúng một nhịp, lúc hù |
| Thêm thứ thứ hai, thứ ba bị sai | Sai **một** chỗ thôi |

Thử nhanh: che hết chỗ xấu xí trong tranh lại, còn sợ không? Không còn thì nó chỉ xấu.

Đo bằng `soi-tranh.py` (mục 8), số in ra cho từng tấm:

| | `vụn` | `ngả xanh` |
| --- | --- | --- |
| Các mặt bị chê ghê | 0,98–1,27 | +6 tới +9 |
| Các mặt vẽ lại | 0,33–0,71 | −5 tới +2 |

`vụn` là số lần đổi màu trên mỗi điểm ảnh sáng: da càng loang lổ càng cao. Mặt người mà trên 0,85 là vẽ lại. Tóc, mưa, vải cũng làm số này tăng, nên chỉ so mặt với mặt.

## 3. Vì sao sợ

Mỗi tấm một ý, nói được bằng một câu:

| Ý | Trong game |
| --- | --- |
| **Gần giống người mà sai một chỗ** | Kẻ Nhại: mặt người thật, hai hốc mắt trống, miệng khâu chỉ mà vẫn nói (`nhai2`) |
| **Quá gần** | Người Soát Vé cúi sát giường, trong mũ chỉ có hai con mắt (`namim3`) |
| **Sai cỡ** | Con mắt to bằng cả màn hình (`mat`) |
| **Sai một góc** | Đầu ngả sang vai quá mức cái cổ cho phép, mà mặt thì bình thản (`matkinh`, `_lolled`) |
| **Chỉ là cái bóng** | Một phần bảy giây, sau kính có bóng đen của một cái đầu nghiêng (`kinh1`). Rồi không có gì |
| **Lặp lại mãi** | Cột nào cũng có một người treo (`cotdien`) |
| **Có mặt từ đầu mà không ai để ý** | Vành mũ nằm sẵn ở mép dưới lỗ cửa, rồi mới nhổm lên (`hanhlang` → `mu1…mu4`) |
| **Đổi lúc không ai nhìn** | Ông treo ngoài kính đang trắng dã, nhìn lâu thì tròng mắt quay lại nhìn mình (`matkinh` → `matkinh2`) |

Mặt người có xương thì mắt người xem tự tin là người thật, và chỗ sai mới lạnh gáy. Con ma vẽ phẳng thì họ biết là hình vẽ.

## 4. Dựng một tấm

`assets/art-src/chuyen-di/toi.py` là bộ cọ, `toi_anh.py` là các bức đứng yên, `giat_anh.py` là các khung của cú hù. Chép bức gần nhất rồi sửa.

1. **Đầu**: `Dau(nu=1, nuom=1, matsaul=1, …)` pha các dáng (già, gầy, trẻ con, má hóp, mắt sâu); `.move(f)` kéo riêng một chỗ (kéo hàm xuống).
2. **Một ngọn đèn**: `.shoot(size, turn=…, k=…, at=…, lamps=[…])`. Đèn sát ngang, xéo sau lưng, hoặc dưới lên; kiểu sáng trên mặt: `face-lighting`. Thêm đèn thứ hai thì phải yếu hơn một nửa. Trả về từng mảng: da, mắt, răng, lưỡi.
3. **Mắt**: `look_at(s, gaze, iris, pupil, …)`. Tròng trắng là chỗ **sáng nhất** tranh, ghi hai màu sáng nhất vào `p.keep` kẻo lúc giảm màu bị nuốt. Con ngươi nhỏ, nhìn thẳng vào máy. Không gọi `look_at` thì mắt trắng dã.
4. **Đổ lên giấy**: `pour(p, tone, on, ramp, cuts)`. `ramp` nhiều hơn `cuts` đúng một màu. 4–6 nấc, biên cứng, bóng gần như đen có pha chàm. Da người thì đổ `clean(s)`, không đổ `s['tone']`.
5. **Tóc**: `lock(...)`, che một phần mặt. Che một mắt sợ hơn cho thấy cả hai.
6. **Một màu gắt** mỗi tấm: đỏ hoặc vàng đèn. Ghi vào `p.keep` nếu nó nhỏ, không thì lúc giảm màu nó thành nâu.
7. Không viền. Chỗ khuất gặp nền tối thì mất nét luôn.

### Lỗi đã gặp

| Thấy | Do | Sửa |
| --- | --- | --- |
| Há miệng là hỏng: răng nhọn thì ghê, cái lỗ tròn thì thành búp bê, chỉ đỏ quanh lỗ thì thành lông mi | Miệng há là chỗ khó vẽ nhất trên mặt | Ngậm lại. Để mắt làm việc |
| Hốc mắt có viền tròn, nhìn như đeo kính lặn | Tô một vòng đen đè lên da | Nhân ánh sáng nhỏ dần về giữa hốc rồi mới cắt nấc (`nhai` trong `giat_anh.py`) |
| Vệt mưa chạy qua mặt thành nước mắt | Vẽ mưa trên kính sau cùng | Chừa mặt ra (`away` trong `matkinh`) |
| Sợi tóc treo người thẳng tắp như song sắt | Mọi sợi cùng cỡ, cùng thẳng | Mỗi lọn một cỡ, hơi võng, toè ở đầu dưới (`HELD`) |
| Bàn tay thò xuống giống bàn chân | Nhìn từ mu, ngón khép | Xoè ngón, ngón dài (`long=1.6`), không độn thịt |
| Mắt đen thui, mất hồn | Đèn không tới tròng mắt | Đặt `tone` của mắt khoảng .6 rồi mới `look_at` |
| Người nhìn như ma-nơ-canh | Vẽ cả thân, đứng thẳng | Tới gần, chỉ lấy đầu và một bàn tay |
| Vầng xám quanh đèn | Cộng thêm quầng sáng | Bỏ quầng. Đèn chỉ hiện trên vật nó rọi tới |
| Mặt lộn ngược thành mặt khác: bóng mũi hoá miệng mếu, trán hoá cằm | Mắt người chỉ đọc nhanh được mặt đứng đúng chiều | Không lộn ngược mặt nhìn gần. Muốn sai thì nghiêng 30–50 độ, giữ cổ áo đứng yên (`_lolled`) |
| Miệng há to thành đang ngáp, đang hát | Mặt người thường mà há hết cỡ | Không há miệng nữa |
| Cả mặt sáng đều, hết sợ | Đèn chiếu thẳng | Đèn sát ngang, sáng nhất trên da dừng ở nấc thứ ba từ trên xuống (`np.minimum(clean(s), .72)`), hai nấc trên để dành cho mắt |
| Người treo nhìn như búp bê | Đầu to bằng một phần ba người | Người thật cao gấp 7 lần rưỡi cái đầu; ở xa chỉ cần bóng đen, chân thõng khỏi mặt đường |
| Hình nói ngược truyện | Vẽ mắt cho Kẻ Nhại, thứ "không có mắt, nó chỉ nghe thôi" | Đọc lời thoại trước khi vẽ |

## 5. Chuỗi khung của một cú hù

Phóng to một tấm hình thì ai cũng biết là một tấm hình. Cú hù là **nhiều khung 3D khác nhau**: đầu xoay, đầu đổ, tóc bay, mỗi khung một góc và một cỡ.

- Trước cú lao: 2–3 khung **đứng yên**, mỗi lần tối rồi sáng lại thì nó gần hơn (`nhai0`, `nhai1`, `nhai2`). Khung giữ lâu nhất là khung nhìn rõ mặt.
- Một khung làm điềm: nghiêng đầu (`nhai3`).
- Cú lao: 3–4 khung (`nhai4…nhai7`), mỗi khung to hơn khoảng một lần rưỡi, khung nào cũng còn thấy **hốc mắt**.
- Khung cuối là rơi vào trong hốc mắt đen, rồi tối. `nhai7` vẽ đúng cỡ mà `nhai6` phóng tới (124 × 2,9 ≈ 370), nên nhìn thành một mạch.
- Con mắt ở lỗ cửa (`eye`) cũng theo mục 2: da sạch, lòng trắng lạnh, không gân máu. `matno`: con ngươi nở to.
- Ở kính xe thì ngược lại, chậm dần: mặt áp sát nhìn thẳng (`kinh2`, nửa giây), đầu từ từ đổ (`kinh3`), rồi mắt trắng dã (`matkinh`). Đổ chậm rợn hơn đổ nhanh.

Thời gian từng khung nằm ở `SCARES` trong `dist/saga.js` (nhịp: `tank-rush-horror`). Tên khung thêm vào `FRAMES` của `giat_anh.py`; `tests/flight.cjs` bắt khung nào vẽ mà không dùng, dùng mà không có.

Tranh đổi khi nhìn lâu: vẽ bằng đúng hàm đó với một tham số khác (`matkinh(gaze)`, `cotdien(eyes)`, `duoiban(down)`), thêm vào `TURNS` trong `dist/tale-ui.js`. Chỉ đổi **một** chỗ, và chỗ đó phải là thứ người ta sẽ nhìn lại.

## 6. Hiện trong game ra sao

| Kiểu | Bị cắt |
| --- | --- |
| Choán màn hình (`TaleUI.peep`) | Điện thoại nằm ngang mất phần trên và dưới. Hàng nào phải thấy thì ghi vào `EYE` (`dist/tale-ui.js`), hình tự trượt để giữ hàng đó |
| Qua lỗ cửa (`'lo'`) | Chỉ còn hình tròn giữa tranh, bán kính khoảng 64 |
| Cầm lên xem (`t.look`) | Thấy trọn 264 × 168 |

Tranh phải khớp lời nhân vật nói lúc đang xem ("Mắt ông ấy vẫn còn mở" thì phải thấy mắt, và mắt là chỗ sẽ đổi), và khớp hình nhỏ trong trận (`suong_quy.py`): sửa bên này thì nhìn lại bên kia.

## 7. Tấm cảm động

Người xem gọi một tấm là "AI" khi nó vẽ **cảm xúc chung chung**. Vẽ một việc chỉ người này mới làm: cô Oanh đứng bên cửa sổ rạng sáng, quanh miệng còn lỗ kim, đầu chỉ đỏ cuối cùng rớt xuống, một bàn tay đưa về phía mình (`codieu`). Không nước mắt hai hàng, không tay ôm má, không đốm sáng lấp lánh, không nền cam rực, không mặt đối xứng chính giữa.

## 8. Soi trước khi đưa vào

```bash
python3 -B .claude/skills/tank-rush-horror-art/scripts/soi-tranh.py /tmp/soi.png matkinh nhai2 mat
```

Mỗi tấm một hàng: như vẽ, bỏ màu, bị điện thoại cắt, nhỏ bằng con tem.

1. Con tem còn đọc ra ý không?
2. Bỏ màu rồi, chỗ sáng nhất có đúng là chỗ phải nhìn trước không?
3. Có thứ nào nhìn thành thứ khác không (tay thành chân, bóng thành cái chuông)?
4. Che cái miệng đi, còn sợ không? Còn thì tấm đó đứng được một mình.
5. Đưa cho người khác xem một giây: họ nhăn mặt (ghê) hay họ im (sợ)?

Dựng bảng rồi nhúng:

```bash
python3 -B assets/art-src/chuyen-di/build.py anh giat && node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs
```

Tên hình đứng yên nằm trong `NAMES` của tệp thuộc truyện đó (`bay_anh`, `ks_anh`, `suong_anh`) để giữ chỗ trong bảng; `build.py` tìm trong `toi_anh.py` trước.

## 9. Đọc thêm

| Việc | Skill |
| --- | --- |
| Nhịp, tiếng, cú hù đặt ở đâu | `tank-rush-horror` |
| Nghĩ một bức đáng sợ: nhìn gì trước, che gì, đèn từ đâu | `horror-design` |
| Đèn trên mặt người, bốn kiểu sáng | `face-lighting` |
| Cả một phần truyện leo từng nấc sợ | `dread-playbook` |
| Cỡ hình, góc nhìn, đèn có nguồn | `shot-language` |
| Mảng sáng tối, chỗ nào mất nét | `tonal-painting` |
| Tay người, chữ viết tay, giấy tờ ban ngày | `tank-rush-painting` |

Mẫu đầu người: phần đầu của lưới gốc MakeHuman, CC0 (`assets/art-src/chuyen-di/mau/LICENSE-dau-nguoi`). Muốn thêm dáng mới thì chạy lại `mau/lay_dau.py`.
