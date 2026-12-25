# Hội Thợ Săn: thiết kế và số đo của bản chơi thử

**Một câu:** Cô Mận ở bàn tiếp tân đọc việc trong ngày, bạn chọn một việc, cổng đổi màu theo cấp, và mỗi việc là một kiểu thám hiểm khác với một câu chuyện riêng.

**Đã vào game (23/12/2026).** Chủ dự án chơi bản thử và cho đưa vào `dist/`. Mã, hình gốc và công cụ của bản thử nay ở `dist/`, `assets/art-src/chuyen-di/`, `.claude/skills/tank-rush-guild/`; bản thử cũ còn trong lịch sử Git (`200c408`). Tệp này giữ lại vì sao làm như vậy và số đo.

## Vòng chơi

Vào Hội, chọn tướng → tới bàn, Cô Mận nói "Nhiệm vụ của ngày hôm nay là…", sáu thẻ việc lật ra theo cấp B, A, S → nhận việc → rủ cho đủ người, ai nhận lời thì ra đứng chờ trước cổng → cổng sáng màu của cấp → chuyến đi có truyện và một lựa chọn → về Hội: chuyện để lại một món trên kệ, Cô Mận nhắc lại việc bạn đã chọn.

| Cấp | Cổng | Tối thiểu | Đồng Cổ | Ý |
| --- | --- | --- | --- | --- |
| B | xanh lá | 1 người | 16 | việc đơn giản: hộ tống, tìm đồ, giao đồ, dắt đàn, 2–5 phút |
| A | xanh dương | 2 người | 30 | săn trùm hoặc giữ chỗ, có đoạn hai người phải làm cùng lúc |
| S | đỏ | 4 người | 45 | khó, sai là trả giá, có đoạn cả bốn người phải làm cùng lúc |
| Bí mật | tím | 4 người | 60 | mở bằng ba mảnh thư tím giấu trong các chuyến khác |

Đi nhiều hơn số tối thiểu thì được, tối đa tám; truyện, chỗ đứng, độ khó tính theo đúng số người đi. Mười bảy việc nối với nhau ra sao: `truyen/the-gioi.md`. Thiếu người thì cổng chưa mở: bấm vào từng tướng trong quán để rủ, hoặc bấm gọi giùm ở cổng. Người được rủ do máy chơi; mời bạn thật thì mở phòng.

Mỗi ngày hai việc B, hai việc A, hai việc S, không quá một việc săn trùm mỗi cấp. Không điểm danh, không đếm ngược: hôm sau việc cũ quay lại. Bản thử có thêm nút mở hết mười bảy việc để chơi cho nhanh.

## Mười bảy chuyến

| Việc | Cấp | Kiểu | Câu hỏi của chuyến | Lựa chọn cuối |
| --- | --- | --- | --- | --- |
| Nhớt Con Lạc Mẹ | B | xứ nhớt, dắt Bé Nhớt | tách bầy ra trước khi chúng gộp lại | trả Bé cho mẹ / cho Bé về Hội |
| Chuyến Hàng Biết Ngáy | B | hộ tống xe trâu | đi trước dọn đường hay ở lại giữ xe? | mở thùng / giao đúng hẹn |
| Cụ Rùa Để Quên Đồ | B | tìm đồ theo câu đố | câu này tả chỗ nào? | nói thật / lén lấy xuống cho cụ vui |
| Tô Phở Còn Nóng | B | giao đồ | chạy cho nóng hay nép gió? | ăn chung / về ngay |
| Sáu Con Vịt Con | B | tìm và dắt đàn | gom hết rồi về, hay về từng đợt? | con cóc lạc bầy: cho ở chung / dắt ra ao |
| Rừng Có Vào Không Ra | A | săn trùm trong đất mở | nó đang ở đâu? | để lại một xe gạo / chở hết về |
| Thiên Ti Cổ Lâm | A | săn trùm | | để lại một góc tơ / cắt hết |
| Hắc Thủy Đàm | A | săn trùm | | vá mai cho nó / đem mai về |
| Lò Rèn Không Tắt | A | săn trùm | | đưa ông về / để ông ngồi bên giếng |
| Chuyến Tàu Bị Cướp Ba Lần | A | hộ tống tàu, giữ cái bánh kem | đứng canh bánh hay ra khẩu pháo? | đưa bản đồ / bắt hết |
| Ngôi Làng Không Ngủ | A | ngày dựng rào, đêm giữ làng | gỗ có hạn, rào cổng nào? | mở cổng cho thú chạy nạn / đóng |
| Bệ Đá Không Tượng | S | săn trùm | | nói dối cho nó ngủ / dựng lại cổng |
| Dạ Tuần Cổ Mộ | S | săn trùm | | gác thay một đêm / đem chuông về |
| U Minh Địa Lao | S | Hầm Ngục ba tầng của thiết kế cũ | dừng ở đâu? | lên với từng này / xuống tiếp |
| Đội Cuối Cùng Trên Đảo | S | máy bay, nhảy dù, năm đội bốn người | cho người lạ đi ké không? | giữ Sáo lại, cả đảo kéo tới / để Sáo ra bến |
| Món Nợ Không Trả Hết | S | lẻn vào phủ, tránh tầm nhìn | đi vòng hay hạ lính? | ném sổ vào lò / ôm sổ xông ra |
| Kính Trung Hội Quán | Bí mật | thế giới gương, đánh bóng của mình | nó đánh y như mình | đưa cô về / hẹn quay lại |

