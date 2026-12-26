---
name: tank-rush-horror
description: Cầu nối cho cảnh rùng rợn trong Tank Rush, gồm tắt đèn, tiếng dép ngoài cửa, con mắt ở lỗ cửa (jump scare), tờ nhiệm vụ hoá tím, Người Soát Vé đi tìm. Nói rõ nhịp dựng một cú giật mình (im, chờ, im lâu hơn một chút, rồi mới hiện), cái gì được dùng và không được dùng vì trẻ em cũng chơi, cách nhân vật phản ứng, cách phạt để lời dặn có ý nghĩa, các lệnh trong tale.js và flight.js, và cách chụp từng khung để xem có đáng sợ thật không. Dùng khi thêm hay sửa một cảnh sợ, khi người dùng nói chẳng đáng sợ gì, hoặc khi một mối đe doạ nói mà không làm.
---

# Sợ, nhưng sợ cho đúng

Chủ dự án: "cho nó jump scare bùm 1 cái kinh dị đi, rồi nhân vật chính nhìn hốt hoảng bật lùi lại, chứ nói vậy trông chẳng đáng sợ gì". Bài học: **không kể nỗi sợ bằng lời**. Cho thấy, cho nghe, rồi để nhân vật phản ứng.

## 1. Giới hạn

- Không máu, không vết thương, không xác, không mặt người như thật. Trẻ em cũng chơi (hình vẽ: `tank-rush-horror-art`). Sợ bằng sự lịch sự, sự im lặng, con số sai, ánh đèn.
- **Một** cú giật mình cho cả chuyến. Cú thứ hai cùng kiểu là hết sợ và thành phiền.
- Chỉ một chớp sáng, không nháy liên tục. Máy đặt "giảm chuyển động" thì hình hiện dần, không rung, không chớp (`this.reduced`).
- Không khoá người chơi trong bóng tối quá 5 giây mà không có tiếng hay chữ.

## 2. Nhịp của một cú giật mình

| Bước | Trong Phòng Số 4 | Vì sao |
| --- | --- | --- |
| 1. Bình thường | Điền phiếu góp ý, đùa vài câu | Có bình thường thì mới có bất thường |
| 2. Một thứ nhỏ sai | Đèn tắt, mọi người hiện dấu `!`, có người hỏi "Chuyện gì xảy ra vậy?" | Người chơi biết là có chuyện, chưa biết chuyện gì |
| 3. Tiếng động vô hại, hai nhịp | Hai tiếng nện ở xa: "Ngoài hành lang có tiếng động." Tiếng dép gần dần rồi im: "Hình như tiếng đó dừng lại rồi." | Hướng tai và mắt vào một chỗ. Chỗ im mới là chỗ sợ |
| 4. Tự tay làm | Người chơi tự bấm "Nhìn qua lỗ cửa" | Tự mình ghé mắt vào thì sợ gấp đôi bị ép xem |
| 5. Không có gì | "Ngoài hành lang có một ngọn đèn, mà không thấy ai hết." | Thả lỏng |
| 6. Im hơi lâu | Hai nhịp tim, 0,75 rồi 0,55 giây | Chỗ này làm nên cú giật |
| 7. Hiện | Con mắt lấp kín lỗ cửa, tiếng đập đúng khung hình đó | Hình và tiếng lệch nhau 0,1 giây là hỏng |
| 8. Bật lùi | **Chỉ người đang nhìn** có dấu `!`: bị hất văng ra, rơi xuống sàn, lùi thêm một đoạn, run. Mấy người kia quay lại nhìn, máy quay ở chỗ cửa (`t.v.look`) | Ai thấy thì người đó sợ. Cả phòng cùng hiện `!` thì không biết ai vừa thấy |
| 9. Lời đe doạ nhỏ nhẹ | "Lát nữa tôi sẽ quay lại kiểm tra." rồi *cạch* | Lịch sự đáng sợ hơn la hét |
| 10. Bàn nhau | Người sợ, người đòi đi, người nhớ ra cửa khoá | Cho thở, và cho lý do của việc sắp làm |

Bỏ bước 5 và 6 thì còn lại một tấm hình to đột ngột: giật mình mà không sợ.

