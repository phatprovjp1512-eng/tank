---
name: tank-rush-guild
description: Cầu nối cho Hội Thợ Săn, chế độ chính của Tank Rush, gồm bàn tiếp tân đọc việc trong ngày, cấp B A S và Bí Mật, số người tối thiểu, cổng dịch chuyển đổi màu, mười bảy chuyến đi có truyện (hộ tống, tìm đồ, săn trùm đất mở, cướp biển, giữ làng, đột nhập, đảo sinh tồn theo đội), khung kể chuyện, lựa chọn, và cách một chuyến đi qua mạng cho bạn bè cùng chơi. Nói rõ tệp nào giữ gì, luật của chủ dự án, cách thêm một chuyến, một người, một việc cần cả đội, công cụ chạy bot và chụp hình, bẫy đã dính. Dùng khi sửa hay thêm việc, chuyến đi, lời thoại, vùng đất, đồng đội máy trong chuyến, phiếu nhận, hoặc khi người dùng báo chuyến bị kẹt, dài, nhàm, khó hiểu, hay chơi cùng bạn bị lệch.
license: MIT
---

# Hội Thợ Săn

Vòng chơi: vào quán, chọn tướng → bàn **Cô Mận** đọc việc → nhận việc → đủ người → cổng sáng màu của cấp → chuyến đi có truyện và một lựa chọn → về Hội nhận phiếu, một món lên kệ. Sảnh và thứ giữ lại: `tank-rush-camp`. Chuyến U Minh Địa Lao là Hầm Ngục ba tầng: `tank-rush-dungeon`. Viết truyện dài, tỉnh dậy ở chỗ lạ, manh mối: `tank-rush-story`.

## 1. Luật của chủ dự án

- Có người đứng ở bàn đọc việc; việc hiện ra theo cấp. Cổng: B xanh lá, A xanh dương, S đỏ, bí mật tím.
- Số người tối thiểu: B 1 (việc đơn giản: hộ tống, tìm đồ…), A 2, S 4. Thiếu người thì chưa đi. Tối đa 8 (`Quests.PARTY`). Số đó phải **có lý do trong chuyến**: mỗi chuyến A, S có truyện có đoạn mỗi người một chỗ cùng lúc.
- Truyện phải đúng với đúng số người đang đi (mục 5b), và mọi việc dính vào nhau (`prototypes/hoi-tho-san/truyen/the-gioi.md`).
- Đường đi thì mở, **chỗ đánh trùm thì khoá**: trùm nào cũng đánh trong một khu kín, không ai chạy ra được, trùm cũng không. Phải có người trong truyện khoá nó, và có lý do (mục 5c). Không đợt quái theo phòng; chỉ U Minh Địa Lao giữ lối đó.
- Không phép thuật cho tướng. Không chép nhân vật, tên, hình của game khác; không ghi tên game khác trong game.
- Hình phải có chất liệu, không "nhựa": `tank-rush-material`.

## 2. Luật kể chuyện

- Một câu thoại tối đa hai câu ngắn, bấm một cái là qua. Thoại chặn màn hình chỉ có lúc an toàn; đang đánh thì nói vọng (`t.bark`).
- Mỗi việc rồi sẽ có truyện riêng, làm từng việc một (`tank-rush-story`). Việc `dao` đã xong.
- Mỗi chuyến một chỗ ngoặt, một lựa chọn. Không có câu đúng: chọn gì cũng được một thứ, mất một thứ. Lựa chọn đổi đoạn cuối, và Cô Mận nhắc lại khi về.
- Gục hết thì dậy ở chỗ nghỉ gần nhất (`d.rest`), không nghe lại từ đầu.
- Hai chuyến khác tên mà tay làm y như nhau thì bỏ một.

## 3. Mã nằm ở đâu

