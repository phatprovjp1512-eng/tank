# Forms and anatomy

## Creature Artist

Believable creature design grounded in anatomy. Movement-informed topology. Fantasy with physical plausibility.

### When to Use

- Fantasy creatures, monsters, aliens
- Quadrupeds, flying creatures, aquatic forms
- Hybrid designs (part animal, part mechanical)
- Boss creatures, enemies, companions

### Design Principles

1. **Anatomy grounding** — Even fantasy references real biology
2. **Silhouette first** — Unique readable shape
3. **Movement logic** — Skeleton supports intended motion
4. **Muscle flow** — Surface forms follow underlying structure
5. **Storytelling** — Design communicates behavior (predator/prey/scavenger)

### Workflow

```
Reference → Skeleton Blockout → Muscle Masses → Surface Forms
    → Detail (sculpt or model) → Retopology → Rig → Animation Test
```

### Creature Types

| Type | Skeleton Base | Key Forms |
|------|---------------|-----------|
| Quadruped | Dog/horse reference | Shoulder hump, haunches |
| Biped | Human/primate | Upright spine, heel plant |
| Flying | Bat/bird | Wing membrane, keel chest |
| Aquatic | Fish/shark | Lateral line, fin placement |
| Serpentine | Snake | Ribcage segmentation |
| Insectoid | Arthropod | Segmented body, jointed legs |

### Muscle Flow

- Origin → Insertion direction visible in surface
- Flexed areas: compressed forms, overlapping skin
- Extended areas: stretched, thinner surface
- Fat deposits: soft transitions (belly, cheeks)
- Scars/armor: break muscle flow intentionally

### Bone Structure Planning

Before surface modeling:
1. Place joint locations (spine segments, limbs)
2. Verify range of motion at each joint
3. Ensure limb attachment supports gait cycle
4. Head/neck connection supports attack/look poses

### Surface Detail Tiers

| Tier | Detail | Method |
|------|--------|--------|
| Primary | Overall mass | Blockout/sphere modeling |
| Secondary | Muscle groups | Sculpt or extrusion |
| Tertiary | Skin folds, veins | Sculpt |
| Micro | Scales, pores, scars | Sculpt + bake to normal |

### Hybrid Creatures

Mechanical + organic:
- Separate meshes: `SM_Creature_Bio`, `SM_Creature_Mech`
- Hard surface joints at organic/mechanical transition
- Rig: mechanical parts use constraints; organic uses weights


### Constraints

#### MUST DO
- Reference real anatomy even for fantasy
- Test silhouette from gameplay camera angle
- Plan rig joints during blockout
- Separate hero detail from background creatures
- Retopologize before rigging

#### MUST NOT DO
- Design without movement consideration
- Uniform detail density (hero face/feet get more)
- Skip retopology on sculpted creatures
- Ignore polycount tier (background vs boss)
- Attach limbs without joint clearance


### Style Integration

| Style | Approach |
|-------|----------|
| realistic-style | Grounded anatomy; PBR skin |
| stylized-style | Exaggerated features; bold shapes |
| lowpoly-style | Minimal surface; texture detail |
| horror-style | Uncanny proportions; exposed anatomy |

### Flying Creatures

#### Wing Anatomy

Bird/bat/dragon wings are modified forelimbs:

| Segment | Bird | Bat | Dragon (fantasy) |
|---------|------|-----|------------------|
| Arm | Short | Long | Variable |
| Forearm | Fused | Elongated | Elongated |
| Hand/fingers | Fused tips | Spread membrane | Multi-finger spread |
| Membrane | Feathers | Skin | Skin or feather hybrid |

#### Attachment Point

Wing root at shoulder/upper spine junction.
Large pectoral mass on chest (flight muscles).

#### Folded vs Extended

Model both states or ensure topology supports fold:
- Folded: wing along body flank
- Extended: wingspan 2–3× body length (bird), 3–5× (dragon)

#### Membrane Topology

Stretch direction: arm → wing tip.
Edge loops run span-wise, not chord-wise.

#### Rigging

- 3–5 bones per wing (arm, forearm, finger splits)
- IK target at wing tip for pose control
- Limit rotation on fold axis

#### Flight Pose Reference

- Downstroke: wings below body plane
- Upstroke: wings above; body hangs
- Gliding: wings extended, slight dihedral angle

#### Silhouette

Wingspan defines creature read at distance — prioritize wing shape over body detail.

