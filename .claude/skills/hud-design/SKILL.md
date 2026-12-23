---
name: hud-design
description: "Write or audit a HUD specification - philosophy, information inventory, screen zones, element specs, what shows in which moment, priority order, visual budget, notification queue, platform and accessibility rules, acceptance checks. Use when planning a new HUD, deciding what to hide, or reviewing one that grew part by part."
---

> Hai tệp trong `references/` chép nguyên từ github.com/Donchitos/Claude-Code-Game-Studios (MIT, xem LICENSE): `guide.md` là hướng dẫn điền, `template.md` là mẫu. Trang này do Claude viết. Không chép quy trình nhiều vai, lệnh và hook của bản gốc. Với Tank Rush, đọc `tank-rush-hud/SKILL.md` trước.

# Thiết kế HUD theo bảng

Không cần viết đủ 13 mục cho mỗi lần sửa. Dùng theo việc:

| Việc | Đọc trong `references/guide.md` | Cho ra |
| --- | --- | --- |
| Có nên thêm một ô mới không | Mục 1 và 2 | Một câu triết lý, và ô đó thuộc nhóm nào: luôn hiện, hiện khi cần, hỏi mới hiện, hay bỏ |
| Xếp lại màn hình | Mục 3, 7 và 9 | Vùng nào chứa gì, phần trăm màn hình bị che lúc đông nhất |
| Hai thứ đòi hiện cùng lúc | Mục 5, 6 và 8 | Bảng trạng thái, thứ tự ưu tiên, hàng chờ thông báo |
| Soát trước khi đẩy | Mục 10 và 12 | Danh sách kiểm tra |

Bốn câu hỏi trước khi vẽ:

1. Người chơi đang quyết định điều gì khi nhìn vào ô này? Không trả lời được thì bỏ ô.
2. Bao lâu nhìn một lần: liên tục (máu, đạn, chiêu), thỉnh thoảng (bản đồ, điểm), hay hiếm (tên phòng)? Càng thường xuyên càng gần giữa màn hình hoặc gần ngón tay.
3. Thế giới trong game nói hộ được không (cây súng ngừng nhả đạn, trùm gập người)? Nói được thì đừng thêm chữ.
4. Lúc đông nhất màn hình còn đọc được không? Chụp đúng cảnh đó, đừng chụp cảnh trống.
