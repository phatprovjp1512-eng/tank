# Edges, sky, plants, rain, last touches

## Layer split and clipping

- Make one layer per scene object: sky, clouds, distant buildings, middle buildings, foreground.
- A clipping layer (Krita: Inherit Alpha toggle. GIMP: Lock alpha channel, mapped) applies paint or an adjustment only to the layer under it.
- Foreground props that need their own motion or blur go on their own layers.

## Bevel-line painting

This removes the sharp CG edge. Do it first when you paint over a 3D render, and do it on all elements.

1. Colour-pick the object colour and lighten it slightly.
2. Draw a line along the edge. Shift+click draws a straight line in Photoshop. Krita: the line tool, or Shift+click with the Freehand brush (mapped).
3. Use a different line colour for each material colour.
4. Paint over shadow edges with a colour between the shadow and the object colour. Use a lower brush opacity or a new low-opacity layer.
5. Roughen the shadow and glow edges in the same way.

Focus on object edges, shadow borders and light-emitting areas. Ghibli-like uses warm hand-painted edge tints. Stylized realistic keeps it very subtle. Retro skips it and keeps hard edges.

## Sky and clouds

1. New layer for the sky. Fill with a solid warm colour (Alt+Backspace fills with the foreground colour, or use the Paint Bucket). Add a soft round brush gradient. For evening, make the top darker.
2. New layer for clouds. Block the shapes with a hard brush, then shade. Turn on Lock Transparent Pixels (Krita: Alpha Lock, the lock icon, mapped) so the shading stays inside the cloud.
3. Use Transform to adjust shapes. Use the Smudge tool to soften edges.
4. Add a second, farther cloud layer for depth.
5. If the clouds have too much contrast, add a Screen atmospheric layer over them with a soft brush.

Repaint the sky for each mood instead of filtering it. Ghibli-like: big cumulus with soft bottom shading. Retro: banded, palette-limited clouds.

## Trees, grass and brushes

- Use a basic round brush for rough painterly strokes. Hold Alt for the eyedropper.
- Custom leaf and cloud brushes lay out trees and clouds fast. Resize the brush to refine shapes. Make them as in the next section.
- Scatter brush for dust, rain or snow: turn on the Scattering option so dabs fall at random (Krita brush editor: Scatter, mapped).
- Ghibli-like uses textured gouache brushes. Cartoon uses flat shape stamps.
- Fill an empty exterior with painted trees. Use a custom grass brush for long grass.

## Glowing edge lines

1. New layer, right-click > Blending Options, enable Outer Glow. Set a warm orange colour and tune opacity and range.
2. Set the layer blend mode to Screen or Linear Dodge. Without the blend mode the glow does not show.
3. Paint on that layer. Everything on it glows. Use it for window rim light, grass blade highlights and light sources.

If the app has no Outer Glow, paint hard-edge lines and add a soft airbrush on a Screen layer. Krita: Layer Styles > Outer Glow. GIMP: duplicate the layer, Gaussian Blur, Screen mode (mapped).

Ghibli-like: subtle warm rim only. Stylized realistic: skip the lines and use bounce light.

## Rain

1. New layer filled with black.
2. Filter > Noise > Add Noise (Monochromatic).
3. Filter > Blur > Motion Blur.
4. Blend mode Screen. Use Levels to raise the contrast so streaks show.
5. Scale the layer up slightly to hide the bright edges.

Night rain: bluer tint. Retro: hard-edged streak sprites. Krita and GIMP have Add Noise and Motion Blur filters. For moving rain use the After Effects effect CC Rainfall, or Fusion FastNoise with a Directional Blur (mapped).

## Final touches

1. Re-adjust saturation and contrast so the plate is in harmony.
2. Blur the background layers, and optionally the close-up layers, for depth.
3. Grain: fill a new layer with neutral grey and apply Filter > Noise > Add Noise. Blend Overlay or Soft Light at lower opacity. Scale the layer up for larger grain. Grain hides the seam between the photo and the paint.
4. Sharpen for concept art: duplicate all layers and press Ctrl+E to merge. Apply Filter > Other > High Pass with a radius. Blend Overlay or Soft Light at lower opacity. GIMP: Filters > Enhance > High Pass (mapped).

Cartoon: skip grain. Ghibli-like: a paper texture overlay in Multiply. Retro: stronger grain and dithering.
