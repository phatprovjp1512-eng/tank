---
name: tank-rush-long-mystery
description: Cầu nối cho truyện dài vài tiếng của Tank Rush (nhiệm vụ Bí Mật kiểu Chuyến Bay 07), để người chơi luôn tò mò và không thấy ngắn. Gồm sổ câu hỏi (mở ở đâu, trả lời ở đâu, đẻ ra câu nào), sự thật nhiều lớp, lời giải sai ở giữa, kết giả, nhịp móc câu mỗi vài phút, sơ đồ chìa khoá đọc từ dưới lên, cách làm người xấu có lý do, cách kéo dài mà không độn, và công cụ ước lượng giờ chơi lần đầu. Dùng khi viết hay kéo dài một nhiệm vụ sâu, khi người dùng nói truyện ngắn, dễ đoán, hết bí ẩn, không cuốn, hoặc khi thêm một phần sau cái kết.
---

# Bí ẩn dài mà vẫn cuốn

Chủ dự án muốn: nhiệm vụ Bí Mật chơi **2–3 tiếng** mới hết, "còn nhiều bí ẩn trong đó", tò mò lên cao như các game phiêu lưu kinh dị dài. Đọc `tank-rush-story` trước (luật viết, lời, mạch), rồi quay lại đây.

Skill đọc kèm: `fair-play-mystery` (bí ẩn công bằng, sổ lời hứa), `serial-suspense` (móc câu, lời giải sai), `scene-architecture` (cảnh này kéo cảnh kia), `developmental-editor` (soi cả truyện trước khi sửa câu).

## 1. Cuốn là vì câu hỏi, không vì dài

Người ta chơi tiếp vì **đang có một câu chưa trả lời được**, và tin là câu trả lời có thật. Bốn luật:

1. **Lúc nào cũng có ít nhất ba câu đang mở**: một câu của căn phòng này (vài phút), một câu của phần này (nửa tiếng), một câu của cả truyện.
2. **Trả lời câu nào thì câu đó đẻ ra câu khác.** "Ai cầm đèn ngoài kia?" → "Cơ trưởng" → "Ông ta đi được rồi, sao còn ở lại?". Trả lời mà không đẻ ra gì là chỗ người chơi tắt máy.
3. **Cứ 3–5 phút phải biết thêm một điều**, dù nhỏ. Không có đoạn nào chỉ đi lấy chìa khoá.
4. **Câu trả lời phải làm chuyện cũ đổi nghĩa.** Người cầm đèn đứng lại lâu hơn ở giường Bé Na: lúc đầu thấy sợ, về sau mới hiểu là ông kéo chăn cho con.

## 2. Viết theo thứ tự này

1. **Sự thật trước, bằng gạch đầu dòng, theo giờ.** Ai làm gì lúc mấy giờ, ai biết, ai không biết, ai hiểu lầm. Chưa có bảng này thì chưa viết cảnh nào. Bảng của Chuyến Bay 07 ở `prototypes/hoi-tho-san/truyen/chuyen-bay-07-khach-san.md`.
2. **Người gây chuyện phải có lý.** Ông Lâm không ác: ông giữ cho ngày 7 tháng 7 không hết vì tin hết ngày là mất con. Tự hỏi: nếu mình tin điều người này tin, mình có làm vậy không? Không thì viết lại.
3. **Sổ câu hỏi**: mỗi dòng gồm mã, câu hỏi (đúng giọng người chơi), mở ở đâu, trả lời ở đâu, câu trả lời. Dòng nào thiếu một ô là một lỗ hổng. Trong mã là `ASKS`, người chơi đọc nó trong sổ (phím J).
4. **Lời giải sai ở giữa.** Khoảng nửa truyện, cho đủ manh mối để người chơi tự kết luận sai, và để nhân vật *hành động* theo kết luận đó: ngôi mộ "Na. 7/7" làm ai cũng nghĩ mọi người đã chết. Bằng chứng ngược lại phải mạnh hơn hẳn: bảng nhận dù có đủ hai mươi chữ ký, giờ nhận là sau vụ nổ.
5. **Sơ đồ chìa khoá, đọc từ dưới lên** (mục 4).
6. **Rồi mới tới cảnh và lời.**

## 3. Kết giả và chuyển phần

Một truyện dài cần ít nhất một lần "tưởng là hết". Phần 4 của Chuyến Bay 07: thuyền chở đủ người, cổng mở, nhạc hết. Rồi bảy giờ sáng, đúng cái giường cũ. Luật:

- Kết giả phải **trọn vẹn thật**: ai dừng ở đó vẫn thấy xong một truyện, được thưởng như thường.
- Thứ kéo người chơi đi tiếp là **một thứ sai trong cảnh yên**: Người Soát Vé nằm ngủ trên giường của mình, mà ngoài hành lang vẫn có người cầm đèn.
- Mỗi phần mở bằng một câu hỏi mới và **đổi luật chơi**: phòng kín → máy bay → đảo sinh tồn → tháp và trùm → khách sạn tự khám phá có người đi tuần → đảo bảy năm sau có bình hơi → bay và hạ cánh. Hai phần liền nhau không chơi giống nhau.
- Không ghi "Chương". Người chơi chỉ thấy mắt nhắm lại rồi mở ra ở chỗ khác.

