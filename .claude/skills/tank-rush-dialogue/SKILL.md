---
name: tank-rush-dialogue
description: Cầu nối cho mọi câu nói trong Tank Rush, gồm lời Cô Mận đọc việc, người trong Hội, thoại từng chuyến, câu trùm la lên, thông báo, kết truyện. Có bảng giọng của từng nhân vật, danh sách dấu hiệu cringe kèm câu trước và sau khi sửa, luật độ dài, và công cụ bóc mọi câu nói ra khỏi mã để đọc liền một mạch và tự soát. Dùng khi viết hay sửa bất cứ chữ nào nhân vật nói, thêm nhân vật mới, hoặc khi người dùng nói thoại cringe, sến, giả, trẻ con, ai nói cũng giống ai.
---

# Tank Rush: lời nói

Chủ dự án từng chê thẳng: nhân vật "nói chuyện khá cringe", nhất là người giao việc. Skill này ghi lại vì sao nó cringe, và cách viết để không lặp lại.

## 1. Skill nào cho việc gì

| Việc | Skill | Lấy gì ở đó |
| --- | --- | --- |
| Tìm câu nghe như máy viết, câu chốt làm dáng, câu giả sâu sắc bằng tiếng Việt | `viet-nhu-nguoi` | `references/patterns.md` (danh mục dấu hiệu), `references/spoken.md` (lời nói), `references/chat-region.md` (tiếng miền). Đừng rắc từ đệm để "cho giống người" |
| Ai nói cũng giống ai, thoại cứng, giảng giải, nói toạc cảm xúc | `dialogue` | Sáu bệnh D1–D6, mỗi bệnh có câu hỏi để tự khám |
| Một câu phải làm được việc gì | `dialogue-craft` | Người nói muốn gì, cái gì cản; cảnh chạy được không cần lời thì bớt lời |
| Câu đùa không buồn cười | `joke-engineering` | Đùa bị giải thích, đùa gắn thêm vào cuối câu |
| Nhân vật, câu nói theo khuôn | `cliche-transcendence` | Liệt kê khuôn trước, rồi mới tìm cách khác |
| Tìm giọng của người mới | `character-sim` | Cho người đó nói vài tình huống trước khi viết vào game |
| Văn kể, cảnh, nhịp | `creative-writing-craft`, `writing-principles` | `resources/dialogue.md`, `resources/ai-tells.md` |
| Câu đúng mà đứng sai chỗ: chưa biết mình ở đâu đã tả chi tiết, việc mới không ai nói vì sao | `tank-rush-continuity` | Sửa thứ tự trước, sửa chữ sau |
| Cốt truyện, manh mối, từng phần | `tank-rush-story` | Lời là bước cuối: chuyện chưa vững thì sửa lời không cứu được |

## 2. Luật cứng

- Tối đa hai câu ngắn, **không quá 125 chữ cái** (`tests/ties.cjs`, `tests/flight.cjs`, `tests/tau.cjs` đếm). Lời người giao việc, câu kết, sổ mối nối được dài hơn.
- Không đổi dữ kiện khi sửa lời: con số, tên, manh mối, đường nối trong `the-gioi.md`.
- Số người đi thay đổi từ 1 tới 8: dùng `{một người|nhiều người}`, `{n}`, `{N}`, `t.so(k)`; hai ngoặc không lồng nhau.
- Một câu đổi thì tìm nó ở `tests/`, ở `trip-shots.cjs` (chữ sau dấu `~`), ở truyện chữ và README.

## 3. Dấu hiệu cringe

Đây là những thứ thật sự đã có trong game và đã bỏ.

