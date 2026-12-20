# Tank Rush

Game bắn súng mê cung trên trình duyệt với nhân vật chibi pixel, tối đa 12 người. Giao diện tiếng Việt, di chuyển và ngắm độc lập, mỗi người có thanh máu và thanh giáp. Có thể đấu với máy ở 3 chế độ hoặc tạo phòng trực tuyến.

| Chế độ | Bản đồ | Luật |
| --- | --- | --- |
| Chạy Bo Sinh Tồn | 65 × 45 ô, 12 người, 10 phút | Vòng an toàn thu hẹp nhiều lần. Có bản đồ nhỏ ở góc và bản đồ lớn bằng phím M. Người cuối cùng còn sống thắng. |
| Thám Hiểm Hầm Ngục | 27 × 19 ô, sương mù, 5 phút | Mở 5 rương kho báu hoặc hạ hết 4 Lính Gác. |
| Bắn Nhau Nhanh | 15 × 9 ô, 4 người, vô hạn thời gian | Mỗi người 3 tim, không giới hạn thời gian. Đạn nảy tường, tốc độ cao, lâu lâu rơi skill để nhặt. Đạt 5 điểm trước để thắng. |

**Camera phóng to 1,5 lần** và luôn bám theo nhân vật của bạn ở cả 3 chế độ, nên nhân vật to rõ hơn và không thấy toàn bộ bản đồ cùng lúc. Bản đồ nhỏ ở góc phải và bản đồ lớn (phím **M**) có ở mọi chế độ. Khi chơi chung một màn hình (2 người) thì giữ góc nhìn toàn bản đồ. Mức phóng to chỉnh ở `CAMERA_ZOOM` đầu tệp `dist/render.js`.

Chạy Bo Sinh Tồn và Thám Hiểm không sinh vật phẩm: mọi người chỉ dùng súng của nhân vật. Rương trong chế độ Thám Hiểm chỉ hồi 30 máu và tính tiến độ, không tặng sức mạnh.

### 3 tim trong Bắn Nhau Nhanh

Chế độ này không dùng thanh máu và giáp mà cho mỗi người **3 tim** (`opts.hearts` trong `dist/app.js`). Trúng bất kỳ phát nào, kể cả đạn của chính mình, mất đúng 1 tim. Mất tim mà chưa chết thì nhân vật nhấp nháy và **bất tử 2,5 giây** (`HEART_GRACE` trong `dist/engine.js`): đạn và laser bay xuyên qua. Hết 3 tim là bị hạ; sang vòng mới thì đầy tim lại. Tim hiện trên đầu nhân vật và trên thẻ điểm, dòng gợi ý báo số giây bất tử còn lại. Bot không phí đạn vào người đang nhấp nháy. Chạy Bo Sinh Tồn và Thám Hiểm vẫn dùng máu và giáp như cũ.

### Skill nhặt trong Bắn Nhau Nhanh

Cứ 15–20 giây một skill rơi ở ô trống xa người chơi; tối đa 2 cái trên bản đồ (3 khi phòng online đông hơn 4 người, bản đồ 21 × 13). Skill đầu tiên mỗi vòng rơi sớm hơn một chút (khoảng 10–14 giây), nên một vòng thường có một skill để tranh nhau. Hai skill trên bản đồ không bao giờ trùng loại. Nhặt là hiện tên skill trên đầu nhân vật.

| Skill | Tác dụng |
| --- | --- |
| Khiên | Chặn trọn 1 phát trúng, giữ tối đa 10 giây |
| Tăng tốc | Chạy nhanh hơn trong 8 giây |
| Đạn ba hướng | 8 giây, mỗi phát bắn 3 viên tỏa ra nhưng chỉ tốn 1 viên trong băng |
| Liên thanh | 6 giây, nạp đầy băng ngay, bắn 0,3 giây một phát và không tốn đạn (ô đạn hiện ∞); đạn bay 2 giây |
| Laser | Một phát tia nảy tường, đường đi giống vạch ngắm |
| +1 Tim | Hồi 1 tim ngay, không chiếm ô skill đang giữ |

Mỗi lúc chỉ giữ một skill có thời hạn: nhặt skill mới thì thay skill cũ. Tim nằm yên khi bạn đang đầy tim, để không ai lỡ chân làm mất. Bot nhặt skill khi chưa giữ skill nào và nhặt tim khi đã mất tim. Engine còn có sẵn hộp `medkit` (+40 máu) và `armor` (đầy giáp) cho chế độ dùng thanh máu, hiện chưa chế độ nào bật. Bóng ma và tên lửa tự dò không rơi trong chế độ này: một cái miễn nhiễm hoàn toàn, một cái bay khó đoán.

Bảng skill nằm trong `opts.items` của chế độ (danh sách loại), `opts.itemEvery` (khoảng giây giữa hai lần rơi) và `opts.maxItems` trong `dist/app.js`; thời hạn và lượng hồi ở `DURATION`, `INSTANT` và `RAPID_GUN` trong `dist/engine.js`.

Ba nhân vật chọn được: **Nam Súng Lục** và **Nữ Tiểu Liên** (cùng chỉ số, chỉ khác tạo hình) và **Lao Thủ** (ném lao, xem phần riêng bên dưới). Trong trận, nhân vật bạn đang điều khiển có viền sáng (Nam viền cam nhạt, Nữ viền tím nhạt) để dễ nhận ra mình; đối thủ và bot không có viền. **Súng dùng băng đạn 5 viên**, mỗi phát cách nhau 0,7 giây, đạn sống 3 giây rồi mờ dần và biến mất. Thay băng mất cố định 4 giây, dù đã bắn 1 hay 5 viên. Bắn hết băng thì tự thay; còn đạn thì bấm **R** (hoặc chạm ô đạn trên điện thoại) để thay sớm. Trong lúc thay băng không bắn được, ô đạn hiện "Nạp" và số giây còn lại, dưới thanh máu trên đầu nhân vật có thanh trắng đầy dần. Có tiếng báo khi bắt đầu và khi thay xong, chỉ bạn nghe thấy. Sang vòng mới thì băng đầy lại. Số viên đang bay trên bản đồ không giới hạn việc bắn nữa. Đạn nảy tường tối đa **4 lần** (chạm tường lần thứ năm là vỡ) và **mỗi lần nảy mạnh thêm 4 sát thương**: 25, rồi 29, 33, 37, 41, nên bắn đạn nảy khéo được thưởng. Đạn đã nảy có vệt sáng dài và nóng dần (cam rồi đỏ) để mọi người nhìn là biết. **Đạn dội về không bao giờ trúng chính người bắn** (bay xuyên qua). **Đạn của bạn có viền sáng** cùng màu với viền nhân vật bạn đang cầm (Nam cam nhạt, Nữ tím nhạt, Lao Thủ xanh ngọc, Kỹ Sư cam), nên không lẫn với đạn địch; áp dụng cho đạn, lao đang bay và cầu năng lượng. Màu nằm ở `MY_SHOT_RIM` trong `dist/render.js`. Ở Bắn Nhanh, trúng đạn nào cũng chỉ mất 1 tim. Thông số súng nằm trong bảng `WEAPONS` ở `dist/engine.js`: số viên, nhịp bắn, thời gian nạp, thời gian đạn sống, số lần nảy (`bounces`, 0 = chạm tường là vỡ), sát thương cộng thêm mỗi lần nảy (`bounceDamage`) và tốc độ đạn (`speed`). Nam và Nữ phải giữ hai dòng giống hệt nhau (có test kiểm tra). Nhân vật sau này (ném lao, sách ma thuật...) có dòng riêng với kiểu tấn công riêng.

