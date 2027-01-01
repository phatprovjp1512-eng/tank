# Chuyến Xe Không Điểm Đến (thử thách sau cổng của Hai và Út)

Truyện kinh dị, giải đố. Đi 1 hoặc 2 người, khoảng 25–35 phút, nghỉ giữa chừng được. Mã việc: `mo` (`Quests.NIGHT`).

**Là một thử thách ở sau cổng, phải nhận nhiệm vụ mới gặp.** Lời chủ dự án (01/2027): "Mấy cái đó là đi vào cổng mới có kiểu thử thách ấy, nhận nhiệm vụ". Cách vào:

1. Trên bàn Cô Mận có một tờ giấy không ghi ai nhờ, treo chín đêm rồi: “Giường số 09, có đứa nhỏ kêu.” Tờ này hiện ra sau khi làm xong ba việc (`Quests.dark`). Thẻ nằm riêng dưới các việc trong ngày, tờ việc báo trước là có cảnh hù; không ai bị bắt phải nhận.
2. Nhận thì cổng sáng màu xanh dương. Người kia trong hai anh em tự đứng dậy đi cùng, không rủ ai khác được.
3. Ra cổng mới hỏi mình vào vai ai, tên gì, rồi bước qua.
4. Sau cổng là một chuyến tàu đêm. Tờ việc dặn nằm ngủ một giấc thì có xe tới đón.

Truyện xảy ra **sau** *Hầm Nhập Môn* (`ham-nhap-mon.md`), và theo đúng sự thật ở đó: hai anh em đang ở trong Hội, chưa qua đủ chín cửa nên chưa về nhà được; ba má là người giữ đèn, đã mất ở Bến Đò Chót đêm 28 mười hai năm trước. Đêm nhận việc này cũng là đêm 28, giỗ ba má.

| Phần | Nơi | Mã | Nhà (phòng) |
| --- | --- | --- | --- |
| 1 | Chuyến tàu đêm, rồi chuyến xe trong sương | `dist/bus.js` | `xesuong` (`khoang`, `hanhtau`, `xe`) |
| 2 | Dạ Vọng Y Viện | `dist/ward.js` | `yvien` |
| 3 | Bến Tàn Canh | `dist/wharf.js` | `ben` (`benxe`, `cho`, `cau`) |

Hình: `dist/bus-art.js`, `assets/art-src/chuyen-di/suong_*.py`, người: `assets/art-src/dang/suong.py`. Bài thử: `node tests/mo-dau.cjs [phần]`.

**Yêu cầu gốc của chủ dự án.** Hai anh em (Tiểu Liên với Súng Lục), cha mẹ mất sớm, nương tựa nhau; đang đi tàu, chợp mắt, tỉnh dậy trên một chiếc xe đông người, ngoài toàn sương; trên xe ghi bước ra sẽ chết; ai cũng đòi ra, có người định gọi cảnh sát mới biết mất hết điện thoại; nhân vật chính khuyên bình tĩnh; có người không tin bước ra, một lúc sau xe chạy ngang thấy xác ở trên cột điện; mọi người hoảng sợ; tới một nơi phải sống sót; sống rồi thì qua cổng, gặp nhiều người cũng sống sót, nhiều hội nhóm, được giải thích luật và được chọn vào Hội. Trùm phải đáng sợ và có chiều sâu. **Không** làm chủ đề điện thoại: điện thoại chỉ có mặt ở một câu, lúc mọi người thấy máy mình biến mất.

**Chủ dự án sửa sau lần chơi đầu.** Xe **không có ai lái** (có bác tài thì mọi người đã xúm vào đánh bác); trên xe thì **an toàn**, xuống tới nơi mới có quái; tới nơi là thấy **bảng quy tắc**; hai anh em **tay không** cho tới khi tự tìm ra súng; người lạ chỉ có tên “Hành Khách” cho tới lúc họ tự nói tên; người chơi **đặt tên** cho mình; ai bị kéo vào đây cũng **khoẻ lại**. Trên tàu là khoang hai giường nằm: chợp mắt, nghe gọi, ra hành lang thấy bóng người ở toa cuối, dụi mắt thì mất. Không treo ảnh của nhân vật trên tàu.

