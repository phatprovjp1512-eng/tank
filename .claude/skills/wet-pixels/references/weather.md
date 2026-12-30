# Travelling wind

Start with a stage that already has a working wind bank. The optional `gusts` list adds
travelling changes to the base wind. Add the following fields to the plan.

```json
{
  "wind": 0.05,
  "cycle_ms": 11880,
  "keys": [{"ms": 0}, {"ms": 3000}],
  "gusts": [
    {"at_ms": 2000, "from_x": 0, "speed": 60, "gain": 0.8,
     "rise_ms": 500, "hold_ms": 600, "fall_ms": 1400}
  ]
}
```

Add `"bend": {"hz": 0.9, "damping": 0.35}` inside the actor's `wind` object.
A frequency above zero sets how quickly it responds. Damping ranges from 0.05 to 0.99.
Low damping lets the branches oscillate longer. The bank still determines the actual poses.
Actors without `bend`, shelter tests, rain and pinned cloth keep the base wind.

Speed is in stage pixels per second. A negative speed sends the front to the left.
A negative gain pushes the actor left. Set both for a leftward gust. Optional `slant`
adds travel distance proportional to depth below the horizon. Points with a negative
arrival delay stay upstream. A rise and fall take at least one millisecond each.
Use a hold of zero for a peak with no plateau.

The compiler shares one response curve across every matching shape and spring. The stage
reads the result at each authored hold boundary, even when the holds have unequal lengths.
Optional `"stagger": true` in `wind` adds a stable partial hold to the phase and sample
clock, based on the actor's name. Rename the actor and the offset may change.

For a one-shot action, omit both `cycle_ms` and `keys`. For a repeating action, allow time
for the longest response to settle and use a whole number of each bank's periods. For
example, twelve 110 ms poses repeat nine times in the cycle above. A longer response fails
the build. An incomplete pose cycle produces a warning.

## In a game

```gdscript
var wind_here = stage.wind_at(Vector2(150, 65), 5000)
var branch = stage.bend_of("maple", 5000)
var handle = stage.add_gust(7000, 0.0, 60.0, 0.8)
```

Omit the time to read the current value. The first call measures the raw wind at a point.
The second reads the held response at an actor's current contact. Neither moves playback.
A live gust uses absolute stage time and runs once. The optional fifth argument indexes
distinct shapes in order of first appearance. With `"gusts": []`, shape zero uses the
500, 600 and 1400 ms envelope above. A return value of -1 means the stage lacks a field
or rejected the parameters.

Use the [verification commands](../VERIFY.md#travelling-wind) for a blind comparison.
This option is experimental and the viewer preference check remains open.

## Timed drops

The alpha can drop water on a timer from a rooted, composed actor. In the
[first room](../examples/first_room.py) built with `--composed`, add this field to the maple.

```json
{
  "drip": {"socket": "spray", "interval_ms": 1485, "start_ms": 99, "drop": 1.5}
}
```

Give every pose the named socket above ground. A wind bank must be signed. The defaults are
`start_ms: 0` and a volume of 1.5. With a cycle, the timer starts again each lap and the last
drops of the previous lap can still be falling. Use at most 8,192 releases per actor per lap.
Without a cycle, the timer starts once and keeps running. It runs in dry weather too. Rain and
gusts do not yet fill or empty a reservoir.

Each drop starts at the socket in the pose shown at release. The stage draws a 1 × 2 texel
stamp on the actor's page. It falls straight down, appears in reflections and leaves a ring
on wet ground for 800 ms. The nearest 16 actors can drip. Only the eight newest rings appear.
Give the actor enough lift in the plan for the whole fall. The runtime rejects lifts that would
carry the drop past its page. Keep emitters rooted during a fall. The stage uses the current
actor transform to reconstruct the release position when seeking.

During playback, `drop_landed(actor, at, volume)` reports each impact crossed by `advance()`.
Seeking and journal replay stay silent. Drops are visual by default. To disturb live water, set
`"drops_move_water": true` at the plan root and enable [water interaction](state.md).
An impact sends an impulse and leaves the total water volume alone.
