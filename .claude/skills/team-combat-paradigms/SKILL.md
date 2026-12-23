---
name: team-combat-paradigms
description: "How several fighters make one plan together - win condition and roles, setup then payoff then aftermath, free versus paid team moves, shared resource bars, forgiving timing windows, 46 rules for telling fighters apart, a 5-axis quality score. Use when co-op feels like four people playing alone, or when adding a move that needs a friend."
---

> Các tệp trong `references/` chép nguyên từ github.com/koisama0411/act-combat-design (MIT, xem LICENSE), viết bằng tiếng Trung. Trang này do Claude viết. Không chép phần quay thưởng, bán nhân vật, quy trình duyệt và tự gọi agent của bản gốc; vài liên kết trong các tệp trỏ tới phần không chép. Với Tank Rush, đọc `tank-rush-identity/SKILL.md` trước. Tên game khác trong tài liệu chỉ là ví dụ: không đưa tên, nhân vật hay hình của chúng vào game này.

# Đánh theo đội

Bản gốc viết cho game một người đổi nhiều nhân vật. Ở đây mỗi người giữ đúng một tướng, nên đọc "đổi người" thành "đồng đội làm tiếp". Bỏ qua mọi mục về bán nhân vật mới.

## Cách dùng

1. Viết một câu: **đội này thắng bằng cách nào?** Mọi vai khác phục vụ câu đó (`references/team-comp-principles.md`, quy tắc 1). Bốn người cùng làm một việc thì chưa phải đội.
2. Chia đòn phối hợp thành ba nhịp: **mở** (làm quái lộ sơ hở), **kết** (đòn ăn tiền), **dư** (thứ còn lại vài giây sau). Thiếu nhịp nào ghi rõ vì sao (quy tắc 6).
3. Hai tầng giá: một kiểu phối hợp miễn phí xảy ra tự nhiên vài lần mỗi đợt, một kiểu tốn tài nguyên và hiếm (quy tắc 7).
4. **Rộng lượng về thời gian.** Đồng đội làm chậm 2–3 giây thì vẫn còn ăn được. Lỡ một lần vẫn đánh tiếp được (chương 3, mục 3). Chơi mạng và chơi với người lạ càng cần điều này.
5. Tách ba câu hỏi: giúp **cái gì**, giúp **bằng cách nào**, **ai** ăn lợi ích (chương 3, mục 2).
6. Tự hỏi ba lỗi cuối chương 4: có món nào đội nào cũng phải mang không; có cặp nào bắt buộc đi cùng nhau không; bốn người có đang chơi bốn ván đơn không.
7. Chấm bằng năm trục trong `references/design-aesthetics.md` (đọc được đòn, phản hồi, số quyết định mỗi phút, điều đáng nhớ, chơi lại). Dưới 18/25 thì làm lại.

## Tệp nào cho việc gì

| Việc | Tệp |
| --- | --- |
| Vai trong đội, ba nhịp, tài nguyên chung | `team-comp-principles.md` |
| Ví dụ đã phân tích | `team-comp-cases.md` |
| 46 quy tắc: khác nhau ở động từ chứ không ở con số, phản ứng giữa các đòn, thưởng cho né | `meta-rules.md` |
| Từng loại đòn cần gì để đánh sướng tay | `moveset-design.md` |
| Chấm điểm và nhịp trận | `design-aesthetics.md` |
| Tìm một cơ chế đã có game nào làm, họ học được gì (chủ đề 7 phối hợp, 13 sân đấu tham gia) | `cross-game-reference.md` |

## Giới hạn

- Mỗi đòn phối hợp phải có bản chơi một mình: bot làm phần còn lại, hoặc một mình vẫn tự mở tự kết được.
- Không đòn nào chỉ một tướng mới mở được: bất kỳ hai tướng nào cũng phải phối hợp được.
- Nhiều nhất hai biến mới cho mỗi tướng (quy tắc 31).
