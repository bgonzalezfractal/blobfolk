# The character file

One default export made with `defineCharacter({...})` from `'blobfolk'`. The exact types are in `node_modules/blobfolk/dist/types.d.ts`.

| Field | What it is |
|---|---|
| `id`, `name`, `material` | `id`: lowercase letters, digits, dashes |
| `shader` | GLSL with `vec4 character(vec2 uv)` |
| `params` | your own pose numbers and their rest value. The shader reads `p_<name>` |
| `angles` | names of `params` that are angles, so they blend along the shortest way |
| `activities` | idle, listening, thinking, speaking, working, waiting, done, failed |
| `feelings` | happy, curious, worried, surprised, sleepy. **Added** to the activity |
| `gestures` | nod, wave, celebrate. `pose(k)`, `k` from 0 to 1, zeros at both ends |
| `palettes`, `traits`, `presets` | the variations. The shader reads `cA cB cC cInk` and `t_<name>` |
| `still` | an SVG string, viewBox 0 0 100 100 |
| `texture` | optional RGBA texture made once, read as `uTex` |
| `transition` | seconds and easing between states |
| `steps` | redraws per second, for things that move in steps |
| `poster` | the second of each state that reads best when frozen |

The core does the rest: blending, blinking, gaze, speed and size for each individual, reduced motion, pausing.

## The stage

- The app's box is `-1..1`. The stage continues to `±1.3` so jumps are not cut. The body rests inside the box with its base near `-0.85`.
- `uPx` is one pixel in `uv` units. Every edge uses it: `smoothstep(-uPx, uPx, d)`.
- Return **premultiplied** colour: `vec4(colour * alpha, alpha)`. The background is transparent and can be white or black.
- `uTime` is seconds and never jumps. `uSeed` differs per individual. `uGaze` is where the eyes look, -1..1.

## Pose functions

```ts
thinking: (t, { time, voice, energy, traits }) => ({ lookY: 0.8, tail: sin(time * 0.9) })
```

`t` starts at 0 with the state: use it for things that happen once. `time` never restarts: use it for loops. Pure functions only: no random, no memory.

Shared channels, already there, read as `p_<name>`: `open` (eyelids, rest 1), `joy`, `rest`, `worry`, `wide`, `wink`, `mouth`, `lookX`, `lookY`, `turn`, `nod`, `tilt`, `x`, `y`, `squash`, `glow`, `dim`. Use them for what they say and declare only what is yours.

## Types

To check types, if the project has TypeScript: `npx tsc --noEmit --strict --target es2022 --module esnext --moduleResolution bundler --skipLibCheck --ignoreConfig <name>.ts` (leave out `--ignoreConfig` before TypeScript 6). Without it, `blobfolk check` still finds wrong names and values.

## Easy to get wrong

- **Turning:** a positive `turn` must turn the body to the right of the screen, the same side as positive `uGaze.x`. Check with the `gaze` view. If the eyes and the body disagree, the sign is wrong.
- **An unused channel does nothing.** If a feeling sets `worry` and the shader never reads `p_worry`, nobody is worried.
- **Feelings add up.** Working already looks down; if worried also looks down, the eyes leave the face.
- **`working` begins about 0.25 s late** in an app, so very short tasks do not flicker.
- **Rolling numbers** such as `spin: t * 4` must be listed in `angles`, or it unwinds when the state changes.
- **`done` keeps going** for minutes. After the arrival it needs a rest that still looks finished.
- **GLSL ES 3.00:** write `1.`, not `1`, in float maths. Loops need a fixed limit. A name cannot start with `gl_`.
- The still gets `tiny` at 24 px or less: fewer details, bigger eyes. Start every id with `uid`.
