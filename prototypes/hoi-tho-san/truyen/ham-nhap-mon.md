# Hầm Nhập Môn (mở đầu game)

Phần đầu tiên người chơi gặp. Chơi một mình, điều khiển Nam; Út do máy điều khiển. Nghỉ giữa chừng được, bỏ qua được. Mã việc: `nhapmon` (`Quests.OPENING`), không nằm trên bảng của Cô Mận.

- **Lời, lựa chọn, động tác: `kich-ban-mo-dau.md`**, chủ dự án tự viết.
- **66 bước, con số, cách Út tự chơi, đồng hồ, điểm lưu: `ban-do-mo-dau.md`**, cũng của chủ dự án.

Hai tệp đó là gốc. Tệp này chỉ ghi: mã nằm ở đâu, sự thật nằm dưới kịch bản, và chỗ nào game làm thêm hoặc làm khác.

| Phần | Nơi | Mã | Bản đồ |
| --- | --- | --- | --- |
| 1 | Sân đình, nhà ngoại, từ lúc Nam mười hai tới mười tám tuổi | `S.nhapmon1` trong `dist/childhood.js` | nhà `tuoitho` |
| 2 | Phòng trọ, giếng cửa, Kho Đồ Cũ | `S.nhapmon2` trong `dist/school.js` | nhà `nhatro` |
| 3 | Chín gian của hầm, Trạm Đèn, xe của Chú Tư | `S.nhapmon3` trong `dist/school.js` | nhà `nhapmon` |
| 4 | Dãy Chín Cửa, Quán Trọ Miệng Hầm, Bến Đò Chót, bậc Cửa II | `S.nhapmon4` trong `dist/gates.js` | nhà `quandem` |

Luật đánh riêng của phần này (máu, sát thương, Lướt, nạp đạn, thùng nổ chậm, Út tự chơi) nằm ở `dist/duo.js`, chỉ gắn vào trận này, không đổi Nam và Nữ ở các chế độ khác. Hình: `dist/childhood-art.js`, `dist/school-art.js`, `dist/gates-art.js`.

## 1. Sự thật

1. **Ba má là Phước và Hạnh.** Hai người từng rơi xuống đây, qua đủ chín cửa, được thả về nhà, rồi tình nguyện làm **người giữ đèn**: mỗi tuần một đêm, đeo thẻ đồng, xuống dẫn người mắc kẹt. Vì vậy "ra bến chút" là câu hai đứa nhỏ nghe mỗi tuần.
2. **Đêm 28, mười hai năm trước.** Hai người đang ăn ở Quán Trọ Miệng Hầm thì Bến Đò Chót (Cửa VI, cấp B) thiếu người dẫn. Họ đưa đủ bốn người qua bờ, trong đó có Cô Mận mười chín tuổi, rồi chết trong cửa. Đó là lần dẫn thứ mười hai.
3. **Một tiếng gõ.** Người giữ đèn mất thì cái búa con sau thẻ đồng gõ báo về nhà, mỗi nhà một tiếng. Nam nghe tiếng đó, nằm chờ tiếng thứ hai. Lúc đó ngoài cửa không còn ai: mở liền cũng không cứu được.
4. **Còn bỏ ngỏ, không được trả lời ở đâu hết:** vì sao hai người từng qua cấp S lại cùng chết ở một cửa cấp B. Sổ chỉ ghi kết quả.
5. **Ai kể được gì.** Bà Hai: bữa cơm bỏ dở. Cô Mận: tới lúc vô khoang đò. Chú Tư: cái búa và tấm thẻ. Không ai thấy hai người chết.

## 2. Luật

- Đáp lời cầu cứu dưới sàn thì sương kéo người đó và những ai đứng sát bên xuống Hầm Nhập Môn.
- Muốn về phải qua đủ **chín cửa theo thứ tự**, mỗi người một bộ dấu: I Hầm Nhập Môn (E), II Xưởng Bờ Kênh (D), III Chợ Lặng (C), IV Đê Vỡ (B), V Đồng Muối (A), VI Bến Đò Chót (B), VII Rạp Bóng (A), VIII Làng Tắt Đèn (S), IX Nhà Cuối Ngõ (S).
- Qua Cửa I nhận **24 giờ sống**. Đi tự do ở ngoài: một giây chơi bằng một phút. Nói chuyện bắt buộc, hồi tưởng, sổ, tạm dừng thì đồng hồ đứng; đọc bảng trước cửa thì không. Vào cửa kế khi còn giờ thì đồng hồ đứng, qua được cửa II tới VIII thì cộng 12 giờ.
- Cửa giải đố: vũ khí tự vô tủ ở ngưỡng. Lướt vẫn dùng được.

