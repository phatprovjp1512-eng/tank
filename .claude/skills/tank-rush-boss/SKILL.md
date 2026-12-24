---
name: tank-rush-boss
description: Cầu nối cho trùm Hầm Ngục của Tank Rush, gồm thanh Thế, ba giai đoạn, điểm yếu riêng của từng trùm, huy chương, phòng trùm, quái đầu đàn, hiệu ứng khi vỡ Thế. Nói rõ dist/bosses.js làm việc thế nào, cách thêm một trùm hoặc một đòn, các con số phải giữ, công cụ chụp từng khoảnh khắc trận trùm và đo bot đánh trùm. Dùng khi thêm hay sửa trùm, khi người dùng nói trùm nhàm, dễ, khó, bất công, đánh trùm nào cũng giống nhau.
license: MIT
---

# Trùm Hầm Ngục

Sáu trùm, mỗi tầng hai con, mỗi lượt gặp ba. Luật ở `dist/bosses.js`, hình ở `dist/boss-art.js`, phòng và quái thường ở `tank-rush-dungeon`.

## 1. Trùm ở đây sâu ở chỗ nào

**Mỗi trùm hỏi đúng một câu, và trả lời đúng thì trùm vỡ Thế.** Không phải nhiều máu hơn, không phải nhiều đòn hơn.

| Trùm | Câu hỏi | Trả lời |
| --- | --- | --- |
| Vua Nhớt (`vua`) | Lúc nó há miệng hút, chạy hay ở lại? | Bắn vào họng, hoặc dụ nó nuốt thùng nổ |
| Lão Thợ Rèn (`lo`) | Lão càng đánh càng nóng, đứng đâu? | Dụ lão đạp xuống vũng nước |
| Cua Pha Lê (`cua`) | Mai cứng, đánh vào đâu? | Né cho nó đâm vào tường; vỡ một lần là vỡ luôn mai |
| Bà Chúa Tơ (`nhenchua`) | Bà ta trên trần, bắn không tới? | Phá hết chốt tơ, kéo bà ta rơi xuống |
| Tướng Quân Mộ (`tuongquan`) | Có dám ngừng tay không? | Hắn thủ thế thì đừng đánh. Né sát mũi giáo |
| Nghê Đá (`nghe`) | Đòn mạnh vô dụng, đánh sao? | Lúc hóa đá, đếm số nhát chứ không đếm sát thương |

**Thanh Thế** (`STANCE`): đầy là 100. Mất vì ba thứ: đánh thường (mất 30 % máu trùm mới tự vỡ một lần), trả lời đúng câu hỏi (nhanh hơn nhiều), và **né sát** (mọi trùm). Vỡ thì trùm nằm 4,2 giây, ăn thêm sát thương, và **Q của cả đội sẵn sàng**. Ba giây không ai đánh thì Thế đầy lại dần. Đây là vòng lặp chính: đọc đòn → né sát hoặc đúng bài → vỡ → dồn Q → trùm giận.

**Ba giai đoạn** ở 2/3 và 1/3 máu (`*change`). Đổi giai đoạn: trùm gầm, dọn sạch đạn, đẩy người ra, rồi **đổi căn phòng hoặc đổi luật** (hàm `<tên>Stage`). Trong lúc đổi không ăn đòn.

**Năm huy chương** (`DEEDS`): Đã Hạ, Nhanh Tay, Đứng Vững, Đúng Bài, Chân Khéo. Chúng nói cho người đã thắng biết còn cách thắng đẹp hơn. Bảng Truy Nã ở quán trọ giữ lại (xem `tank-rush-camp`).

## 2. Đọc skill nào

| Việc | Skill |
| --- | --- |
| Tìm dạng trận khác hẳn sáu trận đang có | `boss-paradigms` (16 cấu trúc) |
| Dựng một đòn: báo, chốt, chạm, nghỉ | `game-bosses`, rồi `combat-design` |
| Một câu hỏi, một hành động lõi | `enemy-design` |
| Khoảnh khắc hạ trùm | `reward-moments` |
| Đòn có đọc được giữa hiệu ứng không | `visual-legibility`, `tank-rush-visual-depth` |

## 3. Luật không được phá

- Báo trước ít nhất 0,45 giây với đòn thường, 0,7 giây với đòn mạnh. Vệt đỏ hoặc động tác, tốt nhất là cả hai.
- Đỏ và cam trên sàn = sắp đau. Không dùng hai màu đó để trang trí phòng có đánh nhau.
- Sau chuỗi đòn luôn có một khoảng nghỉ (`stun` 0,7–1,2 giây). Người chơi đánh trong khoảng đó.
- Điểm yếu phải **nhìn thấy được** trước khi đọc chữ: họng mở, người đỏ rực, chốt tơ dưới đất. Dòng nhắc (`HINTS`) chỉ hiện vài lần đầu.
- Không ai bắt buộc phải làm đúng bài mới thắng: đánh thường vẫn hạ được, chỉ lâu hơn.
- Trùm chưa dùng điểm yếu của nó thì phải dùng sớm: `this.swear('hut')` bảo đảm đòn đó xuất hiện trong mỗi giai đoạn.
- Không phép thuật, không chép trùm của game khác, tên tiếng Việt, đồ vật có thật.
- Chơi một mình phải thắng được. Đội bốn người không được đứng yên bắn mà thắng.
- Đánh trong khu khoá kín, ở hầm lẫn ở ngoài đất (`tank-rush-guild` mục 5c). Đòn nào cũng phải né được **bên trong** khu đó: thêm đòn rộng thì thử ở sân nhỏ nhất.