| Dấu hiệu | Trước | Sau | Vì sao |
| --- | --- | --- | --- |
| **Người lớn làm nũng** | "Hãng tàu gửi thưởng nè. Em ăn trước một miếng rồi nha." | "Hãng Hải Âu trả đủ tiền, gửi kèm nửa ổ bánh kem. Tôi để trên bàn cho cả Hội." | Người giữ sổ việc nguy hiểm mà nói như đang xin quà thì không ai tin việc đó nguy hiểm |
| **Rắc từ đệm** (nha, nè, nghen, ghê, hổng, lận) | "Tụi nó chạy hết trơn, sáu con!" | "Quay lại thì sáu con vịt chạy hết rồi." | Tiếng miền nằm ở cách xếp câu ("mà", "hồi hôm", "tui"), không nằm ở đuôi câu |
| **Câu nào cũng gắn một cú chốt** | "Sai chính tả chín chỗ, em đếm rồi." | "Sai chính tả chín chỗ, nhưng đọc hiểu được." | Mười người cùng chốt kiểu đó là một người nói mười lần. Cho nhiều câu chỉ báo tin rồi thôi |
| **Câu nghe ngầu, giả sâu sắc** | "Ném đi thì nó tự về. Người thì tôi không dám chắc." | "Ném trượt cũng chưa sao. Lúc bay về nó cắt thêm một lượt." | Thay bằng điều người đó biết về nghề của mình |
| **Khẩu hiệu** | "Nổ là tính năng, không phải lỗi." | "Bốn quả một băng, chạm là nổ. Quái đứng chùm thì trúng hết." | Câu chép từ mạng |
| **Con nít giả** | "Bé to rồi nè! Đứng sau lưng Bé đi!" | "Em lớn rồi. Để em đi trước cho." | Trẻ con thật nói thẳng điều mình muốn. Không tự gọi mình là "Bé" |
| **Giật mình, ngập ngừng cho có** | "Khoan… C.N. là Cá Nóc hả?!" | "“Người nhận sẽ tự tới lấy.” …C.N. là Cá Nóc." | Dấu lửng chỉ dùng khi có người thật sự bị ngắt, kiệt sức, hoặc lỡ lời |
| **Người chơi tự đóng vai hề** | "Thơm quá, đói bụng quá." | "Nóng lại rồi. Đi tiếp thôi." | "Bạn" là người đang cầm máy: chỉ nói điều người đó cũng thấy |
| **Giảng ra cảm xúc, ý nghĩa** | "Em đọc hết, cho tụi nó đỡ buồn. Buồn nhiều quá là nó dâng lên." | "Lá nào tôi cũng đọc. Dồn nhiều quá thì nó dâng lên bên đó, thành sương." | Việc họ làm đã nói đủ |
| **Kết bài sến** | "Không ai nói gì, mà vui." | "Ông Sáu rửa tô, bỏ vào đó một con ốc biển." | Dừng ở một hành động nhìn thấy được |
| **Kẻ xấu nói ngớ ngẩn** | "Đường này của tao, cây này tao trồng! …Tao trồng cho nó đổ!" | "Cây này tụi tao đốn. Muốn qua thì trả tiền." | Cướp phải đáng để đánh |

| **Nói tắt, người chơi phải đoán** | "Ô đó chưa ai bấm." · "Quý khách rời giường. Bấm một lỗ." · "Việc thật: về được tới nhà." | "Ô “Tới nơi” còn nguyên. Vậy là vé này chưa ai dùng." · "Phát hiện có kẻ rời giường!" · "Nhiệm vụ Bí Mật: về được tới nhà." | Chủ dự án: "câu này không có nghĩa", "bấm một lỗ ko có ý nghĩa gì". Người chơi mới gặp lần đầu, không biết luật trong đầu mình |
| **Tả cảnh như nhà thơ** | "Biển xanh, nắng vàng. Sóng đứng yên." | "Cái gì đây? Đây có phải là cửa sổ đâu." | Người thật thấy chuyện lạ thì **phản ứng**, rồi mới nói lạ chỗ nào |
| **Lời dặn quá cụ thể** | "Trà sắp tới. Đừng uống trà." | "Hãy cẩn thận với hắn!" | Nói hết thì hết bí ẩn, lại thành buồn cười. Để nhân vật hỏi "đang nói tới ai vậy?", rồi cho họ tự nối về sau ("Có lẽ tờ giấy đó nói tới tên này") |

