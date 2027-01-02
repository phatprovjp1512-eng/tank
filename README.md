# Tank Rush

Game bắn súng mê cung trên trình duyệt với nhân vật chibi pixel, tối đa 12 người trong phòng (Chạy Bo: 20 chỗ, bot giữ chỗ trống). Giao diện tiếng Việt, di chuyển và ngắm độc lập, mỗi người có thanh máu và thanh giáp. Chế độ chính là **Hội Thợ Săn**: nhận việc ở bàn tiếp tân, bước qua cổng dịch chuyển, mỗi việc là một chuyến đi riêng, chơi một mình hoặc cùng bạn. Ngoài ra có bốn chế độ đấu nhau với máy hoặc qua phòng trực tuyến.

| Chế độ | Bản đồ | Luật |
| --- | --- | --- |
| Chạy Bo Sinh Tồn | Đảo lớn 129 × 89 ô, 20 người, 10 phút | Chờ ở **sảnh chờ** (sân bay) tới khi đủ người, lên **máy bay** bay ngang đảo, tự chọn lúc **nhảy dù** và lái dù tới chỗ đáp. Vòng an toàn thu hẹp nhiều lần. Có bản đồ nhỏ ở góc và bản đồ lớn bằng phím M. Người cuối cùng còn sống thắng. |
| **Hội Thợ Săn** (chế độ chính) | 17 chuyến, mỗi chuyến một vùng đất, 1–8 người, 2–15 phút | Nhận việc cấp B, A, S hoặc Bí Mật ở bàn Cô Mận, đủ người thì bước qua cổng: săn trùm, hộ tống, tìm đồ, giữ làng, cướp biển, đột nhập, nhảy dù sinh tồn, xuống hầm ngục ba tầng. Chơi với máy hoặc cùng bạn qua mạng. |
| Bắn Nhau Nhanh | 15 × 9 ô, 4 người, vô hạn thời gian | Mỗi người 3 tim, không giới hạn thời gian. Đạn nảy tường, tốc độ cao, lâu lâu rơi skill để nhặt. Đạt 5 điểm trước để thắng. |
| Hỗn Chiến 7 Tướng | 25 × 15 ô, 7 người, mỗi vòng tối đa 3 phút | Mỗi người một tướng khác nhau (trừ Vòng Đao đang chờ chỉnh), ai cũng là địch. Máu và giáp, vòng bo nhỏ bắt đầu thu sau 10 giây nên mỗi vòng thường khoảng 1 phút. Người cuối cùng còn sống thắng vòng, thắng 3 vòng là thắng trận. Chơi một mình thì bot lấy 6 tướng còn lại; trong phòng, bot lấp chỗ trống bằng những tướng chưa ai chọn (từ 8 người trở lên thì bản đồ thành 29 × 17). |
| Đấu Đội 4v4 | 21 × 11 ô, 2 đội 4 người, tối đa 4 phút | Đội Xanh đấu đội Đỏ, mỗi đội có căn cứ ở một mép bản đồ. Chết thì hồi sinh ở căn cứ sau vài giây. Mỗi lần hạ một địch được 1 điểm, đội nào chạm 15 điểm trước thắng. Hết giờ thì đội nhiều điểm hơn thắng; hoà thì vào hiệp phụ. Chơi một mình thì 7 bot lấp chỗ; trong phòng tối đa 8 người chia 2 đội, chỗ trống do bot lấp. Nút **Ghép trận** ở màn hình chính (chọn Đấu Đội) tìm một nhóm khác để đấu. |

**Camera phóng to 1,5 lần** và luôn bám theo nhân vật của bạn ở mọi chế độ, nên nhân vật to rõ hơn và không thấy toàn bộ bản đồ cùng lúc. Bản đồ nhỏ ở góc phải và bản đồ lớn (phím **M**) có ở mọi chế độ. Khi chơi chung một màn hình (2 người) thì giữ góc nhìn toàn bản đồ. Mức phóng to chỉnh ở `CAMERA_ZOOM` đầu tệp `dist/render.js`.

**Hình nét đều.** Khung hình được vẽ đúng cỡ điểm của màn hình: một điểm ảnh của nhân vật luôn là số nguyên điểm màn hình, nên người đi không bị méo theo từng bước. Máy yếu thì game tự vẽ thô lại để giữ tốc độ.

**Lời kể chạy trên hình.** Trong các chuyện, câu không của ai nói (tả cảnh, báo thời gian trôi) hiện thành phụ đề chạy từng chữ ở mép dưới khung hình, không tên, không khung. Lời nhân vật vẫn ở trong ô có mặt người nói.

### Chạy Bo: sảnh chờ, máy bay, nhảy dù

Theo lối quen thuộc của thể loại sinh tồn (không chép game nào):

1. **Sảnh chờ.** Trận mở ở sân bay của đảo, trong khung vạch vàng. Người chơi vào ngay; bot vào dần ("Đã vào x/20"). Ở đây chạy thử, bắn thử thoải mái: không ai mất máu, không ai ra khỏi sân. Chơi một mình thì chờ 15 giây; trực tuyến thì 40 giây, hoặc 3 giây nếu cả 20 chỗ đều là người.
2. **Máy bay.** Hết giờ chờ, mọi người lên một máy bay bay thẳng ngang đảo theo hướng ngẫu nhiên, qua gần giữa đảo. Đường bay là vạch vàng trên bản đồ nhỏ và bản đồ lớn (phím **M**). Camera lùi ra xa. Cửa mở khi máy bay vào tới đảo.
3. **Nhảy dù.** Bấm chuột, Space, Q (điện thoại: nút lớn hoặc Q) để nhảy. Ai chưa nhảy sẽ tự nhảy ở cuối đường bay. Cả cú nhảy dài 6,5 giây, lái bằng phím di chuyển hoặc cần trái:
   - **Ra cửa**: còn đà của máy bay, lộn một vòng.
   - **Rơi tự do** 2,2 giây: nằm sấp dang tay chân, đầu quay theo hướng bay, tối đa 340 px/giây.
   - **Bung dù**: dù tuôn ra, căng dần rồi giật người lên.
   - **Lượn dù**: treo dưới dù, dù nghiêng và người đung đưa theo hướng lái, tối đa 290 px/giây. Vòng vàng dưới đất là chỗ sẽ chạm đất.
   - **Ghì dù** 0,9 giây cuối: chậm lại rồi chạm đất.

   Bay thì có đà: bẻ lái hay thả phím đều mất khoảng nửa giây mới ăn, nên thả sớm để dừng đúng chỗ. Trên không thì chưa bắn được và không trúng đạn. Vòng bo đầu chờ cho tới khi mọi người đã đáp.
4. **Đáp đất.** Nhân vật khuỵu gối, dù đổ xuống bên cạnh rồi tan. Tên khu vừa đáp hiện ở đầu màn hình. Bot chọn chỗ đáp khác nhau (phần lớn là địa danh gần đường bay), nên đảo có người khắp nơi.

Trên đảo lớn, bot chỉ biết địch trong khoảng 1500 px (cộng những ai nó nhìn thấy) và đi dạo giữa các địa danh trong vùng an toàn, nên một trận đủ 20 người kéo dài khoảng 5–6 phút. Bản đồ nhỏ cũng chỉ hiện địch trong khoảng đó.

**Ghép trận Chạy Bo.** Nút **Ghép trận** ở trang chủ có thêm lựa chọn **Chạy Bo · 20 người**; trong phòng ở chế độ Chạy Bo cũng có nút **Ghép trận**. Phòng tìm một trận khác còn đang ở sảnh chờ và đủ chỗ cho cả nhóm (PeerJS id `tkr-v2-match-royale-0` tới `-3`), rồi cả nhóm chuyển sang đó. Không có trận nào thì phòng mở trận của mình ngay, chờ ở một id đó cho tới khi máy bay cất cánh. Người vào giữa lúc chờ lấy chỗ của một bot (`engine.seat`). Sau khi máy bay cất cánh thì không ai vào được nữa. Phòng bấm **Bắt đầu** bình thường (mời bạn bằng mã) thì không nhận người lạ, nhưng bạn bè có mã vẫn vào được trong lúc chờ. Chủ phòng có thể bắt đầu Chạy Bo một mình; bot lấp đủ 20 chỗ. Thông số ở `LOBBY`, `PLANE`, `CHUTE` trong `dist/engine.js` và `ONLINE_LOBBY` trong `dist/app.js`.

Chạy Bo Sinh Tồn, Hội Thợ Săn và Hỗn Chiến không sinh vật phẩm: mọi người chỉ dùng súng của nhân vật. Hầm Ngục có đồ riêng: xu, tim và đồ bán ở quầy Cụ Rùa.

### Hội Thợ Săn: nhận việc, qua cổng, đi một chuyến

Trang chủ → **Vào Hội Thợ Săn** → chọn tướng → tới bàn **Cô Mận**. Cô đọc việc trong ngày, sáu thẻ việc lật ra: hai việc cấp B, hai việc A, hai việc S. Nhận việc nào thì cổng dịch chuyển sáng màu của cấp đó.

| Cấp | Cổng | Đi ít nhất | Đồng Cổ | Kiểu việc |
| --- | --- | --- | --- | --- |
| B | xanh lá | 1 người | 16 | Đơn giản: hộ tống, tìm đồ, giao đồ, dắt đàn |
| A | xanh dương | 2 người | 30 | Săn trùm, giữ tàu, giữ làng; có đoạn hai người phải làm cùng lúc |
| S | đỏ | 4 người | 45 | Khó, có đoạn cả đội phải làm cùng lúc |
| Bí Mật | tím | 4 người | 60 | Mở bằng ba mảnh thư tím giấu trong các chuyến khác |

Chuyến nào cũng đi được tối đa **tám người**. Truyện đi theo số người: số giường, ghế, tách trà, câu thoại, lựa chọn, chỗ đứng và độ khó đều tính theo đúng số người đang đi, và mọi người trong đội thay nhau nói. **Thiếu người thì cổng chưa mở**: bấm vào tướng trong quán để rủ, nhờ Cô Mận gọi giùm ở cổng (máy chơi những người đó), hoặc **Mời bạn bè đi cùng**.

| Việc | Cấp | Chuyến đi |
| --- | --- | --- |
| Nhớt Con Lạc Mẹ | B | Dắt Bé Nhớt qua xứ nhớt có nấm nảy |
| Chuyến Hàng Biết Ngáy | B | Đi cạnh xe trâu, dẹp đường, giữ xe |
| Cụ Rùa Để Quên Đồ | B | Tìm ba món theo lời tả quanh hồ |
| Tô Phở Còn Nóng | B | Bưng tô phở qua mũi gió, đừng để nguội |
| Sáu Con Vịt Con | B | Nghe tiếng cạp cạp, dắt cả đàn về chuồng |
| Kỳ Nghỉ Mát Miễn Phí | B, ghi trên thẻ là vậy | Một truyện dài, khoảng 18 phút, bốn tới tám người. Ghi phiếu góp ý về khách sạn, rồi theo chuyến bay dã ngoại bảo vệ an toàn cho hành khách |
| Rừng Có Vào Không Ra, Thiên Ti Cổ Lâm, Hắc Thủy Đàm, Lò Rèn Không Tắt | A | Săn trùm trong đất mở: lần dấu tới ổ của nó, đánh lén, rồi đánh tới cùng trong ổ đã bít lối ra |
| Chuyến Tàu Bị Cướp Ba Lần | A | Theo tàu qua vịnh cướp biển, giữ một cái bánh kem ba tầng mười hai trái dâu, bắn pháo, đánh sang tàu cướp. Người nhận bánh sẽ tự tới lấy |
| Ngôi Làng Không Ngủ | A | Ngày gom gỗ dựng rào, đêm giữ làng |
| Bệ Đá Không Tượng, Dạ Tuần Cổ Mộ | S | Săn hai trùm khó nhất |
| U Minh Địa Lao | S | Hầm Ngục ba tầng, dừng ở tầng nào cũng được |
| Món Nợ Không Trả Hết | S | Lẻn vào phủ, né ánh đèn của lính tuần |
| Kính Trung Hội Quán | Bí Mật | Thế giới gương, đánh với cái bóng của mình |

Mỗi chuyến có người nói chuyện (bấm **E** hoặc nút đánh để qua), một chỗ ngoặt và một lựa chọn; chọn gì cũng được một thứ và mất một thứ. Về Hội có phiếu nhận Đồng Cổ, một món để trên kệ, và Cô Mận nhắc lại chuyện bạn đã chọn. Cả đội gục thì dậy ở chỗ nghỉ gần nhất, không phải nghe lại từ đầu. Không điểm danh, không đếm ngược: việc hôm nay không làm thì hôm khác lại có.

**Tự tìm, không ai chỉ đường.** Không mũi tên, không vòng tròn dưới đất, không dòng mách. Góc trên chỉ ghi việc phải làm. Lại gần thứ dùng được thì chính món đó viền vàng và hiện nút **E**. Quên mình đang làm gì thì mở sổ tay (phím **J**).

**Đánh trùm thì khoá cửa.** Trùm nào cũng đánh trong một khu kín, và người trong truyện là người đóng nó: cướp biển rút ván nên chỉ đánh được trên chiếc tàu đó, Vua Nhớt nhả nhớt bít lối, Bá Hộ sai đóng cổng phủ, Trưởng Làng đẩy xe chặn đường về làng. Ai tới trễ được chờ 8 giây rồi được kéo vào. Cả đội gục thì cửa mở, dậy ngay trước cửa, trùm đứng chờ bên trong. Máy quay và bản đồ nhỏ giữ trong sân lúc đang khoá.

**Mở đầu: Hầm Nhập Môn.** Lần đầu bấm *Vào Hội Thợ Săn* thì gặp phần mở đầu, cũng là chỗ dạy chơi; bỏ qua được, nghỉ giữa chừng được, chơi lại được bằng nút riêng ở trang chủ. Chơi một mình: bạn là Nam, Út đi theo do máy điều khiển, tự bắn quái nhỏ và tự né. Người chơi giả lập không đọc thoại đi hết khoảng 16 phút; người thật có đọc thì lâu hơn, ước lượng 25–35 phút.

- **Tuổi thơ.** Ba má có quầy bắn bong bóng ở sân đình, mỗi tuần một đêm "ra bến chút" rồi sáng mới về. Đêm 28 năm Nam mười hai tuổi, có đúng một tiếng gõ cửa; Nam nằm đợi tiếng thứ hai, ba má không về nữa.
- **Phòng trọ.** Mười giờ đêm cúp điện, có người gõ dưới nền kêu cứu. Trả lời hay khoan thưa thì sàn cũng mở ra dưới chân cả hai.
- **Kho Đồ Cũ.** Hai khẩu súng gỗ một đỏ một xanh. Chọn một khẩu, và được **Lướt** (Q).
- **Hầm Nhập Môn, Cửa I, cấp E.** Chín gian, mỗi gian một bài và một ngọn đèn: bắn và nạp đạn, đạn nảy tường, lướt qua màn tên, quái thật, Mộc Nhân, thùng nổ với chông, đứng bên người ngất, một gian đầy sương, rồi **Thạch Môn**, cánh cửa đá tắt đèn nên không nhận ra người. Ngã thì đứng dậy làm lại đúng gian đó.
- **Trạm Đèn.** Mỗi người nhận một dấu và **24 giờ sống**. Muốn về nhà phải qua đủ chín cửa theo thứ tự; ở ngoài cửa thì đồng hồ chạy.
- **Quán Trọ Miệng Hầm.** Bà Hai, Cô Mận và Chú Tư, mỗi người nhớ một khúc của đêm 28. Bạn đi lại đúng khúc đó ở Bến Đò Chót, rồi viết câu Nam chưa từng nói với ngoại, và bước tới ngưỡng **Cửa II, Xưởng Bờ Kênh**. Cửa II chưa làm; phần mở đầu dừng ở đó, lần sau vào thẳng sảnh Hội.

Lời và cách chơi là của chủ dự án: `prototypes/hoi-tho-san/truyen/kich-ban-mo-dau.md`, `ban-do-mo-dau.md`. Mã: `dist/childhood.js`, `dist/school.js`, `dist/gates.js`, luật đánh riêng ở `dist/duo.js`. Sự thật của truyện và chỗ game làm khác: `ham-nhap-mon.md` cùng thư mục.

**Thử thách sau cổng: Chuyến Xe Không Điểm Đến.** Truyện kinh dị, giải đố, khoảng 25–35 phút (ước lượng), 1 hoặc 2 người. Trên bàn Cô Mận có một tờ giấy không ghi ai nhờ, treo chín đêm rồi: “Giường số 09, có đứa nhỏ kêu.” Tờ này hiện ra sau khi làm xong ba việc (hoặc khi bật *Mở hết việc*), có dòng báo trước là có cảnh hù; không nhận cũng không ảnh hưởng gì. Nhận rồi thì cổng xanh dương mở, người kia trong hai anh em tự đi cùng; ra cổng chọn vào vai Anh Hai hay Út rồi bước qua. Sau cổng là một chuyến tàu đêm: nằm ngủ một giấc thì có chiếc xe không người lái tới đón. Súng tự vào tủ ở ngưỡng cửa nên hai anh em **tay không** cho tới khi tìm ra cái tủ đó; có súng lại mới có chiêu. Ba phần: chuyến xe, Dạ Vọng Y Viện, Bến Tàn Canh; nghỉ giữa chừng thì lần sau chơi tiếp. Mã: `dist/bus.js`, `dist/ward.js`, `dist/wharf.js`, hình `dist/bus-art.js`; hình tay không vẽ bằng `python3 -B assets/art-src/chuyen-di/tay_khong.py` (Nam, Nữ) và `tay_khong_ba.py` (Lao Thủ, Song Kiếm, Hiệp Sĩ). Sự thật của truyện: `prototypes/hoi-tho-san/truyen/chuyen-xe-khong-diem-den.md`.