**Không lấy của truyện khác.** Không có biệt thự, không có cửa máu, không có lá thư bí ẩn, không có đồ vật ma. Tên nơi chốn đều tự đặt (skill `tank-rush-names`).

## 1. Câu hỏi của cả truyện

**Có người gọi mình, có nên thưa không?**

- Mười hai năm trước, ba má nghe có đứa nhỏ kêu thì xuống Dạ Vọng Y Viện tìm, mà không thấy ai. Họ hẹn bảy đêm nữa quay lại, rồi mất đúng đêm đó ở chỗ khác.
- Cũng năm đó, cô y tá Dạ Oanh nghe con mình đứng bên kia sông gọi. Cô còn chín người bệnh, không bỏ đi được. Từ đêm đó cô vẫn trực, chờ nghe lại tiếng gọi ấy.
- Dưới sàn bệnh viện, một đứa nhỏ gọi suốt chín đêm. Ai xuống cũng nghe, ai cũng làm theo nội quy, không ai thưa.
- Hai anh em thưa.

Câu trả lời viết tay ở cuối bảng nội quy, bị người sau dán giấy che đi: **“Có người gọi thật thì phải trả lời.”** Đó là chữ của má, nhận ra nhờ nét ngang chữ t kéo dài như dưới tấm ảnh cả nhà. Chữ “Dạ” là chữ chưa ai kịp nói, và Khoa là người nói được với má mình.

Cái hai anh em nhận về không phải là tin ba má còn sống. Út không nhớ nổi giọng của má; cô Oanh trả lại cho em đúng giọng đó, với câu má kêu mỗi ngày: “Út ơi, vô ăn cơm! Hai, rửa tay cho em giùm má nghen.”

## 2. Sự thật, theo thứ tự thời gian