**Giọng chủ dự án thích** (rút từ những câu tự tay viết lại): câu đủ chủ ngữ, nói rõ chuyện gì đang xảy ra; đoán thì có "hình như", "có lẽ"; hoảng thì kêu lên ("kìa, chạy đi!"); một việc xảy ra từng nhịp chứ không dồn vào một câu ("Ngoài hành lang có tiếng động." … "Hình như tiếng đó dừng lại rồi."). Câu nào chủ dự án đưa sẵn chữ thì dùng đúng chữ đó, chỉ sửa chính tả và tách câu cho vừa khung.

Giữ lại câu đùa **đến từ tình huống**: cái thùng "đồ khô" mà ngáy; Người Lạc Đường cầm ngược bản đồ mười hai năm; Cô Mận ghi vào sổ "hàng khô, thất lạc dọc đường". Người nói không biết mình đang buồn cười.

## 3b. Chủ dự án sửa câu như thế nào

Đọc bảng này trước khi viết câu nào. Cột phải là chữ của chính chủ dự án (hoặc sát ý). Đây là mẫu, hơn mọi luật khác trong tệp này.

| Câu cũ | Chủ dự án sửa thành | Rút ra |
| --- | --- | --- |
| "Góc vé có một ô tròn ghi “Tới nơi”. Ô đó chưa ai bấm." | "Ô đó chưa ai bấm là gì? Câu này không có nghĩa." | Câu chỉ có nghĩa với người đã biết truyện thì bỏ, hoặc nói rõ ra |
| "Biển xanh, nắng vàng. Sóng đứng yên." | "Đây chỉ là tranh sáp màu dán lên tường gạch thôi mà? Phòng này không có cửa sổ, có gì đó rất kì." | Nói **nó là cái gì** trước, rồi nó lạ ở chỗ nào. Không tả kiểu thơ |
| "Việc này dễ…" | "Nhiệm vụ cấp B này dễ nhỉ, ghi xong phiếu là xuống chờ máy bay được rồi." | Câu đủ chủ ngữ, có việc cụ thể sắp làm |
| "Đừng uống trà." | "Hãy cẩn thận với hắn!" rồi "Tờ giấy này đang nói tới ai vậy?" | Lời cảnh báo mở ra một câu hỏi, không chỉ đường |
| "Đèn tắt hết rồi…" | "Ngoài hành lang có tiếng động, rồi thêm một lần nữa. Hình như tiếng đó dừng lại rồi." | Kể đúng thứ nghe thấy, theo thứ tự |
| "Nhưng tên đó khoá cửa rồi." | "Lúc nãy có tiếng cạch, có lẽ cánh cửa đã bị tên đó khoá rồi." | Muốn đoán thì nối với một điều vừa nghe, vừa thấy; dùng "có lẽ, hình như" |
| "Mình chỉ định đi chơi thôi mà." | "Mình muốn về nhà, mình chỉ muốn kiếm thêm một ít vật phẩm thôi mà." | Lý do thật của nhân vật |
| "Quý khách rời giường. Bấm một lỗ." | "Phát hiện có kẻ rời giường!" | Bỏ chi tiết riêng của truyện mà lúc đó chưa ai hiểu |
| "Có người bế mình ra xe." | "Có người đang bế mình, nhưng mình không cử động được, phải làm gì đây?" | Có chuyện gì, mình thấy sao, giờ làm gì |
| "Có con mắt!" (cả nhóm có dấu `!`) | Chỉ người nhìn có dấu `!`, và người đó bị đẩy lùi ra | Diễn bằng động tác của đúng một người |

