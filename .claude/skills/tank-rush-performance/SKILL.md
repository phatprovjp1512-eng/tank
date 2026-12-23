---
name: tank-rush-performance
description: Cầu nối cho hiệu năng của Tank Rush trên Canvas 2D, gồm khung hình giật, tụt FPS, máy nóng, giật lần đầu gặp hiệu ứng, bản đồ lớn, nhiều hạt, bot nặng, dung lượng tệp. Có công cụ đo thời gian tính luật và thời gian vẽ ở từng cảnh, so trước và sau, giả máy yếu. Nói rõ các bộ đệm hình đang có và luật khi thêm hiệu ứng hay mở rộng bản đồ. Dùng khi người dùng báo giật, lag khi chơi một mình, trước khi tăng số người, cỡ bản đồ hay số hạt, và sau khi sửa vòng vẽ.
license: MIT
---

# Tank Rush: hiệu năng

"Lag" có hai loại. Chơi một mình cũng giật thì ở đây. Chỉ giật khi chơi mạng thì sang `tank-rush-netcode`. Phương pháp chung về khung trễ và nhịp màn hình: `gamedev-craft-frame-pacing`. Nhân vật rung hay lệch so với nền: `gamedev-craft-movement`.

## 1. Đo trước khi sửa

```bash
node build.mjs && node bundle.cjs releases/Tank-Rush.html
```

```bash
node .claude/skills/tank-rush-performance/scripts/perf-report.cjs --save /tmp/claude-0/before.json
```

Sửa xong dựng lại, rồi:

```bash
node .claude/skills/tank-rush-performance/scripts/perf-report.cjs --against /tmp/claude-0/before.json
```

Chín cảnh: `quick team brawl dungeon boss lobby plane ground fight`. Đủ chín cảnh mất khoảng 55 giây; ghi tên một cảnh để chạy riêng. `--slow 4` làm CPU chậm bốn lần, gần giống điện thoại tầm trung. Đừng chạy việc nặng khác cùng lúc, và đo ít nhất hai lần: chênh lệch nhỏ hơn mức dao động giữa hai lần đo thì không tính.

Kết quả 22/12/2026, tính bằng ms. "Luật" gồm cả bot, "vẽ" là lệnh canvas, cả hai là trung vị. "95%" là luật cộng vẽ. Một khung 60 Hz có 16,7 ms:

| Cảnh | Máy thường: luật / vẽ / 95% | CPU chậm 4 lần: luật / vẽ / 95% | Khung/giây khi chậm 4 lần |
| --- | --- | --- | --- |
| Bắn Nhanh | 0,1 / 0,5 / 1,0 | 0,5 / 1,9 / 3,9 | 60 |
| Đấu Đội | 0,2 / 0,5 / 1,1 | 0,9 / 3,2 / 7,1 | 49 |
| Hỗn Chiến | 0,2 / 0,6 / 1,2 | 0,5 / 1,7 / 3,6 | 60 |
| Hầm Ngục: phòng đông quái | – | 95%: 7,7 | 46 |
| Hầm Ngục: trùm | – | 95%: 8,4 | 43 |
| Chạy Bo: sảnh | 0,2 / 0,5 / 1,0 | 0,5 / 2,0 / 3,8 | 60 |
| Chạy Bo: máy bay | 0,1 / 0,9 / 1,3 | 0,4 / 3,1 / 8,2 | **37–44** |
| Chạy Bo: rơi và bung dù | 0,1 / 0,3 / 2,1 | 0,8 / 2,9 / 3,7 | 29–45 |
| Chạy Bo: dưới đất, còn đông | 0,3 / 0,7 / 1,5 | 1,6 / 2,2 / 5,8 | 49 |
| Chạy Bo: giao tranh cuối | 0,2 / 0,6 / 1,0 | 0,9 / 2,0 / 9,1 | 56 |

Đọc số này thế nào:

- Máy tính thường còn dư rất nhiều. Đừng tối ưu cho máy tính khi chưa đo được chỗ chậm.
- Máy yếu thì **lúc ngồi máy bay** nặng nhất: cả màn hình trôi, mỗi giây cần khoảng 50 mảnh nền mới. JavaScript chỉ tốn 8 ms, phần còn lại là trình duyệt tô điểm ảnh. Tắt thử từng lớp (mây, viền tối, máy bay, bụi) thì mỗi lớp chỉ trả lại vài khung, không có thủ phạm riêng. Máy thử không có GPU nên phần này bị thổi phồng; điện thoại thật có thể khá hơn. Phải nhờ người dùng thử trên máy của họ mới biết.
- Trước khi có `dist/scenery.js`, cùng phép đo cho máy bay 55, dưới đất 42–51, sảnh 59, giao tranh 58 khung/giây.
- Máy bay được xoay sẵn một lần đúng cỡ màn hình (`turnedPlane`), mỗi khung chỉ chép: xoay ảnh lớn mỗi khung tốn khoảng 5 khung/giây ở máy yếu. Bóng mây dưới đất tắt dần khi lên cao vì lớp sương đã thay nó. So hai bản phải dùng cùng số ngẫu nhiên và chạy xen kẽ: cùng một bản, hai lần đo cảnh máy bay có thể lệch 10 khung/giây.
- Muốn nhẹ nữa thì bắt đầu từ: ít lớp vẽ chồng lên nhau hơn, và bot ở xa người chơi nghĩ thưa hơn.

Khi người dùng báo giật, hỏi máy gì, trình duyệt gì, cảnh nào.

## 2. Những bộ đệm đang có, đừng phá

- **Nền và bụi** do `dist/scenery.js` vẽ theo mảnh 128 px, trong một Worker, trước khi camera tới (`hire`, `ahead`, `blitGround`). Giữ tối đa 260 mảnh và 400 bụi. Trang cấm Worker thì vẽ trên luồng chính, mỗi khung vài ms; mảnh chưa kịp thì hiện bản phác. Không dựng cả bản đồ vào một canvas: iOS không cho quá khoảng 16,7 triệu điểm ảnh.
- **Viền tối hai mép** (`falloff`) dựng một lần đúng cỡ màn hình. Từng là ảnh nhỏ kéo giãn mỗi khung và lấy mất một phần ba số khung hình ở máy yếu.
- **Hình nhân vật** cắt từ sheet trong `dist/sprites.js`. Máy bay, dù vẽ một lần rồi giữ lại.
- **Bản đồ nhỏ và sương mù** có canvas riêng.
- **Bot** nghĩ mỗi 0,10–0,175 giây (`brain.delay`), tìm đường lại mỗi 1,15–1,85 giây (`brain.route`). Các bot lệch nhịp nhau nhờ số ngẫu nhiên.

## 3. Luật khi thêm thứ mới

- Chỉ vẽ thứ trong tầm nhìn: so với `camX`, `camY`, `960/Z`, `576/Z`. Trên đảo lớn, đa số người và đạn ở ngoài màn hình.
- Không dùng `shadowBlur` và `filter`. Hiện không có chỗ nào dùng. Bóng và quầng sáng vẽ bằng hình hoặc sprite.
- Chuyển màu, nét chữ, hình phức tạp: vẽ một lần ra canvas nhỏ, sau đó `drawImage`.
- Hạt sống dưới khoảng 0,6 giây, một sự kiện thường thêm 6–14 hạt, chiêu lớn tới 40. Nhân với 20 người trước khi quyết định.
- Không tạo mảng hay đối tượng lớn mỗi khung trong `step` và `draw`. Hàm chạy cho từng cặp (người × người, đạn × tường) phải lọc theo khoảng cách trước.
- Thời gian luôn nhân `dt`; làm mượt dùng `1-Math.exp(-k*dt)`, không dùng hệ số cố định mỗi khung, vì màn hình 120 Hz sẽ chạy khác.
- `dt` bị chặn ở 0,1 giây trong `loop`. Quay lại từ tab ẩn không được nhảy cóc.

## 4. Khi mở rộng quy mô

Trước khi tăng cỡ bản đồ, số người hay số cổng, kiểm tra cả ba chỗ:

1. `perf-report.cjs` (cảnh `ground`, `fight`, thêm `--slow 4`).
2. Giới hạn trong `validFrame` và cỡ khung hình: `tank-rush-netcode/scripts/net-report.cjs`.
3. `tests/audit.cjs`: khung đầy đủ phải dưới 1 MB.

Tệp một trang `releases/Tank-Rush.html` khoảng 1,6 MB, phần lớn là sprite. Ảnh mới nên giữ bảng màu nhỏ và không có vùng trống thừa.
