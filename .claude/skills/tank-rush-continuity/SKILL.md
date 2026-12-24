---
name: tank-rush-continuity
description: Cầu nối cho mạch truyện của Tank Rush, tức là cảnh này dẫn sang cảnh kia có hợp lý không. Gồm thứ tự câu hỏi khi nhân vật tới chỗ lạ (đang ở đâu, vừa nãy ở đâu, ai còn ở đây), phản ứng trước mục tiêu, mỗi việc phải có người nói lý do, cuối chương nối đầu chương, bảy sợi dây phải soát, cách đọc như người lạ, và công cụ in ra mọi chỗ nối. Dùng khi viết hay sửa một chuyến đi, một chương, bản tiểu thuyết, hoặc khi người dùng nói truyện không logic, cụt, không hiểu vì sao phải làm việc đó.
---

# Tank Rush: mạch truyện

Chủ dự án đọc câu mở chương hai ("Mình tỉnh trước. Ai cũng còn ngủ, mắt bịt kín.") rồi nói: đầu tiên phải là *mình đang ở đâu vậy, nãy còn đang ở…*, rồi mới *mọi người cũng ở đây hết sao*. Và: "mạch chưa logic tý nào". Câu đó không sai chữ nào. Nó sai **chỗ đứng**: người vừa mở mắt ở nơi lạ không tả cái bịt mắt của người khác trước.

`tank-rush-story` lo sự thật và manh mối. `tank-rush-dialogue` lo từng câu nghe có thật không. Skill này lo khoảng trống **giữa** các câu.

## 1. Skill nào cho việc gì

| Việc | Skill | Lấy gì ở đó |
| --- | --- | --- |
| Cảnh sau không phải do cảnh trước mà ra | `scene-architecture` | Muốn gì, bị cản, hỏng; rồi phản ứng, phân vân, quyết định. Nối bằng "nên", "nhưng", không nối bằng "rồi" |
| Mở chương, nhảy thời gian, báo tin đúng lúc, việc bỏ dở | `scene-craft` | Chỉ mở tệp của đúng chỗ đang kẹt: `openings`, `scene-sequel`, `flashbacks-time`, `exposition`, `mice-quotient` |
| Cả truyện yếu mà chưa biết yếu ở đâu | `developmental-editor` | Soát từng mắt xích từ đầu tới cuối trước khi sửa câu nào |
| Người này biết điều mình chưa hề được nghe, đồ vật đổi chỗ, sai giờ | `continuity-editor` | Bảng ai biết gì, vật ở đâu, mấy giờ. Phân biệt mâu thuẫn với bí ẩn cố ý |
| Đọc lại bằng mắt người lạ | `reader-panel` | Ba người đọc: người nhớ từng chi tiết, người đọc câu đầu câu cuối, người quen thể loại |
| Bí ẩn, manh mối, nỗi sợ | `tank-rush-story` | Bước trước skill này |
| Từng câu nói | `tank-rush-dialogue` | Bước sau skill này |

Các skill ngoài viết cho tiểu thuyết in. Ở đây một câu không quá 125 chữ cái, người chơi bấm một lần một câu, tay đang cầm nút: lấy cách nghĩ, đừng lấy độ dài.

## 2. Tới chỗ lạ thì hỏi theo thứ tự này

1. **Đây là đâu?** Và vừa nãy mình còn ở đâu.
2. **Nhìn quanh**, trả lời được bao nhiêu thì trả lời.
3. **Ai còn ở đây?** Có đủ người không.
4. **Vì sao tới được đây?** Một câu, hoặc "không nhớ gì nữa".
5. **Có gì lạ?** Giờ mới tới cái bịt mắt, cái đồng hồ chết, chỗ trống.
6. **Vậy làm gì?** Câu cuối cùng dẫn vào mục tiêu đầu tiên.

Trước:

> toi: Mình tỉnh trước. Ai cũng còn ngủ, mắt bịt kín. / 18 giờ 06 tới nơi. Không ai nói nơi đó là đâu.

Sau:

