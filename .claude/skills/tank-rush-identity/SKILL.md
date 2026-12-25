---
name: tank-rush-identity
description: Cầu nối cho điểm khác biệt của Tank Rush, gồm Hầm Ngục giống và khác các game bắn quái theo phòng ở đâu, bài thử xem một ý tưởng có làm game khác đi thật không, ba hướng cơ chế lõi đã soi kỹ (Quái Là Đạn, Khiêng Về Quán, Giữ Quán), cách thử một động tác mới bằng bản nháp bỏ đi, đòn cần đồng đội. Có công cụ đo quái chết vì đâu. Dùng khi người dùng nói game giống game khác, thiếu nét riêng, muốn đổi lối chơi mà vẫn cuốn, muốn cơ chế lõi mới, hoặc trước khi thêm một hệ thống lớn.
license: MIT
---

# Tank Rush: nét riêng

Câu hỏi của tệp này: **che tên game đi, mười giây chơi có còn nhận ra là game của mình không?** Luật phòng, quái ở `tank-rush-dungeon`, phần thưởng ở `tank-rush-depth`. Tệp này lo động tác chính.

**Trạng thái (23/12/2026):** chủ dự án **đã loại hướng A (Quái Là Đạn)** và tự đưa ra hướng riêng: **Hội Thợ Săn**, tức nhận nhiệm vụ ở quán, qua cổng dịch chuyển tới một vùng đất mở để khám phá, đánh quái và săn trùm, không theo lối phòng hầm ngục. Chủ dự án đã chơi bản thử và cho đưa vào game: đọc `tank-rush-guild`; thiết kế ở `prototypes/hoi-tho-san/THIET-KE.md`. Mục 4 giữ lại để tham khảo, đừng khuyên A nữa.

## 1. Skill nào cho việc gì

| Việc | Đọc |
| --- | --- |
| Mở một ý thành nhiều hướng khác hẳn nhau | `game-seed-expansion`, rồi `exploring-game-design-space` |
| Nghĩ mãi vẫn ra ý quen, hoặc chủ dự án thấy ý đưa ra chưa hay | `adhd`: năm góc nhìn lạ, viết riêng từng góc, chấm sau, gọi tên bẫy |
| Tìm động tác chính, trụ cột, một cơ chế làm nhiều việc | `game-design-brainstorming` (mục Pillar Definition, Mechanic Generation) |
| Viết vòng 30 giây, 30 phút, 30 giờ và khoảnh khắc gánh cả vòng | `game-loop-design` |
| "Sao không gọi luôn là game kia?", cách chơi tối ưu có vui không | `game-design-stress-test`, rồi `stress-testing-game-concepts` cho luật và số |
| Đòn cần hai người, ba nhịp mở, kết, dư | `team-combat-paradigms` |
| Bản nháp bỏ đi để trả lời một câu hỏi | `prototype-fast` |
| Ghi lại hướng đã chọn trong một trang | `game-pitch-document` |
| Đo cơ chế mới cho trung thực | `eval-driven-game-development`, công cụ đã có ở `tank-rush-qa` |

Đọc hai cái là đủ cho một việc.

## 2. Đang giống ở đâu

So với Soul Knight, game được chủ dự án lấy làm mốc. Cột cuối nói phần nào nên giữ.

| Phần | Giống | Khác | Nên |
| --- | --- | --- | --- |
| **Động tác chính** | Giữ khoảng cách, ngắm, đánh tới khi quái hết máu | Đạn nảy tường, lao cắm, khiên, rối, vòng đao bay về | **Đổi ở đây** |
| Nhịp phòng | Vào phòng, cửa khoá, dọn từng đợt, cửa mở, rương | Phòng sự kiện, phòng thử thách | Giữ, đổi cách dọn phòng |
| Chơi cùng bạn | Mỗi người bắn phần mình, cứu bạn gục | Khiên, drone che cho cả đội | **Đổi ở đây**: chưa đòn nào cần hai người |
| Đồ trong phòng | Thùng, thùng nổ, chông | Trùm nuốt thùng, trùm đâm tường | **Đổi ở đây**: gần như để trang trí |
| Sức mạnh trong lượt | Chọn 1 trong 3, xu, hàng xén | Không nhặt súng ngẫu nhiên, không năng lượng; cặp HỢP, món ăn có giá phải trả | Giữ |
| Trùm | Nhiều đòn, đổi giai đoạn | Thanh Thế, mỗi trùm một câu hỏi, huy chương | Giữ, đây là nét riêng mạnh nhất |
| Giáp tự hồi, mỗi tướng một Q | Có | | Giữ |
| Sảnh, chạm vào người để chọn, nút trên điện thoại | Có, **chủ dự án yêu cầu** | Quán trọ, người được cứu về mở quầy | Giữ |

Khung chung của thể loại (phòng, tầng, trùm) nhiều game dùng, giống không sao. Vấn đề là **khung giống và động tác cũng giống**. Thêm tướng, thêm quái hay đổi hình đều không sửa được chuyện đó.

