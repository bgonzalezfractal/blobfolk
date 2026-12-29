import './builtins';
import { type HTMLAttributes } from 'react';
import { type CharacterOptions } from './mount';
import type { Gesture } from './types';
export interface CharacterProps extends CharacterOptions, Omit<HTMLAttributes<HTMLSpanElement>, keyof CharacterOptions | 'children'> {
}
export interface CharacterRef {
    gesture(name: Gesture): void;
}
/** `<Character is="gota" seed="my-agent" activity="thinking" size={96} />` */
export declare const Character: import("react").ForwardRefExoticComponent<CharacterProps & import("react").RefAttributes<CharacterRef>>;