1. Ba má của Anh Hai và Út là Phước và Hạnh, **người giữ đèn** (sự thật đầy đủ ở `ham-nhap-mon.md`). Trong game truyện này chỉ gọi là "ba má". Ở nhà họ có quầy **bắn bong bóng** ở sân đình, báng súng nào cũng khắc một trái bong bóng: hai cây súng hai anh em đang dùng cũng vậy.
2. **Mười hai năm trước, đêm nước lụt.** Cô **Dạ Oanh** trực ca đêm một mình. Nhà cô bên kia sông, đứng ở cửa sổ sau rèm 11 thì thấy. Con cô là **Khoa**, bảy tuổi, đứng gọi: “Má ơi, nước lên tới cửa rồi. Má về đi.” Trong ca không được gặp người nhà, mà bệnh viện còn chín người không tự đi được. Sáu giờ sáng, đủ chín người lên được chỗ cao. Nhà thì ngập hết. Cô đi về phía đó rồi không quay lại. Khoa đã được ghe chở đi, cô không biết.
3. Sương lên tới bệnh viện. Cô vẫn trực: không còn thấy gì, chỉ nghe. Cô nhắc lại câu của con mình, từng chữ một. Người ta nghe có “đứa nhỏ kêu” trong bệnh viện.
4. **Bảy đêm trước ngày 28**, ba má xuống ca, nghe tiếng kêu đó thì đi tìm, ghi vào sổ của Hội (hồi đó Bà Hai còn giữ sổ): “Dạ Vọng Y Viện. Có đứa nhỏ kêu. Hai người đi.” Tìm khắp nơi không thấy đứa nhỏ nào, vì đó là tiếng cô Oanh nhắc lại. Má viết dòng thứ năm lên bảng nội quy cho người tới sau. Sợ sáng ra về không kịp, má gửi cô Oanh một lời nhắn cho hai đứa nhỏ, với câu kêu ăn cơm để hai đứa biết đúng là má. Sáng đó hai người về nhà bình thường, ghi thêm “Chưa tìm thấy”, và hẹn cô Oanh bảy đêm nữa quay lại.
5. **Đêm 28** họ không quay lại được: họ mất ở Bến Đò Chót (Cửa VI) khi đưa bốn người qua bến. Cô Oanh chờ mười hai năm, tưởng họ quên. Ô đóng dấu trong sổ để trống từ hồi đó, Bà Hai không cho ai xoá.
6. Tiếng gọi không ai trả lời thì rơi xuống sương. Ai bỏ lỡ một tiếng gọi rồi ngủ thiếp đi ngay sau đó thì sương kéo người đó vào theo.
7. **Chiếc xe không có ai lái.** Có người bị kéo vào sương là nó tự chạy đi đón, tới trạm thì dừng, sáng thì về bến. Chưa ai biết nó của ai. Các bảng quy tắc do Luật Thư Các treo: điều nào cũng có người chết rồi mới biết mà ghi. Xe đang chạy mà bước ra thì bị treo lên cột điện: cột nào cũng có người. Ngồi yên trên xe thì không gì đụng tới được.
8. **Chuyến 32**, chín đêm trước: bé **Đậu**, bảy tuổi, đi chung với **Chị Đắp Mền**, hai người đắp chung cái mền của Đậu. Sáng ra chị chạy lên xe trước, ngồi xuống mới thấy thiếu con bé, xe thì chạy mất rồi. Chị chạy khắp bến mà không ai chịu quay lại, nên viết tờ giấy “Giường số 09, có đứa nhỏ kêu. Lên tàu thì nằm ngủ, sẽ có xe tới đón” rồi **nhét qua cổng của Hội ở cuối cầu tàu**, quên ghi tên mình. Sáng ra Cô Mận mở cổng thấy tờ giấy nằm dưới đất, không biết của ai nên cứ treo lên. Chị cũng để tờ giấy dặn trên ghế lái (“Đếm cho đủ người. Đếm cho đủ.”), và đêm nào cũng lên xe quay lại tìm. Ngồi xe lâu thì quên dần: tới đêm nay chị chỉ còn nhớ được ba đêm, không nhớ cái mền của ai, không nhớ mình đi tìm ai. Đậu trốn dưới sàn. Đêm nào cô Oanh cũng để bánh quy cho con bé; cô tưởng đó là con mình.
9. **Ai lên xe cũng khoẻ lại**: thứ ở dưới trạm không thích bắt người không chạy được. Ông khách bệnh nặng nằm chờ khám cũng đứng dậy đi được.
10. Đêm nay là **chuyến 41**, đêm 28. Mười ba người trên xe.
11. **Vì sao cổng mở ra một chuyến tàu.** Cổng mở về chỗ tờ giấy chỉ: toa tàu đêm nơi Chị Đắp Mền ngủ quên rồi được xe đón lần đầu. Ngủ ở đó là cách duy nhất để lên xe.

## 3. Kẻ Nhại, tên thật là Dạ Oanh

“Kẻ Nhại” là tên Luật Thư Các đặt. Ai gặp cô cũng chỉ kịp chạy, không ai hỏi cô là ai. `Dạ oanh` 夜鶯 là chim họa mi hót ban đêm: con chim chỉ nghe tiếng, không thấy mặt.

**Hình dáng.** Cao gần gấp ba người thường, áo y tá cũ ướt nước lụt, bảng tên còn đọc được. Tóc xoã tới đất, trong tóc treo những khuôn mặt của ai đã thưa cô. Mặt trắng, chỗ hai con mắt là da liền.

**Luật của cô (đúng từ đầu tới cuối, người chơi dùng được):**