**Các việc nối với nhau.** Mười bảy việc là mười bảy góc của một câu chuyện: con dấu đỏ trên hũ mứt, cái chuông kêu một tiếng mỗi đêm, tờ giấy tím dưới đáy giếng đều có lý do. Làm xong hai việc dính nhau thì Cô Mận ghi một dòng vào **Sổ mối nối** (20 mối, mở ở bàn), và trên kệ có sợi chỉ đỏ nối hai món. Việc nào cũng nhớ việc bạn đã làm trước đó, mà làm theo thứ tự nào cũng được. Sự thật phía sau: `prototypes/hoi-tho-san/truyen/the-gioi.md` (lộ hết truyện).

**Việc có truyện dài.** *Kỳ Nghỉ Mát Miễn Phí* là việc đầu tiên làm theo kiểu này: qua cổng thì tỉnh dậy ở một căn phòng lạ, tự lục lọi cho hiểu chuyện gì đang xảy ra rồi mới bắt đầu. Truyện có tám phần, chơi lần đầu khoảng 2–3 tiếng (ước lượng bằng `gio-choi.cjs`, chưa đo với người thật): căn phòng, chuyến bay, hòn đảo, cái tháp, rồi một khách sạn 24 phòng tự do đi lại giữa hai lớp thời gian, hòn đảo của bảy năm sau, buổi sáng cuối cùng ở khách sạn (gọi mọi người dậy và nói thật với họ), và chuyến bay cuối. Ba mươi mốt manh mối, hai mươi hai câu hỏi nối nhau, 31 tờ giấy và tấm ảnh để đọc, ba trùm (Người Soát Vé, Chồng Vali, người lái xe kéo), ba kết. Từ phần thứ năm muốn đi đâu trước cũng được; phòng nào khoá thì chìa nằm ở chỗ khác. Truyện chạy liền một mạch, không có bảng chia chương; đi tới đâu tự lưu tới đó: thoát ra vào lại thì có một câu nhắc chuyện đã tới đâu, còn muốn đọc lại từ đầu thì có nút ở thẻ việc. Lên thuyền về giữa chừng thì lần sau lại tỉnh dậy ở phòng số 4, mà thẻ việc có nút vào thẳng lại chỗ ngã rẽ đó. Hỏng việc thì truyện vẫn kể tiếp, không có trang thua cho tới đoạn cuối. Trên đầu màn hình luôn có **việc đang làm** và một dòng **vì sao làm việc đó**; quên thì bấm **J** (điện thoại: nút cuốn sổ) mở **sổ tay**: đang làm gì, vì sao, chuyện tới đâu, các manh mối đã biết và mỗi manh mối nghĩa là gì. Đang có chuyện cần nghe thì cả thế giới đứng yên chờ. Cốt truyện đầy đủ (lộ hết bí mật): `prototypes/hoi-tho-san/truyen/chuyen-bay-07.md`, bốn phần sau ở `chuyen-bay-07-khach-san.md`; bản kể thành truyện chữ: `chuyen-bay-07-tieu-thuyet.md`; cách viết việc tiếp theo: `.claude/skills/tank-rush-story/SKILL.md`.

**Đi cùng bạn qua mạng.**

1. Ở cổng bấm **Mời bạn bè đi cùng**, hoặc trang chủ → Tạo phòng → Hội Thợ Săn. Gửi mã 6 ký tự hoặc liên kết, tối đa 8 người.
2. Chủ phòng chọn việc cho cả phòng và thêm bao nhiêu đồng đội máy; thiếu người so với cấp thì máy tự lấp.
3. Trong chuyến, mỗi câu thoại chờ mọi người bấm qua, tối đa 7 giây từ người bấm đầu tiên, nên không ai làm cả đội đứng chờ. Lựa chọn thì cả đội bỏ phiếu; bằng phiếu thì theo câu chủ phòng chọn, vì chủ phòng là người đứng ra nói chính.
4. Xong chuyến, chủ phòng bấm **Chọn việc khác cùng nhau** để cả phòng quay lại chỗ chọn việc, không phải gửi mã lại.

Mỗi máy tự giữ Đồng Cổ và hành trình của mình. Chủ phòng thoát thì chuyến dừng, như các chế độ khác.

Ô **Mở hết 17 việc (để thử)** ở bàn Cô Mận cho chơi thử mọi chuyến ngay; tắt đi thì mỗi ngày sáu việc.

**Cảnh sợ.** Hình ban đêm dựng từ đầu người 3D trước một ngọn đèn rồi cắt thành pixel (`python3 -B assets/art-src/chuyen-di/build.py anh giat`; lưới đầu người của MakeHuman, CC0). Cú hù là một chuỗi khung có nhịp, ghi ở `SCARES` trong `dist/saga.js`: im, tắt hết tiếng, lao tới, tối. Mỗi phần truyện nhiều nhất một cú; không máu; máy đặt *giảm chuyển động* thì hình chỉ đậm dần lên và tiếng nhỏ. Có ba bức đang cầm xem mà tự đổi. Cách làm và nguồn tham khảo: `.claude/skills/tank-rush-horror/SKILL.md`, `.claude/skills/tank-rush-horror-art/SKILL.md`.

**Mã.** `dist/quests.js` (danh sách việc, cấp, việc từng ngày), `dist/tale.js` (khung kể chuyện), `dist/saga.js` (truyện dài nhiều phần), `dist/explore.js`, `dist/explore-art.js` (nhà nhiều phòng để tự khám phá), `dist/flight.js`, `dist/flight-art.js`, `dist/hotel.js`, `dist/landing.js` (Chuyến Bay 07), `dist/tales.js`, `dist/tales-light.js`, `dist/hunts.js` (kịch bản từng chuyến), `dist/trek.js`, `dist/hunt.js`, `dist/squads.js` (luật), `dist/land.js`, `dist/places.js` (bản đồ), `dist/trek-art.js`, `dist/hunt-art.js`, `dist/light-art.js`, `dist/tale-ui.js` (hình, khung thoại), `dist/wire.js` (gửi chuyến đi qua mạng). Cách thêm một chuyến: `.claude/skills/tank-rush-guild/SKILL.md`. Giọng của từng nhân vật và công cụ soát lời thoại (`lines.mjs --check`): `.claude/skills/tank-rush-dialogue/SKILL.md`. Thiết kế và số đo lúc làm bản thử: `prototypes/hoi-tho-san/THIET-KE.md`.

### Quán trọ của Hội: sảnh đi lại được

Trang chủ → **Vào Hội Thợ Săn**. Một căn quán 18 × 11 ô, nhỏ mà đầy: góc nào cũng có người và có việc.

**Vào quán là chọn tướng.** Lúc mới vào bạn chưa là ai: thấy cả quán, tám tướng đang làm việc của mình, tên ghi trên đầu.

1. Bấm (điện thoại: chạm) thẳng vào một người. Máy quay lại gần, người đó dừng tay quay ra nhìn và múa thử chiêu; thẻ bên cạnh ghi máu, giáp, tốc độ, đòn đánh, chiêu Q. Mũi tên ‹ › (hoặc phím ← →) xem người bên cạnh, **Xem cả quán** (hoặc Esc) quay lại. Điện thoại dựng đứng thì kéo ngang để xem hết quán.
2. Bấm **Chọn**: người đó bước ra khỏi góc và là bạn.
3. Từ đó **không đổi tướng nữa**: trong quán, ở cổng, trong chuyến đi đều vậy. Muốn đổi thì về màn hình chính rồi vào lại. Đi xong một chuyến về quán cũng được chọn lại, kèm nút **Vẫn đi với…** để giữ người cũ bằng một lần bấm.

Đi bằng phím di chuyển, đứng gần thứ gì thì bấm **E** (điện thoại: nút lớn thành hình bàn tay, chạm là dùng). Ai không muốn đi bộ thì mở bảng tạm dừng, bấm thẳng vào chỗ cần tới.

| Chỗ | Làm gì |
| --- | --- |
| Bàn Cô Mận | Nghe việc hôm nay, nhận việc |
| Cổng dịch chuyển | Xem ai đi cùng, nhờ gọi thêm người, mời bạn bè, chọn bậc khó (chỉ việc U Minh Địa Lao), rồi bước qua |
| Tám tướng, mỗi người một góc một việc | Hiệp Sĩ gác cổng, Nam Súng Lục lau súng ở bàn trà, Nữ Tiểu Liên sưởi lửa, Vòng Đao tung hứng, Lao Thủ đẽo lao, Kỹ Sư sửa drone, Song Kiếm tập chém cọc gỗ, Rối Sư diễn rối. Lại gần thì họ dừng tay nhìn bạn; bấm để nghe họ mách cách đánh của mình, hoặc rủ đi cùng khi đang có việc. Sân cát phía dưới có bù nhìn để thử chiêu |
| Bếp Của Bác Mập | Ăn một món trước khi đi. Món nào cũng có lợi và có hại (Ớt Chỉ Thiên: đánh đau hơn 20%, máu tối đa ít hơn 20%) |
| Xưởng Rèn | Nói chuyện với Cô Thợ Rèn. Xưởng chưa bán gì, để dành cho tính năng sau |
| Chuồng Thú | Năm con thú đi theo sau, chỉ để vui |
| Quầy Cụ Rùa | Tám món trang trí quán |
| Bảng Truy Nã và sáu bệ thờ | Sáu trùm, mỗi con năm huy chương |
| Việc Đang Treo | Ba mục tiêu, không hết hạn; chuyến nào cũng được tính |

Bếp, xưởng và chuồng ban đầu bỏ không: ba người chủ còn kẹt dưới hầm. Gặp họ trong Phòng Giam, cứu ra thì góc quán đó mở.

**Giữ lại sau mỗi lượt.** Lượt nào cũng được **Đồng Cổ**, thua hay bỏ giữa chừng cũng được tính phần đã đi. Đồng Cổ mở thêm lựa chọn, không mua được máu hay sát thương. Không điểm danh, không đếm ngược, không quay thưởng, không tiền thật. Tám **bậc khó** của U Minh Địa Lao mở dần, mỗi bậc thêm một luật (Quái Khỏe, Đầu Đàn, Trùm Thuộc Bài, Đói, Cờ Rách, Vững Như Đá, Đuốc Tàn, Vua Trở Về). Mọi thứ lưu trong trình duyệt (`rush-hanhtrinh`).

**Mã.** `dist/journey.js` (luật), `dist/camp.js` (quán), `dist/camp-art.js`, `dist/camp-ui.js` (hình, quầy). Đồ đạc và nền sàn dựng bằng `python3 -B assets/art-src/chuyen-di/build.py quan`. Cách thêm món, việc, quầy: `.claude/skills/tank-rush-camp/SKILL.md`.

### U Minh Địa Lao: Hầm Ngục ba tầng

Một trong 17 việc của Hội (cấp S, **bốn người**, máy lấp chỗ trống), đánh theo từng phòng. Ba tầng, mỗi tầng một trùm, cả lượt khoảng 15–18 phút. Không ai đấu với ai: đạn của đồng đội không làm bạn đau.

**Một tầng** là một chuỗi phòng rộng (phòng đánh 16–20 × 10–12 ô, phòng trùm 21 × 13 ô), bản đồ mới mỗi lượt:

| Phòng | Trong phòng có gì |
| --- | --- |
| Phòng đánh (3 phòng trở lên) | Cả đội vào thì song sắt sập xuống, quái ra theo 2–3 đợt (chỗ quái sắp hiện có vòng báo). Sạch phòng thì cửa mở, cả đội hồi 12% máu và thường có một rương xu. |
| Phòng tinh anh | Một con quái đầu đàn: **Cai Ngục**, **Nấm Mẹ** hoặc **Đội Trưởng**. Hạ xong được một rương xu. |
| Phòng Thử Thách (không bắt buộc) | Ba đợt, đông hơn. Thưởng một rương xu lớn. |
| Kho Báu | Một rương xu lớn kèm tim, không có quái. |
| Quầy **Cụ Rùa** | Bán 4 món: Nồi Canh (hồi máu cả đội), Đá Mài (cả đội đánh đau hơn 10% tới hết lượt) và 2 món bốc trong số Bộ Giáp Cũ, Cơm Nắm, Cờ Hồi Sinh, Hộp Hên Xui. Đứng sát món đồ 0,8 giây để mua. Mua xong món đó lên giá gấp rưỡi; bước ra rồi lại gần để mua tiếp. |
| Phòng lạ (mỗi tầng một phòng) | **Suối Trong Đá** (uống tại chỗ hay múc mang theo), **Bàn Tay Đá** (đổi 20% máu tối đa lấy 45 xu cho cả đội), **Đá Thề** (chọn một lời thề cho cả tầng), **Phòng Giam** (phá cũi cứu người), **Kho Bỏ Hoang** (hai rương, một rương biết thở). |
| Phòng trùm | Hạ trùm thì cầu thang hiện ra, cả đội đứng vào để xuống tầng. |

**Đồ trong phòng** có ích khi đánh: thùng gỗ che đạn và vỡ được (đôi khi rơi xu, tim), thùng nổ làm quái đau nặng, chông nhô lên theo nhịp làm đau cả người lẫn quái, tường và cột để nấp. Có 10 kiểu bày, mỗi phòng có tên và đồ đạc riêng (Kho Vũ Khí, Thư Viện Cũ, Ổ Nhện, Mỏ Pha Lê, Điện Thờ...).

| Tầng | Quái | Trùm (mỗi lượt gặp một trong hai) |
| --- | --- | --- |
| 1 · Hầm Đá | Nhớt (chết tách đôi), Xương Cung, Bọ Húc (húc vào tường thì choáng), Dơi | **Vua Nhớt** hoặc **Lão Thợ Rèn** |
| 2 · Hang Nấm | Nấm Bào Tử, Nhện (giăng tơ), Bọ Nổ, Bọ Giáp (mặt trước cứng, đánh sau lưng) | **Cua Pha Lê** hoặc **Bà Chúa Tơ** |
| 3 · Lăng Mộ Cổ | Xác Ướp, Lính Giáo, Bọ Hung, Tượng Đá | **Tướng Quân Mộ** hoặc **Nghê Đá** |

Dơi, Bọ Nổ và Bọ Hung còn chui ra từ **Ổ Quái**: phá ổ trước. Một số phòng có **Đầu Đàn** cho cả bầy thêm sức. Mọi đòn mạnh đều có vệt đỏ báo trước.

**Đánh trùm.** Trùm có **thanh Thế** dưới thanh máu. Đánh đều thì Thế giảm chậm; **né sát** một đòn hoặc **trúng điểm yếu** thì giảm nhanh. Hết Thế, trùm ngã, ăn thêm sát thương, và chiêu Q của cả đội sẵn sàng ngay. Trùm có ba giai đoạn (2/3 và 1/3 máu), mỗi giai đoạn đổi đòn hoặc đổi căn phòng.

| Trùm | Điểm yếu |
| --- | --- |
| Vua Nhớt | Lúc há miệng hút: bắn vào họng, hoặc dụ nó nuốt thùng nổ |
| Lão Thợ Rèn | Lúc đỏ rực: dụ lão đạp xuống vũng nước |
| Cua Pha Lê | Né cho nó đâm vào tường; vỡ Thế một lần là vỡ luôn mai |
| Bà Chúa Tơ | Lúc treo trên trần: phá hết chốt tơ dưới đất |
| Tướng Quân Mộ | Lúc thủ thế thì ngừng đánh; né sát mũi giáo |
| Nghê Đá | Lúc hóa đá: đánh thật nhiều nhát, nhát nào cũng như nhau |

**Mạnh lên trong lượt.** Không có thẻ để chọn. Đội mạnh thêm nhờ đồ mua ở quầy Cụ Rùa (Đá Mài, Bộ Giáp Cũ, Cơm Nắm), quà ở phòng lạ (Suối Trong Đá, Đá Thề) và quà của người được cứu, tất cả giữ tới hết lượt. (Bản trước có Tài Lẻ chọn 1 trong 3; đã bỏ ngày 24/12/2026.)

**Gục và cứu.** Hết máu thì gục chứ chưa chết: đồng đội đứng cạnh 2,4 giây là bạn dậy. Sạch phòng thì ai gục cũng tự dậy. Cả đội cùng gục thì **Cờ Hồi Sinh** dựng cả đội lên (có sẵn một lá, mua thêm ở quầy); hết cờ là thua, bấm một nút để vào lượt mới. Xu là của chung cả đội.

**Cách vào.** Nhận việc **U Minh Địa Lao** ở bàn Cô Mận, chọn bậc khó ở cổng, đi với máy hoặc mời bạn. Có thêm cuốn nhật ký nhặt từng trang; dọn xong tầng 1 và tầng 2 thì cả đội được chọn: lên với phần thưởng đang có, hay xuống tiếp. Camera phóng gần và nghiêng về phía quái, mũi tên ở mép màn hình chỉ bạn đang gục, quái cuối cùng và cửa kế tiếp. Bản đồ phòng ở góc phải.

**Mã.** Luật ở `dist/dungeon.js` (bảng số ở đầu tệp: `SCALE` là độ khó theo tầng và số người, `RULES`, `GOODS`, `MOBS`), trùm ở `dist/bosses.js`, món ăn và bậc khó ở `dist/prep.js`, hình ở `dist/dungeon-art.js`, `dist/boss-art.js`, `dist/room-art.js`, hình quái vẽ bằng `assets/art-src/quai/build.py`. Cách thêm quái, phòng, món hàng: `.claude/skills/tank-rush-dungeon/SKILL.md`; trùm: `.claude/skills/tank-rush-boss/SKILL.md`.

**Độ khó đo bằng bot** (`node tests/dungeon-run.cjs 16 --size 3 --tier 8`, 24/12/2026, 16 lượt mỗi dòng, sau khi bỏ Tài Lẻ và hạ sức quái tầng 2, 3 cho vừa; người mới sẽ thấy khó hơn vì bot né giỏi):

| Đội | Bậc | Qua cả 3 tầng | Phút mỗi tầng | Gục mỗi lượt | Được cứu |
| --- | --- | --- | --- | --- | --- |
| 1 người | 0 | 69% | 6,4 | 0,9 | – |
| 1 người | 4 | 44% | 7,4 | 1,6 | – |
| 1 người | 8 | 6% | 7,3 | 1,1 | – |
| 2 người | 0 | 100% | 5,8 | 1,6 | 1,0 |
| 3 người | 0 | 100% | 5,4 | 0,6 | 0,4 |
| 3 người | 4 | 100% | 6,3 | 3,4 | 2,4 |
| 3 người | 8 | 75% | 6,6 | 5,1 | 3,1 |
| 4 người | 0 | 100% | 5,7 | 0,7 | 0,6 |

