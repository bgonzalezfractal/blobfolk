import { type Trigger } from './hover';
export interface NameOptions {
    /** The same seed gives the same colours and the same movement. */
    seed?: string;
    /** Two or more CSS colours, to match a border or a brand. */
    colors?: readonly string[];
    /** `flow`: the colours travel. `shine`: a light crosses it. Default: from the seed. */
    effect?: 'flow' | 'shine';
    /** Default `hover`. */
    motion?: 'hover' | 'auto' | 'still';
    trigger?: Trigger;
    active?: boolean;
}
export interface NameHandle {
    update(patch: Partial<NameOptions>): void;
    destroy(): void;
}
/** The look at rest. Used by React on the server too. */
export declare function nameStyle(o: NameOptions): Record<string, string>;
/** Colours a name, and moves it on hover. Plain CSS: no canvas, no WebGL. */
export declare function mountName(el: HTMLElement, initial?: NameOptions): NameHandle;
