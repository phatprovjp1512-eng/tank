# Hầm Nhập Môn (mở đầu game)

Phần đầu tiên người chơi gặp. Đi 1 hoặc 2 người, nghỉ giữa chừng được, bỏ qua được. Mã việc: `nhapmon` (`Quests.OPENING`), không nằm trên bảng của Cô Mận.

| Phần | Nơi | Kịch bản | Bản đồ |
| --- | --- | --- | --- |
| 1 | Phòng trọ, giếng cửa, Kho Vũ Khí | `S.nhapmon1` trong `dist/school.js` | nhà `nhatro` (`phong`, `gieng`, `kho`) |
| 2 | Hầm Nhập Môn, cấp C, chín phòng | `S.nhapmon2` | nhà `nhapmon` |
| – | Lần đầu vào Hội | `S.don` | quán trọ |

Hình: `dist/school-art.js`. Bài thử: `node tests/nhap-mon.cjs`, `node tests/mo-dau-online.cjs <thư mục> nhapmon`, `node tests/inn.cjs <thư mục> --only=opening`.

**Yêu cầu gốc của chủ dự án.** "đoạn đầu nên mở đầu kiểu gì đó mà 2 anh em tự nhiên bị biến vào hầm ngục đồng thời hướng dẫn cách chơi đi, kiểu hầm ngục này thuần hướng dẫn chơi nên kéo dài tầm 10 phút … hầm ngục cấp C, trước khi đến đó thì 2 ae được quyền chọn vũ khí xong kiểu có 1 đống vũ khí thì nhân vật chính tự chọn khẩu súng rồi ra năng lực lăn … tham khảo các anime hay là game gì gì đó để tạo ra đoạn mở đầu hợp lý."

Bản trước (hai anh em ngủ gục trên xe khách, tỉnh dậy ở Bãi Nấm) đã bỏ.

## 1. Tham khảo gì, lấy gì