**Lăn Né (phím Q).** Cả Nam và Nữ dùng chung chiêu này theo tài liệu thiết kế: lăn nhanh khoảng 2 ô (128 px) trong 0,4 giây theo hướng đang chạy (đứng yên thì lăn theo hướng ngắm). Trong lúc lăn, đạn và tên lửa bay xuyên qua người; lăn xong súng đầy đạn: băng được nạp đầy ngay và việc thay băng đang dở (nếu có) kết thúc luôn. **Đụng tường thì dội ngược ra**: hướng lăn bật lại như quả bóng (đối xứng qua mặt tường) và lăn tiếp phần còn lại, ít nhất 0,14 giây (khoảng 45 px). Đụng bức tường thứ hai trong cùng một lần lăn thì dừng hẳn, áp sát tường. Điểm yếu: không tự đổi hướng được giữa chừng, và phải chờ 0,2 giây sau khi lăn xong mới bắn được. Lăn song song sát tường thì không tính là đụng. Hồi chiêu 10 giây, sang vòng mới thì hồi ngay. Vòng bo vẫn gây sát thương khi đang lăn. Thông số nằm ở `ROLL` và `SKILLS` trong `dist/engine.js`.

### Test Nhân Vật

Nút **TEST NHÂN VẬT** ở màn hình chính mở sân tập: chọn nhân vật (Lao Thủ đứng đầu, có nhãn MỚI) là vào chơi ngay, không đếm ngược, không tính vòng. Sân rộng thoáng, có 4 đoạn tường ngắn để thử lao cắm tường và đạn nảy. Có 2 Bia Tập (một đứng yên, một đi qua lại): bia không bắn, ngã thì 2,2 giây sau hồi sinh tại chỗ cũ. Hồi chiêu Q trong sân chỉ 2,4 giây. Các nút ở thanh dưới đổi nhân vật ngay trong sân. Mã ở chế độ `test` trong `dist/engine.js` (`testArena`, `switchHero`) và `GAME_MODES.test` trong `dist/app.js`.

### Kỹ Sư Drone (xem trước)

Nhân vật nữ mới, mã `engineer` (bộ hình `ky-su-drone-*` trong `assets/sprites/`). Hiện chỉ chơi được trong **Test Nhân Vật** (nhãn XEM TRƯỚC), chưa có ở màn chọn nhân vật, cửa hàng hay phòng trực tuyến. Tóc đuôi ngựa màu đồng, kính bảo hộ trên trán, áo khoác cam, quần xanh mòng két, găng tay phát sáng xanh, có một drone nhỏ bay cạnh vai (luôn bay về phía ngược hướng ngắm). Máu 90, giáp 50.

**Cầu Năng Lượng (đánh thường).** Bắn một quả cầu xanh bay chậm hơn đạn thường một chút. Cầu **nổ** khi chạm tường (không nảy), khi chạm người, hoặc sau 1,1 giây bay. Vụ nổ có bán kính 40 px, gây 22 sát thương (Bắn Nhanh: 1 tim) cho mọi đối thủ trong vòng, không trúng chính mình và đồng đội. Có 4 quả, mỗi quả cách nhau 0,45 giây, hết thì nạp 3 giây (luật nạp đầy mới bắn như các nhân vật khác). Khi ngắm, hàng chấm chỉ đường bay (dừng ở tường) và một vòng nét đứt chỉ chỗ sẽ nổ. Thông số ở dòng `engineer` của `WEAPONS` và `CHARACTERS` trong `dist/engine.js`.

**Drone Truy Kích (phím Q).** Drone nhỏ trên vai lớn lên và bay vút theo hướng ngắm (0,3 giây), rồi tự **khóa vào đối thủ gần nhất** trong 6 ô và đuổi theo (vòng qua tường theo đường đi trên bản đồ). Mọi người đều thấy **khung khóa xanh** trên người bị đuổi, và người đó thấy dòng "Drone đang đuổi bạn!". Drone bay 150 px/giây, nhanh hơn người chạy (131) nhưng chỉ rẽ được khoảng 3,2 radian mỗi giây, nên chạy vòng hoặc né ngang sát lúc có thể làm nó trượt qua. Chạm đối thủ là **nổ** (bán kính 52 px, 35 sát thương, Bắn Nhanh: 1 tim). Không chạm ai thì sau 4,5 giây tự nổ tại chỗ. Đối thủ **bắn trúng 1 phát** (đạn hay cầu đều được) là drone rơi, không nổ. Mỗi lần chỉ có 1 drone; Kỹ Sư ngã thì drone rơi theo. Trong lúc drone bay, Kỹ Sư vẫn bắn cầu bình thường và drone trên vai biến mất cho tới khi drone lớn nổ hoặc rơi. Hồi chiêu 12 giây (sân tập 2,4 giây). Bot Kỹ Sư thả drone khi có đối thủ trong tầm. Thông số ở `DRONE` trong `dist/engine.js`, hình ở `ky-su-drone-bigdrone.png`.

Chưa làm: cân bằng bằng trận bot. Bộ hình được vẽ bằng mã, chạy `python3 assets/art-src/ky-su-drone/build.py` để tạo lại các tệp PNG, rồi `node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs` để nhúng vào `dist/sprites.js`.

### Song Kiếm (xem trước)

Nữ sát thủ cầm hai kiếm ngắn, mã `blade` (bộ hình `song-kiem-*` trong `assets/sprites/`). Hiện chỉ chơi được trong **Test Nhân Vật** (nhãn XEM TRƯỚC). Tóc đen bù xù buộc đuôi ngựa cao, khăn xanh thép bịt miệng có hai dải buộc sau gáy bay theo người, áo quấn và váy xẻ màu xanh tím than, cẳng tay quấn băng. Máu 90, giáp 50. Không có súng, không có băng đạn, không phải nạp.

