---
name: boss-paradigms
description: "Library of 16 boss-fight structures (phases by health, posture break, mechanic break, twin bosses, arena that fights back, fake defeat...), boss AI engineering rules, hit-feel numbers and 16 design mistakes. Use when planning a new boss, adding a posture bar, phases or an arena change, or when a boss feels like a sponge."
---

> Các tệp trong `references/` chép nguyên từ github.com/koisama0411/act-combat-design (MIT, xem LICENSE), viết bằng tiếng Trung. Trang này do Claude viết. Không chép phần quy trình duyệt nhiều bước, tự ghi nhớ và xuất tài liệu của bản gốc. Với Tank Rush, đọc `tank-rush-boss/SKILL.md` trước. Tên game khác trong tài liệu chỉ là ví dụ: không đưa tên, nhân vật hay hình của chúng vào game này.

# Chọn cấu trúc cho một trùm

1. Viết một câu: trùm này dạy người chơi điều gì? Chọn đòn sau, không phải trước.
2. Chọn một cấu trúc chính, thêm nhiều nhất một cấu trúc phụ:

| Cấu trúc | Khi nào đổi trạng thái | Dùng khi |
| --- | --- | --- |
| A. Giai đoạn theo máu | máu xuống ngưỡng | trùm cuối tầng bình thường; giai đoạn sau thêm đòn, không thay hết |
| B. Hai trạng thái, đổi bằng thanh thế | thanh thế cạn | muốn người chơi làm chủ nhịp |
| C. Phá cơ chế rồi mới đánh được | làm đúng một việc | muốn nhóm chia việc |
| E. Hai trùm cùng lúc | con kia còn hay mất | muốn chia chú ý |
| F. Sân đấu tham gia | chỗ đứng | phòng rộng, có vật cản |
| H. Giả thua | máu về 0 lần đầu | cú bất ngờ, dùng một lần trong cả game |
| O. Một trùm nhiều biến thể | lượt sau gặp lại | kéo dài tuổi thọ nội dung với ít hình mới |

Chi tiết và ví dụ: `references/boss-paradigms.md` (A–D và cách ghép), `references/boss-paradigms-extended.md` (E–O).

3. Mỗi đòn mạnh phải là một ngã rẽ có hai đầu rõ ràng: không xử lý thì mất gì, xử lý được thì lợi gì (mục C+).
4. Ít nhất hai cách khác nhau để xử lý một đòn. Không đòn nào chỉ một tướng mới giải được (`references/anti-patterns.md`, mục 8).
5. AI: chọn đòn theo khoảng cách × góc × giai đoạn × đòn vừa dùng, và đọc hành động đã bắt đầu của người chơi, không đọc phím bấm (`references/boss-ai-and-arena.md`).
6. Soát lại bằng bảng 16 lỗi ở cuối `references/anti-patterns.md`.
