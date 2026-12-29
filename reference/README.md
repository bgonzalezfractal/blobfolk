# Reference material

Hand-made prototypes and context. Nothing here is library code yet. No image generation was used.

| Folder | What it is |
|---|---|
| `characters-sheet.jpg`, `themes-sheet.jpg` | Everything below at a glance. Start here |
| `gota/index.html` | Gota, glass. One fragment shader (raymarched SDF), no dependencies. Open it directly in a browser |
| `ronda-light/index.html` | Ronda, plush, the version to build on. One fragment shader, fur from a small generated texture |
| `ronda-mesh/` | Ronda, Brote and Toldo with three.js shell fur. Best fur quality, too heavy to run live. Use it as the visual target. Build: `npx esbuild main.js --bundle --outfile=bundle.js` with `three@0.180` |
| `cuadra/draw.py` | A flat graphic family (SVG). Explored, not chosen |
| `renders/` | Images of the above: moods, family colours, accessories |
| `themes/` | The five Community OS themes, light (`claro`) and dark (`oscuro`), that the characters must suit |
| `options-page.html` | The page on which the owner chose Ronda and Gota |
| `tools/` | Screenshot and GPU timing scripts. They need `playwright` and Chrome |

Query parameters, gota: `a b c` colours (hex, no #), `m` mood (0 open, 1 smile, 2 wink, 3 look aside, 4 rest), `rz ry` degrees, `dx dy dr k` joining drop, `br` arm, `w` wave, `z` zoom.
ronda-light: `a b` colours, `m` (0 open, 1 smile), `rz ry`, `t` wind time, `z`.
ronda-mesh: `m` (ronda, brote, toldo), `c1 c2` colours, `cara` (feliz, rie, guino, piensa, duerme), `acc` (lentes, gorro), `mano=1`, `ry rz`.