1. Không thấy, chỉ nghe. Đứng yên thì cô đi ngang qua mặt.
2. Chỉ nói được câu đã nghe, nguyên văn, nguyên giọng.
3. Ai thưa thì cô giữ giọng và mặt người đó. Cô tưởng đó là con mình. Ông Đeo Cà Vạt chết vì vậy.
4. Cô đi tới đâu đèn tắt tới đó.
5. Cô chừa Khoa ra: dừng lại, nghe tiếng cái đồng hồ cài áo (đồng hồ của cô, Khoa giữ), rồi đi.

**Cô không chỉ có ác.** Bánh quy cho Đậu. Không đụng tới Khoa. Bàn trực mười hai năm vẫn sạch. Sổ trực ngày nào cũng ghi.

**Đánh cô** không phải để giết. Bắn lúc cô đang lắng tai thì cô ném trả đúng những phát đạn đó. Ngừng bắn thì cô không có gì để nhại, và hở ra. Hết ba chặng, cô ngồi xuống nhắc câu của đứa nhỏ. Phải có người thưa, mà thưa cho **người** chứ không phải cho tiếng vọng: Khoa. “Dạ, con đây má.”

**Sau đó** cô thành người lại, nói bằng giọng của mình, làm nốt ca trực: đưa từng tiếng gọi về cho người nhà. Món cuối cùng cô trả là lời nhắn của má Hai với Út, bằng đúng giọng của má.

**Gieo trước:** Khoa đeo tai nghe không cắm dây, về quê giỗ má, “hồi nhỏ có một đêm mình đứng gọi má hoài”; tấm ảnh hai má con; cái đồng hồ; câu con nít lẫn trong các giọng; cô đi ngang Khoa mà không đụng.

## 4. Mười ba người trên xe

| Ai | Là ai | Tiếng gọi bỏ lỡ | Về sau |
| --- | --- | --- | --- |
| Anh Hai | 24 tuổi, súng lục | (lên xe vì làm theo tờ việc) | về lại Hội |
| Út | 17 tuổi, tiểu liên | (lên xe vì làm theo tờ việc) | về lại Hội |
| Ông Đeo Cà Vạt | đi làm về trễ | vợ chờ cửa, ông nói đang họp | bước xuống xe, thưa “vợ” ngoài sương, chết trên cột điện |
| Chị Thảo (mã `hanh`; trước tên Hạnh, trùng tên má nên đổi) | kế toán | mẹ gọi xuống ăn cơm | mẹ gọi lại ở bến, về nhà |
| Bà Năm | bán vé số | cháu nội ra bến xe đón | về nhà |
| Khoa | 19 tuổi. **Con trai cô Dạ Oanh**, đi xe về quê giỗ má trễ hơn một tuần | dì gọi theo lúc ra cổng | thưa được má, rồi về với dì |
| Chú Thành | bảo vệ, giành quyền chỉ huy | con gái đứng ngoài cổng | về mở cổng cho con |
| Tú | giao hàng, hay giỡn, tốt bụng | một chị bên đường kêu gói hàng | người đó là Cô Mận, gói hàng là hũ mực; đưa xong thì về |
| Chị Đắp Mền | đi xe này chín đêm mà chỉ nhớ có ba, không chịu xuống | người đứng ngoài cửa kêu tên | gặp lại Đậu ở bến, nhớ ra; tối nay chị sẽ xuống xe |
| Bốn người khách khác | một ông bệnh nặng, một người để con ở nhà một mình… | | ở lại trên xe cùng chị ấy |

Trên xe chưa ai quen ai nên ô tên của người lạ nào cũng là “Hành Khách”. Tới trạm, phải biết tên mới đếm đủ người được, lúc đó họ mới nói tên.

**Đếm:** 13 lên xe, 1 người chết, 5 người không xuống, 7 người vào bệnh viện, **8 người ra** (thêm Đậu). Xe về tới bến đủ 13 người: đủ số, mà có một người không phải người cũ.

## 5. Vì sao mọi người làm như vậy

