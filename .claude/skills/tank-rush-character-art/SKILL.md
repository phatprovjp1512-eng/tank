---
name: tank-rush-character-art
description: Cầu nối cho mọi việc thiết kế và vẽ nhân vật của Tank Rush, gồm tướng mới, skin, sprite sheet pixel 42 px, hiệu ứng chiêu và vật phẩm bay. Nói rõ định dạng sheet của game (assets/sprites/manifest.json), các bước từ ý tưởng tới sheet chạy trong trận, các skill vẽ pixel và thiết kế nhân vật đã tích hợp trong .claude/skills, và các công cụ kiểm tra sheet, xem trước và nhúng vào dist/sprites.js. Dùng khi người dùng muốn thiết kế nhân vật hoặc skin mới, vẽ hay sửa sprite, thêm hiệu ứng cho chiêu, hoặc kiểm tra sprite của Antigravity.
license: MIT
---

# Tank Rush: thiết kế và vẽ nhân vật

Đọc tệp này trước khi dùng các skill khác trong `.claude/skills/`. Các skill kia viết cho game chung chung. Tệp này nói chúng khớp với game này ra sao.

**Trùm, đầu lĩnh, quái lớn: đọc `tank-rush-sculpt` trước** (kiểu hình chủ dự án đã chọn và bộ nặn khối). Tệp này dành cho tướng 42 px và định dạng sheet.

## Skill nào cho việc gì

| Việc | Skill | Ghi chú |
| --- | --- | --- |
| Tìm ý tưởng cho tướng: vai trò, hình dáng, màu, một năng lực hiện trên người | `hero-design` | Viết cho game siêu anh hùng 3D. Ở đây chỉ dùng mục 1–4 và 6–7. "Battle size" là nhân vật cao 42 px ở zoom 1.5. Bỏ qua phần ảnh trả phí và mô hình 3D. |
| Thiết kế chiêu Q và đòn đánh thường | `skill-design` | Viết cho auto-battler. Ở đây người chơi tự điều khiển, nên "tell" là thứ để đối thủ né. Không đo bằng Godot probe, mà bằng `tests/physics.cjs` và mô phỏng cân bằng (xem mục 5). |
| Người phụ, dân làng, quái nhỏ, công trình cho có chất liệu | `tank-rush-material` | Bộ cọ riêng ở `assets/art-src/chuyen-di/`. Không ghi đè sheet tướng. |
| Người phụ: khách, dân làng, người trong truyện | `tank-rush-npc` | Ba góc nhìn, khuôn chữ, tám bước đi, luật vẽ cánh tay, công cụ soi hình bóng và tay. Không dùng định dạng sheet ở mục 1. |
| Quái, boss, bot | `enemy-design` | Dùng khi game có quái. Hiện game chưa có boss (đã bỏ theo ý chủ dự án). |
| Soát lại thiết kế: cảm giác điều khiển, phản hồi, dễ đọc | `design-principles` | Dùng như danh sách câu hỏi trước khi chốt. |
| Vẽ nhân vật từ đầu bằng code, từng điểm ảnh | `pixel-art-studio` | Python + Pillow. Hợp nhất cho nhân vật chibi 42 px. Có `scripts/lpc.py` cho bộ động tác người. |
| Sinh nhân vật nhiều hướng, nhiều lớp, có bộ kiểm tra chất lượng | `pixel-art` (PixelForge) | Python + Pillow. `scripts/character_gen.py`, `scripts/quality_audit.py`, `scripts/sprite_clean.py`. |
| Có ảnh tham khảo (ảnh người dùng gửi) cần chuyển thành pixel, gắn xương, làm chuyển động | `codixel` | JS (Node), `core/pixel.js`. Luôn hỏi ảnh tham khảo khi vẽ chủ thể phức tạp. |
| Hiệu ứng chiêu: nổ, chém, phép, đạn | `pixelfx` | JS không phụ thuộc, 244 hiệu ứng mẫu, vẽ thẳng lên canvas. Hợp với game này nhất. |
| Hiệu ứng dạng sprite sheet từ đặc tả JSON, có kiểm tra tự động | `spritefx` | Python 3.11+, numpy, Pillow, jsonschema. |
| Động tác bay bổng, cứng đờ, đòn không có lực | `animation-principles` | Bắt đầu ở bảng triệu chứng. Soi nhịp thật bằng `fx-strip.cjs play:fire --hero <id>` của `tank-rush-visual-depth`. |

Các skill này được chép nguyên từ GitHub (giấy phép MIT, xem `.claude/skills/THIRD_PARTY.md`). Chỉ sửa đường dẫn và bỏ phần quảng cáo. Code của chúng chưa được chạy thử trong repo này. Lần đầu dùng, hãy chạy thử một ví dụ và xem kết quả trước khi tin.

## 1. Định dạng sprite của game

