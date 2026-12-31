# Performance

Measured on 2026-12-30 on an Apple M1 Max with Chrome 159, five rounds, middle value. Repeat it on yours with `npm run build && npm run bench`.

## Next to other libraries

The same simple pear, 40 pixels wide, drawn by each library: a body that breathes, a belly, two eyes and a leaf that swings.

| | Download, gzip | First picture | 50 at rest | 50 moving |
|---|---|---|---|---|
| **Blobfolk**, flat character | 14 KB | 181 ms | 0.2% | 30% |
| **Blobfolk**, shader character (Gota, not the pear) | 17 KB | 195 ms | 0.2% | 37% |
| lottie-web 5.13, light build, SVG | 48 KB | 233 ms | 0.2% | 51% |
| dotlottie-web 0.84 | 494 KB | 742 ms | 0.1% | 59% |
| Rive canvas-lite 2.60 | 441 KB | not measured | not measured | not measured |

- **Download** is the library and one animation, as one minified file, plus its WebAssembly file if it has one.
- **First picture** is from opening an empty page until the first one is seen, with a simulated 9 Mbps connection, 60 ms of delay and a processor 4 times slower.
- **At rest and moving** is the processor used by all of Chrome, as a share of one core.

## Read this before choosing

- **Blobfolk draws fewer times per second.** At this size it redraws 20 times per second on a 60 Hz screen, on purpose, and the others 60. That is most of the difference while moving. For each single drawing, lottie-web uses less.
- **They do different jobs.** Lottie and Rive play what a designer made in an editor, and do that very well. Blobfolk draws characters from code, with states, moods and a different look for each name. If you already have an animation made by a designer, use Lottie or Rive.
- **Rive was only weighed.** Its files can only be made in its editor, so we could not give it the same pear.
- It is one fast computer and one browser. We have not measured phones, Windows, Firefox or Safari.

## Each character

| | |
|---|---|
| Download of one more character | 4 to 15 KB gzip. Only the ones you use |
| One frame at 40 px, flat characters | 0.1 to 0.3 ms of processor. No graphics card needed |
| One frame at 480 px on a 2x screen, shader characters | 2 to 6 ms of graphics card |

The first time a shader character is ever drawn on a computer, preparing it can take from 0.1 to 1 second. `prepare('gota')` does it while the page is quiet. Flat characters have no such wait.

## A long list

A chat with 50,000 messages and 10,000 members, each with their own border and name, scrolled at about 260 new rows per second with a processor 6 times slower. Three rounds.

| | Work per second | Late frames |
|---|---|---|
| Without borders | 355 ms | 0% |
| Animated WebP, 30 borders shared by everybody | 413 ms | 0% |
| Blobfolk, with a saved `picture` at rest | 609 ms | 0% |
| Blobfolk, default | 924 ms | 6% |

If everybody shares a few fixed pictures, animated WebP is lighter. How to use it in lists: [Borders and names](https://bgonzalezfractal.github.io/blobfolk/docs/borders-and-names.html).