**Liên Trảm (đánh thường).** Giữ chuột là chém liên tục, kiếm tay này rồi kiếm tay kia, mỗi nhát nhích lên phía trước 10 px. Nhát thường chém trước mặt (khoảng 42 px tính từ thân, cung rộng khoảng 120°), 13 sát thương (Bắn Nhanh: 1 tim), cách nhau 0,5 giây. **Nhát thứ 3 liên tiếp là một vòng xoay**: chém quanh mình (50 px), 22 sát thương, hất lùi xa hơn và **chém rơi mọi viên đạn địch** trong tầm. Sau vòng xoay phải chờ 0,7 giây. Ngưng chém quá 1,2 giây thì combo đếm lại từ đầu. Không chém xuyên tường. Vết chém màu xanh được vẽ đúng tầm đánh, để đối thủ đọc được.

**Đâm Lén (nội tại).** Nhát chém (cả vòng xoay) trúng **sau lưng** đối thủ, tức là ngoài khoảng 115° mỗi bên hướng đối thủ đang ngắm, gây **gấp 1,5 lần** sát thương (nhát thường 20, vòng xoay 33). Đối thủ hiện vệt chéo đỏ và chữ "Đâm Lén!". Ở Bắn Nhanh, nơi sát thương không tính, đòn đâm lén vẫn trừ 1 tim nhưng làm đối thủ **chạy chậm còn 60% trong 0,6 giây**. Thông số ở `BACKSTAB`.

**Ảnh Bộ (phím Q, bấm hai lần).** Bấm lần đầu: lướt cực nhanh khoảng 150 px trong 0,18 giây theo hướng đang chạy (đứng yên thì theo hướng ngắm). Trong lúc lướt, đạn bay xuyên qua, Song Kiếm đi xuyên qua người khác và chém mỗi đối thủ lướt qua một lần (15 sát thương, Bắn Nhanh: 1 tim). Đụng tường là dừng. Ở chỗ xuất phát còn lại **một cái bóng mờ** cho mọi người thấy, có vòng đếm thời gian. Bấm Q **lần nữa trong 2 giây** là biến về đúng chỗ cái bóng. Bấm lần hai khi đang lướt thì lướt xong mới biến về. Giữ Q không tính là bấm lần hai. Đối thủ thấy cái bóng có thể canh bắn vào đó. Hồi chiêu 5 giây, tính từ lúc lướt (sân tập 2,4 giây).

Thông số ở `MELEE` và `DASH` trong `dist/engine.js`. Bot Song Kiếm chạy thẳng vào đối thủ, chém khi tới tầm (có độ trễ và ngắm lệch như bot súng), lướt vào khi đối thủ ở tầm vừa, vòng ra sau lưng khi đối thủ đang nhìn chỗ khác, và biến về bóng khi lướt vào mà bị đánh đau hoặc còn ít máu.

Cân bằng (bot tự chơi, không phải người thật): ở chế độ máu/giáp, 1 đấu 1 với Nam sau 80 trận, Song Kiếm thắng khoảng 0,74 lần Nam; trận 4 người (2 Song Kiếm, Nam, Nữ, 12 trận) thì sát thương mỗi trận ngang súng. Các trận bot dao động mạnh, 20 trận một lần chạy có thể lệch gấp đôi. Ở chế độ tim, bot Song Kiếm vẫn thắng áp đảo (khoảng 3,5 lần) vì nhát chém gần gần như không trượt, còn bot súng bắn chậm (khoảng 1,3 giây một phát), ngắm lệch và không biết vừa lùi vừa bắn. Bot luôn quay mặt về phía Song Kiếm nên trong các trận này Đâm Lén gần như không xảy ra; nó dành cho người chơi. Cần thử với người thật, và chỉnh lại khi có chỉ số tốc độ chạy.

Bộ hình được vẽ bằng mã: `python3 assets/art-src/song-kiem/build.py` tạo lại các tệp PNG và mục `song-kiem` trong `manifest.json`; `--concept <tệp.png>` vẽ bảng xem trước. Mỗi khung được vẽ ở độ phân giải gấp 4 rồi thu nhỏ (giữ nền trong suốt hẳn), thêm viền tối theo màu của từng mảng và chút lốm đốm, để có nét mềm và màu trầm giống các nhân vật khác.

### Rối Sư (xem trước)

Người điều khiển rối, nam, mã `puppeteer` (bộ hình `roi-su-*` trong `assets/sprites/`). Hiện chỉ chơi được trong **Test Nhân Vật** (nhãn XEM TRƯỚC). Tóc đỏ hồng bù xù che trán, mắt hổ phách lim dim, áo khoác dài màu nâu đất viền đồng cổ dựng cao, nhẫn đồng ở ngón tay. Con rối là rối gỗ cao hơn chủ một chút, mặt nạ sơn trắng có vạch đỏ, trùm khăn xám rách, tay dài nhiều khớp với ba ngón gỗ nhọn, lơ lửng trên dây. Máu 90, giáp 50. Không có phép thuật: phép thuật chỉ dành cho skin sau này (skin quỷ tím thay con rối bằng con quỷ, cùng chỗ đứng và cùng chỉ số).

**Quạt Dao (đánh thường).** Mỗi lần ném là 3 con dao xòe hình quạt, mỗi dao 20 sát thương (Bắn Nhanh: 1 tim). Dao bay nhanh hơn đạn súng một chút nhưng chỉ đi khoảng 230 px rồi rơi, không nảy tường. Đối thủ trúng một dao thì nhấp nháy 0,35 giây nên các dao còn lại của cùng một quạt bay xuyên qua: quạt giúp dễ trúng hơn chứ không nhân sát thương. 4 lần ném rồi nạp 3 giây, cách nhau 0,65 giây.

**Lên Dây (phím Q).** Đứng yên 0,4 giây kéo dây, con rối trồi lên sau lưng (mọi người đều thấy, có vòng bụi). Sau đó nó lơ lửng sau lưng chủ khoảng 34 px trong 5 giây, bay qua tường được. Con rối **không tự ngắm**: mỗi lần chủ ném, 0,3 giây sau nó ném lại đúng hướng đó, từ chỗ nó đứng, mỗi dao **nửa sát thương** (10). Ở Bắn Nhanh, dao của con rối **không lấy tim**, chỉ đẩy lùi đối thủ 14 px. Đối thủ **bắn được con rối** (40 máu, hiện thanh máu nhỏ khi bị trúng); bắn gãy thì con rối biến mất và chủ **bị choáng 0,5 giây**, không chạy, không ném được. Khi con rối đang lên, chủ chạy chậm còn 90%. Hồi chiêu 14 giây tính từ lúc kéo dây (sân tập 2,4 giây, nhưng phải đợi con rối cũ hết mới dựng được con mới).

Thông số ở `WEAPONS.puppeteer` và `PUPPET` trong `dist/engine.js`. Bot Rối Sư giữ khoảng cách gần hơn bot súng (khoảng 230 px, cho vừa tầm dao) và dựng con rối khi đang đánh nhau ở tầm dao.