Tất cả nằm trong `assets/sprites/`. `manifest.json` mô tả từng sheet, các PNG nằm cạnh nó. `dist/sprites.js` nhúng manifest và PNG dạng data URI. Không sửa tay `dist/sprites.js`: chạy `embed_sprites.mjs` (mục 4).

Luật chung (`manifest.json`):

- `pixelHeight: 42`: nhân vật đứng cao khoảng 42 px.
- `binaryAlpha: true`: mỗi điểm ảnh trong suốt hẳn (alpha 0) hoặc đặc hẳn (255). Không khử răng cưa, không bóng mờ nửa trong suốt.
- Góc: 0 = E, 90 = S, 180 = W, 270 = N (trục y hướng xuống).
- `anchor` là điểm chân trong ô. Hàng điểm ảnh đặc thấp nhất của thân phải nằm trên hàng `anchor[1]`, lệch tối đa 2 px.

Bộ sheet chuẩn của một tướng (theo Lao Thủ, tướng mới nhất):

| Khóa | Ô | Lưới | Thứ tự | Dùng cho |
| --- | --- | --- | --- | --- |
| `move8dir` | 56×48, anchor [28,46] | 6 cột × 8 hàng | hàng N, NE, E, SE, S, SW, W, NW | chạy, 6 khung một vòng |
| `idle8dir` | 56×48, anchor [28,46] | 8 cột × 1 hàng | cột theo cùng thứ tự 8 hướng | đứng yên |
| `poses` | 56×48 (hoặc 62×48) | 6 × 1 | `colOrder` đặt tên từng cột | menu, khung dự phòng |
| `throw8dir` / `shoot4dir` / `roll4dir` / `leap4dir` | 64×60, anchor [32,57] (lăn: 56×48) | 6 cột × 8 hoặc 4 hàng | `rowOrder` ghi rõ, 4 hướng thường là E, S, W, N hoặc S, E, W, N | đòn đánh, chiêu. Có thể thêm `chargeCols`, `releaseCol`, `followCol`, `flashCols` |
| vật bay (`javelin`) | ô nhỏ, ví dụ 24×8 | 3 × 1 | `colOrder` (normal, charged, stuck) | đạn, lao. Vẽ hướng sang phải (E), game tự xoay |

Ô hành động lớn hơn (64×60) để vũ khí vung ra ngoài thân mà không chạm mép ô. Đặt tên tệp theo `<id-nhân-vật>-<khóa>.png`, ví dụ `ky-su-drone-move-8dir.png`. Mỗi mục trong manifest có `file`, `w`, `h`, `cols`, `rows`, `cellW`, `cellH`, `anchor`, `rowOrder` hoặc `colOrder`, có thể thêm `frames`. Với tướng mới, chép mục `lao-thu` rồi sửa.

Mã nối sheet vào game:

- `dist/showcase.js`: `CHAR_KEY_BY_STYLE` nối kiểu nhân vật (`outlaw`, `ranger`, `hunter`) với khóa trong manifest. Màu viền nằm ở bảng cạnh đó. `drawSheetHero(c, charKey, opts)` chọn sheet theo trạng thái (chạy, đứng, gồng, ném, bay). Tướng mới cần một nhánh riêng trong `drawSheetHero`, giống các nhánh `charKey === 'lao-thu'`.
- `dist/render.js`: vật bay và hiệu ứng trong trận (ví dụ lao đọc `characters['lao-thu'].javelin`).
- `dist/engine.js`: chỉ số và luật (`WEAPONS`, `CHARACTERS`). `dist/app.js`: `STARTERS` (tên, mô tả, màu trên menu).

## 2. Luật của chủ dự án (không được phá)

- Nam Súng Lục và Nữ Tiểu Liên là cùng một tướng, chỉ khác giới. Không làm chúng khác nhau về lối chơi.
- Skin chỉ là bề ngoài. Ví dụ: "Huyết Quỷ Thư" (sách ma thuật đỏ, quỷ cánh tím) là skin, không phải tướng gốc. Skin dùng chung khung hình và chỉ số với tướng gốc.
- Antigravity (một agent khác) cũng vẽ sprite và đẩy lên `main`. Trước khi làm, fetch `main`. Không ghi đè sheet của nó nếu chưa hỏi người dùng. Khi nó đổi ngoại hình, giữ bản của nó.
- Tự vẽ nhân vật gốc. Không chép nhân vật, hình hay tên của game khác.
- Không dùng API tạo ảnh trả phí. Mọi sprite vẽ bằng code (hoặc làm sạch từ ảnh người dùng đưa).
- Ảnh tham khảo của người khác: nếu game sẽ phát hành, nói với người dùng một lần, như `codixel` hướng dẫn.

## 3. Từ ý tưởng đến tướng chạy được