**Số đo** (bot, bậc 0, 30 lượt mỗi cỡ đội, 23/12/2026):

| Quái chết vì | 1 người | 2 người | 4 người |
| --- | --- | --- | --- |
| Đòn của tướng | 68 % | 67 % | 66 % |
| Đồ tự đánh (dao, bi, rối, drone) | 21 % | 23 % | 24 % |
| Độc, lửa | 5 % | 3 % | 4 % |
| Chông và thùng nổ | 6 % | 6 % | 6 % |

Một phòng thường: khoảng 30 giây, 16 quái khi đi một mình, 31 quái khi đi bốn người. Bot không cố ý bắn thùng, nên người thật có thể cao hơn 6 %. Dùng bảng này để so trước và sau, không phải để nói người chơi làm gì.

```bash
node .claude/skills/tank-rush-identity/scripts/kill-source.cjs 20
```

## 3. Bài thử nét riêng

Một ý tưởng phải qua cả sáu câu mới đáng làm bản nháp:

1. **Che tên.** Tả mười giây chơi chỉ bằng động từ. Game khác cũng tả y vậy thì trượt.
2. **Đổi động từ, không đổi con số.** Người chơi đứng chỗ khác, nhìn thứ khác, bấm lúc khác.
3. **Một thứ, nhiều việc.** Nó phải chạm ít nhất ba trong năm: đánh quái thường, trùm, đồ trong phòng, đồng đội, món đồ mua được.
4. **Cách chơi khôn nhất cũng là cách vui nhất.** Nếu đứng xa bắn vẫn lợi hơn thì không ai dùng cái mới.
5. **Bỏ đi được cái gì?** Mỗi hệ thống mới thay một thứ cũ. Không bỏ được gì thì nó chỉ là đồ chất thêm.
6. **Tám tướng, một mình, điện thoại.** Tướng nào cũng làm được, chơi một mình vẫn đủ, không thêm nút.

Luật của chủ dự án vẫn trên hết: không phép thuật, không chép tên, nhân vật, hình của game khác, Nam và Nữ giống hệt nhau, vui cùng bạn bè.

## 4. Ba hướng

### A. Quái Là Đạn (chủ dự án đã loại)

> Đánh cho quái lảo đảo, rồi lao vào đá nó bay trúng con khác.

- **Mười giây chơi.** Đánh con nhện tới khi nó lảo đảo. Nhìn quanh: gần nó có bầy dơi, thùng nổ, hàng chông. Chạy xuyên qua nó về phía muốn đá. Nó bay, đập ba con khác lảo đảo theo, bạn của bạn đá tiếp một con vào thùng nổ.
- **Luật.** Quái thường cũng có Thế như trùm. Mất khoảng nửa máu thì lảo đảo 2,5 giây. Chạy vào con lảo đảo là đá, bay theo hướng chạy: **không thêm nút**. Quái bay trúng quái: cả hai đau, con bị trúng mất Thế. Trúng tường, chông, thùng nổ: gần như chết. Con to chỉ trượt đi một đoạn, hai người cùng đá mới bay.
- **Cùng bạn.** Đá trúng con đang bay là chuyền: nhanh hơn, đau hơn, nhân theo số người chạm.
- **Trùm.** Quái bay và thùng nổ trúng trùm trừ nhiều Thế. Lũ quái trùm gọi ra hết là đồ thừa mà thành đạn.
- **Khoảnh khắc gánh cả vòng:** nửa giây nhìn con lảo đảo và chọn hướng đá.
- **Vì sao vẫn cuốn.** Mỗi phòng thành bàn bi-a khác nhau. Có chuỗi, có cú đá để kể lại, hợp với đạn nảy của Nam và Nữ.
- **Thay cái gì.** Thay thói quen lùi ra xa bắn. Phi Dao và Bi Sắt sửa lại để làm quái lảo đảo chứ không hạ thay người chơi.
- **Đã có sẵn.** Thế của trùm (`poise`), choáng (`recover`, `daze`), khối lượng và lực đẩy (`mass`, `kx`, `ky`), chông, thùng nổ, tường. Phải làm mới: trạng thái bay, cú đá, chuyền, bot biết đá, hình quái bay, tiếng.
- **Rủi ro.** Tướng đánh gần lợi hơn tướng bắn xa; màn hình rối khi bốn người cùng đá; đá hụt vì quái lảo đảo quá ngắn.
- **Gần nhất.** Hades có đẩy quái vào tường như một món thưởng thêm. Ở đây nó là động tác chính.

### B. Khiêng Về Quán

> Xuống hầm khiêng đồ quý về cho quán, tham thêm một phòng nữa hay quay lên?

