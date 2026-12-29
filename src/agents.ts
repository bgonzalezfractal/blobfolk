import type { Activity, Feeling, Gesture } from './types';
import { FEELINGS, GESTURES } from './types';

// Words that chat libraries, agents and protocols use for a status, grouped by what the person should see.
const WORDS: Record<Activity, string> = {
  idle: 'idle ready output-denied cancelled canceled aborted stopped',
  listening: 'listening recording user-speaking input-streaming-user',
  thinking: 'thinking submitted reasoning queued pending in_progress loading',
  speaking: 'speaking streaming responding writing talking',
  working: 'working running executing tool-call tool_use requires_tool input-streaming input-available call partial-call approval-responded',
  waiting: 'waiting input_required input-required approval-requested requires-action requires_action needs_approval blocked',
  done: 'done complete completed success succeeded finished output-available result',
  failed: 'failed error output-error incomplete timeout rejected',
};
const MAP = new Map(Object.entries(WORDS).flatMap(([a, words]) => words.split(' ').map((w) => [w, a as Activity])));

/** Turns a status word from almost any agent library into an activity. Unknown words give `fallback`. */
export const toActivity = (status: string | null | undefined, fallback: Activity = 'idle'): Activity => MAP.get((status ?? '').toLowerCase()) ?? fallback;

interface PartLike { type: string; state?: string }
/**
 * For chat hooks that give a status and messages made of parts, like the AI SDK `useChat`.
 * A tool that waits for approval wins over everything; then running tools, then reasoning, then text.
 */
export function chatActivity(chat: { status: string; messages?: readonly { role: string; parts?: readonly PartLike[] }[] }): Activity {
  const last = chat.messages?.[chat.messages.length - 1], parts = last?.role === 'assistant' ? (last.parts ?? []) : [];
  const tools = parts.filter((p) => p.type.startsWith('tool-') || p.type === 'dynamic-tool').map((p) => toActivity(p.state));
  if (chat.status === 'error') return 'failed';
  if (tools.includes('waiting')) return 'waiting';
  if (chat.status !== 'streaming') return toActivity(chat.status);
  if (tools.includes('working')) return 'working';
  const now = parts[parts.length - 1];
  return !now || now.type === 'reasoning' || now.type === 'step-start' ? 'thinking' : now.type === 'text' ? 'speaking' : 'thinking';
}

export interface Expression { feeling?: Feeling; gesture?: Gesture }
/** A tool the model can call to show something itself. Plain JSON Schema: hand it to any library. */
export const expressTool = {
  name: 'express',
  description: 'Show a feeling or make a short gesture with your on-screen character. Use it when it adds something a person would notice. Do not announce it in text.',
  inputSchema: {
    type: 'object',
    properties: { feeling: { type: 'string', enum: [...FEELINGS], description: 'Stays until you change it' }, gesture: { type: 'string', enum: [...GESTURES], description: 'Plays once' } },
    additionalProperties: false,
  },
  /** Cleans whatever the model sent. Never throws. */
  parse(input: unknown): Expression {
    const i = (typeof input === 'object' && input ? input : {}) as Record<string, unknown>, out: Expression = {};
    if (FEELINGS.includes(i.feeling as Feeling)) out.feeling = i.feeling as Feeling;
    if (GESTURES.includes(i.gesture as Gesture)) out.gesture = i.gesture as Gesture;
    return out;
  },
} as const;
