---
name: tank-rush-horror-art
description: Cầu nối cho việc vẽ hình rùng rợn của Tank Rush theo lối 2D phẳng, trẻ con cũng xem được - đêm có màu, một ngọn đèn, hình bóng to và trơn, tóc uốn, mắt tròn đồng tử bé xíu, mặt như quả trứng có hai ba dấu; sợ nhờ hình dáng, cỡ to nhỏ, thứ bị che, thứ dư ra, không nhờ da thịt, máu hay đầu lâu. Có bộ cọ bong.py, công thức cho từng loại hình, vùng bị điện thoại cắt, công cụ soi từng tấm. Dùng khi vẽ hay sửa một bức đáng sợ, một con ma, một căn phòng tối, hoặc khi người dùng chê hình không kinh dị, hay kinh dị quá.
license: MIT
---

# Vẽ rùng rợn cho mọi người xem

## 1. Ba lần bị chê, và chỗ đứng ở giữa

| Chủ dự án nói | Bản lúc đó | Bài học |
| --- | --- | --- |
| "ảnh bạn vẽ không kinh dị lắm" | Nét viền đen, màu phẳng như ban ngày, chỉ đổi nền thành màu tối | Đêm không phải là ban ngày tô đậm. Phải đổi **cách dựng**: tối trước, đèn sau |
| "Vẽ như này hơi kinh dị quá… tôi muốn tiếp cận với đại chúng kể cả trẻ con" | Mặt người nặn 3D, một ngọn đèn rọi dưới lên, da và hốc mắt như thật | Càng giống người thật càng quá tay. Bỏ hẳn, đừng làm lại |
| "Bức cô oanh và khoa nhìn cringe quá, nhìn AI rõ" (tấm sáng `codieu`) | Hai cái mặt cận cảnh, khóc y như nhau, hai tay ôm má, đốm sáng lung linh trên nền cam | Tấm cảm động cũng phải là **một việc đang làm**. Xem mục 3b |
| Hướng đang dùng: "lối vẽ 2d mà kinh dị" | Như truyện tranh ma kể trước giờ ngủ: phẳng, có màu, hình bóng to | Sợ bằng **ý**, không bằng thịt |

Câu để tự hỏi: *một đứa bảy tuổi có dám nhìn tấm này rồi đòi lật trang tiếp không?* Nhìn mà quay mặt đi là quá. Nhìn mà không thấy gì lạ là chưa tới.

## 2. Không bao giờ vẽ

Máu, vết thương, gân, thịt, răng nhọn trong miệng há, hốc mắt trũng, mũi thành lỗ tam giác, ngón tay trơ xương, xác, đầu lâu, dây thòng lọng, trẻ con bị đau. Mặt người như thật cũng không.

Bản đầu của `apmat` thành đầu lâu vì cộng dồn bốn thứ vô tình: hai hốc mắt tối, mũi tam giác, miệng đỏ há, ngón tay gầy. Sửa: hốc mắt chỉ là hai vệt lõm nhạt, mũi một nét ngắn, miệng mỏng khâu chỉ đỏ, má hồng, tóc mái, ngón tay có thịt.

Cùng luật đó cho trùm trong trận: Kẻ Nhại (`suong_quy.py`) trước đây có mặt xương, răng nhọn, móng tay đen. Giờ mặt như giấy, miệng khâu chỉ đỏ; lúc la thì chỉ bung thành một chữ O tối, bên trong không vẽ gì. Tranh và hình trong trận của cùng một người phải khớp nhau: sửa bên này thì nhìn lại bên kia.

## 3. Sợ từ đâu ra

Mỗi tấm chọn **một** ý, nói được bằng một câu. Có hai ý thì bỏ một.

| Ý | Trong game |
| --- | --- |
| **Thiếu một thứ** | Kẻ Nhại không có mắt mà nghiêng tai nghe (`apmat`) |
| **Dư một thứ** | Đèn sáng, không có ai, mà có một cái bóng (`hanhlang`) |
| **Sai cỡ** | Con mắt to bằng cả màn hình (`mat3`) |
| **Sai chiều** | Khuôn mặt lộn ngược ngoài cửa kính xe đang chạy (`matkinh`) |
| **Lặp lại mãi** | Cột nào cũng có một người cuộn tròn ngủ như dơi (`cotdien`) |
| **Đồ quen làm chuyện lạ** | Tóc bò xuống qua khe ván (`duoiban`) |
| **Dấu vết của người chưa vào** | Hai chiếc bóng giày ở khe cửa (`namim`) |
| **Cười đúng lúc không nên cười** | Ông cơ trưởng bưng khăn, hai mắt chỉ là hai chấm trắng (`lam`) |