## 4. Thêm một trùm

1. Viết câu hỏi và câu trả lời, mỗi thứ một dòng. Trùng với bảng trên thì tìm câu khác.
2. Dòng trong `DEFS` (máu cơ bản khoảng 1.350–1.700; `SCALE` trong `dungeon.js` nhân theo tầng và số người), `LAYOUT` (phòng riêng phục vụ câu hỏi: cần nước thì có nước), `HINTS`, và thêm vào `FLOORS`.
3. Bộ não `*ten()` trong `BRAINS`: `yield* this.intro()`, rồi vòng lặp `this.choose({đòn: trọng số})`. Đòn dùng `d.circle`, `d.lane`, `d.cone`, `this.dash`, `this.ring`: chúng tự vẽ vệt báo.
4. Trả lời đúng thì gọi `d.crack(this, n, true)`: trừ Thế và tính vào huy chương Đúng Bài. Đổi luật ở `*tenStage(stage)`.
5. Hình: `assets/art-src/quai/art.py`, dựng bằng `python3 -B assets/art-src/quai/build.py`, xem phóng to bằng `--look`.
6. Dáng và vệt riêng của nó trên sàn: `dist/boss-art.js`. Tiếng: thêm `case` trong `sound()` của `dist/app.js`. Nhạc trùm tự chạy (`dist/music.js`).
7. Trùm tầng 1 và 2: hai di vật (`TALENTS` có `boss: 'ten'`). Mọi trùm: bệ thờ ở quán trọ.
8. Trạng thái mới phải đi qua mạng: `pack`, `valid`, và `tests/bosses.cjs`.

## 5. Đo và xem

```bash
node tests/bosses.cjs
```

Từng luật: Thế, vỡ, giai đoạn, điểm yếu từng con, đầu đàn, phòng sự kiện, bậc, món ăn.

```bash
node .claude/skills/tank-rush-boss/scripts/boss-report.cjs 12
```

Bot đấu từng trùm. Thêm `--boss nghe`, `--size 2`, `--tier 3`, `--heroes`. Khoảng 35 giây.

```bash
node .claude/skills/tank-rush-boss/scripts/boss-shots.cjs /tmp/trum vua@hut cua@vothe+.3 nghe#3 phong-suoi --sheet
```

Chụp đúng khoảnh khắc: `@` là lúc một sự kiện xảy ra, `#3` là giai đoạn ba, `phong-…` là phòng sự kiện, `tl-…` là hiệu ứng Tài Lẻ. `--strip` chụp sáu khung liền nhau. Chạy thẳng từ `dist/`, không cần dựng.

**Mốc đang có (22/12/2026, bot, 12 trận mỗi dòng, bậc 0):**

| Trùm | Thắng khi đi 1 / 2 / 4 người | Giây | Vỡ Thế mỗi trận |
| --- | --- | --- | --- |
| Vua Nhớt | 67 / 100 / 100 % | 41–48 | 1,4–2,0 |
| Lão Thợ Rèn | 75 / 83 / 100 % | 37–43 | 1,8–2,4 |
| Cua Pha Lê | 92 / 100 / 100 % | 43–53 | 2,7–2,9 |
| Bà Chúa Tơ | 92 / 100 / 100 % | 54–66 | 2,3–2,8 |
| Tướng Quân Mộ | 58 / 83 / 100 % | 52–55 | 2,4–3,1 |
| Nghê Đá | 92 / 100 / 100 % | 55–69 | 2,8–3,3 |

Mười hai trận chỉ đủ thấy lệch lớn (chênh 25 điểm vẫn có thể là may rủi). Bot không biết tìm điểm yếu, người thật vỡ Thế nhanh hơn. Giữ: 40–70 giây, ba giai đoạn dài gần bằng nhau, ít nhất một lần vỡ Thế mỗi trận.

## 6. Bẫy đã dính

- Trùm bay hoặc treo trần (`up`) thì đạn bay qua: mọi thứ tính "gần trùm" phải bỏ qua lúc đó.
- Kẹt trong hồ hoặc khối đá sau cú nhảy: hạ cánh luôn qua `d.inside(x, y, r)` và `d.crush`.
- Đổi giai đoạn giữa lúc đang nằm vì vỡ Thế: chờ nằm xong rồi mới đổi, nếu không đội mất phần thưởng.
- Máu trùm nhân theo tầng, bậc và số người: 4 người ở bậc 8 là 13.533. `validFrame` trong `dist/network.js` từng chặn ở 5.000, nên máy bạn bè từ chối cả trận trùm mà test một máy không thấy. Đổi `SCALE` hay `hp` thì chạy `node tests/audit.cjs explore`: nó đấu cả sáu trùm với 4 người ở bậc 8 và đọc từng khung hình như máy khách.
- `poise` gửi qua mạng là số nguyên 0–100. Số lẻ làm khách từ chối khung hình.