- **Mười giây chơi.** Hai người khiêng cái chum rượu, chạy chậm, không đánh được. Hai người còn lại dọn đường. Quái đông dần. Bỏ chum lại hay cố?
- **Luật.** Cửa không khoá nữa. Đồ quý là vật thật, nặng, vỡ được. Càng sâu càng đáng giá, ở càng lâu quái càng dữ. Tự chọn lúc quay lên. Điểm của lượt là những thứ đem về, bày ra trong quán.
- **Khoảnh khắc gánh cả vòng:** "một phòng nữa thôi".
- **Đổi gì.** Cả cấu trúc lượt: tầng, cửa, đợt quái, vai của trùm.
- **Rủi ro.** Chơi một mình nhạt hẳn. Đồng đội máy phải biết khiêng. Đồng bộ vật khiêng chung qua mạng khó. Lớn hơn hướng A nhiều.
- **Gần nhất.** Lethal Company, R.E.P.O. Khác ở chỗ đánh nhau thật và có quán để bày đồ.

### C. Giữ Quán

> Ban ngày xuống hầm lấy đồ, ban đêm giữ quán khỏi lũ quái trèo lên.

- **Mười giây chơi.** Kê bàn chặn cửa, đẩy nồi dầu ra lối vào, chạy qua cứu bác bếp.
- **Luật.** Một lượt là ba ngày đêm. Phòng dưới hầm cho đồ kê, đồ bẫy. Người được cứu mỗi người giữ một góc quán.
- **Khoảnh khắc gánh cả vòng:** một phút trước khi trời tối.
- **Rủi ro.** Hai game trong một, phần nào cũng dễ nửa vời. Quán phải đủ chỗ đánh nhau. Việc nhiều nhất trong ba hướng.
- **Gần nhất.** Orcs Must Die!, Dungeon Defenders.

### So nhanh

| | A. Quái Là Đạn | B. Khiêng Về Quán | C. Giữ Quán |
| --- | --- | --- | --- |
| Thấy khác sau bao lâu | trong đợt quái đầu tiên | sau một phòng | sau một đêm |
| Dùng lại thứ đang có | gần hết | tướng, quái, quán | tướng, quái |
| Chơi một mình | tốt | yếu | tạm |
| Vui cùng bạn | chuyền nhau | khiêng, che, bỏ nhau lại | chia góc giữ |
| Thử được trong một phòng | có | phải dựng cả tầng | phải dựng cả đêm |

**Khuyên A trước.** Nó đổi đúng chỗ giống nhất, dùng lại trùm và phòng đang có, và biết sớm có vui không. B làm được sau trên nền A: khiêng chum mà bạn đá quái mở đường. Đừng làm hai hướng cùng lúc.

## 5. Sau khi chủ dự án chọn

1. Viết một trang theo `game-pitch-document` thay cho mục 4: một câu, ba trụ cột kèm thứ mỗi trụ cột bỏ đi, ba vòng chơi, câu hỏi còn mở.
2. **Bản nháp bỏ đi** (`prototype-fast`): một phòng, một tướng bắn xa, một tướng đánh gần, ba loại quái, hình có sẵn. Để trong thư mục tạm, không vào `dist/`, không chép mã của nó sang bản thật.
3. Viết trước dấu hiệu giữ và bỏ. Mẫu cho hướng A, chủ dự án chốt số:

```text
CÂU HỎI:   Đá quái vào nhau có vui hơn đứng xa bắn không?
ĐỘNG TÁC:  chạy vào con lảo đảo.
GIỮ NẾU:   không ai chỉ, người chơi tự đá trong 30 giây đầu, và muốn chơi lại phòng đó.
BỎ NẾU:    phải giải thích mới thấy vui, hoặc vẫn thắng dễ hơn khi không đá.
CHỈNH NẾU: chỉ sai một số (lảo đảo quá ngắn, bay quá chậm).
```

4. Chủ dự án chơi thử bản nháp. Bot chỉ nói được là nó chạy, không nói được là nó vui.
5. Đạt rồi mới viết vào `dist/dungeon.js`, kèm test bất biến: chuỗi va chạm có điểm dừng, quái bay không ra ngoài tường, không kẹt trong thùng, khung hình mạng không phình.
6. Đo lại `kill-source.cjs`. Với hướng A, phần quái chết vì va, chông, thùng phải lớn hơn hẳn 6 % và không tướng nào bị bỏ lại (`tests/dungeon-run.cjs --heroes`).
7. Chỉ khi đó mới làm hình, tiếng (`tank-rush-visual-depth`, `tank-rush-feel-audio`).

## 6. Lỗi hay gặp

- Đổi vỏ (tên, chủ đề, hình) rồi gọi là khác.
- Thêm cái mới mà giữ nguyên mọi cái cũ: cái mới thành món phụ.
- Làm đòn phối hợp mà chỉ một cặp tướng dùng được, hoặc lệch nửa giây là hỏng. Chơi mạng luôn trễ.
- Bỏ những thứ chủ dự án đã xin cho giống: nút trên điện thoại, chọn tướng trong quán, phòng gọn, chơi cùng bạn.