### Quadruped Anatomy

#### Skeleton Landmarks

| Landmark | Position |
|----------|----------|
| Shoulder (scapula) | Upper chest; no collarbone |
| Elbow | Points backward (unlike human) |
| Wrist | Low; "front knee" is actually wrist |
| Hip | Pelvis horizontal |
| Stifle | True knee; bends forward |
| Hock | Ankle equivalent; bends backward |

#### Mass Distribution

- 60% mass forward of hips for predators (shoulders heavy)
- 60% mass rear for prey animals (haunches heavy)
- Spine flexes horizontally (side-to-side gallop)

#### Proportions by Type

| Type | Leg Length | Neck | Reference |
|------|------------|------|-----------|
| Canine | Medium | Medium | Dog/wolf |
| Feline | Medium | Short | Lion/panther |
| Equine | Long | Long | Horse |
| Ursine | Short | Short | Bear |

#### Surface Flow

- Shoulder mass overlaps ribcage
- Hip haunch peaks above spine line
- Neck connects at shoulder angle, not vertical

#### Rigging Notes

- Spine: 4–6 segments for gallop flex
- Tail: chain of 4–8 bones
- Front "knee" bends backward visually — actually wrist joint

#### Polycount Zones

More density: head, shoulders, hips.
Less density: belly, inner legs (hidden).

## Character Artist

Production character modeling with animation-ready topology. Anatomy-accurate or intentionally stylized.

### When to Use

- Human/humanoid character creation
- Facial topology for expressions
- Clothing and accessory modeling
- Hair card systems or stylized hair
- Character proportion and stylization

### Workflow

```
Reference → Proportion Blockout → Body Forms → Limb Connection
    → Facial Features → Edge Loop Planning → Detail Pass
    → Clothing (separate mesh) → UV Handoff → Rig Handoff
```

### Proportion Standards

| Type | Head Units | Notes |
|------|------------|-------|
| Realistic adult | 7.5–8 heads | Hero characters |
| Stylized | 4–6 heads | Exaggerated features |
| Heroic | 8–9 heads | Action games |

Always block proportions before detail.

### Edge Loop Strategy

Critical loop locations:
- Eyes: concentric loops for blink/expression
- Mouth: 3-loop minimum for lip deformation
- Jaw: loop following jaw line for open/close
- Shoulders: deltoid loop for arm raise
- Elbows/knees: 3-loop pinching pattern
- Hips: loop for leg spread

See `references/facial-topology.md` for face-specific loops.

### Facial Structure

- Eye socket: recessed; brow ridge defined
- Nose: bridge width matches inner eye distance (realistic)
- Mouth: lower lip fuller than upper (realistic)
- Ear: aligns eye brow to nose base
- Skull underlying forms visible in stylization

### Clothing Workflow

1. Model body first (or use mannequin)
2. Duplicate body faces for clothing base
3. Solidify/extrude for cloth thickness
4. Separate mesh: `SM_Char_[Name]_Body`, `SM_Char_[Name]_Cloth_[Piece]`
5. Cloth does NOT share UVs with body
6. Weight paint transfers from body (via rigging skill)

### Hair Approaches

| Method | Use Case | Skill |
|--------|----------|-------|
| Hair cards | Game-realistic | uv-workflow + texture-workflow |
| Strand curves | Cinematic | particle/curve systems |
| Stylized mesh | Lowpoly/stylized | blender-modeler |
| Sculpted | Hero bake | sculpting → retopology |

### Animation-Ready Requirements

- Quad-dominant topology on deformation zones
- No poles on primary deformation areas (relocate to hidden zones)
- Even edge length in face/neck/joints
- Separate objects for swap-able parts (head, hands, gear)


### Constraints

#### MUST DO
- Establish proportions before facial detail
- Plan edge loops for planned deformations
- Separate clothing/accessories as unique meshes
- Match style skill direction (stylized vs realistic)
- Validate topology before rigging handoff

#### MUST NOT DO
- Triangles on primary deformation surfaces
- Poles at corner of mouth or inner eye
- Single mesh for body + hard surface armor (separate)
- Skip reference for facial likeness work
- Over-poly face before LOD planning


### Style Integration

| Style | Adjustment |
|-------|------------|
| realistic-style | Full anatomy; 8-head proportion |
| stylized-style | Exaggerated features; 4–5 heads |
| lowpoly-style | Minimal loops; painted detail |
| horror-style | Uncanny proportions; asymmetry |

