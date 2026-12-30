# Making a border

A border goes around a picture that is not yours: a profile photo, a player, a product. The picture is square or round, never wide. It is one file, like a character, but smaller: a shader, some colours and an SVG.

```sh
npx blobfolk new aro --border     # one file, ready to change
npx blobfolk preview aro.ts       # every variation, reloads when you save
npx blobfolk check aro.ts         # finds what is broken and takes pictures
```

`src/borders/hiedra.ts` is a worked example.

## The stage

- The picture fills `-1..1` and the stage ends at `±1.3`. So there is about a third of the radius to draw in. Nothing may touch the edge of the stage.
- `bfStrip(uv)` turns the way around the picture into a straight strip. `x` goes from 0 to 1, `y` is 0 at the edge of the picture and grows outwards. Draw on that strip and the border fits round and square pictures.
- Anything that repeats must do it a whole number of times, or it will not meet where the turn closes.

## Movement

You do not write the states. Every border gets `p_pulse` (0 to 1, the voice while speaking) and `p_spin` (an angle that grows while thinking or working), and the shared `p_glow` and `p_dim`. Use `uTime` for the movement of its material. To change a state, add it to `activities`.

## What makes one good

1. **It reads at 40 pixels.** That is its real size in a chat. Few shapes, thick enough.
2. **The person stays the most important thing.** It may touch the edge of the picture, never the face.
3. **The still looks like the live one.** People see the still nearly always, and the change when the pointer arrives should be movement, not a new drawing.
4. **Two people never look the same.** Eight or more palettes, and traits that change the shape.
