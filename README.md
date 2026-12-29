# Blobfolk

**Living characters for AI agents, drawn in code.** Give an agent a body that breathes, looks at things and shows what it is doing. The same name always gives the same unique character. One small shader each, no dependencies, no images.

![Ronda, Gota, Chispa, Tilde, Pila, Nube and Pliego](docs/characters.jpg)

> In development. Not on npm yet. Install it from GitHub:
>
> `npm install github:bgonzalezfractal/blobfolk#v0.1.1`

## See them

```sh
npm install && npm run build
open dist/samples.html
```

## Use them

The same words everywhere: a character, a `seed`, an `activity`, a `feeling`, a `size`.

```tsx
import { Character } from 'blobfolk/react'

<Character is="gota" seed="garden-helper" activity="thinking" feeling="curious" size={96} />
```

```html
<script type="module">import 'blobfolk/element'</script>
<blob-folk character="gota" seed="garden-helper" activity="thinking" size="96"></blob-folk>
```

```js
import { mount } from 'blobfolk'
const agent = mount(element, { is: 'gota', seed: 'garden-helper', size: 96 })
agent.update({ activity: 'done' })
agent.gesture('celebrate')
```

| | |
|---|---|
| Characters | `ronda` plush, `gota` glass, `chispa` light, `tilde` ink, `pila` ceramic, `nube` weather, `pliego` folded paper. Only the ones you use are downloaded |
| `activity` | idle, listening, thinking, speaking, working, waiting, done, failed |
| `feeling` | neutral, happy, curious, worried, surprised, sleepy |
| `gesture()` | nod, wave, celebrate |
| Which one | `seed="any name"`, or `preset="sheep"`, or `palette` and `traits` |
| `gaze` | the pointer (default), an element, `{x, y}`, or `none` |
| `colors` | `{ a, b, c, ink }`, any CSS colour, or the variables `--blob-a` `--blob-b` `--blob-c` `--blob-ink` |
| `label` | decorative by default. `label` announces the state |

**On a server, in an email, as a favicon:** `import 'blobfolk/gota'`, then `renderStill('gota', { seed, activity, size: 32 })` gives an SVG. With React, that same import puts the still in the server HTML.

**From an agent's status:** `toActivity('input_required')` and `chatActivity(chat)` in `blobfolk/agents`. `expressTool` lets the model show a feeling by itself.

## Make your own

```sh
npx blobfolk new ajolote            # one file, ready to change
npx blobfolk preview ajolote.ts     # every state and variation, reloads when you save
npx blobfolk export ajolote.ts      # one HTML file to open, send or host anywhere
```

Import the file and it answers to its name like the others: `<Character is="ajolote" />`. Guide: [docs/new-character.md](docs/new-character.md).

A character runs shader code on the GPU of whoever visits. Only install characters you trust.

## Good to know

- One WebGL context for the whole page, however many characters. Nothing is drawn offscreen or in a hidden tab.
- With reduced motion, or without WebGL, a still pose shows the state.
- No `eval`, workers or network requests.

Ideas about separating feeling from activity come from [visi](https://github.com/joshkim456/visi). No code is shared.

## License

[MIT](LICENSE)