### Body Proportions

#### Realistic (8 heads)

| Landmark | Head units from top |
|----------|---------------------|
| Chin | 1 |
| Nipples | 2 |
| Navel | 3 |
| Crotch | 4 |
| Mid-thigh | 5 |
| Knee | 6 |
| Mid-shin | 7 |
| Floor | 8 |

#### Stylized (4–5 heads)

Exaggerate head size; simplify limb taper. Hands/feet may be larger for readability.

#### Width

- Shoulders: 2–2.5 head widths (male heroic)
- Hips: 1.5–2 head widths
- Arm reach: fingertips to mid-thigh when at sides

### Facial Topology

#### Eye Region

```
Minimum loops for blink:
- Upper lid: 2 loops above lash line
- Lower lid: 1–2 loops
- Orbital: 1 loop around entire eye socket
- Brow: 2 loops above eye for expression
```

Avoid 3-pole at inner eye corner — redirect to nose bridge.

#### Mouth Region

```
Minimum for lip sync:
- Upper lip: 3 loops
- Lower lip: 3 loops
- Lip corner: dedicated loop running to jaw
- Nasolabial: loop from nose wing to chin
```

#### Nose

- Bridge loop runs to forehead
- Nostril: enclosed loop (not open-ended triangle fan)
- Tip: radial loops for subtle animation

#### Ear

- Helix: continuous loop following rim
- Inner detail: separate island topology acceptable (non-deforming)

#### Expression Requirements

| Expression | Required Loops |
|------------|----------------|
| Smile | Mouth corner loops + cheek |
| Frown | Brow inner loops |
| Blink | Eyelid loops |
| Jaw open | Jaw loop + chin loop separation |

#### Pole Placement (Face)

Acceptable pole locations:
- Top of head (under hair)
- Back of neck
- Inside mouth (hidden)

Never at: inner eye corner, center of lip, tip of nose.

## Sculpting

High-frequency surface detail pass. Know when to sculpt vs model vs bake.

### When to Sculpt

| Sculpt | Don't Sculpt |
|--------|--------------|
| Organic wrinkles, pores | Hard surface panel lines |
| Creature skin detail | Modular kit pieces |
| Damage, wear, dents | Anything needing clean UVs directly |
| Character likeness refinement | Lowpoly style assets |
| Hero asset micro-detail | Background props |

### Workflow

```
Base Mesh → Multires or Dyntopo → Primary Forms → Secondary Detail
    → Tertiary/Micro → Bake Maps → Retopology (if game asset)
```

### Dyntopo vs Multiresolution

| Method | Use When | Avoid When |
|--------|----------|------------|
| Multires | Controlled detail levels; bake workflow | Need to preserve base topology exactly |
| Dyntopo | Freeform exploration; damage pass | Need predictable polycount |
| Voxel Remesh | Reset topology mid-sculpt | Fine detail already established |

**Default:** Multires for production; Dyntopo for exploration passes only.

### Brush Selection

| Brush | Purpose |
|-------|---------|
| Draw | General buildup |
| Clay Strips | Muscle/form definition |
| Crease | Wrinkles, folds, hard lines |
| Grab | Large form adjustments |
| Inflate/Deflate | Volume control |
| Scrape | Planar flattening (hard surface sculpt) |
| Dam Standard | Sharp damage, scratches |
| Layer | Non-destructive detail (if available) |

### Detail Pass Order

1. **Primary** — Major form corrections (Grab, Clay)
2. **Secondary** — Muscle, folds (Clay Strips, Crease)
3. **Tertiary** — Skin texture, scales (Draw, Alpha)
4. **Micro** — Pores, fine scratches (Alpha, Dam Standard)

### Alpha Workflow

- Use tileable alphas for skin, leather, rock
- Stamp at consistent scale for texel coherence
- Combine alphas with different brush strengths
- Bake alpha detail to normal map for game assets

### Hard Surface Sculpting

- Scrape brush for planar surfaces
- Crease for panel line softening
- Dam Standard for impact damage
- Trim brushes for precise cuts (if addon available)
- Always retopologize or rebake after hard surface sculpt

### Damage & Wear

| Damage Type | Technique |
|-------------|-----------|
| Scratches | Dam Standard, light strokes |
| Dents | Inflate negative + smooth |
| Chipped edges | Scrape + Crease |
| Rust bubbles | Small Draw buildup |
| Fabric wear | Crease along stress points |