Đặt cạnh một thứ **dễ thương**: đứa nhỏ mặt tròn cầm bánh quy, má hồng, cà vạt đỏ, hoa trắng. Có chỗ dễ thương thì chỗ tối mới tối, và trẻ con có chỗ để bám vào. Hết chuyện thì cho một tấm dịu lại (`codieu`): cùng người đó, giờ là một người mẹ.

## 3b. Tấm cảm động: vẽ việc họ làm, đừng vẽ nước mắt

Người xem gọi một tấm là "AI" khi nó vẽ **cảm xúc chung chung**: ai buồn cũng vẽ y vậy được. Vẽ thứ chỉ hai người này mới có.

1. Đọc câu đang nói rồi tìm một động tác nói đúng câu đó. "Con lớn như vậy rồi sao?" thành: cô giơ tay ngang chỗ đầu con hồi nhỏ, còn con giờ cao hơn cô, cúi xuống nhìn bàn tay.
2. Lùi máy ra, thấy trọn người và căn phòng của cảnh đó: rèm 11, cửa sổ, con sông, cái bến bên kia. Che chữ đi vẫn biết là chỗ nào trong truyện.
3. Người trong tranh phải khớp hình nhỏ trong game: Khoa tóc nâu cam, tai nghe xanh, áo xám, ba lô xanh lá. Bản cũ vẽ tóc đen áo xanh dương nên nhìn như một người khác.
4. Mặt nghiêng, nhỏ, hai ba nét. Bàn tay là một khối với ngón cái.
5. Không: nước mắt chảy hai hàng, tay ôm má, hai người khóc giống nhau, đốm sáng lấp lánh, nền cam rực, mặt đối xứng chính giữa.

## 4. Dựng một tấm, theo đúng thứ tự

`assets/art-src/chuyen-di/bong.py` là bộ cọ, `bong_anh.py` là các bức. Chép bức gần nhất rồi sửa.

1. **Tối có màu.** Nền lấy trong `NIGHT` (chàm, tím) hoặc `MIST` (xanh két). Không xám, không đen tuyền.
2. **Một ngọn đèn.** `reach(p, x, y, rx, ry)` là đèn tới đâu; `bands(...)` cắt nó thành 4–6 nấc phẳng. Biên giữa hai nấc vỡ thành từng điểm ảnh (`grit`): đó là độ mềm duy nhất.
3. **Hình bóng to.** `body(p, điểm, màu, màu tối, dx, dy, viền sáng)`. Không viền đen quanh hình; chỗ khuất gặp nền tối thì mất nét luôn. Chỉ có `edge` mảnh ở phía đèn.
4. **Tóc.** `curl(...)`: lọn thòng xuống, lắc một lần, cuộn ở đuôi. Tóc làm phần lớn việc doạ, và không có gì để trẻ con sợ thật.
5. **Mặt.** `paper_face(...)`: quả trứng trắng, hai nét mắt nhắm, một miệng. `stare(...)`: mắt tròn mở quá to, đồng tử bé xíu. Mặt nằm trên nền trắng thì phải có vòng tối quanh mắt.
6. **Một màu gắt.** Đỏ cho đúng một thứ mỗi tấm (cà vạt, đường chỉ, thảm). Vàng cam là đèn. Còn lại im.
7. **Chữ vẽ sau cùng**, sau mọi bóng đổ (`chu.write`), nếu không bóng sẽ đè lên chữ.

`p.colours = 60..110` khi có vật nhỏ và mờ: mặc định 44 màu thì vật nhỏ bị hút về màu nền. Màu chỉ nằm trên vài chục điểm ảnh (chữ thập đỏ trên mũ) thì ghi vào `p.keep`, nếu không nó biến thành cam.

