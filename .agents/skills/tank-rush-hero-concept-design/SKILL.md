---
name: tank-rush-hero-concept-design
description: High-craft character concept & visual design for Tank Rush's 42px painterly JRPG anime-chibi cast. Covers roster silhouette/color-niche gap analysis, the 3-Tone-Word + One-Signature-Read method, layered fantasy costume anatomy, hair/face/eye appeal rules, and strict anti-ugliness quality gates. Use before drawing or redesigning any hero or cosmetic skin.
---

# Tank Rush — Hero Concept & Visual Design

Players fall in love with a hero in **under 1 second** at battle zoom (`42px` tall × `1.5x` = `63px` on screen) before reading a single skill tooltip. Every Tank Rush hero must look like a **hand-crafted 16/32-bit JRPG heroine or hero** — never a geometric programmer sprite.

## 1. Study the Live Cast First (Zero-Collision Rule)
Before proposing or drawing a hero, generate and visually inspect a 4× zoomed lineup of the existing cast (`S, SE, E, NE, N` on `#2a2640` dungeon floor):

| Hero | Hair Silhouette & Color | Primary Costume Hue | Accent / Focal Read | Weapon Silhouette |
| --- | --- | --- | --- | --- |
| `nam-sung-luc` | Tousled warm brown | Dark chestnut trenchcoat | Red fluttering scarf | Handgun |
| `nu-tieu-lien` | Dark slate-navy twin-tails + beret | Charcoal-navy vest | Lavender/slate trim | SMG |
| `lao-thu` | Spiky dark navy + red headband | Warm tan/ochre tribal tunic | Crimson headband tails | Long wood/iron spear |
| `ky-su-drone` | Fluffy copper-orange high ponytail + goggles | Warm burnt-orange jacket + teal pants | Aviator goggles & backpack | Energy orb / RC drone |
| `song-kiem` | Sleek midnight-blue high ponytail + face mask | Deep navy-black shinobi garb | Slate-blue trailing scarf | Twin steel daggers |
| `roi-su` | Tousled burgundy-crimson | Dark espresso gothic coat | Crimson waist sash | Thrown knives & marionette |
| `hiep-si` | Spiky golden-blonde + winged helm | Polished mirror-steel plate | Royal crimson cape + gold trim | Broadsword & heater shield |
| `vong-dao` | Silvery-pearl high ponytail + jade-gold hairpin | Deep imperial jade-emerald martial dancer tunic | Warm ivory lapels + crimson sash tassel | Twin gleaming gold-and-steel razor chakrams |

**Rules for any new hero or redesign:**
1. **Unique Hair Color + Silhouette**: Never repeat both hair hue and hair shape of an existing hero. Hair carries 40% of a 42px chibi's identity in both front (`S`) and back (`N`) views.
2. **Unique Primary Costume Field**: Pick a hue niche not already claimed, grounded in rich painterly fantasy tones (never neon/plastic saturation).
3. **One Unmistakable Power/Weapon Read**: A stranger squinting at 1× must instantly tell what weapon the hero uses.

## 2. The 3-Tone-Word Design Brief
Write this 5-line brief before generating any art:
1. **Three Tone Words** (ordered): e.g. *Graceful · Fierce · Radiant*.
2. **Head & Hair Appeal**: Fluffy, multi-clump organic anime hair strands (never a smooth helmet dome), open expressive face unless masked for stealth, delicate muted anime eyes (2px wide, softly shaded under wispy bangs — never staring neon dots), warm peach skin (`#fbd5a8` / `#f0c6ad` / `#c8866c`).
3. **Layered Costume Anatomy (42px scale)**:
   - **Neck/Collar**: Crisp contrasting lapel, scarf, or cross-wrap collar framing the chin cleanly.
   - **Torso**: Layered vest/tunic/armor with visible overlap, belt/sash focal point at `y=31..33`, and folded hem/overskirt.
   - **Limbs**: Compact, athletic shoulders (`~9-11px` wide) and clearly separated legs/boots (`y=34..46`) with ankle cuffs or wraps.
4. **Weapon Scale Discipline**: Weapons must frame the hero cleanly without hiding her torso, face, or hips (no oversized clunky donuts or thick rectangular bars).
5. **Back-View (`N`) Readability**: Give the back view a strong signature focal anchor (high ponytail, ribbon tails, cloak, backpack, or waist bow) so the hero never turns into a dark silhouette when walking North.

## 3. Strict Anti-Ugliness Gate (Reject Immediately If Any Trigger)
- **REJECT** pure geometric Pillow-coded hero sprites (`ell()` / `poly()` / `line()` blobs) for full character designs — they look flat, stiff, and foreign next to Tank Rush's painterly cast. Always use the **Reference-Anchored Hybrid Pipeline** (`tank-rush-hybrid-sprite-pipeline`)!
- **REJECT** uniform thick pure-black outlines (`#000000` / heavy `#14101d` sticker rings) where the cast uses **selective hue-tinted dark outlines (selout)** (`#2d1629`, `#221a30`, `#5c1f2c`, `#182c30`).
- **REJECT** neon/plastic primary fills (`#3ec29d`, `#fff4b8` flat fills without painterly sub-clusters).
- **REJECT** wide-set staring bright eyes or chalk-white faces.
- **REJECT** any design not visually compared at **both 3× and true 1.5× in-game zoom** side-by-side against `ky-su-drone`, `song-kiem`, `hiep-si`, and `lao-thu` on `#2a2640` dungeon floor.

## 4. Handoff
Once the 5-line design brief is locked, switch immediately to `tank-rush-hybrid-sprite-pipeline` to generate the cast-anchored turnaround, clean it into true 42px painterly pixel art, animate all 8-direction sheets, and verify live in the arena.