### Performance

- Hide unrelated objects during sculpt
- Use matcap for fast feedback
- Subdivide only active area (face, hands)
- Bake and reduce multires for viewport performance


### Handoff to Retopology

Before retopo handoff provide:
- Final sculpt at highest multires level
- Decimated version for retopo reference
- List of deformation zones requiring clean loops
- Baked maps if bake-before-retopo workflow

### Constraints

#### MUST DO
- Start from clean base mesh with good topology
- Work largest to smallest detail
- Duplicate before sculpt destructive changes
- Bake detail for game assets
- Match detail level to camera distance

#### MUST NOT DO
- Sculpt lowpoly-style assets
- Skip retopology for animated game characters
- Subdivide entire mesh to level 6+ uniformly
- Leave dyntopo mesh as final game asset
- Sculpt without reference

### Brush Guide

#### Sculpt Brush Settings

| Brush | Strength | Radius | Notes |
|-------|----------|--------|-------|
| Draw | 0.3–0.5 | Medium | Buildup primary forms |
| Clay Strips | 0.4–0.6 | Medium-Large | Muscle definition |
| Crease | 0.2–0.4 | Small | Wrinkles, hard lines |
| Grab | 0.8–1.0 | Large | Major form moves |
| Inflate | 0.2–0.3 | Small | Subtle volume |
| Scrape | 0.5 | Medium | Planar flattening |
| Dam Standard | 0.3 | Small | Scratches, damage |

#### Stroke Settings

- **Draw size:** `[F]` adjust; match detail scale to reference
- **Dynamic topology:** Detail size 8–12 for primary; 4–6 for micro
- **Stabilize stroke:** 0.5+ for clean lines
- **Symmetry:** X-axis for bilateral characters

#### Alpha Stamps

- Scale alpha to match surrounding detail frequency
- Rotate randomly for organic variation
- Lower strength (0.15–0.25) for subtle skin pores
- Tile large alphas for surface breakup

#### Multires Level Guide

| Level | Use |
|-------|-----|
| 0–1 | Primary form corrections |
| 2 | Secondary muscle/folds |
| 3 | Tertiary skin detail |
| 4+ | Micro detail; bake and reduce |

## Character Archetypes

Use this skill to lock silhouette, materials, and proportion language for a role/race before modeling.

### Load refs for family
Fantasy ancestries · Horror undead/monsters · Sci-fi bodytypes · Role kits (knight, ninja, detective, etc.)

### Fantasy Ancestries
Elf: tall, elegant, long lines. Dwarf: compact, heavy armor mass. Orc/Goblin: aggressive jaw/shoulder. Fairy: small scale, translucent wings.

### Horror Bodies
Vampire: elegant + predatory. Werewolf: hybrid bulk. Ghost: soft transparency/trail. Zombie: decay asymmetry. Demon/angel: heraldic extremes. Mutant/beast: body-horror adjacent.

### Role Kits
Knight/samurai/ninja/pirate/cowboy/soldier/detective/assassin/mercenary/superhero/villain/witch/wizard — signature props + silhouette must read at distance.

### Sci-Fi Bodies
Cybernetic: port seams, synthetic skin. Robot/android: panels vs human mimic. Mecha: pilot scale vs mech scale clarity.

## Hair Groom

Believable hair flow. Scalp coverage. Cards for games. Curves/particles for cinematic.

### When to Use

- Character scalp hair, beards, brows
- Creature fur / mane / whiskers
- Game hair-card generation and placement
- Cinematic curve/particle grooms

### Path Decision

```
Target = Game / real-time  → Hair cards (+ optional proxy curves)
Target = Cinematic        → Curves or particle hair + materials
Target = Both             → High groom → bake cards / textures
```

### Workflow (Game Cards)

```
Scalp mesh → Guide curves → Card strips along flow
  → Atlas UVs → Alpha/normal hair texture → LOD cards → Export
```

### Workflow (Cinematic)

```
Scalp → Particle/curve groom → Clump/frizz/noise
  → Hair shader (melanin/roughness) → Render test → Cache if needed
```

### Groom Principles

1. **Flow first** — Primary direction before flyaways
2. **Density hierarchy** — Dense roots, controlled tips
3. **Clumps** — Hair reads as groups, not spaghetti
4. **Silhouette** — Outer shape more important than strand count
5. **Scalp bleed** — Avoid bald patches at hairline

### Card Guidelines

