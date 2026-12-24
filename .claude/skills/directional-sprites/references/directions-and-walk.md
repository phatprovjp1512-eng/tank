# Directions, walk phases, identity and acceptance checks

> Adapted from "Four- or Eight-Direction Idle + Four-Frame Walk Generation Guide" by Kevin Herr (MIT, see ../LICENSE).
> The parts about image-generation calls, magenta keys, export folders and the bundled scripts were left out: Tank Rush draws its people with code. Sections were renumbered; the wording of what remains is the author's.

## 1. Directions

Direction indexes are fixed:

| Index | Direction | `cardinal-4` | `compass-8` |
|---:|---|:---:|:---:|
| 01 | south | yes | yes |
| 02 | southwest | no | yes |
| 03 | west | yes | yes |
| 04 | northwest | no | yes |
| 05 | north | yes | yes |
| 06 | northeast | no | yes |
| 07 | east | yes | yes |
| 08 | southeast | no | yes |

Keep these indexes stable in both modes. In `cardinal-4`, use indexes 01, 03, 05,
and 07; do not renumber them to 01-04. A four-direction set can then be expanded to
eight directions later without renaming existing files.

Direction meanings in the game world:

| Direction | Subject moves | Subject faces |
|---|---|---|
| South | Down the screen | Toward the viewer |
| Southwest | Down-left | Diagonally toward the viewer and left |
| West | Left | Directly left |
| Northwest | Up-left | Diagonally away from the viewer and left |
| North | Up the screen | Away from the viewer |
| Northeast | Up-right | Diagonally away from the viewer and right |
| East | Right | Directly right |
| Southeast | Down-right | Diagonally toward the viewer and right |

Do not use camera-left and character-left interchangeably. Describe directions in terms of the screen and viewer as shown above.

## 2. What each direction shows

### Direction 01: South

Orient [SUBJECT NAME] SOUTH: facing down the screen, directly toward the viewer.
The face, chest, hips, and front-facing equipment are visible. Keep the full body axis
aligned south in every animation phase. Preserve the fixed top-down camera; do not
turn this into an eye-level frontal portrait.

### Direction 02: Southwest

Orient [SUBJECT NAME] SOUTHWEST: diagonally toward the viewer and screen-left, along
the down-left travel axis. Rotate the entire body approximately
45 degrees left from the south view. The front and the subject's right-facing side
remain visible. Preserve this rotation in all five phases. Do not leave the head or
torso facing forward while only redirecting the feet left.

### Direction 03: West

Orient [SUBJECT NAME] WEST: facing directly left across the screen. Show a true left
side profile under the same three-quarter top-down camera. Align the head, torso,
hips, equipment, wings, and tail with westward travel. Preserve the subject's
real handedness and equipment placement; do not create an arbitrary mirrored design.
Maintain this side orientation in all five animation phases.

### Direction 04: Northwest

Orient [SUBJECT NAME] NORTHWEST: diagonally away from the viewer along the up-left
travel axis. Rotate the entire body approximately 45 degrees from west toward
north. Show mostly the back with the subject's leftward side still readable. Back-
mounted, rear, and side details must remain consistent with the established design.
Preserve this rotation in all five phases; never show a front-facing body sliding backward.

### Direction 05: North

Orient [SUBJECT NAME] NORTH: facing directly up the screen and away from the
viewer. Show the back of the head, torso, hips, rear clothing, equipment attachments,
wings, and tail accurately. The face and chest should not be visible unless the
subject's anatomy naturally exposes them from behind. Keep a centered rear-facing
orientation under the same fixed top-down camera and at the same apparent scale.

### Direction 06: Northeast

Orient [SUBJECT NAME] NORTHEAST: diagonally away from the viewer along the up-right
travel axis. Rotate the entire body approximately 45 degrees from north toward
east. Show mostly the back with the subject's rightward side still readable. Preserve
all rear and side identity details in all five phases. Do not show a front-facing
subject moving backward.

### Direction 07: East

Orient [SUBJECT NAME] EAST: facing directly right across the screen. Show a true right
side profile under the same three-quarter top-down camera. Align the head, torso,
hips, equipment, wings, and tail with eastward travel. Preserve actual
handedness and equipment placement; this must be a physically consistent rotation,
not a blind horizontal flip of the west image. Maintain this orientation in all phases.

### Direction 08: Southeast