## 3. Game làm thêm, làm khác

- **Cửa II chưa có.** Bước qua ngưỡng thì lưu trạng thái (màu súng, lời viết sau vé, hai đồng hồ, 1/9 dấu), hiện câu kết, rồi vào sảnh Hội như một người đã xong mở đầu. Nhật ký trong sảnh ghi “Qua Xưởng Bờ Kênh. Còn tám cửa nữa” và “Cửa II chưa mở”.
- **Hết giờ** thì hiện tên và lý do, rồi về mốc còn đủ giờ. Không mất súng, không cộng giờ hai lần.
- **Giữ X** để qua cảnh đã xem (chỉ khi đã xong mở đầu một lần). Sổ vẫn ghi đủ đêm 28, hai người mất, bốn người sống, nguồn tiếng gõ và câu viết sau vé.
- **Kẹt thì giúp từng bậc** như tài liệu: nhắc một câu, hiện đường đạn cũ, rồi dây mục đứt hoặc máy bắn tên kẹt.
- **Lời kể** (chữ chạy trên hình, không tên) có dòng “Nhà lấy ngày ba má mất tích làm ngày giỗ.” vì nhìn hình không đủ hiểu.
- **Màn hình gọn hơn các chuyến khác:** không có xu, cờ hồi sinh, điểm và chữ “chuỗi hạ” (`data-opening` trong `dist/style.css`, `d.rules` trong `dist/dungeon.js`); chưa cầm súng thì chưa hiện thanh máu (`data-bare`). Lúc ở quán, hai khẩu súng cất đi rồi nằm trên bàn: góc dưới không có ô súng, không ô Lướt, không ngắm được. Ra tới dãy cửa, cầm lại súng thì các ô mới hiện.
- **Máy quay ở Gian Chín:** Thạch Môn lùi về cuối gian, còn hai anh em núp sau trụ, nên máy quay tự lùi ra tới khi thấy đủ cả hai bên, và Thạch Môn nằm dưới thanh tên của nó (cuối phần ghép thêm trong `dist/school-art.js`: `canhCua`). Châm xong đèn thì hai anh em đứng trước trụ, không khuất sau nó.

## 4. Kiểm tra

`node tests/nhap-mon.cjs` chạy cả phần này theo tám tình huống của tài liệu, bằng máy và bằng một người chơi giả lập chỉ dùng bàn phím với chuột. Chạy một phần: `NHAPMON=may|mot|nguoi|vung|nga|lai|gio|ut|boqua|toi|tomo|chu`. `tomo` là người tò mò, xem mọi thứ xem được trước khi làm việc kế. `chu` so từng câu của kịch bản với mã game.

## 5. Nối với chuyện khác

- *Chuyến Xe Không Điểm Đến* (`mo`) là một thử thách sau cổng, nhận ở bàn Cô Mận khi hai anh em đã ở trong Hội. Đã viết lại cho khớp với mục 1 (01/2027): Nam 24 tuổi, Út 17, đêm đó là đêm 28 giỗ ba má; bảy đêm trước khi mất ba má từng xuống đúng y viện đó tìm đứa nhỏ kêu. Tấm ảnh, túi vải dầu, hai vé xe và nét ngang chữ t của má lấy từ truyện này.
- *Khách Sạn Mây Lành* (bản nháp cổng Bí Mật) có đoạn ba má còn sống bảy năm trước: bỏ đoạn đó khi dựng.

## 6. Những bản trước, và vì sao bỏ

- Lớp học dưới đất, thầy giáo là cánh cửa biết nói: "nghe troll quá mức".
- Bản kéo người vì **bỏ lỡ** tiếng gọi: hai luật trái nhau.
- Bản hai người chơi, mỗi người một vai: kịch bản mới chỉ cho điều khiển Nam.
- Học **cách dựng** của truyện kinh dị nhiều phó bản, không lấy tình tiết ("học theo thôi đừng đưa vào y chang").