Mỗi tấm của một cảnh đổi cỡ và góc nhìn: `shot-language`. Hai tấm liền nhau cùng cỡ, cùng màu thì tấm sau hết sợ.

## 5. Hiện trong game ra sao

| Kiểu | Tên | Bị cắt |
| --- | --- | --- |
| Choán màn hình (`TaleUI.peep` trong `dist/tale-ui.js`) | `mat2`, `mat3`, `apmat`, `namim` | Phóng 1,1 lần. Điện thoại nằm ngang mất phần trên và dưới: mắt, miệng, thứ quan trọng nằm trong **y 28–140** |
| Qua lỗ cửa | `hanhlang` | Chỉ còn hình tròn giữa tranh, bán kính khoảng 64 |
| Cầm lên xem (`t.look`) | `cotdien`, `matkinh`, `duoiban`, `lam`, `bunhin`, `codieu` | Thấy trọn 264 × 168 |

Cả truyện chỉ có **một** cú giật mình cho mỗi phần, một chớp, không nháy; máy đặt giảm chuyển động thì hiện yên. Nhịp dựng cú đó: `tank-rush-horror`.

Tranh phải khớp lời nhân vật nói lúc đang xem. Đọc câu đó trước khi vẽ (`dist/ward.js`, `dist/bus.js`, `dist/flight.js`…): "Tay ông ấy vẫn còn xách cái cặp" thì phải thấy cái cặp.

## 6. Soi trước khi đưa vào

```bash
python3 -B .claude/skills/tank-rush-horror-art/scripts/soi-tranh.py /tmp/soi.png apmat mat3
```

Mỗi tấm một hàng: như vẽ, bỏ màu, bị điện thoại cắt, nhỏ bằng con tem. Kèm số phần trăm tối, vừa, sáng.

1. Con tem còn đọc ra ý của tấm hình không?
2. Bỏ màu rồi, thứ cần thấy có còn tách khỏi nền không? Tối trên tối là chìm.
3. Đưa cho người chưa biết truyện: họ nói ra đúng câu ở mục 3 không? Bóng ở `hanhlang` lần đầu trông như cái bóng đèn, lần hai như cái chuông; có tay, có chân, có vành mũ mới ra người.
4. Có gì ở mục 2 lọt vào không, kể cả do vô tình?
5. Che hết chỗ dễ thương đi, tấm hình có thành quá nặng không? Có thì giữ chỗ đó lại.

Rồi dựng bảng và nhúng như `tank-rush-painting` mục 5. Tên hình nằm trong `NAMES` của tệp cũ (`bay_anh`, `ks_anh`, `suong_anh`) để giữ chỗ trong bảng; `build.py` tìm trong `bong_anh.py` trước. Hình mới thì thêm tên vào `NAMES` của `bong_anh.py` và của tệp thuộc truyện đó.

## 7. Đọc thêm

| Việc | Skill |
| --- | --- |
| Nghĩ một bức đáng sợ: nhìn gì trước, che gì, đèn từ đâu | `horror-design` |
| Cỡ hình, góc nhìn, đèn có nguồn | `shot-language` |
| Mảng sáng tối, chỗ nào mất nét | `tonal-painting` |
| Màu phẳng có hạt, không viền | `illustration-styles` (`references/grainy-gouache.md`, `references/flat-with-black.md`) |
| Nhịp của cảnh sợ, tiếng, phản ứng của nhân vật | `tank-rush-horror`, `genre-craft` |
| Tay người, chữ viết tay, giấy tờ ban ngày | `tank-rush-painting` |

Tham khảo ngoài: [sách tranh ma mà không quá sợ](https://www.scholastic.com/parents/books-and-reading/book-lists-and-recommendations/funny-scary/spooky-not-too-scary-picture-books.html), [mổ xẻ năm cuốn sách tranh rùng rợn cho trẻ](https://writersdigest.com/write-better-fiction/deconstructing-spooky-childrens-picture-books-spoiler-alert), [năm người vẽ sách thiếu nhi hơi ma quái](https://creativeboom.com/inspiration/spooky-and-kooky-five-childrens-illustrators-who-are-a-touch-mysterious). Chỉ học cách làm, không chép nhân vật hay hình của ai.
