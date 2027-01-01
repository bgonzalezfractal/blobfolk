# Making a flat character

The easiest way to make a character. There are no shaders: you return a list of shapes, and it already has eight states, feelings, gestures, blinking, a still image, hover and variations. It also moves on computers without a graphics card.

```sh
npx blobfolk new ajolote --2d      # one file, ready to change
npx blobfolk preview ajolote.ts    # every state and variation, reloads when you save
npx blobfolk check ajolote.ts      # finds what is broken and takes pictures
```

## The parts

| You write | |
|---|---|
| `palettes` | sets of colours: `a` main, `b` shade, `c` highlight, `ink` eyes and lines, `accent` and `glow` two more |
| `draw` | the creature now, as a list of shapes. Later ones are on top |
| `traits` | what changes from one name to another. Optional |
| `params` and `activities` | what is special about how yours moves. Optional |

`draw` receives `p` (the pose), `t` (the traits), `c` (the colours, which fade by themselves when it fails), `gaze`, `time` and `tiny` (true at 24 pixels or less: draw fewer, bigger things).

## The space

| | |
|---|---|
| The box | 0 to 100, `y` grows **downwards**, like an SVG. Feet near 92 |
| Room for jumps | 15 more on each side. Keep a pose at rest inside 0 to 100, and the widest one inside -8 to 108 |
| `p.x` `p.y` | in half boxes, and `p.y` grows **upwards**: `y: 0.2` is a jump of 10 |
| `p.tilt` | radians. In a group, `turn` is degrees |
| `gaze` | -1 to 1, and `y` grows upwards |

## Three ways to draw

**Pixels**, written as text. Each letter is a colour, and a dot is empty. With `pixels: 24` the box has 24 squares per side, and everything moves by whole squares. The last two numbers say in which square it starts.

```ts
pixels: 24,
draw: ({ p, c }) => sprite(outline([
  '.aa....aa.',
  'awka..awka',
  'aaaaaaaaaa',
  p.mouth > 0.3 ? 'aakkkkkkaa' : 'aaaaaaaaaa',
  '.cccccccc.',
  '.bb....bb.',
], 'k'), { a: c.a, b: c.b, c: c.c, k: c.ink, w: '#ffffff' }, 6, 14)
```

**By hand**, with a line that lives. The `outline` shows a dark line on a dark page. A point written twice makes a corner.

```ts
draw: ({ p, c, gaze, time }) => [
  { d: sketch([[20, 88], [26, 40], [32, 18], [32, 18], [44, 32], [58, 32], [70, 18], [70, 18], [76, 40], [82, 88]], { time }), stroke: c.ink, width: 4.5, fill: c.a, outline: [c.c, 2] },
  face({ p, gaze }, { y: 52, color: c.ink }),
]
```

**Cut out of paper**, with scissors and a small shadow, which always falls the same way.

```ts
draw: ({ p, c, gaze }) => [
  { d: cut([[20, 90], [24, 45], [50, 20], [76, 45], [80, 90]]), fill: c.a, shadow: [1, 1.6, 0.25] },
  { turn: p.tilt * 90, around: [50, 24], in: { d: cut([[50, 26], [44, 10], [56, 4], [60, 14]]), fill: c.b, shadow: [1, 1.6, 0.25] } },
  face({ p, gaze }, { y: 58, color: c.ink }),
]
```

## Tools

| | |
|---|---|
| `circle` `ellipse` `rect` `poly` `curve` | clean shapes. They return the `d` of an SVG path, and you can write your own |
| `sketch` `cut` `sprite` `outline` | the three styles above |
| `face` | two eyes and a mouth that know every feeling. `faceAt` is where they are now, for a nose or glasses |
| `chance(1, 2, 3)` | a number that looks random and is always the same |
| `mix` `fade` | two colours into one, and a colour losing its life |

A shape has `d`, `fill`, `stroke`, `width`, `alpha`, `outline: [colour, width]` and `shadow: [right, down, darkness]`.

To move things together, put them in a group: `{ in: [...], move: [x, y], turn: 20, scale: 1.1, around: [50, 60], alpha: 1, clip: 'a path' }`.

`draw` must depend only on what it receives: no `Math.random()`, and no memory of the last frame.

## Movement

Every state, feeling and gesture already moves. In `activities` you write what is special about yours, as numbers for `p`:

```ts
params: { tail: 0 },
activities: {
  idle: (t, { time }) => ({ tail: Math.sin(time * 1.5) * 10 }),
  working: (t) => ({ tail: Math.sin(t * 12) * 40, squash: 0 }),
},
```

- `t` is the seconds since the state began: use it for things that happen once. `time` never restarts: use it for loops.
- **A number you give replaces the usual one, and the others stay.** Here, working keeps its usual eyes and loses its usual squash. Feelings and gestures are then added on top of the state.
- When the state changes, every number blends from the old value to the new one, your own too. List angles in `angles` so they take the short way.
- The still shows one moment of each state. Choose it with `poster: { working: 1.4 }`.

| State | What it already does |
|---|---|
| idle | `squash`, breathing |
| listening | `tilt`, `wide` |
| thinking | `lookX`, `lookY`, `tilt` |
| speaking | `mouth` with the voice, `squash`, `tilt` |
| working | `lookY`, `open`, `squash` in a rhythm |
| waiting | `y` jumps, `squash`, `wide` |
| done | `joy`, one jump, `squash` |
| failed | `dim`, `worry`, `squash`, `lookY`, `tilt` |

The body leans, jumps and squashes around its feet by itself, from `x`, `y`, `tilt` and `squash`. For something rigid, write `squash: 0`. To place everything yourself, use `feet: false`.

Other numbers in `p`: `rest` `wink` `turn` `nod` `glow`.

## What makes one good

The same as any character: see [Making a character](new-character.md). A silhouette you can name, one part that does the acting, and states people can tell apart without reading. For fur, glass or metal, use a shader instead.

Three finished ones to read: `croa.ts` in pixels, `garabato.ts` by hand and `tucan.ts` in paper, in [src/characters](../src/characters).
