---
name: game-ui-design
description: "Game UI reference - contextual HUD, safe zones, readability in motion, cooldown indicators, minimaps, button prompts, notification queues, touch targets, colour-blind safety, plus common traps with fixes. Use when building or reviewing cooldown displays, prompts, minimaps, notifications or HUD scale."
---

> Hai tệp trong `references/` chép nguyên từ github.com/omer-metin/skills-for-antigravity (Apache 2.0, xem LICENSE). Trang này do Claude viết. Bỏ tệp `validations.md` (mẫu regex cho công cụ khác). Ví dụ trong tài liệu có đoạn cho Unity và Unreal: lấy ý, không lấy mã. Với Tank Rush, đọc `tank-rush-hud/SKILL.md` trước.

# Tra cứu nhanh

`references/patterns.md`, cách làm tốt và cách làm hỏng:

- Contextual HUD Visibility: hiện khi cần, mờ khi không.
- Safe Zone Implementation, Resolution-Dependent Sizing: mép màn hình, tai thỏ, cỡ chữ.
- Cooldown Indicator Design: quét tròn, số giây, chớp khi sẵn sàng.
- Minimap Best Practices, Button Prompt Adaptation, Notification Queue Management.
- Cluttered HUD, UI Blocking Action, Tiny Touch Targets, Color-Only Information, Inconsistent Button Mapping.

`references/sharp_edges.md`, lỗi hay gặp kèm cách chữa: chữ quá nhỏ, nút chạm quá bé, HUD che trận đánh, chữ không viền, nhắc sai loại phím.

Đọc đúng mục cần, không nạp cả hai tệp.