## Đoạn cả đội cùng làm

Số người tối thiểu phải có lý do trong chuyến, không chỉ là cái khoá ở cổng. Mỗi chuyến A, S có truyện có ít nhất một đoạn cần mỗi người một chỗ cùng lúc:

| Chuyến | Việc | Chỗ |
| --- | --- | --- |
| Tàu Hải Âu | quay tời hạ ván sang tàu cướp | 2 tời |
| Làng Dưới | kéo cột cái nhà chung cho thẳng; mở hai cổng cùng lúc | 2 tời; cổng tây và cổng đông |
| Món Nợ Không Trả Hết | kéo bốn dây xích mở phòng sách | 4 góc đại sảnh |
| Kính Trung Hội Quán | đứng vào bốn dấu chân đối diện bốn cái bóng | 4 dấu chân |
| Đảo | đi chung một đội, gọi nhau về bằng hai quả pháo hiệu | cả trận |

Luật của đoạn này (`*together` trong `dist/tale.js`): đứng đủ thì chạy, thiếu thì tụt lại; ai gục thì khỏi chờ; máy tự vào chỗ và chừa chỗ gần người chơi nhất; đứng thiếu mỗi mình người chơi thì nhắc.

**Đảo chơi theo đội** (`dist/squads.js`): cả đội nhảy theo người đầu tiên. Gục thì đồng đội bắn pháo hiệu, tám giây sau nhảy dù xuống cạnh họ; mỗi đội hai quả. Cả đội gục là hết chuyến. Vào hai đội cuối là xong việc.

## Luật kể chuyện

- Một lần nói tối đa hai câu ngắn. Bấm một cái là qua. Nói dài thì để người ta tự đến hỏi.
- Lời nói chặn màn hình chỉ có ở lúc an toàn; đang đánh thì chỉ nói vọng, không dừng tay.
- Mỗi chuyến một chỗ ngoặt và một lựa chọn. Không có lựa chọn đúng: chọn gì cũng được một thứ, mất một thứ.
- Gục hết thì dậy ở chỗ nghỉ gần nhất, không phải nghe lại từ đầu.
- Đất mở của các chuyến săn: không đợt quái, trùm để dấu chân dẫn tới ổ của nó.

## Đánh trùm thì khoá cửa

Bản đầu cho trùm đi khắp vùng đất và bỏ chạy khi đau. Chủ dự án không thích: "chạy loạn". Từ 24/12/2026 trùm nào cũng đánh trong một khu kín.

Lấy gì ở các game lớn (chỉ lấy cách làm, không lấy hình, tên hay trùm):

