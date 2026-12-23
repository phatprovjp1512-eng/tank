---
name: tank-rush-depth
description: Cầu nối cho chiều sâu lối chơi của Tank Rush, gồm Tài Lẻ và cách chúng ăn khớp với nhau, bộ Tài Lẻ riêng của từng tướng, khoảnh khắc phần thưởng, thứ giữ lại sau mỗi lượt (mở khoá, độ khó), phòng sự kiện, lý do chơi lại. Có công cụ đo từng Tài Lẻ đáng giá bao nhiêu. Dùng khi người dùng nói game nhanh chán, chưa đặc sắc, lượt nào cũng giống nhau, khi thêm hay sửa Tài Lẻ, phần thưởng, tiến trình, hoặc cần chọn giữa vài ý tưởng lối chơi.
license: MIT
---

# Tank Rush: chiều sâu lối chơi

Chiều sâu là số quyết định **khác nhau** mà người chơi phải cân nhắc, không phải số món đồ. Thêm một thứ mà không làm thay đổi cách dùng những thứ đã có thì chỉ làm game rối hơn.

Luật phòng, quái, trùm, mạng của Hầm Ngục nằm ở `tank-rush-dungeon`. Tệp này lo câu hỏi "vì sao chơi lượt nữa".

## 1. Skill nào cho việc gì

| Việc | Đọc |
| --- | --- |
| Vì sao một chế độ thấy nông, chán, giống game khác | `design-depth` (`references/depth-and-dynamics.md`, `choice-architecture.md`) |
| Tài Lẻ, đồ, cấu trúc lượt, thứ giữ lại sau lượt | `roguelike-game-designer` (`references/item-content-design.md`, `meta-progression-unlocks.md`; mẫu trong `templates/`) |
| Game thấy giống game khác, muốn đổi động tác chính | `tank-rush-identity` trước |
| Tìm ý tưởng khác hẳn nhau | `exploring-game-design-space`, `gameplay-mechanism-designer` |
| Đánh đổ một ý tưởng trên giấy trước khi viết code | `stress-testing-game-concepts`, `game-design-reality-check` |
| Biến ý tưởng thành luật kiểm tra được, chặn cày và tự nổ vô hạn | `implementing-gameplay-invariants` |
| Rương, chọn Tài Lẻ, hạ trùm, suýt chết, cứu bạn | `reward-moments` |
| Cộng dồn chỉ số cho đúng, gỡ ra cho sạch | `rpg-systems` |
| Lưu thứ mở khoá, đổi bản lưu cũ | `save-systems` |
| Phòng bí mật, câu đố ngắn | `environmental-mystery` |
| Trùm và đòn trùm | `game-bosses`, rồi `combat-design` |
| Phòng đánh nhau chật hoặc đứng một chỗ bắn | `arena-design` |
| Đọc số liệu bot cho đúng | `evaluating-gameplay-balance` |

Đọc một hoặc hai cái, không mở hết. Khi hai skill nói khác nhau, luật của chủ dự án và số đo của game này thắng.

## 2. Game đang ở đâu (22/12/2026)

Hầm Ngục là chế độ chính. Bốn lớp chiều sâu, mỗi lớp một câu hỏi khác nhau:

| Lớp | Người chơi quyết định gì | Ở đâu |
| --- | --- | --- |
| Trong trận | Né sát hay chạy xa, dồn Q lúc nào, đúng bài của trùm này là gì | `dist/bosses.js` (`tank-rush-boss`) |
| Trong lượt | Lấy Tài Lẻ nào cho hợp cái đang có, đổi máu lấy sức ở phòng sự kiện, có đánh phòng thử thách không | `dist/talents.js`, `EVENTS` trong `dist/dungeon.js` |
| Trước lượt | Tướng nào, món ăn nào, bậc nào | `MEALS`, `TIERS` trong `dist/talents.js` |
| Giữa các lượt | Mở Tài Lẻ nào, theo việc nào, săn huy chương nào | `dist/journey.js` (`tank-rush-camp`) |

- `TALENTS`: loại chung, ba cái riêng của mỗi tướng (`kit`), hai di vật của mỗi trùm tầng 1, 2 (`boss`), một số phải mở ở xưởng (`cost`). Nam và Nữ dùng chung một bộ.
- `PAIRS`: các cặp hợp nhau. Thẻ báo **HỢP** khi bạn đang cầm nửa kia. Thêm Tài Lẻ mới thì tìm cho nó ít nhất một cặp.
- Mỗi lần mời có tối đa một cái riêng của tướng, còn lại là loại chung.
- Mọi sát thương mang tên anh hùng đi qua `incoming` rồi `landed`, nên Tài Lẻ tự nối vào nhau: Thuốc Nổ nổ dây chuyền, Áo Gai mang theo Tẩm Độc.

