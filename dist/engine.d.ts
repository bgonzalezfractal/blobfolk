import type { Frame } from './actor';
import type { CharacterDefinition, Look } from './types';
export interface Colors {
    a: string;
    b: string;
    c: string;
    ink: string;
}
export interface Job {
    def: CharacterDefinition;
    look: Look;
    colors: Colors;
    frame: Frame;
    pixels: number;
    target: CanvasRenderingContext2D; /** Shown at 24 CSS pixels or less. */
    tiny?: boolean;
}
/** Something the engine asks for work on every tick. */
export interface Client {
    /** Longest side of the canvas in CSS pixels, without the bleed. */
    size: number;
    visible: boolean;
    /** Highest redraws per second it wants. */
    fps: number;
    last: number;
    tick(now: number, dt: number, quality: number): Job | null;
    drawn(): void;
}
/**
 * One WebGL context for the whole page. Each tick packs every due character into one big canvas, then
 * copies each piece to its own small 2D canvas, so the browser limit on live contexts never matters.
 */
declare class Engine {
    private canvas;
    private gl;
    private parallel;
    private programs;
    private clients;
    private raf;
    private unsupported;
    private level;
    private gap;
    private patience;
    private trial;
    private settledUntil;
    /** Read-only numbers for the preview page and tests. */
    readonly stats: {
        contexts: number;
        clients: number;
        drawn: number;
        pixels: number;
        quality: number;
        gap: number;
    };
    /** Set to true to draw even without a graphics card. Very slow: for tests and pictures only. */
    software: boolean;
    /** Called when the graphics card drops the page. Everything already drawn is gone. */
    readonly onLost: Set<() => void>;
    private losses;
    private retryAt;
    private textures;
    /** There is a context right now. */
    get available(): boolean;
    /** There is a context, or there will be one again after a loss. */
    get supported(): boolean;
    /** This one can move here. Flat drawings always can. */
    can(def: CharacterDefinition): boolean;
    private start;
    private listening;
    /** A context restored after a crash draws, but copying from it gives nothing. So the next one is always new. */
    private drop;
    /** For tests: behaves as if the GPU had dropped the page. */
    loseContext(): void;
    private compile;
    private finish;
    /** False while the shader compiles, or if it cannot. The still stays up meanwhile. */
    ready(def: CharacterDefinition, wait?: boolean): boolean;
    /** Its shader does not compile: it will never be ready. */
    failed(def: CharacterDefinition): boolean;
    private texture;
    private prepared;
    /** Does the slow first-time work while the page is quiet, so the first movement does not wait for it. */
    prepare(def: CharacterDefinition): Promise<void>;
    private warm;
    private first;
    private paint;
    /** Draws jobs whose shaders are ready. Several share each pass. */
    render(all: Job[]): void;
    add(client: Client): void;
    remove(client: Client): void;
    wake(): void;
    private previous;
    private loop;
    /** Lowers the resolution when frames arrive late, and undoes it if that did not help. */
    private tune;
}
export declare const engine: Engine;
export {};
