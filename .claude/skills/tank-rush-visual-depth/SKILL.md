---
name: tank-rush-visual-depth
description: Cầu nối cho chiều sâu hình ảnh của Tank Rush, gồm hiệu ứng nổ, chém, khói, trúng đòn, ánh sáng, lớp trước sau, thời tiết, nền sống động, nhịp hoạt hình của sprite, và khả năng dùng shader. Có công cụ chụp một hiệu ứng theo từng khung hình để soi. Dùng khi người dùng nói hiệu ứng xấu, giả, phẳng, thiếu lực, cảnh như ảnh chết, hoặc khi thêm hay vẽ lại một hiệu ứng, ánh sáng, thời tiết.
license: MIT
---

# Tank Rush: chiều sâu hình ảnh

Nền đất, tường, cây, bảng màu: `tank-rush-graphics`. Nhân vật và sheet: `tank-rush-character-art`. Rung và tiếng: `tank-rush-feel-audio`. Tệp này lo thứ nằm **giữa và trên** chúng: hiệu ứng, ánh sáng, lớp, chuyển động.

## 1. Skill nào cho việc gì

| Việc | Đọc |
| --- | --- |
| Thiết kế một hiệu ứng: hình, nhịp, màu theo từng khung | `vfx-realtime` (`references/patterns.md`) |
| Mẫu hiệu ứng pixel có sẵn mã để chuyển sang, hoặc nướng thành hình (mục 3) | `pixelfx`, `spritefx` |
| Bảng rung, chớp, số bay, thứ tự lớp của game pixel nhìn đã tay | `pixel-game` (`references/combat.md`, `particles.md`) |
| Cảnh như ảnh chết: mây, mưa, cỏ lay, nước phản chiếu, bụi trong nắng | `animated-pixel-backgrounds` |
| "Làm cho nó mưa", "ấm cúng", "như phim" | `game-visuals` (`references/looks.md`) |
| Động tác bay bổng, cứng, giật | `animation-principles` (bắt đầu ở bảng triệu chứng) |
| Công thức vẽ khói, nước, đá nứt, hoa văn | `shader-2d` |
| Sóng xung kích bẻ hình, quầng sáng, sương động | `pixel-game-shaders` (cần WebGL2, xem mục 5) |
| Nhân vật chìm vào nền, mọi thứ cùng gào lên | `visual-legibility`, `directing-game-visuals` |
| Soát khung hình lúc đông | `auditing-game-screen-readability` |
| Đèn, bóng đổ, soi nước, phòng ấm lên khi thắp đèn | `tank-rush-light`, rồi `wet-pixels` |

## 2. Công cụ: soi từng khung hình

```bash
node build.mjs && node bundle.cjs releases/Tank-Rush.html
```

```bash
node .claude/skills/tank-rush-visual-depth/scripts/fx-strip.cjs /tmp/claude-0/fx.png boom dap haboss --mode explore --grey
```

Mỗi hiệu ứng một hàng, mười khung từ 0 tới 433 ms, thêm một hàng xám. Khoảng 4 giây. Mở ảnh ra xem ở cỡ thật.

- Tên là `type` của sự kiện: `explode hit shoot slam droneBlast block spin…` trong `burst()` (`dist/render.js`), `boom dap roi gam quaiha haboss…` trong `dungeonBurst()` (`dist/dungeon-art.js`, thêm `--mode explore`).
- `boom/thung`: sự kiện kèm vật phẩm (thùng nổ rộng hơn Thuốc Nổ). `quaiha@nam`, `haboss@cua`: chuyện xảy ra với loại quái đó, để thấy đúng màu của nó.
- `--page bản-cũ.html`: chụp bằng một bản một tệp khác, để có tấm trước khi sửa.
- `play:fire`, `play:skill`, `play:hold:50` cho tướng đánh thật: `--hero blade`. Dùng để soi nhịp lấy đà, chạm, thu đòn của sprite.
- `--frames 0,1,2,3` chọn khung (1/60 giây), `--size 260` ô to hơn, `--zoom 2` phóng to.

Chụp trước khi sửa, sửa, chụp lại cùng lệnh. Số ngẫu nhiên cố định nên hai tấm so được với nhau.

**Đòn đánh và Q của tướng**: mỗi tướng một hàng, chạy thẳng từ `dist/`.

```bash
node .claude/skills/tank-rush-visual-depth/scripts/skill-shots.cjs /tmp/chieu blade knight --fire --from=.98 --every=.07 --n=6
```

Bỏ `--fire` là chiêu Q. `--from` là giây bắt đầu chụp, để bắt đúng đòn thứ ba hay lúc đáp đất.

## 3. Hình đang được vẽ thế nào

Thứ tự trong `Arena.draw`: nền → bóng mây → cổng, căn cứ → vệt báo, chông (`dungeonGround`) → đồ rơi → vòng nhắm → `drawWaves`, `drawExcaliburs`, `drawGhosts` → đuốc → nhân vật và quái → **bụi cỏ** → đạn → `drawBlasts` → hạt → nhãn → bo → trời. Rồi ánh sáng (`dungeonLight` hoặc `drawLight`), rồi HUD.