| Người lạ trên xe: "Sao ai cũng ở đây hết vậy?" | "Các người là ai vậy?" | Chưa quen thì nói như chưa quen: hỏi là ai, xưng "tôi", ô tên ghi "Hành Khách" cho tới lúc họ tự nói tên |
| "Người đó là tôi." (giành chỉ huy) | "Hãy để tôi làm người đó." | Xin vai chứ không tự phong |
| "Số của tôi là số 52." | "Tôi bị bệnh nặng, không còn di chuyển được, đang nằm chờ khám bệnh thì ngủ gục." | Chi tiết phải cho biết người đó đang khổ chuyện gì, không phải một con số vô nghĩa |
| "Tôi phải về trước khi nó dậy." | "Tôi phải về nấu cho nó ăn." | Lý do là một việc phải làm, ai nghe cũng hiểu |
| "Bác tài không trả lời, chỉ đưa tay chỉ lên cái bảng." | Không có bác tài, xe tự chạy | Trước khi viết, hỏi: người thật ở đó sẽ làm gì? Mười ba người đang sợ thì sẽ xúm vào người lái xe |
| "Đó không phải người đâu. Út, lấy súng ra!" ở ngay trên xe | Trên xe an toàn, tới nơi mới có quái, súng tự nhặt | Đừng cho đồ, cho đánh trước khi truyện có lý do |
| Tấm ảnh hai anh em treo sẵn trên tàu | Khoang hai giường nằm, ảnh cất trong ba lô, bóng người ở toa cuối, dụi mắt thì mất | Đồ trong phòng phải là đồ có thật ở nơi đó |

Bản kiểm tra ngày 25/12 gọt thêm vài câu trong bảng, chủ dự án bảo sửa: bỏ chữ "kỳ lạ" lặp lại trong cùng một cảnh; "thôi mà?" thành "thôi mà!" vì đó không phải câu hỏi; "chúng ta" thành "tụi mình" khi nói với bạn; "vật phẩm" thành đúng tên món trong game (Đồng Cổ). Loa và giấy in của hãng bay vẫn nói "chúng ta", "quý khách". Máy bộ đàm luôn viết "A lô".

Tóm lại, năm câu để tự hỏi: Người chưa biết gì đọc có hiểu không? Có chủ ngữ chưa? Đã nói nó là cái gì chưa? Có nối với điều vừa xảy ra không? Có đang giấu nghĩa cho nghe hay không? Câu cụt hai ba chữ đứng cạnh nhau ("Trống trơn. Không ai." ) gần như luôn phải nối lại thành một câu.

## 4. Bảng giọng

Đọc liền một mạch mọi câu của một người (`--who=`). Che tên đi mà vẫn đoán ra ai thì đạt.