**Giá trị của từng Tài Lẻ** (bot, tầng 3, một phòng, 84 trận mỗi dòng, gốc thắng 46 %; lệch dưới ±15 điểm thắng hoặc ±16 % thời gian là may rủi):

| Thấy rõ | Chưa thấy khác không có gì |
| --- | --- |
| Tẩm Độc (thắng +17, nhanh hơn 33 %), Lì Đòn (+17), Phi Dao (nhanh hơn 25 %), Tay To (nhanh hơn 21 %) | Nặng Đòn (−6), Liều Mạng (+1), Đồ Tể, Đầu Nảy Số, Áo Gai, Né Khéo (+4 đến +5) |

Tẩm Độc mạnh hơn hẳn Tay To dù cả hai là "một lựa chọn". Khi đã có Tẩm Độc, Tay To không còn giúp thấy rõ (−4 điểm), còn Phi Dao vẫn giúp (nhanh hơn 20 %). Bot không biết chơi quanh Tài Lẻ, nên Liều Mạng, Áo Gai và Nặng Đòn với người thật có thể khác. Đo lại sau mỗi lần sửa số, đừng tin bảng này mãi.

## 3. Ngữ pháp của một bộ Tài Lẻ

Mỗi Tài Lẻ giữ một vai. Một bộ khoẻ cần đủ vai, không cần đủ chủ đề.

| Vai | Câu nó trả lời | Đang có |
| --- | --- | --- |
| Mở lối | Bây giờ tôi làm được việc gì mới? | (thiếu) |
| Mồi | Việc này xảy ra khi nào? | Áo Gai (bị đánh), Thuốc Nổ (hạ quái), Khiên Gỗ (vào phòng) |
| Phát | Cái gì tự đánh thêm? | Phi Dao, Bi Sắt |
| Chất | Đòn mang thêm gì? | Tẩm Độc, Nặng Đòn, Mắt Tinh |
| Đổi hình | Đòn đánh hay Q khác đi thế nào? | (thiếu) |
| Trả công | Gom đủ thì được gì lớn? | Liều Mạng |
| Đỡ | Sai lầm được tha ra sao? | Lì Đòn, Trâu Bò, Áo Dày, Né Khéo, Đồ Tể |

Hai ô thiếu cũng chính là chỗ Tài Lẻ riêng của từng tướng nên nằm.

**Bài thử của một Tài Lẻ mới.** Phải qua cả năm:

1. Người chơi **đổi hành động** sau khi lấy nó (đứng chỗ khác, đánh lúc khác, chọn mục tiêu khác). Chỉ đánh y như cũ mà số to hơn thì gộp vào Tay To.
2. Nó làm ít nhất hai Tài Lẻ đang có đáng lấy hơn, hoặc kém đáng hơn.
3. Nhìn màn hình mà không đọc chữ vẫn thấy nó hoạt động.
4. Có ích ngay khi mới lấy một mình, không chờ đủ bộ.
5. Nói được trong 40 chữ, bằng đồ thật: bom, dao, dây, lò xo, keo. Không phép thuật.

**Ba lựa chọn cùng lúc** là số đúng: đủ để so, không đủ để mệt. Khi có Tài Lẻ riêng của tướng, mỗi lần mời nên có đúng một cái riêng và hai cái chung, để tướng nào cũng có đường riêng mà không bị ép.

## 4. Chỗ móc cho Tài Lẻ riêng của tướng

Đã có ba cái mỗi tướng, viết ở cuối `dist/talents.js` (`factor` nhân sát thương, `struck` khi trúng, `killed` khi hạ, `tick` mỗi nhịp, `HEARD` khi engine phát ra một sự kiện như `skill`, `shoot`, `slam`). Thêm cái nữa thì xem bảng này để biết sờ vào đâu:

| Tướng (`tankId`) | Đòn | Q (`SKILLS`) | Hằng số trong `dist/engine.js` |
| --- | --- | --- | --- |
| Nam, Nữ (`red`, `green`): luôn giống hệt nhau | đạn nảy tường | `roll` | `WEAPONS.red`, `ROLL` |
| Lao Thủ (`hunter`) | chém; gồng ném lao | `leap` | `WEAPONS.hunter`, `LEAP` |
| Kỹ Sư (`engineer`) | cầu nổ | `drone` | `WEAPONS.engineer.blast`, `DRONE` |
| Song Kiếm (`blade`) | chuỗi 3 nhát, nhát 3 xoay | `dash` | `MELEE.blade`, `DASH`, `BACKSTAB` |
| Rối Sư (`puppeteer`) | dao ngắn; ném dao | `puppet` | `WEAPONS.puppeteer`, `PUPPET` |
| Hiệp Sĩ (`knight`) | 3 kiếm khí | `guard` | `CLEAVE`, `GUARD` |
| Vòng Đao (`chakram`) | ném, tự bay về | `orbit` | `RING`, `ORBIT` |