> toi: Mình đang ở đâu vậy? Nãy mình còn nằm trong phòng số bốn mà. / Ghế nệm, cửa sổ tròn, sàn rung đều đều. Đây là trong máy bay.
> toi: Mọi người cũng ở đây hết sao?
> ban: Đủ bốn người. Uống trà xong là mình không nhớ gì nữa, tỉnh dậy đã ngồi đây.
> toi: Người đếm giường có nói "Xe đang chờ". Xe là chiếc máy bay này.
> *(loa báo giờ tới)*
> toi: Tới nơi là tới đâu? Muốn hỏi mà khách phía sau ai cũng ngủ, mắt bịt kín.
> ban: Túi ghế trước mặt có tấm thẻ an toàn. Lấy ra đọc thử.

Chuyến nhẹ gộp cả sáu vào hai câu: "Phủ Bá Hộ đây rồi. Tường cao, lính cầm đèn đi khắp sân. Dưới khe cửa sau có nhét một mảnh giấy." Có người đứng sẵn ở đó đón mình (Chú Tư, Trưởng Làng) thì người đó nói giùm, khỏi hỏi "đây là đâu".

## 3. Luật nối

- **Chuyện vừa xảy ra thì phải có người phản ứng trước khi có mục tiêu mới.** Tấm vé mọc thêm dòng chữ, cửa khoá sau lưng, có con mắt ở lỗ cửa: ai đó phải nói một câu về nó. Sợ thì sợ, tiếc thì tiếc, rồi mới "vậy thì…".
- **Mục tiêu nào cũng có người nói lý do**, ngay trước đó hoặc ngay lúc nó hiện. Chữ mục tiêu là *làm gì*; câu nói là *vì sao*. Đang đánh nhau thì khỏi.
- **Nối bằng "nên" hoặc "nhưng".** Kể lại chuyến đi thành một hơi. Chỗ nào chỉ nói được "rồi" là chỗ đứt.
- **Hỏi, đáp, rồi mới hỏi tiếp.** Người biết chuyện không đọc một tràng. Người chơi hỏi một câu, nghe một ý, câu trả lời đẻ ra câu hỏi sau.
- **Dặn việc đúng lúc sắp làm việc đó.** Trưởng Làng từng dặn "gom gỗ" rồi bắt đi dựng cột: dặn sớm một bước là người chơi làm nhầm.
- **Cuối chương là đầu chương sau.** Chương hai khép ở *Đeo dù, ra mép cửa* thì chương ba mở ở *Đứng ở mép cửa*. Cách nhau vài giờ thì câu đầu phải nói ra: "Đi theo dây loa tới tối mịt mới ra tới bến."
- **Người mới vào chuyện phải được thấy, được gọi tên**, trước khi ai đó nói về họ. Ai bỏ đi thì nói đi đâu; gặp lại đúng chỗ đó.
- **Suy ra thì phải nói mình suy từ đâu.** "Không phải tại trà. Lúc ngửi cái khăn thơm hoa sữa là đầu đã nhẹ rồi", đừng chỉ nói "Tại cái khăn".
- **Vật phải có mặt trước khi cần tới nó.** Dù để nhảy: thẻ an toàn đã vẽ "dù để dưới ghế" từ đầu chương.
- **Không hỏi điều đã biết**, không ngạc nhiên lần hai về cùng một thứ. Chơi lại (`again`, `loops`, `t.past`) thì có câu riêng.
- `t.bark` có thể trôi mất lúc đang đánh. Điều cần cho mạch thì để trong `t.say`.

## 4. Bảy sợi dây

Kẻ một bảng, mỗi cảnh một dòng, bảy cột. Ô nào trống hoặc nhảy là chỗ phải vá.

| Sợi | Câu hỏi |
| --- | --- |
| Việc làm | Vì sao người này làm vậy, ngay lúc này? Có cách dễ hơn mà không ai nhắc tới không? |
| Nhân quả | Cảnh trước ép ra cảnh này bằng gì? Bỏ cảnh này đi thì cảnh sau có đổi không? |
| Đồ vật | Vật này ở đâu ra, ai đang cầm, xong rồi để đâu? |
| Ai biết gì | Người đang nói đã nghe hay thấy điều này lúc nào? |
| Thân thể | Ai vừa ngủ, vừa uống trà, vừa bị thương? Cảnh sau còn thấy không? |
| Sức | Vì sao kẻ này cản được mình? Lúc nào thì hết cản được? |
| Lòng | Vừa sợ xong mà câu sau đã đùa? Giận, tiếc, mừng phải kịp lắng một câu |

