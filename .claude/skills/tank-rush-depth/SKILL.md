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

## 2. Game đang ở đâu (đọc mã và đo 22/12/2026)

- Mỗi tướng có một đòn đánh và một chiêu Q. Hết. Mọi chiều sâu trong lượt chơi đến từ Tài Lẻ.
- 20 Tài Lẻ dùng chung, không tướng nào có Tài Lẻ riêng. 8 cái chỉ cộng số (Tay To, Tay Nhanh, Trâu Bò, Áo Dày, Giày Êm, Đầu Nảy Số, Mắt Tinh, Né Khéo). Chiêu Q chỉ có đúng một Tài Lẻ chạm tới, và nó chỉ giảm hồi chiêu.
- Sau trận chỉ lưu `matches` và `wins`. Không có gì mở ra, không có độ khó cao hơn, không có lý do ngoài vui để chơi lượt hai.
- Tài Lẻ **đã** nối vào nhau, nhưng không ai nói cho người chơi biết. Mọi sát thương mang tên anh hùng đều đi qua `incoming` rồi `landed` trong `dist/dungeon.js`, nên:
  - Thuốc Nổ nổ dây chuyền: quái chết vì nổ lại nổ tiếp (thử: hạ 1 trong 4 con yếu đứng gần, 3 con chết).
  - Áo Gai, Bi Sắt, Phi Dao và vụ nổ đều mang theo Tẩm Độc, Nặng Đòn, Tay To, Mắt Tinh (thử: Áo Gai cộng Tẩm Độc làm cả 3 con đứng cạnh trúng độc).
  - Đây là chỗ rẻ nhất để có chiều sâu: làm cho người chơi **thấy** hai Tài Lẻ vừa ăn khớp.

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

Chưa làm. Chủ dự án chưa chốt hướng này: đưa phương án ra hỏi trước.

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

Chưa làm. Khi làm, theo thứ tự rủi ro tăng dần:

1. **Sổ kỷ lục**: tầng sâu nhất, thời gian, tướng đã phá đảo. Chỉ hiển thị.
2. **Mở khoá lựa chọn**: Tài Lẻ mới vào vòng mời, skin (chỉ bề ngoài).
3. **Bậc khó**: mỗi bậc thêm **một luật** (cửa có hai tinh anh, trùm có thêm một đòn), không phải thêm máu.

Không bán sức mạnh, không cộng máu hay sát thương vĩnh viễn, không điểm danh, không đếm ngược, không quay thưởng. Lượt đầu tiên của người mới phải thắng được.

**Lưu ở đâu.** `localStorage` khoá `rush-…` qua `read`/`save` đầu `dist/app.js`. Tài khoản nằm trong `loadAccounts()`, nhưng khi `OPEN_TEST` bật thì không ai đăng nhập: tiến trình phải có khoá riêng, không gắn vào email. Ghi `{v: 1, …}` và đổi bản cũ khi đọc, bắt lỗi JSON hỏng (coi như chưa có gì, không xoá). Máy khách trong phòng cũng phải nhận thưởng: chủ phòng gửi kết quả, mỗi máy tự ghi cho mình, một lượt ghi đúng một lần (hiện chưa có mã lượt để đối chiếu, phải thêm).

## 7. Khoảnh khắc phần thưởng đang có

| Lúc | Đang có | Còn yếu |
| --- | --- | --- |
| Chọn Tài Lẻ | thẻ 3 lựa chọn, tiếng, tia vàng | không nói nó ăn khớp với cái nào đang có |
| Mở rương | xu, tim, Tài Lẻ | mở là ra ngay, không có nhịp chờ |
| Dọn sạch phòng | chữ PHÒNG ĐÃ SẠCH, cửa mở | không khoe ai làm gì |
| Hạ trùm | trùm rung, loé, vỡ tung thành đúng màu của nó, xu | xong là hết, chưa khoe đội đã đánh thế nào |
| Cứu bạn | thanh cứu, bạn đứng dậy | người cứu chỉ được tính ở bảng cuối lượt (lời khen "Bạn tốt"), lúc cứu không có gì |
| Thua | vào lại một nút | không cho thấy suýt nữa thì được gì |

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
