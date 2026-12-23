# Hội Thợ Săn (bản chơi thử 2)

**Một câu:** Cô Mận ở bàn tiếp tân đọc việc trong ngày, bạn chọn một việc, cổng đổi màu theo cấp, và mỗi việc là một kiểu thám hiểm khác với một câu chuyện riêng.

Game thật trong `dist/` không đổi gì. Chỉ đưa vào khi chủ dự án chơi xong và đồng ý.

## Vòng chơi

Vào Hội, chọn tướng → tới bàn, Cô Mận nói "Nhiệm vụ của ngày hôm nay là…", sáu thẻ việc lật ra theo cấp B, A, S → nhận việc → cổng sáng màu của cấp → chuyến đi có truyện và một lựa chọn → về Hội: chuyện để lại một món trên kệ, Cô Mận nhắc lại việc bạn đã chọn.

| Cấp | Cổng | Đồng Cổ | Ý |
| --- | --- | --- | --- |
| B | xanh lá | 16 | làm quen, khoảng 5 phút |
| A | xanh dương | 30 | hai việc cùng lúc, khoảng 7 phút |
| S | đỏ | 45 | khó, sai là trả giá |
| Bí mật | tím | 60 | mở bằng ba mảnh thư tím giấu trong các chuyến khác |

Mỗi ngày hai việc B, hai việc A, hai việc S, không quá một việc săn trùm mỗi cấp. Không điểm danh, không đếm ngược: hôm sau việc cũ quay lại. Bản thử có thêm nút mở hết mười bốn việc để chơi cho nhanh.

## Mười bốn chuyến

| Việc | Cấp | Kiểu | Câu hỏi của chuyến | Lựa chọn cuối |
| --- | --- | --- | --- | --- |
| Con Nhớt Nuốt Xe Hàng | B | săn trùm trong đất mở | nó đang ở đâu? | để lại một xe gạo / chở hết về |
| Nhớt Con Lạc Mẹ | B | xứ nhớt, dắt Bé Nhớt | tách bầy ra trước khi chúng gộp lại | trả Bé cho mẹ / cho Bé về Hội |
| Chuyến Hàng Biết Ngáy | B | hộ tống xe trâu | đi trước dọn đường hay ở lại giữ xe? | mở thùng / giao đúng hẹn |
| Tơ Giăng Kín Lối | A | săn trùm | | để lại một góc tơ / cắt hết |
| Tiếng Động Dưới Đầm | A | săn trùm | | vá mai cho nó / đem mai về |
| Ông Thợ Không Chịu Nguội | A | săn trùm | | đưa ông về / để ông ngồi bên giếng |
| Đêm Tiệc Trên Tàu Hải Âu | A | du thuyền, cướp biển lên boong | giữ boong hay ra khẩu pháo? | đưa bản đồ / bắt hết |
| Đêm Ở Làng Dưới | A | ngày dựng rào, đêm giữ làng | gỗ có hạn, rào cổng nào? | mở cổng cho thú chạy nạn / đóng |
| Tượng Đá Biết Đi | S | săn trùm | | nói dối cho nó ngủ / dựng lại cổng |
| Người Canh Mộ | S | săn trùm | | gác thay một đêm / đem chuông về |
| Xuống Tận Đáy | S | Hầm Ngục ba tầng của thiết kế cũ | dừng ở đâu? | lên với từng này / xuống tiếp |
| Người Cuối Cùng Trên Đảo | S | máy bay, nhảy dù, chạy bo 20 người | tin người lạ được không? | bắt tay / không tin ai |
| Cuốn Sổ Nợ | S | lẻn vào phủ, tránh tầm nhìn | đi vòng hay hạ lính? | ném sổ vào lò / ôm sổ xông ra |
| Hội Ở Bên Kia | Bí mật | thế giới gương, đánh bóng của mình | nó đánh y như mình | đưa cô về / hẹn quay lại |

## Luật kể chuyện

