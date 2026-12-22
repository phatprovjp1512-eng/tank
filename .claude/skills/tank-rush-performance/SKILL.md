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

Bảy cảnh: `quick team brawl lobby plane ground fight`. Đủ bảy cảnh mất khoảng 40 giây; ghi tên một cảnh để chạy riêng. `--slow 4` làm CPU chậm bốn lần, gần giống điện thoại tầm trung. Đừng chạy việc nặng khác cùng lúc, và đo ít nhất hai lần: chênh lệch nhỏ hơn mức dao động giữa hai lần đo thì không tính.

Kết quả 22/12/2026, tính bằng ms. "Luật" gồm cả bot, "vẽ" là lệnh canvas, cả hai là trung vị. "95%" là luật cộng vẽ. Một khung 60 Hz có 16,7 ms:

| Cảnh | Máy thường: luật / vẽ / 95% | CPU chậm 4 lần: luật / vẽ / 95% | Khung/giây khi chậm 4 lần |
| --- | --- | --- | --- |
| Bắn Nhanh | 0,1 / 0,5 / 0,9 | 0,7 / 2,4 / 5,4 | 58 |
| Đấu Đội | 0,2 / 0,5 / 1,0 | 1,3 / 3,5 / 8,0 | 51–59 |
| Hỗn Chiến | 0,2 / 0,5 / 1,1 | 0,8 / 1,5 / 3,4 | 60 |
| Chạy Bo: sảnh | 0,2 / 0,6 / 1,3 | 0,6 / 2,2 / 5,3 | 59 |
| Chạy Bo: máy bay | 0,1 / 0,6 / 2,0 | 0,1 / 2,2 / 7,3 | 55 |
| Chạy Bo: dưới đất, còn đông | 0,3 / 0,6 / 1,3 | 1,6–3,0 / 2,5–3,5 / 8–11 | **42–51** |
| Chạy Bo: giao tranh cuối | 0,3 / 0,5 / 1,0 | 0,8 / 2,3 / 4,6 | 58 |

Đọc số này thế nào:

- Máy tính thường còn dư rất nhiều. Đừng tối ưu cho máy tính khi chưa đo được chỗ chậm.
- Máy yếu thì **Chạy Bo lúc mới đáp đất, còn đông người** là cảnh nặng nhất. Mỗi khung chỉ tốn 8–11 ms JavaScript mà vẫn trễ, nên phần còn lại là trình duyệt tô điểm ảnh. Máy thử không có GPU nên phần này bị thổi phồng; điện thoại thật có thể khá hơn. Phải nhờ người dùng thử trên máy của họ mới biết.
- Thử tối ưu cảnh này thì bắt đầu từ: bot ở xa người chơi nghĩ thưa hơn, và ít vật vẽ chồng lên nhau hơn.

Khi người dùng báo giật, hỏi máy gì, trình duyệt gì, cảnh nào.

## 2. Những bộ đệm đang có, đừng phá

- **Nền** dựng một lần mỗi vòng (`bake`). Bản đồ trên 13 triệu điểm ảnh thì chia mảnh 512 px, vẽ khi mảnh vào tầm nhìn, giữ tối đa 40 mảnh, mỗi khung vẽ trước một mảnh bên cạnh (`chunk`, `blitGround`). Lý do: iOS không cho canvas quá khoảng 16,7 triệu điểm ảnh.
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