| Ai | Xưng hô | Cách nói | Không bao giờ |
| --- | --- | --- | --- |
| **Cô Mận** (`man`) | tôi – bạn, mấy bạn; riêng với Nam và Út: cô – hai đứa | Giữ sổ việc nhiều năm. Nói gọn, đúng: ai nhờ, mất gì, mấy người, nguy hiểm chỗ nào. Buồn cười vì cô ghi đúng y như nghe được. Lo cho ai thì làm một việc ("tôi ngồi ở bàn này tới khi mấy bạn về đủ"), không nói là lo | Em, nha, nè, ghê, khoe, làm mặt giận |
| **Mận Bên Kia** (`manx`) | tôi – bạn | Cùng một người, cùng câu mở đầu, nhưng bảy ngàn ngày chưa ai trả lời: lịch sự, chậm hơn, nói về thư và giờ giấc | Than cô đơn |
| Bà Hai (`chu`, `bahai`) | tôi – cậu; với Nam và Út: bà – con | Chủ quán, cộc, thực tế, nói tới cơm và tiền | Triết lý |
| Cô Thợ Rèn (`tho`) | tôi | Ít chữ nhất. Chuyện lửa, chuyện rèn | Kể tâm sự |
| Bác Bếp (`bep`) | tôi | Món ăn được gì, mất gì | |
| Cụ Rùa (`rua`) | ta – cậu, con | Chậm, hay quên, nhớ đúng một người. Không phân bua | "Rùa già này…" |
| Chú Tư (`chutu`) | tui – cậu; với Nam và Út: tui – hai đứa | Người chở hàng miền Nam, nói thật, ngại rắc rối | "nghen", "đó nghen" ở cuối câu |
| Ông Sáu (`ong`) | ta – cậu | Bốn mươi năm một mình: ngắn, để ý thuyền và đèn | |
| Trưởng Làng (`truonglang`) | tôi | Mệt, tính bằng rào và nợ | |
| Bé Tí, Bé Nhớt, Thằng Bé Chăn Thú | em, con | Nói thẳng, câu ngắn, hay đúng | Tự gọi mình là "Bé", nói ngọng |
| Thuyền Phó (`thuytruong`) | tôi | Đếm. Mọi chuyện quy ra số trái dâu | |
| Cá Nóc (`noc`) | tao – mày, tụi bay | Cộc, không quen được cho | Khóc nhè |
| Bà Cụ Đan Len (`bacu`) | bà – con | Từng làm thuyền trưởng: nhẹ nhưng ra lệnh | |
| Sáo (`sao`) | tôi – bạn | Bảy năm không ai nghe: nói thẳng, có lỗi thì nhận | Kêu gọi thương hại |
| Người Soát Vé, các loa | tôi – quý khách | Đúng quy định, lịch sự tới lạnh | Cười |
| Cơ trưởng Lâm (`lam`; lúc cầm đèn là `camdenn`) | tôi – quý khách; với Na: ba – con; với Bà Ngoại: con – má (có “dạ”); với đội về sau: tôi – mấy bạn | Nói như thông báo trên máy bay, kể cả lúc đau: việc, giờ, con số. Càng sợ thì càng lịch sự | Than thân, đe dọa, giảng giải |
| Bé Na (`bena`) | con – ba, bà; với bạn: con – bạn | Kể đúng thứ con bé thấy, hỏi câu người lớn không trả lời được | Gọi mình là "Bé", nói ngọng |
| Bà Ngoại (`bangoai`) | tui; với Bé Na: bà – con; với ông Lâm: má – con | Lo ăn, lo ấm, bênh thằng rể mà cũng nói thẳng tật của nó | Trách móc dài dòng |
| Chú Bảy (`bay`) | tôi – bạn | Thợ máy: nói bằng thứ tự việc phải làm, dầu trước rồi nước | Kể lể |
| Tín, Thu (`nhabao`), Phát, Quý | tôi – bạn | Mỗi người một nghề, nói gì cũng dính nghề: hợp đồng, câu hỏi, tấm ảnh, chai dầu | Nói giống nhau |
| Trùm (`vuanhot`, `nhen`, `cua`, `lo`, `nghelon`, `tuong`) | ta | La lên đúng cái nó đang muốn: chật, nóng, giữ con, canh cửa | Dọa suông |
| Lời kể (`ke`; không tên, không khung: chữ chạy thẳng trên hình như phụ đề) | không xưng; gọi người chơi là “bạn”, cả đội là “cả nhóm”; ở mở đầu gọi “hai anh em”, “Anh Hai”, “Út” | Ở ngoài câu chuyện. Chỉ kể thứ ai cũng thấy, cũng nghe được, thời gian trôi, và người không nói được thì đang làm gì. Câu bình thường, đủ chủ ngữ | Đoán, giải thích ý nghĩa, kể cảm xúc giùm, mách phải làm gì, nói “mình” |
| Bạn (`toi`), đồng đội (`ban`) | mình | Tả đúng thứ trước mắt rồi rút một bước | Giật mình, đùa, khen |
| Tám tướng (`red` … `chakram`) | tôi; Lao Thủ với Nam và Út: anh – hai đứa | Nói về nghề của mình, câu nào người mới cũng học được một mẹo | Câu ngầu |
| Nam, tức Anh Hai (`anh`; ở mở đầu và trong quán ô tên ghi “Nam”) | anh – em, gọi "Út"; với cô chú, bà: con, tụi con | Hai mươi bốn tuổi. Nói ngắn, lo ăn lo đường về. Chuyện khó thì lảng ("Ừ, giống. Đi thôi em.") rồi tự quay lại | Lên giọng dạy đời, giải thích mình thấy gì |
| Út (`ut`) | em – anh Hai; với cô chú, bà: con, tụi con | Để ý chi tiết nhỏ, nói thẳng thứ mình thấy ("Anh có nhìn đâu."), hỏi một câu rồi im | Nhõng nhẽo, đoán hộ người chơi |
| Bia Đá (`bia`) | không xưng | Luật của Hầm Nhập Môn khắc từ xưa: trong hầm có gì, làm sao thì cửa mở. Mỗi câu một điều | Doạ, đánh đố |
| Chữ Trên Vách (`vach` nét đứng, người chồng; `vachma` nét nghiêng, người vợ; trên thẻ là `the`, trên cột đèn là `cot`, `cotma`) | tụi tôi | Hai người giữ đèn viết cho người tới sau. Dòng trên là lời dặn dùng được ngay; dòng dưới là chuyện của họ, kể đúng một việc đã làm | Dặn dò triết lý, kể khổ, nói thẳng mình là ai |
| Chú Vinh (`vinh`; lúc chưa thấy mặt là `tiengdat`, `tienggo`) | chú – con, hai đứa; với vợ: anh – em; gọi vợ là "bả" | Bán hàng ở chợ đêm. Kể đúng việc theo thứ tự, tay lúc nào cũng làm gì đó cho vợ con | Than thân, cảm ơn dài dòng |
| Cô Hiền (`hien`) | cô – con; với chồng: em – anh; với Ngân: má | Mở mắt ra là hỏi con | Tự trách bằng câu to tát |
| Ngân (`bengan`) | con – ba má | Con của Vinh với Hiền, ở nhà đợi. Nói đúng thứ con bé đang cần | Nói ngọng |
| Nam lúc nhỏ (`namnho`, `namlon`) | con – ba má, ngoại; anh – em | Mười hai tuổi thì trả lời liền, hay giấu chuyện đáng lo. Lớn lên thì hứa ít, làm trước nói sau | Nói như người lớn triết lý |
| Út lúc nhỏ (`utnho` năm tuổi, `utlop`, `utmuoimot` mười một) | con – ba má, ngoại; em – anh, Hai | Đòi thẳng, hỏi thẳng, nhớ dai chuyện nhỏ | Nói ngọng |
| Ba, tên Phước (`bap`) | ba – con, Hai, Út; với vợ: em; với khách: chú | Nói bằng việc của tay: cúi thấp xuống, để đây mai ba làm. Giỡn một câu rồi quay lại làm tiếp | Dạy đời |
| Má, tên Hạnh (`mah`) | má – con, Hai, Út; với người mắc kẹt: cô – em, con | Lo cái trước mắt: rửa tay, ăn cơm, băng vết trầy. Không hứa suông | Khóc, từ biệt |
| Ngoại (`ngoai`) | ngoại – con; với Phước, Hạnh: má – con | Hỏi thẳng câu khó, rồi lo cho ăn. Một câu một chuyện | Trách dài |
| Chú Thợ Ảnh (`thoanh`) | chú – con | Nghề ảnh: phóng bự, nhìn cho ra người | |
| Mận mười chín tuổi (`mantre`) | em – anh, chị, cô | Sợ mà vẫn hỏi cho rõ. Lớn lên thành người giữ sổ | Nói giọng cô tiếp tân |
| Người giữ đèn (`giuden`) | theo lời người đó | Chỉ nghe tiếng, chưa biết là ai | Xưng tên |
| Thẻ của Hội (`thehoi`), Sổ chuyến (`sochuyen`), bảng cửa (`bangcua`) | không xưng | Đúng chữ ghi: tên, giờ, số người, kết quả. Không giải thích | Nhận xét, an ủi |
| Chị Thảo (`hanh`; đừng gọi Hạnh, đó là tên má) | chị – em | Kế toán: đọc kỹ, đếm, hay lo cho mẹ | |
| Bà Năm (`banam`) | bà – con | Bán vé số, dặn điều kiêng ở quê, lo người khác đói | |
| Khoa (`khoa`) | mình – bạn; với cô Oanh: con – má | Câu ngắn, né chuyện của má tới khi nói ra được | |
| Chú Thành (`thanh`) | tôi | Bảo vệ hai mươi năm, thích ra lệnh, sợ thì nói to hơn | |
| Tú (`tu`) | tui – chị, bạn | Giao hàng, giỡn nhẹ, lo gói hàng, tốt bụng | |
| Ông Đeo Cà Vạt (`cavat`) | tôi | Vội, chuyện gì cũng quy ra giờ họp | |
| Chị Đắp Mền (`men`) | tôi – mấy người, hai em; với Đậu: cô – con | Mệt, bình thản, biết luật trên xe. Quên gần hết chuyện của mình; tới bến nhớ ra Đậu thì nói nhanh hơn, tự trách | Doạ người mới |
| Hành Khách (`hka` … `hkd`, và ai chưa nói tên) | tôi | Mỗi người lo đúng một chuyện ở nhà: con chưa ăn, bệnh chưa khám | Nói như đã quen nhau |
| Cô Dạ Oanh; Kẻ Nhại (`nhai`) | Kẻ Nhại chỉ nói lại câu đã nghe, nguyên văn; cô Oanh: tôi, với Khoa: má – con | Giọng nghề y tá: thưa liền, nhẹ, rõ | Kẻ Nhại không bao giờ có câu mới |
| Bé Đậu (`dau`) | con – anh chị | Bảy tuổi, kể đúng thứ mình thấy | Nói ngọng |
| Cô Ký Lục (`kyluc`) | tôi – hai em | Câu nào cũng có con số hoặc điều luật | |
| Người Gác Cổng (`gac`) | tôi – hai đứa | Hỏi như khám xét, sợ cho bốn mươi người trong nhà | |
| Lái Buôn Sương (`laibuon`) | tôi – hai cô cậu | Mời mua, trả giá, không bao giờ giận | |
| Khách Áo Xám (`xam`) | tôi – hai người | Lịch sự, giục ký | |
| Dì Ba Cháo (`dichao`) | dì – con | Chuyện gì cũng quay về bữa ăn | |
| Vong Âm, Tiếng Gọi Bên Kia Sông (`tiengden`) | theo đúng người đang gọi | Câu người nhà nói ở cửa, trong bếp | Câu bí hiểm |
| *Nháp, chưa vào game (`kich-ban-tieng-go-thu-hai.md`):* Má; lúc trùm áo mưa là Người Cầm Đèn | với người lạ: cô – con, mấy cô cậu; với con: má – con | Lo trước, hỏi trước: có ăn chưa, có lạc không. Một câu một việc | Than, kể khổ, nói mình nhớ con |
| Ba; lúc trùm áo mưa là Người Chống Sào | với người lạ: tui – cậu; với con: ba – con | Nói bằng việc của tay: đo, khắc, chống sào. Vui thì cười, không nói | Dạy đời |
| Kẻ Giả Ngủ, rồi Thằng Nhỏ | không xưng; lúc thua thì em – anh | Câu của đứa tám tuổi dỗ em ngủ: ngắn, chắc như người lớn dặn | Doạ, nói bí hiểm, nhại lại người khác (đó là Kẻ Nhại) |
| Cô Lụa | tui – không gọi ai | Bán cá: lo cá ươn trước rồi mới lo mình | |
| Bác Trụ | tôi – cậu | Thợ săn đời trước: nói về cái khiên như nói về một người quen | Khoe chuyện xưa |
| Anh Thức | tôi – mấy bạn | Người chép luật: chỉ lo tấm bảng viết xong chưa | Biết là tên mình buồn cười |

