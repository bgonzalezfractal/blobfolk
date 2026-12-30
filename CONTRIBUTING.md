# Add your character

Made a character? Open a pull request. Once it is merged, it appears in the gallery with your name, and in the package from the next release.

One pull request adds one character, and a character is one file.

## 1. Get the project

You need Node 22.13 or later, and Chrome, Edge or Chromium. Fork [the repository](https://github.com/bgonzalezfractal/blobfolk), then:

```sh
git clone https://github.com/YOUR-NAME/blobfolk
cd blobfolk
npm install
npm run add ajolote
npm run build
```

`npm run add` creates `src/characters/ajolote.ts` from the template and adds it to the lists the library needs. If you already made one with `npx blobfolk new`, give it the file: `npm run add ../my-project/ajolote.ts`.

## 2. Make it

```sh
node bin/blobfolk.mjs preview src/characters/ajolote.ts
```

This opens a page with every state and variation, and reloads when you save. The guide is [Making a character](docs/new-character.md). A coding agent can do it with you: the skill `create-blobfolk-character` is already in this repository.

To be credited in the gallery, add your GitHub user name next to `material`:

```ts
  material: 'river clay',
  author: 'your-name',
```

For a **border**, use `npm run add aro -- --border`. It goes in `src/borders/`, and its guide is [Making a border](docs/new-border.md).

Do you prefer flat shapes to shaders? Use `npm run add ajolote -- --2d`. Its guide is [Making a flat character](docs/new-drawing.md), and it has the same place in the gallery.

## 3. Check it

```sh
node bin/blobfolk.mjs check src/characters/ajolote.ts
npm run build && npm run check && npm test
```

The first command lists what is broken (`FIX`) and what needs your eyes (`LOOK`), and saves pictures in `character-check/`. To see it in the real gallery, run `npm run site -- --serve`.

## 4. Open the pull request

Commit your character, `src/builtins.ts` and `package.json`. Add the picture of its states to the description. The same checks run on GitHub, and the pictures are attached to the run.

## What gets merged

- **It is somebody new.** Its silhouette, material and way of moving are its own, not a new colour of one we have.
- **It is yours.** You made it, it does not look like a known character from a company, game or film, and you agree to share it under the [MIT license](LICENSE).
- **You can read its state without words.** Idle, thinking, working, waiting and done are easy to tell apart.
- **It has variety.** At least 8 palettes and 5 presets, and seeds change more than colour.
- **It is light.** Aim for about 5 ms per frame at 480 px on a fast laptop, or 0.4 ms at 40 px if it is flat.
- **It only imports from `../public`.** No packages, images or network.

A review may ask for changes to the design as well as the code.

## Something else?

For a fix or an idea about the library itself, open an [issue](https://github.com/bgonzalezfractal/blobfolk/issues) first if it is more than a few lines. The pages of the site are in `site/docs/`.
