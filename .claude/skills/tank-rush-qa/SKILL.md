---
name: tank-rush-qa
description: Kiểm tra, playtest và cân bằng Tank Rush trước khi đẩy code. Gồm thang kiểm tra đầy đủ (cú pháp, physics, soak test mọi chế độ, phòng mạng, build, bản một tệp, trình duyệt, sprite, SHA256SUMS), cách dựng lại một lỗi bằng engine chạy không giao diện, cách đọc mô phỏng cân bằng bot, quy trình git với Antigravity và các lỗi đã gặp. Dùng khi sửa engine hay giao diện, khi người dùng báo lỗi, khi chỉnh chỉ số tướng, trước mỗi lần commit hoặc đẩy lên main.
license: MIT
---

# Tank Rush: kiểm tra, playtest, cân bằng

Game là JS thuần trong `dist/`. Luật trận nằm hết ở `dist/engine.js` (chủ phòng tính), nên hầu hết lỗi dựng lại được bằng Node, không cần trình duyệt.

## 1. Thang kiểm tra (chạy từ gốc repo, theo thứ tự)

```bash
for f in dist/*.js; do node --check "$f" || echo "BAD $f"; done
```

```bash
timeout 450 node tests/physics.cjs
```

```bash
node tests/audit.cjs
```

```bash
node tests/scenery.cjs
```

```bash
node tests/blast.cjs && node tests/fx.cjs
```

```bash
node tests/dungeon.cjs && node tests/bosses.cjs && node tests/journey.cjs && node tests/music.cjs
```

```bash
node tests/rooms.cjs
```

```bash
node tests/arenas.cjs && node tests/match.cjs && node tests/trips.cjs && node tests/trips.cjs dao:8 guong:8 tau:6 lang:5 && node tests/ties.cjs
```

```bash
node tests/monkey.cjs
```

```bash
node build.mjs && node tests/worker.mjs && node bundle.cjs releases/Tank-Rush.html
```

```bash
node tests/browser-smoke.cjs && node tests/draw.cjs && node tests/controls.cjs && node tests/inn.cjs && node tests/dungeon-online.cjs && node tests/trips-online.cjs
```

```bash
node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs --check
```

Các bộ test không phụ thuộc nhau. Dựng xong (`build.mjs`, `worker.mjs`, `bundle.cjs`) thì chạy `physics`, `audit`, `browser-smoke` và `rooms` rồi `match` thành bốn tiến trình song song, mỗi cái ghi ra một tệp riêng: khoảng 1,5 phút trên máy 4 nhân. Riêng `perf-report.cjs` phải chạy một mình, nếu không số đo sai.

Các công cụ dưới đây, chạy khi sửa đúng phần đó (không bắt buộc trước mỗi lần đẩy):

| Sửa gì | Công cụ |
| --- | --- |
| Tiếng, `sound()`, sự kiện mới | `node .claude/skills/tank-rush-feel-audio/scripts/sound-report.cjs` |
| Trường đồng bộ, số người, cỡ bản đồ | `node .claude/skills/tank-rush-netcode/scripts/net-report.cjs` |
| Nền, tường, bụi, ánh sáng | `node .claude/skills/tank-rush-graphics/scripts/scene-shots.cjs <thư mục> --sheet`, rồi tự xem ảnh |
| Đồ vật, phòng, sàn, tường | `node tests/do-vat.cjs` (không ai đi xuyên đồ), `node tests/draw.cjs`; hình: các công cụ trong `tank-rush-props/scripts/` |
| Số liệu, quái trong hầm | `node tests/dungeon-run.cjs 20 --size 2` (chạy cả bốn cỡ đội cùng lúc) |
| Độ khó theo bậc | `node tests/dungeon-run.cjs 16 --size 1 --tier 8` |
| Trùm | `node .claude/skills/tank-rush-boss/scripts/boss-report.cjs 12`; hình: `boss-shots.cjs` cùng thư mục |
| Quán trọ | `node .claude/skills/tank-rush-camp/scripts/camp-shots.cjs <thư mục>` |
| Một chuyến của Hội | `node .claude/skills/tank-rush-guild/scripts/trip-bots.cjs <việc> <số người> <lượt>`; hình: `trip-shots.cjs`, bản đồ: `check-places.cjs` cùng thư mục |
| Nhạc nền | `node .claude/skills/tank-rush-feel-audio/scripts/music-report.cjs` |
| Chiêu của tướng | `node .claude/skills/tank-rush-visual-depth/scripts/skill-shots.cjs <thư mục> [tướng…] [--fire]` |
| Hình trong hầm | `node .claude/skills/tank-rush-dungeon/scripts/dungeon-shots.cjs <thư mục> 1fight:4 2boss:6` |
| Lối chơi trong hầm: quái chết vì đâu | `node .claude/skills/tank-rush-identity/scripts/kill-source.cjs 20` (40 giây) |
| Một hiệu ứng, từng khung hình | `node .claude/skills/tank-rush-visual-depth/scripts/fx-strip.cjs <ảnh.png> boom dap --mode explore --grey` |
| Vòng vẽ, hiệu ứng, bot | `node .claude/skills/tank-rush-performance/scripts/perf-report.cjs` (dựng bản một tệp trước) |