**Câu nào của ai: người dẫn hay nhân vật?** Chủ dự án: “ở một số câu nên có người dẫn truyện”. Câu chỉ tả cảnh, tả việc người khác đang làm, hay báo thời gian trôi qua thì giao cho `ke`. Câu có phản ứng, thắc mắc, đoán, rủ nhau làm gì thì để nhân vật nói. Đang đánh nhau, đang bị đuổi thì không có người dẫn (chen vào là mất nhịp). Hai câu người dẫn không đứng liền nhau; cả cảnh khoảng một, hai câu là vừa. Trên hình, lời kể **không có tên và không có khung**: chữ chạy ra từng chữ ở mép dưới khung hình như phụ đề của game lớn (`#tale.ke` trong `dist/style.css`), nên câu kể phải đọc được một mình, không cần biết ai nói.

Thêm nhân vật: thêm một dòng ở đây **trước** khi viết câu đầu tiên. Không tả được người đó khác những người trên chỗ nào thì chưa cần người đó.

## 5. Cách làm

1. Đọc cả cảnh, ghi mỗi câu **làm việc gì** (báo tin, xin, giấu, ra lệnh, cho manh mối). Câu không làm gì thì xoá, đừng sửa.
2. Viết lại câu đó như người ấy nói với đồng nghiệp trong một ngày làm việc bình thường.
3. Đọc to. Vấp chỗ nào sửa chỗ đó. Bỏ từ cuối câu thử: nghĩa không đổi thì bỏ luôn.
4. Đọc liền mọi câu của người đó, rồi đọc liền cả cảnh: hai câu cạnh nhau không cùng kiểu kết.
5. `--check`, rồi cho bot chạy cả chuyến và đọc như người chơi sẽ thấy.

