---
name: tank-rush-props
description: Cầu nối cho việc vẽ đồ vật, cảnh, nền, sàn, tường của Tank Rush và cho việc đồ vật chặn đường đúng chỗ. Gồm vì sao đồ trông nhựa, bảng "chất nào dùng hàm nào" cho đồ vẽ bằng Python (chat.py) và đồ vẽ thẳng trong game (slab, lump, used, drift), vân tự động của sàn và hộp, ô va chạm dưới chân (STANDS, FOOT), sáu mảng việc 2D thì đọc skill nào, và sáu công cụ xem đồ, xem phòng, xem ô va chạm. Dùng khi vẽ hay sửa đồ đạc, phòng, sàn, tường, cảnh ngoài trời, hoặc khi người dùng nói đồ nhìn nhựa, nhìn giả, hay nhân vật đi xuyên đồ vật.
license: MIT
---

# Đồ vật, cảnh và nền

Chủ dự án nói: "đồ vật nhìn nhựa và đi xuyên đồ vật, fix hết đi". Một món đồ đạt khi **nhìn ra nó làm bằng gì** và **không ai đi xuyên qua nó**. Thiếu một trong hai là chưa xong.

## 1. Việc nào đọc skill nào

| Mảng việc | Đọc ở đây | Đọc thêm |
| --- | --- | --- |
| Đồ dùng chung cho game (2D asset) | mục 2, 3 | `object-dossiers` (đồ thật to cỡ nào, ghép ra sao), `material-studies` |
| Đồ đạc trong cảnh (2D prop) | mục 3, 4, 6 | `tank-rush-material` (bộ cọ Python), `pixel-craft` |
| Cảnh, phòng, vùng đất (2D environment) | mục 5 | `environment-art`, `tank-rush-explore`, `tank-rush-map-design` |
| Nền xa, trời, phố phía sau (2D background) | mục 5 | `background-painting`, `animated-pixel-backgrounds` |
| Sàn, tường ghép ô (tileset) | mục 5 | `tileset-design`, `tank-rush-graphics` |
| Người, quái (sprite) | không ở đây | `tank-rush-character-art`, `tank-rush-npc`, `tank-rush-sculpt` |

Các skill tiếng Anh viết cho Unity, Godot hay phần mềm vẽ. Ở đây **mọi hình đều vẽ bằng mã**, nên chỉ lấy phần nguyên tắc.

## 2. Vì sao trông như nhựa

Nhựa là một khối tròn đều, một màu, bóng đều. Mỗi mặt phải có đủ ba thứ:

1. **Sáng theo hình thật.** Thùng phi là hình trụ, cánh cửa là mặt phẳng, bao gạo là khối mềm có nếp. Đừng cho tất cả cùng một chuyển sắc tròn.
2. **Vân của riêng nó.** Gỗ có thớ và khe ván, vải có sợi và nếp, đá có hạt và vết mẻ, kim loại có vệt sáng hẹp, giấy gần như phẳng.
3. **Dấu đã dùng, đặt đúng chỗ dùng.** Sơn tróc ở mép trước, gỉ chảy xuống từ chỗ tróc, da bạc ở tay ghế, đá ẩm ở chân, bùn bắn sau bánh xe. Rải đều khắp mặt thì lại thành hoa văn.

Cách thử: phóng to ba lần, che hết trừ một ô 16 × 16 điểm ảnh. Ô đó vẫn phải nói được nó là chất gì.