- **Bảng ghi “BƯỚC RA SẼ CHẾT”.** Không có ai trên xe để hỏi vì sao. Ghế lái chỉ có tờ giấy dặn không ký tên, nên Ông Đeo Cà Vạt không tin.
- **Tới trạm thì bảng tự lật: “TỚI TRẠM. XUỐNG ĐƯỢC.”** Lúc nãy ai cũng đòi ra, giờ không ai chịu xuống. Hai anh em suy ra: mặt trước nói đúng thì mặt này chắc cũng đúng.
- **Vì sao phải xuống.** Trong bệnh viện có tiếng gọi của người nhà từng người.
- **Vì sao không ngồi yên ở sảnh tới sáng.** Đèn tắt lâu thì nó vào tới sảnh. Hai anh em có súng nên đi bật lại đèn.
- **Vì sao tới đây mới có súng.** Cổng có câu đố nào cũng vậy: qua ngưỡng cửa thì súng tự vào tủ (luật ở *Hầm Nhập Môn*). Tủ của cổng này nằm ở quầy tiếp nhận của y viện, thẻ ghi “Đồ gửi. Người trực đêm giữ.” Người chơi tự tìm ra, sớm thì lúc đang coi quanh sảnh, trễ thì lúc cửa sảnh đang bị đẩy. Lúc tay không thì không bắn và không có chiêu; cầm lại súng thì có chiêu liền.
- **Vì sao tới bến thì phải nộp súng.** Luật của bến: không ai được cầm vũ khí. Cô Ký Lục giữ hai cây ở quầy, trả lại lúc sương tràn vào bến, tan sương thì phải cất đi. Cô Mận đem về Hội.
- **Vì sao phải lo giường 09.** Phiếu gửi đồ ghi: “Nhận ở phòng bệnh lớn, lúc không còn ai gọi.” Giường 09 gọi suốt chín đêm.
- **Vì sao chưa ai nhận việc này.** Tờ giấy không ghi ai nhờ, chỉ dặn đi ngủ. Hai anh em nhận vì có đứa nhỏ kêu.
- **Vì sao không có ngọn đèn nào cho hai anh em.** Ngoại không biết hai đứa ở đây mà gọi. Hai đứa cũng đã có tên trong sổ của một hội: muốn về phải đi bằng cổng, mà cổng nhà thì chỉ mở sau chín cửa.
- **Vì sao Cô Mận có mặt ở bến.** Ba ngày nay gần hết mực, chỉ còn đủ ghi sổ bên Quán Trọ, nên cổng ở Bến Tàn Canh phải đóng. Nghe có người trả lời ngọn đèn thứ sáu, cô mở cổng ra coi.
- **Vì sao các hội khác không cho đi nhờ cổng.** Ai đã thưa trong sương thì sương biết đường đi theo. Hội nào cũng dặn “đừng thưa”, chỉ Hội Thợ Săn thì “có người gọi là đi”.

## 6. Từng phần

**Phần 1.** Qua cổng là khoang hai giường nằm của một chuyến tàu đêm. Đọc lại tờ việc. Bó cúc trắng xin của Bà Hai, cúng giỗ. Trong ba lô có tấm ảnh cả nhà (tấm trong *Hầm Nhập Môn*), Nam cất vào túi vải dầu. Chợp mắt. Có tiếng gọi ngoài hành lang: ở toa cuối có bóng một người phụ nữ giơ tay gọi hai anh em, dụi mắt thì không còn ai. Ngủ lại. Tỉnh dậy trên xe. Hỏi từng người, tìm ra điểm chung: tối nay ai cũng vừa có người gọi mà không trả lời. Ông Đeo Cà Vạt xuống xe. Cột điện, rồi gương mặt ông ngay sát kính. Có người đòi mở cửa sổ la cứu, tay áp vào kính từ bên ngoài, Chị Đắp Mền cản lại: **không ai đánh gì trên xe**. Xe dừng trước một bệnh viện: bệnh viện thì có giường, chắc giường số 09 ở đây. Bảng tự lật, mọi người nói tên.