## 3. Đe doạ thì phải làm

Một luật in trên giấy mà phạm vào không sao thì tờ giấy vô nghĩa. Chủ dự án bắt đúng chỗ này với tách trà.

- Mỗi lời dặn trong truyện phải trả lời được: **không nghe thì mất gì?** Mất thứ người chơi đang giữ và thấy được, không phải một con số kín.
- Uống trà: bốn trang sổ tay trắng trơn, ngủ mất chuyến bay đầu (nghe tiếng nổ mà mắt mở không lên), máu còn 60%, đồng hồ còn 24 phút thay vì 35, thỉnh thoảng sụp mí mắt. Không thua ngay: vẫn chơi tiếp được, chỉ khổ hơn, và nhân vật tự nói "Tại tách trà".
- Kẻ đi tìm thì **đi tìm thật**: Người Soát Vé dừng từng hàng ghế, thiếu ai thì gọi "Thiếu một vé. Để tôi đi tìm", vào buồng lái, vào khoang hàng. Chỗ nào người chơi trốn được thì chỗ đó hắn phải biết ghé.
- Trốn phải có cách: nấp sau xe đẩy, sau thùng hàng, về ghế kịp. Bị bắt lần đầu vé bị bấm một lỗ (`VÉ BỊ BẤM 1/3`), lần ba mới ngủ. Hình phạt lạ thì **đếm ra cho thấy** còn mấy lần, và nói thẳng chuyện gì sẽ xảy ra.
- Mất đồ thì phải **thấy nó mất**: thanh sắt rớt, kêu keng, nằm trên sàn, rồi kẻ đuổi theo nhặt đi. Chỉ kể lại bằng lời là người chơi tưởng game quên.
- Chữ hiện dần trên giấy đang cầm (`phieumo`, `TaleUI.hold`) đáng sợ hơn bảo người ta "lật mặt sau": cầm tờ giấy thì ai cũng lật xem trước rồi.

## 4. Lệnh có sẵn

- `t.v.scare = 'lo' | 'mat2' | 'mat3' | 'namim' | ''`: hình choán cả màn (vẽ ở `TaleUI.peep` trong `dist/tale-ui.js`). `namim`: nằm trên giường nhìn lên, hình nhoè đôi và tối dần, mí mắt nằm **trên** nó. `t.lids(0..1, giây)`: mí mắt.
- `t.emote('giat')`, `t.calm()`, `hop(who, chỗ, giây, cao)`, sự kiện tiếng: `dep`, `timdap`, `khoacua`, `dentat`, `imlang`, `baodong`, `ngaxuong` (item 1: rơi mạnh), `dongxa`, `batnga`, `hienchu`, `rotsat`, `nhatsat`, `bigap`.
- `room.tat`, `room.red`, `room.im`, `room.eye`: đèn tắt dần, đèn báo động, im lặng, con mắt.
- Cả đội đứng yên trong lúc diễn: `d.still = true`, xong nhớ `false` (`tests/flight.cjs` bắt quên).

## 5. Xem có sợ không

Chụp ba khung quanh cú giật: 0,1 giây trước, đúng lúc, 0,3 giây sau. Thu nhỏ còn 25%: vẫn đọc ra con mắt thì được. Rồi hỏi: tắt hết chữ đi, cảnh còn rùng rợn không? Nếu không thì chữ đang gánh hộ hình.

```bash
NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-guild/scripts/trip-shots.cjs <thư mục> "trip:dao:~không thấy ai hết,*8x0.3"
```

Đọc thêm: [người làm game kinh dị nói về jump scare](https://www.pcgamer.com/uk/what-horror-game-creators-think-about-jump-scares), [căng, giật, rượt](https://gamedeveloper.com/design/creating-horror-through-level-design-tension-jump-scares-and-chase-sequences), [dựng nhịp căng](https://gamedev.net/blogs/entry/2274395-how-to-use-pacing-and-build-tension-in-a-horror-game). Skill cùng nhóm: `tank-rush-horror-art` (vẽ con mắt, căn phòng tối, con ma theo lối 2D trẻ con xem được), `genre-craft`, `tank-rush-feel-audio`, `tank-rush-staging`.
