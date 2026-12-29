# Using the local build in Community OS

Nothing is published. These steps install the build from this folder.

1. Here: `npm install && npm run build && npm pack`. It leaves `blobfolk-0.0.0.tgz`.
2. In `cchia-community`, copy the file to a `vendor/` folder and add it to the package that draws agents (`packages/ui`):
   `"blobfolk": "file:../../vendor/blobfolk-0.0.0.tgz"`. Then install with that repo's package manager.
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

**Not tested yet:** an install inside that repo, with Next.js 16.
