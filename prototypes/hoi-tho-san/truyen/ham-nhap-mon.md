# Hầm Nhập Môn (mở đầu game)

Phần đầu tiên người chơi gặp. Đi 1 hoặc 2 người, nghỉ giữa chừng được, bỏ qua được. Mã việc: `nhapmon` (`Quests.OPENING`), không nằm trên bảng của Cô Mận.

| Phần | Nơi | Kịch bản | Bản đồ |
| --- | --- | --- | --- |
| 1 | Phòng trọ, giếng cửa, Kho Đồ Cũ | `S.nhapmon1` trong `dist/school.js` | nhà `nhatro` (`phong`, `gieng`, `kho`) |
| 2 | Chín gian của hầm, Trạm Đèn, xe của Chú Tư | `S.nhapmon2` | nhà `nhapmon` |
| – | Lần đầu vào Hội | `S.don` | quán trọ |

Hình: `dist/school-art.js`. Bài thử: `node tests/nhap-mon.cjs`, `node tests/mo-dau-online.cjs <thư mục> nhapmon`, `node tests/inn.cjs <thư mục> --only=opening`.

**Yêu cầu của chủ dự án.**
- "2 anh em tự nhiên bị biến vào hầm ngục đồng thời hướng dẫn cách chơi … kéo dài tầm 10 phút … cấp C … có 1 đống vũ khí thì nhân vật chính tự chọn khẩu súng rồi ra năng lực lăn."
- "tôi muốn cốt truyện cs chiều sâu hơn ở đoạn mở đầu, nghe troll quá mức."
- "tự nhiên bị đưa vào rồi thám hiểm hầm ngục mới được qua, rồi sau khi xong thì có chiếc xe chở đi về lại quán trọ." – "học theo thôi đừng đưa vào y chang."

Bản trước là một cái lớp học dưới đất, thầy giáo là cánh cửa biết nói. Bỏ: điểm danh, chấm điểm, ra chơi, bảng phấn làm cả hầm thành trò đùa.

## 1. Học gì, không lấy gì

Học **cách dựng** của truyện kinh dị nhiều phó bản: người thường bị kéo đi mà không ai báo trước; chỗ lạ có luật viết sẵn trên vách; phải làm xong mới ra được; ra tới nơi thì có xe tới đón; về một căn nhà có những người tới trước. Không lấy: xe không người lái, lá thư lạ, kẻ không tin nên chết, cửa máu, nhà đen, tên người, tên nơi. Ở đây xe có người đánh xe đàng hoàng (Chú Tư), và lý do bị kéo đi là luật của chính thế giới này.

Vẫn giữ các bài học về dạy chơi: rải bài ra từng phòng, làm thay vì đọc (George Fan); mỗi phòng một điều mới; cầm thử món nào thấy ngay món đó; cú lăn đầu tiên lúc thời gian đứng yên; đời thường trước, chuyện lạ sau.

## 2. Sự thật