Orient [SUBJECT NAME] SOUTHEAST: diagonally toward the viewer and screen-right, along
the down-right travel axis. Rotate the entire body approximately
45 degrees right from the south view. The front and the subject's left-facing side
remain visible. Preserve this rotation in all five phases. Do not leave the head or
torso facing forward while only redirecting the feet right.

## 3. Subject Identity Record

Write one identity record before generating anything. Keep the same record for every direction and every frame.

```text
Main name: [HUMAN-READABLE NAME]
Main-name slug: [LOWERCASE_UNDERSCORE_NAME]
Creature class: [humanoid / quadruped / flying / amorphous / other]
Body proportions: [HEIGHT, BUILD, HEAD-TO-BODY RATIO, LIMB LENGTH]
Silhouette: [MOST RECOGNIZABLE OUTLINE FEATURES]
Head and face: [HEAD SHAPE, EYES, MOUTH, HORNS, EARS, HAIR]
Body: [TORSO, ARMS, LEGS, WINGS, TAIL, OR PSEUDOPODS]
Clothing or armor: [EXACT PIECES, COLORS, MATERIALS]
Equipment: [WEAPONS, SHIELD, STAFF, PACK, JEWELRY]
Distinctive marks: [SCARS, RUNES, GLOW, PATTERNS, EMBLEMS]
Primary palette: [3-6 MAIN COLORS]
Material treatment: [BONE, METAL, FUR, SLIME, CLOTH, SCALES]
Apparent scale: [SMALL / MEDIUM / LARGE, RELATIVE GAME SIZE]
Default handedness: [WHAT IS HELD IN EACH HAND]
Personality in posture: [TIMID, AGGRESSIVE, HEAVY, FLOATING, ETC.]
```

Be concrete. “Fantasy skeleton” is too vague. A useful skeleton record would be:

```text
Main name: Ashguard Skeleton
Main-name slug: ashguard_skeleton
Creature class: humanoid undead
Body proportions: compact adult humanoid skeleton, slightly oversized skull, sturdy limbs
Silhouette: round skull, broad shoulders, narrow rib cage, ragged triangular skirt
Head and face: ivory skull, deep black eye sockets, square teeth, no hair or helmet
Body: complete ivory bones with readable elbows, knees, hands, and feet
Clothing or armor: dark brown leather shoulder mantle and ragged waistcloth
Equipment: none for the movement set
Distinctive marks: small violet gem centered on a dark belt
Primary palette: ivory, warm bone gold, dark brown, black, muted violet
Material treatment: hard bone highlights, worn matte leather, no glossy plastic surfaces
Apparent scale: medium enemy
Default handedness: empty hands, arms free for walking
Personality in posture: relentless, slightly hunched, deliberate heavy stride
```

## 4. Sprite Fidelity Profiles

Choose one profile before writing any image prompt. Copy its complete pixel-budget
block into every required prompt. Do not mix profiles within one subject set.

These are production profiles inspired by historical console constraints, not claims
that every historical character occupied one hardware sprite. Older games frequently
assembled large actors from several small hardware objects.

| Profile | Logical art grid | Visible subject height | Subject palette | Appropriate use |
|---|---:|---:|---:|---|
| `nes-tiny-16` | 16x16 | 10-14 px | Up to 4 colors | Tiny mobs, summons, projectiles |
| `nes-composite-24` | 24x24 | 18-22 px | Up to 6 colors; no more than 3 colors in a local 8x8 region | Very simple common enemies |
| `snes-compact-32` | 32x32 | 24-30 px | Up to 15 colors | Default Emberfall enemy profile |
| `snes-detailed-48` | 48x48 | 38-46 px | Up to 24 colors | Players, elites, important enemies |
| `16bit-boss-60` | 60x60 | 48-58 px | Up to 32 colors | Large bosses only |

The profile grid is the native design grid, not necessarily the renderer's delivered
PNG dimensions. If a service returns a 1024x1024 image, every apparent source pixel
must still correspond to one cell of the selected logical grid. A larger delivery
canvas is only a nearest-neighbor preview of that low-resolution design.

Use this block with the selected values:

```text
Pixel budget:
Use the [PROFILE NAME] profile. Author the sprite as if it were created natively on a
[LOGICAL WIDTH]x[LOGICAL HEIGHT] pixel grid. Keep the complete visible subject between
[MIN HEIGHT] and [MAX HEIGHT] logical pixels tall. Use no more than [COLOR LIMIT]
subject colors, excluding the pure-magenta #FF00FF background. Every visible pixel is
one deliberate square pixel. Use large readable clusters and a one-logical-pixel
outline where needed. Do not create detail finer than one logical pixel.

Detail exclusions:
No gradients, antialiasing, subpixel highlights, semitransparent edges, individual
fur or hair strands, pores, micro-scales, fabric weave, tiny jewelry filigree, dense
dithering, painterly texture, photorealistic lighting, or concept-art rendering.
Enlargement for preview must use nearest-neighbor scaling only.
```

Profile-specific boundaries:

- `nes-tiny-16`: communicate identity through silhouette and two or three major color
  regions. Use blocky anatomy and one-pixel features. Remove surface texture entirely.
- `nes-composite-24`: treat the figure as a simple assembly of 8x8 regions. Avoid
  outlines or highlights that consume the local color budget without improving the
  silhouette.
- `snes-compact-32`: use two-tone material shading, compact highlight clusters, and
  only the facial features that survive at 1x scale. This is the default when the user
  asks for an Emberfall monster without naming a profile.
- `snes-detailed-48`: allow a few secondary costume or anatomy shapes, but keep every
  detail at least two logical pixels in its shortest readable dimension.
- `16bit-boss-60`: reserve extra resolution for silhouette complexity and large
  equipment, not strands, noise, gradients, or high-resolution texture.

## 5. Idle and Four-Frame Walk Phase Instructions

Frame 00 is displayed only while stationary. Frames 01-04
are four unique walking images forming a complete forward loop.

### Frame 00: idle

```text
Animation frame: 00_idle
Pose phase: standing completely still while facing [DIRECTION]. Use a stable balanced
resting pose with no active step, no raised walking foot, and no forward lunge. Keep
the subject ready to move, but do not depict walking, attacking, casting, or reacting.
This frame establishes the authoritative orientation, canvas position, apparent scale,
and ground baseline for the four walking frames in this direction.
```

### Frame 01: walk contact A

```text
Animation frame: 01_walk_contact_a
Pose phase: first contact extreme of the walk cycle. Show the subject's left leading
limb or locomotion side reaching forward along [DIRECTION] while the opposite limb
trails. Shift weight naturally without translating the subject across the canvas.
This must be a clear movement pose and must not resemble frame 00 idle.
```

### Frame 02: walk passing A

```text
Animation frame: 02_walk_passing_a
Pose phase: passing and weight-transfer beat after contact A. The left leading limb or
locomotion side bears weight while the opposite side passes beneath the body toward
its next step. Bring the locomotion limbs closer beneath the body and use a restrained
one-logical-pixel body compression or bob only if the selected profile has room. Keep
at least one grounded contact for a walking subject. This pose must differ visibly
from idle and both contact frames.
```

### Frame 03: walk contact B

```text
Animation frame: 03_walk_contact_b
Pose phase: opposite contact extreme of the same walk cycle. Reverse only the gait:
the subject's right leading limb or opposite locomotion side reaches forward along
[DIRECTION] while the other side trails. Preserve anatomy, handedness, equipment,
direction, scale, and camera. Do not mirror the whole image or swap asymmetric details.
```

### Frame 04: walk passing B

```text
Animation frame: 04_walk_passing_b
Pose phase: passing and weight-transfer beat after contact B. The right leading limb
or opposite locomotion side bears weight while the first side passes beneath the body
toward the next contact A. Use the same amount of body compression or bob as frame 02,
but with the gait phase reversed. This is a new pose, not a mirrored whole character.
Its transition back to frame 01 must read as the continuation of one walk cycle.
```

Playback is:

```text
01_walk_contact_a -> 02_walk_passing_a -> 03_walk_contact_b ->
04_walk_passing_b -> repeat
```

Never insert frame 00 into the moving loop; use it only when velocity is zero.

Across all five directional frames, preserve the same canvas position, horizontal center, ground
baseline, camera distance, apparent volume, palette, lighting, outline weight, and
facing direction. Animate the body internally; do not make it drift around the canvas.

## 6. Locomotion-Specific Phase Instructions

The phase names remain the
same for file consistency even when a creature flies, slithers, or deforms instead of
literally walking.

### Humanoid

