'use client';
import './builtins';
import { createElement, forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type HTMLAttributes } from 'react';
import { getCharacter, loadCharacter } from './define';
import { createLook } from './look';
import { labelFor, mount, type CharacterHandle, type CharacterOptions } from './mount';
import { lookColors, stillFrom } from './still';
import type { Gesture } from './types';

export interface CharacterProps extends CharacterOptions, Omit<HTMLAttributes<HTMLSpanElement>, keyof CharacterOptions | 'children'> {}
export interface CharacterRef { gesture(name: Gesture): void }

const useBrowserLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** `<Character is="gota" seed="my-agent" activity="thinking" size={96} />` */
export const Character = forwardRef<CharacterRef, CharacterProps>(function Character(props, ref) {
  const { is, seed, preset, palette, traits, activity, feeling, size, gaze, voice, colors, motion, label, style, ...rest } = props;
  const options: CharacterOptions = { is, seed, preset, palette, traits, activity, feeling, size, gaze, voice, colors, motion, label };
  const host = useRef<HTMLSpanElement>(null), handle = useRef<CharacterHandle | null>(null);
  const [, arrived] = useState(0);
  const def = getCharacter(is);
  const shape = JSON.stringify([seed, preset, palette, traits, colors]);
  const html = useMemo(() => {
    if (!def) return '';
    const look = createLook(def, options);
    return stillFrom(def, look, lookColors(look, colors), { activity, feeling, size });
  }, [def, shape, activity, feeling, size]);

  useEffect(() => { let on = true; if (!def) loadCharacter(is).then(() => { if (on) arrived((n) => n + 1); }, () => {}); return () => { on = false; }; }, [is, def]);
  useBrowserLayout(() => { handle.current = mount(host.current!, options); return () => { handle.current?.destroy(); handle.current = null; }; }, []);
  useEffect(() => { handle.current?.update(options); }, [is, shape, activity, feeling, size, gaze, voice, motion, label]);
  useImperativeHandle(ref, () => ({ gesture: (name) => handle.current?.gesture(name) }), []);

  const text = labelFor(label, activity);
  return createElement('span', {
    ...rest, ref: host, ...(text ? { role: 'img', 'aria-label': text } : { 'aria-hidden': true }),
    style: { display: 'inline-block', position: 'relative', flexShrink: 0, width: size ?? '100%', height: size ?? undefined, aspectRatio: '1', ...style },
  }, createElement('span', { 'data-blobfolk-still': '', style: { display: 'block', width: '100%', height: '100%' }, dangerouslySetInnerHTML: { __html: html } }));
});
