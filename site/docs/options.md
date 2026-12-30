# All options

The names are the same in React, HTML and JavaScript. The only exception is the character itself: `is` in React and JavaScript, `character` in HTML.

| Option | Values | Default |
|---|---|---|
| `is` / `character` | {{ids}}, or one [you made](make.html) | `gota` in HTML |
| `seed` | any text | |
| `preset` | a named individual of that character | |
| `palette` | the name of one of its palettes | from the seed |
| `traits` | fixed numbers for its traits. Not in HTML | from the seed |
| `activity` | {{activityNames}} | `idle` |
| `feeling` | {{feelingNames}} | `neutral` |
| `size` | pixels | fills its container |
| `gaze` | `pointer`, `none`, an element, or `{ x, y }`. In HTML, a selector | `pointer` |
| `voice` | 0 to 1, or a function that returns it | improvised |
| `colors` | `{ a, b, c, ink }`. In HTML, use the CSS variables | from the seed |
| `motion` | `auto`, `still`, `hover`, `always` | `auto` |
| `trigger` | with `motion="hover"`, what has to be under the pointer: an element, or a selector for the closest parent | itself |
| `active` | with `motion="hover"`, `true` moves it without the pointer | |
| `picture` | a picture for when it does not move, made with `snapshot()` | its SVG drawing |
| `label` | text for screen readers, or `true` to announce the state | decorative |

## Entry points

| Import | What it has |
|---|---|
| `blobfolk` | `mount`, `mountName`, `renderStill`, `snapshot`, `prepare`, `describe`, `defineCharacter`, `defineBorder` |
| `blobfolk/react` | `Character`, `Border`, `Name` |
| `blobfolk/element` | registers `<blob-folk>` and `<blob-name>` |
| `blobfolk/agents` | `toActivity`, `chatActivity`, `expressTool` |
| `blobfolk/gota` and so on | one character or border, loaded right away |

Characters are downloaded only when they are used.

## Good to know

- There is one WebGL context for the whole page, however many characters it has.
- Nothing is drawn offscreen or in a hidden tab.
- There is no `eval` and there are no workers, so a strict content security policy works.
- A character runs shader code on the GPU of whoever visits. Only install characters you trust.