Trong Hội, việc này luôn đủ bốn người (máy lấp chỗ trống), nên hai dòng đáng xem nhất là 3 và 4 người.

### Nhạc nền

Sáu bài viết bằng code, không dùng tệp ngoài (`dist/music.js`): quán trọ, ba tầng hầm, trùm, các chế độ khác. Vào đánh thì thêm trống và bè trầm, trùm ở giai đoạn ba thì nhanh hơn, sạch phòng thì lắng lại. Tắt riêng nhạc bằng nút nốt nhạc ở trang chủ hoặc trong bảng tạm dừng.

### Bản đồ

Mỗi chế độ có bản đồ riêng, làm theo lối quen thuộc của thể loại đó (không chép bản đồ của game nào). Tên bản đồ hiện dưới số đếm ngược, kèm mẹo nếu bản đồ có bụi cỏ hay nước. Bản đồ lớn (phím **M**) ghi tên các địa danh; ở Chạy Bo và Thám Hiểm, bước vào một khu có tên thì đầu màn hình hiện tên khu.

**Địa hình.** Ngoài tường, mỗi ô có một loại nền. Phần lớn chỉ để nhìn (cỏ, đất ruộng, đường, cát, sàn gỗ, nền gạch, thảm, cầu gỗ). Hai loại có tác dụng:

- **Bụi cỏ**: đứng trong bụi thì địch ở xa hơn 120 px không thấy bạn (trên màn hình của họ, trên bản đồ nhỏ, và bot cũng không thấy). Bắn, dùng chiêu, trúng đòn hay chém trúng ai thì lộ 1,2 giây. Đồng đội luôn thấy nhau. Bụi của chính bạn hiện mờ để bạn vẫn thấy mình, kèm chữ "ĐANG NẤP". Bot biết chui vào bụi khi cần trốn.
- **Nước nông**: đi chậm còn 62%. Đạn vẫn bay qua. Không ai xuất phát trong nước.

Bước vào bụi cỏ nghe tiếng sột soạt, xuống nước nghe tiếng lội (chỉ nhân vật của bạn). Bản đồ lớn có chú giải màu bụi cỏ và nước.

**Cổng dịch chuyển.** Một số sân có cổng máy (bệ kim loại, vòng sáng quay), luôn đi theo cặp cùng màu:

- Bước vào một cổng thì ra ở cổng cùng màu, nghe tiếng "vút" và thấy tia sáng ở cả hai đầu.
- Phải bước ra xa cổng vừa ra (khoảng nửa ô) mới vào lại được, và chờ 0,5 giây giữa hai lần.
- Đạn cũng đi qua cổng, giữ nguyên tốc độ và hướng, nên có thể bắn xuyên sân.
- Đang nhảy, lao từ trời xuống hay đang lướt thì bay qua cổng.
- Bot biết đi đường tắt qua cổng.
- Bản đồ nhỏ có chấm màu ở mỗi cổng; bản đồ lớn nối hai cổng một cặp bằng đường đứt.

Mỗi sân có thể có chủ đề hình vẽ riêng: **trạm không gian** (sàn thép, tường thép viền đèn), **phế tích** (nền đá cổ, tường đá phủ rêu), **sa mạc**.

| Chế độ | Bản đồ |
| --- | --- |
| Bắn Nhau Nhanh | 8 sân đối xứng qua tâm (**Pháo Đài**, **Ngã Tư**, **Hai Bờ Sông**, **Ba Hành Lang**, **Lô Cốt**, **Trạm Dịch Chuyển**, **Phế Tích Hai Cổng**, **Mê Cung Gương**) và mê cung ngẫu nhiên như trước. **Trạm Dịch Chuyển**: lõi tường giữa sân có bụi, hai cặp cổng nối chéo qua lõi. **Phế Tích Hai Cổng** (chủ đề phế tích): cổng ở mép trái nối mép phải, đi ra mép này vào mép kia. Mỗi vòng đổi sân, không lặp sân vừa chơi. Mật độ tường gần bằng mê cung cũ để đạn nảy vẫn là chính. Mê Cung Gương đào ngẫu nhiên một phần tư rồi lật ra ba phần còn lại. |
| Đấu Đội 4v4 | Mỗi trận một trong bốn sân (không trùng sân trận trước), đều đối xứng cả trái phải lẫn trên dưới nên hai đội như nhau. **Thung Lũng Ba Đường**: ba đường từ căn cứ này sang căn cứ kia (Đường Trên, Giữa, Dưới), giữa các đường là rừng có bụi cỏ (Rừng Xanh, Rừng Đỏ), dòng sông chạy dọc giữa bản đồ với ba cây cầu. **Pháo Đài Giữa**: một pháo đài tường đá ở giữa có bốn cổng, giữa pháo đài là một bụi cỏ chỉ vào được từ trên hoặc dưới; hai bên là đồng cỏ có bụi rậm và tường thấp. **Đầm Lầy Sương**: hồ nước lớn ở giữa (đi chậm, đạn bay qua) có cầu gỗ hình chữ thập, đảo nhỏ có bụi cỏ để phục kích và hàng rào gỗ dọc cầu; muốn tránh nước thì đi vòng Đường Trên hoặc Dưới. **Trạm Không Gian** (chủ đề trạm không gian): lò phản ứng có tường chắn ngang đường giữa, một cặp cổng đi xuyên lò; mỗi bên có một cặp cổng nối Hành Lang Trên với Hành Lang Dưới để đổi đường nhanh. |
| Hỗn Chiến 7 Tướng | Đấu trường đối xứng bốn phía, mỗi vòng ngẫu nhiên một trong năm kiểu: **Đấu Trường Cát** (sân gạch giữa và phế tích), **Ốc Đảo** (hồ giữa và ao nhỏ), **Rừng Gai** (nhiều bụi), **Phế Tích Cổng Đá** (chủ đề phế tích, cổng ở bốn góc nối sang góc đối diện) và **Trạm Năng Lượng** (chủ đề trạm không gian, lò phản ứng giữa sân có bốn cửa và bụi ở giữa, cổng nối mép trên với mép dưới, mép trái với mép phải). Một phần tư được dựng ngẫu nhiên rồi lật ra bốn phía, nên không chỗ xuất phát nào lợi hơn. |
| U Minh Địa Lao (Hầm Ngục) | Phòng lớn trên bảng 4 × 3, nối bằng hành lang ngắn có song sắt: một đường chính tới trùm, quầy hàng, kho báu và phòng thử thách rẽ nhánh. Ba chủ đề: tầng 1 **Hầm Đá**, tầng 2 **Hang Nấm**, tầng 3 **Lăng Mộ Cổ**. Xem mục **Thám Hiểm Hầm Ngục** ở trên. |
| Chạy Bo Sinh Tồn | **Đảo lớn 129 × 89** (gấp 4 lần đảo cũ): bờ biển lượn có vịnh, **Sân Bay** có tường rào, đường băng, nhà chứa máy bay và tháp canh (cũng là sảnh chờ), 2 **thị trấn** có phố lớn, quảng trường và giếng, khoảng 15 làng, nông trại, rừng, phế tích, **Hồ Lớn** có đảo và cầu tàu, Thành Cổ, sông lớn có cầu, tới 6 cặp cổng dịch chuyển; khoảng 40 địa danh có tên. Nền đảo vẽ theo từng mảnh 512 px khi camera tới gần, nên đảo lớn vẫn chạy 60 khung hình/giây. Khi bản đồ nhỏ hơn (65 × 45, dùng trong thử nghiệm): **Đảo Gió Lộng**: biển nông và bãi cát quanh đảo, một con sông lớn chảy từ bắc xuống nam (có cầu), **Thành Cổ** có tường bao, sân gạch và nhà giữa, 4–5 làng có tên (nhà gỗ có cửa, quảng trường, đường đất), nông trại có ruộng và hàng rào, rừng nhiều bụi, phế tích, **Hồ Sen** viền lau sậy, **Bến Tàu** gỗ từ làng gần biển nhất, và tường thấp rải khắp đồng cỏ. Ba cặp cổng dịch chuyển nối những nơi xa nhau (đặt trên đường hoặc quảng trường) để chạy bo nhanh. Mỗi trận một hòn đảo mới. |

Tường mang chất liệu của nơi nó đứng: gạch ở nhà, đá xám ở thành, hàng rào gỗ ở ruộng, bờ cây ở đồng cỏ và rừng, đá cát ở đấu trường, thép viền đèn ở Bắn Nhanh, đá hầm hoặc đá hang ở Thám Hiểm. Bản đồ nhỏ tô màu theo địa hình.

Bản đồ được dựng ở `dist/engine.js` (mục *Map layouts*: `teamMap` với các sân trong `TEAM_LAYOUTS`, `quickMap`, `mirrorMaze`, `arenaMap`, `royaleMap`, mỗi hàm trả về tường, đường đi cho bot, chuỗi địa hình, địa danh, cổng và chủ đề). `gate(g, ax, ay, bx, by)` thêm một cặp cổng; luật cổng nằm ở `PORTAL`. `Engine.maps` mở các hàm này cho kiểm thử. Chủ đề hình vẽ nằm ở `MAP_THEMES` đầu `dist/render.js`; nền, tường, nước và bụi được vẽ từng điểm ảnh ở `dist/scenery.js` (cách làm: `.claude/skills/tank-rush-graphics/SKILL.md`), màu cổng ở `GATE_COLORS`. Phòng trực tuyến gửi địa hình, địa danh và cổng một lần mỗi vòng cùng với tường. Cách làm sân mới: `.claude/skills/tank-rush-map-design/SKILL.md`.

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

**Lăn Né (phím Q).** Cả Nam và Nữ dùng chung chiêu này theo tài liệu thiết kế: lăn nhanh khoảng 2 ô (128 px) trong 0,4 giây theo hướng đang chạy (đứng yên thì lăn theo hướng ngắm). Trong lúc lăn, đạn và tên lửa bay xuyên qua người; lăn xong súng đầy đạn: băng được nạp đầy ngay và việc thay băng đang dở (nếu có) kết thúc luôn. **Đụng tường thì dội ngược ra**: hướng lăn bật lại như quả bóng (đối xứng qua mặt tường) và lăn tiếp phần còn lại, ít nhất 0,14 giây (khoảng 45 px). Đụng bức tường thứ hai trong cùng một lần lăn thì dừng hẳn, áp sát tường. Điểm yếu: không tự đổi hướng được giữa chừng, và phải chờ 0,2 giây sau khi lăn xong mới bắn được. Lăn song song sát tường thì không tính là đụng. Hồi chiêu 6 giây, sang vòng mới thì hồi ngay. Vòng bo vẫn gây sát thương khi đang lăn. Thông số nằm ở `ROLL` và `SKILLS` trong `dist/engine.js`.

### Chơi thử: không cần đăng nhập, mở đủ 8 nhân vật (tạm thời)

Công tắc `OPEN_TEST` ở đầu `dist/app.js` đang **bật**:

- Tạo phòng, ghép trận và vào phòng bằng liên kết đều không hỏi đăng nhập. Khách có tên "Tân binh" kèm một số ngẫu nhiên.
- Cả 8 nhân vật chọn được ở mọi chế độ, kể cả các tướng ghi "xem trước" bên dưới. Hàng chọn nhân vật nằm ở màn chọn chế độ, Ghép trận, Vào phòng và trong phòng (đổi được tới khi trận bắt đầu). Shop cũng có đủ.
- Tài khoản đã tạo trước đó vẫn còn và vẫn dùng được.

Đặt `OPEN_TEST=false` rồi dựng lại là trở về như cũ: phòng trực tuyến cần đăng nhập, tướng "xem trước" chỉ có trong Test Nhân Vật.

### Chơi lại từ đầu

Nút **Chơi lại từ đầu** ở góc trái trên của màn hình chính xoá hết những gì đã chơi trên máy này: tên, tướng đã chọn, truyện mở đầu, việc đã làm, truyện đang kể dở, Đồng Cổ, người và thú trong Hội, và cả những gì máy đã học. Game hỏi lại một lần và ghi rõ đang có gì. Âm thanh, nhạc, cỡ nút và tài khoản (nếu đang đăng nhập) vẫn giữ. Không cần tải lại trang (`startOver` trong `dist/app.js`).

Chỉ muốn nghe lại một truyện thì mở truyện đó, bấm **Kể lại từ đầu**.

### Test Nhân Vật

Nút **TEST NHÂN VẬT** ở màn hình chính mở sân tập: chọn nhân vật (nhân vật mới đứng đầu, có nhãn MỚI) là vào chơi ngay, không đếm ngược, không tính vòng. Sân rộng thoáng, có 4 đoạn tường ngắn để thử lao cắm tường và đạn nảy. Có 2 Bia Tập (một đứng yên, một đi qua lại): bia không bắn, ngã thì 2,2 giây sau hồi sinh tại chỗ cũ. Thời gian hồi chiêu Q mặc định **đúng như trong trận thật**; thanh dưới có sẵn nút đổi tướng ngay trong sân, nút bật/tắt **∞ Hồi chiêu** (0 giây) và bộ chọn **Tốc độ** (`1x`, `0.5x`, `0.25x`, `0.1x`) để tua chậm đồng bộ cả vật lý lẫn hiệu ứng. Mã ở chế độ `test` trong `dist/engine.js` (`testArena`, `switchHero`, `setNoSkillCd`) và `GAME_MODES.test` trong `dist/app.js`.

### Kỹ Sư Drone (xem trước)

Nhân vật nữ mới, mã `engineer` (bộ hình `ky-su-drone-*` trong `assets/sprites/`). Hiện chỉ chơi được trong **Test Nhân Vật** (nhãn XEM TRƯỚC), chưa có ở màn chọn nhân vật, cửa hàng hay phòng trực tuyến. Tóc đuôi ngựa màu đồng, kính bảo hộ trên trán, áo khoác cam, quần xanh mòng két, găng tay phát sáng xanh, có một drone nhỏ bay cạnh vai (luôn bay về phía ngược hướng ngắm). Máu 90, giáp 50.

**Cầu Năng Lượng (đánh thường).** Bắn một quả cầu xanh bay chậm hơn đạn thường một chút. Cầu **nổ** khi chạm tường (không nảy), khi chạm người, hoặc sau 1,1 giây bay. Vụ nổ có bán kính 40 px, gây 25 sát thương (Bắn Nhanh: 1 tim) cho mọi đối thủ trong vòng, không trúng chính mình và đồng đội. Có 4 quả, mỗi quả cách nhau 0,45 giây, hết thì nạp 3 giây (luật nạp đầy mới bắn như các nhân vật khác). Khi ngắm, hàng chấm chỉ đường bay (dừng ở tường) và một vòng nét đứt chỉ chỗ sẽ nổ. Thông số ở dòng `engineer` của `WEAPONS` và `CHARACTERS` trong `dist/engine.js`.

**Lái Drone Chiến Đấu (phím Q, bấm hai lần).** Bấm (thả) Q: drone lớn bay ra theo hướng ngắm, Kỹ Sư **đứng yên cầm tay điều khiển** (không chạy, không bắn cầu) và từ giờ WASD hoặc cần trái **lái drone** (157 px/giây, nhanh hơn người chạy), chuột xoay hướng drone, nhấp chuột là drone bắn **hai viên đạn plasma** song song (mỗi viên 10 sát thương, Bắn Nhanh: 1 tim, bay khoảng 150 px rồi tắt, 0,55 giây một lượt). Drone không bay xuyên tường. Drone có **3 máu (3 đòn đánh)**: 2 đòn đầu làm tóe tia lửa giảm thanh máu trên đầu drone, **trúng đòn thứ 3 là drone tự phát nổ ngay**; ngoài ra sau 10 giây drone cũng tự nổ, hoặc bấm Q lần nữa (sau 0,25 giây) để **kích nổ ngay** tại chỗ: bán kính 60 px, 38 sát thương (Bắn Nhanh: 1 tim), hất đối thủ ra xa 40 px (dừng ở tường). Trong lúc lái, Kỹ Sư đứng yên nên dễ bị bắn; Kỹ Sư ngã thì drone rơi theo. Hồi chiêu 11 giây (sân tập 2,4 giây). Bot Kỹ Sư thả drone khi đối thủ ở tầm vừa. Thông số ở `DRONE` trong `dist/engine.js`, hình ở `ky-su-drone-bigdrone.png`.

Cân bằng: xem mục **Giải đấu bot** bên dưới (bảng thắng thua mọi cặp tướng, 1000 ván). Bot Kỹ Sư chỉ thả drone khi đối thủ cách hơn 180 px (lúc lái, cô đứng yên dễ bị bắn) và kích nổ sớm ngay khi chính cô bị trúng đòn. Bộ hình được vẽ bằng mã, chạy `python3 assets/art-src/ky-su-drone/build.py` để tạo lại các tệp PNG, rồi `node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs` để nhúng vào `dist/sprites.js`.

### Song Kiếm (xem trước)

Nữ sát thủ cầm hai kiếm ngắn, mã `blade` (bộ hình `song-kiem-*` trong `assets/sprites/`). Hiện chỉ chơi được trong **Test Nhân Vật** (nhãn XEM TRƯỚC). Tóc đen bù xù buộc đuôi ngựa cao, khăn xanh thép bịt miệng có hai dải buộc sau gáy bay theo người, áo quấn và váy xẻ màu xanh tím than, cẳng tay quấn băng. Máu 90, giáp 50. Không có súng, không có băng đạn, không phải nạp.

**Liên Trảm (đánh thường).** Giữ chuột là chém liên tục, kiếm tay này rồi kiếm tay kia, mỗi nhát nhích lên phía trước 10 px. Nhát thường chém trước mặt (khoảng 42 px tính từ thân, cung rộng khoảng 120°), 13 sát thương (Bắn Nhanh: 1 tim), cách nhau 0,5 giây. **Nhát thứ 3 liên tiếp là một vòng xoay**: chém quanh mình (50 px), 22 sát thương, hất lùi xa hơn và **chém rơi mọi viên đạn địch** trong tầm. Sau vòng xoay phải chờ 0,7 giây. Ngưng chém quá 1,2 giây thì combo đếm lại từ đầu. Không chém xuyên tường. Vết chém màu xanh được vẽ đúng tầm đánh, để đối thủ đọc được.

