# Tank Rush

Game xe tăng mê cung 1–4 người. Mở dist/index.html để chơi dạng khách. Chạy `node bundle.cjs Tank-Rush.html` để gói tất cả hình ảnh, phông chữ và mã game vào một tệp.

* WASD hoặc phím mũi tên để lái theo 8 hướng. Ngắm bằng chuột và bắn bằng chuột trái hoặc Space. Có thể ngắm một hướng trong khi di chuyển theo hướng khác.
* Chơi cùng máy dùng WASD và chuột cho xe xanh. Xe đỏ đi bằng phím mũi tên, bắn bằng Enter. Xe đỏ mặc định ngắm theo hướng lái. Dùng phím dấu phẩy và dấu chấm để xoay tháp pháo riêng.
* Điện thoại dùng cần trái để lái, chạm hoặc kéo nút bên phải để bắn. Với laser và tên lửa, kéo để ngắm và thả để bắn.
* Chọn Tạo phòng để mời tối đa 3 người khác bằng mã 6 ký tự hoặc liên kết. Mọi người cần dùng cùng phiên bản game. Chủ phòng giữ tab ở phía trước trong suốt trận.
* Xe sống sót cuối cùng được 1 điểm. Ai đạt 5 điểm trước sẽ thắng trận. Nhặt vật phẩm ngẫu nhiên sau 3–6 giây đầu tiên, mỗi 5–8 giây tiếp theo. Xem mục Cách chơi để biết tác dụng của từng loại.

Phòng dùng WebRTC, với PeerJS Cloud để kết nối và BroadcastChannel cho các thẻ trong cùng trình duyệt. Một số mạng có thể hạn chế WebRTC. Khi chủ phòng thoát, phòng sẽ đóng. Chủ phòng chạy mô phỏng chính. Máy khách tự mô phỏng chuyển động xe của mình và hiệu chỉnh theo phản hồi của chủ phòng.

Đăng nhập bằng ChatGPT là tùy chọn trên trang Sites. Sites xác thực người chơi. Worker chuyển mã tài khoản thành khóa hồ sơ riêng cho trò chơi. Trình duyệt lưu biệt danh và thống kê theo khóa này trên từng thiết bị. Chỉ biệt danh được chia sẻ với bạn chơi. Bản HTML độc lập chơi dạng khách và có liên kết đến trang hỗ trợ đăng nhập.

## Phát triển

Dùng Node.js 24. Chạy `node tests/physics.cjs` và `node tests/rooms.cjs` để thử vật lý, vật phẩm và phòng mạng. Chạy `node build.mjs` rồi `node tests/worker.mjs` để tạo và kiểm tra Worker trước khi phát hành. Không cần cài thêm thư viện. Thư mục dist chứa mã nguồn tĩnh. Thư mục dist/server và dist/.openai chứa đầu ra máy chủ.

Phông Be Vietnam Pro và thư viện PeerJS đi kèm giấy phép trong dist.
