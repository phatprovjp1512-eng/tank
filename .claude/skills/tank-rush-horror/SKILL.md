---
name: tank-rush-horror
description: Cầu nối cho cảnh rùng rợn và cú hù (jump scare) trong Tank Rush - lỗ cửa phòng số 4, Kẻ Nhại bắt ở y viện, mặt người ngoài kính xe, nằm liệt trên giường, tắt đèn, Người Soát Vé đi tìm. Gồm điều các game kinh dị lớn làm (có nguồn), nhịp từng khung một phần trăm giây, tắt hết tiếng trước cú thét, tiếng thét thô ráp, hình đổi lúc không ai nhìn, giới hạn, cách phạt để lời dặn có nghĩa, bảng SCARES trong saga.js và công cụ chụp từng khung, đo tiếng. Dùng khi thêm hay sửa một cảnh sợ, khi người dùng nói chẳng đáng sợ gì, hoặc khi một mối đe doạ nói mà không làm.
---

# Sợ, và sợ cho thật

Chủ dự án: "cho nó jump scare bùm 1 cái kinh dị đi… chứ nói vậy trông chẳng đáng sợ gì", rồi "vẽ ảnh 3D đáng sợ như cũ đi, làm sao thật đáng sợ, tham khảo các game lớn làm như thế nào". Bài học: **không kể nỗi sợ bằng lời**. Cho thấy, cho nghe, rồi để nhân vật phản ứng.

## 1. Các game lớn làm gì, và mình lấy gì

