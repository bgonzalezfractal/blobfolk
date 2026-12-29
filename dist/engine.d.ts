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
    target: CanvasRenderingContext2D;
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
    private lost;
    private unsupported;
    private level;
    private gap;
    private patience;
    private trial;
    private settled;
    /** Read-only numbers for the preview page and tests. */
    readonly stats: {
        contexts: number;
        clients: number;
        drawn: number;
        pixels: number;
        quality: number;
        gap: number;
    };
    get available(): boolean;
    private start;
    private setup;
    /** For tests: behaves as if the GPU had dropped the page. */
    loseContext(milliseconds?: number): void;
    private compile;
    private finish;
    /** False while the shader compiles, or if it cannot. The still stays up meanwhile. */
    ready(def: CharacterDefinition, wait?: boolean): boolean;
    private paint;
    /** Draws jobs whose shaders are ready. Several share each pass. */
    render(jobs: Job[]): void;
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
