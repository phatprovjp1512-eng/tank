---
name: tank-rush-netcode
description: Cầu nối cho phần chơi mạng của Tank Rush, gồm phòng, mời bằng mã, ghép trận Chạy Bo và Đấu Đội, đồng bộ trận qua PeerJS (WebRTC) với chủ phòng làm máy chủ, dự đoán và nội suy ở máy khách, kiểm tra gói tin. Nói rõ các loại gói tin, việc phải làm khi thêm một trường hay trạng thái mới, giới hạn đã đo (băng thông chủ phòng), chỗ còn yếu và cách thử nhiều người trên một máy. Dùng khi sửa dist/network.js, khi thêm dữ liệu vào trạng thái trận, khi người dùng báo giật, trễ, văng phòng, không vào được phòng hay không ghép được trận.
license: MIT
---

# Tank Rush: chơi mạng

## Skill nào cho việc gì

| Việc | Skill |
| --- | --- |
| Dự đoán, nội suy có đệm, chỉ gửi phần thay đổi, chỉ gửi thứ ở gần | `game-networking` (`references/patterns.md`, `sharp_edges.md`) |
| Vào lại phòng, giữ chỗ, đổi chủ phòng, ai được điều khiển chỗ nào | `gamedev-craft-coop` |

Hai skill đó giả định có máy chủ riêng hoặc UDP. Game này không có: đọc mục 1 trước.

## 1. Mô hình

- **Chủ phòng là máy chủ.** Trình duyệt của chủ phòng chạy `Engine` và gửi trạng thái. Máy khách chỉ gửi phím bấm và hướng ngắm, không bao giờ gửi vị trí hay sát thương. Giữ nguyên luật này.
- **Hai đường truyền.** PeerJS `{reliable:true, serialization:'raw'}` cho Internet, `BroadcastChannel` cho các tab cùng trình duyệt. Mã mới phải chạy được cả hai; test dùng `BroadcastChannel`.
- **Không có máy chủ riêng.** Ghép trận dùng các mã PeerJS cố định làm chỗ chờ: `match-team-0..2` và `match-royale-0..3`.

| Gói tin | Chiều | Nội dung |
| --- | --- | --- |
| `hello` | khách → chủ | tên, tướng, đội muốn vào, vé ghép trận |
| `roster`, `start` | chủ → khách | tên, tướng, đội, chế độ, `me` là chỗ của người nhận. `start` có thêm `match`, `target`. Hội Thợ Săn: `quest`, `crew` (tướng máy chơi), `open` |
| `input` | khách → chủ | `up/down/left/right/fire/skill/reload`, `a`, `moveA`, `skillA`, `reach`, `seq` |
| `state` | chủ → khách | cả trạng thái trận; bản đồ chỉ đi kèm khung đầu của mỗi vòng. Chuyến đi của Hội có thêm `scene`: chỉ những hàng đã đổi (`dist/wire.js`) |
| `act` | khách → chủ | trong một chuyến: `use` (bấm E), `go` (nghe xong câu `n`), `pick` (chọn `v` cho câu `n`) |
| `team`, `move`, `reject`, `ping`, `bye` | | đổi đội, chuyển cả nhóm sang phòng khác, từ chối (`busy`/`full`), giữ kết nối, rời phòng |
| `mm-hello`, `mm-match`, `mm-busy` | ghép trận | hỏi chỗ, được nhận kèm mã phòng và vé, hết chỗ |

Nhịp: chủ phòng gửi khoảng 30 khung mỗi giây. Khách gửi phím khi có thay đổi hoặc mỗi 100 ms. Chủ phòng coi như thả hết phím nếu quá 600 ms không nghe gì. Mất tín hiệu 16 giây thì ngắt, bot chơi thay.

**Ở máy khách** (`dist/app.js`): nhân vật của mình đi ngay theo phím (`guestStep`), khi khung mới tới thì tính lại từ vị trí thật cộng các phím chưa được xác nhận (`reconcile`), sai lệch dưới 26 px được trượt êm, lớn hơn thì nhảy thẳng. Người khác và đạn được nội suy giữa hai khung gần nhất trong 40 ms (`interpolate`).

## 2. Thêm một trường vào trạng thái trận

Quên bước 2 là lỗi hay gặp nhất: máy khách bỏ cả khung hình và đứng hình, trong khi chơi một mình vẫn bình thường.

1. `dist/engine.js`: thêm trường, luôn là số hữu hạn, `boolean` hoặc chuỗi ngắn. Không để `NaN`, `undefined` trong mảng, hay tham chiếu vòng.
2. `dist/network.js`, `validFrame`: thêm kiểm tra có chặn trên và dưới. Danh sách mới phải giới hạn độ dài. Trạng thái dạng chuỗi (như `p.air`) phải thêm vào danh sách được phép. Tướng mới thêm vào `HEROES`, chế độ mới vào `MODES`.
3. Dữ liệu lớn và không đổi trong vòng: làm như `walls`, `terrain`, `landmarks`, `portals`. Bỏ khỏi khung thường trong `sendState`, nhớ lại ở `receive` (`this.land`).
4. Vị trí chuyển động mượt: thêm vào `interpolate` trong `dist/app.js`.
5. Phím hoặc hướng mới từ khách: thêm vào danh sách được nhận trong `receive`, có chặn giá trị. Gói của khách tối đa 512 ký tự. Phím nhấn một lần cần biến giữ (`remoteTaps`...) để không mất khi nhấn nhanh hơn một khung.
6. Chạy `node tests/audit.cjs` (mọi khung của mọi chế độ qua `validFrame`) và `node tests/rooms.cjs`.

