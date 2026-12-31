# Hầm Nhập Môn (mở đầu game)

Phần đầu tiên người chơi gặp. Đi 1 hoặc 2 người, nghỉ giữa chừng được, bỏ qua được. Mã việc: `nhapmon` (`Quests.OPENING`), không nằm trên bảng của Cô Mận.

**Lời và động tác: `kich-ban-mo-dau.md`**, chủ dự án tự viết. Tệp này chỉ ghi sự thật nằm dưới kịch bản, bài học của từng gian, và những gì game làm thêm ở chỗ kịch bản để trống.

| Phần | Nơi | Mã | Bản đồ |
| --- | --- | --- | --- |
| 1 | Phòng trọ, giếng cửa, Kho Đồ Cũ | `S.nhapmon1` trong `dist/school.js` | nhà `nhatro` (`phong`, `gieng`, `kho`) |
| 2 | Chín gian của hầm, Trạm Đèn, xe của Chú Tư | `S.nhapmon2` | nhà `nhapmon` |
| – | Lần đầu vào Hội | `S.don` | quán trọ |

Hình: `dist/school-art.js`. Bài thử: `node tests/nhap-mon.cjs` (gồm cả phần soát từng câu của kịch bản), `node tests/mo-dau-online.cjs <thư mục> nhapmon`, `node tests/inn.cjs <thư mục> --only=opening`. Xem cảnh vào quán: `welcome-shots.cjs` của skill `tank-rush-camp`.

## 1. Truyện nói về chuyện gì

**Gõ lần đầu thì có người trả lời liền, hay phải đợi gõ lần hai?**

- Út cố nhớ giọng má gọi vào ăn, mà chỉ nghe ra giọng anh Hai.
- Nam nhớ rất rõ một tiếng gõ cửa. Đêm đó anh nằm im đợi tiếng thứ hai, đợi tới sáng.
- Đầu truyện, có tiếng gõ dưới sàn: Nam bảo đừng thưa. Gian Bốn: Nam tự thưa, bảo người kia gõ thêm cái nữa. Trạm Đèn: Nam kể cho Út nghe. Quán trọ: Nam đáp ngay từ tiếng đầu.

Đừng thêm câu nào giải thích điều này. Người chơi thấy nó qua việc Nam làm.

## 2. Sự thật

1. **Luật dưới hầm** (`the-gioi.md`). Ai **đáp** một tiếng gọi dưới sàn thì sương kéo người đó xuống, **cùng những người đứng sát bên**. Tới trạm, thắp đèn, nghe người nhà gọi thì đáp; cửa chỉ mở cho **người được gọi**.
2. **Người gọi.** Chú Vinh với Cô Hiền bán hàng ở chợ đêm. Tối hôm trước hai người còn dỡ hàng, con gái là Ngân đứng ngoài gọi, chú tính làm xong rồi ra mở cửa. Đúng lúc đó dưới gầm sạp có người kêu cứu; chú hỏi "Ai đó?" thì sương tràn vô. Người kêu cứu đó là ai thì **không ai biết**. Cô ngất vì sương, diêm ướt hết nên chú không thắp được đèn Gian Bảy, chỉ còn cách gõ vào vách.
3. **Vì sao gõ vách mà nghe dưới sàn.** Người ở dưới gõ, người ở trên nghe như dưới chân mình. Ai đang ở chỗ tối và yên thì mới nghe được: đêm đó phòng trọ cúp điện.
4. **Hầm Nhập Môn** 入門, "bước qua cửa". Hầm cấp C. Một kho rồi chín gian, gian nào cũng có một ngọn đèn đá khoá nắp. Xong việc trong gian thì nắp mở, thắp đèn thì cửa kế tiếp mở. **Quái chỉ tới được mép vòng sáng.** Sương ăn chữ, nên dòng dưới của chữ trên vách chỉ hiện khi đèn sáng.
5. **Hai người giữ đèn.** Mười hai năm trước có hai vợ chồng, thợ săn của Hội, bảy đêm xuống coi đèn một lần: viết chữ cho người tới sau, đẽo Mộc Nhân bằng gỗ dư hồi đóng quầy, để đồ lại trong kho, khắc trái bong bóng lên báng súng. Đèn tắt từ cái đêm họ không về. Đó là ba má của Nam với Út. Kịch bản **không nói ra câu đó**; hai anh em thì hiểu dần, tới Trạm Đèn là cả hai đều hiểu. *Chuyến Xe Không Điểm Đến* mới có giấy tờ xác nhận.
6. **Bữa cuối của họ.** Đang ăn ở Quán Trọ Miệng Hầm thì nghe có người kêu dưới hầm, hai người buông đũa, dặn Bà Hai cứ để đó, lát lên ăn tiếp. Tiếng kêu đó là "đứa nhỏ kêu" ở Cầu Số 9 (`chuyen-xe-khong-diem-den.md`). Trên đường đi họ ghé ngang nhà, **má gõ cửa một tiếng**, chưa kịp gõ tiếng thứ hai thì đứa nhỏ lại kêu.
7. **Cái gì Nam biết, cái gì chưa.** Ở Trạm Đèn, Nam chỉ biết có người gõ một tiếng, anh nằm im. Anh **không biết đó là ai** ("Tưởng đâu ba gõ thêm cái nữa"). Ở y viện anh nói thêm là lúc đó đang giận má. Lời nhắn của má ở cuối phần y viện mới trả lời.
8. **Vũ khí nhớ tay người cầm trước.** Hai khẩu súng đỏ và xanh là của hai người đó. Bảy đêm một lần họ lăn qua màn tên ở Gian Ba, riết rồi một người lăn là người kia lăn theo; ai cầm hai khẩu này cũng lăn được. Hiệp Sĩ Khiên kể chuyện y vậy về tấm khiên của mình. Ba làm hai cây súng **nhỏ** cho hai anh em theo hai khẩu này; hai cây nhỏ nằm trên xe đêm đó, thấy lại ở y viện.
9. **Ai về nhà bằng đường nào.** Vinh với Hiền có con gọi, đáp lại thì cửa mở. Út thử bước lên bậc, cửa nhoà đi: cửa không gọi Út. Hai anh em ở nhà không còn ai gọi, nên phải đi cổng của Hội, mấy bữa nữa mới mở.
10. Hôm đó là ngày 23, giỗ ba má ngày 28. Cổng mở trễ nên hai anh em về trễ: nối với lúc mở đầu của `mo`.
11. **Cuốn sổ của Chú Tư.** Chuyến cuối chú chở hai người giữ đèn là ngày mấy, có ghi trong sổ, mà mấy trang đó ẩm, dính vào nhau. **Chưa viết trong đó có gì; chờ chủ dự án quyết.**

