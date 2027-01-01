# Painted depth, set dressing, finishing

## Paint fake 3D

1. Darkness where a crack goes, brightness right beside and under it. It reads as depth.
2. Brightness along edges that catch light, darkness on the edges next to them for separation.
3. Dark lines inside bright areas. Random dark and bright blobs for variety. Split areas with cracks so rock looks fractured.
4. Blue (or another complementary colour) splashes on brown objects. Hue shift per edge: more orange on the lit edge, less at the back (Gradient > Hue shift mix).
5. Ambient occlusion on interior faces and under the object (darkness under the stump on the ground). White specular specks on mushrooms (test Multiply and Mix).
6. Keep separate image layers for darks, brights, softer extra darks and subtler extra brights, so each can be tuned.
7. Moss: a mask image, texture painted where moss should be, a noise-driven green and brown ramp mixed in with that mask as Fac, brights on top of moss and darks under it.
8. Background value kept dark (about 0.19 in the stump scene) with god rays.

## Set dressing rules

- Contrast and variety: do not repeat one object. Break brown wood curves with a green vine. Turn ducks to different directions. Imperfection looks real. Give focal items detail and off-camera items little. Check references (leaves, flowers, lamps) before modelling. Make decorations good from several angles if the camera rotates.
- Detail fillers: foreground flowers, petals on a barren floor, crumpled paper, a rolled blanket (spiral mesh, Solidify, Subdivision, Displace, striped with Wave Texture), roof tiles duplicated by hand (not Array) with a random value per tile, and a vine with leaves.

## Colour unity and split tone

- Unify: Mix (Color) after the image with one chosen colour. Keep Fac low, about 0.08 and never above 0.2, or colours wash out. This is the last step for scenes made of many different layers.
- Orange highlights and blue shadows: image > Map Range > Color Ramp (orange at the bright end, blue at the dark end) > the colour input of the Mix. Same low Fac.
- Soft Light or Overlay also tie colours together.

## Two-colour contrast gradient

Color Ramp from dark purple to bright orange with values above 1 (1.1 to 1.4), fed by the sharpened image. Mix (Multiply) the scene by that ramp. Everything is multiplied by the same two colours, which gives contrast and unity. It suits almost every scene. Ramp stops other than the first are unverified.

## Finishing checklist

1. Compositor glare and lens distortion. Adjust contrast.
2. Add rim light to the character with an orange tint that matches the environment. Brighten its highlights to match.
3. Add gradients over flat areas, foliage shadows on bland walls, and extra debris (wood chips, leaves, petals).
4. Check edge highlights against the light direction. Highlights on the wrong side break the scene.
5. Tilt the camera a little down for composition if the shot is flat.
6. Add a black outline pass to props last, to sharpen the painted look.
7. Screenshot the work over time and check it on a phone at low and full brightness.

A scene with little detail gets character from shadows, gradients and hand-drawn marks: grunge, scratches and edge highlights painted on the light side.