Cân bằng (bot tự chơi, không phải người thật): ở chế độ máu/giáp, 1 đấu 1 với Nam (24 trận) Rối Sư thắng số ván khoảng 0,96 lần Nam; trận 4 người (2 Rối Sư, Nam, Nữ, 24 trận) thì sát thương mỗi trận ngang súng. Ở chế độ tim, bot Rối Sư thắng khoảng 2 lần, vì quạt dao bù được độ ngắm lệch của bot, mà ở chế độ này trúng là mất tim, không tính sát thương. Với người chơi ngắm chuẩn, quạt dao ít lợi hơn. Cần thử với người thật, và chỉnh lại khi có chỉ số tốc độ chạy.

Bộ hình được vẽ bằng mã: `python3 assets/art-src/roi-su/build.py` tạo lại các tệp PNG (người: chạy, đứng, ném, giật dây; con rối: lơ lửng, vồ; con dao) và mục `roi-su` trong `manifest.json`; `--concept <tệp.png>` vẽ bảng xem trước. Cách vẽ giống Song Kiếm: vẽ ở độ phân giải gấp 4 rồi thu nhỏ.

### Hiệp Sĩ Khiên (xem trước)

Hiệp sĩ giáp nặng, nam, mã `knight` (bộ hình `hiep-si-*` trong `assets/sprites/`). Hiện chỉ chơi được trong **Test Nhân Vật** (nhãn XEM TRƯỚC). Mũ thép hở mặt có mào vàng ngắn và miếng che má, lông mày rậm, râu nâu ngắn, giáp vai tròn viền vàng, giáp ngực thép, áo khoác ngoài màu kem có huy hiệu bánh xe mặt trời, áo choàng đỏ rượu vang, khiên tháp viền vàng tay trái, kiếm dài chuôi vàng tay phải. Hướng chung lấy từ kiểu hiệp sĩ cầm khiên quen thuộc, thiết kế tự vẽ. Máu 100, giáp 50: sức trụ của Hiệp Sĩ nằm ở cái khiên chứ không ở thanh máu, vì ở Bắn Nhanh máu không tính. Không có súng, không có băng đạn.

**Trảm Thép (đánh thường).** Giữ chuột là chém liên tục, mỗi nhát cách nhau 1 giây. Kiếm vung ra sau 0,22 giây rồi mới chém (có tia sáng báo trước, trong lúc đó đi chậm còn 55%), nên đối thủ thấy mà né được. Nhát chém trúng trước mặt (44 px tính từ thân, cung rộng khoảng 130°), 14 sát thương (Bắn Nhanh: 1 tim), hất lùi 14 px, nhích người lên 6 px, và **chém rơi đạn địch** trong tầm chém. Không chém xuyên tường.

**Khiên Phản Kích (phím Q, bấm hai lần).** Bấm lần đầu: giơ khiên tối đa 3 giây. Đạn địch bay vào mặt khiên (một dải 12–28 px trước mặt, rộng 24 px mỗi bên) bị chặn lại, nên khiên che cả **đồng đội đứng ngay sau lưng**. Đòn cận chiến từ phía trước (trong khoảng 70° mỗi bên khiên) cũng bị chặn. Khiên chỉ xoay theo hướng ngắm với tốc độ 4,5 rad/giây, nên **đánh vòng ra sau** vẫn trúng. Lúc giơ khiên đi chậm còn 60% và không chém được. Mỗi lần chặn tích 1 nấc, tối đa 5 nấc, hiện bằng chấm vàng dưới chân. Bấm Q **lần nữa** (sau 0,3 giây) hoặc hết 3 giây: **đập khiên** tạo sóng xung kích hình nón trước mặt (96 px tính từ thân, khoảng 43° mỗi bên), gây 10 + 6 sát thương mỗi nấc và đẩy lùi 22 + 8 px mỗi nấc, xóa luôn đạn địch trong vùng. Ở Bắn Nhanh, cú đập chỉ lấy 1 tim khi có từ 3 nấc trở lên; ít hơn thì chỉ đẩy lùi. Sau cú đập đứng khựng 0,2 giây. Hồi chiêu 11 giây, tính từ lúc đập (sân tập 2,4 giây). Cú hất của nhát chém và của sóng dừng lại ở tường, không đẩy ai xuyên tường.

Thông số ở `CLEAVE`, `GUARD` và dòng `knight` của `CHARACTERS` trong `dist/engine.js`. Bot Hiệp Sĩ đi thẳng vào đối thủ, giơ khiên khi có đạn sắp tới hoặc đang tiến vào giữa làn đạn, đập khiên khi đối thủ trong vùng sóng và đã đủ nấc (hoặc khiên sắp hết giờ), rồi chém khi tới tầm.

Cân bằng (bot tự chơi, không phải người thật): ở chế độ máu/giáp trên bản đồ Bắn Nhanh, 1 đấu 1 với Nam (16 trận) Hiệp Sĩ thắng khoảng 0,77 lần Nam; trận 4 người (2 Hiệp Sĩ, Nam, Nữ, 16 trận) thắng khoảng 0,88 lần và sát thương mỗi trận ngang súng; trên bản đồ Khám Phá 1 đấu 1 (10 trận) khoảng 0,68 lần. Kết quả rất nhạy với ngưỡng số nhát chém cần để hạ đối thủ: tăng sát thương lên 15 (10 nhát thay vì 11) là bot Hiệp Sĩ thắng gần 4 lần, vì bot súng chỉ bắn khoảng 1,3 giây một phát nên đánh gần rất có lợi. Ở chế độ tim, bot Hiệp Sĩ thắng áp đảo (1 đấu 1 khoảng 9 lần, 4 người khoảng 4 lần), giống Song Kiếm, vì bot súng cứ bắn thẳng vào mặt khiên chứ không biết vòng ra sau. Người chơi thật bắn nhanh hơn bot và biết đánh vòng, nên sát thương 14 có thể yếu khi chơi thật. Cần thử với người thật rồi chỉnh tiếp.

Bộ hình được vẽ bằng mã: `python3 assets/art-src/hiep-si/build.py` tạo lại các tệp PNG (chạy, đứng, chém, giơ khiên vừa đi vừa đứng và bản khiên đã tích đủ nấc, đập khiên, tư thế cho menu) và mục `hiep-si` trong `manifest.json`; `--concept <tệp.png>` vẽ bảng xem trước. Cách vẽ giống Song Kiếm: vẽ ở độ phân giải gấp 4 rồi thu nhỏ.

### Chiến Binh Vòng Đao (xem trước)

Nữ chiến binh đánh tầm xa, mã `chakram` (bộ hình `vong-dao-*` trong `assets/sprites/`). Hiện chỉ chơi được trong **Test Nhân Vật** (nhãn XEM TRƯỚC). Tóc đen buộc đuôi ngựa cao, mắt xanh ngọc, áo quấn màu lục bảo có thắt lưng, váy quấn, xà cạp và vòng tay bằng đồng, hai tay cầm hai vòng đao đồng (vòng tròn có lỗ giữa và bốn mũi nhọn). Thiết kế tự vẽ, script dựng hình ở `assets/art-src/vong-dao/build.py`. Máu 90, giáp 50. Không có súng, không bao giờ phải nạp: vũ khí là hai cái vòng, ném ra rồi bắt lại.

