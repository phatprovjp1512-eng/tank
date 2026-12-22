---
name: game-art-direction
license: MIT
description: Use when running an art direction pass, visual overhaul, or polish arc on any 2D or 3D game—including establishing visual identity, upgrading world scenes, shaders, lighting, atmosphere, 2D/3D hero assets, or unifying UI with the game world—especially when visuals look like an early prototype, plastic, inconsistent, or mobile-like, or when tempted to ship procedural placeholders, keep stale prototype specs, or sign off from a single distant screenshot.
---

> Chép từ github.com/dethrandir/game-art-direction (MIT, xem LICENSE). Với Tank Rush, đọc `tank-rush-graphics/SKILL.md` trước. Ở đây toàn bộ cảnh vẽ bằng code, không dùng máy tạo ảnh trả phí, nên bỏ qua cổng 1 và các đoạn nói về mua lượt tạo ảnh hay mô hình 3D. Phần dùng được: soát các bề mặt cùng họ, chụp, tự chê, sửa, chụp lại, và nói thật phần còn thiếu. Skill `game-ui-discipline` được nhắc tới không có ở đây.

# Game Art Direction

An art direction pass transforms a working game into an unmistakable, cohesive visual world—it does not timidly polish early prototype chrome.

**Core principle:** Art direction is judged by rendered pixels and motion across every camera scale, never by code structure or intentions. **Violating the letter of these gates is violating their spirit.**

**Companion skill:** Use `game-ui-discipline` alongside this skill for UI copy, information hierarchy, and layout hygiene. This skill governs whole-game visual direction, world/asset craft, lighting/shaders, World↔UI cohesion, and visual verification.

---

## When to Use

- Elevating a 2D or 3D game from prototype/demo visuals toward commercial craft
- Establishing or overhauling visual identity, world/map art, shaders, lighting, atmosphere, 2D/3D hero assets, or World↔UI visual unity
- Running multi-pass autonomous visual polish arcs across an engine (Godot, Unity, Unreal, custom) or web/canvas stack

**Do not use for:** Pure gameplay simulation logic, backend/netcode changes, or text-only UI copy cleanup (use `game-ui-discipline`).

---

## Non-Negotiable Quality Gates

### 1. No Procedural Placeholders for Hero Assets
Player-inspectable focal subjects (characters, units, hero vehicles, signature landmarks, key props, illustrations) must use real authored or generated craft pipelines—not primitive geometry (`box`/`cylinder`/`sphere` stand-ins) or rushed kitbashes.
- **No silent fallback:** If a 2D/3D generator, DCC tool, or engine import fails, debug the error or stop and report the exact failure and attempted path. Never quietly downgrade to procedural placeholders.
- **No "first pass / next turn" deferral:** Do not ship knowingly sub-par placeholders and pitch "making them good" as follow-up work. Either meet the bar for the current scope or prove the concrete blocker.
- **Full asset pipeline required:** Concept/reference → asset production → deterministic DCC cleanup & normalization → engine integration matching repo import conventions → **close-up in-game visual proof**. Delete legacy placeholder paths once replaced.

### 2. Override Stale Prototype Specs & Technical Ceilings
- **When the user asks for a visual overhaul, provides new references, or grants creative autonomy:** Treat early-prototype `DESIGN.md` palettes, demo UI styling, and restrictive prototype camera/terrain/lighting limits as superseded. Build to the target visual standard and update `DESIGN.md` to match.
- **When references are provided:** Anchor palette, proportion, lighting mood, and material finish to the references—not inherited defaults.
- **Question ceilings that cap craft:** If shallow camera zoom/pitch, coarse terrain seams, or flat lighting prevent assets from reading cleanly, upgrade those structural layers rather than painting around them.

### 3. Data-Probe Before Authoring
Never assume simulation or dataset completeness before producing data-driven art (portraits, regional cities, economies, battlefields, biomes).
- Run a quick probe on the real live game dataset first.
- Bind bespoke/historical art strictly where authentic records exist; use dignified, non-fabricated fallbacks (heraldry, crests, flags, regional styles) where data is sparse. Never fabricate generic filler to fake 100% coverage.
- Keep art passes strictly visual/presentational—never corrupt gameplay simulation rules or picking/collision invariants.