Cuối cùng tạo lại `SHA256SUMS` (phải `git add -A` trước để tệp mới có trong danh sách):

```bash
git add -A && { git ls-files | grep -v '^SHA256SUMS$'; echo dist/server/index.js; echo dist/.openai/hosting.json; } | LC_ALL=C sort | xargs -d '\n' sha256sum > SHA256SUMS && sha256sum -c SHA256SUMS | grep -vc ": OK$"
```

Lệnh cuối phải in `0`.

| Lệnh | Bắt được gì |
| --- | --- |
| `tests/physics.cjs` | Luật từng tướng, chế độ, va chạm, 1.000 mê cung. Mỗi tướng có một khối test riêng. |
| `tests/scenery.cjs` | Hoạ sĩ nền `dist/scenery.js` không cần trình duyệt: không đụng `document`, vẽ kín, vẽ lại y hệt, bụi che đủ ô |
| `tests/blast.cjs` | Vụ nổ, bụi, tia trúng đòn (`dist/blast-art.js`) không cần trình duyệt: mọi kiểu, mọi màu, chạy tới hết, không để lại gì, không văng quá tầm, khói không che người quá nửa giây. 5 giây. |
| `tests/fx.cjs` | Sáu hiệu ứng phát từ hình (`dist/fx-art.js`): đúng cỡ hình, cái nào cũng tự hết, khói không che người, đạn dội đúng phía tường, rương mở một lần, thiếu hình thì dùng kiểu cũ |
| `tests/audit.cjs` | Soak test: trọn trận mọi chế độ (cả Hỗn Chiến), đủ 8 tướng do bot chơi. Khung hình bị `validFrame` từ chối (máy khách đứng hình), NaN, người kẹt trong tường hay ra ngoài bản đồ. `N=10 NR=4 VERBOSE=1` để chạy lâu hơn. |
| `tests/rooms.cjs` | Phòng 12 người, đồng bộ qua BroadcastChannel. |
| `tests/match.cjs` | Phòng Đấu Đội (chia đội, đổi đội, tối đa 4 mỗi đội, 8 người) và ghép trận 4v4 qua PeerJS giả lập: hai nhóm gặp nhau, vé, huỷ tìm, chỗ chờ bị chiếm. Dịch vụ PeerJS thật bị chặn trong môi trường phát triển, nên đây là phép thử duy nhất cho ghép trận. |
| `tests/do-vat.cjs` | Đi quanh mọi món đứng trong 26 vùng: món đi xuyên được, món chặn mất lối. Khoảng nửa phút. `SHOW=1` in từng món. |
| `tests/dungeon.cjs` | Luật Hầm Ngục từng cái một, dưới 1 giây. Bản đồ và đồ rơi là ngẫu nhiên: đổi luật xong thì chạy 30 lần, cái gì chỉ trượt thỉnh thoảng thường là bài thử đếm xu khi xu còn đang bay, hoặc đọc máu của chỗ đã có quái khác dùng lại. |
| `tests/dungeon-online.cjs` | Hai cửa sổ trình duyệt thật đi hầm cùng nhau, khoảng 15 giây. Chạy sau `bundle.cjs`. |
| `tests/trips.cjs` | Cả 17 chuyến của Hội Thợ Săn, bot chơi trong phòng nhiều người qua mạng: chuyến nào không kết thúc, thua, khung bị từ chối, khách thấy khác chủ phòng. 20 giây, bốn tiến trình. |
| `tests/arenas.cjs` | Sàn đấu trùm: 180 vùng đất bít được, luật khoá và mở, 13 chuyến do bot chơi với 1, 4, 8 người. Khoảng nửa phút, 4 nhân. |
| `tests/ties.cjs` | Mối nối giữa 17 việc, giấy tím, câu nhớ lại; 15 việc chơi từ số người ít nhất tới 8, cả hai lựa chọn. Khoảng một phút, 4 nhân. Sửa một câu thoại nào cũng chạy bài này. |
| `tests/trips-online.cjs` | Hai cửa sổ trình duyệt đi một chuyến: mời từ cổng, thoại, bỏ phiếu, việc của khách, về phòng, đảo. 40 giây, chạy sau `bundle.cjs`. |
| `tests/draw.cjs` | Mọi hiệu ứng vẽ thật trong trình duyệt: 121 loại sự kiện × 8 tướng × mọi quái, rồi trận nhanh ở mọi chế độ. Bắt lỗi vẽ làm đứng game (23/12/2026: cú khoan của Rối Sư). Khoảng 1 phút, chạy sau `bundle.cjs`. **Bắt buộc khi thêm sự kiện, hiệu ứng, màu hay tướng.** |
| `tests/controls.cjs` | Nút trên điện thoại bằng chạm thật nhiều ngón, đủ 8 tướng, 12 cỡ màn hình không có gì đè nhau. Khoảng 30 giây, chạy sau `bundle.cjs`. |
| `tests/worker.mjs` | Máy chủ tĩnh sau bước build. |
| `tests/monkey.cjs` | Người chơi không theo kịch bản: lang thang, đứng im, lục hết, làm ngược, lướt chữ, bỏ về. Chuyến không kết thúc được, đứng trong tường, tối quá lâu, câu còn lỗ là trượt. Cách đọc lỗi: `tank-rush-every-case`. |
| `tests/browser-smoke.cjs` | Bản một tệp trong Chromium: 5 chế độ, từng tướng ở sân tập, điện thoại cảm ứng, và xoá trắng mọi hình đã vẽ sẵn rồi đòi game tự vẽ lại. Lỗi console là trượt. Ảnh chụp lưu vào thư mục in ra. |