**Đâm Lén (nội tại).** Nhát chém (cả vòng xoay) trúng **sau lưng** đối thủ, tức là ngoài khoảng 115° mỗi bên hướng đối thủ đang ngắm, gây **gấp 1,5 lần** sát thương (nhát thường 25, vòng xoay 42). Đối thủ hiện vệt chéo đỏ và chữ "Đâm Lén!". Ở Bắn Nhanh, nơi sát thương không tính, đòn đâm lén vẫn trừ 1 tim nhưng làm đối thủ **chạy chậm còn 60% trong 0,6 giây**. Thông số ở `BACKSTAB`.

**Ảnh Bộ (phím Q, bấm ba lần).** Bấm lần đầu: lướt rất nhanh khoảng 95 px trong 0,14 giây theo hướng ngắm khi giữ Q (hoặc hướng đang chạy). Ở chỗ xuất phát còn lại **một cái bóng mờ** cho mọi người thấy, tồn tại 2,6 giây. Bấm lần hai: lướt thêm một đoạn ngắn nữa theo hướng mới (bóng vẫn ở chỗ cũ). Bấm lần ba khi bóng còn: **biến về đúng chỗ cái bóng**. Trong lúc lướt, đạn bay xuyên qua, Song Kiếm đi xuyên qua người khác và chém mỗi đối thủ lướt qua một lần (17 sát thương, Bắn Nhanh: 1 tim). Đụng tường là dừng. Sau mỗi lần lướt phải chờ 0,08 giây mới chém được. Đối thủ thấy cái bóng có thể canh bắn vào đó. Hồi chiêu 9 giây, tính từ lần lướt đầu (sân tập 2,4 giây).

Thông số ở `MELEE` và `DASH` trong `dist/engine.js`. Bot Song Kiếm tiến vào đối thủ theo đường zíc zắc khi súng đối thủ còn đạn (chạy thẳng khi đối thủ đang nạp), chém khi tới tầm (có độ trễ và ngắm lệch như bot súng), lướt vào khi đối thủ ở tầm vừa, vòng ra sau lưng khi đối thủ đang nhìn chỗ khác. Bot biết **lui về bóng**: sau khi lướt mà quanh đó không còn ai để chém, hoặc vừa bị đánh đau, hoặc bóng sắp tan, bot lướt nhịp 2 về phía bóng rồi biến về bóng.

Cân bằng: xem mục **Giải đấu bot** bên dưới (bảng thắng thua mọi cặp tướng, 1000 ván). Bot luôn quay mặt về phía Song Kiếm nên Đâm Lén gần như không xảy ra; nó dành cho người chơi.

Bộ hình được vẽ bằng mã: `python3 assets/art-src/song-kiem/build.py` tạo lại các tệp PNG và mục `song-kiem` trong `manifest.json`; `--concept <tệp.png>` vẽ bảng xem trước. Mỗi khung được vẽ ở độ phân giải gấp 4 rồi thu nhỏ (giữ nền trong suốt hẳn), thêm viền tối theo màu của từng mảng và chút lốm đốm, để có nét mềm và màu trầm giống các nhân vật khác.

### Rối Sư (xem trước)

Người điều khiển rối, nam, mã `puppeteer` (bộ hình `roi-su-*` trong `assets/sprites/`). Hiện chỉ chơi được trong **Test Nhân Vật** (nhãn XEM TRƯỚC). Tóc đỏ hồng bù xù che trán, mắt hổ phách lim dim, áo khoác dài màu nâu đất viền đồng cổ dựng cao, nhẫn đồng ở ngón tay. Con rối là rối gỗ cao hơn chủ một chút, mặt nạ sơn trắng có vạch đỏ, trùm khăn xám rách, tay dài nhiều khớp với ba ngón gỗ nhọn, lơ lửng trên dây. Máu 90, giáp 50. Không có phép thuật: phép thuật chỉ dành cho skin sau này (skin quỷ tím thay con rối bằng con quỷ, cùng chỗ đứng và cùng chỉ số).

**Chém Dao và Ném Dao (đánh thường).** Nhấp nhanh (dưới 0,16 giây) là **chém dao** ngắn trước mặt (khoảng 26 px tính từ thân), 17 sát thương (Bắn Nhanh: 1 tim), hất lùi 8 px, 0,28 giây một nhát, không chém xuyên tường. Giữ để **tụ lực** (0,48 giây là đầy, đi chậm còn 85%) rồi thả: ném **1 con dao** bay nhanh (gấp 1,18 lần đạn súng, gồng đầy nhanh thêm), 22 sát thương khi ném nhẹ tới 42 khi gồng đầy (Bắn Nhanh: 1 tim). Chỉ có 1 con dao: ném xong tự nạp lại trong 1,45 giây (có hình nạp).

**Lên Dây · Hợp Kích Khoan (phím Q).** Bấm (thả) Q: con rối gỗ trồi lên sau lưng (0,35 giây, chủ đứng yên), rồi **ở lại 20 giây**, lơ lửng sau lưng chủ khoảng 34 px. Trong lúc có rối, đánh thường đổi thành đòn của rối:

- Nhấp: rối **nhích sát bên chủ và vươn tay chém thật xa** trước mặt (tầm khoảng 92 px tính từ thân rối, cung rộng khoảng 105°), 16 sát thương (Bắn Nhanh: 1 tim), hất lùi 11 px, 0,3 giây một nhát.
- Giữ rồi thả: rối nhả **1 kim độc lớn** (0,5 giây là gồng đầy), 24 tới 36 sát thương. Kim trúng thì đối thủ **trúng độc 3 giây**: mất 6 máu mỗi 0,6 giây và chạy chậm còn 80%. Kim gồng đầy xuyên qua 1 người.
- Bấm Q lần 1 và lần 2: chủ và rối **cùng lướt tới chém** (khoảng 0,19 giây mỗi lần), chém mỗi đối thủ lướt qua một lần, 22 sát thương, hất lùi 12 px.
- Bấm Q lần 3: cả hai **nhảy lên trời rồi khoan xuống** một điểm cách khoảng 135 px theo hướng ngắm (qua được tường, điểm rơi trong tường thì lùi lại): ai trong vòng 68 px bị 34 sát thương, trúng độc và bị hất ra 24 px. Rối **không mất** sau cú khoan: chuỗi Q hồi 6 giây (1,5 giây ở Test Nhân Vật) rồi bắt đầu lại từ Q lần 1. Dạng rối chỉ hết khi hết 20 giây hoặc rối bị bắn vỡ.

Đối thủ **bắn được con rối** (55 máu); bắn gãy thì con rối biến mất và chủ **bị choáng 0,5 giây**. Hồi chiêu 35 giây tính từ lúc gọi rối (sân tập 3,5 giây).

Thông số ở `WEAPONS.puppeteer` và `PUPPET` trong `dist/engine.js`. Bot Rối Sư biết sức mạnh của mình nằm ở con rối: khi chưa có rối mà Q còn hồi, bot **trốn khỏi tầm nhìn** đối thủ (nấp sau tường) và chỉ chém khi bị áp sát; Q hồi xong mới ló mặt ra tìm đánh. Có rối thì bot áp sát, dùng đòn của rối, bấm Q 1–2 để cùng rối lướt chém vào, và chỉ bấm Q 3 khi đối thủ đứng gần chỗ khoan xuống.

Cân bằng: xem mục **Giải đấu bot** bên dưới (bảng thắng thua mọi cặp tướng, 1000 ván).

Bộ hình được vẽ bằng mã: `python3 assets/art-src/roi-su/build.py` tạo lại các tệp PNG (người: chạy, đứng, ném, giật dây; con rối: lơ lửng, vồ; con dao) và mục `roi-su` trong `manifest.json`; `--concept <tệp.png>` vẽ bảng xem trước. Cách vẽ giống Song Kiếm: vẽ ở độ phân giải gấp 4 rồi thu nhỏ.

### Hiệp Sĩ Khiên (xem trước)

Hiệp sĩ trẻ tóc vàng kiểu chibi, mã `knight` (bộ hình `hiep-si-*` trong `assets/sprites/`, do Antigravity vẽ lại). Hiện chỉ chơi được trong **Test Nhân Vật** (nhãn XEM TRƯỚC). Cầm kiếm dài và khiên lớn. Máu 100, giáp 50. Không có súng, không có băng đạn.

**Kiếm Khí 3 Nhịp · Excalibur (đánh thường).** Giữ chuột là chém liên tục; lúc chém Hiệp Sĩ **đứng yên hẳn**. Nhát 1 và nhát 2 (vung 0,08 giây, cách nhau 0,42 giây): chém gần trước mặt (khoảng 42 px tính từ thân, cung rộng khoảng 120°), 13 sát thương (Bắn Nhanh: 1 tim), hất lùi 10 px, **chém rơi đạn địch** trong tầm, đồng thời phóng một **kiếm khí lưỡi liềm** bay thẳng 440 px/giây trong 0,48 giây (khoảng 210 px), 13 sát thương, xuyên qua 2 người, không trúng một người hai lần. Nhát 3 (vung 0,16 giây, có tia báo trước): chém từ trên xuống, phóng **Excalibur**, một luồng kiếm khí vàng thẳng dài 255 px (dừng ở tường), rộng khoảng 36 px, 34 sát thương, hất lùi 20 px và xoá mọi đạn địch trên đường. Sau nhát 3 phải **nghỉ 1,15 giây**. Ngưng chém quá 1,45 giây thì combo đếm lại từ đầu.

**Khiên Hấp Thụ (phím Q, bấm hai lần).** Bấm (thả) Q: giơ khiên phóng to trước mặt tối đa 4 giây, **khoá đúng một hướng** (hướng ngắm khi giữ Q) và **đứng yên hẳn**. Đạn địch bay vào mặt khiên (dải 6–38 px trước mặt, rộng 38 px mỗi bên) bị **hút mất**; mỗi viên tích 1 nấc, tối đa 6 nấc, và mỗi nấc làm khiên lớn thêm (3 px ra trước, 5 px mỗi bên). Đòn cận chiến từ phía trước (khoảng 60° mỗi bên) bị chặn và kẻ đánh bị đẩy lùi 22 px; **đánh vòng ra sau hoặc bên hông** vẫn trúng. Bấm Q **lần nữa** (sau 0,25 giây) hoặc hết 4 giây: **nổ khiên** tạo sóng xung kích hình nón (136 px tính từ thân, thêm 18 px mỗi nấc; khoảng 47° mỗi bên, thêm khoảng 3,4° mỗi nấc), 18 + 7 sát thương mỗi nấc, đẩy lùi 28 + 9 px mỗi nấc, xoá đạn địch trong vùng. Ở Bắn Nhanh, cú đập chỉ lấy 1 tim khi có từ 2 nấc trở lên; ít hơn thì chỉ đẩy lùi. Sau cú đập khựng 0,2 giây. Hồi chiêu 10 giây, tính từ lúc đập (sân tập 2,4 giây). Mọi cú hất dừng lại ở tường.

Thông số ở `CLEAVE` và `GUARD` trong `dist/engine.js`. Bot Hiệp Sĩ chém khi đối thủ trong tầm kiếm khí (cùng nhịp phản xạ và độ ngắm lệch như bot súng), giơ khiên khi có đạn bay tới và đập khiên khi đối thủ vào tầm. Bot các tướng khác không bắn vào mặt khiên đang giơ mà đi vòng sang bên.

Cân bằng: xem mục **Giải đấu bot** bên dưới (bảng thắng thua mọi cặp tướng, 1000 ván).

### Chiến Binh Vòng Đao (xem trước)

Nữ chiến binh đánh tầm xa, mã `chakram` (bộ hình `vong-dao-*` trong `assets/sprites/`). Hiện chỉ chơi được trong **Test Nhân Vật** (nhãn XEM TRƯỚC). Tóc đen buộc đuôi ngựa cao, mắt xanh ngọc, áo quấn màu lục bảo có thắt lưng, váy quấn, xà cạp và vòng tay bằng đồng, hai tay cầm hai vòng đao đồng (vòng tròn có lỗ giữa và bốn mũi nhọn). Thiết kế tự vẽ, script dựng hình ở `assets/art-src/vong-dao/build.py`. Máu 90, giáp 50. Không có súng, không bao giờ phải nạp: vũ khí là hai cái vòng, ném ra rồi bắt lại.

**Ném Vòng (đánh thường).** Bấm chuột là ném một vòng theo hướng ngắm, nếu tay còn vòng. Vòng bay thẳng 400 px/giây tới 230 px (hoặc tới bức tường đầu tiên) rồi **quay đầu bay về tay**, 470 px/giây, **xuyên tường** trên đường về. Mỗi lần ném, vòng cắt mỗi đối thủ **một lần** (14 sát thương, Bắn Nhanh: 1 tim) và hất lùi 5 px: trượt lúc bay ra thì vẫn có thể cắt lúc bay về. Hai lần ném cách nhau 0,3 giây; ném cả hai vòng thì phải chờ vòng bay về (bắt được trong vòng 20 px quanh người) mới ném tiếp. Ô đạn hiện số vòng đang cầm (2/2). Trên người, tay cầm vòng nào thì hình vẽ vòng đó; vòng đã ném thì tay trống. Không chém xuyên tường lúc bay ra. Thông số ở `RING` trong `dist/engine.js`.

**Vòng Đao Hộ Thân (phím Q, bấm hai lần).** Bấm (thả) Q lần đầu: ba vòng đao nữa hiện ra **xoay quanh người** (cách thân 30 px) trong tối đa 3 giây, có vòng nét đứt để mọi người thấy. Đạn địch chạm vòng xoay bị chặn lại; đối thủ chạm vòng xoay bị cắt 8 sát thương (mỗi người tối đa 0,5 giây một lần, Bắn Nhanh: 1 tim). Trong lúc đó vẫn chạy và ném vòng bình thường. Bấm Q **lần nữa** (sau 0,25 giây) hoặc hết 3 giây: ba vòng **toả ra hình quạt** theo hướng ngắm (cách nhau khoảng 22°, bay 250 px), mỗi vòng 18 sát thương, rồi bay về như vòng thường và biến mất khi về tới tay. Giữ Q khi đang xoay thì hiện ba mũi tên chỉ đường toả, thả ra là toả (chuột phải để huỷ). Vòng toả không chiếm tay: hai vòng thường vẫn ném được. Hồi chiêu 12 giây tính từ lúc dựng vòng (sân tập 2,4 giây). Ngã hoặc đổi nhân vật thì mọi vòng đang bay và vòng xoay biến mất. Thông số ở `ORBIT`.

Bot Vòng Đao giữ khoảng cách ném (120–195 px), chạy vòng quanh đối thủ, ném khi còn vòng trong tay, cùng nhịp phản xạ và độ ngắm lệch như bot súng; dựng vòng xoay khi có đạn sắp trúng hoặc bị áp sát, rồi toả khi đối thủ vào tầm.

Cân bằng: xem mục **Giải đấu bot** bên dưới (bảng thắng thua mọi cặp tướng, 1000 ván). Vòng Đao chưa được chỉnh trong lần cân bằng này: bot Vòng Đao thắng khoảng 68–70% ở chế độ tim nhưng chỉ 28–29% ở chế độ máu/giáp. Mỗi lần ném chỉ cắt mỗi người một lần (lúc đầu cắt cả lúc bay ra lẫn lúc bay về thì thắng hơn 4 lần).

### Lao Thủ

Nhân vật ném lao, mã `hunter` (bộ hình `lao-thu-*` trong `assets/sprites/`). Máu 90, giáp 50, viền xanh ngọc khi bạn cầm. Thông số ở dòng `hunter` của `WEAPONS`, `CHARACTERS` và ở `LEAP` trong `dist/engine.js`.

**Chém ngang và Ném Lao (đánh thường).** Nhấp nhanh rồi thả (dưới 0,2 giây) là **chém ngang**: một nhát ngắn trước mặt (khoảng 44 px tính từ thân, cung rộng khoảng 125°), 25 sát thương (Bắn Nhanh: 1 tim), hất lùi nhẹ, không tốn lao, chém được cả lúc lao đang bay về tay, không chém xuyên tường; mỗi nhát cách nhau 0,45 giây. Giữ lâu hơn là **gồng để ném**, thả ra mới ném. Gồng đầy mất 1,8 giây. Ném nhẹ thì lao bay một đoạn rồi **tự rơi xuống đất** (gồng ít rơi sau khoảng 150 px, gồng gần đầy bay tới khoảng 520 px) và nằm đó 2,5 giây; lao đã rơi không trúng ai nữa. Gồng càng lâu lao càng nhanh, càng xa và càng đau: từ 30 lên 80 sát thương. Gồng đầy thì lao bay nhanh gấp 1,8 lần, **không rơi** mà bay thẳng tới tường, gây **80 sát thương** và **xuyên qua 2 người** đứng thẳng hàng. Ở Bắn Nhanh, nhát chém và lao thường trừ 1 tim, lao gồng đầy trừ 2 tim. Khi đang gồng thì đi chậm còn 70%, dưới tim/thanh máu có thanh vàng đầy dần (đầy thì nhấp nháy trắng, có tiếng "tinh" chỉ bạn nghe), ô lao hiện phần trăm gồng, và một hàng chấm chỉ chỗ lao sẽ rơi (dấu cộng vàng). Lao **không nảy**: chạm tường là cắm vào đó và nằm lại 4 giây cho mọi người thấy (chỉ để nhìn), nên không bao giờ tự trúng mình. Chỉ có **3 cây lao**, mỗi lần ném cách nhau 0,8 giây, hết thì 3 giây sau lao bay về tay (R để nạp sớm). Đang nạp thì không gồng được, nhưng vẫn chém được.

