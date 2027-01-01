---
name: create-blobfolk-character
description: Creates a new living, animated character (mascot, avatar, face or body for an AI agent, bot or assistant) as code for the Blobfolk library, from an idea to a checked, working file. Use when someone wants to design, invent or add a character, creature, mascot or animated avatar for an agent or app, wants one of the Blobfolk characters changed into something new, or asks for an avatar that shows thinking, working, waiting or done, even if they do not name Blobfolk. Not for static logos, illustrations, 3D models or video.
license: MIT
compatibility: Needs Node.js 22.13 or later, and Chrome, Edge or Chromium installed to look at the result. The agent must be able to read images.
---

# Create a Blobfolk character

You are making **somebody**, not an effect. The result is one file that draws a small creature with a shader, moves it with plain functions and gives it an SVG still. It works in React, HTML and any framework.

Copy this list and keep it up to date:

```
- [ ] 1. Tool ready
- [ ] 2. Idea understood
- [ ] 3. Three directions shown
- [ ] 4. The person chose          <- stop here and wait
- [ ] 5. Body: silhouette, material, face
- [ ] 6. Eight states
- [ ] 7. Feelings, gestures, variations, still
- [ ] 8. `blobfolk check` clean, and every picture looked at
- [ ] 9. Delivered
```

## 1. Get the tool

Run `npx --no-install blobfolk help`. If it fails, add the library with the project's package manager:

```sh
npm install github:bgonzalezfractal/blobfolk#v0.4.0
```

With no project, make an empty folder, run `npm init -y` there and do the same. Look at `node_modules/blobfolk/src/characters/`: they are the finished characters, in readable code.

## 2. Understand the idea

Find out what the character is for, who will see it, and anything it must or must not be. Read what the project already tells you (name, colours, tone) before asking. If the request already gives you something to imagine, ask nothing now: put your questions next to the directions in step 4. Ask first, at most three short questions, only when you could not draw anything useful without the answer. "Surprise me" is a complete answer.

## 3. Show three directions

Read [references/craft.md](references/craft.md) first. It has the characters that exist, what makes one good and what makes one fail.

The three must differ in **silhouette, material and way of moving**. Three colours or three animals in the same style is one direction. None may look like an existing Blobfolk character or a known character from a company, game or film. Before showing them, ask yourself: would I have proposed these for any other request? If so, start again from the person's world: its objects, tools, places and materials.

Draw them; words are not enough. Write one plain HTML file, `character-directions.html`, with inline SVG and no libraries. For each direction draw four moments side by side: idle, working, waiting for the person, done. Add the name, the material, one sentence on how it moves, and one honest risk. Put your recommendation first. Then look at it and fix what is ugly before you show it:

```sh
npx blobfolk picture character-directions.html
```

Tips for sketches that look good: draw big simple shapes first and outline nothing; use one light side and one dark side per shape; keep one line width; put every moment on the same ground line; 3 or 4 colours. Two or three rounds are normal.

## 4. Stop and wait

Open the page for them, or give its path, and attach the picture if you can. Say which one you would choose and why in one sentence, ask which they want, and add any question whose answer would improve it. **Then end your turn.** Do not write the character yet. This is the only planned stop, and it is the choice that matters most. They may mix directions or ask for others.

Only if they already said not to stop: choose your recommendation, say so, and continue.

## 5. Build the body

First decide how to draw it:

- **With shapes** (`npx blobfolk new <name> --2d`): flat colour, pixels, hand-drawn lines, cut paper, stickers, logos that come alive. Faster to make, to change and to draw. Read `node_modules/blobfolk/docs/new-drawing.md`; it replaces the two references below, and the still makes itself. If the person has to maintain it and does not write shaders, prefer this.
- **With a shader** (`npx blobfolk new <name>`): fur, glass, metal, light, volume.

Use lowercase letters. It makes `<name>.ts`, complete and working. For a shader, read [references/contract.md](references/contract.md) for the rules of the file, and [references/shaders.md](references/shaders.md) for how to draw the material you need.

Work in this order and look after each step:

1. The silhouette: `npx blobfolk check <name>.ts silhouette` shows it in plain black, in every state. Is it somebody already?
2. The material: light, edges, texture.
3. The face, small and simple.

```sh
npx blobfolk check <name>.ts states:live --cell 420 --bg "#ffffff"
```

It writes a picture in `character-check/` and prints its path. Open it with your image reader. Never judge a shader from its code.

## 6. Act the eight states

The state is in the body. Give each one an idea that only this character could have, then write the pose. Do idle, thinking, working, waiting and done first: people must tell those five apart in five seconds without reading.

Look at movement as frames: `npx blobfolk check <name>.ts motion:working motion:waiting change:working:done`.

## 7. Complete it

- **Feelings and gestures:** added on top of any state, so keep them to what they change.
- **Variations:** 8 or more palettes, at least one trait that changes the silhouette, 5 or more presets with names.
- **Still:** the same creature in SVG, readable at 16 px, different in each state.

## 8. Check until it is clean

```sh
npx blobfolk check <name>.ts
```

`FIX` is broken and must be solved. `LOOK` needs your eyes: solve it, or be able to say why it is right. The other lines are measurements to report.

Then open **every** picture and go through [references/review.md](references/review.md). A clean check only means nothing is broken; it cannot see ugly. Expect two or three rounds. If the third round still has the same problem, the idea is wrong, not the numbers: change the idea.

## 9. Deliver

- Show it live with `npx blobfolk preview <name>.ts`, or make one file to open or send with `npx blobfolk export <name>.ts`.
- Show how to use it: import the file once, then `<Character is="<name>" seed="any name" activity="thinking" size={96} />` from `blobfolk/react`, or `<blob-folk character="<name>">` with `blobfolk/element`. `seed` gives each agent its own look; `preset="<one of yours>"` fixes one. For a single mascot, use a preset.
- Say what you are not happy with and what you did not test, with the measured GPU time.
- Delete `character-directions.html`, its picture and `character-check/`, which you made, unless they want them.

Do not publish, upload or open a pull request unless asked. A character runs code on the GPU of whoever sees it, so only add characters from people you trust.