1. **Luật chung** (`the-gioi.md`): tiếng gọi không ai trả lời thì chìm xuống thành sương. Ai **thưa** thì được đưa tới chỗ người gọi. Ai **bỏ lỡ** tiếng gọi của người nhà thì bị sương kéo xuống.
2. **Hầm Nhập Môn** 入門, "bước qua cửa". Hầm cấp C, chỗ người mới rơi xuống đầu tiên. Có một kho ở đầu hầm rồi tới chín gian. Gian nào cũng có một ngọn đèn đá bị khoá nắp; làm xong việc của gian đó thì nắp mở, thắp đèn thì cửa sang gian sau mở. Đèn còn sáng thì sương với quái không vào được.
3. **Sương ăn chữ, ăn trí nhớ.** Vào gian nào cũng chỉ đọc được nửa trên của dòng chữ trên vách. Thắp đèn xong nửa dưới mới hiện ra.
4. **Hai người giữ đèn.** Mười hai năm trước có hai thợ săn của Hội trông mấy ngọn đèn này. Bảy đêm vào một lần, dắt người mới ra, viết chữ lên vách cho người tới sau, đẽo Mộc Nhân cho người ta tập né, để vũ khí lại trong kho. Ký tên bằng một trái bong bóng nhỏ. Một đêm họ đi trả lời một tiếng gọi khác rồi không về. Không ai thắp lại thì đèn tắt dần, cửa đá cuối hầm đóng lại, bên ngoài không mở được. Mười hai năm không ai sống sót đi ra bằng đường này.
5. Hai người đó là **ba má** của Hai với Út. Phần này **không được nói ra**; chỉ để người chơi (và hai anh em) đoán. Tới bến ở *Chuyến Xe Không Điểm Đến* mới được xác nhận, và lúc đó Anh Hai nhận là đã đoán từ Trạm Đèn.
6. **Vũ khí nhớ tay của người cầm nó trước.** Hai khẩu súng dưới đáy đống là của hai người đó. Họ lăn qua màn tên mỗi bảy đêm một lần nên ai cầm súng này cũng lăn được. Ba làm hai cây súng nhỏ ở quầy cho con y theo hai khẩu này (hai cây nhỏ mất theo xe, thấy lại ở y viện).
7. **Người gọi.** Chú Vinh với Cô Hiền, bán hàng ở chợ đêm. Tối hôm trước con gái đứng ngoài cửa hỏi "Ba má về chưa?", hai người lo bốc hàng nên không trả lời. Sương kéo cả hai xuống Gian Bảy. Cô ngất, chú không có lửa để thắp đèn, cũng không chịu bỏ vợ lại, nên gõ lên trần cả đêm. Nhà nào cũng im. Đêm mưa đó phòng trọ của hai anh em cúp điện nên mới nghe được.
8. **Vì sao Út trả lời.** Ba má đi lúc Út bốn tuổi. Tối nào con bé cũng đứng ở cửa gọi mà không ai trả lời. Út biết cảm giác đó.
9. **Vì sao Anh Hai im.** Đêm ba má đi, má có gọi ngoài cửa phòng, Anh Hai giả bộ ngủ. Chuyện này chỉ nói ra ở y viện. Ở đây chỉ có ba dấu: "Có chuyện anh chưa kể", dòng chữ "đứa lớn lần nào cũng giả bộ ngủ", và lúc Anh Hai đứng lặng trước dòng đó.
10. **Ai về nhà bằng đường nào.** Hai vợ chồng bỏ lỡ tiếng gọi, nên nghe con gọi lại mà trả lời được thì về. Hai anh em không bỏ lỡ gì, mà ở nhà cũng không còn ai gọi, nên phải đi cổng của Hội, mấy hôm mới mở một lần.
11. Lịch trong phòng trọ: còn năm ngày nữa là giỗ. Cổng mở trễ nên hai anh em về trễ: nối với lúc mở đầu của `mo`.

## 3. Dấu vết của hai người giữ đèn

Nét đứng là của người chồng, nét nghiêng là của người vợ. Mỗi gian lộ thêm một chút; hai anh em lúc đầu gạt đi, về sau thì hết gạt được.

| Chỗ | Đọc được ngay | Hiện ra khi đèn sáng | Hai anh em nghĩ gì |
| --- | --- | --- | --- |
| Phòng trọ | Dưới tấm ảnh ở quầy bong bóng má viết: “Cả nhà mình, tối khai trương.” | | Đây là nét chữ để so |
| Kho Đồ Cũ | Bia đá khắc luật của hầm; bên dưới viết thêm bằng than: “Đi hai người thì phải ra đủ hai người.” | | Có người từng đi qua đây |
| Hai khẩu súng | Báng khắc bong bóng, thẻ ghi “để đây cho ai cần” | | Giống súng ở quầy của ba má |
| Gian Một | Mỗi khẩu năm viên | “Thở ra rồi hãy bắn” | Ba cũng hay nói câu này |
| Gian Hai | Đạn nảy tường | Cái chuông thứ hai là vợ treo | Hai vợ chồng |
| Gian Ba | Lăn xuyên màn tên | Bảy đêm vào một lần, riết rồi chân tự lăn | Súng này là của họ |
| Gian Bốn | | Quái sợ tối, đèn tắt lâu thì gặp ai cũng cắn | Để hiểu Thạch Môn |
| Gian Năm | Mộc Nhân đẽo cho người mới | Gỗ dư từ hồi đóng cái quầy ở hội chợ | Anh Hai nói lảng |
| Gian Sáu | Nét nghiêng: thùng đỏ | Xếp thùng lại cho người tới sau | Út nhận ra nét chữ của má |
| Gian Bảy | Ai ngất thì thắp đèn, đứng sát bên | Ai lỡ một tiếng gọi thì bị kéo xuống đây | Hiểu vì sao có người ở đây |
| Gian Tám | Không có chữ nào | “Gian này tụi tôi cũng sợ. Đi hai người thì đỡ hơn.” | Đúng câu Anh Hai vừa nói |
| Gian Chín | Thạch Môn giữ cửa cuối | Đèn sáng thì nó nhận ra người | |
| Trạm Đèn | | Nhà có hai đứa nhỏ, đứa lớn lần nào cũng giả bộ ngủ để chờ | Anh Hai hiểu, không nói |

## 4. Từng cảnh

**Phòng trọ.** Mưa, tô mì, giỗ ba má. Cúp điện, Anh Hai lấy bật lửa (ngọn lửa này thắp hết đèn về sau). Ba tiếng gõ dưới sàn: "Có ai ở trên đó không?". Anh Hai dặn đừng trả lời. Người chơi chọn hỏi lại hay im. Út tự mình trả lời. Sàn mở ra.