| Tệp trong `dist/` | Giữ |
| --- | --- |
| `quests.js` | `RANKS` (màu, tiền, số người), `LIST` (17 việc), `today()` (hai việc mỗi cấp một ngày), `SHARDS` (mảnh thư tím), `BACK` (lời chào khi về), `KEEP` (món trên kệ), `THREADS` (mối nối giữa hai việc) |
| `tale.js` | Khung kể chuyện: `say`, `ask`, `bark`, `goal`, `put`, `use`, `together`, `folk`, `walk`, `bar`. Không có màn hình |
| `saga.js` | Truyện dài nhiều phần: mí mắt, vật chứng, manh mối, sổ tay, đổi cấp, sang phần sau |
| `flight.js`, `flight-art.js` | Chuyến Bay 07 (việc `dao`), phần 1–4: ba bản đồ, trùm Người Soát Vé, hình |
| `explore.js`, `explore-art.js`, `hotel.js`, `landing.js` | Khu nhiều phòng để tự khám phá và Chuyến Bay 07 phần 5–8. Đọc skill `tank-rush-explore` |
| `childhood.js`, `school.js`, `gates.js` (và `-art.js` của từng tệp) | Phần mở đầu của game (`nhapmon`, `Quests.OPENING`), cũng là chỗ dạy chơi, chơi một mình: tuổi thơ (nhà `tuoitho`), phòng trọ và Kho Đồ Cũ (`nhatro`), chín gian Hầm Nhập Môn cấp E và Trạm Đèn (`nhapmon`), quán trọ, Bến Đò Chót và bậc Cửa II (`quandem`). Mỗi gian một việc, một ngọn đèn: `GIAN` dẫn vào, `THAP` thắp đèn, `SAU` là chuyện xảy ra sau khi đèn sáng; `COI` bọc quanh một cảnh để giữ X thì qua được khi đã xem. Lời và lối chơi là của chủ dự án (`kich-ban-mo-dau.md`, `ban-do-mo-dau.md`), `tests/nhap-mon.cjs` soát từng câu. Bảng phím: `t.lesson`/`t.learnt` trong `tale.js`, chữ ở `Tale.CARDS` |
| `duo.js` | Luật đánh riêng của mở đầu: máu, sát thương, Lướt, nạp đạn, thùng nổ chậm, và Út tự chơi. Gắn vào đúng chuyến này (`d.rules`, `d.weigh`, `d.mate`, `d.slowFuse`), không đổi Nam và Nữ ở chỗ khác. Đặt tên móc mới thì `grep` trong `dungeon.js`, `trek.js`, `hunt.js` trước: từng đè lên `judge` làm hỏng huy chương trùm |
| `bus.js`, `ward.js`, `wharf.js`, `bus-art.js` | Chuyến Xe Không Điểm Đến (`mo`, `Quests.NIGHT`): thử thách kinh dị, giải đố **nhận ở bàn Cô Mận như mọi việc**, thẻ hiện sau ba việc (`Quests.dark`), vào bằng cổng: `openDungeon` thấy việc có `pair` thì mở `openOpening` (chọn vai, tên), rồi `stepThrough`. Truyện đáng sợ viết thêm về sau cũng vào theo lối này, đừng tự bật lên. Việc có `pair` thì không đếm đủ người ở cổng (`Quests.needOf` là 1). Cả hai truyện nằm trong `Quests.PAIR`, không nằm trong `LIST`. Nút vào mở đầu, nút bỏ qua, chơi lại ở `app.js` (`G.mo`: chưa có gì, `bo` là bỏ qua, `xong`). Hai người chơi là hai anh em, `t.cast` cho biết ai là Anh Hai, ai là Út; người kia do máy chơi. Tên người chơi đặt: `Tale.called(p)`; tên người lạ trước lúc làm quen: `t.mask`; tay không: `bare` của ngôi nhà trong `Explore.house`. Bài thử: `tests/roi.cjs`, `tests/mo-dau.cjs`, `tests/mo-dau-online.cjs`, `tests/inn.cjs --only=opening` |
| `tales.js`, `tales-light.js`, `hunts.js` | Kịch bản: mỗi chuyến một hàm sinh `S.<id> = function* (t, d)`, đọc từ trên xuống |
| `trek.js` | Luật chuyến có truyện: người và vật cần giữ (`protect`), đợt quái ở một chỗ (`wave`), quái sống sẵn (`live`), lính canh nhìn thấy (`guard`), nấm nảy (`pad`), chỗ nghỉ (`rest`) |
| `hunt.js` | Đi săn: quái ngủ, đi bầy, dấu vết dẫn tới ổ trùm. Luật sàn đấu khoá kín cho mọi chuyến (mục 5c) |
| `squads.js` | Đảo chơi theo năm đội (đội mình 4–8 người): nhảy chung, pháo hiệu gọi về, xếp hạng đội. Đồng đội máy đi theo người dẫn đầu, đứng sát quá thì nhường đường (khỏi bịt khe hẹp); người dẫn đầu gục thì người còn đứng được giao chỗ phải tới và làm tiếp |
| `land.js`, `places.js` | Vùng đất. `places.js` vẽ tay từng nơi, đặt tên điểm trong `points`; kịch bản đọc `d.pt.<tên>` |
| `trek-art.js`, `hunt-art.js`, `light-art.js` | Hình |
| `tale-ui.js` | Khung thoại, câu trả lời, ánh sáng khi qua cổng |
| `wire.js` | Một chuyến đi qua mạng (mục 5) |
| `camp-ui.js` (`desk`, `sheet`, `party`, `levels`, `spoils`), `app.js` | Bảng việc, thẻ việc, cổng, phiếu nhận; `tripOf`, `bankTrip`, `tripResult` |