## 3. Dấu vết của hai người giữ đèn

Nét đứng là của người chồng (`vach`), nét nghiêng là của người vợ (`vachma`). Dấu nhận ra chữ má: nét ngang chữ t trong chữ "tối" kéo dài tới tận chữ i.

| Chỗ | Dấu | Hai anh em làm gì |
| --- | --- | --- |
| Phòng trọ | Dưới tấm ảnh: “Cả nhà mình, tối khai trương.” | Người chơi thấy nét gạch từ đây |
| Bia đá | Bên dưới, viết bằng than: “Vô hai người thì ráng ra đủ hai.” | |
| Hai khẩu súng | Trái bong bóng khắc trên báng | Út: ba hay khắc hình này. Nam: ừ, giống |
| Gian Một | “Thở ra rồi hãy bắn, đừng nín thở.” | Nam lẩm nhẩm câu đó **trước khi** chữ hiện ra. Út nhìn anh, anh thay băng, mắt vẫn nhìn bia |
| Gian Hai | Chuông bên phải vợ treo, chồng bắn trật chín phát | |
| Gian Ba | Hai chỗ đặt tay mòn nhẵn trên nền đá | Út: hai cái bóng hồi nãy cũng lăn vậy. Nam lật súng nhìn hình bong bóng |
| Gian Bốn | “Tụi nó nghe động là xông tới. Cứ đứng trong vòng đèn.” | Nam tự thưa tiếng gọi |
| Gian Năm | Gỗ dư hồi đóng quầy, vệt sơn đỏ trên cổ Mộc Nhân | Nam miết ngón tay, sơn dính, phủi đi |
| Gian Sáu | Chữ nghiêng, có chữ “tối” | Nam bỏ đi, Út nói "Anh có nhìn đâu", Nam quay lại lần ngón tay theo nét ngang |
| Gian Bảy | Luật của tiếng gọi | |
| Gian Tám | Tưởng lạc vợ, kêu một tiếng, vợ thưa ngay sau lưng | Đúng y chuyện hai anh em vừa làm |
| Gian Chín | Vợ hay chào Thạch Môn, có bữa nó gật đầu | |
| Trạm Đèn | “Về tới nhà phải gõ hai lần. Gõ lần đầu, thằng lớn còn bận giả bộ ngủ.” | Nam kể |

Ở quán, mỗi người nhớ **một chi tiết riêng**, không ai kể chung chuyện quên mặt: Lao Thủ nhớ cô cầm cây súng xanh đổi tay để dắt mình; Bà Hai nhớ mạt gỗ rớt vô nồi canh; Chú Tư nhớ họ hay vẫy.

## 4. Bài học trong từng gian

Kẹt thì giúp từng bậc: người kia nhắc một câu, rồi làm mẫu, rồi trong gian có chuyện xảy ra cho qua (dây mục đứt, máy bắn tên kẹt). Lần đầu có bảng phím, lần sau không. Số đạn, giây hồi chiêu nằm trên HUD, không ai nói miệng.