## 4. Chìa khoá và câu đố

Viết từ cửa cuối ngược lên: cửa này cần gì, thứ đó nằm sau cửa nào. Vẽ thành cây trong tài liệu, mỗi dòng một mũi tên.

- **Rẽ nhánh rồi chụm lại**: ở bất cứ lúc nào cũng có 2–4 việc làm được. Kẹt một chỗ thì đi chỗ khác, không ngồi nhìn tường. Chụm lại ở một cửa, rồi mới rẽ tiếp.
- Không chìa nào nằm sau cửa của chính nó. Không thứ gì mất hẳn.
- Câu đố hỏi về **người**, không hỏi về số: mùi nào gọi ai dậy, két khoá bằng ngày nào mà ông ta không được quên. Giải được là hiểu thêm nhân vật.
- Một thứ dùng hai lần thì quý gấp đôi: cái tay quay của chú Bảy lấy từ phần 5, thành thứ ông Lâm tìm suốt bảy năm ở phần 6, và hạ được bánh xe ở phần 8.
- Đánh nhau chen vào giữa, khoá trong một phòng, có lý do trong truyện. Không quá hai trận liền nhau.
- Trùm cuối thua vì **bằng chứng**: mỗi hồi ông ấy nói một điều mình tin, người chơi đưa đúng thứ trong túi để trả lời.

## 5. Kéo dài mà không độn

Được: thêm một lớp sự thật, thêm một người có chuyện riêng dính vào câu hỏi chính, cho nơi cũ một lớp thời gian khác, cho đồ vô dụng một câu kể chuyện.

Không được: đi lại nhiều hơn, quái nhiều máu hơn, bắt lục hết phòng, nói lại điều đã biết bằng câu khác, câu đố không dính tới ai.

Thử bằng một câu: *bỏ đoạn này thì mất câu trả lời nào?* Không mất gì thì bỏ.

## 6. Níu chân tử tế

Níu bằng tò mò: câu hỏi đang mở nằm trong sổ, cảnh dừng đúng lúc vừa có điều lạ, lưu lại được ở bất cứ đâu. Không đếm ngược ép quay lại, không giấu cái kết sau thời gian chờ, không phạt mất đồ khi nghỉ. Truyện hơn một tiếng thì **bắt buộc** lưu giữa chừng (`tank-rush-explore` mục 5).

## 7. Đo

```bash
node .claude/skills/tank-rush-long-mystery/scripts/gio-choi.cjs
```

Bot đi và đánh hết truyện (đo thật), rồi cộng phần bot không làm: đọc chữ, xem đồ ngoài đường chính, tìm bước tiếp theo. Ba kiểu người chơi ở đầu tệp là **giả định**; khi có người thật chơi bấm giờ thì sửa lại số ở đó. Lần đo 25/12/2026: chơi vội 1 giờ 42, chơi thường 2 giờ 46, xem kỹ 3 giờ 53. Nói với chủ dự án thì gọi đúng tên: đây là ước lượng.

Muốn dài thêm thì nhìn cột "bước tìm" và "chữ": thêm bước mà không thêm điều mới biết là độn.

Các bài kiểm khác: `mach.cjs` (mỗi mục tiêu có lý do nói trước), `story-bots.cjs` (đi hết mọi kết), `tests/khach-san.cjs` (mọi câu hỏi đều được trả lời, mọi thứ với tới được, mọi thứ tự đều còn đường).

## 8. Soi trước khi giao

- [ ] Dừng ở bất cứ phút nào, kể ra được ba câu đang mở.
- [ ] Mỗi câu trong sổ có chỗ mở và chỗ trả lời; câu trả lời dựa vào thứ người chơi đã cầm hoặc đã đọc.
- [ ] Người chơi tinh ý đoán ra được sớm một nửa sự thật, không đoán ra hết.
- [ ] Đọc lại từ đầu sau khi biết kết: mọi cảnh cũ vẫn đúng, vài cảnh đổi nghĩa.
- [ ] Không ai giấu điều mình biết chỉ để kéo dài. Ai chưa nói thì phải có lý do: ngủ, sợ, chưa ai hỏi, không dám nghe tiếp.
- [ ] Mỗi nhân vật xuất hiện đều có một việc ở cuối truyện.

## 9. Bẫy đã dính

- Hai người biết hai nửa sự thật mà ở cạnh nhau bảy năm không nói: người đọc sẽ hỏi vì sao. Phải trả lời ngay trong cảnh ("Tôi thấy đèn, tưởng người của hãng bay đi canh, nên tắt đèn ngồi im").
- Mốc giờ lệch nhau giữa tờ giấy và câu nói. Giữ một bảng giờ duy nhất, mọi tờ giấy chép từ đó.
- Tờ giấy có tên hình mà hình không có: người chơi mở ra thấy trống. `tests/flight.cjs` giờ bắt lỗi này.
- Người chơi vào phòng trước khi biết vì sao phải vào: câu mở phải nghe được *trước* cửa, không phải sau.
