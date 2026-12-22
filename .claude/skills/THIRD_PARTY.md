# Skill làm game: vẽ pixel, nhân vật, bản đồ

Các skill trong thư mục này được Claude Code tự nạp khi làm việc trong repo. Bắt đầu từ `tank-rush-character-art/SKILL.md` khi vẽ hay thiết kế nhân vật, và từ `tank-rush-map-design/SKILL.md` khi làm bản đồ: hai tệp này nói định dạng của Tank Rush và skill nào dùng cho việc gì.

## Nguồn

Ngày lấy về: 19/12/2026. Tất cả đều dùng giấy phép MIT. Tệp `LICENSE` gốc nằm trong thư mục của từng skill.

| Thư mục | Nguồn | Commit | Đã chép | Đã sửa |
| --- | --- | --- | --- | --- |
| `pixel-art-studio` | github.com/Gamezxz/pixel-art-studio | `f8c246635c46` | SKILL.md, references, scripts, examples | Đường dẫn cứng `/Users/game/...` đổi thành `.claude/skills/...`; "mở tệp" đổi thành "đọc và gửi cho người dùng"; thêm dòng ghi chú đầu tệp |
| `codixel` | github.com/mankidev/codixel | `604a9dcbcc4e` | SKILL.md, core/pixel.js | Chỉ thêm dòng ghi chú đầu tệp |
| `pixel-art` (PixelForge) | github.com/ervareza/agent-skill-pixel-art (thư mục `skills/pixel-art`) | `c56b62004923` | Toàn bộ thư mục skill | Đường dẫn ví dụ; thêm dòng ghi chú đầu tệp |
| `pixelfx` | github.com/patch-gg/pixelfx | `5294518ce7c7` | SKILL.md, src, tools, docs/AUTHORING.md, docs/CATALOG.md, package.json, NOTICE.md | Mục "Before anything" trỏ tới bản đã chép trong thư mục này; bỏ mục 5 (quảng cáo đăng game lên Patch, có lệnh `curl ... \| sh`) |
| `spritefx` | github.com/HoangLong256/spritefx | `e5867cc05f6e` | SKILL.md, fx, references, palettes, docs/ARCHITECTURE.md, pyproject.toml, examples dưới 200 KB | Thêm dòng ghi chú đầu tệp. Bỏ tests và 4 ví dụ lớn (confetti, hex_barrier_hit, rocket_thruster, petal_gust) |
| `hero-design`, `enemy-design`, `skill-design`, `design-principles` | github.com/twglhk/gamedev-agent-skills | `1a6de03b29c2` | SKILL.md và references (bỏ evals) | Thêm dòng ghi chú đầu tệp |

`tank-rush-character-art` do Claude viết cho repo này (không phải mã bên ngoài).

## Skill bản đồ

Ngày lấy về: 22/12/2026.

| Thư mục | Nguồn | Giấy phép | Commit | Đã chép | Đã sửa |
| --- | --- | --- | --- | --- | --- |
| `level-design`, `procedural-gen`, `roguelike` | github.com/gamedev-skills/awesome-gamedev-agent-skills (thư mục `skills/disciplines/level-design`, `skills/disciplines/procedural-gen`, `skills/genres/roguelike`) | Apache 2.0 (`LICENSE` và `NOTICE` gốc chép vào thư mục của từng skill) | `2edd54a2af72` | SKILL.md và references | Thêm một dòng ghi chú ngay sau phần đầu tệp, trỏ tới `tank-rush-map-design` |

`tank-rush-map-design`, `tank-rush-hero-kit` và `tank-rush-qa` do Claude viết cho repo này.

Đã kiểm tra trước khi chép: đọc SKILL.md, dò mọi tệp tìm lệnh cài đặt, lệnh mạng, lời nhắc chèn ẩn và đường gửi dữ liệu ra ngoài. Chỉ có liên kết tới tài liệu gốc (Godot, Python, .NET). Các skill này chỉ có ví dụ mã trong tài liệu, không có script để chạy.

Không tích hợp: `fcsouza/agent-skills` (`level-design`, `procedural-gen`; giấy phép MIT, nhưng trùng tên với hai skill trên và chủ yếu là mẫu tài liệu), `MengTo/Skills` `author-game-levels` (viết cho màn 3D Three.js), `Donchitos/Claude-Code-Game-Studios` `team-level` (quy trình điều phối nhiều agent, không phải kỹ thuật làm bản đồ).

`pixelfx/NOTICE.md` ghi phần mã chuyển thể từ Sprite Fusion (Hugo Duprez, MIT) và Hollow Crown (rehan-remade, MIT).

## Đã kiểm tra trước khi chép

- Đọc SKILL.md của từng skill, dò các tài liệu tìm lệnh chèn ẩn, lệnh cài đặt và đường gửi dữ liệu ra ngoài.
- Quét toàn bộ mã tìm lệnh mạng, lệnh chạy chương trình khác, `eval` và lệnh xóa tệp. Kết quả:
  - không có lệnh gọi mạng;
  - PixelForge `pixel_studio.py` chỉ gọi lại các script của chính nó;
  - pixelfx gọi `ffmpeg` để xuất GIF/MP4 (tùy chọn) và có máy chủ xem thử chạy cục bộ;
  - spritefx chỉ xóa thư mục kết quả của chính nó.
- Chưa chạy thử mã của các skill bên ngoài trong repo này. Lần đầu dùng, hãy chạy một ví dụ rồi xem kết quả.

## Không tích hợp

| Repo | Lý do |
| --- | --- |
| with-pebbly/aseprite-ai-artist, willibrandon/pixel-plugin, các Aseprite MCP | Cần phần mềm Aseprite |
| pkid9212/pixelbanana-skills, ianlintner/ai-pixel-art-image-generation | Cần API tạo ảnh trả phí (Gemini, GPT-Image) |
| MatsuriMW/ai-character-design-skill | Giấy phép CC BY-NC-SA (cấm dùng thương mại); viết để soạn lời nhắc cho máy tạo ảnh |
| miketropi/character-animation-skill, twglhk char-3d-source / char-anim / blender-anim | Quy trình 3D (Blender, Tripo) |
| baenv/beanfx | Cần dựng bộ công cụ Rust |
| charolettebradford1361985svo-bit/stable-sprite-animation | Bản đăng lại của người khác, cần máy tạo ảnh |
