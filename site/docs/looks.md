# One look for each agent

Pass a `seed`, such as the agent's name or id. The same seed always gives the same individual, with its own colours, proportions, eyes and extras. Nothing is stored.

{{seeds}}

```tsx
<Character is="nube" seed={agent.id} size={64} />
```

## Presets

Each character has a few individuals with names. Its page in the [gallery](../gallery.html) shows them all.

```tsx
<Character is="gota" preset="{{preset}}" size={64} />
```

## Your own colours

`colors` accepts any CSS colour, including variables: `a` is the main colour, `b` the shade, `c` the highlight and `ink` the eyes and lines.

```tsx
<Character is="gota" colors={{ a: 'var(--brand)', b: '#1b2a6b' }} size={64} />
```

You can also set them from CSS for every character inside an element:

```css
.sidebar { --blob-a: #ff8a5c; --blob-b: #a83a1c; }
```

## Where it looks

By default the eyes follow the pointer. `gaze` changes that: an element, a point from -1 to 1 such as `{ x: 0.5, y: 0 }`, or `none`. In HTML, `gaze` takes a CSS selector.

```tsx
<Character is="gota" gaze={inputElement} size={64} />
```
