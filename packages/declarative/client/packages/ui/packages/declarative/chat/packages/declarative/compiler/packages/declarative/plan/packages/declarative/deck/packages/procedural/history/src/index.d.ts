import type { Command, Talk } from '@ai-ax/client-ui-chat-share';
export interface Row {
    id: string;
    title: string;
    at: number;
}
export interface Past {
    prompt: string;
    reply: string;
    tools: string[];
}
export declare const listOf: (rows: Row[], now: number) => Command[];
export declare const woven: (turns: Past[]) => Talk[];
export declare const seqOf: (turns: Past[]) => number;