- **Nổ, bụi, tia trúng đòn**: `dist/blast-art.js`. Gọi `this.blast(kiểu, x, y, r, {tone, wait, heavy, color})`, `r` là bán kính gây sát thương thật. Kiểu nằm trong `RECIPES`: `lua` (thuốc nổ), `dien` (cầu của Kỹ Sư), `may` (drone), `bui` (dậm, đá rơi), `gam` (trùm gầm), `co` (cờ hồi sinh), `tan` (quái nhỏ chết), `vo` (quái lớn, trùm vỡ), `trung` (trúng đòn). Màu nằm trong `TONES`, hoặc đưa thẳng một danh sách màu.
  - `blastGround` vẽ thứ nằm trên đất (vết cháy, vết nứt, vòng xung kích, bụi, khói đã nguội) **trước** vệt báo, nên không bao giờ che vệt báo hay quái. `drawBlasts` vẽ thứ trong không trung.
  - Mỗi cụm khói hay lửa là một ảnh điểm ảnh, nặn hình một lần (`shape`) rồi tô màu theo từng nấc nguội dần. Hình được chuẩn bị sẵn trong khoảng một giây đầu trận; mỗi khung chỉ vẽ mới tối đa khoảng 2,5 ms.
- **Hiệu ứng phát từ hình vẽ sẵn**: `dist/fx-art.js`, sáu tờ hình ở mục `hieuung` trong `assets/sprites/manifest.json`. Hình làm từ các bản mẫu của `pixelfx` bằng `node assets/art-src/hieu-ung/build.mjs` (thêm `--look <tệp.png>` để xem cả sáu trên nền đá), rồi chạy `embed_sprites.mjs`.
  - `FxArt.flame(c, x, y, t, big)`: lửa đứng ở (x, y), `big` 1 là khoảng 28 px, tự chọn cỡ gần nhất trong năm cỡ. `flame()` của `hunt-art.js`, đuốc, nến, bếp, lò rèn đều đi qua đây. `FxArt.bed` là một hàng lửa trên bếp hay đống củi. `FxArt.coin` là xu xoay.
  - `this.film(tên, x, y, {row, sink})`: phát một lần. `muzzleFlash` chọn hàng theo hướng súng (16 hướng), `wallHit` tự tìm phía tường, `fxChest` lo cả rương đóng, rung, mở, trống.
  - Chỉ dùng cho thứ không gây sát thương theo vùng. Vụ nổ, cú dậm phải chỉ rõ bán kính nên vẫn là `blast`. Thứ gì che quái hay vệt báo lâu hơn 0,4 giây thì đặt `sink`.
  - Hình chưa tải xong thì hàm trả về `false` và chỗ gọi vẽ kiểu cũ.
- **Chém, vệt, sét, vòng ngắm**: `dist/skill-art.js`. `cut` (lưỡi chém: đuôi mảnh, đầu dày, tóc gió rời ra sau), `trail` (vệt theo cung), `streak` (vệt thẳng), `bolt` (sét gãy khúc), `dial` (chỗ sắp có thứ rơi xuống), `glint` (tia sáng ở mũi). Bảng màu `TONES`: mỗi vũ khí một màu. `cut` giữ sẵn tối đa 260 ảnh theo 32 hướng × 10 nhịp, nên gọi mỗi khung được.
- **Nền phòng đặc biệt**: `dist/room-art.js`.
- **Hạt**: `this.particles.push({x, y, vx, vy, ttl, color, size})`, vẽ trong `drawParticles`. Thêm được `g` (rơi), `drag` (cản gió), `ramp` + `life` (đổi màu theo tuổi), `tail` (vệt dài bao nhiêu giây).
- **Ánh sáng**: đèn rọi lên nền, người, bóng, nước ở `dist/lamp-art.js` và `lampLight()` trong `dist/scenery.js`, xem `tank-rush-light`. Trên cùng vẫn là tấm tối 240 × 144 bị khoét lỗ ở phòng đang đứng và quanh anh hùng; đuốc có quầng cam riêng (`drawTorches`); vụ nổ rọi sáng chỗ tối (`blastLight`) và hắt một quầng màu lên nền; đạn thì chưa.
- Quái trúng đòn chớp trắng 0,09 giây (`tr.flash`).

## 4. Lỗi đã soi ra (22/12/2026)

Đã sửa trong `dist/blast-art.js`: vụ nổ trong Hầm Ngục ra vòng xanh của drone, `explode` chỉ là 30 ô vuông, `hit` gần như vô hình, trùm chết là biến mất ngay. Còn lại:

Xếp theo mức đáng sửa. Hỏi người dùng trước khi làm cả loạt.

1. Quái nhỏ chết tan thành cụm khói đúng màu, nhưng chưa có khung ngã.
2. Bụi cỏ đứng im khi có người chạy qua.
3. Khiên của Hiệp Sĩ và vòng gọi rối của Rối Sư còn dùng nét cong mịn; phần còn lại của tám tướng đã theo kiểu pixel (`skill-art.js`).