Không lưu ảnh chụp hay tệp nháp vào gốc repo: Playwright `screenshot({path:'x.png'})` với đường dẫn tương đối sẽ ghi vào thư mục đang đứng. Luôn dùng thư mục nháp tuyệt đối.

## 2. Dựng lại một lỗi không cần giao diện

```js
require('./dist/engine.js');
const e = new Engine([
  {name: 'A', bot: false, color: 0, tankId: 'knight', team: ''},
  {name: 'B', bot: false, color: 1, tankId: 'red', team: ''}
], 99, 0, {cols: 15, rows: 9, zone: false, target: 99});   // opts.mode, opts.hearts
const s = e.state; s.phase = 'play'; s.time = 999; s.walls = []; s.items = []; e.itemDelay = Infinity;
for (const q of s.players) Object.assign(q, {invuln: 0, cooldown: 0, reload: 0});
const run = (n, ctl) => { for (let k = 0; k < n; k++) e.step(1 / 60, ctl ? ctl(k) : []); };
run(1, () => [{fire: true, a: 0}, {}]);          // input: fire, a, skill, skillA, up/down/left/right, reload
```

- `e.state.events` giữ sự kiện vài khung liền, nên đếm sự kiện theo `id > lastSerial` (`e.serial`), đừng đếm số lần thấy.
- Bot: đặt `bot: true`, gọi `e.step(1/60)` không truyền input.
- Hàm `Math.random` không có seed: chạy nhiều lần, hoặc in lịch sử vị trí vài khung trước khi lỗi xảy ra.
- Muốn xem lỗi trên màn hình: viết script Playwright mở `releases/Tank-Rush.html` (dựng lại bằng `bundle.cjs` trước), chụp `#arena`.

## 3. Cân bằng bằng bot

Cách chính: giải đấu mọi cặp tướng (nhiều luồng, 1000 ván khoảng 5 giây). Dùng 6000–8000 ván khi chỉnh số, vì 1000 ván vẫn lệch khoảng ±4% mỗi tướng.