Hình người và vật: `python3 -B assets/art-src/chuyen-di/build.py`, rồi `embed_sprites.mjs`.

Lưu ở `localStorage`: `rush-san` (việc đang nhận, đã làm hôm nay, mảnh thư, đã chọn gì). Đồng Cổ, mục tiêu, trùm đã hạ ở `rush-hanhtrinh`; mọi chuyến trừ Hầm Ngục cộng vào đó bằng `Journey.stroll`.

## 4. Thêm một chuyến

1. Viết một trang: câu hỏi của chuyến, tay làm gì khác các chuyến kia, chỗ ngoặt, hai lựa chọn. Chưa trả lời được thì chưa viết mã.
2. `quests.js`: một dòng trong `LIST`; `BACK` cho từng lựa chọn, `KEEP`, ít nhất một dòng `THREADS`.
3. `places.js`: một hàm trong `MAKE`, đặt tên các điểm. Kiểm bằng `check-places.cjs`.
4. `tales.js`: `S.<id>`. Kết bằng `t.end(chữ, lựa chọn)`. Chỗ nào người chơi phải bấm thì `main: true` để đồng đội máy và bài thử biết làm.
5. Việc cần cả đội: `yield* t.together('Quay tời', [chỗ1, chỗ2], …)`. Ai gục thì khỏi chờ; máy tự vào chỗ và chừa chỗ gần người chơi nhất.
6. Vật mới có trạng thái: qua `d.thing(...)`; chỉ đặt số, chữ ngắn, đúng/sai trên nó thì tự đi qua mạng.
7. Chạy mục 6, xem hình ở máy tính và điện thoại, thêm vào `README.md`.

**Nhiều người chơi thật.** Kịch bản không được hỏi "người chơi" là ai:

- `t.people()` là những người thật, `t.heroes()` cả đội, `t.me` là người đầu tiên (chủ phòng). Ở gần thì dùng `t.near(chỗ, tầm)`: ai trong đội cũng tính.
- **Không chỉ đường.** `t.goal` chỉ hiện chữ; điểm kèm theo là cho bot. Trên đất không có vòng tròn, mép màn hình không có mũi tên. Vật dùng được tự viền vàng khi có người tới gần (`lit`), chỗ phải cùng đứng là hai dấu chân. Chi tiết: `tank-rush-room-puzzle`.
- Phòng có ghế, tủ, giường thì cho bạn máy tìm đường bằng `Trek.leg`, không phải `Engine.kit.waypoint` (đường tính theo ô lớn, kẹt ở chân ghế). Đứng lọt vào khe sau mấy cái thùng, nơi ô nào quanh đó cũng bị chiếm, thì `Hunt.nook` dò từng bước nhỏ tới ô trống gần nhất; `tests/mo-dau.cjs` thử mọi khe trong ba khu của Chuyến Xe.
- Bấm một vật thì `q.by` là người bấm. Hai người cùng làm một việc thì nhanh gấp đôi.
- Lời gọi một người hay nhiều người: mục 5b.

## 5. Đi cùng bạn qua mạng

Chủ phòng chơi chuyến đi, khách chỉ thấy. Phòng: `net.setQuest`, `net.setCrew` (thêm bao nhiêu máy), `net.crewNow` (máy lấp cho đủ cấp), `net.reopen` (xong chuyến về lại phòng).

- `Wire.rows(state)` đổi câu chuyện và mọi vật thành bảng `{tên: giá trị}`. Mỗi khách chỉ nhận hàng nào đổi so với lần gửi trước (`scene` trong gói `state`). Xe trâu, mười người, bốn mươi vật đứng yên thì gần như không tốn gì: trung bình 2–5 KB một khung, kể cả đảo hai mươi người.
- Người chơi: ô nào đang trống (0, không, rỗng) thì `Wire.slim` không gửi, khách tự điền lại bằng `Wire.fatten` (`BLANK` trong `wire.js`). Tám người: 5 KB một khung thay vì 8 KB. Thêm trường mới mà bình thường bằng 0 thì thêm vào `BLANK`.
- Khách bấm E, nghe xong, chọn câu: gói `act` (`use`, `go`, `pick`) kèm số thứ tự của câu, nên bấm trễ không làm lướt câu sau.
- Một câu chờ mọi người bấm, tối đa `Tale.GRACE` (7 giây) từ người đầu tiên. Lựa chọn: nhiều phiếu nhất, bằng phiếu thì theo chủ phòng (người đứng ra nói chính).
- Khách kiểm từng hàng (`READ` trong `wire.js`): số có chặn, chữ có hạn, không cho thẻ HTML. Một hàng sai thì bỏ cả khung.

**Thêm một trường vào câu chuyện (`t.v`)**: ghi ở `rows`, kiểm ở `READ`, đặt lại ở `Scene.fill`. Quên một chỗ là khách không thấy; quên kiểm là khách đứng hình. `tests/trips.cjs` so hai bên.

## 5b. Đi mấy người thì truyện là của bấy nhiêu người

Mọi câu nói, mục tiêu, ghi chú, câu trả lời, chữ trên nút đều chạy qua `t.fill`:

| Viết | Một người | Sáu người |
| --- | --- | --- |
| `{bạn\|mấy bạn}` | bạn | mấy bạn |
| `{n}` `{N}` `{#}` | một, Một, 1 | sáu, Sáu, 6 |
| `t.so(k)`, `t.So(k)` | chữ của một số khác (người dư, khách còn lại) | |

Không lồng được: trong `{…\|…}` không có `{n}`; cần thì ghép bằng `t.so(t.many)`.

