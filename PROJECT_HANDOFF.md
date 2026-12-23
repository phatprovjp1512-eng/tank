# Bàn giao Tank Rush cho Codex

> **23/12/2026.** Chế độ chính của game nay là **Hội Thợ Săn**: nhận việc ở bàn tiếp tân, qua cổng, đi một trong 17 chuyến, một mình hoặc cùng bạn. Xem mục đó trong [README.md](README.md) và `.claude/skills/tank-rush-guild/SKILL.md`.
>
> **Ghi chú 12/2026.** Tài liệu này mô tả bản xe tăng v2 lúc bàn giao. Từ đó game đã chuyển sang nhân vật chibi cầm súng, có 3 chế độ (Chạy Bo Sinh Tồn, Thám Hiểm Hầm Ngục, Bắn Nhau Nhanh), 3 tim mỗi người, phòng tối đa 12 người và tài khoản Gmail lưu cục bộ. Xem [README.md](README.md) để biết trạng thái hiện tại. Các phần bên dưới giữ lại làm lịch sử.

| Mốc | Giá trị |
| --- | --- |
| Bản phát hành đối chiếu | Sites phiên bản 2, đã triển khai công khai |
| Commit nguồn | `47bed2c82f0d02a8f2769b8d566a52d308022f51` |
| Trò chơi đang chạy | <https://tank-rush-vn.evergreenwhale8.chatgpt.site> |
| Điểm bắt đầu | [README.md](README.md) và [dist/index.html](dist/index.html) |
| Phạm vi bàn giao | Mã trò chơi, Worker, tài nguyên và bộ kiểm thử nguyên bản. Bổ sung hướng dẫn, tài liệu đối chiếu và đầu ra build. |

## 1. Ý tưởng và mục tiêu

Tank Rush là game đấu xe tăng nhìn từ trên xuống trong mê cung, gợi lại cảm giác chơi nhanh của các trò đấu tăng cổ điển. Mỗi lượt chơi cần dễ hiểu ngay từ lần đầu nhưng vẫn có chỗ cho người chơi tính đường nảy, tránh đạn của chính mình và chọn lúc dùng vật phẩm. Người chơi có thể thử một mình rồi mời bạn vào phòng mà không cần cài ứng dụng.

Yêu cầu xuyên suốt là giữ lối chơi đơn giản, đồ họa pixel có chủ ý, chuyển hướng nhanh và chơi được từ xa. Tank AZ là nguồn tham khảo về cảm giác điều khiển. Tên game, hình ảnh và mã triển khai của dự án là Tank Rush.

## 2. Quyết định đã thống nhất và phần đã hoàn thành

| Nội dung | Hành vi hiện có |
| --- | --- |
| Quyền truy cập | Chủ dự án chọn để ai có đường dẫn cũng mở được game. Vào trận trực tuyến bằng mã phòng hoặc liên kết chứa mã. |
| Chơi nhanh | Một người đối đầu hai bot Sấm và Chớp. |
| Chơi cùng máy | Hai người dùng chung bàn phím, xe xanh có thể ngắm bằng chuột. |
| Chơi từ xa | 2–4 người, chủ phòng bắt đầu và có thể cho chơi lại. Phòng đủ người hoặc đang đấu sẽ từ chối khách mới. |
| Điều khiển | Đi thẳng, lùi và chéo bằng tổ hợp phím. Nòng pháo theo chuột, nhấp trái bắn. Cần cảm ứng riêng trên điện thoại. |
| Giảm cảm giác khựng | Xe đổi hướng di chuyển ngay, không chờ xoay thân. Máy khách dự đoán vị trí xe của mình rồi hiệu chỉnh theo máy chủ phòng. Độ trễ mạng vẫn có thể ảnh hưởng. |
| Hình ảnh | Xe trên menu và trong trận vẽ bằng mã pixel. Có chuyển động xích, nòng pháo độc lập, hiệu ứng va chạm, đường ngắm và cảnh báo khi bị tên lửa khóa. |
| Hồ sơ | Chơi khách hoặc đăng nhập bằng ChatGPT trên Sites. Đổi biệt danh và xem số trận, số trận thắng trên thiết bị. |
| Phạm vi lần này | Bàn giao phiên bản hiện hành để phát triển tiếp bằng Codex và đưa lên GitHub. Không thay đổi thông số, logic hay giao diện game. |