```bash
node .claude/skills/tank-rush-dialogue/scripts/lines.mjs --who=man
```

```bash
node .claude/skills/tank-rush-dialogue/scripts/lines.mjs --check
```

Báo "PHẢI SỬA" (thoát 1: từ đệm làm nũng, giọng con nít giả, dấu chồng, mốt trên mạng, Cô Mận xưng em) và "ĐỌC LẠI" (dấu lửng, chốt đối lập). Chữ trong “ngoặc” được bỏ qua: đó là lời trên vé, trên bảng. Câu do chính chủ dự án viết mà có dấu hiệu ở mục 3 ("nè", "Ủa") thì chép nguyên văn vào `cau-chu-du-an.txt` cạnh tệp này, công cụ sẽ để yên; câu tự viết thì không được ghi vào đó. `tests/ties.cjs` chạy phần "phải sửa".

```bash
node .claude/skills/tank-rush-dialogue/scripts/lines.mjs --voices
```

Mỗi người một hàng: câu dài bao nhiêu, hay la, hay bỏ lửng, hay hỏi. Hai người giống hệt nhau ở cả ba cột thì đọc lại hai người đó.

```bash
node .claude/skills/tank-rush-guild/scripts/trip-bots.cjs lang 4 1 v
```

Cả chuyến đọc như kịch bản, đúng thứ tự người chơi thấy. Các cỡ đội và lựa chọn khác: skill `tank-rush-guild`.