Làm mốc để so: `slam` của Lao Thủ (vòng dẹt theo mặt đất, vết nứt ở lại sau khi bụi tan) và nhát chém của Song Kiếm là hai hiệu ứng tốt nhất hiện có.

## 5. Luật cho hiệu ứng mới

1. **Ba nhịp**: chớp (1–2 khung, sáng nhất, gọn), thân (3–8 khung, hình rõ, to nhanh rồi chậm lại), tàn (lâu gấp 3–5 lần thân: khói, tro, vết nứt). Thiếu tàn thì đòn không có sức nặng.
2. **Hình trước, hạt sau.** Bỏ hết hạt mà vẫn đọc được là nổ, chém hay dậm. Hạt chỉ để rắc thêm.
3. **Đúng chất liệu**: lửa vàng → cam → đỏ sẫm → khói xám tím. Bụi đất lấy màu của nền tầng đó. Thép trắng lạnh, tia ngắn. Xanh năng lượng chỉ của Kỹ Sư và cổng. Phép thuật chỉ ở skin.
4. **Bậc màu, mép cứng.** Vẽ bằng khối điểm ảnh 3 px hoặc nướng ra sheet; tránh `arc` có viền mịn và chuyển màu mượt cạnh nhân vật pixel. Khói mờ dần bằng cách **thủng và co lại**, không bằng `globalAlpha`.
5. **Vòng trên mặt đất phải dẹt** (cao khoảng 0,6 lần rộng), vì camera nhìn chéo. Vật bay trong không trung mới tròn.
6. **Vùng nguy hiểm thật luôn rõ hơn hiệu ứng.** Vệt báo đỏ không được bị khói che. Hình nổ rộng bằng đúng bán kính gây sát thương.
7. **Cỡ theo mức.** Đòn thường nhỏ hơn thân người, chiêu bằng hai thân, trùm mới được lấp nửa màn hình. Trong phòng đông 20 quái, hiệu ứng thường phải tắt trong 0,25 giây.
8. **Thấy được ở hàng xám.** Độ sáng tách khỏi nền trước, rồi mới tới màu.
9. `this.reduced`: bớt hạt, bỏ chớp, vẫn còn hình thân để biết chuyện gì xảy ra.
10. Dùng `dt`, không đếm khung. Hiệu ứng không đổi luật trận.

**Ánh sáng có màu trên Canvas 2D.** Giữ tấm nhỏ 240 × 144. Sau khi khoét tối, vẽ thêm các quầng màu nhỏ bằng `globalCompositeOperation = 'lighter'` vào một tấm thứ hai rồi dán lên cảnh, tối đa khoảng 12 nguồn trong khung hình. Vụ nổ rọi sáng 0,1 giây rồi tắt. Đo trước và sau: lớp phủ toàn màn hình là thứ đắt nhất trong game này (xem `tank-rush-performance`).

**WebGL2.** Game hiện chỉ dùng Canvas 2D và chạy được trong một tệp HTML. Chỉ thêm khi thứ cần làm phải bẻ hoặc nhuộm cả khung hình mỗi khung (sóng xung kích, quầng sáng thật). Khi đó: vẫn vẽ game vào canvas cũ, shader chỉ là lớp cuối; không có WebGL2 thì hiện thẳng canvas cũ; đo riêng tiền tải ảnh lên GPU ở điện thoại. Là thay đổi lớn, hỏi người dùng.

## 6. Làm cho cảnh sống

Viết một bảng trước khi vẽ: mỗi vùng có gì **đáng ra phải động**, nó dính vào đâu, và cái gì làm nó động. Rồi chọn ba thứ.

| Vùng | Có thể động | Dính vào |
| --- | --- | --- |
| Ngục đá | lửa đuốc, bụi rơi khi trùm dậm, xích lay | tường, trần |
| Hang nấm | bào tử bay chậm, nấm phồng khi đi gần, giọt nước | nền, trần |
| Lăng mộ | cát chảy từ khe, lửa xanh lập loè không đều | tường |
| Đồng cỏ, làng | cỏ rạp theo người chạy, khói bếp, mây | nền |
| Đầm, sông | lau sậy, cá quẫy (gợn nước quanh chân và 4 khung sóng đã có) | mép nước |

- Biên độ nhỏ, chu kỳ 2–4 giây, mỗi vật lệch pha nhau bằng `hash(x, y, seed)`.
- Vật dính ở một đầu thì đầu đó đứng yên tuyệt đối.
- Đang đánh nhau thì nền phải lùi: không thứ gì trong nền sáng hoặc nhanh hơn đạn.
- Sảnh chính (`renderPixelCourtyard`) là của Antigravity. Hỏi trước khi chạm.

## 7. Trước khi giao

1. `fx-strip.cjs` trước và sau, có `--grey`.
2. Cảnh thật lúc đông: `dungeon-shots.cjs … 1fight:6 1boss:8 --auto`, `scene-shots.cjs`.
3. `perf-report.cjs --slow 4` khi thêm lớp phủ, ánh sáng hoặc hơn 100 hạt.
4. Gửi người dùng tấm trước và sau. Nói chỗ còn xấu.