- Một lần nói tối đa hai câu ngắn. Bấm một cái là qua. Nói dài thì để người ta tự đến hỏi.
- Lời nói chặn màn hình chỉ có ở lúc an toàn; đang đánh thì chỉ nói vọng, không dừng tay.
- Mỗi chuyến một chỗ ngoặt và một lựa chọn. Không có lựa chọn đúng: chọn gì cũng được một thứ, mất một thứ.
- Gục hết thì dậy ở chỗ nghỉ gần nhất, không phải nghe lại từ đầu.
- Đất mở của các chuyến săn giữ luật cũ: không cửa khoá, không đợt quái; trùm đi lại, để dấu chân, đau thì bỏ chạy.

## Giữ nếu

- Người chơi đọc bảng rồi phân vân giữa hai việc vì chúng khác nhau, không phải vì tiền.
- Chơi xong kể lại được mình đã chọn gì.

## Bỏ hoặc sửa nếu

- Bấm lia cho qua lời thoại.
- Hai chuyến khác tên mà tay làm y như nhau.

## Tệp nào giữ gì

| Tệp | Giữ |
| --- | --- |
| `src/quests.js` | cấp, màu cổng, mười bốn việc, việc của từng ngày, lời chào khi về, món quà để trên kệ |
| `src/tale.js` | khung kể chuyện: lời thoại, lựa chọn, mục tiêu, vật dùng được |
| `src/tales.js`, `src/hunts.js` | kịch bản từng chuyến |
| `src/trek.js`, `src/places.js`, `src/trek-art.js` | luật, bản đồ và hình của các chuyến có truyện |
| `src/land.js`, `src/hunt.js`, `src/hunt-art.js` | đất mở và luật đi săn |
| `src/tale-ui.js` | khung thoại, thẻ việc, trang kết, hiệu ứng qua cổng |
| `sprites/` | người, cướp biển, lính gác, đầu đảng; `build.py` vẽ lại được |
| `game.patch` | phần đổi trong các tệp có sẵn của game |

Tiến trình lưu riêng, khoá bắt đầu bằng `rushsan-`.

## Dựng và thử

```bash
bash prototypes/hoi-tho-san/build.sh /tmp/hoi-tho-san
```

```bash
HUNT=/tmp/hoi-tho-san node prototypes/hoi-tho-san/tools/run-bots.cjs tau 3 5
```

```bash
HUNT=/tmp/hoi-tho-san node prototypes/hoi-tho-san/tools/play-through.cjs
```

`check-places.cjs` xem mọi điểm trên bản đồ có tới được không (sáu điểm bên kia sông ở Xứ Nhớt phải nhảy nấm). `shots.cjs` chụp từng cảnh.

## Đã đo (23/12/2026, bot tự chơi, không phải người)

Tám chuyến có truyện, đi một mình, hai người và ba người, cả hai lựa chọn; sáu chuyến săn, một mình và ba người.

| Chuyến | Phút trong game | Ghi chú |
| --- | --- | --- |
| Nhớt Con Lạc Mẹ | 1,4–2,0 | bot không đọc thoại, người chơi sẽ lâu hơn |
| Hội Ở Bên Kia | 1,6–3,9 | |
| Đêm Tiệc Trên Tàu Hải Âu | 1,9–2,9 | |
| Cuốn Sổ Nợ | 1,7–3,2 | Song Kiếm đi một mình thua cả 2; Song Kiếm và Hiệp Sĩ đi đôi thua 1 |
| Chuyến Hàng Biết Ngáy | 2,8–3,5 | |
| Đêm Ở Làng Dưới | 2,4–4,8 | |
| Sáu chuyến săn | 3,1–7,2 | Song Kiếm một mình thua 2 |
| Người Cuối Cùng Trên Đảo | 5,2–6,2 | |
| Xuống Tận Đáy | 15–20 cả ba tầng, 5–7 nếu lên sau tầng một | Song Kiếm một mình thua 1 |

Không lượt nào kẹt, không lỗi. Trình duyệt thật: đọc bảng, nhận việc, qua cổng, trả lời, về Hội, bằng bàn phím, chuột và chạm. Vẽ một khung hình khoảng 1–2 mili giây trên máy thử.

Chưa có: chơi mạng cho các chuyến này, thử trên điện thoại thật, người thật chơi. Thời gian ghi trên thẻ việc là ước lượng.