**Phần 2** (từ 1 giờ tới 6 giờ sáng).

1. Sảnh chờ: cửa cuốn sập, cây đèn trên bảng nội quy tự sáng lên. Mọi người đọc bốn điều (điều năm bị dán giấy). Chú Thành coi thường, Bà Năm nhắc ông đeo cà vạt cũng từng nói y như vậy. Sau đó tự đi coi quanh: sổ các chuyến, quầy tiếp nhận, tủ đồ gửi.
2. Đèn tắt. Ngoài cửa là giọng Ông Đeo Cà Vạt, đúng nguyên câu ông nói trước khi chết, rồi tới giọng mẹ Chị Thảo. Có tám giây để cản chị; không cản kịp thì chị mất tiếng (điều ba là thật). Thứ ngoài cửa luồn tóc qua khe, chú Thành với Tú giữ cửa. Chưa có súng thì phải đi tìm. Cửa bật ra, Vong Âm bò vào: trận đánh đầu tiên của chuyến này, ngay giữa sảnh.
3. Đi bật đèn: phòng điện thiếu cầu chì, cái cuối cùng nằm trong ấm nước ở phòng nghỉ. Ở đó có bánh quy và đôi dép nhỏ.
4. Khoa nghe giọng má, chạy vào phòng bệnh nhỏ. Rèm sáng đèn mà không có bóng người. Phiếu gửi đồ cho Hai với Út. Nam giấu, rồi nói ra: mười hai năm trước cũng giấu em bằng câu “Về rồi. Ngủ đi.”
5. Kẻ Nhại đi dọc hành lang, nói bằng giọng từng người, rồi giọng má. Dừng trước Khoa.
6. Phòng hồ sơ: sổ dặn y tá, sổ đêm nước lụt, sổ chín đêm trước. Hiểu ra nó là ai.
7. Phòng bệnh lớn: giường 09 với giường 10, cùng một giọng con nít. Hỏi một câu chưa ai từng nói ra thì biết giường nào có người thật.
8. Dưới sàn: Đậu cũng cần biết mình có phải người thật không. Lần này tới lượt mình nói một câu chưa ai nói.
9. Trùm. Khoa thưa má.
10. Sáu giờ. Lời nhắn của má. Bóc tờ giấy trên bảng nội quy.

**Phần 3.** Trời gần sáng, xe qua cổng tới bến. Đậu nhận ra cái mền, Chị Đắp Mền nhớ lại mình đi tìm ai. Cô Ký Lục giải thích luật. Năm ngọn đèn: gió thổi mất tên, chỉ nghe được câu nói, phải biết câu nào là của ai (đã hỏi chuyện họ ở phần 1). Không có đèn nào cho hai anh em. Ba sạp: Trấn Môn Đường từ chối, Sương Thương Hội đòi mua lời nhắn của má, Khách Áo Xám mời ký giấy vay. Ngọn đèn thứ sáu sáng lên, cả chợ đóng cửa trốn. Hai anh em ra trả lời: đó là vợ của Ông Đeo Cà Vạt. Cổng Hội mở. Tú đưa hũ mực, Cô Mận đóng dấu việc hôm nay, và hai anh em thấy trang bên cạnh là chữ của má, ghi đúng chỗ này, mười hai năm chưa có dấu. Cô đóng dấu luôn cho ba má.

Kết `that`: nói thật với người vợ. Kết `cho`: im lặng hoặc nói dối trước, đám Vong Âm quay lại, rồi mới nói thật.

## 7. Sổ manh mối (thấy ở đâu, hiểu ra ở đâu)