```text
Locomotion:
Use a four-frame humanoid walk with believable opposite arm-and-leg motion. Frame 00:
balanced stance with both feet planted. Frame 01 contact A: subject-left foot forward,
subject-right foot back, subject-right arm forward. Frame 02 passing A: weight over the
left foot while the right foot passes beneath the hips; arms pass near neutral. Frame
03 contact B: subject-right foot forward, subject-left foot back, subject-left arm
forward. Frame 04 passing B: weight over the right foot while the left foot passes
beneath the hips; arms pass near neutral. Keep feet, hands, joints, and carried items
readable. Do not swap equipment or asymmetric details with the gait.
```

### Quadruped

```text
Locomotion:
Use a restrained four-frame quadruped walk appropriate to the creature's weight.
Frame 00: stable stance with four readable legs. Frame 01 contact A: subject-left
forelimb reaches while the right hind limb propels. Frame 02 passing A: weight moves
over that support diagonal while the other pair passes beneath the body. Frame 03
contact B: subject-right forelimb reaches while the left hind limb propels. Frame 04
passing B: weight moves over the opposite support diagonal and prepares the return to
frame 01. Preserve exactly four legs and their joint structure. Do not merge near-side
and far-side legs; keep spine, head, tail, shoulders, and hips aligned with travel.
```

### Flying

```text
Locomotion:
Adapt the four walking phase names into one complete wingbeat. Frame 00: stable neutral
hover or perched-ready pose. Frame 01 contact A: strong downstroke. Frame 02 passing A:
wings near the lower turnaround with the body slightly lifted. Frame 03 contact B:
upstroke with folded or raised wings. Frame 04 passing B: wings reopening toward the
next downstroke. Preserve wing count, structure, body length, and tail shape. Bank the
whole body subtly for diagonals without changing the camera or cropping wing tips.
```

### Amorphous, slime, or ooze

```text
Locomotion:
Adapt the four walking phases into a deformation cycle. Frame 00: settled symmetrical
mass. Frame 01 contact A: leading edge extends and trailing edge anchors. Frame 02
passing A: body stretches forward over the anchored mass. Frame 03 contact B: front
compresses as the rear mass catches up. Frame 04 passing B: mass redistributes toward
the next extension. Preserve total volume, color, eye count, mouth placement, and
internal features. Do not add accidental limbs or change total mass.
```

### Serpentine

```text
Locomotion:
Adapt the four walking phases into four evenly spaced points of one traveling body
wave. Frame 00: stable resting S-curve. Frames 01-04: advance the same lateral wave
from head toward tail by one quarter-cycle per frame, with frame 04 flowing naturally
back into frame 01. Preserve total body length, segment count, markings, head shape,
and tail tip. Keep the head and primary body axis aimed along travel and the full curve
inside the frame.
```

## 7. Consistency Rules for Asymmetric Designs

Record asymmetry explicitly before generation:

```text
Subject's left side: [DETAILS]
Subject's right side: [DETAILS]
Left hand or forelimb carries: [ITEM]
Right hand or forelimb carries: [ITEM]
One-sided armor or injury: [SIDE AND DESCRIPTION]
Tail, cape, or scabbard attachment: [SIDE AND LOCATION]
Directional light source: upper-left of the game world
```

East and west should not be simple mirrored copies when the design is asymmetric. A sword held in the subject's right hand must remain in the right hand after rotation.

## 8. Visual Quality Requirements

Use these acceptance criteria for every image:

- The silhouette remains readable at the selected profile's native 1x logical size.
- Major forms use deliberate pixel clusters rather than noisy single-pixel speckling.
- Highlights describe material within the selected color and pixel budget.
- Visible height and palette count remain inside the selected profile boundaries.
- No feature depends on gradients, semitransparency, or detail smaller than one logical pixel.
- The palette remains consistent across all directions.
- Outline weight and darkest values remain consistent.
- Lighting comes from the same game-world direction in all images.
- The subject occupies the same apparent height and volume in all selected views.
- The camera angle does not drift toward eye level or a pure overhead view.
- In `compass-8`, diagonal views are true rotations, not front views with diagonally placed feet.
- Rear views contain plausible back details rather than distorted front features.
- No image contains unintended environmental pixels or a ground shadow.
- Frame 00 is unmistakably stationary in every direction.
- Frames 01-04 form one coherent walk cycle with two opposite contacts and two distinct passing phases.
- Animation changes pose without changing identity, direction, canvas placement, or apparent scale.