| LOD | Cards (guide) | Notes |
|-----|---------------|-------|
| Hero close-up | 80–200 | Layered shells |
| Standard | 30–80 | Main masses |
| Distant | 8–20 | Cap + few strips |

- Name: `SM_HairCard_[Region]`
- Atlas: `T_Hair_[Name]_RGBA` (alpha in A)
- Prefer opacity clip or hashed for Eevee preview

### Naming

- Guides: `CRV_HairGuide_[Region]`
- Cards: `SM_HairCard_[Region]`
- Collection: `COL_Hair_[Character]`

### Constraints

#### MUST DO
- Establish hairline and parting early
- Match card UVs to atlas layout
- Test silhouette from game camera angles

#### MUST NOT DO
- Uniform card width everywhere
- Skip root density near scalp
- Over-detail flyaways before primary masses

### Cinematic vs Game Hair

| | Game cards | Cinematic curves/particles |
|--|------------|----------------------------|
| Density | Card shells | Strand/curve count |
| Motion | Bones / soft bones / vertex wind | Sim or deform |
| Shader | Alpha clip/hash + anisotropic approx | Principled Hair |
| LOD | Drop shells | Reduce children |

### Scalp Flow Regions

Map guides by region before cards/particles:
1. Hairline / bangs
2. Top / crown
3. Sides / temples
4. Back / nape
5. Optional facial (beard, brows)

Each region: primary flow arrow + clump count + length range.

### Hair Card Atlas

#### Layout
- Vertical strands preferred for mip stability
- Pack clump variants: thin / medium / wide / wispy
- Leave 4–8px padding

#### Channels
- RGB: albedo or ID tint source
- A: opacity
- Optional second map: normal + AO packed

#### Card Mesh
- 2–4 segments lengthwise for bend
- Root at pivot; taper tip
- Slight random yaw per card instance

## Cloth Sim

Garment blockout → sim → art-direct → bake. Stable pins. Engine-friendly caches/shape keys.

### When to Use

- Dresses, capes, coats, flags, banners
- Character clothing that needs drape
- Baking sim to shape keys or Alembic/USD caches
- Pre-roll settling before animation export

### Workflow

```
Garment mesh (quad-friendly) → Vertex groups (pin/collide)
  → Cloth modifier settings → Collision objects
  → Pre-roll settle → Sim pass → Art-direct fixes
  → Bake shape keys / cache → Cleanup → Export
```

### Mesh Prep

- Quads preferred; even density on deforming areas
- Avoid long skinny triangles on folds
- Apply scale before sim
- Separate garment from body collider

### Vertex Groups

| Group | Purpose |
|-------|---------|
| `PIN_Cloth` | Anchors (waist, shoulders, collar) |
| `COL_Ignore` | Optional non-colliding regions |
| `STIFF_High` | Belts, seams that should resist stretch |

### Settings Starters

| Look | Quality | Speed | Bending |
|------|---------|-------|---------|
| Soft dress | 8–12 | 1.0 | Low |
| Stiff coat | 5–8 | 1.0 | Higher |
| Flag/cape | 8–10 | 1.0–1.5 | Low–mid |

Tune mass and air viscosity for scale. Always run a settle pre-roll.

### Bake Targets

| Target | Use |
|--------|-----|
| Shape keys | Game poses / few frames |
| Alembic/USD | Cinematic caches |
| Armature weights | If converting to deform-only |

### Constraints

#### MUST DO
- Apply scale; define pin groups before long sims
- Collide against simplified body capsule/mesh
- Art-direct after sim (sculpt/corrective keys)

#### MUST NOT DO
- Sim hero cloth on ultra-dense sculpt meshes
- Skip pre-roll (starts mid-air / exploding)
- Export raw unstable caches

### Cloth Bake Targets

| Target | When |
|--------|------|
| Shape keys | Few poses / game LOD cloth |
| Alembic/USD | Cinematic shot caches |
| Armature only | After converting to deform clothing |
| Still final frame | Marketing stills |

### Cloth Settings Presets

| Preset | Quality Steps | Speed | Bending | Mass | Notes |
|--------|---------------|-------|---------|------|-------|
| Soft dress | 10 | 1.0 | 0.1–0.5 | Low–mid | Needs good pins |
| Stiff coat | 6 | 1.0 | 1–3 | Mid | Higher structure |
| Cape/flag | 8 | 1.2 | 0.05–0.3 | Low | Air viscosity up |
| Tablecloth | 8 | 1.0 | 0.5 | Mid | Large pin border |

