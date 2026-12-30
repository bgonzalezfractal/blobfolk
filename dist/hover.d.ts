/** An element, or a selector for the closest parent, such as `.row`. */
export type Trigger = Element | string | null;
/** Tells when the pointer or the keyboard is on `el`, or on the bigger thing it belongs to. */
export declare function watchHover(el: Element, trigger: Trigger | undefined, change: (on: boolean) => void): {
    look(): void;
    stop(): void;
};
