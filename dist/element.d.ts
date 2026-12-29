import './builtins';
import type { Gesture } from './types';
declare const Base: typeof HTMLElement;
/** `<blob-folk character="gota" seed="my-agent" activity="thinking" size="96"></blob-folk>` */
export declare class BlobFolk extends Base {
    static observedAttributes: readonly ["character", "seed", "preset", "palette", "activity", "feeling", "size", "gaze", "motion", "label", "voice"];
    private handle;
    private options;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
    gesture(name: Gesture): void;
}
export {};