- **Ai nói.** `t.say('toi', …)`: người vừa bấm; chưa ai bấm thì là ý nghĩ của mỗi người. `t.say('ban', …)`: những người còn lại, thay phiên nhau; đi một mình thì tự nói. `t.names()`: "An, Bình và 3 người nữa".
- **Chỗ đứng.** `t.spread([chỗ…], {wide})` chia đủ chỗ cho mọi người. `t.together` chờ đúng số người còn đứng được; đông hơn số chỗ thì người dư làm việc khác (`crew` ở `t.put`: máy rảnh tay tự tới làm phụ).
- **Quái.** `d.wave` tự tăng theo số người. Mỗi người đúng một con (cái bóng của chính mình) thì `{exact: true, each}`.
- **Trùm mang mặt đội mình**: `m.faces = t.party.map(p => p.tankId)` (Bóng Chủ).
- Đông người thì đổi **câu hỏi**, không chỉ đổi con số: xem Chuyến 07, thuyền bốn chỗ.

**Nhớ việc đã làm.** `t.past('nhot')` trả về lựa chọn lần đó (hay `''`), theo hành trình của chủ phòng. Chỉ để **thêm** một câu. Việc săn thì khai `back: ['nhot', 'ban', 'câu']` trong `hunts.js`. Giấy tím: `yield* t.purple('câu ở mặt trước')`, mặt sau tự nối theo số mảnh đã có.

## 5c. Sàn đấu trùm

Chủ dự án muốn: đánh trùm là bị nhốt trong một vùng, cửa khoá hết, không chạy loạn; và truyện phải giải thích được vì sao. Cướp biển thì chỉ đánh trên chiếc tàu đó.

| Chuyến | Chỗ đánh | Ai khoá, khoá bằng gì | Vì sao |
| --- | --- | --- | --- |
| `tau` | tàu Cá Nóc | Phó Nhì (hay Cá Nóc) cho rút ván | tấm bản đồ không được rời tàu; dưới là biển |
| `nhot` | Cung Vua Nhớt | Lão Nấu Mứt, hay chính Vua Nhớt, tuỳ câu trả lời | sổng một con là thiếu một hũ / chưa trả con thì chưa được ra |
| `xe` | Bến Đá | Khách Áo Xám sai khoá cổng bến | giữ con nghê lại; Nghê Mẹ nhảy qua cổng, thế là bị nhốt chung |
| `lang` | Rìa Rừng Tây | Trưởng Làng đẩy xe chặn đường | không cho nó vô làng. Đội ở ngoài với nó |
| `phu` | Sân Trước | Bá Hộ sai đóng cổng | đang cầm cuốn sổ nợ trên tay |
| `guong` | Mặt Gương | gương khép | gặp cái bóng của mình xong mới về được |
| `dao` phần 4 | Chân Tháp | Người Soát Vé hạ thanh chắn số 4 | "Cửa đã đóng. Mời quý khách ổn định chỗ ngồi." |
| `vua` | Vũng Nhớt Lớn | Vua Nhớt nhả nhớt bít lối | bầy con đang ở ngoài, không cho chạy vào |
| `nhen` | Vòm Tơ | Bà Chúa Tơ giăng tơ | để hở là sương vào chỗ dê ngủ |
| `cua` | Bãi Đá Rỗng | cua kéo đá bít cửa | nó đang kiếm chỗ ở, như con ốc đóng nắp |
| `lo` | Lò Không Tắt | cát chảy thành kính | ông nóng quá, nguội xuống thì mới ra được |
| `nghe` | Sân Cổng Đổ | Nghê Đá dựng cổng lại | đã vào thì trả lời xong mới được ra |
| `tuong` | Sân Đền | Tướng Quân đóng cổng đền | không để thứ ở dưới theo ai ra ngoài |

**Luật** (`hunt.js`, từ `arm` tới `stepRing`; `trek.js` thêm người đi theo):