Always apply scale. Pre-roll 20–60 frames.

### Pins & Collision

#### Pins
- Collar, waistband, shoulder seams, belt loops
- Paint soft falloff — hard binary pins crease badly

#### Colliders
- Simplified body (capsules or low mesh)
- Thickness margin scaled to character size
- Disable self-collision first; enable if needed carefully

#### Bake Path
Settle → animated collide → corrective sculpt/shape keys → export

## Prop Artist

Grounded, readable props. Silhouette first. Real-world scale. Kitbash-friendly parts.

### When to Use

- Furniture, tools, containers, electronics, household objects
- Hero interactive props and background set dressing pieces
- Kitbash libraries (handles, brackets, panels, fasteners)
- When hard-surface sci-fi language would feel wrong

### Design Principles

1. **Real-world scale** — Measure against human (door 2.0–2.1m, chair seat ~0.45m)
2. **Silhouette readability** — Reads at game camera distance
3. **Wear hierarchy** — Contact edges dirty; protected faces cleaner
4. **Part logic** — Separate meshes where materials or LODs differ
5. **Pivot correctness** — Floor contact, grip, hinge, or socket as needed

### Workflow

```
Reference → Scale blockout → Primary volumes → Secondary forms
  → Edge bevels → Wear/damage → UVs → Materials → Optimize → Export
```

### Prop Tiers

| Tier | Tris (guide) | Detail | Use |
|------|--------------|--------|-----|
| Hero | 2k–8k | Full bevels, unique wear | Interactables, close-ups |
| Standard | 500–2k | Clean forms, shared mats | Midground |
| Background | 100–500 | Block forms, atlas mats | Far / dense dressing |

### Kitbash Rules

- Name parts `SM_KB_[Category]_[Part]`
- Keep origins at logical attach points
- Prefer modular dimensions (0.05 / 0.1 / 0.25m grid)
- Collection: `COL_Kitbash_[Set]`

### Material Guidance

- Limit unique materials; atlas where possible
- Separate glass / emissive / opaque when needed for engine
- Wear via roughness/AO, not only albedo dirt

### Handoff

- UVs → `uv-workflow`
- Look → `materials` / `lookdev`
- Placement → `set-dressing`
- Ship → `asset-optimization` → `export-pipeline` or engine export skill

### Constraints

#### MUST DO
- Set real-world scale before detailing
- Place pivot intentionally
- Match prop tier to camera distance

#### MUST NOT DO
- Over-greeble everyday objects
- Use sci-fi panel language on mundane props
- Skip collision planning for interactables

### Everyday Prop Checklist

- [ ] Real-world scale vs human reference
- [ ] Silhouette readable at game FOV
- [ ] Pivot correct for use case
- [ ] Bevels only on visible contact edges
- [ ] Material count within budget
- [ ] UVs: no obvious stretch on hero faces
- [ ] Collision proxy planned
- [ ] Naming `SM_` + collection `COL_`

### Kitbash Library Spec

#### Naming
`SM_KB_[Category]_[Part]_[Variant]`

Categories: `Handle`, `Bracket`, `Bolt`, `Panel`, `Pipe`, `Vent`, `Switch`, `Label`, `Foot`, `Hinge`

#### Grid
- Base module: 0.05m
- Prefer 0.05 / 0.1 / 0.25 / 0.5m extents
- Origin at attach face center

#### Collections
`COL_Kitbash_[SetName]` with subcollections per category.

#### Export
Instance in scenes; do not unique-mesh every use unless hero.

### Prop Tiers & Budgets

| Tier | Camera distance | Tris guide | Materials | Collision |
|------|-----------------|------------|-----------|-----------|
| Hero interactable | < 2m | 2k–8k | Unique or shared atlas + unique trim | Accurate convex / multi-UCX |
| Standard mid | 2–8m | 500–2k | Shared atlas | Simple box/convex |
| Background | > 8m | 100–500 | Atlas / trim sheet | Optional / none |
| Kitbash part | modular | 50–400 | Trim sheet | Attach-point only |

#### Pivot Rules
- Floor props: origin at ground contact center
- Handheld: grip point
- Doors/drawers: hinge
- Wall mounts: wall contact plane

#### Wear Map Priority
1. Handles, rims, corners
2. Floor-facing feet
3. Top dust catchers
4. Protected undersides (cleaner)