```bash
node tests/tournament.cjs 8000
```

```bash
node tests/tournament.cjs 8000 "const C=Engine.CHARACTERS;C.blade.hp=110;Engine.DASH.cooldown=10;"
```

- Mục tiêu: mọi tướng 48–53% tổng. Nam và Nữ giống hệt nhau nên chênh lệch giữa hai người là độ nhiễu.
- Chế độ tim không dùng máu và sát thương: ở đó chỉ `move` (tốc độ chạy), hồi chiêu và cách bot chơi có tác dụng. Máu và sát thương chỉ đổi chế độ máu/giáp. Tướng lệch giữa hai chế độ thì chỉnh hai nhóm núm này ngược chiều nhau.
- Máu là núm yếu (giáp 50 và hồi giáp che bớt). Sát thương là núm mạnh nhất ở chế độ máu.
- Bot có chiến thuật (nấp sau tường, Rối Sư trốn khi Q hồi, Song Kiếm lui về bóng, Lao Thủ nhảy thoát thân): đổi AI là kết quả đổi theo, nên chạy lại giải đấu sau mỗi lần sửa `think()`.
- Giải đấu dùng thói quen bot đã học (khối `TRAINED` trong `dist/engine.js`) và tắt học (`learn: false`), nên kết quả không trôi giữa các ván. Sau khi đổi chỉ số hay sửa `think()`, huấn luyện lại rồi mới đo: `node tests/train.cjs 8 250 --write` (thêm `--fresh` nếu thay đổi lớn), xem dòng "learned vs default" sau mỗi đợt (50% là chưa học được gì), rồi chạy giải đấu.
- Muốn đo chỉ sức tướng, không tính phần bot học (mọi bot về thói quen mặc định), cho `tournament.cjs` đối số thứ hai `"Engine.loadBotMemory({version:Engine.botMemory().version,memory:{}})"`. `Engine.resetBotMemory()` thì ngược lại: quên điều đã học trong trình duyệt và quay về khối `TRAINED`.
- Hỗn chiến 7 tướng (mỗi tướng một bot, trừ Vòng Đao, bản đồ Hỗn Chiến 25×15): `node tests/brawl.cjs 2000` (khoảng 40 giây). Mốc ngẫu nhiên là 1 trên 7 = 14%; với 2000 ván sai số khoảng ±1,5%. Bot trận đông người dùng trí nhớ riêng (`all/f`), nên sau khi đổi chỉ số hay `think()` thì huấn luyện lại riêng: `node tests/train.cjs 30 800 --brawl --write`. Chỉ số riêng của Hỗn Chiến nằm ở `MODE_TUNE.brawl` (máu, giáp, hệ số sát thương, hệ số hồi Q), không đụng đấu tay đôi. Thử mức mới mà không sửa mã: `node tests/brawl.cjs 4000 "Engine.MODE_TUNE.brawl.knight.hp=130"`. Bot đổi cách đánh theo chỉ số, nên chốt mức rồi học lại, rồi đo lại: con số trước khi học lại có thể lệch 3–5%. Muốn chạy huấn luyện mà vẫn sửa được engine: chép engine ra chỗ khác và chạy với `ENGINE=<bản sao>`, rồi chép khối `TRAINED` về.
- Đấu Đội 4v4 (bản đồ 21×11, mỗi đội 4 tướng khác nhau rút từ 7 tướng): `node tests/team.cjs 1000` (khoảng 3 phút). Cột chính là tỉ lệ thắng của đội có tướng đó, mốc cân là 50%; với 1000 trận sai số khoảng ±3%. Bot Đấu Đội có trí nhớ riêng (`all/g`): huấn luyện bằng `node tests/train.cjs 24 160 --team --write`, dòng in sau mỗi đợt là tỉ lệ thắng của đội đã học khi gặp đội mặc định. Chỉ số riêng của Đấu Đội nằm ở `MODE_TUNE.team`. Luật căn cứ, hồi sinh và điểm nằm ở hằng `SQUAD` trong `dist/engine.js`; bot Đấu Đội dùng `squadMove` (về căn cứ khi yếu, không vào căn cứ địch).

So một tướng với Nam (cách cũ):