**Ném Vòng (đánh thường).** Bấm chuột là ném một vòng theo hướng ngắm, nếu tay còn vòng. Vòng bay thẳng 400 px/giây tới 230 px (hoặc tới bức tường đầu tiên) rồi **quay đầu bay về tay**, 470 px/giây, **xuyên tường** trên đường về. Mỗi lần ném, vòng cắt mỗi đối thủ **một lần** (14 sát thương, Bắn Nhanh: 1 tim) và hất lùi 5 px: trượt lúc bay ra thì vẫn có thể cắt lúc bay về. Hai lần ném cách nhau 0,3 giây; ném cả hai vòng thì phải chờ vòng bay về (bắt được trong vòng 20 px quanh người) mới ném tiếp. Ô đạn hiện số vòng đang cầm (2/2). Trên người, tay cầm vòng nào thì hình vẽ vòng đó; vòng đã ném thì tay trống. Không chém xuyên tường lúc bay ra. Thông số ở `RING` trong `dist/engine.js`.

**Vòng Đao Hộ Thân (phím Q, bấm hai lần).** Bấm (thả) Q lần đầu: ba vòng đao nữa hiện ra **xoay quanh người** (cách thân 30 px) trong tối đa 3 giây, có vòng nét đứt để mọi người thấy. Đạn địch chạm vòng xoay bị chặn lại; đối thủ chạm vòng xoay bị cắt 8 sát thương (mỗi người tối đa 0,5 giây một lần, Bắn Nhanh: 1 tim). Trong lúc đó vẫn chạy và ném vòng bình thường. Bấm Q **lần nữa** (sau 0,25 giây) hoặc hết 3 giây: ba vòng **toả ra hình quạt** theo hướng ngắm (cách nhau khoảng 22°, bay 250 px), mỗi vòng 18 sát thương, rồi bay về như vòng thường và biến mất khi về tới tay. Giữ Q khi đang xoay thì hiện ba mũi tên chỉ đường toả, thả ra là toả (chuột phải để huỷ). Vòng toả không chiếm tay: hai vòng thường vẫn ném được. Hồi chiêu 12 giây tính từ lúc dựng vòng (sân tập 2,4 giây). Ngã hoặc đổi nhân vật thì mọi vòng đang bay và vòng xoay biến mất. Thông số ở `ORBIT`.

Bot Vòng Đao giữ khoảng cách ném (120–195 px), chạy vòng quanh đối thủ, ném khi còn vòng trong tay, cùng nhịp phản xạ và độ ngắm lệch như bot súng; dựng vòng xoay khi có đạn sắp trúng hoặc bị áp sát, rồi toả khi đối thủ vào tầm.

Cân bằng (bot tự chơi, không phải người thật, bản đồ Bắn Nhanh, chế độ máu/giáp): 1 đấu 1 với Nam (16 trận) Vòng Đao thắng khoảng 1,0 lần Nam; trận 4 người (2 Vòng Đao, Nam, Nữ, 16 trận) thắng khoảng 1,1–1,3 lần, sát thương mỗi trận ngang súng. Kết quả nhạy với ngưỡng số phát cần để hạ đối thủ: 12 sát thương mỗi vòng thì chỉ thắng khoảng 0,5–0,6 lần, 14 thì ngang. Lúc đầu vòng cắt cả lúc bay ra lẫn lúc bay về, bot Vòng Đao thắng hơn 4 lần nên đã đổi thành mỗi lần ném chỉ cắt mỗi người một lần. Ở chế độ tim, bot Vòng Đao thắng khoảng 2–2,7 lần, vì vòng bay nhanh hơn đạn súng và quay về tay nên ít phí, trong khi bot súng bắn chậm. Cần thử với người thật rồi chỉnh tiếp.

### Lao Thủ

Nhân vật ném lao, mã `hunter` (bộ hình `lao-thu-*` trong `assets/sprites/`). Máu 90, giáp 50, viền xanh ngọc khi bạn cầm. Thông số ở dòng `hunter` của `WEAPONS`, `CHARACTERS` và ở `LEAP` trong `dist/engine.js`.

**Chém ngang và Ném Lao (đánh thường).** Nhấp nhanh rồi thả (dưới 0,2 giây) là **chém ngang**: một nhát ngắn trước mặt (khoảng 44 px tính từ thân, cung rộng khoảng 125°), 25 sát thương (Bắn Nhanh: 1 tim), hất lùi nhẹ, không tốn lao, chém được cả lúc lao đang bay về tay, không chém xuyên tường; mỗi nhát cách nhau 0,45 giây. Giữ lâu hơn là **gồng để ném**, thả ra mới ném. Gồng đầy mất 1,8 giây. Ném nhẹ thì lao bay một đoạn rồi **tự rơi xuống đất** (gồng ít rơi sau khoảng 150 px, gồng gần đầy bay tới khoảng 520 px) và nằm đó 2,5 giây; lao đã rơi không trúng ai nữa. Gồng càng lâu lao càng nhanh, càng xa và càng đau: từ 20 lên 80 sát thương. Gồng đầy thì lao bay nhanh gấp 1,8 lần, **không rơi** mà bay thẳng tới tường, gây **80 sát thương** và **xuyên qua 2 người** đứng thẳng hàng. Ở Bắn Nhanh, nhát chém và lao thường trừ 1 tim, lao gồng đầy trừ 2 tim. Khi đang gồng thì đi chậm còn 70%, dưới tim/thanh máu có thanh vàng đầy dần (đầy thì nhấp nháy trắng, có tiếng "tinh" chỉ bạn nghe), ô lao hiện phần trăm gồng, và một hàng chấm chỉ chỗ lao sẽ rơi (dấu cộng vàng). Lao **không nảy**: chạm tường là cắm vào đó và nằm lại 4 giây cho mọi người thấy (chỉ để nhìn), nên không bao giờ tự trúng mình. Chỉ có **3 cây lao**, mỗi lần ném cách nhau 0,8 giây, hết thì 3 giây sau lao bay về tay (R để nạp sớm). Đang nạp thì không gồng được, nhưng vẫn chém được.