### 4. Sibling Surface & Parallel-Path Parity
Upgrading one element in a semantic material or atmosphere family creates an immediate "cheap/plastic" contrast next to un-upgraded siblings.
- **Every family upgrade requires a sibling audit:**
  - *Water:* ocean upgraded → also inspect inland lakes, wide rivers, narrow streams, harbors under specular/grazing sun angles.
  - *Seasons/Weather:* winter snow on terrain & trees → also inspect city roofs, imported 3D buildings, farmland, and roads.
  - *Overlays/Borders:* zoom-fading terrain border shader → also inspect secondary mesh/ribbon border shaders.
  - *Entities:* replacing front-line unit mesh → also inspect patrols, garrisons, and every secondary spawn context.
- Shared world-space truth: Terrain, foliage, procedural geometry, imported 3D assets, and post-processing must share one heightfield, sun vector, zoom curve, and seasonal/atmosphere state.

### 5. Mandatory Pass A → Critique → Pass B + Multi-Axis Visual Proof
Never commit an art pass from a single static gameplay screenshot.
- **Double-pass loop:** Capture Pass A → inspect rendered pixels critically → list concrete visual defects (scale, grounding, slope warping, lighting mismatch, dye bleed, repetition, clutter) → patch → re-capture Pass B and verify every fix.
- **Close-up inspection is mandatory:** Verify hero assets from a dedicated close-up camera (lowering camera near-plane if needed) *and* from normal gameplay and strategic distances.
- **Motion requires video:** Anything animated (water, weather, camera transitions, walks, traffic, combat FX) must be verified with short runtime video clips—stills conceal boiling shaders, foot-sliding, flicker, and harsh swoops.
- **Multi-resolution & multi-context:** Verify at both standard and minimum target resolutions (e.g., `1920×1080` and `1280×720`), across distinct biomes/hemispheres/seasons, and with long localized text where UI appears.

---

## Ordered Art Direction Workflow

Follow these five stages in order during an art pass:

### Stage 1 — Charter, Tool Inventory & Data Probe
1. **Define the Visual Thesis & Multi-Scale Promise:**
   - One physical/material anchor (e.g., *period oil painting + printed atlas + aged brass*, *hand-inked woodblock + warm lantern light*).
   - Explicit visual goal at every distance: *Far / Strategic* (instant readability) · *Mid* (living world) · *Close* (tactile diorama) · *UI Frame* (unified materiality).
   - Prioritize distinctive identity over generic parity—a screenshot should be recognizable as *this* game.
2. **Inventory Available Craft Tools Upfront:** Check all installed 2D image generators, 3D generators, local DCC tools (e.g., Blender—search standard install paths if not on `PATH`), audio/shader tools, and headless/live screenshot & video capture tools. Never forget an available tool and regress to code-only defaults.
3. **Clarify Metered Budgets Once:** If paid/credit-metered generation is available and no limit was stated, check balance/unit cost and ask once for a cap. Once authorized, execute autonomously within cap without permission-stalling.
4. **Probe Live Game Data & Isolate Branch:** Inspect real datasets/scenes before authoring, and keep commits scoped to clean, verifiable visual milestones.

### Stage 2 — Dependency-Ordered Execution Sequence
When tackling multi-domain art overhauls, sequence work so earlier layers inform later ones:
1. **Hero Assets & Motion:** Establish focal craftsmanship and scale anchors first (prove pipeline on one vertical-slice asset before scaling spend).
2. **World Geometry, Grounding & Environmental Storytelling:** Build regional variety, landmarks, infrastructure, and living ambient motion; break procedural repetition deliberately.
3. **Global Lighting, Shaders & Atmosphere:** Unify all assets under shared light temperature, atmospheric perspective, seasonal/weather truth, and calibrated motion.
4. **World-Harmonized UI & Legacy Pruning:** Re-audit UI surfaces against the evolved world; redesign clashing prototype chrome and **delete superseded legacy layers** (e.g., old 2D icons still sitting on top of 3D cities).
5. **Identity & Choreographed Staging:** Opening identity, title/loading screens, audio mood, and event staging that let key moments breathe.

### Stage 3 — Genre Dignity, Restraint & Analytical Protection
- **Restraint beats spectacle:** Never inflate scale, gloss, or saturation just to make new art "pop"—that produces mobile-game toy clutter. Match material finish, proportion, and motion calm to the genre's weight.
- **Zoom-aware attenuation:** Fade tactical/political overlays (borders, hatching, ribbons) as the camera zooms in so physical craft breathes; cull micro-detail (contact shadows, dense noise) at far zoom for clarity and GPU headroom.
- **Protect analytical/data modes:** Strategic/data map overlays must bypass decorative clutter and heavy post-processing so gameplay legibility never degrades.
- **Player input beats cinematics:** Decorative camera transitions must always yield cleanly to player zoom/pan input.

