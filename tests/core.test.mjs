// Runs against dist/: `npm run build` first.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import * as B from '../dist/index.js';
import { chatActivity, expressTool, toActivity } from '../dist/agents.js';
import { Border, Character, Name } from '../dist/react.js';
import '../dist/element.js';
import { lists, roster } from '../tools/add.mjs';

const ids = roster();
const defs = await Promise.all(ids.map((id) => B.loadCharacter(id)));
const borders = await Promise.all(roster('borders').map((id) => B.loadCharacter(id)));

test('the same name gives the same character, other names give others', () => {
  for (const d of defs) {
    assert.deepEqual(B.createLook(d, { seed: 'ana' }), B.createLook(d, { seed: 'ana' }));
    const looks = new Set(Array.from({ length: 200 }, (_, i) => B.renderStill(d, { seed: `agent-${i}` })));
    assert.ok(looks.size >= 195, `${d.id}: only ${looks.size} different stills in 200 names`);
  }
});
test('every state of 200 names gives real numbers and a valid still', () => {
  for (const d of defs) for (let i = 0; i < 200; i++) {
    const look = B.createLook(d, { seed: `n${i}` }), a = new B.Actor(d, look);
    for (const activity of B.ACTIVITIES) for (const feeling of B.FEELINGS) {
      a.activity = activity; a.feeling = feeling;
      for (const t of [0, 0.5, 3, 100]) assert.ok(a.at(t).params.every(Number.isFinite), `${d.id} ${activity} ${feeling}`);
      if (i < 20) { const svg = B.renderStill(d, { seed: `n${i}`, activity, feeling, size: i % 2 ? 16 : 64 }); assert.doesNotMatch(svg, /NaN|undefined|<script/); }
    }
  }
});
// One millisecond after the change the pose must still be the old one, however fast the character is after that.
test('states blend: a change always starts from the current pose', () => {
  for (const d of defs) {
    const a = new B.Actor(d, B.createLook(d));
    for (const next of [...B.ACTIVITIES, ...B.ACTIVITIES].sort()) {
      for (let i = 0; i < 90; i++) a.step(1 / 60, { x: 0, y: 0 });
      if (a.activity === next) continue; // nothing changes: a pose may move in steps
      const before = a.step(1 / 60, { x: 0, y: 0 }).params.slice(); a.set(next, 'neutral');
      const after = a.step(0.001, { x: 0, y: 0 }).params;
      a.names.forEach((n, i) => { if (n !== 'open' && !d.angles?.includes(n)) assert.ok(Math.abs(after[i] - before[i]) < 0.12, `${d.id}.${n} jumps ${before[i]} -> ${after[i]} at ${next}`); });
    }
  }
});
test('each character has presets, palettes and only uses the public contract', () => {
  for (const d of defs) { const presets = Object.keys(d.presets ?? {}); assert.ok(d.palettes.length >= 8, `${d.id} has ${d.palettes.length} palettes. It needs 8 or more`); assert.ok(presets.length >= 5, `${d.id} has ${presets.length} presets. It needs 5 or more`); for (const p of presets) B.createLook(d, { preset: p }); }
  for (const f of readdirSync('src/characters')) for (const [, from] of readFileSync(`src/characters/${f}`, 'utf8').matchAll(/from '([^']+)'/g)) assert.equal(from, '../public', f);
});
test('every character file is in the lists', () => {
  for (const [f, text] of Object.entries(lists())) assert.equal(readFileSync(f, 'utf8'), text, `${f} is out of date. Run: npm run add`);
  for (const [i, d] of defs.entries()) assert.equal(d.id, ids[i], `src/characters/${ids[i]}.ts has the id "${d.id}"`);
});
test('a broken character is refused with a reason', () => {
  const g = B.getCharacter('gota');
  assert.throws(() => B.defineCharacter({ ...g, id: 'Bad Id' }), /id must be/);
  assert.throws(() => B.defineCharacter({ ...g, id: 'x', shader: 'void main(){}' }), /vec4 character/);
  assert.throws(() => B.defineCharacter({ ...g, id: 'x', activities: { ...g.activities, idle: () => ({ nope: 1 }) } }), /"nope", which is not in params/);
  assert.throws(() => B.createLook(g, { preset: 'nope' }), /no preset/);
});
test('React renders the still on the server, with its size and label', () => {
  const html = renderToString(createElement(Character, { is: 'gota', seed: 'ana', activity: 'waiting', size: 96, label: true }));
  assert.match(html, /<svg/); assert.match(html, /width:96px/); assert.match(html, /aria-label="waiting for you"/);
  assert.match(renderToString(createElement(Character, { is: 'gota' })), /aria-hidden="true"/);
});
test('borders: many different ones, at any corner, and React draws them on the server', () => {
  assert.deepEqual(B.borderIds(), roster('borders')); assert.ok(!B.characterIds().includes('hiedra'));
  for (const d of borders) {
    assert.ok(d.palettes.length >= 8 && Object.keys(d.presets).length >= 5, d.id);
    assert.ok(new Set(Array.from({ length: 200 }, (_, i) => B.renderStill(d, { seed: `u${i}` }))).size >= 190, d.id);
    for (const corner of [0, 0.4, 1]) for (const size of [16, 40]) assert.doesNotMatch(B.renderStill(d, { seed: 'ana', traits: { corner }, size }), /NaN|undefined/);
  }
  for (const f of readdirSync('src/borders')) for (const [, from] of readFileSync(`src/borders/${f}`, 'utf8').matchAll(/from '([^']+)'/g)) assert.equal(from, '../public', f);
  const html = renderToString(createElement(Border, { is: 'hiedra', seed: 'ana', size: 40 }, createElement('img'))); assert.match(html, /<img/); assert.match(html, /<svg/); assert.match(renderToString(createElement(Name, { seed: 'ana' }, 'Ana')), /linear-gradient/);
});
test('the examples of the drawing guide work as they are written', () => {
  const blocks = [...readFileSync('docs/new-drawing.md', 'utf8').matchAll(/```ts\n([\s\S]*?)```/g)].map((m) => m[1]).filter((b) => b.includes('draw:'));
  assert.equal(blocks.length, 3);
  const names = Object.keys(B).filter((n) => /^[a-z]/i.test(n)), palettes = B.getCharacter('croa').palettes;
  blocks.forEach((b, i) => {
    const d = B.defineDrawing({ id: `guide${i}`, name: 'Guide', material: 'x', palettes, ...new Function(...names, `return {${b}}`)(...names.map((n) => B[n])) });
    const stills = new Set(B.ACTIVITIES.map((activity) => { const svg = B.renderStill(d, { activity, size: 96 }).replace(/bf[0-9a-z]+/g, ''); assert.doesNotMatch(svg, /NaN|undefined/); assert.ok(svg.length > 400); return svg; }));
    assert.ok(stills.size >= 4, `example ${i + 1}: ${stills.size} different states`);
  });
});
test('shadows fall the same way on a turned piece', () => {
  const d = B.defineDrawing({ id: 'turned', name: 'T', material: 'x', palettes: B.getCharacter('croa').palettes, feet: false, draw: () => ({ turn: 90, around: [50, 50], in: { d: B.rect(40, 40, 20, 20), fill: '#ff0000', shadow: [0, 2, 0.5] } }) });
  assert.match(B.renderStill(d, {}), /translate\(2 -?0\)/);
});
test('statuses become activities', () => {
  assert.equal(toActivity('input_required'), 'waiting'); assert.equal(toActivity('COMPLETED'), 'done'); assert.equal(toActivity('whatever'), 'idle');
  const chat = (status, ...parts) => chatActivity({ status, messages: [{ role: 'assistant', parts }] });
  assert.equal(chat('submitted'), 'thinking'); assert.equal(chat('streaming', { type: 'reasoning' }), 'thinking'); assert.equal(chat('streaming', { type: 'text' }), 'speaking');
  assert.equal(chat('streaming', { type: 'tool-send', state: 'input-available' }), 'working'); assert.equal(chat('ready', { type: 'tool-send', state: 'approval-requested' }), 'waiting'); assert.equal(chat('error'), 'failed');
  assert.deepEqual(expressTool.parse({ feeling: 'happy', gesture: 'explode' }), { feeling: 'happy' }); assert.deepEqual(expressTool.parse('x'), {});
});
test('nothing needs eval or workers', () => { for (const f of ['index', 'react', 'element', 'agents']) assert.doesNotMatch(readFileSync(`dist/${f}.js`, 'utf8'), /\beval\(|new Function|new Worker/); });
