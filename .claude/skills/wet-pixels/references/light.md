# Ramp light and contrast checks

A light can move a pixel along a sequence of inks you choose. This changes its hue while the
stage still calculates brightness, shadows and highlights. Ordinary stage lighting is the default.
Ramp light is experimental. Watch for single pixels switching colors when a lamp moves.

## Try it on an existing drawing

Generate a fresh copy of the example room and a proposed set of ramps.

```sh
room=build/light-room
python examples/first_room.py --composed -o "$room"
pixel ramps "$room/maple-source" -o "$room/maple.ramps.json" --proof "$room/ramps.png"
```

Open the PNG and review each row. The proposal uses neighboring pixels and color similarity.
The file is editable. An example ramp file for two materials follows.

```json
{
  "schema": 1,
  "ramps": [
    {"name":"leaf","inks":["#52233a","#8d2834","#bf4730","#f17b3d","#ffac54"],"lift":2,"drop":2},
    {"name":"bark","inks":["#201e32","#312839","#805051","#a95246"],"lift":1,"drop":2}
  ],
  "layers": {"ink":["bark"], "tips":["leaf","bark"]}
}
```

Each ramp needs two to fifteen opaque inks ordered from dark to light. Wet Pixels compares
luminance after squaring each RGB channel. The first matching ramp in a layer's list wins.
Layers without an entry use file order. Inks without a match keep ordinary lighting. The darkest
entry can rise one step at most. Use `lift` and `drop` to limit travel in either direction.

Add this field to the top level of `room.json` alongside `actors`.

```json
"tone": {"ramps":"maple.ramps.json", "tint":0.35, "gain_steps":3}
```

`tint` ranges from 0 to 1. `gain_steps` sets the number of brightness steps per stop. Set it
to 0 for continuous brightness. The compiler warns about unused inks. A missing file also
produces a warning and keeps ordinary lighting. A malformed file stops the build.

```sh
pixel live "$room/room.json" --at 5600
pixel stage "$room/room.json" --at-ms 5600 --view step -o "$room/steps.png"
pixel why "$room/room.json" 114 28 --ms 5600 --hour 0
```

The `key` view shows light from the open sky and sun at the surface normal. The `energy` view
includes occlusion, lamps and bounce. The `step` view shows upward steps in red and downward
steps in blue. Black means no change. A lit trace reports the original ramp position and the
signed step for mapped ink. In Godot, switch `stage.ramp_light` off to compare the same frame.
Reflections use the same ramp. Emission and the light sent to other surfaces retain their
physical colors. A blended day and night backdrop uses ordinary lighting during the blend.

## Check contrast across the day

Save a file named `values.json` inside the room directory. Use the logical actor and surface
names in the plan, even when actors share a rank.

```json
{"schema":1,"rules":[
  {"name":"Courier and stones","over":"courier","under":"ground","min_stops":0.6}
]}
```

```sh
pixel values "$room/room.json" --rules "$room/values.json" --hours 0 6 12 18.5 \
  --weather clear rain snow --ms 5600 --json "$room/report.json" -o "$room/contrast.png"
```

This command needs Godot 4.8 and a graphics device. It also checks midnight with all lamps off
and a noon eclipse. The weather presets replace rain, snow, surface wetness and snow cover for
the entire sampled history. They keep the plan's wind. With no flags the command uses the four
hours above, clear weather and the two extra checks.

For each shared edge the tool compares median log luminance in two visible bands, each two
pixels wide. The absolute difference is contrast in stops. One stop means twice the brightness.
The signed `delta` is positive when the actor is lighter. A third object cannot count as either
side. A missing boundary fails the check so a hidden actor cannot silently pass.

The proof marks up to twelve cases with the least margin at 3×. Cyan marks the actor and gold
marks the other surface. Each white box locates a representative actor pixel. Each measured
result includes the arguments for `pixel why` to reproduce its light conditions.

The exit code is 0 for a pass, 1 for a failed rule and 2 for an invalid input or rendering error.
Use fresh paths for both outputs.