### Luật trận và vật phẩm

Mê cung 15 × 9 ô với mỗi ô 64 đơn vị, vùng chơi 960 × 576. Mỗi vòng bắt đầu bằng đếm ngược 3 giây, có tối đa 55 giây thi đấu. Một xe còn sống được 1 điểm. Nếu không còn xe hoặc vẫn còn nhiều xe lúc hết giờ thì hòa. Đạt 5 điểm trước sẽ thắng. Mê cung và vị trí xuất phát thay đổi giữa các vòng.

Mỗi vòng khởi đầu với **0 vật phẩm**. Máy chủ phòng đợi 3–6 giây sau khi bắt đầu thi đấu mới thử sinh vật phẩm đầu. Các lần sau cách 5–8 giây. Có tối đa 3 vật phẩm trên bản đồ. Mỗi xe giữ một hiệu ứng tại một thời điểm. Nhặt món mới thay hiệu ứng cũ.

| Mã trong engine | Tên | Hành vi của phiên bản 2 |
| --- | --- | --- |
| `laser` | Laser | Dùng một lần. Đường xem trước dài tối đa 220 đơn vị, tối đa 3 lần phản xạ. Tia thật đi tối đa 3.400 đơn vị, tối đa 18 lần phản xạ, có thể trúng chính người bắn. |
| `seeker` | Tên lửa tự dò | Dùng một lần. Bay và nảy trong 5 giây đầu mà chưa gây sát thương. Sau đó khóa xe còn sống gần nhất, kể cả xe phóng, đuổi tối đa 10 giây. Có thể chọn lại nếu mục tiêu đã bị loại. |
| `shield` | Khiên | Đỡ một lần trúng đạn trong tối đa 10 giây. |
| `speed` | Tăng tốc | Tốc độ tăng từ 131 lên 190 đơn vị mỗi giây trong 8 giây. |
| `triple` | Đạn ba hướng | Bắn ba viên theo ba hướng trong 8 giây. |
| `rapid` | Liên thanh | Thời gian chờ giữa hai loạt còn 0,12 giây trong 6 giây. |
| `ghost` | Bóng ma | Miễn sát thương trong 4 giây. Xe vẫn chịu giới hạn của tường. |

Nếu đang giữ nút bắn khi nhặt laser hoặc tên lửa, cần nhả rồi bấm lại để dùng. Thời lượng bằng 0 trong bảng cấu hình của hai món này biểu thị một lần dùng.

## 3. Công nghệ và đường đi của dữ liệu

