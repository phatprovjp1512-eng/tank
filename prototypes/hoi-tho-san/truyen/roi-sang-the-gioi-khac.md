# Rơi Sang Thế Giới Khác (mở đầu game)

Phần đầu tiên người chơi gặp. Đi 1 hoặc 2 người, khoảng 5–7 phút (ước lượng, chưa đo với người thật), nghỉ giữa chừng được, bỏ qua được. Mã việc: `roi` (`Quests.OPENING`), không nằm trên bảng của Cô Mận.

| Phần | Nơi | Mã | Bản đồ |
| --- | --- | --- | --- |
| 1 | Xe khách đêm, rồi Bãi Nấm Khổng Lồ | `S.roi1` trong `dist/arrive.js` | nhà `xedem` (`xe`, `bai`) |
| 2 | Hầm Đá, cấp B, ba phòng đánh | `S.roi2` | hầm ngục nhỏ: `small` trong `Quests.OPENING` |
| – | Lần đầu vào Hội | `S.don` | quán trọ |

Hình: `dist/arrive-art.js`. Bài thử: `node tests/roi.cjs`, `node tests/mo-dau-online.cjs <thư mục> roi`, `node tests/inn.cjs <thư mục> --only=opening`.

**Yêu cầu gốc của chủ dự án.** Vẫn là tự nhiên bị đem đến đó, nhưng mới vào là hai anh em đi xe rồi ngủ gục, xe bị tai nạn; tỉnh dậy em gái ôm anh trai hỏi có sao không, anh hỏi đây là đâu vậy, kiểu xuyên không; rồi tới một màn chơi đơn giản kiểu thám hiểm hầm ngục cấp B. Trước đó chủ dự án lo vào game mà gặp kinh dị, giải đố liền thì kén người chơi.

## 1. Người chơi học gì, theo thứ tự

1. Đi, xem, hỏi, mở (bãi nấm, tay không, không có gì nguy hiểm).
2. Bắn (nhặt súng trong thùng gỗ của Hội).
3. Phòng có quái thì cửa khoá, hạ hết thì cửa mở. Hai đợt, toàn con dễ.
4. Nhìn chân mình (phòng hai có chông), rồi né đòn có vệt đỏ (Cai Ngục, phòng ba).
5. Chiêu (Q) chỉ có ở Hội, sau khi tên vào sổ.

Không có cú hù, không câu đố, không ai chết. Thua thì Cụ Rùa kéo ra cửa hầm, vào lại phần đó.

## 2. Sự thật

- Đêm trước ngày giỗ ba má, hai anh em đi xe khách về quê. Tới **Cầu Số 9** thì có tiếng gọi tên. Út nghe, Anh Hai nói không có ai, rồi cả hai ngủ gục. Đó đúng là luật trong `the-gioi.md`: bỏ lỡ một tiếng gọi rồi ngủ thiếp đi thì rơi qua bên kia. Ai gọi thì chưa được nói ra.
- Hai chiếc xe phanh kịp hay không thì trong game không thấy. Người còn thức ở lại bên đó và không sao (Cụ Rùa nói). Chỉ hai người ngủ là rơi.
- Tấm bảng CẦU SỐ 9 rỉ sét nằm trong bãi rơi xuống từ mười hai năm trước, đúng đêm ba má mất tích.
- Hai cây súng là súng cũ của Hội. Bà Hai nhớ có người ngồi gọt báng ở bàn bếp mười hai năm trước rồi không thấy về. Hai anh em chưa biết đó là ai. Người chơi truyện sau (`mo`) mới hiểu.
- **Muốn về nhà** thì phải chờ cổng về bên kia mở, mấy hôm một lần. Trong lúc chờ thì làm việc cho Hội: đó là lý do của mọi việc trên bàn Cô Mận.

## 3. Nối với các truyện khác

- *Chuyến Xe Không Điểm Đến* (`mo`) là chuyện xảy ra sau: cổng mở, Cô Mận cho nghỉ về làm giỗ (trễ mấy ngày), trên đường về thì lên nhầm chuyến xe trong sương. Truyện đó nằm trên bàn Cô Mận sau ba việc.
- Không câu nào ở đây được nói ba má là thợ săn: điều đó để dành cho `mo`.