| Mã | Manh mối | Thấy lần đầu | Có nghĩa khi |
| --- | --- | --- | --- |
| `khongai` | Xe không có ai lái, có tờ giấy dặn “đếm cho đủ” | trên xe | bến (`caimen`) |
| `khoelai` | Ai lên xe cũng khoẻ lại | hỏi ông khách bệnh | Chị Đắp Mền nói vì sao |
| `sung` | Hai cây súng của mình nằm trong tủ ở quầy tiếp nhận | tủ đồ gửi | luật cổng nào cũng có tủ giữ súng |
| `caimen` | Cái mền của Chị Đắp Mền là của Đậu | trên xe chị nói không nhớ của ai; Đậu nói để quên mền trên xe | bến; ở đó cũng biết ai viết tờ việc |
| `goinho` | Ai trên xe cũng có người gọi mà không thưa | hỏi khách trên xe | bến (`luatsuong`), năm ngọn đèn |
| `traloi` | Ông Đeo Cà Vạt trả lời ai đó ngoài sương | trên xe | phòng hồ sơ, ngọn đèn thứ sáu |
| `muc` | Gói hàng của Tú ghi “Quán Trọ Miệng Hầm” | trên xe | Cô Mận tới bến |
| `nguyencau` | Tiếng ngoài cửa nói đúng nguyên câu cũ | đèn tắt | phòng hồ sơ (`chinhai`) |
| `dieu5` | Điều cuối nội quy bị dán giấy che | sảnh chờ | sáu giờ sáng |
| `rem09` | Chuyến 32 bỏ lại một đứa nhỏ | sổ ở sảnh | phòng bệnh lớn |
| `chinhotro`, `banh` | Có đứa nhỏ ở đây, có người cho nó ăn | phòng nghỉ | Đậu kể về “cô tóc dài” |
| `remtrong` | Rèm sáng mà không có bóng ai | phòng bệnh nhỏ | giường 09 hay 10 |
| `chuakhoa` | Nó đi ngang Khoa mà không đụng | hành lang | sổ đêm nước lụt, sau trùm |
| `demlut`, `chinhai` | Đêm nước lụt; nó chỉ nói lại | phòng hồ sơ | đánh trùm |
| `magoi` | Má từng đứng dưới này gọi hai anh em | hành lang | lời nhắn ở phiếu gửi đồ, sổ của Hội |
| `baoanh` | Kẻ Nhại là cô Dạ Oanh | phòng bệnh lớn | |
| `viecbama` | Ba má từng nhận đúng việc này mà chưa tìm được đứa nhỏ | sổ của Cô Mận | ngay lúc đó: hai trang đều có dấu |

## 8. Hai anh em nói với nhau thế nào

- Anh Hai: “anh – em”, gọi “Út”. Lo xa, nói ít, chuyện khó thì giấu.
- Út: “em – anh Hai”. Để ý chi tiết, hỏi thẳng, nói ra điều mình thấy.
- Người chơi chọn vai nào thì điều khiển người đó, người kia là máy hoặc bạn cùng chơi. Câu nào của ai thì người đó nói.
- Trong quán về sau họ vẫn là anh em (`KIN` trong `dist/camp.js`).

## 9. Nối với phần còn lại

- `the-gioi.md` mục 1: “tiếng gọi không ai trả lời thì rơi xuống đáy”. Truyện này là lần người chơi học luật đó.
- Khách Áo Xám của Phủ Bá Hộ có mặt ở bến với tờ giấy vay “con cháu trả tiếp”.
- **Khuôn cho trùm cấp S và Bí Mật về sau:** chỗ nào có tiếng gọi không ai trả lời thì chỗ đó có người ngồi chờ. Mỗi người chờ có luật riêng, một câu chưa ai nói với họ, và người duy nhất nói được câu đó.
- Câu để ngỏ: ai viết dòng cuối trên các bảng nội quy khác; chiếc xe là của ai. Còn vì sao hai người từng qua cổng S lại mất ở một cổng cấp B thì để ngỏ theo `ham-nhap-mon.md`; truyện này không được trả lời.
