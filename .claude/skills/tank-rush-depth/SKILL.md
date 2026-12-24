---
name: tank-rush-depth
description: Cầu nối cho chiều sâu lối chơi của Tank Rush, gồm khoảnh khắc phần thưởng, thứ giữ lại sau mỗi lượt (mở khoá, độ khó), phòng sự kiện, lý do chơi lại, và bài học từ Tài Lẻ (đã bỏ) cho tính năng thay nó. Dùng khi người dùng nói game nhanh chán, chưa đặc sắc, lượt nào cũng giống nhau, khi thêm hay sửa phần thưởng, tiến trình, hoặc cần chọn giữa vài ý tưởng lối chơi.
license: MIT
---

# Tank Rush: chiều sâu lối chơi

Chiều sâu là số quyết định **khác nhau** mà người chơi phải cân nhắc, không phải số món đồ. Thêm một thứ mà không làm thay đổi cách dùng những thứ đã có thì chỉ làm game rối hơn.

Luật phòng, quái, trùm, mạng của Hầm Ngục nằm ở `tank-rush-dungeon`. Tệp này lo câu hỏi "vì sao chơi lượt nữa".

## 1. Skill nào cho việc gì

| Việc | Đọc |
| --- | --- |
| Vì sao một chế độ thấy nông, chán, giống game khác | `design-depth` (`references/depth-and-dynamics.md`, `choice-architecture.md`) |
| Đồ, cấu trúc lượt, thứ giữ lại sau lượt | `roguelike-game-designer` (`references/item-content-design.md`, `meta-progression-unlocks.md`; mẫu trong `templates/`) |
| Game thấy giống game khác, muốn đổi động tác chính | `tank-rush-identity` trước |
| Tìm ý tưởng khác hẳn nhau | `exploring-game-design-space`, `gameplay-mechanism-designer` |
| Đánh đổ một ý tưởng trên giấy trước khi viết code | `stress-testing-game-concepts`, `game-design-reality-check` |
| Biến ý tưởng thành luật kiểm tra được, chặn cày và tự nổ vô hạn | `implementing-gameplay-invariants` |
| Rương, hạ trùm, suýt chết, cứu bạn | `reward-moments` |
| Cộng dồn chỉ số cho đúng, gỡ ra cho sạch | `rpg-systems` |
| Lưu thứ mở khoá, đổi bản lưu cũ | `save-systems` |
| Phòng bí mật, câu đố ngắn | `environmental-mystery` |
| Trùm và đòn trùm | `game-bosses`, rồi `combat-design` |
| Phòng đánh nhau chật hoặc đứng một chỗ bắn | `arena-design` |
| Đọc số liệu bot cho đúng | `evaluating-gameplay-balance` |

Đọc một hoặc hai cái, không mở hết. Khi hai skill nói khác nhau, luật của chủ dự án và số đo của game này thắng.

## 2. Game đang ở đâu (24/12/2026)

Hội Thợ Săn là chế độ chính, Hầm Ngục là một việc trong đó. Bốn lớp chiều sâu, mỗi lớp một câu hỏi khác nhau:

| Lớp | Người chơi quyết định gì | Ở đâu |
| --- | --- | --- |
| Trong trận | Né sát hay chạy xa, dồn Q lúc nào, đúng bài của trùm này là gì | `dist/bosses.js` (`tank-rush-boss`) |
| Trong lượt | Mua gì ở quầy, thề gì ở Đá Thề, đổi máu lấy xu không, có đánh phòng thử thách không | `GOODS`, `EVENTS` trong `dist/dungeon.js` |
| Trước lượt | Việc nào, tướng nào, món ăn nào, bậc nào | `dist/quests.js`; `MEALS`, `TIERS` trong `dist/prep.js` |
| Giữa các lượt | Theo việc nào, săn huy chương nào, bày quán ra sao | `dist/journey.js` (`tank-rush-camp`) |

Lớp "trong lượt" giờ mỏng nhất: đó là chỗ của tính năng mới.

## 3. Tài Lẻ: vì sao bỏ, và cái thay nó phải khác ở đâu

Tới 23/12/2026 mỗi lượt cho chọn khoảng 15 lần 1 trong 3 thẻ (57 loại, 25 cặp hợp nhau, 8 di vật, xưởng mở thêm 8 loại). Chủ dự án bỏ ngày 24/12/2026: "tài lẻ đó không có gì hấp dẫn lắm", sau này thêm tính năng khác. Mã cũ nằm trong lịch sử git (`dist/talents.js` trước ngày đó). **Đừng đưa thẻ chọn 1 trong 3 trở lại dưới tên khác** khi chủ dự án chưa bảo.

Đọc lại số đo cũ thì thấy vì sao nó nhạt:

- Gần nửa số loại không làm người chơi **đổi hành động**: vẫn đánh y như cũ, chỉ số to hơn.
- Bot đo 84 trận mỗi loại: chỉ 4 loại thấy rõ khác biệt, 6 loại gần như không khác gì không cầm.
- Hiệu ứng nhỏ, lẫn vào đạn và quái; nhìn màn hình không biết ai đang cầm gì.
- Chọn thẻ ngắt nhịp đánh khoảng 15 lần một lượt, và giống khung của nhiều game khác.

**Bài thử cho tính năng thay nó.** Phải qua cả năm, rồi đưa chủ dự án chọn trước khi làm:

1. Người chơi **đổi hành động** sau khi có nó (đứng chỗ khác, đánh lúc khác, chọn mục tiêu khác).
2. Người đứng cạnh nhìn thấy nó đang hoạt động mà không cần đọc chữ.
3. Có ích ngay khi mới có, không chờ đủ bộ.
4. Dùng được ở cả 17 việc của Hội, không riêng Hầm Ngục, và với đội 1 tới 8 người.
5. Bằng đồ thật, không phép thuật; nói được trong 40 chữ.

## 4. Chỗ móc khi cần luật riêng cho từng tướng

| Tướng (`tankId`) | Đòn | Q (`SKILLS`) | Hằng số trong `dist/engine.js` |
| --- | --- | --- | --- |
| Nam, Nữ (`red`, `green`): luôn giống hệt nhau | đạn nảy tường | `roll` | `WEAPONS.red`, `ROLL` |
| Lao Thủ (`hunter`) | chém; gồng ném lao | `leap` | `WEAPONS.hunter`, `LEAP` |
| Kỹ Sư (`engineer`) | cầu nổ | `drone` | `WEAPONS.engineer.blast`, `DRONE` |
| Song Kiếm (`blade`) | chuỗi 3 nhát, nhát 3 xoay | `dash` | `MELEE.blade`, `DASH`, `BACKSTAB` |
| Rối Sư (`puppeteer`) | dao ngắn; ném dao | `puppet` | `WEAPONS.puppeteer`, `PUPPET` |
| Hiệp Sĩ (`knight`) | 3 kiếm khí | `guard` | `CLEAVE`, `GUARD` |
| Vòng Đao (`chakram`) | ném, tự bay về | `orbit` | `RING`, `ORBIT` |

- Luật riêng của Hội sống trong `dist/dungeon.js`, không trong engine: engine gọi `dungeon.incoming`, `landed`, `fell`, `hears`. Cần thêm móc thì thêm một lời gọi `this.dungeon?.tên(...)`, để các chế độ khác không đổi một số nào.
- Không sửa hằng số dùng chung lúc chạy.
- Bot phải biết dùng, nếu không số đo vô nghĩa và đồng đội máy trông ngu.
- `tests/tournament.cjs`, `brawl.cjs`, `team.cjs` phải ra y như trước khi thêm luật cho Hội.

## 5. Bất biến phải có test

Thêm vào `tests/dungeon.cjs` cùng lúc với luật:

- Chuỗi tự kích hoạt có điểm dừng: đạn sinh ra từ đồ không sinh thêm đạn.
- Bỏ món đồ ra rồi `refit` thì máu, giáp, tốc độ về đúng số gốc.
- Có đủ mọi món cùng lúc: không NaN, `pack`/`unpack` vẫn qua `valid`, khung hình không quá giới hạn gói tin.
- Đứng yên giữ nút bắn không dọn được phòng tầng 2. Đứng ngoài cửa bắn vào không an toàn.

## 6. Thứ giữ lại sau một lượt

Đã làm: `dist/journey.js`, đọc `tank-rush-camp`. Luật không đổi: không bán sức mạnh, không cộng máu hay sát thương vĩnh viễn, không điểm danh, không đếm ngược, không quay thưởng. Mỗi bậc khó thêm một luật.

## 7. Khoảnh khắc phần thưởng đang có

| Lúc | Đang có | Còn yếu |
| --- | --- | --- |
| Mở rương | xu, tim; Kho Bỏ Hoang có rương thở (rương giả) | rương thường mở là ra ngay, không có nhịp chờ |
| Dọn sạch phòng | chữ PHÒNG ĐÃ SẠCH, cửa mở, chuỗi hạ | không khoe ai làm gì |
| Vỡ Thế trùm | khựng hình, vòng sáng, Q cả đội sẵn sàng, nhạc giữ nhịp | |
| Hạ trùm | trùm vỡ thành màu của nó, xu, huy chương | |
| Cứu bạn, cứu người | bạn đứng dậy; người trong cũi nhảy lên, tặng quà, về mở góc quán | |
| Hết lượt, thắng hay thua | phiếu nhận: Đồng Cổ từng khoản, việc nào nhích thêm, thứ mới mở | |

Dùng `reward-moments` để sửa từng ô. Sửa một ô cho tới, đừng rải mỗi ô một chút.

## 8. Quy trình một thay đổi lối chơi

1. Viết một câu: người chơi sẽ làm gì khác đi. Không viết được thì dừng.
2. Ba phương án khác hẳn nhau về hành động, không phải về chủ đề. Tự đánh đổ từng cái trên giấy.
3. Hỏi chủ dự án khi nó đổi hướng của chế độ; tự quyết khi chỉ là số.
4. Viết luật và test bất biến cùng lúc.
5. Đo trước và sau cùng một cỡ đội, cùng số lượt; chênh dưới mức may rủi thì nói là chưa thấy khác.
6. `node tests/dungeon-run.cjs 20 --size 3` (bốn cỡ đội chạy song song): thời gian mỗi tầng và tỉ lệ qua không lệch khỏi mốc trong `tank-rush-dungeon`.
7. Chơi thử bằng `dungeon-shots.cjs` và `fx-strip.cjs`: có thấy nó hoạt động không.
8. Nói với người dùng rõ số nào của bot, số nào của người. Bot nói cân bằng không có nghĩa là vui.
