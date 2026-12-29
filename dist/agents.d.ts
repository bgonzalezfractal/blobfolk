import type { Activity, Feeling, Gesture } from './types';
/** Turns a status word from almost any agent library into an activity. Unknown words give `fallback`. */
export declare const toActivity: (status: string | null | undefined, fallback?: Activity) => Activity;
interface PartLike {
    type: string;
    state?: string;
}
/**
 * For chat hooks that give a status and messages made of parts, like the AI SDK `useChat`.
 * A tool that waits for approval wins over everything; then running tools, then reasoning, then text.
 */
export declare function chatActivity(chat: {
    status: string;
    messages?: readonly {
        role: string;
        parts?: readonly PartLike[];
    }[];
}): Activity;
export interface Expression {
    feeling?: Feeling;
    gesture?: Gesture;
}
/** A tool the model can call to show something itself. Plain JSON Schema: hand it to any library. */
export declare const expressTool: {
    readonly name: 'express';
    readonly description: 'Show a feeling or make a short gesture with your on-screen character. Use it when it adds something a person would notice. Do not announce it in text.';
    readonly inputSchema: {
        readonly type: 'object';
        readonly properties: {
            readonly feeling: {
                readonly type: 'string';
                readonly enum: readonly ["neutral", "happy", "curious", "worried", "surprised", "sleepy"];
                readonly description: 'Stays until you change it';
            };
            readonly gesture: {
                readonly type: 'string';
                readonly enum: readonly ["nod", "wave", "celebrate"];
                readonly description: 'Plays once';
            };
        };
        readonly additionalProperties: false;
    };
    /** Cleans whatever the model sent. Never throws. */
    readonly parse: (input: unknown) => Expression;
};
export {};
