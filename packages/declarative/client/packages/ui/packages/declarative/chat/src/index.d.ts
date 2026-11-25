import { compile } from '@ai-ax/client-ui-chat-compiler';
import { execute } from '@ai-ax/client-ui-chat-executer';
import type { Event } from '@ai-ax/client-ui-chat-share';
export declare const chat: {
    types: string[];
    compile: typeof compile;
    execute: typeof execute;
    explain: (bytes: Uint8Array) => any[][];
    dispatch: (event: Event) => any;
};
export { Chat } from '@ai-ax/client-ui-chat-executer';
export { MODELS } from '@ai-ax/client-ui-chat-share';
export type { Chat as ChatState, Command, Event as ChatEvent, Habit, Talk, Tool } from '@ai-ax/client-ui-chat-share';