- `plan.ring = {doors, at, out, look}` do `land.js` hay `places.js` khai: số cửa trong `plan.doors`, giữa sân, chỗ đứng trước cửa. Vẽ tay thì `Board.yard(...)` rào sẵn một sân hai lớp đá.
- Trong chuyến có truyện: `yield* t.seal('ai', 'câu')`. Người đầu tiên vào thì chờ người tới trễ, tối đa `HUNT.late` (8 giây), rồi khoá và kéo ai còn ngoài vào. Đi săn thì khoá ngay lúc trùm thấy mình; câu giải thích nằm ở `shut` trong `hunts.js`.
- Đang khoá thì mọi ô ngoài sân coi như tường (`cells`): không ai đi, nhảy, đáp hay hiện ra ở đó được. Lỡ văng ra thì được kéo vào.
- Cả đội gục: cửa mở, dậy ngay trước cửa, trùm về giữa sân chờ và giữ số máu còn lại (hồi 10 %). Vào lại thì khoá lại. `d.onWipe` để ai đó nói một câu.
- Hạ xong: `d.unlock()`. Trùm chịu thua chứ không chết thì kịch bản phải tự gọi.
- Đất có thể đổi trước khi khoá (tàu cập vào, cổng mở): `lock` đo lại sân mỗi lần.

**Hình** (`GATES` trong `hunt-art.js`, tranh ở `assets/art-src/chuyen-di/gates.py`): cửa mọc lên từ đất trong nửa giây, một dòng chữ, bụi và tiếng riêng. Máy quay không ra khỏi sân, bản đồ nhỏ phóng vào sân, cửa tô đỏ. Sân mới cần: một hàng trong `GATES`, hai hình `chan_<look>0/1`.

Sân đi săn rộng khoảng 21 × 13 ô: đứng giữa thì thấy gần hết, vẫn đủ chỗ né. Nhỏ hơn 100 ô là chật với đội tám người.

## 6. Đo và xem

```bash
node tests/arenas.cjs
```

Mọi sàn đấu: 180 vùng đất ngẫu nhiên có đúng một lối vào và bít được; luật chờ, kéo vào, gục, vào lại; rồi từng chuyến do bot chơi, không ai và không con gì ra ngoài lúc khoá. Dưới một phút. `node tests/arenas.cjs lang:4:1` cho một chuyến (việc:số người:lựa chọn).

```bash
node tests/ties.cjs
```

Mối nối, giấy tím, câu nhớ lại, và 15 việc từ số người ít nhất tới 8 với cả hai lựa chọn. Sửa một câu thoại là chạy bài này.

```bash
node tests/trips.cjs
```

Cả 17 chuyến, hai người, qua mạng, 25 giây. `node tests/trips.cjs tau:4 dao` cho riêng từng chuyến, `ANSWER=1` cho nhánh kia. Sau khi `bundle.cjs`: `node tests/trips-online.cjs` là hai cửa sổ trình duyệt thật.

```bash
node .claude/skills/tank-rush-guild/scripts/trip-bots.cjs tau 2 6 r v
```

Bot chơi một chuyến nhiều lượt: thắng thua, bao lâu, đi qua những mục tiêu nào. `STUCK=1` nói ai đứng mãi ở đâu. Truyện dài: `story-bots.cjs dao all 1 v` (`SIZE=8` cho đội tám). Làm như đã xong việc khác: `PAST=nhot:tra,xe:mo` hoặc `PAST=all`; đã có mảnh giấy tím: `PIECES=nhot,xe`.

```bash
node .claude/skills/tank-rush-guild/scripts/check-places.cjs
```

Mọi điểm có tên có đi tới được không. Sáu điểm bên kia sông ở Xứ Nhớt phải nhảy nấm nên luôn bị nêu tên.

```bash
node .claude/skills/tank-rush-guild/scripts/trip-shots.cjs /tmp/hoi board portal:tau trip:tau:open,ask,60,end trip:vua:1,+cua,+khoa
```

Chụp qua nút thật. `PARTY=8` cho đội tám, cảnh `ties` là Sổ mối nối. `--phone`, `--tall` cho điện thoại. `--bare` chỉ chụp khung cảnh, gấp đôi cỡ, không chữ và bảng, để làm tranh minh hoạ. Trong danh sách: `~chữ` là dừng khi có ai nói câu đó, `*6x1.5` là sáu hình cách nhau một giây rưỡi trong lúc bot vẫn chơi (cảnh rượt đuổi, báo động), `@tên` đưa cả đội tới một điểm của bản đồ, `^chữ` đưa cả đội tới chỗ có nút mang chữ đó (các chỗ khác đóng lại). Nhớ `bundle.cjs` trước: chụp từ `releases/Tank-Rush.html`. Câu không bao giờ tới thì chụp trang kết quả.

