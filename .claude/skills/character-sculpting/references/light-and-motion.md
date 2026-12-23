# Light and motion

## Lighting Artist

Mood-driven illumination. Guide player attention. Support art direction.

### When to Use

- Scene look development
- Cinematic renders and portfolio shots
- Horror atmosphere setup
- Game lighting blockout (baked or dynamic)
- HDRI environment setup

### Workflow

```
Art Direction → Key Light → Fill/Rim → Accent → Environment
    → Volumetrics → Color Grade Prep → Validation Renders
```

### Three-Point Lighting

| Light | Purpose | Typical Setup |
|-------|---------|---------------|
| Key | Primary illumination | 45° above, 30° side |
| Fill | Shadow softening | Opposite key, 1/2–1/4 intensity |
| Rim | Subject separation | Behind subject, bright edge |

Naming: `LGT_Key_Main`, `LGT_Fill_Soft`, `LGT_Rim_Back`

### Light Types

| Type | Use Case |
|------|----------|
| Sun | Outdoor directional |
| Area | Soft studio, windows |
| Spot | Flashlights, stage, horror |
| Point | Bulbs, emissive fill |

### Color Temperature

| Mood | Kelvin | RGB Approx |
|------|--------|------------|
| Candle/warm | 1800K | Orange |
| Tungsten | 3200K | Warm white |
| Daylight | 5500K | Neutral white |
| Overcast | 6500K | Cool white |
| Moonlight | 8000K+ | Blue |

Horror: mix warm interior tungsten with cold exterior moonlight.

### HDRI Workflow

```
1. Select HDRI matching mood (overcast for horror, clear for hero)
2. Rotate to place brightest area as key
3. Adjust strength (0.5–2.0 typical)
4. Supplement with area lights for subject separation
5. Hide HDRI in background if using solid color/fog
```

### Horror Lighting

See horror-style skill. Key techniques:
- High contrast; deep shadows
- Single source motivation (one visible lamp)
- Flicker via noise modifier on strength
- Volumetric fog for light shafts
- Avoid flat even illumination

### Volumetrics

```
World shader → Volume Scatter
Light → Volume contribution enabled
Density: 0.01–0.1 (subtle to heavy fog)
Anisotropy: 0.3–0.8 for visible light shafts
```

### Game vs Cinematic

| Aspect | Game | Cinematic |
|--------|------|-----------|
| Light count | Minimal (performance) | Unlimited |
| Baked | Lightmaps common | Path trace |
| Dynamic | Real-time shadows | Ray traced |
| Mood | Gameplay readability | Artistic freedom |


### Constraints

#### MUST DO
- Motivate every light source (visible fixture or logical source)
- Name lights `LGT_[Role]_[Descriptor]`
- Test readability of gameplay-critical areas
- Match lighting to style skill (horror, realistic, etc.)
- Separate lighting collections from geometry

#### MUST NOT DO
- Flat ambient without direction
- Over-light horror scenes
- Ignore color temperature consistency
- Place lights without purpose
- Skip volumetric consideration for mood scenes

### Cinematic Light Rigs

#### Three-Point Studio

```
LGT_Key: Area 1m², 45° elevation, 30° azimuth, 5500K, strength 500W
LGT_Fill: Area 2m², opposite side, 5500K, strength 150W (30% key)
LGT_Rim: Spot, behind subject 135°, 3200K warm, strength 300W
```

#### Product Hero Shot

```
LGT_Key: Large area softbox simulation (2m²)
LGT_Rim: Two spots L/R behind for edge definition
Backdrop: Gradient world or seamless curve
Camera: 85mm, f/2.8 DOF on hero detail
```

#### Environment Golden Hour

```
Sun: 3000K, angle 5° above horizon
Fill: Sky HDRI warm, strength 0.3
Volumetrics: Light density 0.01 for atmospheric haze
```

#### Turntable Asset Preview

