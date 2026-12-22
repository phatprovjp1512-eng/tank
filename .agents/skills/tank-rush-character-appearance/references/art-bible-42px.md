# Tank Rush — 42px Anime-Chibi Art Bible & Cast Registry

Measured directly from the live Tank Rush arena (`dist/render.js`,
`dist/showcase.js`) and all 7 shipped character sprite sets in `assets/sprites/`.

---

## 1. Arena Backdrop & Lighting Context

Characters are viewed at `CAMERA_ZOOM = 1.5` over baked dungeon tiles (`Arena.bake` in `dist/render.js`):

| Surface | Mode | Hex Palette | Perceived Luminance (`L`) |
| --- | --- | --- | --- |
| Floor mortar / base | Classic / Quick / Royale / Test | `#1c192c` | `0.11` |
| Flagstone fills | Classic / Quick / Royale / Test | `#27233b`, `#2a2640`, `#2b2742`, `#2d2945` | `0.16 – 0.18` |
| Floor highlight lip | Classic | `#383354` | `0.22` |
| Floor fills | Explore | `#212539`, `#24283e`, `#262b42`, `#272d44` | `0.15 – 0.19` |
| Wall front brick | All | `#28243d`, `#383354` | `0.16 – 0.22` |
| Wall top cap | All | `#625b85`, highlight `#857dad` | `0.38 – 0.51` |
| Cast shadow | All | `rgba(11, 8, 20, 0.50)` | — |

**Design takeaway:**
The playable floor sits in cool indigo-violet darks (`L ≈ 0.16`).
- Warm hues (gold, copper, crimson, skin peach, amber, cream) and crisp cool lights (cyan, ice blue, mint, silver) pop immediately.
- Pure dark navy (`L < 0.20`), charcoal, or muddy purple-brown bodies **merge into the floor** unless framed by high-value focal clusters (`L >= 0.45`: bright hair/helmet/collar/scarf/weapon/glint).
- Do NOT lean on `RIM_BY_CHAR` to fix contrast — opponents and bots never wear the player rim!

---

## 2. 42px Anime-Chibi Proportion Grid (`56×48` Body Cell)

All heroes share the same vertical landmarks so the cast feels like one game world:

```text
y =  0.. 3  : top clearance margin (never touch y=0; reserved for tall plumes/ears/hats)
y =  4.. 6  : hair crown / top of headgear
y =  6..14  : hair volume (spiky bangs / braids / ponytail / goggles / headband)
y = 14..22  : face zone (width ~13-15px inside 18-20px hair silhouette)
  y = 15..18: anime eyes (2px wide x 3px tall: dark upper lash, iris mid+light, 1px white specular)
  y = 19..20: subtle blush / nose / scarf mask (Song Kiếm)
  y = 21..22: chin / jaw contour + neck shadow
y = 23..24  : collar / scarf / cape clasp
y = 24..34  : torso (chibi compact: 11-13px wide S/N, 9-10px wide E/W)
  y = 30..32: belt / sash / coat waist seam
y = 34..42  : lower coat / skirt / legs (hip hinge around y=34.5, knee around y=40)
y = 42..46  : boots / shoes (lowest opaque pixel MUST rest at y=46 on idle & contact frames)
y = 47      : bottom 1px safety margin (never touch cell edge y=47 if avoidable)
x = 28      : horizontal center line (`anchor = [28, 46]`)
```

For `64×60` action cells (`anchor = [32, 57]`):
- Shift body origin by `ox = +4`, `oy = +11` so body feet still land cleanly on `[32, 57]`.
- Extra `8px` horizontal and `12px` vertical margin prevents wide sword arcs, raised spears, and recoil lunges from clipping cell boundaries.

---

## 3. Complete 8-Hero Cast Visual Registry

Never duplicate an existing hero's primary silhouette, hair shape, weapon shape, or color cluster:

| ID (`engine`) | Manifest Key | Silhouette & Head Anchor | Core Outfit Palette | Weapon / Prop | Player Rim (`RIM_BY_CHAR`) | Shot Rim (`MY_SHOT_RIM`) | Visual Readability Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `red` | `nam-sung-luc` | Spiky brown hair + fluttering red scarf | Warm brown leather jacket, dark trousers | Pistol | `[255, 196, 132]` peach-orange | `#ffe1c1` | High readability (warm brown + bright red scarf) |
| `green` | `nu-tieu-lien` | Twin low pigtails + dark beret | Dark indigo tactical skirt/vest | SMG | `[150, 140, 208]` lavender | `#cac5e7` | Face + beret silhouette carry readability; dark skirt relies on skin/SMG glint |
| `hunter` | `lao-thu` | Wild spiky dark-blue hair + long red headband tails | Tan/camel tunic + teal trousers + quiver | Long javelin (diagonal silhouette) | `[140, 226, 190]` mint | `#c5f0de` | **Gold standard**: warm tan tunic + red headband + bright steel tip pop sharply |
| `engineer` | `ky-su-drone` | High copper-orange ponytail + forehead goggles | Bright orange jacket + teal pants + backpack + glowing cyan gauntlet | Floating shoulder drone + cyan orbs | `[255, 170, 96]` amber-orange | `#ffd4af` | **Gold standard**: warm copper/orange + bright cyan accents pop from all 8 angles |
| `blade` | `song-kiem` | High messy black ponytail + steel-blue shinobi face mask + trailing scarf tails | Dark slate-navy ninja wrap & split skirt | Twin bright steel short blades | `[140, 205, 255]` sky blue | `#cde9ff` | **Watch contrast**: dark navy outfit can blend into `#2a2640` floor without rim; relies on bright blades & blue scarf |
| `puppeteer` | `roi-su` | Shaggy rose-crimson hair + high coat collar + hovering hooded marionette | Dark umber coat with brass trim + cream shirt | Curved dagger + pale-masked wooden marionette | `[255, 214, 150]` warm gold | `#ffe6b8` | Rose-crimson hair + brass coat-tail trim pop cleanly; marionette relies on pale lacquer mask |
| `knight` | `hiep-si` | Spiky blonde hair + winged silver headband + flowing wine-red cape | Bright steel plate + cream/gold tabard | Broadsword + gold-trimmed tower shield | `[255, 228, 150]` sunlit gold | `#fff0c4` | Very high readability (bright blonde hair + bright steel + crimson cape) |
| `chakram` | `vong-dao` | High dark-teal ponytail with trailing jade ribbon + headband | Vivid jade-emerald martial tunic + gold sash | Twin golden chakram rings (`vong-dao-ring`) | jade/gold rim | bright gold rim | High readability (vivid emerald tunic + bright gold chakrams pop sharply on dark floor) |

### Unclaimed Visual Niches for Future Heroes (Hero #9+)

Good unused visual territories to propose next:
- **White / Silver / Ivory hair** (e.g., frost/cryo archer, alchemist, silver-haired duelist) — zero heroes currently use bright white/silver hair!
- **Wide-brimmed hat / conical straw hat / lantern hood silhouette** (distinct top-third shape from all spiky-hair & ponytail heroes)
- **Asymmetric heavy mechanical silhouette** (pneumatic hammer, twin steam-gauntlets, heavy crossbow, grappling harpoon, or chained flail — remember: no magic on base heroes!)
- **Warm magenta / coral / bright yellow-ochre primary coat** (unused across all 8 heroes)

---

## 4. Pixel Craft & Shading Rules

1. **Hue-Shifted Ramps (4–6 steps per material)**:
   - Dark end shifts toward cool purple/blue (`#14101d`, `#1c1420`, `#2c1220`).
   - Light end shifts toward warm yellow/cream (`#fbe6d6`, `#f7e39e`, `#ffd98f`).
   - Example skin ramp used across the cast: `#6e4652` (outline/deep) → `#c98f86` (shade) → `#ebc1ac` (mid) → `#fbe6d6` (lit).
2. **Selective Outline (Selout)**:
   - Outer boundary pixels blend `~42% local material + 58% #100c14` (or darkest step of that material ramp).
   - Keeps forms crisp against `#2a2640` floor without heavy black sticker edges.
   - Inner creases (hair clumps, coat lapels, armor plates) use 1 ramp step darker — never full outline ink inside small areas.
3. **Top-Left Lighting**:
   - Highlights sit on upper-left hair crown, left shoulder/collar, and top rim of boots/weapon.
   - Far limbs (back leg, far arm in E/SE/NE views) step down 1 full ramp shade for instant depth separation.
4. **Strict Direction Rules**:
   - `rowOrder` for all 8-dir sheets: `["N", "NE", "E", "SE", "S", "SW", "W", "NW"]`.
   - `N` (row 0): strictly back of head, cape/backpack/hair back — **zero face or eye pixels**.
   - `W`, `SW`, `NW` mirror `E`, `SE`, `NE` cleanly (swap weapon handedness only if intentionally asymmetric, and keep body silhouette mirrored).
   - Binary alpha ONLY (`0` or `255`). Zero semi-transparent anti-aliasing halos!
5. **Palette Discipline**:
   - Aim for **16–32 deliberate ramp colors** per character (up to ~48 after 4× box-filtered selective-outline blending). If a sheet has hundreds of noisy colors, it was likely sloppily downscaled without quantization — run cleanup/palette lock!

---

## 5. Single-Source-of-Truth Rule (`build.py` ↔ PNG)

Every character's sprite sheets in `assets/sprites/<id>-*.png` should have an up-to-date deterministic generator in `assets/art-src/<id>/build.py`:
- If you edit appearance in `build.py`, regenerate all PNGs, run `audit_appearance.py`, `audit_movement.py`, `check_sheets.py`, then `embed_sprites.mjs`.
- If you upgrade PNGs via a hybrid reference/cleanup workflow, export or update the build/cleanup script inside `assets/art-src/<id>/` so nobody overwrites the upgraded art by running an outdated `build.py`!
