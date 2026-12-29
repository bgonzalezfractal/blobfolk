# Looking at it

Open each picture. First say what you see as a stranger would, without looking at the labels: "a fox holding a sign". If that is not the state, it fails.

Then go through once for each question:

1. **Somebody?** Would you remember it tomorrow? Is it like any existing character?
2. **Material?** Does it look like the real thing in a good photo or a good print? What gives it away as computer made?
3. **States?** Cover the labels. Thinking, working, waiting and done: which two could be confused?
4. **Face?** Attached when it turns, readable at 48 px, eyes the right size, not staring, not angry by accident.
5. **Edges?** Zoom with `--cell 420`. Steps, seams, dirty halo on white, light outline on black.
6. **Seeds?** Find the ugliest one of the 40. Would you be happy if it were your agent? If not, narrow the range that makes it so. Then find two neighbours that look like the same one.
7. **Small?** At 16 px, is it still this character and not a stain?
8. **Movement?** In `motion:` frames: does it prepare, act and settle? Do parts move at different times? Does anything jump in `change:`?

Write what you find like this, worst first, and fix from the top:

> waiting · looks like idle with an arm up → raise the whole body, repeat the call every 0.8 s · keep the eyes

After fixing, repeat only the views that changed. At the end run the full check once more.
