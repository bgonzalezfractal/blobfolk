# Borders and names

A living border for any picture, and an effect for any short text. Use them for profiles, players, products, video calls or chats: your app decides who has one, how it looks and when it moves.

{{borders}}

```tsx
import { Border, Name } from 'blobfolk/react'

<Border is="hiedra" seed={user.id} size={64}>
  <img src={user.photo} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%' }} />
</Border>

<Name seed={user.id}>{user.name}</Name>
```

The same `seed` always gives the same border and the same name colours, so there is nothing to store. Both move when the pointer is on them, unless you say otherwise.

In HTML, put the border on top of the picture:

```html
<script type="module">import 'blobfolk/element'</script>

<span style="position: relative; display: inline-block; width: 64px; height: 64px">
  <img src="ana.jpg" alt="" style="width: 100%; height: 100%; border-radius: 50%">
  <blob-folk character="hiedra" seed="ana" motion="hover" style="position: absolute; inset: 0"></blob-folk>
</span>
<blob-name seed="ana">Ana</blob-name>
```

## In different apps

A game, where a player chose their border and it celebrates with them:

```tsx
<Border is="cometa" preset={player.border} size={96} motion="auto" activity={player.won ? 'done' : 'idle'}>
```

A shop, square and with the colours of the brand:

```tsx
<Border is="trenza" corner={0} colors={{ a: '#ff5a00', b: '#222222', c: '#ffffff' }} size={160}>
```

A video call, where it moves with the voice:

```tsx
<Border is="cometa" seed={user.id} size={120} active={user.speaking} activity="speaking" voice={() => user.volume}>
```

A chat, where the whole row makes it move:

```tsx
<div className="row">
  <Border is="hiedra" seed={user.id} size={40} trigger=".row">…</Border>
  <Name seed={user.id} trigger=".row">{user.name}</Name>
</div>
```

## Make it yours

{{borders}}

| You want | Use |
|---|---|
| One for each person | `seed={user.id}` |
| Let people choose | `is`, `preset`, `palette`, and save what they chose |
| Your brand | `colors={{ a, b, c }}`, and `colors={[…]}` in `Name` |
| Square or rounded pictures | `corner={0}` to `corner={1}`. The picture has to be as wide as it is tall |
| A border nobody else has | [Make one](border.html). It is one file |

## When it moves

| | |
|---|---|
| Under the pointer or with keyboard focus | nothing to do: it is the default of `Border` and `Name` |
| When something bigger is under the pointer | `trigger=".row"`: the closest parent that matches |
| When your app says so, and on phones, where there is no hover | `active={true}` |
| Always | `motion="auto"` |
| Never | `motion="still"` |

People who asked their system for less motion always see it still.

## Long lists

Chats, member lists and forums have many people on screen. [This one has 50,000 messages](../community.html).

- **Virtualise the list**, so that only the rows on screen exist. This matters more than anything else.
- **Use `motion="hover"`.** `Border` and `Name` already do. At rest there is no canvas and nothing runs.
- **Prepare the ones you use**, when the page is quiet. The first drawing of each one is slow on some computers.

```js
import { prepare } from 'blobfolk'

prepare('hiedra', 'cometa')
```

- **For very large lists, keep a picture of each border.** It costs less than the drawing on slow computers. Make it once in the browser, when the person saves their profile, and store it with their photo.

```js
import { snapshot } from 'blobfolk'

const picture = await snapshot('hiedra', { seed: user.id, size: 80 })  // a WebP Blob
```

```tsx
<Border is="hiedra" seed={user.id} picture={user.borderUrl} size={40} trigger=".row">
```

If everybody chooses from a few fixed borders and they never change, animated WebP files do the same job. Blobfolk is for when each person has their own, or when it reacts to something.
