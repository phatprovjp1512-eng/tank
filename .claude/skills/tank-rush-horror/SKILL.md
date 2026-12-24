---
name: tank-rush-horror
description: Cầu nối cho cảnh rùng rợn trong Tank Rush, gồm tắt đèn, tiếng dép ngoài cửa, con mắt ở lỗ cửa (jump scare), tờ nhiệm vụ hoá tím, Người Soát Vé đi tìm. Nói rõ nhịp dựng một cú giật mình (im, chờ, im lâu hơn một chút, rồi mới hiện), cái gì được dùng và không được dùng vì trẻ em cũng chơi, cách nhân vật phản ứng, cách phạt để lời dặn có ý nghĩa, các lệnh trong tale.js và flight.js, và cách chụp từng khung để xem có đáng sợ thật không. Dùng khi thêm hay sửa một cảnh sợ, khi người dùng nói chẳng đáng sợ gì, hoặc khi một mối đe doạ nói mà không làm.
---

# Sợ, nhưng sợ cho đúng

Chủ dự án: "cho nó jump scare bùm 1 cái kinh dị đi, rồi nhân vật chính nhìn hốt hoảng bật lùi lại, chứ nói vậy trông chẳng đáng sợ gì". Bài học: **không kể nỗi sợ bằng lời**. Cho thấy, cho nghe, rồi để nhân vật phản ứng.

## 1. Giới hạn

- Không máu, không vết thương, không xác. Trẻ em cũng chơi. Sợ bằng sự lịch sự, sự im lặng, con số sai, ánh đèn.
- **Một** cú giật mình cho cả chuyến. Cú thứ hai cùng kiểu là hết sợ và thành phiền.
- Chỉ một chớp sáng, không nháy liên tục. Máy đặt "giảm chuyển động" thì hình hiện dần, không rung, không chớp (`this.reduced`).
- Không khoá người chơi trong bóng tối quá 5 giây mà không có tiếng hay chữ.

## 2. Nhịp của một cú giật mình

| Bước | Trong Phòng Số 4 | Vì sao |
| --- | --- | --- |
| 1. Bình thường | Điền phiếu góp ý, đùa vài câu | Có bình thường thì mới có bất thường |
| 2. Một thứ nhỏ sai | Đèn tắt, mọi người hiện dấu `!`, có người hỏi "Chuyện gì xảy ra vậy?" | Người chơi biết là có chuyện, chưa biết chuyện gì |
| 3. Tiếng động vô hại | Tiếng dép đi tới, dừng trước cửa | Hướng tai và mắt vào một chỗ |
| 4. Tự tay làm | Người chơi tự bấm "Nhìn qua lỗ cửa" | Tự mình ghé mắt vào thì sợ gấp đôi bị ép xem |
| 5. Không có gì | "Hành lang tối thui. Không thấy ai hết." | Thả lỏng |
| 6. Im hơi lâu | Hai nhịp tim, 0,75 rồi 0,55 giây | Chỗ này làm nên cú giật |
| 7. Hiện | Con mắt lấp kín lỗ cửa, tiếng đập đúng khung hình đó | Hình và tiếng lệch nhau 0,1 giây là hỏng |
| 8. Bật lùi | Người đang nhìn bật ngửa ra sau, mọi người giật | Nhân vật sợ thì người chơi mới được sợ |
| 9. Lời đe doạ nhỏ nhẹ | "Lát nữa tôi sẽ quay lại kiểm tra." rồi *cạch* | Lịch sự đáng sợ hơn la hét |
| 10. Bàn nhau | Người sợ, người đòi đi, người nhớ ra cửa khoá | Cho thở, và cho lý do của việc sắp làm |

Bỏ bước 5 và 6 thì còn lại một tấm hình to đột ngột: giật mình mà không sợ.

## 3. Đe doạ thì phải làm

Một luật in trên giấy mà phạm vào không sao thì tờ giấy vô nghĩa. Chủ dự án bắt đúng chỗ này với tách trà.

- Mỗi lời dặn trong truyện phải trả lời được: **không nghe thì mất gì?** Mất thứ người chơi đang giữ và thấy được, không phải một con số kín.
- Uống trà: bốn trang sổ tay trắng trơn, ngủ mất chuyến bay đầu (nghe tiếng nổ mà mắt mở không lên), máu còn 60%, đồng hồ còn 24 phút thay vì 35, thỉnh thoảng sụp mí mắt. Không thua ngay: vẫn chơi tiếp được, chỉ khổ hơn, và nhân vật tự nói "Tại tách trà".
- Kẻ đi tìm thì **đi tìm thật**: Người Soát Vé dừng từng hàng ghế, thiếu ai thì gọi "Thiếu một vé. Để tôi đi tìm", vào buồng lái, vào khoang hàng. Chỗ nào người chơi trốn được thì chỗ đó hắn phải biết ghé.
- Trốn phải có cách: nấp sau xe đẩy, sau thùng hàng, về ghế kịp. Bị bắt lần đầu bấm một lỗ, lần ba mới ngủ.

## 4. Lệnh có sẵn

- `t.v.scare = 'lo' | 'mat2' | 'mat3' | ''`: khung nhìn qua lỗ cửa (vẽ ở `dist/flight-art.js`). `t.lids(0..1, giây)`: mí mắt.
- `t.emote('giat')`, `t.calm()`, `hop(who, chỗ, giây, cao)`, sự kiện tiếng: `dep`, `timdap`, `khoacua`, `dentat`, `imlang`, `baodong`, `ngaxuong`.
- `room.tat`, `room.red`, `room.im`, `room.eye`: đèn tắt dần, đèn báo động, im lặng, con mắt.
- Cả đội đứng yên trong lúc diễn: `d.still = true`, xong nhớ `false` (`tests/flight.cjs` bắt quên).

## 5. Xem có sợ không

Chụp ba khung quanh cú giật: 0,1 giây trước, đúng lúc, 0,3 giây sau. Thu nhỏ còn 25%: vẫn đọc ra con mắt thì được. Rồi hỏi: tắt hết chữ đi, cảnh còn rùng rợn không? Nếu không thì chữ đang gánh hộ hình.

```bash
NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-guild/scripts/trip-shots.cjs <thư mục> "trip:dao:~Hành lang tối,*8x0.3"
```

Đọc thêm: [người làm game kinh dị nói về jump scare](https://www.pcgamer.com/uk/what-horror-game-creators-think-about-jump-scares), [căng, giật, rượt](https://gamedeveloper.com/design/creating-horror-through-level-design-tension-jump-scares-and-chase-sequences), [dựng nhịp căng](https://gamedev.net/blogs/entry/2274395-how-to-use-pacing-and-build-tension-in-a-horror-game). Skill cùng nhóm: `genre-craft`, `tank-rush-feel-audio`, `tank-rush-staging`.
