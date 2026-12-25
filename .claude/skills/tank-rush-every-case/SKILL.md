---
name: tank-rush-every-case
description: Cầu nối cho việc tìm lỗi trong Tank Rush ở những chỗ người chơi không đi theo kịch bản - lang thang, đứng im, bấm loạn, bỏ ghế lúc phải ngồi, lướt hết chữ, thoát giữa chừng, đi một mình hay tám người, máy làm mất hình đã vẽ. Kèm bảng trường hợp phải thử cho mỗi cảnh, công cụ tests/monkey.cjs và bài thử mất hình trong browser-smoke, và các loại lỗi đã gặp cùng cách sửa. Dùng khi vừa thêm hay sửa một chuyến, khi người dùng nói lỗi quá nhiều, chưa có logic, check mọi trường hợp, đứng kẹt, đen màn hình, hoặc trước khi giao một chuyến mới.
---

# Mọi trường hợp

Bot chơi đúng kịch bản nên không bao giờ thấy lỗi mà người thật gặp. Người thật đi lung tung. Skill này gom cách chơi sai một cách có hệ thống.

## 1. Bảng phải đi qua cho mỗi cảnh

| Hỏi | Ví dụ đã dính |
| --- | --- |
| Người chơi **không làm gì** thì sao? | Đứng im đọc chữ: đồng hồ vẫn chạy, hết giờ mà chưa hiểu gì |
| Làm **ngược** với lời dặn? | Uống trà không sao cả, tờ giấy dặn thành vô nghĩa |
| Trốn vào **chỗ khác** chỗ mình nghĩ? | Người Soát Vé chỉ đi lối giữa, đứng trong buồng lái là an toàn mãi |
| Làm việc sau **trước** việc trước? | Tìm ra thanh sắt rồi mới thử mở cửa |
| Lướt hết chữ, giữ phím E? | Trôi mất câu vừa hiện |
| Quay lại lần hai, lần ba? | Lời chào "Mình đang ở đâu vậy?" lặp lại như chưa từng tới |
| Một người, hai, bốn, tám? | Tám người chặn cửa, bạn máy kẹt giữa hai hàng ghế |
| Bấm **bắn, chiêu Q** lúc đang nằm, ngồi thắt dây, núp trong tủ, đã lên thuyền? | Đạn bay ra từ gầm bàn, Lao Thủ nhảy khỏi ghế máy bay lên trời |
| Bấm một món **đúng lúc bị bắt**, đúng lúc qua cửa? | Vừa bị bồng về giường vừa đọc tờ giấy ở phòng kia |
| Cả đội cùng qua một cửa thì **đứng ở đâu**? | Bạn máy hiện ra đúng một chỗ, bốn người thành một |
| Một người **thoát** giữa lúc hai người phải cùng làm? | Chờ mãi người không còn đó |
| Gục đúng lúc chuyển cảnh? | Người nằm lại bản đồ cũ |
| Máy **mất hình** đã vẽ sẵn (card đồ hoạ khởi động lại, máy ngủ)? | Sàn máy bay đen thui, lộ trời |
| Màn hình điện thoại, dọc và ngang? | Bảng mục tiêu đè lên hộp thoại |
| Kẻ địch, vật cản tới được mọi chỗ người chơi tới được không? | |

Viết một cảnh mới xong thì đi từng dòng, ghi câu trả lời. Dòng nào không trả lời được là lỗi chưa tìm ra.

## 2. Con khỉ bấm phím

```bash
node tests/monkey.cjs
```

```bash
LOI=nguoc,lao MANY=1,3,8 SEEDS=3 node tests/monkey.cjs dao:2
```

Sáu kiểu người (`lang` lang thang, `dung` đứng im, `luc` lục hết, `nguoc` làm ngược, `lao` lướt chữ, `roi` bỏ về giữa chừng) quậy 150 giây, rồi mới có người chơi tử tế. Báo lỗi khi:

- chuyến không kết thúc được nữa;
- quá lâu không có mục tiêu, hoặc màn hình tối quá lâu;
- có người đứng trong tường, hoặc món đồ nằm chỗ không ai tới được;
- câu nói còn lỗ `{…}`, hoặc cả đội bị giữ yên mà không ai nói.

Thấy lỗi thì chạy lại đúng hạt giống đó với `V=1`. **Kiểm xem lỗi của game hay của bài thử**: hai trong năm lỗi đầu tiên là do bài thử tự gỡ tay bot ra.

## 3. Mất hình

Trình duyệt được quyền xoá mọi canvas đã vẽ mà không báo. Game giữ rất nhiều hình vẽ sẵn, nên:

- Ai giữ hình vẽ sẵn trong biến phải đăng ký xoá: `(globalThis.Repaint ??= []).push(() => cache.clear())`. Quên là chỗ đó đen vĩnh viễn.
- `keepPictures` trong `dist/render.js` nhìn một "con chim báo" mỗi giây; chim mất là vẽ lại hết.
- `tests/browser-smoke.cjs` xoá trắng mọi canvas ở cả năm chế độ rồi đòi hình trở lại, và đòi không vẽ lại khi chưa mất gì.

## 4. Lỗi thường gặp và chỗ sửa

| Dấu hiệu | Chỗ nhìn |
| --- | --- |
| Bắn được từ chỗ không nên bắn | Gọi `d.noHands(p, i)` (`trek.js`) mỗi nhịp khi người đó bị giữ yên. Ai có `away` thì đã tự được giữ |
| Đồng đội đứng chồng lên nhau trong nhà | Trong nhà bạn bè đi xuyên qua nhau (`d.thin`), nên chỗ đứng do `gather` và `aside` trong `explore.js` lo |
| Bạn máy đi tới đi lui một chỗ | `Trek.leg` tìm đường quanh đồ đạc; đừng dùng `Engine.kit.waypoint` trong phòng có ghế, tủ |
| Mọi thứ đứng yên mãi | `d.still` hoặc `t.held` chưa trả lại |
| Vòng chờ không bao giờ xong | `t.until` chờ một người đã gục hoặc đã thoát: lọc `!p.away` |
| Chữ và hình nói hai chuyện | Đọc `line-shots.cjs` (skill `tank-rush-dialogue`) kèm hình |
| Bấm vào không ăn | Có `spot` khác nằm gần hơn; xem `r` và thứ tự |
| Đang chờ đủ người mà chỗ đứng biến mất | Cảnh khác (nổ, ngủ, bị bắt) xoá `t.v.plates`. `t.together` tự đặt lại khi mắt đã mở; đừng xoá bằng tay rồi chờ |
| Đồ đẩy được trượt quá chỗ | Vị trí tính từ tiến độ cao nhất (`Math.max(cũ, gốc + tiến độ × quãng)`), không cộng dồn mỗi nhịp. Khối chặn đường gỡ bằng `d.unbolt(khối)`, dựng lại bằng `d.unbolt(khối, true)` |
| Một người ngủ mà cả màn hình tối | `t.v.lids` là mắt của cả đội; một người thì dùng `t.v.naps` (số thứ tự người đó) cộng `lay` và `d.noHands` mỗi nhịp |
| Lại gần chỗ này mà chỗ khác sáng viền | `lit` ở `t.use`, `look` ở `t.put`, `t.together` phải là đồ có thật ngay đó. Bảng đổi tên `look` sang đồ nằm trong hàm vẽ viền vàng của `trek-art.js` |
| Việc bám vào một ghế có sẵn khách | Đội 7, 8 người ngồi lấn sang ghế đó: chọn ghế theo số người, và bỏ việc đi khi không còn đúng lúc |

Skill cùng nhóm: `tank-rush-qa` (thang kiểm tra trước khi đẩy), `tank-rush-continuity`, `gamedev-craft-playtesting`.