**Thiên Thương Giáng (phím Q, bấm hai lần).** Bấm Q lần đầu: Lao Thủ **bay vút lên trời** ngay tại chỗ (0,35 giây) rồi lơ lửng trên đó; quanh chỗ cất cánh hiện **vòng tầm 4 ô** cho mọi người thấy. Trên trời thì không đi, không ném và **đạn bay xuyên qua**. Chỉ bạn thấy **dấu vàng** ở chỗ sẽ đâm xuống: dấu đi theo con trỏ chuột; chuột ra ngoài vòng thì dấu nằm ở **rìa vòng theo hướng chuột**. Bấm Q lần nữa: cầm lao **lao xuống** chỗ dấu (0,4 giây, qua được tường); lúc này **mọi người thấy vòng đỏ** ở điểm rơi để kịp chạy. Không bấm lần hai thì sau 3 giây tự đâm xuống chỗ dấu. Bấm hai lần thật nhanh thì vừa lên tới nơi là đâm luôn. Đáp xuống thì ai trong vòng đỏ (bán kính 48 px) bị 25 sát thương (Bắn Nhanh: mất 1 tim) và bị hất ra ngoài. Sau khi đáp bị **khựng 0,4 giây**: không đi, không ném được và trúng đạn bình thường. Điểm rơi nằm trong tường thì lùi dần về phía chỗ cất cánh tới chỗ trống. Đang trên trời thì không va người khác và không nhặt đồ. Hồi chiêu 14 giây, tính từ lúc cất cánh. Trên điện thoại: chạm Q để bay lên, rồi đẩy cần trái để dời dấu (hoặc kéo nút Q để chọn hướng và khoảng cách, kéo khoảng 1,6 lần bề rộng nút là tới rìa vòng), chạm Q lần nữa để đâm. Ở mép trên bản đồ, hình nhân vật bay thấp hơn để không ra khỏi màn hình.

Thông số được chỉnh bằng các trận toàn bot (bot biết chạy khỏi vòng đỏ) để Lao Thủ thắng xấp xỉ Nam/Nữ ở cả chế độ tim lẫn máu/giáp (khoảng 0,9–1,2 lần, các trận bot dao động khoảng ±0,15). Sau khi tăng sức bắn và đổi Lăn Né cho Nam/Nữ, chế độ tim vẫn cân (khoảng 1,0 lần) nhưng ở chế độ máu/giáp Lao Thủ chỉ còn thắng khoảng 0,5–0,65 lần Nam/Nữ, cần chỉnh lại. Bot Lao Thủ gồng vừa đủ để lao tới được đối thủ trước khi rơi (xa thì gồng đầy), chém khi bị áp sát, không phí lao vào người đang nhấp nháy hay đang trên trời; áp sát tới tầm khi chiêu sẵn sàng, bay lên khi đối thủ trong tầm hoặc khi có đạn sắp trúng, giữ dấu trên đối thủ gần nhất rồi đâm xuống sau một nhịp ngắn. Trong đội bot, Sương Lam, Băng Phong và Kim Ưng là Lao Thủ.

**Bot.** Bot biết lăn né khi có viên đạn sắp trúng và chiêu đang sẵn sàng (không phải lần nào cũng né được), và không lăn nếu phía đó có tường gần. Khi không thấy ai và băng còn dưới một nửa (Nam/Nữ còn 2 viên, Lao Thủ còn 1 cây), bot thay băng luôn. Bot chạy khỏi vòng đỏ khi một Lao Thủ đang đâm xuống gần. Khi giáp còn dưới 30% và không thấy ai, bot đứng chờ tối đa 6 giây cho giáp hồi; hễ thấy địch là đánh tiếp.

**Máu và giáp.** Mỗi nhân vật có thanh giáp (xanh nhạt) nằm trên thanh máu (xanh lá, chuyển vàng rồi đỏ khi yếu). Đạn trừ giáp trước, hết giáp mới trừ máu; hết máu là bị hạ. Vòng bo trừ thẳng vào máu, bỏ qua giáp. Sang vòng mới thì cả hai thanh đầy lại.

**Hồi giáp ngoài giao tranh.** Nếu 4 giây không bắn, không trúng đạn của ai và không bắn trúng ai, giáp tự hồi 10 điểm mỗi giây cho tới khi đầy (từ 0 lên 50 mất 5 giây). Lúc đang hồi, thanh giáp nhấp nháy sáng. Chỉ cần bắn một phát hoặc dính đạn là ngừng hồi và phải chờ lại 4 giây. Máu không tự hồi, và sát thương của vòng bo không tính là giao tranh.

| Nhân vật | Máu | Giáp | Sát thương mỗi viên |
| --- | --- | --- | --- |
| Nam Súng Lục | 100 | 50 | 25 |
| Nữ Tiểu Liên | 100 | 50 | 25 |
| Lao Thủ | 90 | 50 | 25 khi chém, 20–80 khi ném lao |
| Kỹ Sư Drone (xem trước) | 90 | 50 | 22 mỗi vụ nổ |
| Song Kiếm (xem trước) | 90 | 50 | 13 mỗi nhát, 22 khi xoay, 15 khi lướt qua, gấp 1,5 khi đâm lén |
| Rối Sư (xem trước) | 90 | 50 | 20 mỗi dao (quạt 3 dao), 10 mỗi dao của con rối |
| Hiệp Sĩ Khiên (xem trước) | 100 | 50 | 14 mỗi nhát chém, sóng đập khiên 10 + 6 mỗi nấc chặn được |
| Chiến Binh Vòng Đao (xem trước) | 90 | 50 | 14 mỗi vòng ném, 8 khi chạm vòng xoay, 18 mỗi vòng toả |