## 3. Đo băng thông

```bash
node .claude/skills/tank-rush-netcode/scripts/net-report.cjs
```

Bot đấu thật mỗi chế độ, mỗi chế độ một tiến trình, mất vài giây. Kết quả 22/12/2026, phòng đầy người:

| Chế độ | Khung đầu vòng | Khung thường | Tải lên cho mỗi khách | Chủ phòng tải lên khi đầy | Nếu chỉ gửi phần thay đổi |
| --- | --- | --- | --- | --- | --- |
| Đấu Đội (8) | 8 KB | 5,7 KB | 1,4 Mbit/s | 10 Mbit/s | 18% |
| Bắn Nhanh (12) | 10 KB | 7,5 KB | 1,9 Mbit/s | 20 Mbit/s | 12% |
| Hỗn Chiến (12) | 10 KB | 7,7 KB | 1,9 Mbit/s | 21 Mbit/s | 15% |
| Hầm Ngục (4 người, tới 24 quái) | 18,5 KB | 4,0 KB | 1,0 Mbit/s | 3,0 Mbit/s | – |
| Chạy Bo (20) | 59 KB | 12,8 KB | 3,2 Mbit/s | **60 Mbit/s** | 14% |

Đây là cỡ chữ JSON, chưa tính phần thêm của WebRTC. Hơn 90% khung thường là `players`, phần lớn là trường ít khi đổi (tên, tướng, các bộ đếm bằng 0).

## 4. Chỗ còn yếu

Chưa làm. Đọc từ mã và số đo ở trên, chưa thử với nhiều người qua Internet thật:

1. **Chạy Bo đông người quá nặng cho mạng nhà.** Vài người thật cộng bot thì ổn (3 khách khoảng 10 Mbit/s). Muốn 20 người thật thì phải chỉ gửi trường thay đổi so với khung trước. Kênh truyền có thứ tự và không mất gói nên làm được đơn giản: khách giữ khung trước, chủ gửi phần khác, khung đầy đủ khi vào trận và sang vòng. Lưu ý: chủ phòng bỏ khung khi `bufferedAmount>8192`, nên mốc so sánh phải riêng cho từng khách, tính từ khung cuối đã gửi cho người đó. `validFrame` phải kiểm tra khung **sau khi ghép**.
2. **Chủ phòng chuyển sang tab khác thì cả phòng đứng.** Trận chạy bằng `requestAnimationFrame`, tab ẩn không chạy. Hiện chỉ có chơi một mình mới tự tạm dừng. Cách sửa: khi tab ẩn mà đang là chủ phòng, chạy tiếp bằng nhịp từ Web Worker, hoặc ít nhất báo cho cả phòng biết.
3. **Nội suy không có đệm.** Khung tới trễ quá 40 ms là người khác khựng rồi nhảy. Đệm 2–3 khung (khoảng 70–100 ms) sẽ êm hơn, đổi lại thấy người khác trễ thêm chừng đó.
4. **Chủ phòng rời là hết trận.** Không có đổi chủ phòng, không vào lại được. Nếu làm thì xem `gamedev-craft-coop`: chứng minh bằng khoá riêng của phiên, không phải bằng tên.
5. **Chủ phòng có lợi thế** (không trễ, và sửa được luật). Chấp nhận được khi chơi với bạn, không đủ cho xếp hạng.

## 5. Thử

- `node tests/trips.cjs`: mọi chuyến của Hội qua `Net` thật, so từng khung hai bên. Cách một chuyến đi qua mạng: `tank-rush-guild` mục 5. Đó cũng là mẫu "chỉ gửi phần thay đổi" cho các chế độ khác.
- `node tests/rooms.cjs`, `node tests/match.cjs`: phòng, chỗ vào muộn, ghép trận với PeerJS giả lập.
- Hai tab thật bằng Playwright: hai trang trong **cùng một context** thì `BroadcastChannel` thông nhau. Cách tạo tài khoản thử và vào phòng bằng `#MÃ` nằm trong `tank-rush-qa`.
- Dịch vụ PeerJS thật bị chặn trong môi trường này. Phải nói rõ với người dùng rằng ghép trận qua Internet chưa được thử, và nhờ họ thử.
- Lỗi `Cannot read properties of undefined (reading 'fire')` ở chủ phòng: ai đó gán `remoteInputs[i]=undefined`. Dùng `delete remoteInputs[i]`.
- Vào muộn bị từ chối: xem `lobbyOpen` (chỉ mở khi còn ở sảnh Chạy Bo và còn hơn 2 giây) trước khi tìm lỗi chỗ khác.