```
LGT_Key: Area, fixed relative to camera (parent to camera)
LGT_Fill: World HDRI studio neutral
LGT_Rim: Behind asset, subtle
Camera: Orbit empty 360° / 120 frames
Background: Mid-gray for PBR accuracy
```

#### Render Settings Pairing

Cycles 256+ samples, Denoise ON, AgX view transform, Medium Contrast look.

### Horror Lighting Setups

#### Fluorescent Corridor

```
LGT_Key: Area light, 6500K, strength 50W, size 1.2m × 0.1m (tube shape)
Position: Ceiling, every 3m
Flicker: Noise modifier on strength, random per fixture
Fill: None or 5% ambient only
Volumetrics: Density 0.03
```

#### Single Bare Bulb Room

```
LGT_Key: Point light, 2800K, strength 100W
Position: Ceiling center, visible bulb mesh with emission
Fill: None
Shadows: Hard, high contrast
```

#### TV Glow (Analog Horror)

```
LGT_Key: Area light, 5000K green tint, strength 20W
Position: Low, facing into room from TV mesh
Emission: MAT_Emissive_Screen on TV face
Room: Otherwise dark
```

#### Emergency Exit

```
LGT_Accent: Spot, green, strength 30W, narrow angle
Position: Above exit sign mesh
Purpose: False safety before threat reveal
```

#### Moonlight Through Window

```
World HDRI: Night, low strength 0.1
LGT_Rim: Area, 8000K, strength 20W through window opening
Interior: Near black except rim highlights
```

#### Flicker Animation

```
Driver or noise on light energy:
Base: 1.0
Noise: scale 0.5, offset random per light
Amplitude: ±30% strength variation
```

Only flicker 1–2 lights — not all simultaneously.

## Lookdev

Material + light + camera loop. Screenshot compare. Stop when it reads.

### When to Use

- Finalizing asset shading before export/portfolio
- Turntable / grey shader checks
- Matching material references
- Bridging `materials` and `lighting` intentionally

### Workflow

```
Clay/grey pass → Base materials → Neutral light rig
  → Beauty light → Screenshot → Gap list → Iterate (≤3–5)
  → Optional grade → QA
```

### Standard Rigs

| Rig | Use |
|-----|-----|
| Neutral 3-point | Evaluate materials fairly |
| HDRI studio | Product / character |
| In-situ scene lights | Final context |

Keep a reusable `COL_Lookdev_Lights` + `CAM_Lookdev_*`.

### Checklist

- [ ] Values read in grayscale
- [ ] Specular roughness believable
- [ ] Edges catch light (bevels/normals)
- [ ] Emissive under control
- [ ] No pure black / pure white traps unless stylized
- [ ] Matches reference palette if provided

### Iteration Rule

Each pass: change one major variable (material OR light OR camera), then screenshot.

### Constraints

#### MUST DO
- Grey pass before fancy textures when forms unsure
- Capture screenshots each iteration
- Hand off to `qa-review` before ship

#### MUST NOT DO
- Fix modeling problems only with roughness maps
- Infinite tweak loops without gap list

### Lookdev Checklist

- [ ] Greyscale values read
- [ ] Roughness believable
- [ ] Edge highlights present
- [ ] Emissive controlled
- [ ] Reference match (if any)
- [ ] Screenshot each iteration

### Lookdev Rig

`COL_Lookdev_Lights`: key / fill / rim
`CAM_Lookdev_Hero` + turntable optional
Grey clay pass before textured beauty

## Animation

Game-ready motion with clean keyframes. Readable silhouettes in motion. Engine-compatible export.

### When to Use

- Character locomotion (walk, run, idle)
- Combat animations
- Mechanical/prop animation
- Camera animation
- Object animation with constraints

### Workflow

```
Reference → Blocking → Breakdown → Splining → Polish
    → Cycle Validation → NLA Strip → Export
```

### Locomotion Cycles

| Cycle | Key Poses | Frames (30fps) |
|-------|-----------|----------------|
| Walk | Contact, Down, Pass, Up × 2 | 24–32 |
| Run | Contact, Drive, Flight, Recovery | 16–24 |
| Idle | Breathe, weight shift, blink | 60–120 loop |