```bash
N=16 node tests/balance.cjs knight,chakram
```

```bash
N=16 node tests/balance.cjs hunter '' "Engine.WEAPONS.hunter.charge.min=30"
```

- In số ván thắng của tướng và của Nam, 1 đấu 1 trên bản đồ Bắn Nhanh, chế độ máu/giáp (ván 48 giây) và chế độ tim. Mục tiêu chế độ máu: 0,85–1,2 lần Nam.
- Ngay cả Nữ đấu Nam (giống hệt nhau) cũng lệch tới ±0,3 ở N=12. Dưới N=16 đừng kết luận.
- Kết quả rất nhạy với ngưỡng số đòn để hạ người (150 máu + giáp): 13 và 14 sát thương có thể cho kết quả gấp đôi nhau.
- **Kiểm nhịp bot trước khi đổi chỉ số tướng.** Bot súng chờ `brain.load = 0.85 + rand*0.85` giây giữa hai phát và ngắm lệch `brain.error` (±0,15 rad). Bot tướng mới phải cùng nhịp và cùng độ lệch, nếu không con số đo sai hẳn (từng gặp: bot Hiệp Sĩ chém không chờ thắng 60:0, bot Song Kiếm chém nhanh hơn thắng 5 lần, bot Rối Sư chém mỗi 0,28 giây).
- Chế độ tim thiên về tướng cận chiến và vũ khí dễ trúng vì bot súng bắn chậm, ngắm lệch. Ghi số đó vào README, đừng cố kéo về 1,0.
- Luôn ghi rõ "bot tự chơi, không phải người thật", số trận và chế độ khi báo kết quả.

## 4. Các lỗi đã gặp (soát lại khi viết code mới)

- **Đẩy người bằng cách cộng thẳng vào `x`, `y`** rồi `separateFromWalls` có thể đưa tâm qua bức tường 12 px (hoặc ra ngoài viền bản đồ). Luôn dùng `this.shove(q, góc, khoảng)`.
- `trace()` từng chặn mọi hướng khi vật đang chạm tường, nên cú đẩy ra xa tường mất tác dụng. Giờ chỉ chặn hướng đi sâu vào tường. Đừng viết lại kiểu cũ.
- **Thêm trường mới vào trạng thái đồng bộ** (người chơi hoặc `state`) thì thêm kiểm tra vào `validFrame` trong `dist/network.js`. Trường có giới hạn (ví dụ `skillCd <= 60`, `rest <= 10`, danh sách `< 256`) mà vượt là máy khách bỏ khung và đứng hình. `tests/audit.cjs` bắt lỗi này.
- Tướng mới phải thêm vào `HEROES` trong `dist/network.js`, nếu không khung hình có tướng đó bị từ chối.
- Hằng số dùng trong `WEAPONS` mà khai báo sau `WEAPONS` (TDZ): gán `WEAPONS.x = ...` ngay sau khai báo hằng số.
- Trạng thái của chiêu phải xoá khi sang vòng, khi chết và trong `switchHero` (sân tập đổi tướng).
- Thời gian hồi chiêu trong sân tập (`gameMode === 'test'`) ngắn (2,4 giây). Test kiểm tra hồi chiêu nên so gần đúng vì `skillCd` giảm ngay trong khung đầu.
- **Bản đồ ngẫu nhiên làm test chập chờn.** Bản đồ Hỗn Chiến, Chạy Bo, Thám Hiểm và phần lớn sân Bắn Nhanh có bụi cỏ (`b`) và nước (`w`). Test nào tự đặt tường (`st.walls = ...`) để dựng một tình huống thì cũng phải xoá địa hình (`st.terrain = '.'.repeat(cols * rows)`), nếu không địch có thể đang nấp trong bụi hay lội nước tuỳ vòng. Chạy test 3 lần liền trước khi tin là đã sửa.
- **Thêm hay sửa bản đồ**: các hàm dựng nằm ở mục *Map layouts* đầu `dist/engine.js` và mở ra qua `Engine.maps` (ví dụ `Engine.maps.quickMap(15, 9, k)`, `Engine.maps.royaleMap(65, 45)`). Mỗi hàm trả `{walls, links, terrain, landmarks, name, spots}`. Phải giữ: đi tới được mọi ô (`links`), dưới 3000 đoạn tường, địa hình chỉ gồm chữ trong `Engine.TERRAIN`, tên ≤ 40 ký tự, tối đa 24 địa danh (đảo lớn Chạy Bo tới 48, giới hạn trong `validFrame`). Sân Bắn Nhanh: ô xuất phát (1,1) phải mở sang phải, vì nhiều test cũ bắn thẳng sang phải từ đó. Sân Đấu Đội (`TEAM_LAYOUTS`, vẽ một phần tư 11 × 6 rồi lật hai chiều): căn cứ 2 × 5 ở hai mép (ô x 0–1, y 3–7) phải khô và không có tường bên trong; tránh một hàng thẳng từ căn cứ này sang căn cứ kia không có tường (bắn xuyên bản đồ). Đo từng sân bằng `LAYOUT=k node tests/team.cjs 600`. Physics kiểm mọi bản đồ (đối xứng, không xuất phát trong nước, rương trong phòng). Xem nhanh bằng cách in lưới từ `links`, hoặc vẽ cả bản đồ bằng `Arena.bake` trong một trang Playwright rồi chụp `arena.ground`.

