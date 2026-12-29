# Start

Blobfolk gives an AI agent a body that breathes, looks at things and shows what it is doing. It is not on npm yet, so install it from GitHub. It comes already built.

```sh
{{install}}
```

<div class="demo"><blob-folk character="gota" seed="garden-helper" activity="thinking" feeling="curious" size="150"></blob-folk></div>

## React

```tsx
import { Character } from 'blobfolk/react'

<Character is="gota" seed="garden-helper" activity="thinking" feeling="curious" size={150} />
```

It also exposes its gestures through a `ref`:

```tsx
const agent = useRef(null)

<Character ref={agent} is="gota" size={150} />
<button onClick={() => agent.current.gesture('wave')}>Say hello</button>
```

## HTML, Vue, Svelte and the rest

With a bundler, import the element once and use the tag anywhere.

```html
<script type="module">import 'blobfolk/element'</script>

<blob-folk character="gota" seed="garden-helper" activity="thinking" size="150"></blob-folk>
```

Without a bundler, load it from a CDN. This is a whole page:

```html
<!doctype html>
<script type="module" src="https://cdn.jsdelivr.net/gh/{{repo}}@{{tag}}/dist/element.js"></script>

<blob-folk character="gota" activity="thinking" size="150"></blob-folk>
```

## JavaScript

```js
import { mount } from 'blobfolk'

const agent = mount(element, { is: 'gota', seed: 'garden-helper', size: 150 })

agent.update({ activity: 'done' })
agent.gesture('celebrate')
agent.destroy()
```

## Next

- [Show what it is doing](states.html): the eight activities, and connecting them to your agent.
- [One look for each agent](looks.html): names, presets and your own colours.
- [All options](options.html), on one page.