| Cách làm | Ở đây |
| --- | --- |
| Vào phòng trùm là cửa sập, thắng hoặc thua mới mở | y vậy, cho cả 13 chuyến có trùm |
| Lồng chỉ hạ xuống sau khi người chơi đã nhận lời thách đấu | đi săn thì khoá lúc trùm thấy mình, không khoá lúc còn rình; vẫn đánh lén được |
| Thua thì sống lại gần phòng trùm, khỏi đi bộ lại | dậy ngay trước cửa, trùm chờ ở giữa sân |
| Chơi chung thì chờ đủ người rồi mới đóng | chờ tối đa 8 giây, rồi kéo người tới trễ vào |
| Cửa khoá mà thế giới không giải thích thì người chơi bực | mỗi chỗ có người khoá và một lý do trong truyện |

Bảng từng chỗ: ai khoá, khoá bằng gì, vì sao: `.claude/skills/tank-rush-guild/SKILL.md` mục 5c.

Đã đo bằng bot, trước và sau khi có sàn đấu, 12 việc × đội 1, 2, 4 người × 6 lượt: thắng 210/216 rồi 209/216, số cờ hồi sinh còn lại 447 rồi 455. Độ khó không đổi, chuyến săn ngắn đi khoảng 50 giây vì hết cảnh đuổi theo. Trong 7 lượt thua sau khi đổi có 3 lượt là đồng đội máy đứng kẹt ở Làng Dưới; đã sửa.

## Giữ nếu

- Người chơi đọc bảng rồi phân vân giữa hai việc vì chúng khác nhau, không phải vì tiền.
- Chơi xong kể lại được mình đã chọn gì.

## Bỏ hoặc sửa nếu

- Bấm lia cho qua lời thoại.
- Hai chuyến khác tên mà tay làm y như nhau.

Tệp nào giữ gì, cách thêm một chuyến, cách chạy bot và chụp hình: `.claude/skills/tank-rush-guild/SKILL.md`.

## Đã đo (23/12/2026, bot tự chơi, không phải người)

Mười sáu chuyến ngoài đảo: 314 lượt, nửa đi đúng số người tối thiểu, nửa đi bốn người, cả hai lựa chọn, đủ bảy tướng. Thắng 312, thua 1 (Song Kiếm đi với Hiệp Sĩ, chuyến Lò Rèn Không Tắt), kẹt 1. Lượt kẹt là đồng đội máy phân vân giữa hai mục tiêu khi không có người chơi dẫn; đã sửa, chạy lại đúng lượt đó và 38 lượt săn khác đều thắng.

| Chuyến | Phút trong game: nhanh nhất · thường · lâu nhất |
| --- | --- |
| Nhớt Con Lạc Mẹ | 1,4 · 1,6 · 2,0 |
| Tô Phở Còn Nóng | 1,6 · 1,9 · 2,4 |
| Sáu Con Vịt Con | 1,5 · 2,1 · 2,7 |
| Chuyến Hàng Biết Ngáy | 2,7 · 3,1 · 3,7 |
| Cụ Rùa Để Quên Đồ | 2,3 · 3,2 · 4,7 |
| Chuyến Tàu Bị Cướp Ba Lần | 1,8 · 2,4 · 3,1 |
| Ngôi Làng Không Ngủ | 2,7 · 3,4 · 4,1 |
| Bốn chuyến săn cấp A | 2,1 · 4,0 · 5,8 |
| Hai chuyến săn cấp S | 3,2 · 4,2 · 5,0 |
| Món Nợ Không Trả Hết | 1,8 · 2,4 · 2,9 |
| Kính Trung Hội Quán | 1,8 · 2,1 · 2,5 |
| U Minh Địa Lao | 14–19 cả ba tầng, khoảng 5 nếu lên sau tầng một |
| Đội Cuối Cùng Trên Đảo | 4,4–6,9 |

Bot không đọc thoại, người chơi sẽ lâu hơn. Chuyến đảo: 27 trận năm đội bốn máy, đội mình nhất 9, nhì 7 (qua chuyến), còn lại hạng ba tới năm.

Trình duyệt thật: thiếu người thì cổng không cho đi, rủ người, đọc bảng, nhận việc, qua cổng, trả lời, gục rồi nhảy dù về, cả đội gục, trang kết, về Hội; bằng bàn phím, chuột và chạm. Vẽ một khung hình khoảng 1–3 mili giây trên máy thử.

Từ khi vào game, mọi chuyến chơi mạng được cùng bạn. Chưa có: thử trên điện thoại thật, người thật chơi qua Internet. Thời gian ghi trên thẻ việc là ước lượng.