**Thiên Thương Giáng (phím Q, bấm hai lần).** Bấm Q lần đầu: Lao Thủ **bay vút lên trời** ngay tại chỗ (0,35 giây) rồi lơ lửng trên đó; quanh chỗ cất cánh hiện **vòng tầm 4 ô** cho mọi người thấy. Trên trời thì không đi, không ném và **đạn bay xuyên qua**. Chỉ bạn thấy **dấu vàng** ở chỗ sẽ đâm xuống: dấu đi theo con trỏ chuột; chuột ra ngoài vòng thì dấu nằm ở **rìa vòng theo hướng chuột**. Bấm Q lần nữa: cầm lao **lao xuống** chỗ dấu (0,4 giây, qua được tường); lúc này **mọi người thấy vòng đỏ** ở điểm rơi để kịp chạy. Không bấm lần hai thì sau 3 giây tự đâm xuống chỗ dấu. Bấm hai lần thật nhanh thì vừa lên tới nơi là đâm luôn. Đáp xuống thì ai trong vòng đỏ (bán kính 48 px) bị 25 sát thương (Bắn Nhanh: mất 1 tim) và bị hất ra ngoài. Sau khi đáp bị **khựng 0,4 giây**: không đi, không ném được và trúng đạn bình thường. Điểm rơi nằm trong tường thì lùi dần về phía chỗ cất cánh tới chỗ trống. Đang trên trời thì không va người khác và không nhặt đồ. Hồi chiêu 11 giây, tính từ lúc cất cánh. Trên điện thoại: chạm Q để bay lên, rồi đẩy cần trái để dời dấu (hoặc kéo nút Q để chọn hướng và khoảng cách, kéo khoảng 1,6 lần bề rộng nút là tới rìa vòng), chạm Q lần nữa để đâm. Ở mép trên bản đồ, hình nhân vật bay thấp hơn để không ra khỏi màn hình.

Cân bằng: xem mục **Giải đấu bot** bên dưới (bảng thắng thua mọi cặp tướng, 1000 ván). Bot Lao Thủ gồng vừa đủ để lao tới được đối thủ trước khi rơi (xa thì gồng đầy), chém khi bị áp sát, không phí lao vào người đang nhấp nháy hay đang trên trời; áp sát tới tầm khi chiêu sẵn sàng, bay lên khi đối thủ trong tầm hoặc khi có đạn sắp trúng, giữ dấu trên đối thủ gần nhất rồi đâm xuống sau một nhịp ngắn. Khi yếu máu mà bị áp sát (hoặc Song Kiếm, Rối Sư đang có rối xông tới), bot dùng Q để **thoát thân**: bay lên rồi đáp xuống chỗ trống xa đối thủ nhất trong vòng tầm. Trong đội bot, Sương Lam, Băng Phong và Kim Ưng là Lao Thủ.

**Bot.** Bot biết lăn né khi có viên đạn sắp trúng và chiêu đang sẵn sàng (không phải lần nào cũng né được), và không lăn nếu phía đó có tường gần. Khi không thấy ai và băng còn dưới một nửa (Nam/Nữ còn 2 viên, Lao Thủ còn 1 cây), bot thay băng luôn. Bot chạy khỏi vòng đỏ khi một Lao Thủ đang đâm xuống gần. Khi giáp còn dưới 30% và không thấy ai, bot đứng chờ tối đa 6 giây cho giáp hồi; hễ thấy địch là đánh tiếp.

**Kiến thức chung của bot** (mọi tướng, trong `think()` ở `dist/engine.js`):

- **Nấp sau tường** (`hideSpot`): tìm ô gần nhất mà đối thủ không nhìn thấy, đi tới đó không ngang qua đối thủ. Bot súng (Nam, Nữ, Lao Thủ, Kỹ Sư) nấp khi đang nạp đạn mà đối thủ ở gần; mọi tướng nấp khi máu + giáp còn dưới 30% mà đối thủ khoẻ hơn hẳn (để giáp hồi). Đối thủ đứng sát (dưới 85 px) thì đánh luôn.
- **Bắt lúc đối thủ yếu**: áp sát hơn (200 px thay vì 290 px) khi đối thủ đang nạp đạn hoặc khi Rối Sư không có rối.
- **Giữ khoảng cách** với tướng cận chiến (Song Kiếm, Rối Sư đang có rối): bot súng lùi khi chúng tới gần dưới 190 px; Nam/Nữ lăn né ra xa khi Song Kiếm áp sát.
- **Bắn hạ con rối**: khoảng 60% bot súng ưu tiên bắn con rối của Rối Sư khi thấy rõ nó (rối vỡ làm Rối Sư choáng).
- **Né vùng nguy hiểm**: chạy khỏi vòng đáp của Lao Thủ, vòng khoan của Rối Sư và tầm nổ của drone Kỹ Sư.
- **Đi vòng khiên**: không bắn vào mặt khiên Hiệp Sĩ đang giơ mà đi vòng sang bên.

Bot nào cũng có cùng độ trễ phản xạ (0,85–1,7 giây giữa hai đòn) và cùng độ ngắm lệch, nên kết quả giải đấu so sức tướng chứ không so độ giỏi của bot.

**Bot tự học (rút kinh nghiệm).** Mỗi tướng có một bộ thói quen chiến thuật (`TACTICS` và `TACTIC_KEYS` trong `dist/engine.js`), mỗi thói quen có giá trị mặc định, nhỏ nhất và lớn nhất: giữ khoảng cách bao xa, áp sát bao gần khi đối thủ nạp đạn, né đạn hay không, máu còn bao nhiêu thì trốn, dùng Q nhiều hay ít, và các thói quen riêng (Nam/Nữ lăn né, Lao Thủ khi nào nhảy thoát và gồng thêm bao nhiêu, Kỹ Sư thả drone từ bao xa, Song Kiếm zíc zắc rộng bao nhiêu và có hay lui về bóng, Rối Sư trốn tới khi Q còn mấy giây và khoan khi đối thủ đứng cách bao xa, Hiệp Sĩ giơ khiên đỡ đạn hay không). Bot nhớ riêng cho **từng tướng đối thủ** và **từng chế độ** (tim, máu/giáp); Nam và Nữ dùng chung một bộ nhớ vì là một tướng. Cách học (`learnRound`):

1. Đầu mỗi vòng, bot thử lệch mỗi thói quen một chút so với điều đã biết (lệch ngẫu nhiên, lúc đầu rộng, càng học nhiều càng hẹp).
2. Cuối vòng, bot chấm điểm vòng đó: thắng được 0,6 cộng 0,4 × phần máu còn lại; thua được 0,4 × phần thanh máu đã lấy của đối thủ; hoà 0,5.
3. Điểm cao hơn mức thường đạt với tướng đối thủ đó thì thói quen dịch về phía lần thử; thấp hơn thì dịch ra xa. Tướng đối thủ được tính theo thời gian đã đối mặt, nên trận nhiều người cũng học được.

**Trận đông người học riêng.** Trận có từ 3 tướng trở lên, mỗi người một phe, chế độ máu/giáp (Hỗn Chiến, Chạy Bo) không dùng trí nhớ đấu tay đôi. Mỗi tướng có một trí nhớ riêng cho trận đông người (khoá `all/f`), vì ở đó ai cũng đánh với tất cả. Khi thua, bot được thêm điểm theo số người nó sống lâu hơn: về nhì tốt hơn chết đầu tiên. Thói quen `crowd` chỉ được học và chỉ có tác dụng trong trận đông người. Khi thấy từ 2 địch trở lên, bot lui vào chỗ khuất cả hai tầm nhìn để chúng đánh nhau trước. Nó chỉ lao vào khi địch gần nhất đã đủ yếu. Cả tướng cận chiến (Song Kiếm, Hiệp Sĩ) cũng biết lui như vậy.

Chỉ thói quen chiến thuật được học. Độ trễ phản xạ, độ ngắm lệch và tốc độ đi của bot không bao giờ đổi, nên bot học lâu sẽ chơi khôn hơn chứ không nhanh tay hơn.

Bot mang sẵn kinh nghiệm từ khối `TRAINED` trong `dist/engine.js`, do `node tests/train.cjs` tạo ra (khoảng 3000 vòng cho mỗi cặp tướng ở mỗi chế độ). Trong game, bot vẫn học tiếp sau mỗi vòng có bot, kể cả khi đấu với người. Bộ nhớ lưu trong trình duyệt của chủ phòng (`localStorage`, khoá `rush-bot-memory`, khoảng 15 KB), và màn hình kết thúc trận ghi "Bot đã rút kinh nghiệm từ trận này". Khi khối `TRAINED` đổi phiên bản (`TRAINED_VERSION`), bộ nhớ cũ trong trình duyệt bị bỏ để dùng bản mới.

Đo bằng bot: bot đã học thắng bot dùng thói quen mặc định (cùng cặp tướng, không ai học trong lúc đo) **56% trên 3920 ván**. Theo tướng: Kỹ Sư 63%, Lao Thủ 60%, Rối Sư 60%, Nam/Nữ 54%, Song Kiếm 54%, Vòng Đao 50%, Hiệp Sĩ 49%. Vòng Đao và Hiệp Sĩ gần như không khá lên: các thói quen đang cho học chưa phải thứ quyết định thắng thua của hai tướng này.

**Máu và giáp.** Mỗi nhân vật có thanh giáp (xanh nhạt) nằm trên thanh máu (xanh lá, chuyển vàng rồi đỏ khi yếu). Đạn trừ giáp trước, hết giáp mới trừ máu; hết máu là bị hạ. Vòng bo trừ thẳng vào máu, bỏ qua giáp. Sang vòng mới thì cả hai thanh đầy lại.

**Hồi giáp ngoài giao tranh.** Nếu 4 giây không bắn, không trúng đạn của ai và không bắn trúng ai, giáp tự hồi 10 điểm mỗi giây cho tới khi đầy (từ 0 lên 50 mất 5 giây). Lúc đang hồi, thanh giáp nhấp nháy sáng. Chỉ cần bắn một phát hoặc dính đạn là ngừng hồi và phải chờ lại 4 giây. Máu không tự hồi, và sát thương của vòng bo không tính là giao tranh.

| Nhân vật | Máu | Giáp | Sát thương mỗi viên |
| --- | --- | --- | --- |
| Nam Súng Lục | 110 | 50 | 25 |
| Nữ Tiểu Liên | 110 | 50 | 25 |
| Lao Thủ | 75 | 50 | 25 khi chém, 30–80 khi ném lao |
| Kỹ Sư Drone (xem trước) | 100 | 50 | 25 mỗi vụ nổ cầu; drone: 10 mỗi viên plasma, 38 khi nổ |
| Song Kiếm (xem trước) | 120 | 50 | 17 mỗi nhát, 28 khi xoay, 17 khi lướt qua, gấp 1,5 khi đâm lén |
| Rối Sư (xem trước) | 60 | 50 | 17 khi chém, 22–42 khi ném dao; rối: 16 khi chém, 24–36 kim độc, 22 lướt, 34 khoan |
| Hiệp Sĩ Khiên (xem trước) | 85 | 50 | 13 mỗi nhát chém hoặc kiếm khí, 34 với Excalibur, sóng đập khiên 18 + 7 mỗi nấc |
| Chiến Binh Vòng Đao (xem trước) | 90 | 50 | 14 mỗi vòng ném, 8 khi chạm vòng xoay, 18 mỗi vòng toả |

Tốc độ chạy: Kỹ Sư nhanh nhất (×1,1), rồi Nam và Nữ (×1,08), Lao Thủ, Rối Sư, Hiệp Sĩ và Vòng Đao (×1), Song Kiếm chậm nhất (×0,9, bù lại có Ảnh Bộ). Trường `move` trong `CHARACTERS` là hệ số nhân với tốc độ chạy gốc 131 px/giây.

### Giải đấu bot

`node tests/tournament.cjs [số ván]` cho mọi cặp tướng (bot đã học, không học thêm trong lúc đấu) đấu 1 đấu 1 trên các sân 15×9 của Bắn Nhanh (6 sân đối xứng và mê cung ngẫu nhiên), một nửa số ván ở chế độ 3 tim, một nửa ở chế độ máu/giáp (60 giây mỗi ván). Mỗi ván là một vòng: ai hạ được người kia thì thắng, hết giờ là hoà (tính nửa ván). Đây là bot đấu bot, không phải người thật. Chạy trên nhiều luồng nên 1000 ván mất khoảng 5 giây. Thêm đối số thứ hai để thử chỉ số mà không sửa mã, ví dụ `node tests/tournament.cjs 4000 "Engine.CHARACTERS.blade.hp=100"`.

Tỉ lệ thắng (sai số khoảng ±4% với 1000 ván, ±1,5% với 8000 ván):

| Tướng | Trước khi bot biết học (1000 ván) | Bot đã học (1000 ván) | Bot đã học (8000 ván): tổng · tim · máu | Sân Bắn Nhanh mới, bot học lại (8000 ván): tổng · tim · máu |
| --- | --- | --- | --- | --- |
| Rối Sư | 54% | 56% | 58% · 52% · 63% | 56% · 50% · 62% |
| Kỹ Sư Drone | 47% | 55% | 57% · 56% · 59% | 54% · 58% · 51% |
| Song Kiếm | 50% | 54% | 52% · 55% · 49% | 56% · 57% · 55% |
| Lao Thủ | 46% | 51% | 51% · 44% · 58% | 48% · 41% · 56% |
| Hiệp Sĩ Khiên | 50% | 56% | 50% · 48% · 53% | 48% · 49% · 48% |
| Chiến Binh Vòng Đao (chưa chỉnh) | 51% | 42% | 46% · 67% · 25% | 52% · 70% · 33% |
| Nam Súng Lục | 53% | 44% | 43% · 39% · 46% | 43% · 39% · 48% |
| Nữ Tiểu Liên | 49% | 42% | 43% · 39% · 47% | 42% · 38% · 46% |

