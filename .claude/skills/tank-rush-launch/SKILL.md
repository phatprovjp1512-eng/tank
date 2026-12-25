---
name: tank-rush-launch
description: Cầu nối cho việc đưa Tank Rush ra cho người khác chơi, gồm game đang ở mức nào (công tắc chơi thử, tài khoản, chơi mạng, dung lượng), mời ai trước ai sau, xem người lạ chơi thử thế nào, việc phải xong trước khi mở cho mọi người, viết thông báo bản mới, lập nhóm người chơi. Dùng khi chủ dự án muốn cho bạn bè thử, mở bản thử, phát hành, đăng bài giới thiệu, làm đoạn phim giới thiệu, hay lập nhóm Discord, Facebook.
license: MIT
---

# Tank Rush: đưa game ra cho người chơi

Claude chỉ lên kế hoạch, viết nháp, chuẩn bị bản dựng. **Đăng bài, gửi tin, mở công khai, đẩy lên `main` là do chủ dự án quyết**, mỗi lần đều hỏi.

## 1. Skill nào cho việc gì

| Việc | Đọc |
| --- | --- |
| Game đủ sẵn sàng chưa, mời vòng người nào tiếp, thông báo gì to, gì nhỏ | `launch`, và `launch/references/launch-day.md` vào ngày mở |
| Lập nhóm người chơi, tối chơi chung hằng tuần, đón người mới | `community-marketing` |
| Người mới bỏ ở đâu, học cách chơi thế nào | `gamedev-craft-onboarding`, `gamedev-craft-playtesting` |
| Soát chất lượng lần cuối | `tank-rush-qa`, `game-quality-gate` |
| Trang giới thiệu, ảnh bìa, bảng chữ | `frontend-design`, `tank-rush-painting` |
| Chữ trong thông báo, bài đăng | `viet-nhu-nguoi`, `writing-principles` |

## 2. Game đang ở mức nào (đọc mã ngày 25/12/2026)

| Điều | Hiện trạng | Vì sao đáng lo khi có người lạ |
| --- | --- | --- |
| `OPEN_TEST` (đầu `dist/app.js`) | Đang bật: không đăng nhập, mở đủ 8 tướng | Tắt đi là hiện lại bảng "Nhập Gmail và tạo mật khẩu" |
| Bảng Gmail và mật khẩu | Chỉ lưu trong trình duyệt, không gửi đi đâu, không xác minh | Nhiều người sẽ gõ mật khẩu Gmail thật, và trang trông như trang lừa đảo. **Đừng bật lại y như cũ**: đổi thành chỉ đặt tên, hoặc dùng đăng nhập thật |
| Chơi mạng | Máy chủ phòng tính luật; nối nhau qua dịch vụ công cộng của PeerJS | Chủ phòng thoát là hết trận. Dịch vụ đó hỏng thì không ai vào phòng được |
| Bản một tệp | 9,2 MB, nén còn khoảng 5,8 MB | Mạng điện thoại yếu phải chờ: đo trước khi gửi liên kết |
| Hành trình đã lưu | Nằm trong trình duyệt của từng người | Đổi địa chỉ trang hay xoá dữ liệu là mất. Đổi cách lưu phải đọc được bản cũ |
| Lỗi của người chơi | Game không gửi gì về | Không biết ai gặp lỗi nếu họ không kể. Cần một chỗ để báo |

Con số cũ dần: đọc lại mã trước khi dùng bảng này.

## 3. Một điều đem ra khoe

Game có nhiều chế độ. Lời giới thiệu chỉ nói **một**: *cùng bạn nhận việc ở quán, bước qua cổng, mỗi việc là một câu chuyện*. Chế độ khác để người chơi tự thấy.

Việc cho người chơi lần đầu phải ngắn, một người cũng xong: chọn cấp B. Chuyến Bay 07 dài hai tới ba tiếng, để dành cho người đã thích game, và **đừng lộ cú lật** trong ảnh, bài viết hay phim giới thiệu.

## 4. Bốn vòng người

| Vòng | Ai | Muốn biết gì | Qua vòng khi |
| --- | --- | --- | --- |
| 1 | Bạn bè, ngồi cạnh hoặc gọi thoại | Chỗ nào họ đứng im, chỗ nào họ cười | Họ xong một việc mà không ai chỉ |
| 2 | 5–10 người lạ, mời từng người | Có tự chơi được không, máy họ có chạy nổi không | Quá nửa muốn chơi thêm một việc |
| 3 | Một nhóm có sẵn, ghi rõ "bản thử" | Phòng đông, máy yếu, mạng kém, người phá | Hai tuần không có lỗi chặn đường |
| 4 | Mọi người | | |

Xem người khác chơi thì **đừng nói gì**. Ghi giờ và việc: "2:10 đi vòng quanh quầy, không biết bấm vào ai". Xong mới hỏi ba câu:

1. Bạn vừa làm gì trong đó? (Kể lại sai chỗ nào là chỗ game nói chưa rõ.)
2. Lúc nào chán nhất?
3. Mai có mở lại không, và rủ ai?

"Hay không?" thì ai cũng nói hay. Đừng hỏi câu đó.

## 5. Phải xong trước vòng 3

- Quyết chuyện tài khoản (mục 2).
- Có chỗ báo lỗi, không đòi tên thật, tuổi hay số điện thoại. Người chơi có thể là trẻ em.
- Đi hết `tank-rush-qa`, cộng một lần chơi mạng thật giữa hai nhà khác nhau, một máy là điện thoại.
- Ghi đủ giấy phép của phông chữ và thư viện (README, mục Phụ thuộc và giấy phép).
- Có cách mời người phá ra khỏi phòng: hiện chủ phòng chưa có nút này.
- Biết bản tốt gần nhất nằm ở commit nào để quay lại.

## 6. Viết thông báo

- Câu đầu là điều người chơi **làm được**, không phải điều mình đã làm. "Có thêm một khách sạn hai mươi bốn phòng để lục" hơn "Cập nhật hệ thống khám phá".
- To: việc mới, tướng mới, chế độ mới. Vừa: sân mới, trùm sửa lại. Nhỏ: sửa lỗi, gom vào một danh sách.
- Không nhắc tên game khác để ví. Không bịa lời khen, số người chơi, đánh giá.
- Không đếm ngược, không doạ "chỉ hôm nay" (`tank-rush-camp` mục 2).
- Đoạn phim giới thiệu: quay thẳng game đang chạy, 15–30 giây, vào hình là thấy đang chơi. Các script chụp hình sẵn có dựng lại đúng cảnh cần quay.