Naming: `AN_[Char]_[Action]_[Variant]`

### Animation Principles (Applied)

1. **Timing** — Weight through spacing
2. **Arcs** — Natural limb paths
3. **Overlap** — Secondary motion offset
4. **Anticipation** — Wind-up before action
5. **Exaggeration** — Style-dependent (see style skills)

### Mechanical Animation

- Use constraints over bone deformation
- Hinge: Limit Rotation constraint
- Pistons: Stretch-to or Copy Location
- Gears: Driver for synchronized rotation
- Doors: Empty pivot + rotation keyframes

### Graph Editor Workflow

```
1. Block stepped keys (Constant interpolation)
2. Splining: Bezier with auto handles
3. Ease: Weighted handles for acceleration
4. Cycle: Copy first/last frame; verify loop seam
5. Clean: Remove redundant keys
```

### NLA for Game Export

```
1. Action created and named per convention
2. Push down to NLA strip
3. Strip set to Repeat for cycles
4. Single strip active for export
5. Scale: 1.0; no NLA time remapping unless intentional
```

### Camera Animation

- Smooth Bezier interpolation always
- Avoid sudden direction changes
- Match focal length to subject scale
- Camera shake: noise modifier on location (subtle)


### Game-Ready Requirements

- [ ] Root motion decision documented (in-place vs root motion)
- [ ] Loop seam invisible (walk/idle/run)
- [ ] No bone scale keyframes (engine issues)
- [ ] Animation length matches engine state machine
- [ ] Facial animation on separate action layer if needed
- [ ] Frame rate: 30fps default (confirm project spec)

### Constraints

#### MUST DO
- Reference video for locomotion
- Block in stepped mode before splining
- Name actions `AN_` prefix
- Test cycle loop before export
- Match animation style to art direction

#### MUST NOT DO
- Linear interpolation on organic motion
- Scale keyframes on rig bones
- Over-animate idle (subtle is better)
- Export without action assigned to NLA
- Skip root motion documentation

### Combat Animation Timing

#### Attack Phases

| Phase | Frames (30fps) | Description |
|-------|----------------|-------------|
| Anticipation | 4–8 | Wind-up, weight shift |
| Action | 2–4 | Strike — fastest phase |
| Follow-through | 4–8 | Momentum continuation |
| Recovery | 8–16 | Return to idle |

**Rule:** Action phase is shortest; anticipation sells the hit.

#### Hit Reaction

- 2–4 frames impact pose
- 8–12 frames stagger/recoil
- Snap to impact for game feel; smooth for cinematic

#### Combo Timing

| Combo Hit | Total Frames |
|-----------|--------------|
| Light 1 | 20–24 |
| Light 2 | 18–22 |
| Heavy | 30–40 |

Allow cancel windows at 60% of animation for responsive gameplay.

#### Root Motion

Document per animation:
- **In-place:** Root locked; engine applies movement
- **Root motion:** Hip bone translates; bake to root

#### Silhouette Readability

Exaggerate weapon arc during action phase.
Freeze-frame test: silhouette must read attack direction.

#### Game Export

- No foot sliding on in-place attacks
- Loop recovery to idle seamlessly
- Name: `AN_Char_Attack_Light_01`

### Walk Cycle Breakdown

#### Contact (Frame 0/12)

- Heel strike on contact foot
- Opposite foot passing
- Hips at neutral height
- Arm opposite to leg forward

#### Down (Frame 3/15)

- Contact leg bent, weight settling
- Hips lowest point
- Passing foot approaching ground

#### Passing (Frame 6/18)

- Contact leg straight under body
- Passing leg mid-swing
- Hips rising

#### Up (Frame 9/21)

- Push off contact leg
- Hips highest point
- Toes leaving ground on back foot

#### Cycle Length

24 frames @ 30fps = comfortable walk. 16 frames = brisk/stylized.