Mốc thời gian từng chuyến (bot): `prototypes/hoi-tho-san/THIET-KE.md`.

## 7. Bẫy đã dính

- Đứng im giữa hai mục tiêu: đồng đội máy phân vân khi không có người dẫn. `follow` phải giữ một mục tiêu tới khi xong.
- Đất mở có phòng với toạ độ âm, `plan.view` trống: `Dungeon.valid` phải cho qua, nếu không khách đứng hình ngay khung đầu.
- `t.also` chạy song song: việc nào trong đó hỏi `d.floor`, `s.phase` phải tự dừng khi chuyến kết thúc.
- Số trong câu mục tiêu đổi mỗi khung thì tiếng "việc mới" kêu liên tục: chữ đổi liên tục để ở `t.note`, không ở `t.goal`.
- Ai cũng nằm xuống, ngồi xuống được một món đồ: `bunks` trong `flight.js` (giường). Đồ là đồ: đứng lên trên thì bị đẩy ra; `open` thì bước vào chỗ trống là nằm; đẩy phím một lúc mới ngồi dậy. Lúc đang nằm hay ngồi thì `flight-art.js` vẽ người **bên trong** món đồ (`sleeper`, `sitter`) và `this.abed` tắt hình đứng, đừng vẽ người đứng chồng lên giường.
- `v.busy` là danh sách `[{i, x, y, p}]` (mỗi người một đôi tay), không phải một vật.
- Chuyến có truyện chỉ kết khi gọi `t.close(…)` rồi `d.finish('thang')`, hoặc mở cổng `d.openGate`. Quên là đứng mãi ở cảnh cuối.
- Bài thử nào vào thẳng quán phải đặt `mo: 'bo'` trong `rush-san`, nếu không phần mở đầu hiện ra che mất.
- Túi `t.bag.x` đi theo sang phần sau. Cờ `het` của phần trước còn trong túi thì `h.run()` phần sau dừng ngay, cả đội đứng im. Chuyến Xe Không Điểm Đến dọn túi bằng `Opening.carry(t, 'phan2')` ở đầu mỗi phần; truyện mới nhiều phần cũng phải dọn, và phải có bài thử chơi **liền** mọi phần (`node tests/mo-dau.cjs lien`), không chỉ từng phần.
- Dấu mới trên nền (`d.marks`) phải thêm tên vào `MARKS` trong `dungeon.js`, trường mới của `t.v` phải có giá trị chữ rỗng khi chưa dùng (`wire.js`). Thiếu thì chơi một mình vẫn đúng, còn bạn bè đứng hình. `node tests/trips.cjs mo:2` và `node tests/mo-dau-online.cjs` bắt được.
- Việc dành cho đúng hai người đặt `pair: ['red', 'green']` (hai tướng của hai vai) trong `quests.js`: phòng chỉ mở hai chỗ, không mời thợ săn máy.
- Vịt trong ruộng, vật giấu: bot không tự tìm, bài thử phải dắt người tới.
- `t.together` không được chờ mãi một thợ săn máy: đứng đủ một nửa chỗ quá `Tale.PATIENCE` giây thì bớt một người (đi một mình với ba máy thì chờ gấp đôi). `TIES=caught node tests/ties.cjs` giữ chân một máy lại và đòi việc vẫn xong.
- Công cụ thử chơi đặt `t.lean` **một lần** cho mỗi câu hỏi. Đặt lại từng khung hình là bắt người chơi chọn sai hoài, trông như bị kẹt mà không phải.