**Giếng cửa.** Rơi qua một cái giếng toàn cửa đóng: những nhà mà người đó đã gõ. Người chơi lái được để nắm tay nhau.

**Kho Đồ Cũ.** Đống rơm, "Anh có sao không?" – "Đây là đâu vậy?". Tối om. Người chơi cầm bật lửa đi tìm cây đèn, thắp lên: cả kho sáng dần, bia đá hiện ra. Cửa hầm mở, bên trong có tiếng gõ và tiếng gầm. Chọn vũ khí, sáu món có thẻ của người để lại. Hai khẩu súng. Đống đồ đổ xuống, thời gian đứng yên, có hai cái bóng lăn trước, người chơi lăn theo.

**Chín gian.** Mỗi gian: vào, đọc nửa dòng chữ, làm việc của gian đó, nắp đèn mở, tự tay thắp đèn, chữ hiện ra, cửa mở. Tiếng gõ ở sâu bên trong gần dần.

**Trạm Đèn.** Thắp ngọn đèn cuối. Bé Ngân gọi, hai vợ chồng trả lời, cánh cửa nhà họ mở ra trong sương. Hai anh em ở lại, không ai gọi. Đọc dòng cuối. Rồi có ánh đèn xe: Chú Tư thấy trạm sáng lại sau mười hai năm nên ghé vào.

**Trên xe.** Chú Tư kể về hai người giữ đèn mà chú quên mất mặt. Tới quán trọ.

## 5. Bài học trong từng gian

Kẹt thì giúp từng bậc: người kia nhắc một câu, rồi làm mẫu, rồi trong gian có chuyện xảy ra cho qua (dây mục đứt, máy bắn tên kẹt). Lần đầu có bảng phím, lần sau không.

| Gian | Bài | Xong khi |
| --- | --- | --- |
| `bong` | Ngắm, bắn, nạp đạn | trúng 5 tấm bia đứng yên, 5 tấm lắc qua lắc lại |
| `chuong` | Đạn nảy tường | rung hai cái chuông nối với nắp đèn |
| `ten` | Lăn xuyên đòn, sáu giây hồi, lăn xong súng đầy | qua ba màn tên |
| `quai` | Quái thật, cửa khoá, giáp và máu | hạ hai đợt |
| `vach` | Vệt đỏ, đánh lúc choáng | hạ Mộc Nhân |
| `thung` | Thùng nổ, chông | nổ một thùng, hạ một đợt |
| `cuu` | Đứng cạnh để đỡ người gục dậy; nghỉ | Cô Hiền tỉnh, ăn bánh mì |
| `thi` | Gộp hết, không ai nhắc | ba đợt |
| `san` | Thạch Môn | nó quỳ xuống, thắp lại ngọn đèn trong người nó |

**Thạch Môn** 石門. Cánh cửa đá canh cuối hầm, có một ngọn đèn ở trong. Đèn gần tắt nên nó không nhận ra ai là người, ai là quái. Không nói. Nửa đầu trận người kia hô trước đòn nó sắp ra; nửa sau thì không. Bốn đòn: đập hai cánh (vòng tròn), mở toang (gió, bắn vào trong được), đá văng một vòng, lao thẳng. Thắp lại đèn thì mắt nó đổi từ đỏ sang vàng ấm, nó tự lùi về chỗ rồi mở cửa.

## 6. Hai người chơi

Mỗi người giữ một vai, chủ phòng là vai chính trong lời thoại. Bài nào cũng tính chung, trừ cú lăn đầu tiên (ai bấm thì người đó lăn). Chơi một mình thì người kia do máy điều khiển: làm mẫu, chờ, không giành bắn trước.

## 7. Vào Hội (`S.don`)

Giữ các câu chủ dự án đưa ("Lại có người mới à?", "Lâu lắm rồi mới có người mới tới đấy", lâu rồi mới có người sống sót qua hầm). Lao Thủ hồi nhỏ từng được hai người giữ đèn dắt ra, chỉ nhớ hai khẩu súng một đỏ một xanh. Bà Hai nhớ mạt gỗ rơi vào nồi canh mà không nhớ nổi mặt người. Hai anh em nhìn nhau, chưa nói gì. Cô Mận: có người gọi mà trả lời, vậy là làm được việc của Hội.

`t.past('nhapmon')`: `muoi` không gục lần nào, `chin` gục một hai lần, `tam` nhiều hơn (tên khoá giữ từ bản cũ).

## 8. Nối với chuyện khác

- `mo`, toa tàu: Út đem theo tấm ảnh và mấy dòng chép trong hầm để so nét chữ.
- `mo`, bến: sổ của Hội xác nhận ba má là thợ săn; Anh Hai nhận là đã đoán từ Trạm Đèn.
- `xe` (Đường Ra Bến Đá): gặp lại Chú Tư.