- **Chạy Bo mở trận (sảnh chờ, máy bay, dù).** Người trên máy bay có `air: 'plane'` và đứng ở mép bản đồ gần máy bay nhất (máy bay bắt đầu và kết thúc ngoài bản đồ; đừng đặt người theo toạ độ máy bay, `audit.cjs` sẽ báo "out of world"). Người đã nhảy có `air: 'chute'` suốt cả lúc rơi tự do lẫn lúc lượn, `alt` 1 → 0 đều theo thời gian (độ cao nhìn thấy là `Skydive.height(alt)`), và vận tốc `vx`, `vy`. `movePlayer` không làm gì khi `air` là `plane` hay `chute`; bay tính bằng `Engine.glide`, chủ phòng và máy khách (`foretell` trong `app.js`) dùng chung. Mọi vòng lặp chạm tới `air` (bắn, chiêu, bụi cỏ, vòng bo, bot nhắm địch) phải bỏ qua hai trạng thái này. Trong sảnh chờ (`phase 'lobby'`) `damage()` không trừ máu và `keepInYard` giữ mọi người trong sân. Test lái dù phải lái vào giữa đảo: người vừa nhảy ở sát mép, lái ra ngoài thì bị chặn.
- **Mảng thưa trong app.** `remoteInputs.map(...)` gọi cả phần tử có giá trị `undefined`. Muốn bỏ một chỗ thì `delete remoteInputs[i]`, đừng gán `undefined` (vòng lặp chủ phòng sẽ ném lỗi và trận đứng).
- **Kiểm tra hai thẻ trình duyệt.** Phòng qua BroadcastChannel chạy được trong Playwright (một `browserContext`, hai trang). Khi `OPEN_TEST` (đầu `dist/app.js`) bật thì không cần tài khoản; tắt thì đặt sẵn tài khoản bằng `addInitScript` (`rush-session`, `rush-accounts` trong localStorage), vào phòng bằng `URL#MÃ` rồi bấm nút trong `#join-form`. Lỗi kết nối tới `0.peerjs.com` trong console là do mạng của môi trường thử, không phải lỗi game.

## 5. Git và Antigravity

- Làm trên nhánh phát triển. Chỉ đẩy lên `main` khi người dùng nói rõ.
- Antigravity (agent khác) đẩy thẳng lên `main`, cả sprite lẫn code. Trước mỗi việc: `git fetch origin main`, xem `git log HEAD..origin/main`, merge nếu có.
- Xung đột: giữ sprite và code của Antigravity, giữ tính năng của mình, rồi tạo lại các tệp sinh ra: `dist/sprites.js` (embed), `releases/Tank-Rush.html` (build + bundle), `SHA256SUMS`.
- Không chạy lại `assets/art-src/song-kiem/build.py`, `roi-su/build.py`, `hiep-si/build.py`: Antigravity đã vẽ lại các tướng đó, chạy sẽ ghi đè.
- Đẩy lên `main`: fetch, merge, chạy lại cả thang kiểm tra, `git merge-base --is-ancestor origin/main HEAD`, rồi `git push origin HEAD:main`.
- Xoá thư mục `__pycache__` thay vì commit.
