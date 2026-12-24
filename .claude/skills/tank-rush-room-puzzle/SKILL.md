---
name: tank-rush-room-puzzle
description: Cầu nối cho mọi chỗ người chơi phải tự tìm, tự mở, tự đoán trong Tank Rush, như Phòng Số 4 (lục đồ, cạy cửa), ổ khoá bốn số, manh mối rải trên đảo, giếng và gốc cây của Cụ Rùa. Nói rõ luật "không chỉ đường, đồ dùng được thì viền vàng và hiện nút", cách giấu đồ sao cho kĩ mà vẫn dễ tìm, cách đặt đồ vô dụng cho vui mà không lừa người chơi, cách báo đủ thông tin bằng lời kể thay cho mũi tên, và cách đo xem người chơi có kẹt không. Dùng khi thêm hay sửa một căn phòng để lục, một câu đố, một ổ khoá, một chỗ giấu đồ, hoặc khi người dùng nói game chỉ dẫn quá nhiều, tìm chán, tìm không ra, câu đố vô lý.
---

# Tự tìm, tự mở, tự đoán

Chủ dự án đã nói hai lần: **"xoá mấy cái gợi ý đi, cho người chơi tự tìm"**, "đây là hành trình của người chơi chứ đừng hướng dẫn hết", "giấu nó kĩ xíu, đừng lộ quá nhưng vẫn dễ tìm".

## 1. Luật không được phá

1. **Không** mũi tên, vòng tròn dưới đất, chữ "10 bước", dòng "Mách", dòng nói đồ nằm ở đâu. Mục tiêu ghi *việc phải làm*, không ghi *chỗ phải tới*: "Tìm thứ gì đó cạy được cửa", không phải "Lục tủ áo".
2. Đứng gần thứ dùng được thì **chính vật đó** viền vàng và hiện nút E. Khai `lit` trong `t.put` / `t.use`: tên loại vật trong phòng, loại người, hoặc một mục của `litPaint` (`dist/flight-art.js`) nếu vật vẽ liền vào tường. Thứ gì không dùng được thì không bao giờ sáng.
3. Mọi vật dùng được phải trông khác nền: có nắm cửa, có ngăn kéo, có đồ thò ra. Hai chiếc tủ vẽ giống nhau thì hoặc mở được cả hai, hoặc không mở được cái nào.
4. Lời kể phải cho đủ dữ kiện **trước** khi hỏi. Ổ khoá 18:06: đồng hồ trên máy bay, loa, nhật ký bay và tấm thẻ đều nói tới giờ đó. Không câu đố nào cần kiến thức ở ngoài game.
5. Chìa khoá không bao giờ nằm sau chính cánh cửa nó mở.
6. Tìm ra thứ cần rồi thì **bỏ qua được** phần còn lại. Không bắt lục cho hết.
7. Sai thì mất một chút (thời gian, một lỗ trên vé), không mất hết. Sai xong phải biết vì sao sai.

## 2. Đồ vô dụng: cho vui, không để lừa

Đồ vô dụng làm căn phòng giống phòng thật và làm món cần tìm quý hơn. Nó hỏng khi trông như một câu đố khác.

- Một câu ngắn, kể một chuyện nhỏ hoặc gây cười: "Có chìa khoá, mà bằng nhựa. Đồ chơi con nít."
- Không có số, không có ký hiệu, không có hình lạ nếu chúng không dùng vào đâu. Có số thì người chơi sẽ chép lại và đem đi thử.
- Món nào *có vẻ* cạy được cửa (cái muỗng, móc áo) thì cho thử thật: ra cửa bấm E, nó gãy, có câu riêng. Người chơi nghĩ ra cách thì game phải trả lời.
- Vài món vẫn chở chuyện: bảy vạch khắc ở chân giường, hộp sữa hết hạn 7 tháng 7. Ai để ý thì lát nữa hiểu sớm hơn, không để ý vẫn chơi được.

## 3. Giấu sao cho vừa

- 10 tới 20 chỗ lục trong một phòng rộng hai màn hình, mỗi chỗ mất 0,5 giây. Ít hơn thì thành danh sách việc, nhiều hơn thì thành làm công.
- Món cần tìm nằm ở **một trong bốn chỗ**, chọn lại mỗi lượt, và không bao giờ ở hai chỗ đầu tiên người chơi mở: mở phát được ngay là ăn may, không phải tìm.
- Càng đi xa cửa càng khó thấy, nhưng luôn trong ánh sáng. Ánh đèn là cách dẫn mắt duy nhất được phép.
- Đồng đội nhắc bằng **thời gian**, không nhắc chỗ: giây 14 "Nhanh lên", giây 34 "Lục cả phòng luôn đi", giây 120 "Còn chỗ nào mình chưa lục không?".
- Chơi đông thì chia nhau lục: ai mở thì người đó nói (`t.pop(by, …)`), món cần tìm ai thấy cũng tính cho cả đội.

## 4. Viết vào mã

```js
const spot = t.put({...cho, act: 'Mở tủ áo', lit: 'tuao', secs: 0.55, main: true, run: function* (o) {
  const by = o.by || t.me; t.pop(by, 'Toàn móc treo đồ. Không có cái áo nào.');
}});
t.goal('Tìm thứ gì đó cạy được cửa'); t.why('Tên đó khoá cửa rồi, lát nữa sẽ quay lại');
```

`main: true` nghĩa là bot cũng phải tự tới được; quên thì bot đứng im và mọi bài thử đứng theo. `t.why` hiện trong Sổ Việc (phím J): đó là chỗ dành cho ai quên mình đang làm gì, và là chỗ **duy nhất**.

## 5. Kiểm

```bash
LOI=lang,luc,dung node tests/monkey.cjs dao:1
```

Người đi lang thang, người lục hết mọi thứ, người đứng im đọc chữ đều phải ra khỏi phòng được. Rồi tự hỏi, từng chỗ một:

- Bỏ hết chữ mục tiêu đi, nhìn hình có đoán được vật nào mở được không?
- Người chơi thử cách thứ hai, thứ ba hợp lý thì game nói gì?
- Món tìm ra có dùng đúng như ngoài đời không? (thanh sắt dẹt cạy cửa: được; chìa nhựa: không)
- Từ lúc có mục tiêu tới lúc tìm ra mất bao lâu? Phòng Số 4: 20 giây tới 2 phút là đúng.

Đọc thêm khi làm (ý chính đã gom ở trên, viết lại bằng lời mình): [12 luật thiết kế câu đố phòng kín](https://thecodex.ca/12-rules-for-escape-room-puzzle-design/), [đồ đánh lạc hướng](https://roomescapeartist.com/2019/02/10/red-herrings/), [báo cho người chơi thứ gì dùng được](https://gamedeveloper.com/design/-quot-i-can-t-see-what-i-have-to-do-quot---guiding-player-interactions-in-escape-room-games). Skill cùng nhóm: `environmental-mystery`, `tank-rush-story`, `tank-rush-continuity`.
