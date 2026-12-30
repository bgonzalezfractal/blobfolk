'use client';
import './builtins';
import { createElement, forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { getCharacter, loadCharacter } from './define';
import { createLook } from './look';
import { labelFor, mount, type CharacterHandle, type CharacterOptions } from './mount';
import { mountName, nameStyle, type NameHandle, type NameOptions } from './name';
import { lookColors, pictureFrom, stillFrom } from './still';
import type { Gesture } from './types';

export interface CharacterProps extends CharacterOptions, Omit<HTMLAttributes<HTMLSpanElement>, keyof CharacterOptions | 'children'> {}
export interface CharacterRef { gesture(name: Gesture): void }

const useBrowserLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** `<Character is="gota" seed="my-agent" activity="thinking" size={96} />` */
export const Character = forwardRef<CharacterRef, CharacterProps>(function Character(props, ref) {
  const { is, seed, preset, palette, traits, activity, feeling, size, gaze, voice, colors, motion, label, trigger, active, picture, style, ...rest } = props;
  const options: CharacterOptions = { is, seed, preset, palette, traits, activity, feeling, size, gaze, voice, colors, motion, label, trigger, active, picture }, unique = useId().replace(/\W/g, '');
  const host = useRef<HTMLSpanElement>(null), handle = useRef<CharacterHandle | null>(null);
  const [, arrived] = useState(0);
  const def = getCharacter(is);
  const shape = JSON.stringify([seed, preset, palette, traits, colors]);
  const auto = motion === 'hover' && !picture;
  const html = useMemo(() => {
    if (picture) return pictureFrom(picture);
    // In lists, the browser part draws it when its turn comes. The server draws it now.
    if (!def || (auto && typeof window !== 'undefined')) return '';
    const look = createLook(def, options);
    return stillFrom(def, look, lookColors(look, colors), { activity, feeling, size, unique });
  }, [def, shape, activity, feeling, size, auto, picture]);

  useEffect(() => { let on = true; if (!def) loadCharacter(is).then(() => { if (on) arrived((n) => n + 1); }, () => {}); return () => { on = false; }; }, [is, def]);
  useBrowserLayout(() => { handle.current = mount(host.current!, options); return () => { handle.current?.destroy(); handle.current = null; }; }, []);
  const fresh = useRef(true);
  useEffect(() => { if (fresh.current) fresh.current = false; else handle.current?.update(options); }, [is, shape, activity, feeling, size, gaze, voice, motion, label, trigger, active, picture]);
  useImperativeHandle(ref, () => ({ gesture: (name) => handle.current?.gesture(name) }), []);

  const text = labelFor(label, activity);
  return createElement('span', {
    ...rest, ref: host, ...(text ? { role: 'img', 'aria-label': text } : { 'aria-hidden': true }),
    style: { display: 'inline-block', position: 'relative', flexShrink: 0, width: size ?? '100%', height: size ?? undefined, aspectRatio: '1', ...style },
  }, createElement('span', { 'data-blobfolk-still': auto ? 'auto' : '', suppressHydrationWarning: auto, style: { display: 'block', width: '100%', height: '100%' }, dangerouslySetInnerHTML: { __html: html } }));
});

export interface BorderProps extends Omit<CharacterProps, 'label'> {
  /** The picture it goes around. */
  children?: ReactNode;
  /** 1 for a round picture, 0 for a square one, or anything between. */
  corner?: number;
}
/** `<Border is="hiedra" seed={user.id} size={40} trigger=".row"><img src={user.picture} /></Border>` */
export function Border({ children, corner, size, style, className, traits, is, seed, preset, palette, activity, feeling, colors, motion = 'hover', trigger = '[data-blobfolk-border]', active, picture, voice, ...rest }: BorderProps) {
  return createElement('span', { ...rest, className, 'data-blobfolk-border': '', style: { display: 'inline-block', position: 'relative', flexShrink: 0, width: size ?? '100%', height: size, aspectRatio: '1', ...style } },
    children,
    createElement(Character, { is, seed, preset, palette, activity, feeling, colors, motion, trigger, active, picture, voice, gaze: 'none', traits: corner === undefined ? traits : { ...traits, corner }, style: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none' } }));
}

export interface NameProps extends NameOptions, Omit<HTMLAttributes<HTMLSpanElement>, keyof NameOptions> { children?: ReactNode }
/** `<Name seed={user.id} trigger=".row">Ana</Name>` */
export function Name({ seed, colors, effect, motion, trigger, active, style, children, ...rest }: NameProps) {
  const host = useRef<HTMLSpanElement>(null), handle = useRef<NameHandle | null>(null), options: NameOptions = { seed, colors, effect, motion, trigger, active }, fresh = useRef(true);
  useBrowserLayout(() => { handle.current = mountName(host.current!, options); return () => { handle.current?.destroy(); handle.current = null; }; }, []);
  useEffect(() => { if (fresh.current) fresh.current = false; else handle.current?.update(options); }, [seed, colors?.join(), effect, motion, trigger, active]);
  return createElement('span', { ...rest, ref: host, style: { ...nameStyle(options), ...style } }, children);
}