- **Máy khách** dùng HTML, CSS, JavaScript thuần, Canvas 2D, Web Audio, Pointer Events và `requestAnimationFrame`. Các script nạp theo thứ tự trong `dist/index.html`. Giữ nguyên thứ tự vì các file dùng chung `Net`, `Engine`, `Arena`, `paints` và `bonuses`.
- **Mô phỏng** nằm ở `dist/engine.js`. `Engine.step` nhận thời gian tính bằng giây và mảng input. `Engine.state` chứa người chơi, tường, đạn, vật phẩm, tia, tên lửa, sự kiện, điểm và trạng thái vòng. Các pha hiện có là `countdown`, `play`, `round`, `end`.
- **Điều khiển** nằm ở `dist/app.js`. `input` tạo lệnh. `moveA` là hướng di chuyển, `a` là góc ngắm, `turn` dùng cho người thứ hai. `Engine.movePlayer` được dùng chung giữa mô phỏng và dự đoán phía khách.
- **Mạng** dùng PeerJS 1.5.5, WebRTC và BroadcastChannel trong cùng trình duyệt. `dist/network.js` dùng tiền tố phòng `tkr-v2-`. Chủ phòng mô phỏng, nhận input và gửi trạng thái. Máy khách dùng `guestStep`, `reconcile` và `interpolate` trong `app.js`. Tường được truyền khi đổi vòng. Khi thêm trường hoặc vật phẩm, kiểm tra cả `validFrame`, xử lý input và giao thức hai phía.
- **Nhận dạng** do Sites thực hiện. Worker đọc `oai-authenticated-user-id` do Sites cung cấp, băm SHA-256 và lấy 16 byte đầu để tạo mã hồ sơ riêng cho trang. Không có cơ sở dữ liệu tài khoản của game. Khóa `rush-` trong localStorage lưu âm thanh, biệt danh và kết quả. Thống kê không tính trận chung bàn phím. Đổi trình duyệt, thiết bị hoặc tên miền có thể làm dữ liệu cũ không xuất hiện.
- **Đóng gói** dùng Node.js 24. `build.mjs` tạo Worker phục vụ HTML và các tài nguyên nhúng. `bundle.cjs` ghép bản HTML độc lập. Tài nguyên được script nhận diện theo tên, đuôi tệp và thẻ HTML. Khi thêm tài nguyên mới, kiểm tra lại cả hai cách đóng gói.

### Nơi chỉnh sửa đồ họa, bản đồ và âm thanh

| Thành phần | Nguồn chính |
| --- | --- |
| Nền máy tính và điện thoại | `dist/valley.png`, `dist/mobile.png` |
| Logo, xe hồ sơ, biểu tượng nút | `dist/logo.svg`, `dist/tank.svg`, khối SVG trong `dist/index.html` |
| Xe lớn, cờ và ánh đèn menu | `dist/showcase.js` |
| Xe trên sân, xích, tháp pháo, vật phẩm, đạn và hiệu ứng | `Arena.buildSprites`, `Arena.bake`, `Arena.draw` cùng các hàm vẽ trong `dist/render.js` |
| Mê cung, bot và kỹ năng | `maze`, `think`, `Engine.newRound`, `placeItem`, `shoot`, `advanceMissile` trong `dist/engine.js` |
| Âm thanh bắn, dội, khóa mục tiêu, nổ, thắng, menu | `unlock`, `tone`, `sound` trong `dist/app.js` tạo âm thanh khi chạy |
| Phông chữ và bố cục | Sáu tệp WOFF2, `dist/style.css` và HTML trong `dist/index.html`, `dist/app.js` |

Bản đồ được tạo lúc chạy. Xe, hiệu ứng và âm thanh phần lớn được sinh bằng mã. Dự án gốc không có bộ tệp bản đồ cố định, sprite sheet, bản nhạc, MP3 hoặc WAV riêng cần khôi phục.

## 4. Công việc đang phát triển và kế hoạch

Thư mục nguồn được bàn giao không có thay đổi mã game chưa commit. Chưa có tính năng nào được xác nhận là đang làm dở. Yêu cầu hiện tại là chuyển dự án sang Codex và chuẩn bị cho GitHub. Chưa có kho GitHub đích nào được chỉ định trong lần bàn giao. Gói này không thực hiện push hay thay đổi Site đang hoạt động.

Các bước tiếp theo đã xác định là mở thư mục trong Codex, chạy bộ kiểm thử, nhập mã vào kho GitHub do chủ dự án chọn và tiếp tục phát triển từ phiên bản 2. Chưa có danh sách tính năng mới hay mốc phát hành tiếp theo được xác nhận. Các kiểm tra bên dưới là đề xuất kỹ thuật để xác minh bản chuyển giao.

## 5. Lỗi, giới hạn và nội dung chưa xác minh