### Stage 4 — Craft Execution & Holistic Cohesion Audit
For detailed technical craft rules (concept-first prompts, DCC pivot/scale contracts, terrain conformance by asset class, selective color masking, grounding, anti-repetition, and sibling parity checklists), read [references/asset-and-shader-craft.md](references/asset-and-shader-craft.md).

For multi-axis capture matrices, motion checks, quantitative perf/flicker checks, and automated visual-invariant tests, read [references/visual-verification-matrix.md](references/visual-verification-matrix.md).

### Stage 5 — Lock Gains & Deliver an Honest Handoff
1. **Lock visual invariants in automated checks:** Assert that hero nodes bind real imported meshes/textures (preventing silent regression to primitives), dynamic spawns stay bounded and inside valid masks/boundaries, and timers use wall-clock time rather than frame counts.
2. **Deliver a structured, candid Art-Book Handoff** containing these REQUIRED sections:
   - **Visual Proof:** Curated before/after stills (same camera where applicable) + motion clips for animated features.
   - **Capture Provenance Tags:** Explicitly label every image/clip as `gameplay camera` vs `close-up inspection camera`, and `live simulation` vs `forced-state capture` (e.g., forced date/season/war).
   - **Asset & Budget Accounting:** Produced assets, triangle/texture specs, and exact metered credits spent vs cap.
   - **Verification & Performance:** Resolutions/locales/biomes verified, automated tests passed, and *both* sub-metric and end-to-end frame-time/perf results honestly reported.
   - **Remaining Gaps & Approximations:** Explicitly disclose approximations (e.g., distance-based shallows vs bathymetry, unrigged meshes, shared base silhouettes, non-historical flourishes) without hiding them.

---

## Common Rationalizations

| Excuse | Reality |
|---|---|
| "Let's use procedural primitives for this first pass and upgrade next turn" | "First pass" placeholders waste review cycles and violate the art bar. Finish the hero pipeline now or report the concrete blocker. |
| "I'll save the user's generation credits by scripting hero models in code" | Authorized budget exists to achieve hero quality. Don't undercut the visual bar to hoard approved credits. |
| "The API returned a parameter error, so I'll silently fall back to procedural" | A flag error takes minutes to fix. Silent fallback hides broken pipelines and ships sub-par art. Fix or report explicitly. |
| "Players mostly play zoomed out, so gameplay-camera stills are enough" | Close-ups expose floating bases, slope-warped roofs, dye bleed, and broken UVs that ruin trust the moment a player zooms in. |
| "The ocean shader looked great in my harbor screenshot" | Sibling surfaces (lakes, rivers, streams) still look like flat plastic until audited under grazing light. |
| "The old `DESIGN.md` says bright white parchment, so I shouldn't touch the UI" | During an explicit art overhaul, clinging to prototype specs creates World↔UI clash. Supersede and update `DESIGN.md`. |
| "I'll generate generic archetype portraits so all 150 factions look filled" | Fake portraits for missing data cheapen authenticity. Probe the dataset and use dignified heraldry/emblems where records don't exist. |
| "The screenshot looks sharp—no need for a video clip" | Stills hide boiling water shaders, jittery animations, foot-sliding, and jarring camera swoops. Capture motion for animated work. |
| "One pass looks clean enough; let's move on to more features" | Pass A always hides subtle flaws (cloned props, wide shallow bands, over-bright stone). Pass A → Critique → Pass B is where craft happens. |

---

## Red Flags — STOP and Correct Immediately

- Writing `BoxMesh` / `CylinderMesh` / primitive geometry for a player-inspectable hero asset when craft tools are available
- Catching a generator/import error and continuing with a placeholder without reporting it
- Signing off on a visual milestone with only zoomed-out or pre-lighting-change screenshots
- Shipping animated water, weather, cameras, or characters without inspecting a video clip
- Upgrading oceans, winter ground, or a border shader without checking lakes/rivers, roofs/farms, or parallel border shaders
- Leaving old 2D icons/sprites underneath newly built 3D replacements
- Polishing a disconnected prototype UI instead of harmonizing it with the newly enriched world
- Presenting forced-state or inspection-camera shots without labeling them honestly
- Stopping after every micro-step when granted autonomous multi-pass runway (or conversely, skipping self-critique to rush scope)