| Nguồn | Lấy điều gì |
| --- | --- |
| [10 lời khuyên về màn hướng dẫn của George Fan](https://gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan) | Rải bài học ra, làm thay vì đọc, trên màn hình chừng tám chữ, người đã làm được thì đừng dạy nữa |
| [Phòng tập của Enter the Gungeon](https://enterthegungeon.wiki.gg/wiki/Hall_of_Knowledge) và [ông thầy ở đó](https://enterthegungeon.wiki.gg/wiki/Ser_Manuel) | Mỗi phòng một bài, có một ông thầy, bài cuối là đấu với thầy |
| [Đoạn đầu của Kingdom Hearts](https://kotaku.com/kingdom-hearts-tutorial-dive-into-stained-glass-snow-white-2000746856) | Chọn vũ khí trước khi vào. Chỗ bị chê là chọn mà không biết món đó làm gì: ở đây cầm thử món nào thì thấy ngay món đó |
| [Cách các game Souls dạy](https://www.gamedeveloper.com/design/training-day-in-the-souls-series), [Undertale](https://gamedeveloper.com/design/the-hidden-level-design-of-undertale) | Bài học nằm trong chuyện: người dạy có lý do để dạy |
| Celeste (đoạn đầu) | Sắp trúng thì cả thế giới dừng lại, chỉ còn một nút để bấm. Cú lăn đầu tiên cứu mạng mình |
| [Truyện xuyên không](https://www.wikipedia.org/wiki/Isekai) | Phải thấy đời thường trước (tô mì, tiếng mưa) thì lúc bị đem đi mới thấy lạ |

Không lấy tên, hình, nhân vật nào của các tác phẩm trên.

## 2. Sự thật (vì sao mọi thứ xảy ra)

1. **Luật của thế giới này:** một tiếng gọi không ai trả lời thì chìm xuống, thành sương. Hội Thợ Săn là những người **trả lời khi có người gọi**. Hội cần người mới, mà người mới chỉ có một điều kiện: nghe gọi thì thưa.
2. **Hầm Nhập Môn** 入門: "bước qua cửa", cũng là "bài đầu tiên". Hầm cấp C, dành cho người mới, không ai chết ở đây: ngã thì đứng dậy làm lại.
3. **Thầy Môn** là cánh cửa đá của hầm. Mọi cánh cửa trong hầm đều là thầy (門 là cửa, "môn" cũng là môn học). Mỗi đêm thầy điểm danh ở nền một căn nhà khác nhau: "Có ai ở đó không?". Người ta sợ, không ai trả lời. Mười hai năm rồi lớp không có học trò nào.
4. Đêm đó tới phòng trọ của hai anh em. Bình thường quạt với ti vi kêu thì không nghe được. **Cúp điện, im hết** nên mới nghe.
5. Anh Hai theo lời dặn ở quê: đêm hôm ai gọi thì đừng trả lời. Út nghe hai chữ "điểm danh" thì **quen miệng thưa "Dạ có!"** như ở lớp. Vậy là ghi danh nhập học.
6. **Vũ khí nhớ tay của người cầm nó trước.** Có tên trong sổ (sổ điểm danh của thầy, hay sổ của Hội) thì cầm lên mới cảm được. Người cầm hai khẩu súng trước đây né đòn rất giỏi, nên chiêu của nó là Lăn Né.
7. **Vì sao chọn súng.** Nhà từng có quầy bắn bong bóng ở hội chợ, hai anh em bắn súng từ nhỏ. Hai khẩu nằm dưới đáy đống lại **giống hệt súng ở quầy của ba má**. Vì sao giống thì chưa ai nói. Bà Hai nhớ mười hai năm trước có người ngồi gọt báng súng ở bàn bếp của bà. Tới *Chuyến Xe Không Điểm Đến* (`mo`) người chơi mới biết ba má là thợ săn. **Phần này không được nói ra điều đó.**
8. **Muốn về nhà** thì phải ra tới Hội, vì cổng về nằm ở đó và mấy hôm mới mở một lần. Đường ra Hội đi ngang qua hầm, trong hầm có quái, nên phải học xong mới qua được. Thầy Môn chỉ là cửa vào, không mở ngược lại được.
9. Lịch trong phòng trọ: còn năm ngày nữa là giỗ ba má. Cổng về mở trễ nên hai anh em về trễ: nối với lúc mở đầu của `mo`.

## 3. Thầy Môn

Cánh cửa đá cao hơn đầu người, hai cánh, ở giữa là một khuôn mặt chạm nổi: mày rậm, râu là chùm rễ cây, vòng gõ cửa ngậm ở miệng, đeo kính bằng sắt. Vai và khung cửa bám rêu. Vui tính ngầm, nghiêm ngoài mặt. Nói "ta – trò", câu ngắn, câu nào cũng như trong lớp: điểm danh, thuộc bài, ra chơi, kiểm tra. Khen thì khen bằng điểm. **Không** giảng đạo lý, không la mắng làm nhục.

Mỗi phòng thầy nằm ở tường bắc: phòng xong thì thầy mở ra cho đi qua. Bài cuối thầy bước ra khỏi tường.

## 4. Phần 1, từng cảnh

**Phòng trọ, tối, trời mưa.** Người chơi đứng ở bếp. Bảng bài học đầu tiên: đi, rồi E.
1. "Mì chín rồi." Bưng tô mì ra bàn (E ở bếp, đi, E ở bàn). Xem được thêm: cửa sổ, lịch, tấm ảnh quầy bong bóng, cặp của Út, cửa ra vào.
2. Hai anh em ngồi xuống. Nói chuyện giỗ ba má.
3. Cúp điện. Quạt chậm dần rồi đứng. Im.
4. Dưới nền nhà có tiếng gọi. Người chơi chọn trả lời hay không. Chọn gì thì lần gọi thứ hai cũng có chữ "điểm danh", và Út thưa.
5. Gạch nền dưới cái bàn sáng lên thành hình cánh cửa, mở ra. Bàn, tô mì, hai anh em rơi xuống.

**Giếng cửa.** Rơi qua một cái giếng toàn cửa là cửa. Người chơi lái được lúc đang rơi: với tới người kia thì nắm tay (tự với tới sau vài giây).

**Kho Vũ Khí.**
1. Rớt xuống đống rơm. Đuốc cháy lên từng cây. Út ôm chầm lấy Anh Hai: "Anh có sao không?" – "Đây là đâu vậy?" (nhịp chủ dự án muốn giữ).
2. Cánh cửa mở mắt. Điểm danh lại từng người. Vì sao ở đây, làm sao về, vì sao phải học.
3. "Mỗi trò chọn một món." Quanh đống vũ khí: lao, khiên lớn, song kiếm, con rối, vòng đao, hộp drone. Cầm thử món nào thì thấy món đó phản ứng (mỗi món là vũ khí của một tướng chọn được về sau). Không bắt thử hết.
4. Hai khẩu súng dưới đáy. Kéo ra thì cả đống đổ xuống. **Thời gian dừng lại**, chỉ còn nút LĂN. Bấm thì lăn ra khỏi chỗ đó.
5. "NĂNG LỰC MỚI: LĂN NÉ". Thầy nói vì sao có.

## 5. Phần 2, từng bài

Luật chung: mỗi phòng một điều mới; trên tường có hình phấn vẽ đúng điều đó; thầy nói một câu; lần đầu có bảng phím, lần sau không; ai làm được rồi thì không nhắc lại. Kẹt thì giúp từng bậc: nhắc lại bảng phím, rồi người kia làm mẫu, rồi thầy cho qua.

| Phòng | Bài | Xong khi | Giúp khi kẹt |
| --- | --- | --- | --- |
| `bong` | Ngắm và bắn; nạp đạn | vỡ 5 trái đứng yên, rồi 5 trái bay | bóng bay lại gần hơn |
| `chuong` | Đạn nảy tường | chuông 1 có vệt phấn chỉ chỗ bắn, chuông 2 không có | người kia bắn mẫu; vệt phấn hiện lại |
| `ten` | Lăn xuyên đòn, 6 giây hồi chiêu, lăn xong súng đầy | qua ba màn tên gỗ | bảng phím hiện lại; tên ngừng một lúc |
| `quai` | Quái thật, cửa khoá, giáp và máu, nhặt tim | hạ hai đợt | hết máu thì đứng dậy tại phòng |
| `vach` | Vạch đỏ: ba kiểu đòn của Mộc Nhân, đánh lúc nó choáng | né đủ ba kiểu, hạ Mộc Nhân | vạch hiện lâu hơn |
| `thung` | Thùng nổ, chông | nổ thùng hạ cả bầy, rồi một đợt nữa | |
| `cuu` | Bạn gục thì đứng cạnh; mình gục thì chờ | đỡ một lần, được đỡ một lần | |
| | Nghỉ: cái bàn rớt xuống đây trước, mì còn nóng | ăn mì, đầy máu | |
| `thi` | Bài kiểm tra: gộp hết | ba đợt | |
| `san` | Thi cuối khoá: đấu với Thầy Môn | thầy chịu thua | thua thì thi lại từ nửa máu thầy |

**Đấu với Thầy Môn.** Nửa đầu thầy hô tên đòn trước khi ra (đóng sầm: vòng tròn; mở toang: hình quạt; điểm danh: một vòng phấn viên; dọn bàn: lao thẳng một vệt). Nửa sau thầy không nhắc nữa. Thanh Thế cạn thì hai cánh cửa bật mở, đó là lúc đánh. Thua xong thầy mở hẳn ra: phía sau là ánh sáng trắng, cổng cấp C, đi thẳng tới Hội.

**Điểm.** Thầy chấm theo số lần ngã: không ngã 10, ngã một hai lần 9, nhiều hơn 8. Cô Mận đọc điểm lúc ghi sổ.

## 6. Hai người chơi

Mỗi người giữ một vai, chủ phòng là vai chính trong lời thoại. Bài nào cũng tính chung, trừ hai chỗ mỗi người phải tự làm: cú lăn đầu tiên (ai bấm thì người đó lăn, chờ tối đa tám giây) và bài đỡ bạn (người này nằm, người kia đỡ, rồi đổi). Chơi một mình thì người kia do máy điều khiển: làm mẫu, chờ, không giành bắn trước.

## 7. Vào Hội (`S.don`)

Bước ra từ cổng trắng. Giữ các câu chủ dự án đưa ("Lại có người mới à?", "Lâu lắm rồi mới có người mới tới đấy"). Cô Mận đọc điểm Thầy Môn gửi qua. Lao Thủ nhớ hồi mình học. Bà Hai nhận ra báng súng. Mỗi vũ khí một chiêu riêng nên người khác nhau thì chiêu khác nhau. Cổng về nhà vài hôm nữa mới mở, trong lúc chờ thì làm việc cho Hội.