| Trường hợp | Hiện trạng và cách kiểm tra |
| --- | --- |
| Đăng nhập trên máy chủ tĩnh | Các đường dẫn xác thực do Sites quản lý. Bấm đăng nhập trên localhost hoặc GitHub Pages có thể trả về 404. Bản HTML mở từ đĩa dẫn về Site gốc. |
| Liên kết mời và đăng nhập | Liên kết mời chứa mã sau dấu `#`. Luồng đăng nhập trả về `/` và không lưu mã qua lần chuyển trang. Nếu mất mã, mở lại liên kết mời sau khi đăng nhập. |
| Chủ phòng mất kết nối | Không có chuyển chủ phòng hoặc khôi phục trận từ máy chủ riêng. Khi chủ phòng rời, phòng đóng. Khi khách rời giữa trận, bot thay khách. Thẻ chủ phòng bị đưa xuống nền có thể làm chậm trận. |
| Chơi trên mạng khác nhau | WebRTC phụ thuộc môi trường mạng và dịch vụ kết nối. Đã thử truyền dữ liệu thật giữa hai đầu kết nối trên cùng máy Cloud qua PeerJS. Chưa xác minh hai mạng gia đình độc lập. |
| Độ trễ | Lỗi phải chờ thân xe xoay mới di chuyển của phiên bản đầu đã được xử lý. Máy khách có thể thấy hiệu chỉnh vị trí khi nhận gói muộn. Chưa có số đo độ trễ trên nhiều thiết bị. |
| Phiên đăng nhập thực tế | Bài test Worker dùng danh tính giả lập, chưa thực hiện vòng đăng nhập và đăng xuất với tài khoản thật khi bàn giao. |
| Kết quả và thiết bị | Thống kê nằm ở trình duyệt. Không có đồng bộ máy chủ hoặc xếp hạng chung. Nên kiểm tra thao tác đa chạm và xoay màn hình trên thiết bị thật. |

## 6. Kiểm tra tính đầy đủ và bảo mật

- Đã đối chiếu commit với bản lưu trên Sites. Có 29 tệp theo dõi trong commit. 28 tệp ngoài README giữ nguyên nội dung tại đúng đường dẫn. README gốc nằm ở `archive/README-v2.md`.
- `dist/server/index.js`, `dist/.openai/hosting.json` và `releases/Tank-Rush.html` được kèm theo để đối chiếu. Có thể tạo lại các đầu ra bằng [hướng dẫn build](README.md#kiểm-thử-và-build).
- Bốn hình nền đã tạo được bảo toàn. Hai hình hiện tại ở `dist/`, hai hình ban đầu có sẵn xe cùng biểu tượng đời trước ở `archive/art-v1/`. Ảnh trong `archive/previews/` là tài liệu tham chiếu. Ảnh minh họa tất cả kỹ năng không phải trạng thái khởi đầu trận.
- File thư viện `dist/peerjs.min.js` trùng từng byte với bản phát hành npm 1.5.5. Bản đọc được và hai source map nằm trong `third_party/peerjs-1.5.5/`, ngoài vùng build. Thư viện dùng cấu hình kết nối công cộng mặc định của PeerJS. Không cần tài khoản hoặc khóa riêng của người phát triển.
- Có đủ tệp nguồn và tài nguyên cục bộ để chơi, kiểm thử và build. Không có tệp runtime cục bộ nào đã biết bị thiếu. `SHA256SUMS` liệt kê các tệp đã đóng gói ngoại trừ chính danh mục này.

**Phần phụ thuộc bên ngoài.** ZIP không thể chuyển giao hạ tầng xác thực, phiên đăng nhập, quyền quản trị và tên miền do Sites quản lý, dịch vụ PeerJS Cloud, kết nối WebRTC đang mở và dữ liệu localStorage trên thiết bị người chơi. Mã tích hợp của các dịch vụ này có trong ZIP.

**Phạm vi xuất.** Gói này loại trừ thư mục `.git`, thông tin đăng nhập, cookie, khóa riêng, biến môi trường, bộ nhớ đệm và công cụ thử nghiệm tạm thời ngoài kho. `.openai/hosting.json` chỉ chứa định danh dự án Sites và hai binding lưu trữ để trống. Định danh này không cấp quyền triển khai.