**Đọc kèm hình.** Sau khi `bundle.cjs`, công cụ này cho bot đi hết các ngã rẽ trong trình duyệt và chụp mỗi câu mới một tấm, đúng thứ tự người chơi gặp:

```bash
NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-dialogue/scripts/line-shots.cjs <thư mục> dao:1 xe quan
NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-dialogue/scripts/line-shots.cjs <thư mục> nhapmon mo   # phần mở đầu (nhapmon:0 … nhapmon:3 là từng phần), rồi Chuyến Xe Không Điểm Đến, cả hai vai
NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-dialogue/scripts/line-shots.cjs <thư mục 2> dao:5 --seed=3 --known=<thư mục>   # đi đường khác, chỉ chụp câu thư mục kia chưa có
```

Mỗi việc một thư mục hình và một tệp `<việc>.json` (số thứ tự, phần, loại, ai nói, câu, các câu trả lời, đồng hồ, mục tiêu lúc đó). Không ghi việc nào thì chụp hết, khoảng 6 phút. Đây là cách duy nhất bắt được câu nói một đằng, hình một nẻo.

## 6. Chữ nằm ở đâu

| Tệp trong `dist/` | Chữ |
| --- | --- |
| `quests.js` | Cô Mận đọc việc (`say`), tờ việc (`text`, `hint`, `todo`), câu đón về (`BACK`), sổ mối nối (`THREADS`), đồ trên kệ (`KEEP`) |
| `camp.js` | Người trong quán (`NEWS` nói một lần, `TALK` nói xoay vòng), rủ đi và cho về (`JOIN`, `STAY`), người còn vắng (`MISSING`) |
| `camp-ui.js`, `app.js` | Cô Mận ở bàn và ở cổng, câu khi về tay không (`FAIL`), thông báo |
| `tales-light.js`, `tales.js`, `hunts.js`, `flight.js` | Thoại từng chuyến |
| `trek.js`, `bosses.js` | Trùm la trong lúc đánh, danh xưng của trùm |
