# Using Blobfolk in Community OS

1. Install the tagged version from GitHub, in the package that draws agents:

```sh
pnpm --filter @cos/ui add "github:bgonzalezfractal/blobfolk#v0.1.0"
```

It comes already built: no build step, no other packages.

2. **Access.** While the repository is private, this works only on computers signed in to a GitHub account that can read it. The CI and the Docker image of Community OS would fail to install it. Making the repository public, or publishing to npm, solves that.

3. Make a client component. Importing the character file is what lets the server draw the still.

```tsx
'use client';
import { Character } from 'blobfolk/react';
import 'blobfolk/ronda';

export function AgentCharacter({ id, activity, size = 40 }) {
  return <Character is="ronda" seed={id} activity={activity} size={size} label />;
}
```

4. It takes the place of `AgentSigil` (`packages/ui/src/primitives/agent-sigil.tsx`). Both take the agent id as the seed.
5. Turn the agent's status into an activity with `toActivity(status)` or `chatActivity(chat)` from `blobfolk/agents`.

| Theme | `is` |
|---|---|
| Barrio | `ronda` |
| Diálogo | `gota` |
| Consola | `chispa` |
| Revista | `tilde` |
| Estudio | `pila` |

`nube` and `pliego` have no theme of their own: use them wherever they fit.

**Security policy.** The current header needs no change: no `eval`, no workers, no network, no fonts. If a `style-src` without `'unsafe-inline'` is added one day, the `style` attributes in the server HTML would be ignored until the page wakes up, so give the wrapper its size with a class.

**Reduced motion.** The library follows the system setting. For the member's own setting (`data-motion="reduce"`), pass `motion="still"`.

**Tested** in a new app with Next.js 16.5, React 19.3, TypeScript 5.9 and pnpm 10.34, with the same security header as Community OS: server HTML, waking up, state changes, and only the characters in use are downloaded. **Not tested** inside Community OS itself.

**A new version:** here, raise `version` in `package.json`, commit, and run `npm run release`. There, install the new tag.
