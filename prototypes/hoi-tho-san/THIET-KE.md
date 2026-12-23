# Hội Thợ Săn (bản chơi thử)

**Một câu:** Nhận nhiệm vụ ở Hội, bước qua cổng, lần theo dấu một con trùm đang sống trong vùng đất của nó.

**Câu hỏi bản thử phải trả lời:** đi lùng trong đất mở có vui hơn dọn phòng khoá cửa không?

## Trụ cột, và thứ mỗi trụ cột bỏ đi
1. **Đất mở.** Không cửa khoá, không đợt quái, không tầng. Quái ngủ, ăn, đi bầy sẵn trong đất. Tránh được, vòng được, đánh lén được.
2. **Trùm là con mồi.** Nó đi lại, để dấu chân, uống nước, đau thì bỏ chạy, cuối cùng về tổ ngủ. Bỏ phòng trùm.
3. **Mình chọn.** Chọn nhiệm vụ, chọn đường, chọn lúc đánh, dụ trùm vào bẫy có sẵn trong đất. Bỏ hàng xén trong hầm.
4. **Trời tối.** Tới đêm trùm tự đi tìm mình: đang đi săn thành bị săn.

## Một chuyến (6-10 phút)
Bảng nhiệm vụ (3 nhiệm vụ, 3 vùng đất) -> cổng -> trại -> tìm 3 dấu vết / phá ổ / mở rương để lấy Tài Lẻ -> thấy trùm -> đánh, nó chạy, đuổi theo -> hạ -> cổng về Hội.
Gục cả đội: tỉnh dậy ở trại, trùm hồi một ít máu. Ba lần là hỏng nhiệm vụ.

## Giữ nếu
- Người chơi tự đi theo dấu chân không cần ai chỉ.
- Muốn đi chuyến nữa với nhiệm vụ khác.
## Bỏ hoặc sửa nếu
- Đi bộ lâu mà không có gì xảy ra (quá 12 giây không thấy gì).
- Thấy vẫn y như dọn phòng.

## Dựng bản chơi thử
Game thật trong `dist/` không đổi. Lệnh dưới chép `dist/` ra thư mục khác, vá `game.patch`, thêm `land.js` (vùng đất), `hunt.js` (luật đi săn), `hunt-art.js` (hình), rồi gộp thành một tệp HTML. Tiến trình lưu riêng, khoá bắt đầu bằng `rushsan-`.

```bash
bash prototypes/hoi-tho-san/build.sh /tmp/hoi-tho-san
```

```bash
HUNT=/tmp/hoi-tho-san node prototypes/hoi-tho-san/run-bots.cjs vua 3 5
```

## Đã đo (23/12/2026, bot tự chơi, không phải người)
- 132 chuyến (6 nhiệm vụ, đi một mình và đi ba): không ai kẹt trong đá, không lỗi. Riêng 42 chuyến đi ba: hạ được trùm cả 42.
- 42 chuyến đi một mình: hỏng 2.
- Chưa có: chơi mạng, nguyên liệu và rèn đồ, hạng thợ săn. Chưa thử trên điện thoại thật.
