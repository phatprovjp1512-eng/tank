# Evening, night, rain from one daytime picture

## Light rays, lens flare, haze

- Glow: new layer in Screen, soft airbrush around bright areas.
- Light rays: draw random shapes where the light enters (a window). Apply Motion Blur (angle and distance) or Radial Blur. Reapply several times to extend the rays. Duplicate and merge the ray layers to strengthen them. Krita: Filters > Blur > Motion Blur. GIMP: Filters > Blur > Directional Blur (mapped).
- Lens flare: put a free lens-flare image on a Screen layer.
- Fog, mist and haze: add a clipping layer to the background layer and paint soft fog with a soft brush. Distant objects get lighter and lower in contrast. For nearer layers, lower the clip-layer opacity so they stay darker and more contrasty.
- New shadows: paint on a separate Multiply layer and apply a slight blur. The blur also helps animation.

Ghibli-like: warm hazy light shafts and soft fog. Stylized realistic: physically based volumetric fog in Blender. Retro: dithered, banded fog.

Distance fog in Grease Pencil, where Mist and volumetrics do not work: Layers tab > Vertex Groups > + named "fog". Add a Vertex Weight Proximity modifier (vertex group = fog, target object = camera, a distance range). Then a Tint modifier with Influence > Vertex Group = fog and the weights button next to Strength on. Lowest and Highest set the start distance and strength.

Use a pale blue to match the sky. The layers must be spread in 3D space. Night: darker, more saturated blue.

## One background for evening, night and rain

1. Paint the base bright, in daytime light, without harsh shadows. Keep it as the master.
2. Split by scene object: sky, clouds, distant buildings, middle buildings, foreground. You can darken and blur the foreground.
3. Per layer, add Layer > New Adjustment Layer > Photo Filter with a warm colour. Adjust Density and keep Preserve Luminosity. Right-click > Create Clipping Mask so it affects only that layer. Fine-tune with Levels and Curves.
4. Repaint the sky for each mood.
5. Evening: warm orange filter, darker layers, a brighter sky, some blue.
6. Night: cold filter, darker layers, new sky, fog. Keep light sources brighter or tint them.
7. Rain: desaturated blue filter, lower contrast for fog, new sky, fog, then rain (CC Rainfall or animated raindrops).
8. Window light: a colour layer in Multiply simulates sunlight through a window. Add glow on a Screen layer.
9. After Effects: Effect > Color Correction > Photo Filter on each layer. Keyframe the parameters for a slow time-of-day change. Animate a Multiply colour layer to move the sunlight.

Free tool: Krita Filter Layer (Color Balance or Hue/Saturation) clipped with Inherit Alpha. Resolve Fusion: a Color Corrector or Color Curves node per layer. Blender compositor: Color Balance and Mix (Multiply) nodes (mapped).

Ghibli-like: warm lamp tones and soft blue dusk. Stylized realistic: graded LUTs. Retro: swap the palette.

## Stars, vignette and night conversion

- Twinkling stars in the World shader: Voronoi Texture with Texture Coordinate (Camera) and Mapping, 4D, Feature F1, Distance Manhattan (hard diamond shapes). Plug the distance into a Color Ramp (star size). Then use a Mix node set to Color Dodge over the vertical sky gradient, and plug it into Background. Animate the Voronoi W value by tiny amounts. Large values move the stars.
- Night conversion in Blender: darken and desaturate the colours and push hues toward blue. Lower the Sun strength from about 5 to just under 2. Remove the clouds. Same source.
- Vignette in the compositor: turn on Use Nodes (5.0+: press New) and add an Ellipse Mask sized to the render. Blur it with a Gaussian Blur. Put it over the image with a Mix node (Multiply).
- Night ocean: warm ramp for sunset, dark cold ramp for night, Emission for glowing foam. See `animate-backgrounds.md`.

## Animated light

Turn on Auto Key. Select the lights and press I > Location, Rotation & Scale on frame 1. At frame 30 move and re-aim the lights.

For a fade, hover over Strength, press I, then key it to 0. A day-to-night change is a colour and value shift. EEVEE updates in real time, so check in Rendered view.