Cột cuối đo 8000 ván trên 8 sân đối xứng mới (có hai sân cổng dịch chuyển) cộng mê cung ngẫu nhiên (xem [Bản đồ](#bản-đồ)), sau khi bot học thêm 60 ván mỗi cặp tướng hai lần trên các sân này, không đổi chỉ số nào: 42–56%, gần bằng trước khi có sân mới (43–58%). Nam và Nữ thấp nhất (42–43%), Rối Sư và Song Kiếm cao nhất (56%). Chưa chỉnh chỉ số gốc vì chúng dùng chung cho mọi chế độ.

Chỉ số tướng được chỉnh khi bot chưa biết học (mọi tướng trừ Vòng Đao thắng 48–53% trên 8000 ván). Bot học không đều nhau: Kỹ Sư và Rối Sư khá lên nhiều nhất, Nam/Nữ ít hơn, nên cán cân lệch lại. Nam và Nữ giống hệt nhau (và nay dùng chung bộ nhớ), nên chênh lệch giữa hai người cho thấy độ nhiễu. Các cặp khắc chế rõ nhất khi bot đã học (1000 ván, mỗi cặp khoảng 36 ván nên sai số khoảng ±8%): Lao Thủ thắng Song Kiếm 78% và Hiệp Sĩ 75%, Song Kiếm thắng Rối Sư 77%, Rối Sư thắng Vòng Đao 77%, Hiệp Sĩ thắng Nam/Nữ 72–76%.

Lần cân bằng này đổi: Nam/Nữ máu 100 → 110, chạy ×1,08, Lăn Né hồi 10 → 6 giây; Lao Thủ máu 90 → 75, Thiên Thương Giáng hồi 14 → 11 giây; Kỹ Sư máu 90 → 100, chạy ×1,1, drone hồi 14 → 11 giây; Song Kiếm máu 90 → 120, chạy ×0,9, Ảnh Bộ hồi 6,5 → 9 giây, sát thương nhát chém 13 → 17 (xoay 22 → 28, lướt 14 → 17); Rối Sư máu 90 → 60, gọi rối hồi 30 → 35 giây, đòn rối nhẹ đi (chém 20 → 16, kim 28–46 → 24–36, khoan 42 → 34); Hiệp Sĩ máu 100 → 85, khiên hồi 11 → 10 giây. Chế độ tim không dùng máu và sát thương, nên ở đó chỉ tốc độ và hồi chiêu có tác dụng.

### Hỗn Chiến 7 Tướng

`node tests/brawl.cjs [số ván]` cho 7 bot, mỗi tướng một bot (trừ Vòng Đao), hỗn chiến trên bản đồ Hỗn Chiến 25×15. Mỗi ván là một vòng, người cuối cùng còn sống thắng. Nếu mạnh ngang nhau thì mỗi tướng thắng 1 trên 7 ván (14%). Đây là bot đấu bot, không phải người thật. Mỗi vòng trung bình khoảng 1 phút, chưa tới 0,5% số vòng hoà vì hết giờ.

Hỗn chiến ngược hẳn với đấu tay đôi. Ở đấu tay đôi, Song Kiếm và Hiệp Sĩ thắng khoảng một nửa, còn Nam/Nữ yếu nhất. Trong hỗn chiến, tướng bắn xa thắng: tướng cận chiến phải chạy qua tầm bắn của nhiều người mới chém được ai, nên thường bị hạ sớm. Vì vậy Hỗn Chiến có bảng chỉnh chỉ số riêng (`MODE_TUNE.brawl` trong `dist/engine.js`), không đụng tới đấu tay đôi và các chế độ khác:

| Tướng | Thay đổi trong Hỗn Chiến |
| --- | --- |
| Nam Súng Lục, Nữ Tiểu Liên | Giảm: máu 110 → 95, sát thương ×0,88 (25 → 22 mỗi viên) |
| Kỹ Sư Drone | Giảm: máu 100 → 88, sát thương ×0,88 (cả cầu năng lượng và drone) |
| Lao Thủ | Giảm nhẹ: sát thương ×0,92 (chém 25 → 23, lao 30–80 → 28–74) |
| Song Kiếm | Tăng: máu 120 → 155, sát thương ×1,2 (nhát chém 17 → 20,4) |
| Hiệp Sĩ Khiên | Tăng: máu 85 → 130, sát thương ×1,5 (nhát chém và kiếm khí 13 → 19,5) |
| Rối Sư | Tăng: máu 60 → 92, sát thương ×1,2 (cả đòn của rối) |

`damage` nhân mọi đòn tướng đó gây ra (không áp dụng ở chế độ tim), `hp` và `armor` thay giá trị trong `CHARACTERS`, `cooldown` nhân thời gian hồi Q.

Cách làm:

1. Cho bot học kỹ trận đông người với chỉ số cũ: 36.000 vòng mỗi tướng.
2. Đo 5000 ván (cột "Trước").
3. Dò mức tăng/giảm: mỗi bước đánh 2000 ván, tướng thắng nhiều bị giảm máu và sát thương, tướng thắng ít được tăng.
4. Cho bot học lại với chỉ số mới, thêm 36.000 vòng mỗi tướng, vì bot đổi cách đánh khi chỉ số đổi.
5. Chỉnh nhẹ lần cuối và đo 8000 ván (cột "Sau").

Tổng cộng mỗi tướng học 72.000 vòng Hỗn Chiến trên mê cung cũ, rồi thêm 12.800 vòng trên đấu trường mới. Trong cùng một ván, bot đã học thắng khoảng 17–19%, bot dùng thói quen mặc định khoảng 9–12%.

| Tướng | Thắng: Trước | Thắng: Sau | Vào top 3: Trước → Sau | Hạng trung bình (1–7): Trước → Sau | Hạ mỗi vòng: Trước → Sau | Đấu trường mới: thắng · top 3 · hạ |
| --- | --- | --- | --- | --- | --- | --- |
| Nữ Tiểu Liên | 25,9% | 12,6% | 64% → 45% | 3,04 → 3,93 | 0,97 → 0,50 | 16,0% · 49% · 0,51 |
| Nam Súng Lục | 23,9% | 12,2% | 62% → 43% | 3,14 → 3,99 | 0,91 → 0,48 | 15,7% · 48% · 0,50 |
| Kỹ Sư Drone | 22,7% | 15,5% | 61% → 46% | 3,15 → 3,83 | 0,99 → 0,57 | 14,8% · 48% · 0,62 |
| Lao Thủ | 12,7% | 16,0% | 46% → 44% | 3,85 → 4,00 | 0,96 → 0,76 | 12,4% · 35% · 0,79 |
| Rối Sư | 8,4% | 11,9% | 27% → 36% | 4,78 → 4,35 | 0,88 → 1,05 | 12,6% · 36% · 1,39 |
| Song Kiếm | 3,1% | 14,9% | 23% → 43% | 4,87 → 3,95 | 0,62 → 1,23 | 12,9% · 42% · 0,98 |
| Hiệp Sĩ Khiên | 2,5% | 16,6% | 18% → 43% | 5,17 → 3,95 | 0,45 → 1,22 | 13,9% · 42% · 1,15 |

Cột cuối đo 4000 ván trên năm đấu trường mới (ba đấu trường sa mạc, Phế Tích Cổng Đá và Trạm Năng Lượng có cổng dịch chuyển, xem [Bản đồ](#bản-đồ)): mọi tướng thắng 12,4–16,0%. Bot học thêm 12.800 vòng trên ba đấu trường sa mạc. Một lần học thêm 3.200 vòng khi có đủ năm đấu trường làm lệch hẳn (Kỹ Sư 6,7%, Nam/Nữ 19%), nên phần Hỗn Chiến của lần học đó bị bỏ, giữ trí nhớ cũ. Đấu trường mới có bụi cỏ và giữa sân trống, nên trước khi chỉnh Song Kiếm thắng 19,6%, còn Hiệp Sĩ và Rối Sư chỉ khoảng 9,4% (4000 ván, bot chưa học lại). So với bảng cũ: Song Kiếm sát thương ×1,3 → ×1,2, Lao Thủ ×0,9 → ×0,92, Hiệp Sĩ máu 125 → 130, Rối Sư máu 72 → 92.

Sai số khoảng ±1% (5000 và 8000 ván). Nam và Nữ giống hệt nhau nên chênh lệch giữa hai người cho thấy độ nhiễu. Sau khi đổi bảng chỉnh hay chỉ số gốc, cho bot học lại (`node tests/train.cjs 30 800 --brawl --write`) rồi đo lại (`node tests/brawl.cjs 8000`). Bot đổi cách đánh theo chỉ số, nên con số đo trước khi học lại sẽ lệch. Chạy Bo Sinh Tồn không dùng bảng chỉnh này.

### Đấu Đội 4v4

Hai đội 4 người, **Xanh** và **Đỏ**, trên bản đồ 21 × 11 ô. Màu đội giữ nguyên trên mọi màn hình: đội Xanh luôn xanh, đội Đỏ luôn đỏ, kể cả khi bạn ở đội Đỏ. Dưới chân mỗi tướng có vòng màu đội (vòng đôi là bạn), tên cũng mang màu đội, và đạn không làm hại đồng đội.

- **Căn cứ.** Mỗi đội có một căn cứ 2 × 5 ô ở mép bản đồ của mình (trái là Xanh, phải là Đỏ), bên trong không có tường. Cả ba sân Đấu Đội đều đối xứng nên hai bên công bằng (xem [Bản đồ](#bản-đồ)). Đứng trong căn cứ nhà thì hồi 40 máu mỗi giây (máu trước, giáp sau). Bước vào căn cứ địch thì bị đốt 60 máu mỗi giây, xuyên giáp và xuyên khiên, nên không thể chặn cửa căn cứ.
- **Hồi sinh.** Chết thì chờ rồi hồi sinh ở căn cứ nhà với khiên 2,5 giây. Thời gian chờ là 3 giây, cộng 1 giây cho mỗi phút đã đánh, tối đa 7 giây. Trong lúc chờ, màn hình theo một đồng đội và hiện "HỒI SINH SAU N".
- **Điểm và thắng thua.** Mỗi lần một người chết (kể cả tự chết), đội kia được 1 điểm. Đội chạm 15 điểm trước thắng. Hết 4 phút thì đội nhiều điểm hơn thắng. Nếu hoà thì vào **hiệp phụ** tối đa 1 phút: điểm tiếp theo quyết định. Hết hiệp phụ vẫn hoà thì trận hoà.
- **Bảng kết quả** chia hai cột theo đội, ghi số mạng hạ và số lần ngã của từng người, bot ghi "(bot)".

**Chơi một mình**: chọn thẻ Đấu Đội rồi **Chơi ngay**. Bạn ở đội Xanh với 3 bot, đội Đỏ là 4 bot. Bot lấy các tướng khác nhau trong 7 tướng (trừ Vòng Đao), không trùng tướng trong cùng đội.

**Phòng bạn bè (tối đa 8 người)**: **Tạo phòng**, chọn thẻ Đấu Đội, gửi mã cho bạn. Phòng hiện hai cột Đội Xanh và Đội Đỏ, mỗi đội tối đa 4 người. Người mới vào được xếp vào đội ít người hơn; mỗi người tự bấm **Sang Đội Xanh/Đỏ** để đổi (nút khoá khi đội kia đã đủ 4). Chỗ trống hiện chữ "Bot" và được bot lấp khi bắt đầu, nên 1 đấu 1 hay 3 đấu 5 đều thành 4 đấu 4. Phòng có hơn 8 người thì không chọn được Đấu Đội.

**Ghép trận 4v4**: nút **Ghép trận** ở màn hình chính (cần tài khoản như Tạo phòng, trừ khi `OPEN_TEST` đang bật), chọn **Đấu Đội · 4 đấu 4**, tạo một phòng riêng ở chế độ Đấu Đội và bắt đầu tìm trận ngay. Muốn ghép cùng bạn bè: tạo phòng, mời tối đa 3 bạn (nhóm tối đa 4 người), rồi chủ phòng bấm **Ghép trận** trong phòng. Game tìm một nhóm khác đang tìm trận; khi gặp, cả hai nhóm cùng vào phòng của nhóm đang chờ: nhóm chờ là đội Xanh, nhóm vừa tới là đội Đỏ, chỗ trống của mỗi đội do bot lấp. Sau 30 giây chưa có ai, nút **Bắt đầu** đổi thành "Chưa có đội · Đánh với bot". Bấm **Huỷ tìm trận** để dừng. Trong lúc tìm, không đổi được chế độ.

Ghép trận không cần máy chủ riêng. Nó dùng cùng dịch vụ PeerJS công cộng với phòng trực tuyến: có 3 "chỗ chờ" với tên cố định. Nhóm đi tìm hỏi lần lượt từng chỗ; chỗ nào có nhóm đang chờ thì nhóm chờ trả về mã phòng và một vé. Không chỗ nào có người thì nhóm đó giữ chỗ trống đầu tiên và chờ. Vé đảm bảo chỉ đúng nhóm đã ghép được vào phòng, và nhóm chờ bắt đầu khi mọi người có vé đã vào (hoặc sau 15 giây). Vì dùng chung một dịch vụ công cộng, chỉ người chơi cùng phiên bản game mới gặp nhau, và lúc ít người thì phải chờ lâu hoặc đánh với bot. Môi trường phát triển chặn dịch vụ PeerJS, nên phần ghép trận mới được kiểm tra bằng mạng giả lập (`node tests/match.cjs`), chưa thử qua Internet thật.

**Bot trong Đấu Đội** dùng chung cách đánh với các chế độ khác, cộng thêm vài luật cho trận đội:

- Khi máu xuống thấp (theo thói quen rút lui đã học), bot chạy về căn cứ nhà để hồi, trừ khi địch trước mặt còn yếu hơn. Nó ở lại tới khi gần đầy máu.
- Bot không bao giờ bước vào căn cứ địch và không đuổi theo địch đã về căn cứ, trừ khi bắn thẳng được ở gần.
- Khi địch đông hơn phe mình ở gần đó, bot lui vào chỗ khuất thay vì lao vào.
- Không thấy địch thì bot đi về một điểm gần giữa bản đồ, mỗi bot một điểm khác nhau.
- Bot học riêng cho Đấu Đội (khoá `all/g`). Điểm mỗi trận: thắng 0,6, hoà 0,3, thua 0; cộng 0,4 × tỉ lệ hạ trên ngã (đạt tối đa khi hạ gấp đôi số lần ngã).

**Cân bằng Đấu Đội.** `node tests/team.cjs` cho bot đấu bot 4 đấu 4, mỗi đội 4 tướng khác nhau rút ngẫu nhiên từ 7 tướng. Cột chính là tỉ lệ thắng của đội có tướng đó; tướng mạnh ngang nhau thì 50%. Đây là bot đấu bot, không phải người thật.

Khi chưa chỉnh, tướng cận chiến yếu hẳn: phải chạy qua làn đạn của cả đội địch mới chém được, còn tướng bắn xa bị thương thì về căn cứ hồi máu rồi quay lại. Vì vậy Đấu Đội có bảng chỉnh riêng `MODE_TUNE.team` trong `dist/engine.js`, không đụng các chế độ khác:

| Tướng | Thay đổi trong Đấu Đội |
| --- | --- |
| Nam Súng Lục, Nữ Tiểu Liên | Giảm: sát thương ×0,85 (25 → 21,3 mỗi viên) |
| Kỹ Sư Drone | Giảm nhẹ: sát thương ×0,95 (cả cầu năng lượng và drone) |
| Lao Thủ | Tăng: máu 75 → 88 |
| Rối Sư | Tăng: máu 60 → 72, sát thương ×1,15 (cả đòn của rối) |
| Song Kiếm | Tăng: máu 120 → 205, sát thương ×1,5 (nhát chém 17 → 25,5) |
| Hiệp Sĩ Khiên | Tăng: máu 85 → 210, sát thương ×1,9 (nhát chém và kiếm khí 13 → 24,7) |

Cách làm: cho bot học Đấu Đội khoảng 9.800 trận mỗi tướng với chỉ số cũ, đo 1000 trận (cột "Trước"), dò mức chỉnh (mỗi bước 800 trận), cho bot học lại với chỉ số mới (thêm khoảng 6.500 trận mỗi tướng), rồi chỉnh nhẹ và đo 1000 trận (cột "Sau"). Bước chỉnh cuối (Lao Thủ thêm máu, Nam/Nữ giảm sát thương từ ×0,92 xuống ×0,9) được đo mà không học lại. Lần học cuối, đội bot đã học thắng đội bot dùng thói quen mặc định khoảng 73–84% số trận.

| Tướng | Đội thắng: Trước | Đội thắng: Sau | Hạ mỗi trận: Trước → Sau | Ngã mỗi trận: Trước → Sau | Bốn sân mới: đội thắng · hạ · ngã |
| --- | --- | --- | --- | --- | --- |
| Lao Thủ | 57,6% | 49,6% | 3,50 → 2,16 | 2,07 → 2,89 | 53,6% · 2,33 · 2,36 |
| Nữ Tiểu Liên | 54,5% | 51,5% | 2,49 → 1,30 | 1,79 → 0,83 | 50,3% · 0,91 · 1,00 |
| Kỹ Sư Drone | 54,2% | 50,0% | 2,17 → 1,41 | 0,76 → 1,35 | 48,0% · 1,31 · 1,48 |
| Nam Súng Lục | 53,3% | 52,6% | 2,55 → 1,26 | 1,74 → 0,77 | 49,3% · 0,93 · 1,01 |
| Rối Sư | 52,1% | 47,7% | 4,01 → 3,65 | 3,60 → 4,02 | 48,0% · 3,39 · 4,36 |
| Hiệp Sĩ Khiên | 37,9% | 47,4% | 2,90 → 4,62 | 6,09 → 5,28 | 50,5% · 5,83 · 5,59 |
| Song Kiếm | 35,7% | 50,2% | 3,32 → 4,93 | 6,57 → 5,24 | 50,7% · 4,61 · 4,88 |

Cột cuối đo 1000 trận trên bốn sân mới (Thung Lũng Ba Đường, Pháo Đài Giữa, Đầm Lầy Sương, Trạm Không Gian có cổng dịch chuyển; mỗi trận một sân ngẫu nhiên, xem [Bản đồ](#bản-đồ)): mọi tướng trong khoảng 48,0–53,6%. Khi thêm Trạm Không Gian, bot học thêm khoảng 2.000 trận mỗi tướng; Song Kiếm còn 45,7% nên được thêm máu (185 → 205). Bot học thêm khoảng 2.500 trận mỗi tướng trên Thung Lũng Ba Đường, rồi khoảng 2.000 trận nữa khi có đủ ba sân. Sau lần học đó Hiệp Sĩ chỉ còn 40,4%: Pháo Đài Giữa và Đầm Lầy Sương có nhiều chỗ trống để bắn xa (đạn bay qua nước). Hiệp Sĩ được thêm máu (162 → 210) và sát thương (×1,7 → ×1,9), Nam/Nữ giảm sát thương (×0,9 → ×0,85). Đo riêng từng sân (600 trận mỗi sân, trước lần học cuối) mọi tướng ở 45,7–54,2%.

Sai số khoảng ±3% (1000 trận). Nam và Nữ giống hệt nhau nên chênh lệch giữa hai người cho thấy độ nhiễu. Sau khi học lại, bot bắn xa đánh thận trọng hơn: ít ngã hơn hẳn, nhưng cũng hạ ít hơn. Vì vậy trận bot trung bình 233 giây, mỗi trận khoảng 21 điểm cả hai đội, phần lớn kết thúc khi hết 4 phút chứ không phải khi chạm 15; khoảng 9% vào hiệp phụ và gần như không có trận hoà. Sau khi đổi bảng chỉnh hay chỉ số gốc, cho bot học lại (`node tests/train.cjs 10 160 --team --write`) rồi đo lại (`node tests/team.cjs 1000`).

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
| Tệp HTML mở trực tiếp | Chơi khách và đấu máy ở cả 5 chế độ. Nút đăng nhập mở trang Sites đã phát hành. |
| HTTP cục bộ hoặc trang tĩnh trên HTTPS | Chơi khách, thử giao diện và phòng. Không có tuyến đăng nhập của Sites. |
| Sites với Worker và cổng xác thực | Chơi khách, đăng nhập bằng ChatGPT, hồ sơ, phòng trực tuyến và liên kết mời. |

Để chơi từ xa, dùng bản HTTPS, chọn **Tạo phòng** rồi gửi mã 6 ký tự hoặc liên kết. Người nhận dùng cùng phiên bản game. Khi có 2–12 người, chủ phòng chọn **Bắt đầu** và giữ thẻ game ở phía trước. Chạy Bo và Đấu Đội bắt đầu được với 1 người (bot lấp chỗ); ở Chạy Bo, người có mã vẫn vào được trong lúc sảnh chờ còn mở. Hai thẻ cùng nguồn trong cùng trình duyệt có thể dùng BroadcastChannel, nên phép thử này chưa xác minh kết nối qua Internet.

## Điều khiển

| Thiết bị | Di chuyển | Ngắm và bắn | Khác |
| --- | --- | --- | --- |
| Máy tính | WASD hoặc phím mũi tên. Nhấn hai phím để đi chéo | Rê chuột để ngắm, nhấn chuột trái hoặc Space để bắn. Giữ để bắn liên tục. Lao Thủ: nhấp nhanh để chém, giữ để gồng, thả để ném. | **R** thay băng đạn. **Q** giữ để ngắm, thả để dùng chiêu, chuột phải để huỷ (Lăn Né; Lao Thủ: Q bay lên, Q lần nữa đâm xuống chỗ con trỏ). **M** mở bản đồ chiến thuật. |
| Điện thoại | Chạm bất kỳ đâu ở nửa trái: cần hiện ra dưới ngón tay | Giữ nút lớn: đánh và **tự ngắm** địch gần nhất nhìn thấy được. Kéo nút lớn: ngắm bằng tay. Lao Thủ, Rối Sư: chạm để chém, giữ để gồng, thả để ném. | Nút **Q** (chạm để dùng; giữ và kéo để ngắm, kéo vào ✕ Huỷ để huỷ; Lao Thủ chạm lần nữa để đâm), nút **nạp đạn**, chạm **bản đồ nhỏ** để mở bản đồ lớn. Trong quán, nút lớn thành bàn tay. |

**Giữ để ngắm chiêu Q.** Mọi lần bấm Q (kể cả Q lần 2, lần 3 của các chiêu nhiều nhịp) đều theo kiểu giữ rồi thả: nhấn giữ Q (hoặc nút kỹ năng) thì chỉ bạn thấy **hình chiêu** dưới chân, thả ra mới dùng chiêu. Trên máy tính, chuột chỉ hướng chiêu; nhấn **chuột phải** trong lúc giữ để huỷ. Trên điện thoại, kéo nút kỹ năng để chọn hướng (chạm nhanh thì dùng hướng mặc định: hướng đang chạy, đứng yên thì hướng ngắm), kéo ngón tay vào ô **✕ Huỷ** hiện phía trên nút rồi thả để huỷ. Hình chiêu: mũi tên đường lăn hoặc đường lướt (Lăn Né, Ảnh Bộ, Hợp Kích 1–2), đường về bóng (Ảnh Bộ lần 3), vòng tầm bay (Thiên Thương Giáng), vòng nổ quanh drone (Kỹ Sư đang lái), chỗ con rối hiện lên và vòng khoan đất (Rối Sư), cung khiên và vùng sóng xung kích hình nón (Hiệp Sĩ Khiên). Hình màu xám khi chiêu chưa dùng được, màu đỏ khi sắp huỷ. Hướng lúc thả được gửi kèm lệnh (`skillA`) và được ưu tiên hơn hướng chạy. Bot và người chơi 2 khi chơi chung một bàn phím (phím N) vẫn dùng chiêu ngay khi bấm. Mã ở `skillHold` trong `dist/app.js` và `drawSkillAim` trong `dist/render.js`.

**Nút trên điện thoại.** Hình phủ kín màn hình, nút nằm trong tầm hai ngón cái: nút đánh ở góc, Q và nạp đạn quanh nó. Nút cho biết luôn trạng thái: hình vũ khí của tướng, vòng tối quét theo hồi chiêu kèm số giây, vòng sáng cho biết chiêu còn kéo dài bao lâu hoặc đã gồng bao nhiêu, chấm cho biết bấm lần tới là nhịp thứ mấy. Bốn góc đỏ dưới chân địch là kẻ đang bị tự ngắm. Tạm dừng → **Chỉnh nút**: cỡ nút, tự ngắm, cần nổi hay cố định, nút đánh bên phải hay trái, rung. Cầm dọc vẫn chơi được: hình ở trên, nút ở dưới. Mọi màn hình thấy cùng một diện tích sân, không ai nhìn xa hơn ai.

**Thanh chiêu trên máy tính.** Dưới hình: đồng hồ, vũ khí với từng viên đạn (Song Kiếm và Hiệp Sĩ: nhát chém kế tiếp), chiêu Q với hồi chiêu và tên, nút dùng đồ khi đứng gần thứ dùng được, bản đồ. Phím bấm ghi ngay trên góc từng ô.

**Trúng đòn.** Địch bạn đánh trúng loé đỏ, chỉ máy của bạn thấy. Khi bạn bị đánh, mép hình loé đỏ và dòng **Bị tấn công** ghi tên kẻ đánh trong 5 giây: ở mép trên trên máy tính, ở giữa phía dưới trên điện thoại và trong Hầm Ngục.

**P** hoặc **Esc** mở menu trận. Chế độ trực tuyến vẫn tiếp tục khi mở menu. Đạn và tia phản xạ có thể trúng chính bạn.

### Giới hạn của tài khoản

Tài khoản Gmail chỉ là hồ sơ cục bộ: email, mã băm mật khẩu, nhân vật và biệt danh được lưu trong `localStorage` của trình duyệt. Game không gửi email xác minh nên không chứng minh được người dùng sở hữu địa chỉ đó. Tài khoản không dùng được trên thiết bị hoặc trình duyệt khác, và ai dùng chung trình duyệt đều xem được dữ liệu này. Muốn có đăng nhập thật cần một dịch vụ xác thực phía máy chủ, ví dụ Google Sign-In.

## Kiểm thử và build

Chạy từ thư mục gốc. Bộ kiểm thử sử dụng các module tích hợp của Node.js.

```sh
node tests/physics.cjs
node tests/audit.cjs
node tests/scenery.cjs
node tests/blast.cjs
node tests/fx.cjs
node tests/lamps.cjs
node tests/browser-smoke.cjs
node tests/rooms.cjs
node tests/match.cjs
node tests/dungeon.cjs
node tests/dungeon-online.cjs
node tests/flight.cjs && node tests/tau.cjs
node tests/ties.cjs
node tests/arenas.cjs
node tests/trips.cjs
node tests/monkey.cjs
node tests/trips-online.cjs
node build.mjs
node tests/worker.mjs
node bundle.cjs Tank-Rush.html
```

| Lệnh | Nội dung |
| --- | --- |
| `node tests/physics.cjs` | Kiểm tra điều khiển, va chạm, kỹ năng, điểm số, 1.000 mê cung nhỏ, mê cung lớn 65 × 45, các chế độ và bot học (cả trận đông người), bản đồ từng chế độ (đi tới được mọi ô, đối xứng, không xuất phát trong nước, rương trong phòng), bụi cỏ và nước; đảo lớn 129 × 89 (sân bay, thị trấn, liền một khối), sảnh chờ (không mất máu, không ra khỏi sân, người vào thay bot), máy bay, nhảy dù (có đà, không khựng, tầm bay, ghì dù trước khi chạm đất, máy khách đoán đúng đường bay), bot đáp gần chỗ đã nhắm và khắp đảo. |
| `node tests/scenery.cjs` | Hoạ sĩ nền chạy không cần trình duyệt, đúng như trong Worker: mọi chủ đề và sân vẽ kín từng điểm ảnh, vẽ theo thứ tự nào cũng ra một hình, bụi che đủ ô của nó. Khoảng 14 giây. |
| `node tests/blast.cjs` | Vụ nổ, bụi và tia trúng đòn chạy không cần trình duyệt: mọi kiểu và màu đều chạy tới hết, không để lại gì, không văng quá tầm sát thương, khói không che người quá nửa giây. |
| `node tests/fx.cjs` | Sáu hiệu ứng phát từ hình: hình đúng cỡ, không cắt lố ra ngoài, cái nào cũng tự hết, khói quái gục xuống dưới chân mọi người trước nửa chừng, đạn dội đúng phía của tường, rương chỉ mở một lần |
| `node tests/lamps.cjs` | Ánh sáng: họa sĩ nền mới tinh mà gặp tầng nào trước cũng có đèn, đèn đứng đúng phòng, không rọi xuyên tường, người sáng ở phía có đèn, viền vàng của người chơi giữ nguyên màu, máy chậm thì bớt đèn từng phần, máy nhanh không bao giờ mất, lửa làm ấm đá mà không cháy sáng |
| `node tests/audit.cjs` | Soak test: chạy trọn trận mọi chế độ với đủ 8 tướng do bot chơi (đội hình giống trong game). Báo lỗi nếu một khung hình chủ phòng gửi đi bị máy khách từ chối (`validFrame` trong `dist/network.js`, máy khách sẽ đứng hình), nếu khung đầy đủ (kèm bản đồ) quá 1 MB, nếu có giá trị NaN, hoặc có người kẹt trong tường hay ra ngoài bản đồ. Chạy Bo chạy đúng như trong game: đảo lớn, 20 người, sảnh chờ và máy bay (khung đầy đủ khoảng 60 KB). Chạy khoảng 5 giây; `N=10 NR=4` để chạy nhiều trận hơn, `VERBOSE=1` để in từng trận. |
| `node tests/browser-smoke.cjs` | Mở bản một tệp `releases/Tank-Rush.html` trong Chromium không giao diện (cần Playwright, không có thì bỏ qua): chơi thử 5 chế độ, từng tướng ở sân tập, và Bắn Nhanh trên điện thoại cảm ứng. Xoá trắng mọi hình đã vẽ sẵn (như khi card đồ hoạ khởi động lại) rồi đòi game tự vẽ lại. Báo lỗi nếu trang có lỗi hay cảnh báo trong console. Chạy sau bước bundle. |
| `node tests/train.cjs [đợt] [ván mỗi cặp] [--fresh] [--write]` | Không phải test: huấn luyện bot (mọi cặp tướng tự đấu, bot học sau mỗi vòng). Sau mỗi đợt in tỉ lệ bot đã học thắng bot dùng thói quen mặc định (50% là chưa học được gì). `--write` ghi kết quả vào khối `TRAINED` của `dist/engine.js` và tăng `TRAINED_VERSION`; `--fresh` học lại từ đầu. Ví dụ `node tests/train.cjs 16 250 --write` (khoảng 10 phút). `CHECK=80 node tests/train.cjs 0` chỉ đo, không học. Thêm `--brawl` để huấn luyện trận đông người: số thứ hai là số ván Hỗn Chiến mỗi đợt, và sau mỗi đợt in tỉ lệ thắng của bot đã học và bot mặc định trong cùng ván (1 trên 7 là 14%). Ví dụ `node tests/train.cjs 30 400 --brawl --write`. Thêm `--team` để huấn luyện Đấu Đội 4v4: số thứ hai là số trận mỗi đợt, và sau mỗi đợt in tỉ lệ thắng của đội bot đã học khi gặp đội bot mặc định. Ví dụ `node tests/train.cjs 24 160 --team --write`. |
| `node tests/brawl.cjs [số ván]` | Không phải test: hỗn chiến 7 bot (mỗi tướng một bot, trừ Vòng Đao) trên bản đồ Hỗn Chiến, mỗi ván một vòng. In tỉ lệ thắng (về nhất), tỉ lệ vào top 3, hạng trung bình và số mạng hạ mỗi vòng của từng tướng. 1000 ván khoảng 20 giây. `HEROES=red,hunter,chakram` chọn tướng khác, `DEFAULT=1` cho mọi bot dùng thói quen mặc định. Xem mục **Hỗn Chiến 7 Tướng**. |
| `node tests/team.cjs [số ván]` | Không phải test: Đấu Đội 4v4 giữa bot trên bản đồ Đấu Đội. Mỗi đội 4 tướng khác nhau rút ngẫu nhiên từ 7 tướng (trừ Vòng Đao). In tỉ lệ thắng của đội có từng tướng (50% là cân), số mạng hạ và số lần ngã mỗi trận của tướng đó, độ dài trận, tổng điểm, cách biệt, số trận vào hiệp phụ và số trận hoà. 1000 trận khoảng 3 phút (4 luồng). `DEFAULT=1` cho mọi bot dùng thói quen mặc định; `COLS=19 ROWS=11 GOAL=15 TIME=240` thử bản đồ, mốc điểm hay thời gian khác; `LAYOUT=1` chỉ đấu trên một sân (số thứ tự trong `TEAM_LAYOUTS`: 0 Thung Lũng Ba Đường, 1 Pháo Đài Giữa, 2 Đầm Lầy Sương). Xem mục **Đấu Đội 4v4**. |
| `node tests/tournament.cjs` | Không phải test: giải đấu bot, mọi cặp tướng 1 đấu 1, nửa chế độ tim nửa chế độ máu (mặc định 1000 ván, chạy nhiều luồng). In tỉ lệ thắng từng tướng và bảng thắng thua từng cặp. Xem mục **Giải đấu bot**. |
| `node tests/balance.cjs` | Không phải test: mô phỏng bot đấu bot để so từng tướng với Nam (1 đấu 1 trên bản đồ Bắn Nhanh, chế độ máu/giáp và chế độ tim). Ví dụ `N=16 node tests/balance.cjs knight`, hoặc thử số mới mà không sửa mã: `node tests/balance.cjs knight '' "Engine.CLEAVE.damage=12"`. Kết quả là bot chơi bot, dao động khoảng ±0,2. |
| `node .claude/skills/tank-rush-feel-audio/scripts/sound-report.cjs` | Không phải test: dựng từng tiếng của game rồi in độ dài, mức to nhỏ, và đỉnh khi 20 người cùng bắn. Báo tiếng được gọi mà chưa có. Cần Playwright. |
| `node .claude/skills/tank-rush-netcode/scripts/net-report.cjs` | Không phải test: cỡ khung hình đồng bộ và băng thông chủ phòng cần khi phòng đầy, theo từng chế độ. |
| `node .claude/skills/tank-rush-performance/scripts/perf-report.cjs [cảnh] [--slow 4]` | Không phải test: thời gian tính luật và vẽ mỗi khung ở 9 cảnh, có thể giả máy chậm và so trước, sau (`--save`, `--against`). Chạy trên bản một tệp. Cần Playwright. |
| `node .claude/skills/tank-rush-graphics/scripts/scene-shots.cjs <thư mục> [cảnh] [--sheet]` | Không phải test: chụp 16 cảnh của game với số ngẫu nhiên cố định, để so hình trước và sau khi sửa. `--phone` cho màn hình điện thoại, `--no-worker` cho trang cấm Worker. Cần Playwright. |
| `node tests/rooms.cjs` | Kiểm tra phòng 12 người, đồng bộ 5 chế độ, đồng bộ trận, rời phòng và chơi lại qua BroadcastChannel; Chạy Bo: vào giữa sảnh chờ, khung có máy bay, ghép trận không có mạng thì tự mở sảnh; Hội Thợ Săn: chủ phòng chọn việc, máy lấp chỗ, phím của khách, từ chối dữ liệu bịa, mở lại phòng sau chuyến. |
| `node tests/match.cjs` | Kiểm tra phòng Đấu Đội và ghép trận bằng mạng PeerJS giả lập (không cần Internet): chia đội đều, đổi đội, mỗi đội tối đa 4, người thứ 9 bị từ chối, nhóm quá 4 người không được ghép, khung hình Đấu Đội hợp lệ, hai nhóm 2 và 3 người ghép thành một trận 2 đội, một người tìm trận rồi huỷ hoặc tự đánh với bot, và chỗ chờ bị chiếm bởi phiên cũ. |
| `node tests/dungeon.cjs` | Luật Hầm Ngục từng cái một: bản đồ đi tới được, cửa khoá và mở, đợt quái, rương, hàng xén, gục và cứu, thùng nổ, ba trùm, cầu thang, bạn bị kéo vào phòng luôn đáp xuống chỗ trống. Khoảng 3 giây. |
| `node tests/do-vat.cjs` | Đồ vật đứng thì phải đi vòng: mọi thứ trong 26 vùng đất, mọi phòng Hầm Ngục và 10 khu nhà đều có chân đế trong tường, ở máy chủ phòng lẫn máy khách; đồ bị lấy đi thì hết chặn; không ai đứng lọt vào trong đồ; rương và quầy hàng luôn có chỗ đứng cạnh. Món mới mà chưa khai chân đế thì bài này báo. Khoảng 25 giây. |
| `node tests/bosses.cjs` | Sáu trùm (thanh Thế, giai đoạn, điểm yếu), đầu đàn, phòng lạ, bậc khó, món ăn. |
| `node tests/journey.cjs` | Thứ giữ lại sau mỗi lượt: bản lưu hỏng hay bị sửa vẫn đọc được, mỗi lượt được thưởng đúng, mục tiêu, giá. Quán trọ: tướng nào cũng có góc riêng, từ cửa đi bộ tới dùng được mọi quầy, mọi người, kể cả khi đã mua hết đồ trang trí. |
| `node tests/inn.cjs [thư mục ảnh]` | Quán trọ trong trình duyệt thật: bấm vào từng người trong tám tướng (chuột, phím, ngón tay) rồi chọn, chọn xong thì không đổi được nữa, đi tới từng quầy, mua, xuống hầm, nhận phiếu, về quán, nhạc đổi đúng bài; người vừa xong phần mở đầu được đón, nhận súng rồi mới có chiêu; máy tính và điện thoại. Chạy trên bản một tệp. Cần Playwright. |
| `node tests/draw.cjs` | Vẽ thật mọi hiệu ứng trong trình duyệt: mọi sự kiện của luật (đọc từ mã nguồn) với đủ 8 tướng và mọi quái, rồi nhiều trận nhanh ở mọi chế độ. Một lệnh vẽ lỗi là trượt. Cũng thử rằng một hiệu ứng hỏng chỉ mất một khung hình, không làm đứng trận. Chạy trên bản một tệp. Cần Playwright. Khoảng 1 phút. |
| `node tests/controls.cjs [thư mục ảnh]` | Nút trên điện thoại bằng chạm thật nhiều ngón: cần nổi, vừa đi vừa bắn, tự ngắm và ngắm tay, huỷ Q, nạp đạn và mở bản đồ khi ngón kia đang giữ, mất màn hình, bảng Chỉnh nút, đủ 8 tướng, và 12 cỡ màn hình không có gì đè nhau. Chạy trên bản một tệp. Cần Playwright. Khoảng 30 giây. |
| `node tests/music.cjs` | Nhạc nền viết đủ phách, nốt trong tầm, bài nào game gọi cũng có. |
| `node tests/dungeon-online.cjs [thư mục ảnh]` | Hai cửa sổ trình duyệt cùng đi U Minh Địa Lao với hai đồng đội máy: vào phòng, bậc khó, gục và cứu, trùm, đọc nhật ký, xuống tầng, trang kết quả. Chạy trên bản một tệp. Cần Playwright. Khoảng 15 giây. |
| `node tests/tau.cjs` | Chuyến Tàu Bị Cướp Ba Lần: giữ bánh nguyên vẹn, bánh xẹp mà vẫn thắng, ăn vụng một trái thì bị phát hiện. Khoảng 2 giây. |
| `node tests/flight.cjs` | Chuyến Bay 07 từng phần: hình, người, manh mối gọi tên đều có thật; giường nằm được và không ai đứng lên trên, lúc báo động thì đang ở xa; bị bắt, nổ máy bay, cả đội gục, trả lời sai đều đi tiếp được; hai kết; tỉnh dậy phải hỏi mình đang ở đâu trước, phần sau mở đúng chỗ phần trước khép; tay không thì không bắn, không có chiêu, và chỉ cái thùng trên đảo mới cho vũ khí; việc nào cũng có dòng vì sao, manh mối nào cũng có câu giải thích, không chỗ nào hiện chữ Chương. Khoảng 15 giây. |
| `node tests/nhap-mon.cjs [số]` | Phần mở đầu không cần màn hình, theo tám tình huống trong tài liệu của chủ dự án: máy và một người chơi giả lập (chỉ bàn phím với chuột) đi hết cả bốn phần bằng cả hai màu súng, không có Út, cố tình bắn trượt, ngã ở từng gian, chơi tiếp từ mọi chỗ có thể đã nghỉ, hết giờ, bỏ qua cảnh; Út không kích hoạt gì trước Nam; và từng câu của kịch bản có trong game. Chạy một phần: `NHAPMON=may`. Khoảng hai phút, dùng 4 nhân. |
| `node tests/mo-dau.cjs [1\|2\|3\|lien] [số]` | Chuyến Xe Không Điểm Đến không cần màn hình: món nào cũng đi tới được, máy chơi trọn từng phần với cả hai vai, trả lời đúng và sai, đi một mình và đi hai người, rồi chơi tiếp từ mọi chỗ có thể đã nghỉ; lúc nào tay không, lúc nào có súng thì đúng thứ tự, và tay không thì không dùng được chiêu. `lien`: chơi liền cả ba phần, đồ và cờ của phần trước không được làm hỏng phần sau. |
| `node tests/mo-dau-online.cjs [thư mục ảnh]` | Hai người trong hai cửa sổ trình duyệt chơi Chuyến Xe Không Điểm Đến (`mo`): phòng chỉ có hai chỗ, mỗi người một vai, cả hai đọc cùng một câu, thấy cùng một việc, đi hết các phần rồi về quán. Chạy sau `bundle.cjs`. |
| `node tests/khach-san.cjs [khachsan\|dao6\|sang] [số]` | Khách sạn, hòn đảo và buổi sáng cuối của Chuyến Bay 07: món nào cũng đi tới được, giấy nào cũng có thật, đội 4 và 8 người qua mọi cửa mà không ai đứng chồng lên ai, núp trong tủ thì không bắn ra được, bốn người máy đi từ giường tới cuối, bị bắt rồi vẫn đi tiếp, bản lưu vừa giới hạn. `ORDER=4` cho bốn đội làm việc theo thứ tự xáo trộn, lúc nào cũng phải còn đường đi. Có thêm một người tò mò (`tests/to-mo.cjs`): với tới cái gì là xem cái đó trước rồi mới đi tiếp, để không câu nào làm truyện kẹt lại. Khoảng nửa phút. |
| `node .claude/skills/tank-rush-long-mystery/scripts/gio-choi.cjs dao` | Không phải test: tính một lần chơi đầu mất bao lâu cho ba kiểu người (chơi vội, chơi thường, xem kỹ), và bao lâu thì có một điều mới. |
| `node tests/arenas.cjs [việc:số người:lựa chọn…]` | Sàn đấu trùm: 180 vùng đất ngẫu nhiên có một lối vào và bít được, luật chờ người, kéo vào, gục, vào lại, mở cửa; rồi 13 chuyến do bot chơi với 1, 4, 8 người, không ai ra ngoài lúc khoá. Khoảng nửa phút. |
| `node tests/ties.cjs` | Mối nối giữa các việc và số người đi: 20 mối nối thành một khối, con dấu đỏ và giấy tím có thật trong chuyến, câu nhớ lại chỉ nói khi đã làm việc kia; rồi 15 việc chơi từ số người ít nhất tới 8, cả hai lựa chọn: không câu nào gọi sai một người hay nhiều người, không chỗ trống nào chưa điền. Khoảng một phút, dùng 4 nhân. |
| `node tests/trips.cjs [việc:số người…]` | Cả 17 chuyến của Hội chơi tới hết với một phòng 2 người, câu chuyện đi qua mạng đúng như game gửi: báo lỗi nếu chuyến không kết thúc, thua, có khung hình bị từ chối, hoặc khách thấy khác chủ phòng. Khoảng 20 giây. Ví dụ `node tests/trips.cjs tau:4 dao`; `ANSWER=1` chọn câu trả lời thứ hai. |
| `node tests/monkey.cjs [việc:phần…]` | Sáu kiểu người chơi không theo kịch bản (lang thang, đứng im, lục hết, làm ngược, lướt chữ, bỏ về giữa chừng) quậy từng chuyến, rồi chuyến vẫn phải kết thúc được. Báo lỗi nếu kẹt, đứng trong tường, tối quá lâu, câu nói còn lỗ. `LOI=nguoc,lao MANY=1,8 SEEDS=3` chọn kiểu, số người, số lần. |
| `node tests/trips-online.cjs [thư mục ảnh]` | Hai người trong hai cửa sổ trình duyệt đi một chuyến: mời từ cổng, đổi việc, cùng nghe thoại, bỏ phiếu, khách làm việc, trang kết, về phòng, truyện dài (cùng thức dậy, cùng xem vật chứng, sang phần sau, cả đội gục, trang kết). Chạy trên bản một tệp. Cần Playwright. Khoảng 40 giây. |
| `node tests/dungeon-run.cjs [số lượt] [--size 1-4] [--tier 0-8]` | Không phải test cân bằng cứng: bot đi trọn lượt. In tỉ lệ qua từng tầng, phút mỗi tầng, đau vì con gì, số lần gục và cứu. Báo lỗi nếu có lượt bị kẹt. |
| `node .claude/skills/tank-rush-dialogue/scripts/line-shots.cjs <thư mục> [việc…]` | Không phải test: chụp lại mọi lời thoại trong game, mỗi câu một tấm, đúng thứ tự, kèm tệp chữ. Cần Playwright. |
| `node .claude/skills/tank-rush-hud/scripts/hud-shots.cjs <thư mục> [cảnh] [--on=phone,pc]` | Không phải test: chụp màn hình trận ở sáu cỡ màn hình, mười cảnh. Cần Playwright. |
| `node .claude/skills/tank-rush-dungeon/scripts/dungeon-shots.cjs <thư mục> [cảnh]` | Không phải test: chụp Hầm Ngục theo cảnh, ví dụ `1fight:4 2boss:6 3plan`. Cần Playwright. |
| `node .claude/skills/tank-rush-identity/scripts/kill-source.cjs [số lượt] [--size 4]` | Không phải test: bot đi Hầm Ngục, in quái chết vì đòn của tướng, đồ tự đánh, độc và lửa, chông hay thùng nổ. Dùng để so trước và sau khi đổi lối chơi. |
| `node .claude/skills/tank-rush-boss/scripts/boss-report.cjs [số trận] [--boss nghe] [--tier 3]` | Không phải test: bot đấu từng trùm. In tỉ lệ thắng, số giây mỗi giai đoạn, số lần vỡ Thế. |
| `node .claude/skills/tank-rush-boss/scripts/boss-shots.cjs <thư mục> vua@hut nghe#3 phong-suoi` | Không phải test: chụp đúng khoảnh khắc của trùm, phòng lạ. Cần Playwright. |
| `node .claude/skills/tank-rush-camp/scripts/camp-shots.cjs <thư mục>` | Không phải test: chụp quán trọ. Cần Playwright. |
| `node .claude/skills/tank-rush-feel-audio/scripts/music-report.cjs [--wav=thư mục]` | Không phải test: đo độ to và hoà âm từng bài nhạc. Cần Playwright. |
| `node .claude/skills/tank-rush-visual-depth/scripts/skill-shots.cjs <thư mục> [tướng…] [--fire]` | Không phải test: chụp chiêu Q hoặc đòn đánh của từng tướng theo từng khung. Cần Playwright. |
| `node .claude/skills/tank-rush-visual-depth/scripts/fx-strip.cjs <ảnh.png> <hiệu ứng…> [--mode explore] [--grey]` | Không phải test: chụp một hiệu ứng (nổ, chém, dậm…) theo từng khung hình trên một tấm. Chạy trên bản một tệp. Cần Playwright. |
| `node .claude/skills/tank-rush-visual-depth/scripts/lamp-shots.cjs <thư mục> [tầng:hạt giống:phòng…] [--build bản-khác.html] [--plan]` | Không phải test: chụp các phòng Hầm Ngục như lúc chơi, không có HUD, để xem đèn, bóng, nước. `--build` chụp cùng căn phòng bằng một bản khác để so |
| `node build.mjs` | Đọc `dist/`, `worker/index.mjs` và `.openai/hosting.json`. Ghi `dist/server/index.js` cùng `dist/.openai/hosting.json`. |
| `node tests/worker.mjs` | Kiểm tra phản hồi tệp, cách tách hồ sơ và quy tắc bộ nhớ đệm bằng yêu cầu giả lập. Chạy sau bước build. |
| `node .claude/skills/tank-rush-props/scripts/house-rooms.cjs <ảnh.png> 1 1900 'tuoitho:*:0'` | Không phải test: vẽ các phòng trong nhà lên một tấm, vài giây, chưa cần dựng bản phát hành. Cùng thư mục: `house-things.cjs` (từng món đồ), `lands.cjs` (cả vùng đất kèm ô va chạm), `dungeon-rooms.cjs` (mọi phòng hầm), `sheet.py` (đồ vẽ bằng Python). Cần Playwright. |
| `node bundle.cjs Tank-Rush.html` | Xuất bản chơi dạng khách vào một tệp ở thư mục gốc. Có thể đổi đường dẫn đầu ra. |

**Không xóa toàn bộ `dist/` khi làm sạch bản build.** Thư mục này chứa mã gốc. Chỉ hai thư mục con `dist/server/` và `dist/.openai/` được tạo lại bởi bước build. Bản HTML trong `releases/` là ảnh chụp của lần bàn giao. Để cập nhật tệp đó sau khi sửa mã, chạy `node bundle.cjs releases/Tank-Rush.html`.

Để kiểm tra bản ZIP vừa giải nén trước khi sửa mã, dùng `sha256sum -c SHA256SUMS` trên Linux hoặc `shasum -a 256 -c SHA256SUMS` trên macOS. Danh mục bao gồm cả đầu ra build có trong ZIP. Sau khi clone từ GitHub, chạy build trước nếu thiếu hai thư mục con trong `.gitignore`. Chuyển đổi xuống dòng tự động của Git có thể làm thay đổi mã băm.

## Bố cục dự án

| Đường dẫn | Vai trò |
| --- | --- |
| `dist/index.html`, `dist/style.css` | Menu, giao diện trận, hộp thoại, bố cục máy tính và di động |
| `dist/app.js` | Nhập liệu, vòng lặp, âm thanh Web Audio, hồ sơ, quy trình phòng và dự đoán chuyển động |
| `dist/engine.js` | Bản đồ từng chế độ và địa hình, mê cung, bot, trạng thái, vật phẩm, va chạm và luật thắng |
| `dist/quests.js`, `dist/tale.js`, `dist/tales*.js`, `dist/hunts.js` | Hội Thợ Săn: danh sách việc, khung kể chuyện, kịch bản từng chuyến |
| `dist/saga.js`, `dist/flight.js`, `dist/flight-art.js` | Truyện dài nhiều phần; Chuyến Bay 07, phần 1–4: bản đồ, trùm, kịch bản, hình |
| `dist/school.js`, `dist/school-art.js` | Phần mở đầu của game, lần đầu vào Hội, và hình của nó |
| `dist/bus.js`, `dist/ward.js`, `dist/wharf.js`, `dist/bus-art.js` | Chuyến Xe Không Điểm Đến, phần 1–3, và hình của nó |
| `dist/explore.js`, `dist/explore-art.js`, `dist/hotel.js`, `dist/landing.js` | Nhà nhiều phòng hai lớp thời gian: phòng, khoá, túi đồ, giấy tờ, ổ số, người đi tuần, nói chuyện; Chuyến Bay 07 phần 5 (khách sạn), phần 6 tới 8 (hòn đảo, buổi sáng cuối cùng, hạ cánh) |
| `dist/trek.js`, `dist/hunt.js`, `dist/squads.js`, `dist/land.js`, `dist/places.js` | Luật và bản đồ của các chuyến |
| `dist/trek-art.js`, `dist/hunt-art.js`, `dist/light-art.js`, `dist/tale-ui.js` | Hình của các chuyến, khung thoại, hiệu ứng qua cổng |
| `dist/wire.js` | Đóng gói và kiểm tra dữ liệu của chuyến đi khi chơi qua mạng |
| `dist/dungeon.js`, `dist/dungeon-art.js` | Hầm Ngục: luật (phòng, quái, hàng xén, phòng lạ, cứu bạn, gói tin) và hình (camera, quái, vệt báo, HUD) |
| `dist/bosses.js`, `dist/prep.js`, `dist/boss-art.js`, `dist/room-art.js` | Sáu trùm; món ăn, bậc khó; hình của trùm và nền các phòng đặc biệt |
| `dist/journey.js`, `dist/camp.js`, `dist/camp-art.js`, `dist/camp-ui.js` | Quán trọ của Hội và mọi thứ giữ lại giữa các lượt |
| `dist/skill-art.js` | Đòn đánh và chiêu Q của tám tướng, vẽ bằng điểm ảnh: nhát chém, vệt đao, sét, vòng ngắm chỗ đáp |
| `dist/hud-art.js`, `dist/stick.svg` | Biểu tượng của nút đánh, chiêu Q, nạp đạn, bản đồ, bàn tay (vẽ bằng code, 24×24), bốn góc quanh địch đang bị tự ngắm, mũi tên của cần |
| `dist/music.js` | Nhạc nền viết bằng code |
| `dist/blast-art.js` | Vụ nổ, bụi, tia trúng đòn, khói và vết cháy, vẽ bằng điểm ảnh; mỗi thứ nổ ra đúng chất liệu của nó (thuốc nổ ra lửa, dậm chân ra bụi, trùm vỡ thành màu của nó) |
| `dist/fx-art.js` | Sáu hiệu ứng phát từ hình vẽ sẵn: lửa đuốc và chảo lửa, lửa đầu súng, đạn trúng tường, mở rương, xu xoay, quái nhỏ tan thành khói. Hình nằm ở `assets/sprites/hieu-ung-*.png`, làm bằng `node assets/art-src/hieu-ung/build.mjs` từ thư viện [pixelfx](https://github.com/patch-gg/pixelfx) (MIT, © 2026 Patch, có phần © 2026 Hugo Duprez) |
| `dist/lamp-art.js` | Ánh sáng trên người và vật: chảo lửa, đuốc vách, nấm phát sáng, nắng rọi; người sáng về phía đèn, bóng đổ theo dáng người, soi hình dưới vũng nước, phòng ấm lên khi thắp đèn ở đoạn mở đầu. Máy chậm thì tự bớt. Đèn trên nền nằm ở `dist/scenery.js`. Cách thêm đèn: `.claude/skills/tank-rush-light/SKILL.md` |
| `dist/skydive.js` | Cú nhảy dù nhìn thấy: độ cao và phối cảnh, dáng rơi sấp và dáng treo dưới dù của 8 tướng (ghép từ khung đứng của từng tướng, không đụng tới sheet) |
| `dist/scenery.js` | Hoạ sĩ nền: mặt đất, tường, nước, bụi cỏ, đồ trang trí, bóng đổ, máy bay, dù và mây, vẽ từng điểm ảnh theo dải màu. Chạy trong Worker, trang cấm Worker thì chạy trên luồng chính |
| `dist/render.js`, `dist/showcase.js` | Ghép nền, bụi, ánh sáng, đuốc, bóng mây, bản đồ nhỏ, vòng bo, hiệu ứng trong trận. Vẽ nhân vật từ sprite sheet cả trong trận lẫn màn hình chính |
| `dist/sprites.js`, `assets/sprites/` | Sprite sheet 42 px của Nam Súng Lục, Nữ Tiểu Liên và Lao Thủ, nhúng dạng data URI. Tệp PNG gốc và `manifest.json` nằm trong `assets/sprites/`. Tạo lại `dist/sprites.js` bằng `node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs` |
| `.claude/skills/` | Skill cho Claude Code, chia theo việc: vẽ nhân vật và hiệu ứng, đồ họa cảnh, viết code cho tướng, bản đồ, âm thanh và cảm giác đánh, chơi mạng, hiệu năng, giao diện, chiều sâu lối chơi, hiệu ứng và ánh sáng, cốt truyện, mạch truyện, lời thoại, vẽ tranh, vẽ người, kiểm thử, đưa game ra cho người chơi. Ba mươi lăm skill `tank-rush-*` viết riêng cho game này, phần còn lại lấy từ GitHub. Bảng chọn skill, nguồn và giấy phép: `.claude/skills/THIRD_PARTY.md` |
| `dist/network.js`, `dist/peerjs.min.js` | Giao thức phòng, chia đội, ghép trận 4v4 và thư viện WebRTC |
| `dist/*.png`, `dist/*.svg`, `dist/*.woff2` | Nền, logo, biểu tượng và phông chữ |
| `worker/index.mjs`, `.openai/hosting.json` | Worker nguồn và cấu hình Sites |
| `tests/` | Bộ kiểm thử (physics, audit, rooms, match, dungeon, worker, trình duyệt) và các công cụ đo, huấn luyện bot (train, tournament, balance, brawl, team, dungeon-run) |
| `prototypes/hoi-tho-san/` | Bản chơi thử của Hội Thợ Săn: thiết kế, số đo, công cụ. Phần chơi đã vào `dist/` |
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

- Phông chữ Lora (chữ in trên tờ nhiệm vụ hoá tím) nằm ở `assets/art-src/chuyen-di/font/`, giấy phép SIL Open Font License 1.1 trong `Lora-OFL.txt`. Chỉ dùng lúc vẽ hình, không nhúng vào game.
- PeerJS 1.5.5 đã có tại `dist/peerjs.min.js`, giấy phép MIT trong `dist/peerjs.LICENSE.txt`. PeerJS Cloud hỗ trợ kết nối giữa các mạng. Dịch vụ này cần Internet.
- Be Vietnam Pro từ `@fontsource/be-vietnam-pro` 5.3.1, trọng số 700 và 900, có các tập con Latin, Latin mở rộng và tiếng Việt. Giấy phép SIL OFL 1.1 trong `dist/font.LICENSE.txt`.
- Trình duyệt cần Canvas 2D, Web Audio, Pointer Events và WebRTC khi chơi trực tuyến. Bản chạy trên Sites dùng Worker ES module và Web Crypto. Không có cơ sở dữ liệu hay máy chủ Node cần khởi động.
- Giữ các thông báo giấy phép đi kèm khi phân phối. Dự án gốc chưa quy định giấy phép chung cho mã game và hình ảnh tự tạo.