Các chỉ số nằm trong bảng `CHARACTERS` ở `dist/engine.js`. Trường `armorRegen: {delay, rate}` của mỗi nhân vật quy định hồi giáp: chờ `delay` giây ngoài giao tranh rồi hồi `rate` điểm mỗi giây. Nam và Nữ đang dùng `{delay: 4, rate: 10}`; bỏ trường này thì nhân vật không hồi giáp. Mọi sát thương đi qua hàm `damage()` trong engine, nên skill sau này chỉ cần gắn vào một chỗ. Engine cũng hỗ trợ luật trúng một viên là chết qua `oneHitKill`. Tạo phòng trực tuyến cần tài khoản: nhập Gmail và mật khẩu rồi chọn nhân vật và biệt danh. Tài khoản này chỉ lưu trong trình duyệt hiện tại, xem [giới hạn](#giới-hạn-của-tài-khoản).

**Chạy ngay** bằng cách mở [dist/index.html](dist/index.html) trong trình duyệt hiện đại. Nếu chỉ muốn chơi bằng một tệp, mở [releases/Tank-Rush.html](releases/Tank-Rush.html). Để tiếp tục lập trình, mở **cả thư mục Tank-Game** trong Codex. Mã nguồn chính của giao diện và trò chơi nằm trong `dist/`.

- [Bản đã phát hành trên Sites](https://tank-rush-vn.evergreenwhale8.chatgpt.site)
- [Bàn giao kỹ thuật, quyết định thiết kế và giới hạn đã biết](PROJECT_HANDOFF.md)
- [Danh mục kiểm tra từng tệp theo SHA-256](SHA256SUMS)

## Cài đặt và chạy

Bản đã kiểm tra dùng Node.js 24.22.3. Cài **Node.js 24** để build và chạy các bài kiểm thử. Trình duyệt chạy trực tiếp mã JavaScript đã đóng gói. Dự án gốc không có `package.json`, lockfile hay bước `npm install`. Không cần tạo `.env` hoặc nhập khóa API.

Mở terminal tại thư mục chứa `build.mjs`. Kiểm tra môi trường bằng `node --version`. Nếu có Python 3, có thể chạy máy chủ tĩnh trên máy cá nhân bằng lệnh sau.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

Trên Windows có Python Launcher, dùng `py -3` thay cho `python3`. Mở <http://127.0.0.1:3000/> rồi chọn **Chơi ngay**. Nhấn Ctrl+C trong terminal để dừng máy chủ. Python chỉ phục vụ tệp tĩnh và không phải phụ thuộc của game.

| Môi trường | Khả năng |
| --- | --- |
| Tệp HTML mở trực tiếp | Chơi khách và đấu máy ở cả 3 chế độ. Nút đăng nhập mở trang Sites đã phát hành. |
| HTTP cục bộ hoặc trang tĩnh trên HTTPS | Chơi khách, thử giao diện và phòng. Không có tuyến đăng nhập của Sites. |
| Sites với Worker và cổng xác thực | Chơi khách, đăng nhập bằng ChatGPT, hồ sơ, phòng trực tuyến và liên kết mời. |

Để chơi từ xa, dùng bản HTTPS, chọn **Tạo phòng** rồi gửi mã 6 ký tự hoặc liên kết. Người nhận dùng cùng phiên bản game. Khi có 2–12 người, chủ phòng chọn **Bắt đầu** và giữ thẻ game ở phía trước. Hai thẻ cùng nguồn trong cùng trình duyệt có thể dùng BroadcastChannel, nên phép thử này chưa xác minh kết nối qua Internet.

## Điều khiển

| Thiết bị | Di chuyển | Ngắm và bắn | Khác |
| --- | --- | --- | --- |
| Máy tính | WASD hoặc phím mũi tên. Nhấn hai phím để đi chéo | Rê chuột để ngắm, nhấn chuột trái hoặc Space để bắn. Giữ để bắn liên tục. Lao Thủ: nhấp nhanh để chém, giữ để gồng, thả để ném. | **R** thay băng đạn. **Q** giữ để ngắm, thả để dùng chiêu, chuột phải để huỷ (Lăn Né; Lao Thủ: Q bay lên, Q lần nữa đâm xuống chỗ con trỏ). **M** mở bản đồ chiến thuật. |
| Điện thoại | Kéo cần trái | Kéo nút phải để ngắm và bắn. Lao Thủ: chạm nhanh để chém, giữ nút để gồng, thả để ném. | Nút kỹ năng (giữ và kéo để ngắm, thả để dùng, kéo vào ✕ Huỷ để huỷ; hiện số giây hồi chiêu; Lao Thủ chạm để bay lên, chạm lần nữa để đâm, cần trái hoặc kéo nút để chọn chỗ), ô đạn (chạm để thay băng) và nút bản đồ trên màn hình |

**Giữ để ngắm chiêu Q.** Mọi lần bấm Q (kể cả Q lần 2, lần 3 của các chiêu nhiều nhịp) đều theo kiểu giữ rồi thả: nhấn giữ Q (hoặc nút kỹ năng) thì chỉ bạn thấy **hình chiêu** dưới chân, thả ra mới dùng chiêu. Trên máy tính, chuột chỉ hướng chiêu; nhấn **chuột phải** trong lúc giữ để huỷ. Trên điện thoại, kéo nút kỹ năng để chọn hướng (chạm nhanh thì dùng hướng mặc định: hướng đang chạy, đứng yên thì hướng ngắm), kéo ngón tay vào ô **✕ Huỷ** hiện phía trên nút rồi thả để huỷ. Hình chiêu: mũi tên đường lăn hoặc đường lướt (Lăn Né, Ảnh Bộ, Hợp Kích 1–2), đường về bóng (Ảnh Bộ lần 3), vòng tầm bay (Thiên Thương Giáng), vòng nổ quanh drone (Kỹ Sư đang lái), chỗ con rối hiện lên và vòng khoan đất (Rối Sư), cung khiên và vùng sóng xung kích hình nón (Hiệp Sĩ Khiên). Hình màu xám khi chiêu chưa dùng được, màu đỏ khi sắp huỷ. Hướng lúc thả được gửi kèm lệnh (`skillA`) và được ưu tiên hơn hướng chạy. Bot và người chơi 2 khi chơi chung một bàn phím (phím N) vẫn dùng chiêu ngay khi bấm. Mã ở `skillHold` trong `dist/app.js` và `drawSkillAim` trong `dist/render.js`.

**P** hoặc **Esc** mở menu trận. Chế độ trực tuyến vẫn tiếp tục khi mở menu. Đạn và tia phản xạ có thể trúng chính bạn.

### Giới hạn của tài khoản

Tài khoản Gmail chỉ là hồ sơ cục bộ: email, mã băm mật khẩu, nhân vật và biệt danh được lưu trong `localStorage` của trình duyệt. Game không gửi email xác minh nên không chứng minh được người dùng sở hữu địa chỉ đó. Tài khoản không dùng được trên thiết bị hoặc trình duyệt khác, và ai dùng chung trình duyệt đều xem được dữ liệu này. Muốn có đăng nhập thật cần một dịch vụ xác thực phía máy chủ, ví dụ Google Sign-In.

## Kiểm thử và build

Chạy từ thư mục gốc. Bộ kiểm thử sử dụng các module tích hợp của Node.js.

```sh
node tests/physics.cjs
node tests/rooms.cjs
node build.mjs
node tests/worker.mjs
node bundle.cjs Tank-Rush.html
```

| Lệnh | Nội dung |
| --- | --- |
| `node tests/physics.cjs` | Kiểm tra điều khiển, va chạm, kỹ năng, điểm số, 1.000 mê cung nhỏ, mê cung lớn 65 × 45 và cả 3 chế độ. |
| `node tests/rooms.cjs` | Kiểm tra phòng 12 người, đồng bộ 3 chế độ, đồng bộ trận, rời phòng và chơi lại qua BroadcastChannel. |
| `node build.mjs` | Đọc `dist/`, `worker/index.mjs` và `.openai/hosting.json`. Ghi `dist/server/index.js` cùng `dist/.openai/hosting.json`. |
| `node tests/worker.mjs` | Kiểm tra phản hồi tệp, cách tách hồ sơ và quy tắc bộ nhớ đệm bằng yêu cầu giả lập. Chạy sau bước build. |
| `node bundle.cjs Tank-Rush.html` | Xuất bản chơi dạng khách vào một tệp ở thư mục gốc. Có thể đổi đường dẫn đầu ra. |

**Không xóa toàn bộ `dist/` khi làm sạch bản build.** Thư mục này chứa mã gốc. Chỉ hai thư mục con `dist/server/` và `dist/.openai/` được tạo lại bởi bước build. Bản HTML trong `releases/` là ảnh chụp của lần bàn giao. Để cập nhật tệp đó sau khi sửa mã, chạy `node bundle.cjs releases/Tank-Rush.html`.

Để kiểm tra bản ZIP vừa giải nén trước khi sửa mã, dùng `sha256sum -c SHA256SUMS` trên Linux hoặc `shasum -a 256 -c SHA256SUMS` trên macOS. Danh mục bao gồm cả đầu ra build có trong ZIP. Sau khi clone từ GitHub, chạy build trước nếu thiếu hai thư mục con trong `.gitignore`. Chuyển đổi xuống dòng tự động của Git có thể làm thay đổi mã băm.

## Bố cục dự án

| Đường dẫn | Vai trò |
| --- | --- |
| `dist/index.html`, `dist/style.css` | Menu, giao diện trận, hộp thoại, bố cục máy tính và di động |
| `dist/app.js` | Nhập liệu, vòng lặp, âm thanh Web Audio, hồ sơ, quy trình phòng và dự đoán chuyển động |
| `dist/engine.js` | Mê cung, bot, trạng thái, vật phẩm, va chạm và luật thắng |
| `dist/render.js`, `dist/showcase.js` | Mê cung, bản đồ nhỏ, vòng bo, hiệu ứng trong trận. Vẽ nhân vật từ sprite sheet cả trong trận lẫn màn hình chính |
| `dist/sprites.js`, `assets/sprites/` | Sprite sheet 42 px của Nam Súng Lục, Nữ Tiểu Liên và Lao Thủ, nhúng dạng data URI. Tệp PNG gốc và `manifest.json` nằm trong `assets/sprites/`. Tạo lại `dist/sprites.js` bằng `node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs` |
| `.claude/skills/` | Skill cho Claude Code: vẽ pixel (pixel-art-studio, PixelForge, codixel), hiệu ứng (pixelfx, spritefx), thiết kế tướng, chiêu và quái. Bắt đầu từ `tank-rush-character-art/SKILL.md`. Nguồn và giấy phép ở `.claude/skills/THIRD_PARTY.md` |
| `dist/network.js`, `dist/peerjs.min.js` | Giao thức phòng và thư viện WebRTC |
| `dist/*.png`, `dist/*.svg`, `dist/*.woff2` | Nền, logo, biểu tượng và phông chữ |
| `worker/index.mjs`, `.openai/hosting.json` | Worker nguồn và cấu hình Sites |
| `tests/` | Ba bộ kiểm thử gốc |
| `archive/` | README gốc, tài nguyên hình ảnh đời trước và ảnh tham chiếu. Game không tải thư mục này. |
| `third_party/peerjs-1.5.5/` | Mã PeerJS dễ đọc và source map lấy từ cùng gói phát hành để đối chiếu |
| `releases/` | Bản chơi độc lập đã tạo từ mã nguồn trong ZIP |

## Đưa lên GitHub

Tạo một kho GitHub trống thuộc tài khoản của bạn. Từ thư mục `Tank-Game` vừa giải nén, thực hiện các lệnh dưới đây sau khi thay `OWNER` và `REPO` bằng tên thật. Dùng trình quản lý thông tin đăng nhập của Git hoặc SSH. Giữ bí mật truy cập ngoài URL và mã nguồn.

```sh
git init -b main
git add .
git status --short
git commit -m "Import Tank Rush v2"
git remote add origin https://github.com/OWNER/REPO.git
git push -u origin main
```

Kiểm tra danh sách trước khi commit, đặc biệt nếu đã thêm tệp cục bộ. `.gitignore` gốc chỉ loại hai thư mục build lại được. Kho mới bắt đầu bằng commit nhập dự án. Bản ZIP không kèm lịch sử Git hay cấu hình remote của Sites.

## Triển khai

### Sites với đăng nhập ChatGPT

1. Dùng môi trường có quyền chỉnh sửa Site đích. Manifest gốc tại `.openai/hosting.json` trỏ về Tank Rush hiện tại. Nếu triển khai thành Site khác, dùng ID do Sites cấp cho Site mới. Kiểm tra cả `publicOrigin` trong `dist/app.js` nếu muốn đổi đích đăng nhập của bản HTML độc lập.
2. Chạy các bài kiểm thử, `node build.mjs` rồi `node tests/worker.mjs`.
3. Đóng gói Worker từ **thư mục gốc** với các đường dẫn sau.

```sh
tar -cf Tank-Rush-deploy.tar .openai/hosting.json dist/server/index.js
```

4. Trong Codex có kết nối Sites, đồng bộ mã nguồn với kho của Site đích, lưu phiên bản gắn với commit vừa đồng bộ và gói triển khai, rồi triển khai phiên bản đó. Kiểm tra URL trả về, đăng nhập, đăng xuất và một phòng hai máy. Lệnh tạo TAR chỉ tạo gói cục bộ. Việc đẩy lên GitHub riêng không tự cập nhật Site đang chạy.

### Hosting tĩnh hoặc GitHub Pages

Để có bản chơi dạng khách, chạy `node bundle.cjs index.html` tại **gốc dự án** hoặc trong CI từ gốc dự án. Đưa riêng tệp `index.html` vừa tạo vào thư mục phát hành của nhà cung cấp. Với GitHub Pages, có thể dùng `node bundle.cjs docs/index.html` sau khi tạo thư mục `docs`, commit tệp đó và chọn **Settings → Pages → Deploy from a branch → main → /docs**. Không ghi đè `dist/index.html` bằng tệp đã nhúng tài nguyên.

Trang tĩnh không cung cấp `/signin-with-chatgpt` hay `/signout-with-chatgpt`. Các nút đó có thể dẫn đến trang 404. Muốn giữ đăng nhập như bản đang chạy, dùng Sites. Worker hiện tại dựa vào danh tính do cổng Sites xác minh. Không tin cậy trực tiếp header do trình duyệt gửi nếu chuyển Worker sang hạ tầng khác.

## Phụ thuộc và giấy phép

- PeerJS 1.5.5 đã có tại `dist/peerjs.min.js`, giấy phép MIT trong `dist/peerjs.LICENSE.txt`. PeerJS Cloud hỗ trợ kết nối giữa các mạng. Dịch vụ này cần Internet.
- Be Vietnam Pro từ `@fontsource/be-vietnam-pro` 5.3.1, trọng số 700 và 900, có các tập con Latin, Latin mở rộng và tiếng Việt. Giấy phép SIL OFL 1.1 trong `dist/font.LICENSE.txt`.
- Trình duyệt cần Canvas 2D, Web Audio, Pointer Events và WebRTC khi chơi trực tuyến. Bản chạy trên Sites dùng Worker ES module và Web Crypto. Không có cơ sở dữ liệu hay máy chủ Node cần khởi động.
- Giữ các thông báo giấy phép đi kèm khi phân phối. Dự án gốc chưa quy định giấy phép chung cho mã game và hình ảnh tự tạo.