1. **Ý tưởng** (`hero-design` mục 1–4). Nêu vai trò còn thiếu trong đội hình hiện có: Nam/Nữ dùng súng nảy đạn, Lao Thủ ném lao và đâm từ trên trời. Kèm ba từ cảm giác, hình bóng ở 42 px, đúng một năng lực hiện trên người và hai, ba màu không trùng nhóm màu của tướng khác (đỏ, xanh lá, xanh ngọc đã dùng). Đưa 2–3 phương án để người dùng chọn. Chưa vẽ gì khi người dùng chưa chốt.
2. **Lối chơi** (`skill-design`). Mỗi đòn hỏi người chơi đúng một câu. Mỗi đòn có tín hiệu báo trước tỷ lệ với sức mạnh (chiêu mạnh phải báo rõ để né được). Ghi đủ số: sát thương ở chế độ máu và ở chế độ tim (`hearts`), băng đạn, hồi chiêu.
3. **Ảnh concept.** Vẽ nhanh bằng code (ví dụ trang HTML canvas rồi chụp bằng Playwright, hoặc `pixel-art-studio`). Gửi người dùng xem trước khi vẽ cả bộ.
4. **Vẽ sheet** (`pixel-art-studio` hoặc `pixel-art`). Viết script dựng hình tại `assets/art-src/<id>/build.py` để tạo lại được. Xuất thẳng PNG đúng lưới vào `assets/sprites/`. Theo vòng lặp của skill: vẽ, tự xem ảnh phóng to, sửa, ít nhất 2–3 vòng. Giữ các hàng mốc (đỉnh đầu, mắt, vai, thắt lưng, chân) trùng nhau giữa các hướng. Hướng N không có mặt.
5. **Kiểm tra sheet**: `check_sheets.py <id> --preview <scratchpad>/x.png`, rồi tự xem ảnh preview. Không được có lỗi. Cảnh báo ở ô vũ khí hay ô lăn là bình thường. Cảnh báo chân lệch anchor ở ô chạy hoặc đứng thì phải sửa.
6. **Manifest và nhúng**: thêm mục vào `manifest.json`, chạy `embed_sprites.mjs`.
7. **Nối mã** (danh sách đủ từng chỗ ở skill `tank-rush-hero-kit`): nhánh trong `drawSheetHero`, vật bay trong `render.js`, luật trong `engine.js`, `STARTERS` trong `app.js`, kiểm tra hợp lệ trong `network.js` nếu có trạng thái mới đồng bộ qua mạng.
8. **Kiểm thử và cân bằng** (mục 5, chi tiết ở skill `tank-rush-qa`), cập nhật `README.md` (mục tướng và bảng chỉ số), dựng lại, chụp màn hình thật trong trận và ở chế độ Test Nhân Vật.

## 4. Lệnh

Chạy từ thư mục gốc của repo:

```bash
python3 .claude/skills/tank-rush-character-art/scripts/check_sheets.py
```

```bash
python3 .claude/skills/tank-rush-character-art/scripts/check_sheets.py lao-thu --preview /tmp/claude-0/preview.png --scale 3
```

```bash
node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs
```

`embed_sprites.mjs --check` chỉ báo `dist/sprites.js` đã khớp với `assets/sprites/` hay chưa. Khi tạo, công cụ cho ra tệp giống từng byte với bản hiện có.

Hiệu ứng `pixelfx` (chạy trong `.claude/skills/pixelfx`):

```bash
node tools/list.mjs explosion
```

```bash
node tools/render.mjs explosions/small-explosion --sheet
```

## 5. Kiểm tra trước khi đẩy

```bash
timeout 118 node tests/physics.cjs
```

```bash
node tests/rooms.cjs
```

```bash
node build.mjs && node tests/worker.mjs && node bundle.cjs releases/Tank-Rush.html
```

Sau đó tạo lại `SHA256SUMS` theo cách ghi trong README. Lệnh `sha256sum -c SHA256SUMS | grep -vc ": OK$"` phải in ra `0`.

Cân bằng: so sát thương mỗi trận của tướng mới với Nam/Nữ trong mô phỏng bot nhiều lượt, ở cả chế độ máu lẫn chế độ tim. Mục tiêu nằm trong khoảng 0,85–1,2 lần tướng súng. Ghi rõ số lượt mô phỏng và gọi đó là bot tự chơi, không phải thử thật với người.

## 6. Hiệu ứng trong game này

Game vẽ hiệu ứng bằng mã trong `dist/render.js` (Canvas 2D, zoom 1.5, máy chủ phòng tính luật). Có hai cách:

- Vẽ trực tiếp: lấy cách làm từ một hiệu ứng `pixelfx` (thời gian, dải màu, khung trắng lóe 1–2 khung, khói tan chậm), viết lại gọn trong `render.js`. Không chép cả thư viện vào `dist/`.
- Nướng sẵn thành sheet nhỏ (`pixelfx --sheet` hoặc `spritefx build`), thêm vào manifest như một sheet của tướng, rồi `render.js` phát theo khung.

Hiệu ứng chỉ là hình ảnh. Không để hiệu ứng thay đổi luật trận. Sát thương và va chạm luôn do `engine.js` tính.