- Luật Tài Lẻ sống trong `dist/dungeon.js`, không trong engine: engine gọi `dungeon.incoming`, `landed`, `fell`. Cần thêm móc (ví dụ "lăn xong", "vòng đao về tay") thì thêm một lời gọi `this.dungeon?.tên(...)`, để các chế độ khác không đổi một số nào.
- Không sửa hằng số dùng chung lúc chạy. Tính số của lượt này từ `count(p, id)`.
- Bot phải biết dùng, nếu không số đo vô nghĩa và đồng đội máy trông ngu.
- `tests/tournament.cjs`, `brawl.cjs`, `team.cjs` phải ra y như trước khi thêm Tài Lẻ cho Hầm Ngục.

## 5. Bất biến phải có test

Thêm vào `tests/dungeon.cjs` cùng lúc với luật:

- Chuỗi tự kích hoạt có điểm dừng: mỗi con quái nổ một lần, đạn sinh ra từ Tài Lẻ không sinh thêm đạn.
- Gỡ hết Tài Lẻ rồi `refit` thì máu, giáp, tốc độ về đúng số gốc.
- Lấy đủ `max` mọi Tài Lẻ cùng lúc: không NaN, `pack`/`unpack` vẫn qua `valid`, khung hình không quá giới hạn gói tin.
- Đứng yên giữ nút bắn không dọn được phòng tầng 2. Đứng ngoài cửa bắn vào không an toàn.
- Mỗi Tài Lẻ `party: true` có tác dụng với đội 2 người, và không được mời khi chơi một mình.

## 6. Thứ giữ lại sau một lượt

Đã làm: `dist/journey.js`, đọc `tank-rush-camp`. Luật không đổi: không bán sức mạnh, không cộng máu hay sát thương vĩnh viễn, không điểm danh, không đếm ngược, không quay thưởng. Mỗi bậc khó thêm một luật.

## 7. Khoảnh khắc phần thưởng đang có

| Lúc | Đang có | Còn yếu |
| --- | --- | --- |
| Chọn Tài Lẻ | thẻ 3 lựa chọn, báo HỢP với cái đang có, tiếng, tia vàng | |
| Mở rương | xu, tim, Tài Lẻ; Kho Bỏ Hoang có rương thở (rương giả) | rương thường mở là ra ngay, không có nhịp chờ |
| Dọn sạch phòng | chữ PHÒNG ĐÃ SẠCH, cửa mở, chuỗi hạ | không khoe ai làm gì |
| Vỡ Thế trùm | khựng hình, vòng sáng, Q cả đội sẵn sàng, nhạc giữ nhịp | |
| Hạ trùm | trùm vỡ thành màu của nó, xu, di vật, huy chương | |
| Cứu bạn, cứu người | bạn đứng dậy; người trong cũi nhảy lên, tặng quà, về mở góc quán | |
| Hết lượt, thắng hay thua | phiếu nhận: Đồng Cổ từng khoản, việc nào nhích thêm, thứ mới mở | |

Dùng `reward-moments` để sửa từng ô. Sửa một ô cho tới, đừng rải mỗi ô một chút.

## 8. Quy trình một thay đổi lối chơi

1. Viết một câu: người chơi sẽ làm gì khác đi. Không viết được thì dừng.
2. Ba phương án khác hẳn nhau về hành động, không phải về chủ đề. Tự đánh đổ từng cái trên giấy.
3. Hỏi chủ dự án khi nó đổi hướng của chế độ; tự quyết khi chỉ là số.
4. Viết luật và test bất biến cùng lúc.
5. Đo:

```bash
node .claude/skills/tank-rush-depth/scripts/talent-report.cjs 12
```

Mỗi Tài Lẻ một dòng: thắng thêm bao nhiêu điểm, dọn phòng nhanh hơn bao nhiêu, mất máu ít hơn bao nhiêu, và mức may rủi. Khoảng 45 giây với 4 nhân. Tăng số trận lên 24 trước khi kết luận về chênh lệch nhỏ.

```bash
node .claude/skills/tank-rush-depth/scripts/talent-report.cjs 24 --with doc --only no,bi,phi,manh
```

Đã có Tẩm Độc rồi thì lấy gì tiếp có lợi: đây là cách đo hai Tài Lẻ có ăn khớp không. `--hero blade` đo cho một tướng, `--max` lấy đủ số lần, `--floor 2` đổi tầng.

6. `node tests/dungeon-run.cjs 20 --size 3` (bốn cỡ đội chạy song song): thời gian mỗi tầng và tỉ lệ qua không lệch khỏi mốc trong `tank-rush-dungeon`.
7. Chơi thử bằng `dungeon-shots.cjs` và `fx-strip.cjs`: có thấy nó hoạt động không.
8. Nói với người dùng rõ số nào của bot, số nào của người. Bot nói cân bằng không có nghĩa là vui.
