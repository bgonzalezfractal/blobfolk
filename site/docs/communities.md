# Communities and long lists

Chats, member lists and forums have many people on screen and very little movement. Blobfolk has a border for the profile picture, an effect for the name, and a mode where nobody moves until the pointer arrives.

<div class="demo"><p><a class="btn" href="../community.html">Try it with 50,000 messages</a></p></div>

## A message

```tsx
import { Border, Name } from 'blobfolk/react'

<div className="row">
  <Border is="hiedra" seed={user.id} size={40} trigger=".row">
    <img src={user.photo} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%' }} />
  </Border>
  <Name seed={user.id} trigger=".row">{user.name}</Name>
</div>
```

The same `seed` always gives the same border and the same name colours, so there is nothing to store. `trigger` is what has to be under the pointer: here, the whole row. The keyboard works too.

In HTML, put the border on top of the picture:

```html
<div class="row">
  <span style="position: relative; width: 40px; height: 40px">
    <img src="ana.jpg" alt="" style="width: 100%; border-radius: 50%">
    <blob-folk character="hiedra" seed="ana" motion="hover" trigger=".row"
      style="position: absolute; inset: 0"></blob-folk>
  </span>
  <blob-name seed="ana" trigger=".row">Ana</blob-name>
</div>
```

## Make it yours

{{borders}}

| You want | Use |
|---|---|
| One for each person | `seed={user.id}` |
| Let people choose | `is`, `preset`, `palette`, and save what they chose |
| Your brand | `colors={{ a, b, c }}`, and `colors={[…]}` in `Name` |
| Square or rounded pictures | `corner={0}` to `corner={1}` |
| A border nobody else has | [Make one](border.html). It is one file |

## Someone who is speaking

`active` moves it without the pointer. Use it in voice rooms, and on phones, where there is no hover.

```tsx
<Border is="cometa" seed={user.id} size={64} active={user.speaking} activity="speaking" voice={() => user.volume}>
```

## Keep it fast

- **Virtualise the list**, so that only the rows on screen exist. This matters more than anything else.
- **Use `motion="hover"`.** `Border` and `Name` already do. At rest there is no canvas and nothing runs.
- **Prepare the ones you use**, when the page is quiet. The first drawing of each one is slow on some computers.

```js
import { prepare } from 'blobfolk'

prepare('hiedra', 'cometa')
```

- **For very large communities, keep a picture of each border.** It costs less than the drawing on slow computers. Make it once in the browser, when the person saves their profile, and store it with their photo.

```js
import { snapshot } from 'blobfolk'

const picture = await snapshot('hiedra', { seed: user.id, size: 80 })  // a WebP Blob
```

```tsx
<Border is="hiedra" seed={user.id} picture={user.borderUrl} size={40} trigger=".row">
```

If everybody chooses from a few fixed borders and they never change, animated WebP files do the same job. Blobfolk is for when each person has their own, or when it reacts to something.