| Trước | Sau |
| --- | --- |
| Hộp chữ nhật, một viền sáng, một viền tối | `slab`: góc sứt, viền sáng đứt quãng, mặt bên tối, vài vết mẻ |
| Quả cầu hai màu (đá, bụi, bao) | `lump`: năm tông, mảng sáng gãy, chấm hạt |
| Xe buýt là một khối xanh bóng | tấm tôn ghép, đinh tán, gỉ dưới đinh, bùn ở gầm, kính thấy ghế bên trong |
| Thảm là dải màu có sọc | `weave` có sợi dọc ngang, hoa văn, tua, mép sờn |
| Rêu, cát là hình bầu dục | `cushion` (từng cụm lá), `drift` (mép rách, gợn) |
| Vũng nước, mảng đất, vết dầu là hình bầu dục | `pool`, `patch` (bờ lồi lõm, hạt rời ở mép) |
| Quầng đèn trên đất là mấy vòng tròn lồng nhau, thấy rõ từng viền | `lit` (tan dần từng hạt, không có viền) |
| Tán cây, bụi cây, tảng đá tròn như bi | `crown` (từng cụm lá, mép lởm chởm), `boulder` (mặt phẳng, cạnh bắt sáng) |

## 3. Đồ vẽ bằng Python

Nằm ở `assets/art-src/chuyen-di/`. Chọn cách này cho đồ **nhìn gần, có hình riêng**. Cách dùng cọ: `tank-rush-material`. Bề mặt có sẵn trong `chat.py`:

| Chất | Hàm |
| --- | --- |
| Tôn sơn, tủ, thùng phi, xe | `enamel` (tróc ở mép, gỉ chảy xuống), `rivet`, `scratch`, `panel` |
| Kim loại trần | `brushed` (xước một chiều), `casting` (gang), `alu` (vỏ máy bay), `coins` |
| Gỗ | `grain`, `flaked` (gỗ sơn tróc), `trunk` (thân cây) |
| Vải, da, bao tải | `cloth` (truyền `folds`), `hide`, `sack` |
| Đá | `granite`, `rock`, `knocked` (góc sứt) |
| Kính, hũ | `glassy`, `jarred`, `label` |
| Hoa, tán cây | `blossom`, `bloom` |

| Ở đâu trong game | Tệp nguồn | Dựng bằng |
| --- | --- | --- |
| Khách sạn, đảo, máy bay, các chuyến | `ks.py`, `dao.py`, `bay.py`, `things.py`, `small.py`, `gates.py` | `python3 -B assets/art-src/chuyen-di/build.py ks dao bay vat` |
| Quán trọ: đồ đạc và **cả nền sàn** | `quan.py`, `quan_san.py` | `… build.py quan` |
| Hầm Ngục: đồ từng chủ đề | `ham.py` | `… build.py ham` |

Dựng xong luôn chạy `embed_sprites.mjs` rồi `check_sheets.py` (skill `tank-rush-character-art`). Hai lệnh dựng cùng ghi `manifest.json`, **đừng chạy song song**. Nền quán trọ vẽ bóng theo chỗ đặt đồ: dời đồ trong `dist/camp.js` thì dựng lại `quan`.

**Không chạy** `assets/art-src/quan-tro/build.py` và `assets/art-src/quai/build.py` vào `assets/sprites/`: chúng ghi đè hình Antigravity đã vẽ lại.

## 4. Đồ vẽ thẳng trong game

Khoảng 170 món trong các ngôi nhà vẽ bằng `boxAt` trên canvas (bảng `ODD` và `HANG` trong `explore-art.js`, `bus-art.js`, `childhood-art.js`, `school-art.js`, `landing-art.js`, `gates-art.js`). Chọn cách này cho đồ **đổi trạng thái** (mở, tắt, cháy) hoặc đồ đơn giản.

Lấy từ `ExploreArt.kit`, đừng viết bản riêng trong từng tệp:

| Hàm | Dùng cho |
| --- | --- |
| `slab(b, x, y, w, h, [tối, giữa, sáng], viền)` | mọi khối hộp: tủ, bàn, thùng, bệ |
| `lump(b, x, y, rx, ry, [tối, giữa, sáng], viền)` | mọi khối tròn: bao, chum, bụi, đá |
| `used(b, x, y, w, h, s, {seams, rivets, chips, mud, drip, rust})` | dấu đã dùng, phủ **sau** khi vẽ xong thân. `s` là số hạt giống |
| `wheel(b, x, y, r)` | bánh xe |
| `weave`, `star`, `rug` | vải dệt, hoa văn, thảm |
| `drift`, `cushion`, `crack`, `leaf`, `tuft`, `root`, `roots` | cát đất, rêu, vết nứt, lá, cỏ, rễ |
| `patch(b, x, y, rx, ry, số, màu)`, `pool(b, x, y, rx, ry, số, [ướt, bờ, nước, sáng, lóe])` | mảng đất khác màu (dùng rgba thì vân bên dưới còn nguyên), nước đọng |
| `lit(b, x, y, rx, ry, 'r, g, b', mạnh)` | ánh đèn rọi trên đất, vẽ vào nền một lần |
| `crown(d, x, y, rx, ry, số, [tối, vừa, sáng, đỉnh], {rim, lit})`, `boulder(b, x, y, w, h, số, [4 màu], viền)` | tán lá, bụi; tảng đá |
| `belt(tên, W, H, vẽ)`, `roll(c, hình, x, y, w, đã đi)` | cảnh trôi ngang: vẽ một dải đúng một lần, hai đầu nối liền, mỗi khung chỉ chép hình. Mẫu: `BY` và `ride` trong `childhood-art.js` |
| `mix(p, q, u)` | màu nằm giữa hai màu |
| `plain(c)` | cọ **không** có vân tự động |

**Vân tự động.** `boxAt` và `px` tự phủ vân cho hộp từ 7 × 7 trở lên. `stuffOf(màu)` đoán chất theo màu: nâu là gỗ, xám và đất nung là đá, kem và vàng nhạt là vữa, màu tươi là sơn; kính, trời, nước đêm và gần đen thì để sạch. Gỗ mà cạnh ngắn hơn 150 px mới có thớ, lớn hơn thì coi là nền đất.

- Chất bị đoán sai (tường vàng ra thớ gỗ): sửa `stuffOf`, rồi **xem lại cả phòng khác**, vì mọi phòng dùng chung luật này.
- Chữ, màn hình, lửa, hình nhỏ: dùng `plain(c)`.

Đồ trong `ODD` vẽ lại **mỗi khung hình**. Phòng nặng nhất đang tốn khoảng 2,5 ms. Đừng thêm vòng lặp vài trăm điểm vào một món; thứ đứng yên thì đưa vào nền phòng (`shell`), nền chỉ vẽ một lần rồi giữ.

## 5. Sàn, tường, cảnh

`shell(phòng, cờ, lúc)` vẽ sàn, tường, thảm, đồ hỏng của một phòng. Luật đã rút ra:

- **70 % sàn phải yên.** Vết nứt, rêu, cỏ dồn vào góc và chân tường, chừa lối đi trống. Vệt báo đòn phải nổi hơn sàn.
- Ván xếp so le, không hai mạch nối nằm thẳng hàng. Gạch có vài viên khác tông, không phải viên nào cũng khác.
- Mép giữa hai chất (cỏ và lối mòn, sàn và cát) phải **rách**, có cỏ ngả vào. Mép tròn trơn là thấy giả ngay.
- Nơi bỏ hoang: kể được chuyện. Cát vào từ chỗ vỡ, gỉ ở mối nối, rêu chỗ ẩm. Không rải đều.
- Nền xa nhạt hơn và ít chi tiết hơn phía trước.
- Một ô là 64 px. Cảnh ngoài trời có trời rộng thì khai trong `LOOKS[...]`: `up` (vẽ cao hơn sàn bao nhiêu), `tall` (mắt nhìn lên tới đâu), `low` (vẽ thấp hơn sàn bao nhiêu; thiếu thì lúc có khung thoại sẽ hở dải đen).
- Xe, nhà phải có bề sâu và cỡ thật: xe khách cao gấp đôi người, cửa xe vừa một người, kính thấy ghế và khách bên trong, nhà có mái nhìn thấy hết chứ không bị khung hình cắt ngang. Mẫu: `hall`, `coach` trong `childhood-art.js`.

## 6. Không đi xuyên đồ vật