| Họ làm | Nguồn | Ở đây |
| --- | --- | --- |
| Outlast kéo căng tới khi người chơi gần như muốn nó xảy ra, rồi mới đánh. Người làm Amnesia: mối đe doạ mới là phần chính, cú hù chỉ là một chút gia vị | [người làm game kinh dị nói về jump scare](https://www.pcgamer.com/uk/what-horror-game-creators-think-about-jump-scares) | Trước mỗi cú có 0,7–3 giây không có gì xảy ra |
| Thả lỏng, không hù, rồi vài giây sau mới hù | [nhịp căng trong game kinh dị](https://gamedev.net/blogs/entry/2274395-how-to-use-pacing-and-build-tension-in-a-horror-game) | "Có một ngọn đèn, mà không thấy ai hết." Rồi vành mũ mới nhổm lên |
| P.T.: nó ở đó từ đầu, sau lưng, mà mình không biết; hành lang y cũ mà sai một chỗ | [thứ đáng sợ nhất trong P.T.](https://kotaku.com/the-scariest-thing-in-p-t-was-following-you-all-along-1837985295), [phân tích](https://press-start.gla.ac.uk/press-start/article/view/121) | Vành mũ có sẵn trong hình lỗ cửa. Hình đang cầm tự đổi sau 2,4 giây (`TURNS`), không tiếng, không ai nhắc |
| Five Nights at Freddy's: im rồi ồn đột ngột, lao thẳng vào máy quay làm mắt phải chỉnh tiêu cự; lặp nhiều thì chán | [tâm lý của jump scare](https://withaterriblefate.com/2017/01/09/from-pax-aus-the-psychology-and-neuroscience-of-jump-scares/) | Bốn khung lao tới, mỗi khung to hơn một lần rưỡi, miệng vẫn khâu kín, rồi rơi liền một mạch vào hốc mắt. Bị bắt lần hai thì chuỗi ngắn lại (`nhaigan`) |
| Tiếng thét làm người ta sợ vì **thô**: to nhỏ rung 30–150 lần mỗi giây, đánh thẳng vào vùng báo nguy của não | [nghiên cứu năm 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4562283) | `scream()` trong `app.js` gãy khoảng 70 lần mỗi giây |
| Đạo diễn Alan Wake 2 tự nhận đã hù hơi nhiều | [phỏng vấn](https://gamesradar.com/games/survival-horror/alan-wake-2-overdid-it-a-little-bit-with-its-jump-scares-admits-game-director-kyle-rowley) | Mỗi phần truyện nhiều nhất **một** cú |

## 2. Giới hạn

- Không máu, không vết thương, không ai bị hành hạ. Sợ bằng mặt người sai một chỗ, sự im lặng, sự lịch sự, con số sai (hình vẽ: `tank-rush-horror-art`).
- Mỗi phần một cú. Cú thứ hai cùng kiểu là hết sợ và thành phiền.
- Không nháy sáng liên tục (dưới ba lần sáng tối mỗi giây). Máy đặt "giảm chuyển động" thì không lao, không rung, không thét: khung đứng yên cuối cùng đậm dần lên, tiếng trầm và nhỏ.
- Không khoá người chơi trong bóng tối quá 5 giây mà không có tiếng hay chữ.

## 3. Nhịp của một cú hù

Ví dụ là lỗ cửa ở Phòng Số 4 (`lomat`).

| Bước | Trong game | Vì sao |
| --- | --- | --- |
| 1. Bình thường | Điền phiếu góp ý, đùa vài câu | Có bình thường thì mới có bất thường |
| 2. Một thứ nhỏ sai | Đèn tắt, "Chuyện gì xảy ra vậy?" | Biết là có chuyện, chưa biết chuyện gì |
| 3. Tiếng động vô hại, hai nhịp | Tiếng dép gần dần rồi im | Hướng tai và mắt vào một chỗ. Chỗ im mới là chỗ sợ |
| 4. Tự tay làm | Người chơi tự bấm "Nhìn qua lỗ cửa" | Tự ghé mắt vào thì sợ gấp đôi bị ép xem |
| 5. Không có gì | "…mà không thấy ai hết." | Thả lỏng |
| 6. Thứ có sẵn trong hình cử động | Vành mũ nhổm lên, chậm, 1,5 giây | Hoá ra nó đứng đó nãy giờ |
| 7. Tối, tắt hết tiếng, cả nhạc | 0,6 giây | Tai tự căng ra để nghe |
| 8. Chưa hiểu mình đang nhìn gì | Một mảng da nhợt lấp kín lỗ cửa, 1,1 giây, hình từ từ lớn lên | Người chơi ghé sát vào để coi. Đó là lúc đánh |
| 9. Đánh | Mí mắt mở, con mắt choán màn hình; tiếng thét **đúng khung đó** | Lệch 0,1 giây là hỏng |
| 10. Nó còn sống | Mắt liếc phải, liếc trái, tìm ra mình, rồi **con ngươi nở to** (`matno`) | Hình đứng yên thì hết sợ sau nửa giây. Con ngươi nở là nó vừa thấy mồi |
| 11. Nó chớp mắt, tối, ù tai | 0,3 giây, còn dư ảnh mờ của con mắt trong bóng tối (`AFTER`) | Không cho xem kỹ, mà nhắm mắt lại vẫn thấy |
| 12. Bật lùi | **Chỉ người đang nhìn** bị hất ra, rơi xuống sàn, run. Mấy người kia quay lại | Ai thấy thì người đó sợ |
| 13. Lời đe doạ nhỏ nhẹ | "Lát nữa tôi sẽ quay lại kiểm tra." rồi *cạch* | Lịch sự đáng sợ hơn la hét |

Bỏ bước 5 tới 8 thì còn lại một tấm hình to đột ngột: giật mình mà không sợ.

Cú hù phải có **chuyện xảy ra trong hình**, không phải một tấm phóng to. Ở kính xe (`kinh`): một bóng đầu nghiêng hiện rồi mất (`kinh1`), có gì cọ nhẹ lên kính, rồi thấy một người treo **nhỏ xíu, xa tít trong sương, đúng chỗ khuôn mặt sắp hiện ra** (`kinhxa`); người đó mở mắt (`kinhxa2`), và mặt đã áp vào kính (`kinh2`). Cái đầu trượt xuống kính, đung đưa (`kinh3`, `matkinh`, kiểu `'lac'`), mắt trắng dã; tới lúc nhân vật nói "Mắt ông ấy vẫn còn mở" thì tròng mắt quay lại nhìn mình (`matkinh2`).

Sợ mà **không** hù cũng phải có: nằm liệt trên giường, chớp mắt một cái thì cửa đã mở và có người đứng đó (`namim2`), chớp cái nữa thì hắn đã cúi sát mặt mình, nói rất lịch sự (`namim3`). Không có tiếng thét nào ở đó.

**Năm thứ làm một cú hù "đã" hơn** (thêm sau khi chủ dự án nói "cũng tốt rồi, nhưng tốt thêm xíu nữa đi"):

1. **Cho cái để nhìn, đúng chỗ nó sắp tới.** Nhỏ, xa, mờ, hơi sai. Mắt người chơi đã nằm sẵn ở đó và đang chỉnh nét vào đó.
2. **Máy quay ghé vào** (`'gan'`): hình lớn dần, chậm rồi nhanh, bốn góc tối lại. Đừng để hình chờ đứng yên.
3. **Mỗi cú căng một kiểu khác nhau**: lỗ cửa im hẳn, y viện nghe tim mình đập (`tim`), kính xe có tiếng cọ (`cokinh`). Dùng một kiểu cho cả ba thì cú thứ hai đã đoán được.
4. **Chuyển động có đà, không giật từng tấm**: khung sau bắt đầu đúng cỡ khung trước kết thúc. Lao tới rồi khựng lại nửa giây cho thấy mặt, rồi mới rơi vào (`'vao'`). Vật nặng treo lơ lửng thì đung đưa (`'lac'`), đừng rung.
5. **Vây lấy người chơi**: hai tiếng thét, mỗi tai một tiếng, lệch giọng và lệch 13 phần nghìn giây; điện thoại rung theo nhịp tim rồi rung mạnh lúc bị đánh; tối rồi vẫn còn dư ảnh.

## 4. Đe doạ thì phải làm

Một luật in trên giấy mà phạm vào không sao thì tờ giấy vô nghĩa. Chủ dự án bắt đúng chỗ này với tách trà.

- Mỗi lời dặn trong truyện phải trả lời được: **không nghe thì mất gì?** Mất thứ người chơi đang giữ và thấy được, không phải một con số kín.
- Uống trà: bốn trang sổ tay trắng trơn, ngủ mất chuyến bay đầu (nghe tiếng nổ mà mắt mở không lên), máu còn 60%, đồng hồ còn 24 phút thay vì 35, thỉnh thoảng sụp mí mắt. Không thua ngay: vẫn chơi tiếp được, chỉ khổ hơn, và nhân vật tự nói "Tại tách trà".
- Kẻ đi tìm thì **đi tìm thật**: Người Soát Vé dừng từng hàng ghế, thiếu ai thì gọi "Thiếu một vé. Để tôi đi tìm", vào buồng lái, vào khoang hàng. Chỗ nào người chơi trốn được thì chỗ đó hắn phải biết ghé.
- Trốn phải có cách: nấp sau xe đẩy, sau thùng hàng, về ghế kịp. Bị bắt lần đầu vé bị bấm một lỗ (`VÉ BỊ BẤM 1/3`), lần ba mới ngủ. Hình phạt lạ thì **đếm ra cho thấy** còn mấy lần, và nói thẳng chuyện gì sẽ xảy ra.
- Mất đồ thì phải **thấy nó mất**: thanh sắt rớt, kêu keng, nằm trên sàn, rồi kẻ đuổi theo nhặt đi. Chỉ kể lại bằng lời là người chơi tưởng game quên.
- Chữ hiện dần trên giấy đang cầm (`phieumo`, `TaleUI.hold`) đáng sợ hơn bảo người ta "lật mặt sau": cầm tờ giấy thì ai cũng lật xem trước rồi.

## 5. Lệnh có sẵn

- **Cú hù**: một hàng trong `SCARES` (`dist/saga.js`), mỗi khung là `[tên hình, giây, tiếng, kiểu, [từ cỡ, tới cỡ]]`. Kiểu: `'lo'` nhìn qua lỗ, `'gan'` ghé vào nhìn, `'lao'` lao tới, `'rung'` ở lại mà rung, `'vao'` rơi vào trong, `'lac'` treo và đung đưa. Hai số cuối chỉ dùng cho `'gan'`, `'vao'`, `'lo'`. Muốn rơi vào đúng chỗ thì ghi `EYE[tên] = [cột, hàng]` trong `tale-ui.js`. Trong truyện chỉ gọi `yield* t.scare('lomat')`. Mỗi máy tự chạy theo tên, nên chơi mạng không lệch. `tests/flight.cjs` bắt hàng nào không có lúc im trước cú đánh, cú nào kéo dài quá 1,7 giây, khung nào không có hình.
- Tiếng: `tatca` (tắt hết, cả nhạc), `nhomlen` (vành mũ cọ cửa), `rangchi` (chỉ căng ra), `tim` (tim mình đập), `cokinh` (cọ lên kính): ba tiếng này nghe được giữa lúc im; `giatminh` (thét), `dapkinh` (đập kính), `truotkinh` (mặt trượt xuống kính), `utai` (ù tai). Mọi tiếng đi qua `desk` trong `app.js`, nhờ vậy mới tắt được một lần.
- **Hình tự đổi**: `TURNS` trong `dist/tale-ui.js`.
- `t.v.scare = 'lo' | 'namim' | 'namim2' | 'namim3' | ''`: hình choán màn, giữ tới khi truyện bỏ ra. `namim…`: nằm nhìn lên, mí mắt (`t.lids(0..1, giây)`) nằm **trên** nó.
- `t.emote('giat')`, `t.calm()`, `hop(who, chỗ, giây, cao)`, tiếng: `dep`, `timdap`, `khoacua`, `dentat`, `imlang`, `baodong`, `ngaxuong`, `dongxa`, `batnga`, `hienchu`, `rotsat`, `nhatsat`, `bigap`.
- `room.tat`, `room.red`, `room.im`, `room.eye`: đèn tắt dần, đèn báo động, im lặng, con mắt.
- Cả đội đứng yên trong lúc diễn: `d.still = true`, xong nhớ `false` (`tests/flight.cjs` bắt quên).

## 6. Xem có sợ không

Từng khung của mỗi cú, đúng cỡ màn hình, kèm giờ của từng tiếng và số đo tiếng thét (vài giây):

```bash
NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-horror/scripts/scare-strip.cjs <thư mục> nhai lomat
```

Thêm `--phone` cho điện thoại nằm ngang, `--calm` cho máy đặt giảm chuyển động. Tiếng thét: đỉnh dưới 0,95 (không vỡ loa), gãy mạnh nhất ở 40–90 lần mỗi giây, độ thô trên 0,6.

Trong game thật, tính từ lúc một hình choán màn (`~=tên`):

```bash
ANSWER=0 NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-guild/scripts/trip-shots.cjs <thư mục> "trip:dao:~=namim2,*5x0.35,~=namim3,*7x0.5"
```

```bash
STORY=mo NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-staging/scripts/film.cjs <thư mục> 2 red "Đó là giọng của má. Làm" 0 7
```

Hỏi ba câu: thu nhỏ còn 25% có đọc ra không? Tắt hết chữ đi còn rùng rợn không? Lần thứ hai gặp có thấy phiền không?

Chủ dự án: "kinh dị chứ không ghê". Hù mà người ta nhăn mặt vì gớm là hỏng, xem mục 2 của `tank-rush-horror-art`.

Skill cùng nhóm: `tank-rush-horror-art` (vẽ), `dread-playbook` (năm nấc của nỗi sợ), `genre-craft`, `tank-rush-feel-audio`, `tank-rush-staging`.
