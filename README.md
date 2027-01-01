# Blobfolk

**Living characters for AI agents, drawn in code.** Give an agent a body that breathes, looks at things and shows what it is doing. The same name always gives the same unique character. One small shader each, no dependencies, no images.

![Ronda, Gota, Chispa, Tilde, Pila, Nube, Pliego, Vela, Caracol, Muelle, Croa, Garabato and Tucán](docs/characters.jpg)

> In development. Not on npm yet. Install it from GitHub:
>
> `npm install github:bgonzalezfractal/blobfolk#v0.4.0`

**[See them alive, and read the docs](https://bgonzalezfractal.github.io/blobfolk/)**

## See them on your computer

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
| Characters | `ronda` plush, `gota` glass, `chispa` light, `tilde` ink, `pila` ceramic, `nube` weather, `pliego` folded paper, `vela` wax and fire, `caracol` mother-of-pearl, `muelle` steel, and flat ones: `croa` pixels, `garabato` one marker line, `tucan` cut paper. Only the ones you use are downloaded |
| `activity` | idle, listening, thinking, speaking, working, waiting, done, failed |
| `feeling` | neutral, happy, curious, worried, surprised, sleepy |
| `gesture()` | nod, wave, celebrate |
| Which one | `seed="any name"`, or `preset="sheep"`, or `palette` and `traits` |
| `gaze` | the pointer (default), an element, `{x, y}`, or `none` |
| `colors` | `{ a, b, c, ink }`, any CSS colour, or the variables `--blob-a` `--blob-b` `--blob-c` `--blob-ink` |
| `label` | decorative by default. `label` announces the state |

**Around a picture and in a name:** `<Border is="hiedra" seed={user.id}><img … /></Border>` puts a living border around any square or round picture, and `<Name seed={user.id}>` colours a short text. Your app chooses the look, the colours and when they move. By default that is on hover, and at rest nothing runs. Borders: `cometa` light, `hiedra` leaves, `trenza` cord. [How to use them](https://bgonzalezfractal.github.io/blobfolk/docs/borders-and-names.html), or make one with `npx blobfolk new <name> --border`.

**On a server, in an email, as a favicon:** `import 'blobfolk/gota'`, then `renderStill('gota', { seed, activity, size: 32 })` gives an SVG. With React, that same import puts the still in the server HTML.

**From an agent's status:** `toActivity('input_required')` and `chatActivity(chat)` in `blobfolk/agents`. `expressTool` lets the model show a feeling by itself.

## Make your own

```sh
npx blobfolk new ajolote --2d       # one file, ready to change, drawn with simple shapes
npx blobfolk new ajolote            # the same with a shader: fur, glass, metal
npx blobfolk preview ajolote.ts     # every state and variation, reloads when you save
npx blobfolk check ajolote.ts       # finds what is broken and takes pictures of every state
npx blobfolk export ajolote.ts      # one HTML file to open, send or host anywhere
```

Import the file and it answers to its name like the others: `<Character is="ajolote" />`. You do not need to know shaders: a flat character is a list of shapes, or pixels typed as text, and it already has every state. Guides: [with shapes](docs/new-drawing.md), [with a shader](docs/new-character.md).

### Or ask your coding agent

The skill `create-blobfolk-character` takes an agent from your idea to a finished character. It draws three directions, waits for you to choose, builds it, looks at its own work and fixes it. It follows the open [Agent Skills](https://agentskills.io) format. From your own project:

```sh
npx skills add bgonzalezfractal/blobfolk       # Codex, Cursor, Gemini CLI, Copilot, Claude Code and others
```

In Claude Code you can also install it as a plugin:

```
/plugin install blobfolk --marketplace bgonzalezfractal/blobfolk
```

Then ask: *"Make me a character for my bakery's assistant."*

A character runs shader code on the GPU of whoever visits. Only install characters you trust.

### Add it to the library

Open a pull request with your character: `npm run add <name>` prepares everything. The steps, and what gets merged, are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Light

The same small character drawn by each library, 40 pixels wide, on an Apple M1 Max:

| | Download | First picture | 50 moving |
|---|---|---|---|
| **Blobfolk** | 14 KB | 181 ms | 30% of a core |
| lottie-web, light build | 48 KB | 233 ms | 51% |
| dotlottie-web | 494 KB | 742 ms | 59% |

At rest, all of them use almost nothing. Blobfolk redraws small characters 20 times per second and the others 60, which explains most of the last column. Lottie plays animations made by a designer and Blobfolk draws characters from code, so choose by what you need first. Method, limits and more numbers: [docs/performance.md](docs/performance.md). Repeat it with `npm run bench`.

## Good to know

- One WebGL context for the whole page, however many characters. Nothing is drawn offscreen or in a hidden tab.
- With reduced motion, or without a graphics card, a still pose shows the state.
- No `eval`, workers or network requests.

Ideas about separating feeling from activity come from [visi](https://github.com/joshkim456/visi). No code is shared.

## License

[MIT](LICENSE)