Chỉ **chân** món đồ chặn đường, phần trên thì người đi khuất phía sau.

| Chỗ | Khai báo ở |
| --- | --- |
| Hầm Ngục, các chuyến, trận đấu | `Dungeon.STANDS` (`dist/dungeon.js`; đồ riêng của các chuyến thêm ở `dist/trek.js`): `loại: [x, y, w, h]` tính từ điểm đặt |
| Nhà nhiều phòng | bảng `FOOT` trong `dist/explore.js`; một món riêng thì thêm `box: […]`, đồ không chặn thì `box: false` |
| Quán trọ | `THINGS`, `BLOCKS` trong `dist/camp.js` |

Bán kính người là 17 px, chân vẽ thấp hơn tâm khoảng 14 px. Thêm một món thì đo bằng `feet.cjs`, điền ô, rồi chạy bài thử:

```bash
node tests/do-vat.cjs
```

Bài thử đi quanh mọi món ở 26 vùng và báo món nào đứng mà không chặn. Nó cũng bắt được món chặn mất lối đi.

Bẫy: cửa khoá phòng (`fence`) phải hỏi lại mỗi nhịp, vì đồ có thể đứng ngay ngưỡng cửa; đồ mới chen vào lối của bot thì bot kẹt, `dungeon-run.cjs` và `trip-bots.cjs` sẽ báo.

## 7. Công cụ

Đều chạy thẳng từ nguồn, không cần dựng bản phát hành. Các công cụ `.cjs` cần `NODE_PATH=$(npm root -g)`; đặt `ROOT=<bản cũ>` thì vẽ bản cũ để so trước và sau.

```bash
python3 -B .claude/skills/tank-rush-props/scripts/sheet.py /tmp/do.png ks: --scale 3
```

Đồ vẽ bằng Python, chưa ghi vào `assets/`. `--old` là hình đang có trong game.

```bash
NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-props/scripts/house-things.cjs /tmp/nha.png 3 700 xedo bepcui tuthuoc
```

Đồ vẽ thẳng trong game, từng món một. Không ghi tên thì vẽ hết.

```bash
NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-props/scripts/house-rooms.cjs /tmp/phong.png 1 1900 'tuoitho:*:0' dao6:trong07:0
```

Phòng trong nhà, có đồ. `THINGS=0` là chỉ sàn và tường.

```bash
NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-props/scripts/lands.cjs /tmp/dat inn mode:team:1 trip:lang:0:20
```

Cả vùng đất, có vẽ ô va chạm đè lên. Món nào không có ô dưới chân là đi xuyên được.

```bash
NODE_PATH=$(npm root -g) node .claude/skills/tank-rush-props/scripts/dungeon-rooms.cjs /tmp/ham 1 3,5,8,13,21,34
```

Mọi kiểu phòng của một tầng hầm, có đèn. Đủ sáu số hạt giống mới ra hết các phòng. `feet.cjs <việc:phần:giây>` in phần chân của từng món để điền ô va chạm.

## 8. Thứ tự làm một món

1. Tìm món đó trong `object-dossiers`: to cỡ nào, ghép từ gì, hỏng ở đâu.
2. Chọn Python (mục 3) hay canvas (mục 4).
3. Vẽ bóng dáng, rồi chất, rồi dấu đã dùng. Xem ở cỡ ba lần.
4. **Giữ nguyên cỡ khung hình cũ** khi vẽ lại, để chỗ đặt và ô va chạm không lệch.
5. Khai báo ô chân. Chạy `tests/do-vat.cjs`.
6. Xem trong phòng, cạnh nhân vật. Món đẹp một mình mà lấn át nhân vật là hỏng.
7. `tests/draw.cjs`, rồi so ảnh trước và sau.

Lỗi đã gặp: gỉ vẽ tràn ra ngoài chân giường mảnh (giới hạn theo bề rộng); rêu thành quả mọng (dùng `cushion`); tay đá tròn màu đỏ trông như máu (đổi sang đồng); vân đá cẩm thạch đậm quá thành rối sàn.