| Gian | Bài | Xong khi |
| --- | --- | --- |
| `bong` | Kéo dây hạ bia; ngắm, bắn, nạp đạn | trúng năm bia đứng yên, năm bia di chuyển |
| `chuong` | Đạn nảy tường | rung hai chuông: chuông đầu có dấu chân và dấu X, chuông sau tự tìm góc |
| `ten` | Lăn qua màn tên, sáu giây hồi, lăn xong súng đầy | qua ba màn |
| `quai` | Quái thật, cửa khoá, giáp và máu | hạ hết quái |
| `vach` | Vùng đỏ báo đòn, bắn lúc choáng | hạ Mộc Nhân |
| `thung` | Thùng nổ, chông, con húc theo đường thẳng | hạ hết quái |
| `cuu` | Thắp đèn, đứng cạnh người ngất trong vòng sáng | Cô Hiền tỉnh, ngồi nghe hai người kể |
| `thi` | Gộp hết, không ai nhắc | hai đợt quái, rồi cảnh lạc nhau trong sương |
| `san` | Thạch Môn | nó quỳ, châm lại đèn trong ngực |

**Thạch Môn** 石門. Cánh cửa đá canh cuối hầm, ngọn đèn trong ngực còn cháy thì nhận ra người. Đèn chập chờn, nó cúi nhìn hai anh em rồi nhích sang một bên; đèn vụt tắt, nó lao tới. Bốn đòn: đập hai cánh (vòng tròn), mở toang (gió, bắn vào trong được), đá văng một vòng, lao thẳng; Út hô theo đòn. Châm lại đèn thì nó cúi nhìn lần nữa, lùi hẳn sang bên, mở cửa. Không nói.

## 5. Game làm thêm ở chỗ kịch bản để trống

- **Gian Tám** trong kịch bản chỉ có cảnh, không có việc phải làm. Trước cảnh đó có hai đợt quái ngắn để người chơi tự dùng hết những gì đã học.
- **Sáu món đồ trong kho.** Kịch bản nói lao, khiên, con rối, máy bay nhỏ. Cặp kiếm và vòng đao có hai câu tả trung tính ("Hai lưỡi kiếm va vào nhau.", "Vòng đao xoay một vòng rồi rơi xuống.").
- **Người Dẫn Truyện** đọc những câu là chữ của kịch bản mà nhìn hình không đủ hiểu (tấm ảnh, tiếng gọi vợ dưới sàn).
- **Sau tiếng "Ra liền!"** người chơi tự ra mở cửa: Chú Tư đem sổ vô, nói mấy trang mười hai năm trước ẩm dính vào nhau. Để dòng nhật ký “Cùng chú Tư xem sổ chuyến xe” có chỗ đi tới.
- Giường và cửa ra vào của phòng trọ không bấm được.

## 6. Hai người chơi

Chơi một mình thì luôn là Nam, Út do máy điều khiển: làm mẫu, chờ, không giành bắn trước. Hai người thì chủ phòng chọn vai, mỗi người giữ một vai. Bài nào cũng tính chung, trừ cú lăn đầu tiên (ai bấm thì người đó lăn).

## 7. Nối với chuyện khác

`t.past('nhapmon')`: `muoi` không gục lần nào, `chin` gục một hai lần, `tam` nhiều hơn (tên khoá giữ từ bản cũ). `journey.guild.nhat`: `''`, `go` (có người gõ cửa quán), `so` (Chú Tư đã vô).

- `mo`, toa tàu (`bus.js`): Út so chữ “tối” dưới ảnh với chữ trên vách hầm. Nam: "Lần này anh nhìn kỹ rồi."
- `mo`, y viện (`ward.js`): Nam sợ người gõ cửa đêm đó là má. Lời nhắn của má: "Má mới gõ cửa một tiếng thì nó lại kêu. Má biết Hai chưa ngủ."
- `mo`, bến (`wharf.js`): sổ của Hội ghi “Cầu Số 9. Có đứa nhỏ kêu. Hai người đi.” Đó là tiếng kêu làm hai người buông đũa ở quán.
- `xe` (*Chuyến Hàng Biết Ngáy*): gặp lại Chú Tư.

## 8. Những bản trước, và vì sao bỏ

- Lớp học dưới đất, thầy giáo là cánh cửa biết nói: "nghe troll quá mức".
- Bản kéo người vì **bỏ lỡ** tiếng gọi: hai luật trái nhau (hai anh em thì vì trả lời, hai vợ chồng thì vì không trả lời). Bản này chỉ còn một luật. Bỏ lỡ tiếng gọi của người nhà là luật của *Chuyến Xe*.
- Út luôn là người trả lời; bản này Nam quyết.
- Học **cách dựng** của truyện kinh dị nhiều phó bản, không lấy tình tiết: người thường bị kéo đi, chỗ lạ có luật viết sẵn, xong mới ra được, có xe tới đón, về một căn nhà có người tới trước ("học theo thôi đừng đưa vào y chang").
