# Making a character

This guide is for characters drawn with a shader: fur, glass, metal, light. If you have never written one, start with [a flat character](new-drawing.md): it is much easier and does everything the others do.

A character is one file: a shader, some numbers and an SVG. `src/characters/gota.ts` is a worked example. Read `src/types.ts` for the contract and `src/glsl.ts` for the helpers.

| You write | The core does |
|---|---|
| `shader`: `vec4 character(vec2 uv)`, premultiplied colour | the WebGL context, sizes, quality, pausing |
| `params`: your own pose numbers, read as `p_name` | blending from one state to the next |
| `activities`, `feelings`, `gestures`: pure functions of time | adding them: activity + feeling + gesture + gaze + blink |
| `palettes`, `traits`, `presets`: read as `cA cB cC cInk`, `t_name` | choosing them from the seed |
| `still`: an SVG drawing of the same creature | small sizes, servers, reduced motion |

## The stage

- The box the app asks for is `-1..1` in `uv`. The stage continues to `±1.3` so jumps and sparks are not cut. At rest the body stays inside the box, with the feet near `-0.85`. Nothing may touch the edge of the stage in any state or seed.
- `uPx` is one pixel in `uv` units. Use it for every edge, so it is smooth at 32 px and at 480 px.
- The output is premultiplied and the background is transparent. It has to look right on white and on near black.
- `uTime` never jumps. `t` in a pose starts at 0 with each activity.

## What makes one good

1. **A silhouette you can name.** Fill it with black: you still know who it is, even at 16 px.
2. **One material, done properly.** Light, edges and motion all come from that material.
3. **It moves like what it is made of.** Glass flows, clay does not. The same bounce on everything is the most common mistake.
4. **The state is in the body, not in an icon.** Someone who looks for five seconds, without reading, tells thinking, working, waiting for me and finished apart.
5. **It is alive when idle.** Slow, small and never a visible loop.
6. **Small face, big charm.** Eyes simple, low and well apart. They look first, the body follows.

Bad signs: a sphere with eyes; a glow used to hide a plain shape; every state is the same pose at another speed; seeds that only change the colour; eyes that slide off the body when it turns.

| State | What people must understand |
|---|---|
| idle | here, calm |
| listening | leaning in, all ears |
| thinking | slow, inward, eyes away from you |
| speaking | the mouth or body follows `voice` |
| working | busy, rhythmic, eyes on the job |
| waiting | **needs you**: looks at you, calls, repeats |
| done | an arrival with a clear end, then content rest |
| failed | collapsed, colour gone, not dramatic |

## Seeds

Different palettes (8 or more), proportions, eyes and at least one trait that changes the silhouette or adds something. Two neighbours in a list must differ in more than colour. No combination may look broken: narrow the ranges until that is true.

## Look at it

```sh
npx blobfolk check <name>.ts                        # automatic checks, and pictures of states, feelings, seeds, presets and sizes
npx blobfolk check <name>.ts motion:thinking gaze   # only these views
npx blobfolk check <name>.ts states --cell 420      # closer
```

Views: `states` `states:live` `silhouette` `feelings` `gestures` `presets` `sizes` `gaze` `seeds:40` `seeds:40:still` `motion:<state>` `change:<state>:<state>`.

Working with a coding agent? The skill `create-blobfolk-character` takes it through all of this.

A shader runs on the GPU of whoever visits the page. Only install characters you trust.