Thêm một đường giờ có mốc thật (Chuyến Bay 07: 07:00 sáng, 17:30 phi công nhảy, 18:06 nổ). Câu nào nói tới giờ thì dò vào đó.

## 5. Bí ẩn khác với khó hiểu

Bí ẩn: người chơi biết **mình chưa biết gì**, và biết đang đi tìm. Khó hiểu: người chơi không biết vì sao mình đang đứng đây. Chỗ nào cố ý giấu thì cho nhân vật nói ra câu hỏi đó ("Tới nơi là tới đâu?"). Một câu hỏi được nói thành lời là bí ẩn, không ai nói là lỗi.

## 6. Cách làm

1. In bản chữ, đúng thứ tự người chơi gặp:

   ```bash
   SIZE=4 node .claude/skills/tank-rush-guild/scripts/story-bots.cjs dao all 1 v
   ```

2. In các chỗ nối: mỗi mục tiêu đi với câu dẫn tới nó, mỗi chương mở và đóng ra sao.

   ```bash
   node .claude/skills/tank-rush-continuity/scripts/mach.cjs dao
   ```

   Không ghi tên chuyến thì nó soát mọi chuyến, chỉ in chỗ thiếu, thoát 1 nếu còn. `--mo` chỉ in phần mở và đóng. `SIZE=8 ANSWER=0` đổi cỡ đội và câu trả lời. Công cụ thấy được chỗ **không ai nói lý do**; lý do có nghe lọt tai không thì phải đọc.
3. Đọc như người lạ (`reader-panel`): che hết phần dưới, sau mỗi câu tự hỏi *mình đang ở đâu, đang làm gì, vì sao*. Chỗ nào phải lật tài liệu thiết kế mới trả lời được là một lỗ.
4. Sửa thứ tự trước, sửa chữ sau. Nhiều chỗ chỉ cần đổi hai câu cho nhau.
5. Đổi mạch trong game thì đổi cả bản tiểu thuyết và bản thiết kế trong `prototypes/hoi-tho-san/truyen/`. Tiểu thuyết theo đúng thứ tự câu hỏi ở mục 2, chỉ là dài hơi hơn.
6. **Chụp hình đúng lúc câu đó hiện** (`trip-shots.cjs "trip:dao:~Đứng ở mép cửa"`). Đọc chữ thì không thấy được: câu nói "đứng ở mép cửa" mà màn hình đang chiếu bãi cỏ, hay "có người nói vọng ra" mà ô người nói là một mảnh giấy. Cả hai đã xảy ra.
7. Chạy `lines.mjs --check` (`tank-rush-dialogue`), rồi `tests/flight.cjs`: có phần giữ thứ tự mở chương hai, chỗ nối chương hai sang ba.

## 7. Những chỗ đã đứt, và đã vá

| Chỗ | Đứt vì | Vá |
| --- | --- | --- |
| Mở chương hai | Tả người khác trước khi biết mình ở đâu | Thứ tự ở mục 2 |
| Trà hay khăn | Kết luận không có bằng chứng | Nhắc lại lúc ngửi khăn đầu đã nhẹ |
| Khoang hàng | Có mục tiêu mở mà không ai nói vì sao | Trong ảnh có người khiêng cái thùng lên máy bay này |
| Nhảy dù | Hai mươi người ngủ, chương sau đã đứng đủ trên đảo | Gió lùa vào, ai cũng tỉnh, vớ dù dưới ghế |
| Sáo | Hẹn ở chân tháp mà lại đứng ở bến | Hẹn ở bến, gặp ở bến |
| Người Soát Vé về bờ | Đang canh thuyền, tự dưng bấm vé cho mình | Sáo mời, ông xếp hàng cho khách, tới bờ bấm từng người |
| Làng Dưới | Dặn gom gỗ rồi bắt dựng cột | Dựng cột xong mới dặn gom gỗ |
| Bên Kia Gương | Bước vào Hội lộn ngược mà không ai thấy lạ | "Đây là đâu? Cái gì cũng ngược." rồi mới đi tìm người viết |

Bảy sợi dây ở mục 4 gợi ý từ `tance-mang/chinese-webnovel-skills` (MIT), viết lại cho game này.
