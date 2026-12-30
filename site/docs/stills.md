# Still images

Every character also has an SVG drawing, for places where nothing can move: servers, emails, favicons and social cards. It shows the same individual and the same state.

{{stills}}

```js
import { renderStill } from 'blobfolk'
import 'blobfolk/gota'

const svg = renderStill('gota', { seed: 'garden-helper', activity: 'done', size: 32 })
```

Import the character's own file first. Without it, `renderStill` does not know the character.

## Server rendering

With React, that same import puts the still in the server's HTML. It wakes up when the page loads.

```tsx
'use client'
import { Character } from 'blobfolk/react'
import 'blobfolk/gota'
```

## When movement is not wanted

If the person asked their system for less motion, the character holds a pose for each state. Without WebGL, or without a graphics card, the SVG is used. You can also choose:

| `motion` | |
|---|---|
| `auto` | Moves, unless the person asked for less motion |
| `still` | Never moves |
| `hover` | Moves only under the pointer. The one for [long lists](borders-and-names.html) |
| `always` | Always moves |
